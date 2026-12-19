import { NextResponse } from "next/server";
import { getProviderRegistry } from "@/lib/providers";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "WASSEL AI",
    version: "0.1.0",
    timestamp: new Date().toISOString(),
    providers: getProviderRegistry(),
  });
}
