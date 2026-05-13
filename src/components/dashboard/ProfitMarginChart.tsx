"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";

export interface MarginData {
  name: string;
  sales: number;
  profit: number;
  margin: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const sales  = payload.find((p: any) => p.dataKey === "sales")?.value  ?? 0;
  const profit = payload.find((p: any) => p.dataKey === "profit")?.value ?? 0;
  const margin = sales > 0 ? ((profit / sales) * 100).toFixed(1) : "0";
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-xs shadow-xl">
      <p className="text-white font-semibold mb-2">{label}</p>
      <div className="space-y-1">
        <div className="flex justify-between gap-6">
          <span className="text-gray-400">Revenue</span>
          <span className="text-indigo-400 font-bold">₹{(sales / 1000).toFixed(1)}k</span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-gray-400">Profit</span>
          <span className="text-green-400 font-bold">₹{(profit / 1000).toFixed(1)}k</span>
        </div>
        <div className="flex justify-between gap-6 border-t border-gray-700 pt-1 mt-1">
          <span className="text-gray-400">Margin</span>
          <span className={`font-bold ${parseFloat(margin) >= 20 ? "text-green-400" : "text-amber-400"}`}>
            {margin}%
          </span>
        </div>
      </div>
    </div>
  );
};

interface ProfitMarginChartProps {
  data: MarginData[];
}

export function ProfitMarginChart({ data }: ProfitMarginChartProps) {
  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 h-full min-h-[260px]">
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-gray-300">Revenue vs Profit by Category</h3>
        <p className="text-xs text-gray-500 mt-0.5">Side-by-side comparison</p>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-500 text-sm">Awaiting data…</div>
      ) : (
        <ResponsiveContainer width="100%" height={210}>
          <BarChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: "#9ca3af", fontSize: 9 }}
              tickLine={false} axisLine={false}
            />
            <YAxis
              tick={{ fill: "#6b7280", fontSize: 10 }}
              tickLine={false} axisLine={false}
              tickFormatter={(v) => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#1f2937" }} />
            <Legend wrapperStyle={{ fontSize: "11px", color: "#9ca3af", paddingTop: "8px" }} />
            <Bar dataKey="sales"  name="Revenue" fill="#6366f1" radius={[3, 3, 0, 0]} maxBarSize={28} />
            <Bar dataKey="profit" name="Profit"  fill="#22c55e" radius={[3, 3, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
