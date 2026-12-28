import { supabase } from '@/lib/supabase';
import { Worker, WorkerService } from '@/types/worker';

interface WorkerRecord {
  id: string;
  name: string;
  service_id: string;
  phone: string;
  location: string;
  image: string | null;
  description: string;
  availability: string;
  rating: number | null;
  services: WorkerService | WorkerService[] | null;
}

const workerSelection = `
  id,
  name,
  service_id,
  phone,
  location,
  image,
  description,
  availability,
  rating,
  services (
    id,
    name,
    category
  )
`;

export const WORKER_PAGE_SIZE = 25;

export interface WorkerPage {
  workers: Worker[];
  hasMore: boolean;
}

interface WorkerFilters {
  id?: string;
  serviceId?: string;
}

function mapWorker(record: WorkerRecord): Worker {
  const relatedService = Array.isArray(record.services)
    ? record.services[0]
    : record.services;

  return {
    id: record.id,
    name: record.name,
    serviceId: record.service_id,
    phone: record.phone,
    location: record.location,
    image: record.image ?? '',
    description: record.description,
    availability: record.availability,
    rating: record.rating ?? undefined,
    service: relatedService ?? undefined,
  };
}

async function fetchWorkers(
  filters: WorkerFilters = {},
  page?: number,
): Promise<Worker[]> {
  let query = supabase
    .from('worker')
    .select(workerSelection)
    .order('name', { ascending: true })
    .order('created_at', { ascending: true })
    .order('id', { ascending: true });

  if (filters.id) {
    query = query.eq('id', filters.id);
  }

  if (filters.serviceId) {
    query = query.eq('service_id', filters.serviceId);
  }

  if (page !== undefined) {
    const firstRecord = page * WORKER_PAGE_SIZE;
    query = query.range(firstRecord, firstRecord + WORKER_PAGE_SIZE - 1);
  }

  const { data, error } = await query.returns<WorkerRecord[]>();

  if (error) {
    throw error;
  }

  return data.map(mapWorker);
}

async function fetchWorkerPage(
  filters: WorkerFilters,
  page: number,
): Promise<WorkerPage> {
  const workers = await fetchWorkers(filters, page);
  return {
    workers,
    hasMore: workers.length === WORKER_PAGE_SIZE,
  };
}

export function getWorkers(page = 0): Promise<WorkerPage> {
  return fetchWorkerPage({}, page);
}

export async function getWorkerById(workerId: string): Promise<Worker | undefined> {
  const workers = await fetchWorkers({ id: workerId });
  return workers[0];
}

export function getWorkersByService(
  serviceId: string,
  page = 0,
): Promise<WorkerPage> {
  return fetchWorkerPage({ serviceId }, page);
}
