import { NextResponse } from "next/server";
import { normalize } from "@/lib/store";
import { polish, recommend } from "@/lib/planner";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const query = String(body.query || "").trim();
  if (!query) return NextResponse.json({ error: "Type a request first." }, { status: 400 });
  const db = normalize(body.db);
  const { message, recs } = recommend(db, query.slice(0, 400));
  const ai = await polish(message, recs);
  return NextResponse.json({
    source: ai ? "groq-assisted-wording" : "simulated-engine",
    message: ai ? `${ai}\n\n${message}` : message,
    recs,
  });
}