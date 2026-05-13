"use client";

import { useMemo } from "react";
import { KPICard } from "@/components/dashboard/KPICard";
import { ProfitMarginChart, type MarginData } from "@/components/dashboard/ProfitMarginChart";
import { CityPerformance, type CityData } from "@/components/dashboard/CityPerformance";
import { DiscountAnalysis, type DiscountTier } from "@/components/dashboard/DiscountAnalysis";
import { SegmentRevenue, type SegmentData } from "@/components/dashboard/SegmentRevenue";
import { useSalesData } from "@/components/providers/SocketProvider";
import { formatCurrency } from "@/lib/utils";

export default function InsightsPage() {
  const { salesData } = useSalesData();

  // ── KPIs ──────────────────────────────────────────────────────────────────
  const kpis = useMemo(() => {
    const totalSales   = salesData.reduce((s, r) => s + r.sales,    0);
    const totalProfit  = salesData.reduce((s, r) => s + r.profit,   0);
    const totalUnits   = salesData.reduce((s, r) => s + r.quantity, 0);
    const avgDiscount  = salesData.length
      ? (salesData.reduce((s, r) => s + r.discount, 0) / salesData.length) * 100
      : 0;
    const profitMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
    const uniqueCustomers = new Set(salesData.map((r) => r.customerName)).size;
    return { totalUnits, avgDiscount, profitMargin, uniqueCustomers };
  }, [salesData]);

  // ── Revenue vs Profit per category ───────────────────────────────────────
  const marginData = useMemo<MarginData[]>(() => {
    const map = new Map<string, { sales: number; profit: number }>();
    for (const row of salesData) {
      if (!map.has(row.category)) map.set(row.category, { sales: 0, profit: 0 });
      const e = map.get(row.category)!;
      e.sales += row.sales; e.profit += row.profit;
    }
    return Array.from(map.entries())
      .map(([name, d]) => ({
        name: name.replace(" & ", " &\n"),   // wrap long names
        sales:  Math.round(d.sales),
        profit: Math.round(d.profit),
        margin: d.sales > 0 ? (d.profit / d.sales) * 100 : 0,
      }))
      .sort((a, b) => b.sales - a.sales);
  }, [salesData]);

  // ── Top 8 cities ─────────────────────────────────────────────────────────
  const cityData = useMemo<CityData[]>(() => {
    const map = new Map<string, { sales: number; orders: number }>();
    for (const row of salesData) {
      if (!map.has(row.city)) map.set(row.city, { sales: 0, orders: 0 });
      const e = map.get(row.city)!;
      e.sales += row.sales; e.orders += 1;
    }
    return Array.from(map.entries())
      .map(([city, d]) => ({ city, ...d }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 8);
  }, [salesData]);

  // ── Discount tiers ────────────────────────────────────────────────────────
  const discountData = useMemo<DiscountTier[]>(() => {
    const tiers: Record<string, { profits: number[]; sales: number[] }> = {
      "No Discount":  { profits: [], sales: [] },
      "Low (1–15%)":  { profits: [], sales: [] },
      "Mid (16–30%)": { profits: [], sales: [] },
      "High (31%+)":  { profits: [], sales: [] },
    };
    for (const row of salesData) {
      const d = row.discount * 100;
      const key =
        d === 0    ? "No Discount"  :
        d <= 15    ? "Low (1–15%)"  :
        d <= 30    ? "Mid (16–30%)" :
                     "High (31%+)";
      tiers[key].profits.push(row.profit);
      tiers[key].sales.push(row.sales);
    }
    return Object.entries(tiers).map(([tier, { profits, sales }]) => {
      const avgProfit = profits.length ? profits.reduce((a, b) => a + b, 0) / profits.length : 0;
      const avgSales  = sales.length   ? sales.reduce((a, b)   => a + b, 0) / sales.length   : 0;
      return {
        tier,
        orders:    profits.length,
        avgProfit: Math.round(avgProfit),
        avgSales:  Math.round(avgSales),
        marginPct: avgSales > 0 ? (avgProfit / avgSales) * 100 : 0,
      };
    });
  }, [salesData]);

  // ── Segment radar data ────────────────────────────────────────────────────
  const { segmentRadar, segmentTotals } = useMemo(() => {
    const totals: Record<string, { sales: number; profit: number; orders: number; customers: Set<string> }> = {};

    for (const row of salesData) {
      if (!totals[row.segment])
        totals[row.segment] = { sales: 0, profit: 0, orders: 0, customers: new Set() };
      const e = totals[row.segment];
      e.sales += row.sales; e.profit += row.profit;
      e.orders += 1; e.customers.add(row.customerName);
    }

    const segments = Object.keys(totals);
    const maxSales  = Math.max(...segments.map((s) => totals[s].sales),  1);
    const maxProfit = Math.max(...segments.map((s) => totals[s].profit), 1);
    const maxOrders = Math.max(...segments.map((s) => totals[s].orders), 1);

    const normalize = (v: number, max: number) => parseFloat(((v / max) * 100).toFixed(1));

    const radar: SegmentData[] = [
      { metric: "Revenue",  ...Object.fromEntries(segments.map((s) => [s, normalize(totals[s].sales,   maxSales)])) as any },
      { metric: "Profit",   ...Object.fromEntries(segments.map((s) => [s, normalize(totals[s].profit,  maxProfit)])) as any },
      { metric: "Orders",   ...Object.fromEntries(segments.map((s) => [s, normalize(totals[s].orders,  maxOrders)])) as any },
      { metric: "Customers",...Object.fromEntries(segments.map((s) => [s, normalize(totals[s].customers.size, Math.max(...segments.map((x) => totals[x].customers.size), 1))])) as any },
    ];

    const flatTotals: Record<string, { sales: number; orders: number; customers: number }> =
      Object.fromEntries(
        segments.map((s) => [s, { sales: totals[s].sales, orders: totals[s].orders, customers: totals[s].customers.size }])
      );

    return { segmentRadar: radar, segmentTotals: flatTotals };
  }, [salesData]);

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Row 1 — KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Units Sold"
          value={kpis.totalUnits.toLocaleString("en-IN")}
          change={9.3}
          icon="cart"
          subtitle="Across all categories"
        />
        <KPICard
          title="Unique Customers"
          value={kpis.uniqueCustomers.toLocaleString("en-IN")}
          change={14.1}
          icon="users"
          subtitle="Lifetime stream"
        />
        <KPICard
          title="Profit Margin"
          value={`${kpis.profitMargin.toFixed(1)}%`}
          change={kpis.profitMargin >= 20 ? 3.2 : -1.8}
          icon="trending"
          subtitle="Overall net margin"
        />
        <KPICard
          title="Avg Discount"
          value={`${kpis.avgDiscount.toFixed(1)}%`}
          change={-0.8}
          icon="bar"
          subtitle="Per transaction"
        />
      </div>

      {/* Row 2 — Revenue vs Profit + Segment Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <ProfitMarginChart data={marginData} />
        </div>
        <SegmentRevenue data={segmentRadar} totals={segmentTotals} />
      </div>

      {/* Row 3 — City performance + Discount impact */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <CityPerformance data={cityData} />
        </div>
        <DiscountAnalysis data={discountData} />
      </div>
    </>
  );
}
