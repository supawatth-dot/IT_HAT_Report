"use client";

import { useEffect, useState } from "react";

type RealtimePayload = {
  activeIncidents: number;
  onlineAssets: number;
  queueWaitMinutes: number;
  generatedAt: string;
};

const initialState: RealtimePayload = {
  activeIncidents: 0,
  onlineAssets: 0,
  queueWaitMinutes: 0,
  generatedAt: "",
};

export function useRealtimeMetrics(intervalMs = 15000) {
  const [metrics, setMetrics] = useState<RealtimePayload>(initialState);

  useEffect(() => {
    let mounted = true;

    async function fetchMetrics() {
      try {
        const res = await fetch("/api/realtime", { cache: "no-store" });
        const data = (await res.json()) as RealtimePayload;
        if (mounted) setMetrics(data);
      } catch {
        // Keep prior values on transient errors.
      }
    }

    fetchMetrics();
    const timer = setInterval(fetchMetrics, intervalMs);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [intervalMs]);

  return metrics;
}
