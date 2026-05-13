"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import type { CustomerSegment } from "@/types";

interface CustomerSegmentationProps {
  segments: CustomerSegment[];
  totalCustomers: number;
}

const TIER_DESCRIPTIONS: Record<string, string> = {
  VIP: "Spend ≥ $1,000",
  Regular: "$200 – $999",
  Occasional: "Spend < $200",
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload?.length) {
    const d = payload[0].payload as CustomerSegment;
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-xs shadow-xl">
        <p className="text-white font-semibold">{d.name}</p>
        <p className="text-gray-400">{d.value} customers</p>
        <p className="text-gray-400">{d.percentage}%</p>
      </div>
    );
  }
  return null;
};

export function CustomerSegmentation({ segments, totalCustomers }: CustomerSegmentationProps) {
  return (
    <div className="rounded-xl bg-gray-900 border border-gray-800 p-5 h-full min-h-[280px]">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-300">Customer Segments</h3>
        <p className="text-xs text-gray-500 mt-0.5">{totalCustomers} unique customers</p>
      </div>

      {totalCustomers === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
          Awaiting data…
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={segments}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >
                {segments.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="space-y-2 mt-2">
            {segments.map((seg) => (
              <div key={seg.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="text-xs text-gray-300 flex-1">{seg.name}</span>
                <span className="text-xs text-gray-500">{TIER_DESCRIPTIONS[seg.name]}</span>
                <span
                  className="text-xs font-semibold tabular-nums ml-2"
                  style={{ color: seg.color }}
                >
                  {seg.percentage}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
