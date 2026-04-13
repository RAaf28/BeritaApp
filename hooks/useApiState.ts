import { useCallback, useState } from 'react';

/**
 * Hook generik untuk membungkus pemanggilan async (loading / error / data).
 */
export function useApiState<T, A extends unknown[] = unknown[]>(
  fn: (...args: A) => Promise<T>,
) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(
    async (...args: A) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fn(...args);
        setData(result);
        return result;
      } catch (e) {
        const err = e instanceof Error ? e : new Error(String(e));
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fn],
  );

  return { data, loading, error, execute };
}
