"use client";

import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend,
} from "recharts";

export interface SegmentData {
  metric: string;
  Individual: number;
  Business: number;
  Enterprise: number;
}

const SEG_COLORS: Record<string, string> = {
  Individual: "#6366f1",
  Business:   "#f59e0b",
  Enterprise: "#22c55e",
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-xs shadow-xl">
      <p className="text-white font-semibold mb-2">{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-gray-400">{p.dataKey}:</span>
          <span className="text-white font-semibold">{p.value.toFixed(1)}</span>
        </div>
      ))}
    </div>
  );
};

interface SegmentRevenueProps {
  data: SegmentData[];
  totals: Record<string, { sales: number; orders: number; customers: number }>;
}

export function SegmentRevenue({ data, totals }: SegmentRevenueProps) {
  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 h-full min-h-[260px]">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-300">Segment Comparison</h3>
        <p className="text-xs text-gray-500 mt-0.5">Radar: Revenue · Profit · Orders</p>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-500 text-sm">Awaiting data…</div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={170}>
            <RadarChart data={data}>
              <PolarGrid stroke="#1f2937" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: "#9ca3af", fontSize: 9 }} />
              <PolarRadiusAxis tick={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              {Object.keys(SEG_COLORS).map((seg) => (
                <Radar
                  key={seg}
                  name={seg}
                  dataKey={seg}
                  stroke={SEG_COLORS[seg]}
                  fill={SEG_COLORS[seg]}
                  fillOpacity={0.15}
                  strokeWidth={1.5}
                />
              ))}
              <Legend wrapperStyle={{ fontSize: "10px", color: "#9ca3af", paddingTop: "4px" }} />
            </RadarChart>
          </ResponsiveContainer>

          {/* Totals summary */}
          <div className="space-y-1.5 mt-2">
            {Object.entries(totals).map(([seg, d]) => (
              <div key={seg} className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: SEG_COLORS[seg] }} />
                <span className="text-gray-400 w-20">{seg}</span>
                <span className="text-white font-semibold flex-1 tabular-nums">
                  {d.sales >= 100000 ? `₹${(d.sales / 100000).toFixed(1)}L` : `₹${(d.sales / 1000).toFixed(1)}k`}
                </span>
                <span className="text-gray-600">{d.orders} orders</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
