import { useState, useEffect, useCallback, useRef } from 'react';

export function useAutoRefresh(fetchFn, intervalMs = 3_600_000) {
  const [data,        setData]        = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [countdown,   setCountdown]   = useState(intervalMs / 1000);
  const timerRef    = useRef(null);
  const cdRef       = useRef(null);

  const doFetch = useCallback(async (manual = false) => {
    if (manual) setLoading(true);
    try {
      const r = await fetchFn();
      setData(r);
      setError(null);
      setLastRefresh(new Date());
      setCountdown(intervalMs / 1000);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, intervalMs]);

  useEffect(() => {
    doFetch();
    timerRef.current = setInterval(() => doFetch(), intervalMs);
    return () => clearInterval(timerRef.current);
  }, [doFetch, intervalMs]);

  useEffect(() => {
    cdRef.current = setInterval(() => setCountdown(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(cdRef.current);
  }, [lastRefresh]);

  const refresh = useCallback(() => {
    clearInterval(timerRef.current);
    doFetch(true);
    timerRef.current = setInterval(() => doFetch(), intervalMs);
  }, [doFetch, intervalMs]);

  return { data, loading, error, lastRefresh, countdown, refresh };
}
