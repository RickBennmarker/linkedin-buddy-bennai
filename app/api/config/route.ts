import { NextResponse } from "next/server";
import { loadConfig, getFirstName, getInitials } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = loadConfig();
  return NextResponse.json({
    name: config.name,
    firstName: getFirstName(),
    initials: getInitials(),
    sector: config.sector,
    isConfigured: config.isConfigured,
  });
}
