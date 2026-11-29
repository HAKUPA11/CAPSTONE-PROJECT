/**
 * useQueue.js - Live OPD patient queue hook for doctor views.
 * Polls every 20 seconds and also reacts immediately to cross-tab (`storage`) and
 * same-tab (`mk-storage`) localStorage updates when a patient submits a summary.
 */
import { useCallback, useEffect, useState } from 'react'; // React hooks
import { getQueue } from '@/services/doctorService'; // Fetches and sorts the OPD queue

/** Live patient queue. Refreshes when another tab submits a patient, and every 20 s. */
export default function useQueue() {
  const [queue, setQueue] = useState([]); // Ordered list of patient queue records
  const [loading, setLoading] = useState(true); // Initial fetch indicator
  const [error, setError] = useState(''); // Error message if queue load fails

  // Fetch queue from doctorService and update state
  const load = useCallback(async () => {
    try { setQueue(await getQueue()); setError(''); } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);

  // Load immediately, poll every 20s, and subscribe to browser storage change events
  useEffect(() => {
    load();
    const timer = setInterval(load, 20000); // Background refresh interval
    window.addEventListener('storage', load); // Fires when another browser tab updates localStorage
    window.addEventListener('mk-storage', load); // Fires when the same tab updates localStorage
    return () => {
      clearInterval(timer);
      window.removeEventListener('storage', load);
      window.removeEventListener('mk-storage', load);
    };
  }, [load]);

  return { queue, loading, error, reload: load };
}
