import { ROWS } from "@/lib/data-generator";

export async function GET() {
  return Response.json(ROWS, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
