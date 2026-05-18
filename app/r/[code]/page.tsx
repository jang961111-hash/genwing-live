"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Participant = {
  id: string;
  name: string;
  intro: string;
  interests: string[];
  emoji: string;
  joinedAt: number;
};

const SUGGEST = [
  "AI", "LLM", "RAG", "창업", "프론트엔드", "백엔드", "디자인", "PM",
  "GameDev", "데이터", "Web3", "모바일", "DevOps", "UX",
];

export default function JoinPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const [name, setName] = useState("");
  const [intro, setIntro] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [wantToMeet, setWantToMeet] = useState("");
  const [tmi, setTmi] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [me, setMe] = useState<Participant | null>(null);
  const [room, setRoom] = useState<Participant[]>([]);
  const [error, setError] = useState<string>("");

  // Once joined, subscribe to room updates
  useEffect(() => {
    if (!me) return;
    const es = new EventSource(`/api/room/${code}/stream`);
    es.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.type === "snapshot") setRoom(data.participants);
        else if (data.type === "join")
          setRoom((prev) =>
            prev.find((p) => p.id === data.participant.id) ? prev : [...prev, data.participant],
          );
      } catch {}
    };
    return () => es.close();
  }, [me, code]);

  const addTag = (raw: string) => {
    const t = raw.trim().replace(/^#/, "");
    if (!t) return;
    if (tags.includes(t)) return;
    if (tags.length >= 5) return;
    setTags([...tags, t]);
    setTagInput("");
  };

  const onTagKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === "," || e.key === " ") {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === "Backspace" && tagInput === "" && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const finalTags = [...tags];
    if (tagInput.trim()) finalTags.push(tagInput.trim().replace(/^#/, ""));
    try {
      const res = await fetch(`/api/room/${code}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          intro,
          interests: finalTags.slice(0, 5),
          wantToMeet,
          tmi,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "참가 실패");
      setMe(data.participant);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "오류 발생");
    } finally {
      setSubmitting(false);
    }
  };

  if (me) {
    const others = room.filter((p) => p.id !== me.id).sort((a, b) => b.joinedAt - a.joinedAt);
    return (
      <main className="min-h-screen p-6 max-w-md mx-auto pb-24">
        {/* My card */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="glass-strong rounded-3xl p-6 text-center mb-6 mt-8 relative overflow-hidden"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-wing-500/30 via-pink-500/30 to-amber-400/30 blur-xl opacity-60" />
          <div className="relative">
            <p className="text-xs text-wing-100/60 uppercase tracking-widest">YOU</p>
            <div className="text-7xl my-3">{me.emoji}</div>
            <p className="text-3xl font-black">{me.name}</p>
            <p className="text-sm text-wing-100/70 mt-1">{me.intro || "—"}</p>
            <div className="flex flex-wrap justify-center gap-1.5 mt-3">
              {me.interests.map((t, i) => (
                <span
                  key={i}
                  className="text-xs px-2.5 py-1 rounded-full bg-wing-500/30 border border-wing-400/40"
                >
                  #{t}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-wing-100/70">
            🪶 같은 방 사람들 <span className="text-white font-bold">{room.length}</span>명
          </p>
          <p className="text-xs text-wing-100/40 font-mono">{code}</p>
        </div>

        {others.length === 0 ? (
          <div className="glass rounded-2xl p-6 text-center text-sm text-wing-100/60">
            아직 다른 참가자가 없어요. 곧 들어올 거예요 ⏳
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {others.map((p) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ x: 30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -30, opacity: 0 }}
                  className="glass rounded-xl p-3 flex items-center gap-3"
                >
                  <div className="text-3xl">{p.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{p.name}</p>
                    <p className="text-xs text-wing-100/60 truncate">{p.intro || "—"}</p>
                    <div className="flex gap-1 mt-1 overflow-hidden">
                      {p.interests.slice(0, 3).map((t, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-white/10"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        <div className="mt-8 glass rounded-2xl p-4 text-center">
          <p className="text-sm text-wing-100/80 font-semibold mb-1">
            🪶 발표자가 곧 게임을 진행할 거예요
          </p>
          <p className="text-xs text-wing-100/50 leading-relaxed">
            잠시 기다리거나, 옆 사람과 인사 한 번 어떠세요?
            이름 옆 이모지로 서로 알아볼 수 있어요.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-6 max-w-md mx-auto pb-12">
      <button
        onClick={() => router.push("/")}
        className="text-wing-100/50 text-sm mb-4 hover:text-wing-100"
      >
        ← 처음으로
      </button>

      <div className="mb-5 md:mb-6">
        <p className="text-wing-100/60 text-xs md:text-sm">방 코드</p>
        <h1 className="text-3xl md:text-4xl font-mono tracking-widest font-bold">{code}</h1>
      </div>

      <h2 className="text-xl md:text-2xl font-bold mb-1">🪶 자기소개</h2>
      <p className="text-wing-100/60 text-sm mb-5 md:mb-6">30초 안에 입력하고 게임 시작!</p>

      <form onSubmit={submit} className="space-y-4">
        <Field label="이름 / 닉네임" required>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="장병헌"
            required
            maxLength={40}
            className="input"
            autoFocus
          />
        </Field>

        <Field label="한 줄 소개">
          <input
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            placeholder="AI 좋아하는 솔로 창업러"
            maxLength={120}
            className="input"
          />
        </Field>

        <Field label={`관심사 (${tags.length}/5)`}>
          <div className="rounded-xl bg-black/30 border border-white/10 px-3 py-2 focus-within:border-wing-400">
            <div className="flex flex-wrap gap-1.5 items-center">
              {tags.map((t, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-wing-500/40 border border-wing-400/50"
                >
                  #{t}
                  <button
                    type="button"
                    onClick={() => setTags(tags.filter((x) => x !== t))}
                    className="hover:text-pink-300"
                  >
                    ✕
                  </button>
                </span>
              ))}
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={onTagKey}
                placeholder={tags.length === 0 ? "AI, 창업, RAG ..." : ""}
                className="flex-1 min-w-[100px] bg-transparent outline-none py-1 text-sm"
                disabled={tags.length >= 5}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {SUGGEST.filter((s) => !tags.includes(s))
              .slice(0, 8)
              .map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => addTag(s)}
                  disabled={tags.length >= 5}
                  className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-30"
                >
                  + {s}
                </button>
              ))}
          </div>
        </Field>

        <Field label="오늘 만나고 싶은 사람">
          <input
            value={wantToMeet}
            onChange={(e) => setWantToMeet(e.target.value)}
            placeholder="LLM 프로덕트 빌더"
            maxLength={120}
            className="input"
          />
        </Field>

        <Field label="TMI (재밌게)">
          <input
            value={tmi}
            onChange={(e) => setTmi(e.target.value)}
            placeholder="오늘 점심으로 치킨텐더 먹음 🍗"
            maxLength={120}
            className="input"
          />
        </Field>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="w-full py-4 rounded-2xl bg-wing-500 hover:bg-wing-600 disabled:opacity-50 transition text-white font-bold text-lg shadow-lg shadow-wing-500/30"
        >
          {submitting ? "입장 중..." : "🚀 입장하기"}
        </button>
      </form>

      <style jsx>{`
        :global(.input) {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          outline: none;
          transition: border-color 0.15s;
        }
        :global(.input:focus) {
          border-color: #9a7cff;
        }
      `}</style>
    </main>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm text-wing-100/80 mb-1.5 inline-block">
        {label} {required && <span className="text-pink-400">*</span>}
      </span>
      {children}
    </label>
  );
}
