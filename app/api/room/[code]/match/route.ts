import { NextRequest, NextResponse } from "next/server";
import { computeMatches, broadcast, suggestedIcebreaker } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const matches = computeMatches(code.toUpperCase());
  if (matches.length === 0) {
    return NextResponse.json({ error: "참가자가 부족합니다 (최소 2명)" }, { status: 400 });
  }
  const top = matches[0];
  const payload = {
    type: "match",
    match: {
      a: top.a,
      b: top.b,
      shared: top.shared,
      icebreaker: suggestedIcebreaker(top.shared),
    },
  };
  broadcast(code.toUpperCase(), payload);
  return NextResponse.json({ ok: true, ...payload });
}
