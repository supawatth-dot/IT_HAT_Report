import { NextResponse } from "next/server";
import { getEmployees } from "../../../lib/ops-service";

export async function GET() {
  const data = await getEmployees();
  return NextResponse.json(data);
}
