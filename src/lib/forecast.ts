import { linearRegression, linearRegressionLine } from "simple-statistics";
import type { DailySales } from "@/types";

export interface ForecastPoint {
  date: string;
  actual?: number;
  predicted: number;
}

export function generateForecast(
  dailySales: DailySales[],
  futureDays = 5
): ForecastPoint[] {
  if (dailySales.length < 3) return [];

  const points: [number, number][] = dailySales.map((d, i) => [i, d.sales]);
  const regression = linearRegression(points);
  const predict = linearRegressionLine(regression);

  const historicalWindow = dailySales.slice(-14);
  const result: ForecastPoint[] = historicalWindow.map((d, i) => ({
    date: d.date,
    actual: Math.round(d.sales),
    predicted: Math.max(0, Math.round(predict(dailySales.length - historicalWindow.length + i))),
  }));

  for (let i = 1; i <= futureDays; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    result.push({
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      predicted: Math.max(0, Math.round(predict(dailySales.length + i - 1))),
    });
  }

  return result;
}
