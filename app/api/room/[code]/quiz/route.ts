import { NextRequest, NextResponse } from "next/server";
import { pickQuizTarget, revealQuiz } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const body = await req.json().catch(() => ({}));
  const action = body?.action;
  if (action === "reveal") {
    const target = revealQuiz(code.toUpperCase());
    if (!target) return NextResponse.json({ error: "퀴즈 없음" }, { status: 400 });
    return NextResponse.json({ ok: true, participant: target });
  }
  const target = pickQuizTarget(code.toUpperCase());
  if (!target) return NextResponse.json({ error: "참가자 없음" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
