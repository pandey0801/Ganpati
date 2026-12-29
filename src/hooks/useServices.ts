import { useCallback, useEffect, useRef, useState } from 'react';

import { getServices, ServiceSortOrder } from '@/services/serviceService';
import { Service } from '@/types/service';

interface UseServicesResult {
  services: Service[];
  isLoading: boolean;
  error: Error | null;
  retry: () => void;
}

export function useServices(
  sortOrder: ServiceSortOrder = 'name',
): UseServicesResult {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [requestId, setRequestId] = useState(0);
  const previousRequestId = useRef(requestId);

  const retry = useCallback(() => {
    setRequestId((currentRequestId) => currentRequestId + 1);
  }, []);

  useEffect(() => {
    let isActive = true;
    const forceRefresh = requestId !== previousRequestId.current;
    previousRequestId.current = requestId;

    const loadServices = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const fetchedServices = forceRefresh
          ? await getServices(sortOrder, { forceRefresh: true })
          : await getServices(sortOrder);
        if (isActive) {
          setServices(fetchedServices);
        }
      } catch (cause) {
        if (isActive) {
          setError(
            cause instanceof Error
              ? cause
              : new Error('An unexpected error occurred while loading services.'),
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadServices();

    return () => {
      isActive = false;
    };
  }, [requestId, sortOrder]);

  return { services, isLoading, error, retry };
}
