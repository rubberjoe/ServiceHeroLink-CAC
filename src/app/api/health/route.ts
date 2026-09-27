import { NextResponse } from "next/server";
import { getAppHostname } from "@/lib/app-url";

/**
 * Safe public diagnostic — never returns secrets or full connection strings.
 */
export async function GET() {
  const hostname = getAppHostname();
  return NextResponse.json({
    ok: true,
    appHostname: hostname,
    hasNextPublicAppUrl: Boolean(process.env.NEXT_PUBLIC_APP_URL?.trim()),
    hasNextAuthUrl: Boolean(process.env.NEXTAUTH_URL?.trim()),
    hasNextAuthSecret: Boolean(process.env.NEXTAUTH_SECRET?.trim()),
    nodeEnv: process.env.NODE_ENV || "unknown",
  });
}
