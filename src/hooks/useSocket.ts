"use client";

import { useEffect, useRef, useState } from "react";
import type { SaleRow } from "@/types";

export function useSocket() {
  const [salesData,   setSalesData]   = useState<SaleRow[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [latestRow,   setLatestRow]   = useState<SaleRow | null>(null);
  const [error,       setError]       = useState<string | null>(null);

  const timerRef  = useRef<ReturnType<typeof setInterval>>();
  const errCount  = useRef(0);
  const seeded    = useRef(false);

  useEffect(() => {
    // Load all 800 historical rows instantly so every chart renders immediately
    const seed = async () => {
      try {
        const res = await fetch("/api/seed", { cache: "force-cache" });
        if (!res.ok) return;
        const rows: SaleRow[] = await res.json();
        setSalesData(rows);
        setLatestRow(rows[rows.length - 1] ?? null);
        setIsConnected(true);
      } catch {
        // Non-fatal — live polling will still populate data
      } finally {
        seeded.current = true;
      }
    };

    const poll = async () => {
      try {
        const res = await fetch("/api/stream", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const row: SaleRow = await res.json();

        setLatestRow(row);
        setSalesData((prev) => {
          const next = [...prev, row];
          return next.length > 1500 ? next.slice(-1500) : next;
        });
        setIsConnected(true);
        errCount.current = 0;
        setError(null);
      } catch {
        errCount.current += 1;
        if (errCount.current >= 3) {
          setIsConnected(false);
          setError("Stream unavailable");
        }
      }
    };

    seed().then(() => {
      poll(); // first live row right after seed
      timerRef.current = setInterval(poll, 2000);
    });

    return () => clearInterval(timerRef.current);
  }, []);

  return { salesData, isConnected, latestRow, error };
}
