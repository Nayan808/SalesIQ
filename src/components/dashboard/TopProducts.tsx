"use client";

import { TrendingUp } from "lucide-react";

export interface ProductEntry {
  name: string;
  sales: number;
}

const RANK_COLORS = ["#f59e0b", "#9ca3af", "#b45309", "#6366f1", "#22c55e"];

interface TopProductsProps {
  products: ProductEntry[];
}

export function TopProducts({ products }: TopProductsProps) {
  const max = products[0]?.sales ?? 1;

  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 h-full min-h-[240px]">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold text-gray-300">Top Products</h3>
          <p className="text-xs text-gray-500 mt-0.5">By cumulative revenue</p>
        </div>
        <TrendingUp className="w-4 h-4 text-indigo-400" />
      </div>

      {products.length === 0 ? (
        <div className="flex items-center justify-center h-40 text-gray-500 text-sm">
          Awaiting data…
        </div>
      ) : (
        <ol className="space-y-3">
          {products.map((p, i) => {
            const barPct = (p.sales / max) * 100;
            const color = RANK_COLORS[i] ?? "#6b7280";
            return (
              <li key={p.name} className="flex items-center gap-3">
                {/* Rank */}
                <span
                  className="text-xs font-bold tabular-nums w-5 text-center flex-shrink-0"
                  style={{ color }}
                >
                  {i + 1}
                </span>

                {/* Bar + label */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs text-gray-300 truncate max-w-[150px]">
                      {p.name}
                    </span>
                    <span className="text-xs font-semibold text-white tabular-nums ml-2 flex-shrink-0">
                      {p.sales >= 100000
                        ? `₹${(p.sales / 100000).toFixed(1)}L`
                        : `₹${(p.sales / 1000).toFixed(1)}k`}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-gray-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${barPct}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
