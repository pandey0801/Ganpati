import { useCallback, useEffect, useRef, useState } from 'react';

import { getWorkerById, getWorkers, getWorkersByService } from '@/services/workerService';
import { Worker } from '@/types/worker';

interface WorkerFilters {
  workerId?: string;
  serviceId?: string;
}

interface UseWorkersResult {
  workers: Worker[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: Error | null;
  loadMore: () => Promise<void>;
  refresh: () => void;
  retry: () => void;
}

function mergeWorkers(current: Worker[], next: Worker[]): Worker[] {
  const workersById = new Map(current.map((worker) => [worker.id, worker]));

  for (const worker of next) {
    if (!workersById.has(worker.id)) {
      workersById.set(worker.id, worker);
    }
  }

  return Array.from(workersById.values());
}

function toError(cause: unknown): Error {
  return cause instanceof Error
    ? cause
    : new Error('An unexpected error occurred while loading workers.');
}

export function useWorkers(filters: WorkerFilters = {}): UseWorkersResult {
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const filterKey = JSON.stringify([filters.serviceId ?? null, filters.workerId ?? null]);
  const [workerData, setWorkerData] = useState<{ filterKey: string; workers: Worker[] }>({
    filterKey,
    workers: [],
  });
  const hasCurrentData = workerData.filterKey === filterKey;
  const workers = hasCurrentData ? workerData.workers : [];
  const requestVersionRef = useRef(0);
  const nextPageRef = useRef(1);
  const hasMoreRef = useRef(true);
  const isLoadingRef = useRef(true);
  const loadMoreRequestRef = useRef<number | null>(null);
  const failedPageRef = useRef<number | null>(null);
  const { serviceId, workerId } = filters;

  const refresh = useCallback(() => {
    const requestVersion = ++requestVersionRef.current;
    nextPageRef.current = 1;
    hasMoreRef.current = !workerId;
    failedPageRef.current = null;
    isLoadingRef.current = true;
    setHasMore(!workerId);
    setIsLoading(true);
    setIsLoadingMore(false);
    setError(null);

    const loadFirstPage = async () => {
      try {
        const firstPage = workerId
          ? {
            workers: await getWorkerById(workerId).then((worker) => worker ? [worker] : []),
            hasMore: false,
          }
          : serviceId
            ? await getWorkersByService(serviceId, 0)
            : await getWorkers(0);

        if (requestVersion === requestVersionRef.current) {
          setWorkerData({
            filterKey,
            workers: mergeWorkers([], firstPage.workers),
          });
          hasMoreRef.current = firstPage.hasMore;
          setHasMore(firstPage.hasMore);
        }
      } catch (cause) {
        if (__DEV__) {
          console.error('Failed to load workers from Supabase:', cause);
        }

        if (requestVersion === requestVersionRef.current) {
          setError(toError(cause));
        }
      } finally {
        if (requestVersion === requestVersionRef.current) {
          isLoadingRef.current = false;
          setIsLoading(false);
        }
      }
    };

    void loadFirstPage();
  }, [filterKey, serviceId, workerId]);

  const loadMore = useCallback(async () => {
    const requestVersion = requestVersionRef.current;
    if (
      workerId ||
      !hasCurrentData ||
      !hasMoreRef.current ||
      isLoadingRef.current ||
      loadMoreRequestRef.current === requestVersion
    ) {
      return;
    }

    const page = nextPageRef.current;
    loadMoreRequestRef.current = requestVersion;
    failedPageRef.current = null;
    setIsLoadingMore(true);

    try {
      const nextPage = serviceId
        ? await getWorkersByService(serviceId, page)
        : await getWorkers(page);

      if (requestVersion === requestVersionRef.current) {
        setWorkerData((currentData) => ({
          filterKey,
          workers: mergeWorkers(
            currentData.filterKey === filterKey ? currentData.workers : [],
            nextPage.workers,
          ),
        }));
        nextPageRef.current = page + 1;
        hasMoreRef.current = nextPage.hasMore;
        setHasMore(nextPage.hasMore);
        setError(null);
      }
    } catch (cause) {
      if (__DEV__) {
        console.error('Failed to load more workers from Supabase:', cause);
      }

      if (requestVersion === requestVersionRef.current) {
        failedPageRef.current = page;
        setError(toError(cause));
      }
    } finally {
      if (loadMoreRequestRef.current === requestVersion) {
        loadMoreRequestRef.current = null;
      }
      if (requestVersion === requestVersionRef.current) {
        setIsLoadingMore(false);
      }
    }
  }, [filterKey, hasCurrentData, serviceId, workerId]);

  const retry = useCallback(() => {
    if (failedPageRef.current !== null) {
      void loadMore();
      return;
    }
    refresh();
  }, [loadMore, refresh]);

  useEffect(() => {
    let isActive = true;
    void Promise.resolve().then(() => {
      if (isActive) {
        refresh();
      }
    });

    return () => {
      isActive = false;
      requestVersionRef.current += 1;
    };
  }, [refresh]);

  return {
    workers,
    isLoading: isLoading || !hasCurrentData,
    isLoadingMore,
    hasMore: hasCurrentData && hasMore,
    error,
    loadMore,
    refresh,
    retry,
  };
}
