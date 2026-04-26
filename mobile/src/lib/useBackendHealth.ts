import { useEffect, useState } from 'react';

import { fetchHealth, type HealthResponse } from './api';

export type BackendStatus = 'unknown' | 'ok' | 'offline';

export interface BackendHealth {
  status: BackendStatus;
  data: HealthResponse | null;
  lastCheckedAt: Date | null;
  refresh: () => void;
}

/**
 * Polls the backend `/health` endpoint at a fixed interval and surfaces the
 * status as a small pill on Home. Returns 'offline' on any network error
 * (incl. timeout) — the fallback path stays Local repos.
 */
export function useBackendHealth(intervalMs = 30_000): BackendHealth {
  const [status, setStatus] = useState<BackendStatus>('unknown');
  const [data, setData] = useState<HealthResponse | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<Date | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function probe() {
      try {
        const h = await fetchHealth();
        if (cancelled) return;
        setStatus('ok');
        setData(h);
        setLastCheckedAt(new Date());
      } catch {
        if (cancelled) return;
        setStatus('offline');
        setData(null);
        setLastCheckedAt(new Date());
      }
    }
    void probe();
    const id = setInterval(probe, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [intervalMs, tick]);

  return { status, data, lastCheckedAt, refresh: () => setTick((t) => t + 1) };
}
