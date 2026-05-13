"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";

export interface CityData {
  city: string;
  sales: number;
  orders: number;
}

const COLORS = [
  "#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd",
  "#818cf8", "#6366f1", "#4f46e5", "#4338ca",
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as CityData;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-xs shadow-xl">
      <p className="text-white font-semibold mb-1">{label}</p>
      <div className="space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-gray-400">Revenue</span>
          <span className="text-indigo-400 font-bold">
            {d.sales >= 100000 ? `₹${(d.sales / 100000).toFixed(1)}L` : `₹${(d.sales / 1000).toFixed(1)}k`}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-400">Orders</span>
          <span className="text-gray-300">{d.orders}</span>
        </div>
      </div>
    </div>
  );
};

interface CityPerformanceProps {
  data: CityData[];
}

export function CityPerformance({ data }: CityPerformanceProps) {
  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 h-full min-h-[260px]">
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-gray-300">Top Cities by Revenue</h3>
        <p className="text-xs text-gray-500 mt-0.5">Top 8 performing cities</p>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-500 text-sm">Awaiting data…</div>
      ) : (
        <ResponsiveContainer width="100%" height={210}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: "#6b7280", fontSize: 10 }}
              tickLine={false} axisLine={false}
              tickFormatter={(v) =>
                v >= 100000 ? `₹${(v / 100000).toFixed(0)}L` :
                v >= 1000   ? `₹${(v / 1000).toFixed(0)}k`   : `₹${v}`
              }
            />
            <YAxis
              type="category" dataKey="city"
              tick={{ fill: "#9ca3af", fontSize: 10 }}
              tickLine={false} axisLine={false}
              width={80}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#1f2937" }} />
            <Bar dataKey="sales" radius={[0, 4, 4, 0]} maxBarSize={18}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
