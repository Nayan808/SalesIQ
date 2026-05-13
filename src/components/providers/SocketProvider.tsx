"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useSocket } from "@/hooks/useSocket";
import type { SaleRow } from "@/types";

interface SocketContextValue {
  salesData: SaleRow[];
  isConnected: boolean;
  latestRow: SaleRow | null;
  error: string | null;
}

const SocketContext = createContext<SocketContextValue>({
  salesData: [],
  isConnected: false,
  latestRow: null,
  error: null,
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const value = useSocket();
  const lastAlertId = useRef<string | null>(null);

  // Low-stock toast lives here so it fires on both dashboards
  useEffect(() => {
    const row = value.latestRow;
    if (!row || row.stockCount >= 10) return;
    if (row.orderId === lastAlertId.current) return;
    lastAlertId.current = row.orderId;
    toast.warning("Low Stock Alert", {
      description: `"${row.productName}" — only ${row.stockCount} units left.`,
      duration: 5000,
    });
  }, [value.latestRow]);

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export const useSalesData = () => useContext(SocketContext);
