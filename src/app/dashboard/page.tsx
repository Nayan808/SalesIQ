"use client";

import { useMemo } from "react";
import { KPICard } from "@/components/dashboard/KPICard";
import { LiveTicker } from "@/components/dashboard/LiveTicker";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { ForecastChart } from "@/components/dashboard/ForecastChart";
import { CustomerSegmentation } from "@/components/dashboard/CustomerSegmentation";
import { CategoryChart, type CategoryData } from "@/components/dashboard/CategoryChart";
import { TopProducts, type ProductEntry } from "@/components/dashboard/TopProducts";
import RegionalHeatmap from "@/components/dashboard/RegionalHeatmap";
import { useSalesData } from "@/components/providers/SocketProvider";
import { formatCurrency } from "@/lib/utils";
import type { DailySales, RegionalData, CustomerSegment } from "@/types";

export default function OverviewPage() {
  const { salesData, isConnected, latestRow } = useSalesData();

  const kpis = useMemo(() => {
    const totalSales  = salesData.reduce((s, r) => s + r.sales,  0);
    const totalProfit = salesData.reduce((s, r) => s + r.profit, 0);
    const totalOrders = new Set(salesData.map((r) => r.orderId)).size;
    const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
    return { totalSales, totalProfit, totalOrders, avgOrderValue };
  }, [salesData]);

  const dailySales = useMemo<DailySales[]>(() => {
    const map = new Map<string, { sales: number; profit: number; orders: Set<string> }>();
    for (const row of salesData) {
      if (!map.has(row.orderDate))
        map.set(row.orderDate, { sales: 0, profit: 0, orders: new Set() });
      const e = map.get(row.orderDate)!;
      e.sales  += row.sales;
      e.profit += row.profit;
      e.orders.add(row.orderId);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
      .slice(-30)
      .map(([date, d]) => ({ date, sales: Math.round(d.sales), profit: Math.round(d.profit), orders: d.orders.size }));
  }, [salesData]);

  const regionalData = useMemo<RegionalData[]>(() => {
    const map = new Map<string, { sales: number; orders: number }>();
    for (const row of salesData) {
      if (!map.has(row.region)) map.set(row.region, { sales: 0, orders: 0 });
      const e = map.get(row.region)!;
      e.sales += row.sales; e.orders += 1;
    }
    return Array.from(map.entries()).map(([region, d]) => ({ region, ...d }));
  }, [salesData]);

  const customerSegments = useMemo<CustomerSegment[]>(() => {
    const spend = new Map<string, number>();
    for (const row of salesData)
      spend.set(row.customerName, (spend.get(row.customerName) ?? 0) + row.sales);
    let vip = 0, regular = 0, occasional = 0;
    for (const total of Array.from(spend.values())) {
      if      (total >= 5000) vip++;
      else if (total >= 1500) regular++;
      else                    occasional++;
    }
    const total = vip + regular + occasional || 1;
    return [
      { name: "VIP",        value: vip,        percentage: Math.round((vip        / total) * 100), color: "#f59e0b" },
      { name: "Regular",    value: regular,    percentage: Math.round((regular    / total) * 100), color: "#6366f1" },
      { name: "Occasional", value: occasional, percentage: Math.round((occasional / total) * 100), color: "#22c55e" },
    ];
  }, [salesData]);

  const categoryData = useMemo<CategoryData[]>(() => {
    const map = new Map<string, { sales: number; profit: number; orders: number }>();
    for (const row of salesData) {
      if (!map.has(row.category)) map.set(row.category, { sales: 0, profit: 0, orders: 0 });
      const e = map.get(row.category)!;
      e.sales += row.sales; e.profit += row.profit; e.orders += 1;
    }
    return Array.from(map.entries())
      .map(([name, d]) => ({ name, ...d, margin: d.sales > 0 ? (d.profit / d.sales) * 100 : 0 }))
      .sort((a, b) => b.sales - a.sales);
  }, [salesData]);

  const topProducts = useMemo<ProductEntry[]>(() => {
    const map = new Map<string, number>();
    for (const row of salesData)
      map.set(row.productName, (map.get(row.productName) ?? 0) + row.sales);
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([name, sales]) => ({ name, sales }));
  }, [salesData]);

  const tickerRows = useMemo(() => salesData.slice(-12).reverse(), [salesData]);

  return (
    <>
      {/* Row 1 — KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Revenue"   value={formatCurrency(kpis.totalSales)}      change={12.5} icon="dollar"   subtitle={`${salesData.length} transactions`} />
        <KPICard title="Total Orders"    value={kpis.totalOrders.toLocaleString("en-IN")} change={8.2}  icon="cart"  subtitle="Unique order IDs" />
        <KPICard title="Net Profit"      value={formatCurrency(kpis.totalProfit)}     change={kpis.totalProfit >= 0 ? 5.1 : -5.1} icon="trending" />
        <KPICard title="Avg Order Value" value={formatCurrency(kpis.avgOrderValue)}   change={-2.3} icon="bar" />
      </div>

      {/* Row 2 — Sales chart + Segments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2"><SalesChart data={dailySales} /></div>
        <CustomerSegmentation segments={customerSegments} totalCustomers={customerSegments.reduce((a, b) => a + b.value, 0)} />
      </div>

      {/* Row 3 — Regional + Forecast + Ticker */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <RegionalHeatmap regionalData={regionalData} latestRegion={latestRow?.region} />
        <ForecastChart dailySales={dailySales} />
        <LiveTicker rows={tickerRows} isConnected={isConnected} />
      </div>

      {/* Row 4 — Category + Top products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2"><CategoryChart data={categoryData} /></div>
        <TopProducts products={topProducts} />
      </div>
    </>
  );
}
