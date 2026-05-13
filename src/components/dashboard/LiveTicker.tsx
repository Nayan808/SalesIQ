"use client";

import { useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SaleRow } from "@/types";

const REGION_COLOR: Record<string, string> = {
  East: "text-indigo-400",
  West: "text-green-400",
  South: "text-amber-400",
  Central: "text-pink-400",
};

interface LiveTickerProps {
  rows: SaleRow[];
  isConnected: boolean;
}

export function LiveTicker({ rows, isConnected }: LiveTickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [rows]);

  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-4 flex flex-col h-full min-h-[280px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-300">Live Feed</h3>
        <div
          className={cn(
            "flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full",
            isConnected
              ? "bg-green-500/10 text-green-400"
              : "bg-red-500/10 text-red-400"
          )}
        >
          <span
            className={cn(
              "w-1.5 h-1.5 rounded-full",
              isConnected ? "bg-green-400 animate-pulse" : "bg-red-400"
            )}
          />
          {isConnected ? "Streaming" : "Offline"}
        </div>
      </div>

      {/* Rows */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto space-y-2 pr-1"
      >
        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-500/30 border-t-indigo-500 animate-spin mb-3" />
            <p className="text-xs text-gray-500">Waiting for stream…</p>
            <p className="text-xs text-gray-600 mt-1">Connecting to data stream…</p>
          </div>
        ) : (
          rows.map((row, i) => (
            <div
              key={`${row.orderId}-${i}`}
              className={cn(
                "rounded-lg bg-gray-800/50 border border-gray-700/50 p-2.5 text-xs",
                i === 0 && "animate-ticker-slide border-indigo-500/30 bg-indigo-900/10"
              )}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <span className="font-semibold text-white truncate max-w-[140px]">
                  {row.productName}
                </span>
                <span className="text-green-400 font-bold tabular-nums flex-shrink-0">
                  ₹{Number(row.sales.toFixed(0)).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <span className={cn("font-medium", REGION_COLOR[row.region] ?? "text-gray-400")}>
                  {row.region}
                </span>
                <span>·</span>
                <span className="truncate">{row.customerName}</span>
                {row.stockCount < 10 && (
                  <Badge variant="warning" className="ml-auto flex-shrink-0 text-[10px] py-0">
                    Low Stock: {row.stockCount}
                  </Badge>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
