import { NextResponse } from "next/server";
import { getDashboardData } from "../../../lib/ops-service";

export async function GET() {
  const data = await getDashboardData();
  return NextResponse.json(data);
}
