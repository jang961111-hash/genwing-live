import { NextRequest, NextResponse } from "next/server";
import { addParticipant, ensureRoom, type Participant } from "@/lib/store";
import { nanoid } from "nanoid";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMOJIS = ["🦊", "🐼", "🦄", "🐙", "🐧", "🦉", "🦋", "🐬", "🦁", "🐯", "🐸", "🦖", "🐢", "🐳", "🦩", "🐝"];

export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const body = await req.json();
  const {
    name = "",
    intro = "",
    interests = [],
    wantToMeet = "",
    tmi = "",
  } = body ?? {};

  if (!name.trim()) {
    return NextResponse.json({ error: "이름을 입력해주세요" }, { status: 400 });
  }

  ensureRoom(code.toUpperCase());

  const participant: Participant = {
    id: nanoid(8),
    name: String(name).slice(0, 40),
    intro: String(intro).slice(0, 120),
    interests: (Array.isArray(interests) ? interests : [])
      .map((s: string) => String(s).trim())
      .filter(Boolean)
      .slice(0, 5),
    wantToMeet: String(wantToMeet).slice(0, 120),
    tmi: String(tmi).slice(0, 120),
    emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
    joinedAt: Date.now(),
  };

  addParticipant(code.toUpperCase(), participant);
  return NextResponse.json({ ok: true, participant });
}
