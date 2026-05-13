"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { RegionalData } from "@/types";

const REGION_CONFIG: Record<string, { color: string; glow: string; gridArea: string }> = {
  North:   { color: "#6366f1", glow: "shadow-indigo-500/60",   gridArea: "north"   },
  West:    { color: "#f59e0b", glow: "shadow-amber-500/60",    gridArea: "west"    },
  Central: { color: "#ec4899", glow: "shadow-pink-500/60",     gridArea: "central" },
  East:    { color: "#22c55e", glow: "shadow-green-500/60",    gridArea: "east"    },
  South:   { color: "#06b6d4", glow: "shadow-cyan-500/60",     gridArea: "south"   },
};

interface RegionalHeatmapProps {
  regionalData: RegionalData[];
  latestRegion?: string;
}

export default function RegionalHeatmap({ regionalData, latestRegion }: RegionalHeatmapProps) {
  const [activeRegion, setActiveRegion] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!latestRegion) return;
    setActiveRegion(latestRegion);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setActiveRegion(null), 1800);
    return () => clearTimeout(timerRef.current);
  }, [latestRegion]);

  const maxSales = Math.max(...regionalData.map((r) => r.sales), 1);

  const totalSales = regionalData.reduce((s, r) => s + r.sales, 0) || 1;

  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-4 h-full min-h-[280px] flex flex-col">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-300">Regional Performance</h3>
        <p className="text-xs text-gray-500 mt-0.5">India · 5 zones</p>
      </div>

      {/* Geographic grid layout resembling India's shape */}
      <div
        className="flex-1 grid gap-2"
        style={{
          gridTemplateAreas: `
            ". north ."
            "west central east"
            ". south ."
          `,
          gridTemplateColumns: "1fr 1fr 1fr",
          gridTemplateRows: "1fr 1fr 1fr",
        }}
      >
        {Object.entries(REGION_CONFIG).map(([region, cfg]) => {
          const data = regionalData.find((r) => r.region === region);
          const sales = data?.sales ?? 0;
          const share = ((sales / totalSales) * 100).toFixed(1);
          const barWidth = maxSales > 0 ? (sales / maxSales) * 100 : 0;
          const isActive = activeRegion === region;

          return (
            <div
              key={region}
              className={cn(
                "relative rounded-xl border p-2.5 flex flex-col justify-between transition-all duration-300 overflow-hidden",
                isActive
                  ? `border-opacity-80 shadow-lg ${cfg.glow}`
                  : "border-gray-700/60 bg-gray-800/40"
              )}
              style={{
                gridArea: cfg.gridArea,
                borderColor: isActive ? cfg.color : undefined,
                backgroundColor: isActive ? `${cfg.color}15` : undefined,
              }}
            >
              {/* Glow pulse overlay */}
              {isActive && (
                <div
                  className="absolute inset-0 animate-glow-pulse rounded-xl pointer-events-none"
                  style={{ backgroundColor: `${cfg.color}10` }}
                />
              )}

              <div className="flex items-center justify-between mb-1 relative z-10">
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: cfg.color }}>
                  {region}
                </span>
                <span className="text-[10px] text-gray-500">{share}%</span>
              </div>

              <div className="relative z-10">
                <p className="text-xs font-bold text-white tabular-nums leading-tight">
                  {sales >= 100000
                    ? `₹${(sales / 100000).toFixed(1)}L`
                    : sales >= 1000
                    ? `₹${(sales / 1000).toFixed(0)}k`
                    : `₹${sales.toFixed(0)}`}
                </p>
                {/* Mini bar */}
                <div className="mt-1.5 h-1 rounded-full bg-gray-700 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${barWidth}%`, backgroundColor: cfg.color }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live indicator */}
      {activeRegion && (
        <div className="mt-3 text-center text-xs text-gray-400 animate-pulse">
          Sale in{" "}
          <span style={{ color: REGION_CONFIG[activeRegion]?.color }}>
            {activeRegion}
          </span>{" "}
          India
        </div>
      )}
    </div>
  );
}
