// In-memory store. Demo-only, resets on server restart.
// Each room has participants + an event emitter for SSE.
import { EventEmitter } from "events";

export type Participant = {
  id: string;
  name: string;
  intro: string;
  interests: string[];
  wantToMeet: string;
  tmi: string;
  emoji: string;
  joinedAt: number;
};

export type Room = {
  code: string;
  createdAt: number;
  participants: Participant[];
  emitter: EventEmitter;
  // quiz state
  currentQuiz?: { participantId: string; revealed: boolean };
};

// Persist across hot reloads & per-route module instances by stashing on globalThis.
const g = globalThis as unknown as { __genwingRooms?: Map<string, Room> };
const rooms: Map<string, Room> = g.__genwingRooms ?? new Map<string, Room>();
g.__genwingRooms = rooms;

export function createRoom(code: string): Room {
  if (rooms.has(code)) return rooms.get(code)!;
  const emitter = new EventEmitter();
  emitter.setMaxListeners(0); // allow many SSE listeners
  const room: Room = {
    code,
    createdAt: Date.now(),
    participants: [],
    emitter,
  };
  rooms.set(code, room);
  return room;
}

export function getRoom(code: string): Room | undefined {
  return rooms.get(code);
}

export function ensureRoom(code: string): Room {
  return getRoom(code) ?? createRoom(code);
}

export function addParticipant(code: string, p: Participant) {
  const room = ensureRoom(code);
  // de-dup by id
  if (room.participants.find((x) => x.id === p.id)) return;
  room.participants.push(p);
  room.emitter.emit("update", { type: "join", participant: p });
}

export function broadcast(code: string, payload: unknown) {
  const room = getRoom(code);
  if (!room) return;
  room.emitter.emit("update", payload);
}

// Match: returns top pair based on shared interests / want-to-meet overlap
export function computeMatches(code: string) {
  const room = getRoom(code);
  if (!room || room.participants.length < 2) return [];
  const ps = room.participants;
  const pairs: { a: Participant; b: Participant; score: number; shared: string[] }[] = [];
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i];
      const b = ps[j];
      const aSet = new Set(a.interests.map((s) => s.toLowerCase().trim()));
      const shared = b.interests.map((s) => s.toLowerCase().trim()).filter((s) => aSet.has(s));
      // small bonus if want-to-meet text overlaps with interests
      let bonus = 0;
      const aWant = a.wantToMeet.toLowerCase();
      const bWant = b.wantToMeet.toLowerCase();
      for (const t of b.interests) if (aWant.includes(t.toLowerCase())) bonus += 0.5;
      for (const t of a.interests) if (bWant.includes(t.toLowerCase())) bonus += 0.5;
      const score = shared.length + bonus + Math.random() * 0.1; // tiny jitter
      pairs.push({ a, b, score, shared });
    }
  }
  return pairs.sort((x, y) => y.score - x.score).slice(0, 3);
}

export function pickQuizTarget(code: string): Participant | null {
  const room = getRoom(code);
  if (!room || room.participants.length === 0) return null;
  const p = room.participants[Math.floor(Math.random() * room.participants.length)];
  room.currentQuiz = { participantId: p.id, revealed: false };
  room.emitter.emit("update", {
    type: "quiz",
    quiz: {
      // hide identifying info — only show hints
      hints: {
        intro: p.intro,
        interests: p.interests,
        tmi: p.tmi,
      },
    },
  });
  return p;
}

export function revealQuiz(code: string): Participant | null {
  const room = getRoom(code);
  if (!room || !room.currentQuiz) return null;
  const target = room.participants.find((p) => p.id === room.currentQuiz!.participantId);
  if (!target) return null;
  room.currentQuiz.revealed = true;
  room.emitter.emit("update", {
    type: "quiz-reveal",
    participant: target,
  });
  return target;
}

export function suggestedIcebreaker(shared: string[]): string {
  if (shared.length === 0) {
    const fallback = [
      "오늘 여기 어떻게 오게 되셨어요?",
      "요즘 가장 자주 쓰는 AI 툴 뭐예요?",
      "최근에 가장 인상 깊었던 프로젝트 있으세요?",
    ];
    return fallback[Math.floor(Math.random() * fallback.length)];
  }
  const topic = shared[0];
  const templates = [
    `둘 다 ${topic} 관심 있으시네요! 최근에 ${topic} 관련해서 뭐 해보셨어요?`,
    `${topic} 얘기 좀 해볼까요? 요즘 어떻게 보세요?`,
    `${topic} 쪽으로 둘 다 관심 있다는데, 가장 인상깊었던 케이스 있으세요?`,
  ];
  return templates[Math.floor(Math.random() * templates.length)];
}
