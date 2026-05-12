'use client';

import { useEffect, useState } from 'react';
import { AxiosError } from 'axios';
import { api } from '@/lib/api';

export function useApiList<T>(url: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.get(url);
        const payload = response.data;
        if (!cancelled) {
          setData(payload.items ?? payload);
        }
      } catch (err) {
        const message =
          err instanceof AxiosError
            ? err.response?.data?.message ?? err.message
            : 'Unexpected error';

        if (!cancelled) {
          setError(Array.isArray(message) ? message.join(', ') : message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchData();

    return () => {
      cancelled = true;
    };
  }, [url]);

  return { data, loading, error };
}
