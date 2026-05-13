"use client";

import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, BarChart3, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  dollar: DollarSign,
  cart: ShoppingCart,
  trending: TrendingUp,
  bar: BarChart3,
  users: Users,
};

interface KPICardProps {
  title: string;
  value: string;
  change?: number;
  icon?: keyof typeof ICON_MAP;
  subtitle?: string;
}

export function KPICard({ title, value, change, icon = "dollar", subtitle }: KPICardProps) {
  const Icon = ICON_MAP[icon];
  const isPositive = (change ?? 0) >= 0;

  return (
    <div className="relative overflow-hidden rounded-xl bg-gray-900 border border-gray-800 p-5 flex flex-col gap-3 hover:border-gray-700 transition-colors">
      {/* Top row */}
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{title}</span>
        <div className="w-9 h-9 rounded-lg bg-indigo-600/20 flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 text-indigo-400" />
        </div>
      </div>

      {/* Value */}
      <div>
        <p className="text-2xl font-bold text-white tabular-nums">{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>

      {/* Change badge */}
      {change !== undefined && (
        <div
          className={cn(
            "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full w-fit",
            isPositive
              ? "bg-green-500/10 text-green-400"
              : "bg-red-500/10 text-red-400"
          )}
        >
          {isPositive ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          {isPositive ? "+" : ""}
          {change.toFixed(1)}% vs last period
        </div>
      )}

      {/* Subtle gradient accent */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
    </div>
  );
}
