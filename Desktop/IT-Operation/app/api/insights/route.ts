import { NextResponse } from "next/server";
import { getInsights } from "../../../lib/ops-service";

export async function GET() {
  const data = await getInsights();
  return NextResponse.json(data);
}
