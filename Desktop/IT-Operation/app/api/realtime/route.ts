import { NextResponse } from "next/server";

export async function GET() {
  const payload = {
    activeIncidents: 7 + Math.floor(Math.random() * 3),
    onlineAssets: 12400 + Math.floor(Math.random() * 120),
    queueWaitMinutes: 12 + Math.floor(Math.random() * 5),
    generatedAt: new Date().toISOString(),
  };

  return NextResponse.json(payload);
}
