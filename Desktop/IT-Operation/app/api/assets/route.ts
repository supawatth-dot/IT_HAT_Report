import { NextResponse } from "next/server";
import { getAssets } from "../../../lib/ops-service";

export async function GET() {
  const data = await getAssets();
  return NextResponse.json(data);
}
