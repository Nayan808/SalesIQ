export interface SaleRow {
  orderId: string;
  orderDate: string;
  shipDate: string;
  customerName: string;
  segment: string;
  city: string;
  state: string;
  region: string;
  category: string;
  subCategory: string;
  productName: string;
  sales: number;
  quantity: number;
  discount: number;
  profit: number;
  stockCount: number;
}

export interface CustomerSegment {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

export interface RegionalData {
  region: string;
  sales: number;
  orders: number;
}

export interface DailySales {
  date: string;
  sales: number;
  profit: number;
  orders: number;
}

export interface KPI {
  totalSales: number;
  totalProfit: number;
  totalOrders: number;
  avgOrderValue: number;
}
