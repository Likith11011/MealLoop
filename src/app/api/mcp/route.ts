import { NextResponse } from "next/server";
import { mcpStatus } from "@/lib/mcp";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await mcpStatus());
}