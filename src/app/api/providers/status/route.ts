import { NextResponse } from "next/server";
import { getProviderRegistry } from "@/lib/providers";

export async function GET() {
  return NextResponse.json({
    retrievedAt: new Date().toISOString(),
    providers: getProviderRegistry(),
  });
}
