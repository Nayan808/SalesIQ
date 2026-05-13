import { ROWS } from "@/lib/data-generator";
import type { SaleRow } from "@/types";

const INTERVAL_MS = 2000;

export async function GET() {
  // Time-based index: same 2-second slot → same base row (stateless)
  const idx  = Math.floor(Date.now() / INTERVAL_MS) % ROWS.length;
  const base = ROWS[idx];

  // Live-feeling variation: ~8% chance of a low-stock alert
  const row: SaleRow = {
    ...base,
    stockCount:
      Math.random() < 0.08
        ? Math.floor(Math.random() * 9) + 1
        : Math.floor(Math.random() * 50) + 10,
  };

  return Response.json(row, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
