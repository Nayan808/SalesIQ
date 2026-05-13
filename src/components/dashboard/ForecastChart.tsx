"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { useMemo } from "react";
import { generateForecast } from "@/lib/forecast";
import type { DailySales } from "@/types";

interface ForecastChartProps {
  dailySales: DailySales[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-xl text-xs">
        <p className="text-gray-400 mb-2">{label}</p>
        {payload.map((p: any) => (
          <div key={p.dataKey} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-gray-300 capitalize">{p.dataKey}:</span>
            <span className="text-white font-semibold">
              ₹{Number(p.value).toLocaleString("en-IN")}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function ForecastChart({ dailySales }: ForecastChartProps) {
  const forecastData = useMemo(() => generateForecast(dailySales, 5), [dailySales]);

  const todayLabel =
    forecastData.length > 0
      ? forecastData.find((d) => d.actual !== undefined && !forecastData[forecastData.indexOf(d) + 1]?.actual)?.date
      : null;

  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 h-full min-h-[280px]">
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-gray-300">Sales Forecast</h3>
        <p className="text-xs text-gray-500 mt-0.5">Linear regression · next 5 days</p>
      </div>

      {forecastData.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
          Collecting data for forecast…
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={forecastData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "#6b7280", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: "#6b7280", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `₹${v >= 100000 ? `${(v / 100000).toFixed(0)}L` : v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            {todayLabel && (
              <ReferenceLine
                x={todayLabel}
                stroke="#6366f1"
                strokeDasharray="4 4"
                label={{ value: "Today", fill: "#6366f1", fontSize: 10 }}
              />
            )}
            <Line
              type="monotone"
              dataKey="actual"
              stroke="#6366f1"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls={false}
            />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      <div className="flex items-center gap-4 mt-3">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <span className="w-4 h-0.5 bg-indigo-500 inline-block" />
          Actual
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <span className="w-4 h-0.5 bg-amber-500 inline-block border-dashed border-b border-amber-500" style={{ background: "repeating-linear-gradient(90deg, #f59e0b 0 5px, transparent 5px 10px)", height: "2px" }} />
          Forecast
        </div>
      </div>
    </div>
  );
}
