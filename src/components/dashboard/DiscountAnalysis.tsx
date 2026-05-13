"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";

export interface DiscountTier {
  tier: string;
  orders: number;
  avgProfit: number;
  avgSales: number;
  marginPct: number;
}

const TIER_COLORS: Record<string, string> = {
  "No Discount":  "#22c55e",
  "Low (1–15%)":  "#6366f1",
  "Mid (16–30%)": "#f59e0b",
  "High (31%+)":  "#ef4444",
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as DiscountTier;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-xs shadow-xl">
      <p className="text-white font-semibold mb-2">{label}</p>
      <div className="space-y-1">
        <div className="flex justify-between gap-6">
          <span className="text-gray-400">Orders</span>
          <span className="text-gray-300">{d.orders}</span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-gray-400">Avg Profit</span>
          <span className={d.avgProfit >= 0 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
            ₹{d.avgProfit.toFixed(0)}
          </span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-gray-400">Avg Margin</span>
          <span className={d.marginPct >= 15 ? "text-green-400" : "text-amber-400"}>
            {d.marginPct.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
};

interface DiscountAnalysisProps {
  data: DiscountTier[];
}

export function DiscountAnalysis({ data }: DiscountAnalysisProps) {
  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 h-full min-h-[260px]">
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-gray-300">Discount Impact</h3>
        <p className="text-xs text-gray-500 mt-0.5">Avg profit per discount tier</p>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-500 text-sm">Awaiting data…</div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis
                dataKey="tier"
                tick={{ fill: "#9ca3af", fontSize: 9 }}
                tickLine={false} axisLine={false}
              />
              <YAxis
                tick={{ fill: "#6b7280", fontSize: 10 }}
                tickLine={false} axisLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "#1f2937" }} />
              <Bar dataKey="avgProfit" radius={[3, 3, 0, 0]} maxBarSize={36}>
                {data.map((d) => (
                  <Cell key={d.tier} fill={TIER_COLORS[d.tier] ?? "#6366f1"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Tier legend */}
          <div className="grid grid-cols-2 gap-1.5 mt-3">
            {data.map((d) => (
              <div key={d.tier} className="flex items-center gap-2 bg-gray-800/60 rounded-lg px-2 py-1.5">
                <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: TIER_COLORS[d.tier] }} />
                <span className="text-[10px] text-gray-400 flex-1 truncate">{d.tier}</span>
                <span className="text-[10px] font-semibold text-gray-300">{d.orders}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
