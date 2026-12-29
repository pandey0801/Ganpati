import { supabase } from '@/lib/supabase';
import { Service } from '@/types/service';

export type ServiceSortOrder = 'name' | 'created_at';

const SERVICE_CACHE_TTL_MS = 5 * 60 * 1000;

interface ServiceCacheEntry {
  data: Service[];
  fetchedAt: number;
}

interface InFlightRequest {
  promise: Promise<Service[]>;
  forceRefresh: boolean;
  requestId: number;
}

let serviceCache: ServiceCacheEntry | undefined;
let inFlightRequest: InFlightRequest | undefined;
let latestRequestId = 0;

async function fetchServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from('services')
    .select('id, name, description, icon, image, category, created_at')
    .order('created_at', { ascending: true, nullsFirst: false })
    .order('id', { ascending: true })
    .returns<Service[]>();

  if (error) {
    throw error;
  }

  return data;
}

export function getServices(
  options?: { forceRefresh?: boolean },
): Promise<Service[]>;
/** @deprecated The catalog now always uses created_at ordering. Pass options directly. */
export function getServices(
  sortOrder: ServiceSortOrder,
  options?: { forceRefresh?: boolean },
): Promise<Service[]>;
export function getServices(
  optionsOrSortOrder: { forceRefresh?: boolean } | ServiceSortOrder = {},
  legacyOptions: { forceRefresh?: boolean } = {},
): Promise<Service[]> {
  const options = typeof optionsOrSortOrder === 'string'
    ? legacyOptions
    : optionsOrSortOrder;
  const forceRefresh = options.forceRefresh ?? false;

  if (inFlightRequest && (!forceRefresh || inFlightRequest.forceRefresh)) {
    return inFlightRequest.promise;
  }

  if (!forceRefresh) {
    const cacheAge = serviceCache ? Date.now() - serviceCache.fetchedAt : -1;
    if (serviceCache && cacheAge >= 0 && cacheAge < SERVICE_CACHE_TTL_MS) {
      return Promise.resolve(serviceCache.data);
    }
  }

  const requestId = ++latestRequestId;

  const promise = fetchServices()
    .then((data) => {
      if (latestRequestId === requestId) {
        serviceCache = { data, fetchedAt: Date.now() };
      }
      return data;
    })
    .finally(() => {
      if (inFlightRequest?.requestId === requestId) {
        inFlightRequest = undefined;
      }
    });

  inFlightRequest = { promise, forceRefresh, requestId };
  return promise;
}
