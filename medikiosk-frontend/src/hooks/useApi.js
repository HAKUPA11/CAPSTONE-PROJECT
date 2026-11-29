/**
 * useApi.js - Generic async request hook.
 * Wraps any Promise-returning service call with `data`, `loading`, `error`, and `run`.
 */
import { useCallback, useEffect, useState } from 'react'; // React hooks

/**
 * Wraps any async service function with loading / error state.
 *   const { data, loading, error, run } = useApi(doctorService.getQueue, { immediate: true });
 */
export default function useApi(fn, { immediate = false, args = [] } = {}) {
  const [data, setData] = useState(null); // Latest resolved payload
  const [loading, setLoading] = useState(immediate); // True while the request is in flight
  const [error, setError] = useState(null); // User-friendly error message or null

  // Execute the wrapped async function, updating loading/data/error states
  const run = useCallback(
    async (...callArgs) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fn(...callArgs);
        setData(result);
        return result;
      } catch (e) {
        setError(e.message || 'Something went wrong. Please try again.');
        throw e; // Re-throw so callers can also handle errors locally
      } finally {
        setLoading(false);
      }
    },
    [fn]
  );

  // Optionally auto-run once on mount when `immediate` is true
  useEffect(() => {
    if (immediate) run(...args).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, loading, error, run, setData };
}
