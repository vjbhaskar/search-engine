import { NextResponse } from "next/server";
import { getMetricsSummary } from "@/lib/metrics";

export const dynamic = "force-dynamic";

export async function GET() {
  const summary = getMetricsSummary();
  return NextResponse.json(summary);
}
