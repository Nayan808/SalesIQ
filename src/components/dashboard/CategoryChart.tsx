"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

export interface CategoryData {
  name: string;
  sales: number;
  profit: number;
  orders: number;
  margin: number;
}

const COLORS = ["#6366f1", "#f59e0b", "#22c55e", "#ec4899", "#06b6d4"];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    const d = payload[0].payload as CategoryData;
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-xs shadow-xl">
        <p className="text-white font-semibold mb-2">{label}</p>
        <div className="space-y-1">
          <div className="flex justify-between gap-6">
            <span className="text-gray-400">Revenue</span>
            <span className="text-white font-bold">
              ₹{(d.sales / 1000).toFixed(1)}k
            </span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-gray-400">Profit</span>
            <span className="text-green-400 font-bold">
              ₹{(d.profit / 1000).toFixed(1)}k
            </span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-gray-400">Orders</span>
            <span className="text-gray-300">{d.orders}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-gray-400">Margin</span>
            <span className="text-amber-400">{d.margin.toFixed(1)}%</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

interface CategoryChartProps {
  data: CategoryData[];
}

export function CategoryChart({ data }: CategoryChartProps) {
  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 h-full min-h-[240px]">
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-gray-300">Revenue by Category</h3>
        <p className="text-xs text-gray-500 mt-0.5">Live breakdown from stream</p>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-40 text-gray-500 text-sm">
          Awaiting data…
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: "#6b7280", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) =>
                v >= 100000 ? `₹${(v / 100000).toFixed(0)}L` :
                v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`
              }
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fill: "#9ca3af", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={110}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#1f2937" }} />
            <Bar dataKey="sales" radius={[0, 4, 4, 0]} maxBarSize={20}>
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
