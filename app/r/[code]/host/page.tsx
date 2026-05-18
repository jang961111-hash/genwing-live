"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import QRCode from "qrcode";
import confetti from "canvas-confetti";
import { playPop, playReveal, playMatch } from "@/lib/sound";
import { startBgm, stopBgm } from "@/lib/bgm";
import { DEMO_PARTICIPANTS } from "@/lib/demoFixtures";

type Participant = {
  id: string;
  name: string;
  intro: string;
  interests: string[];
  wantToMeet: string;
  tmi: string;
  emoji: string;
  joinedAt: number;
};

type Match = {
  a: Participant;
  b: Participant;
  shared: string[];
  icebreaker: string;
};

type Quiz = {
  hints: { intro: string; interests: string[]; tmi: string };
};

export default function HostPage() {
  const { code } = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const demoFlag = searchParams?.get("demo") === "1";
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [quizReveal, setQuizReveal] = useState<Participant | null>(null);
  const [match, setMatch] = useState<Match | null>(null);
  const [qrUrl, setQrUrl] = useState<string>("");
  const [origin, setOrigin] = useState<string>("");
  const [bgmOn, setBgmOn] = useState(false);
  // ?demo=1 인 경우 코치마크 자동 skip (데모 진행에 방해 안 되도록)
  const [coach, setCoach] = useState(() =>
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("demo") === "1"
      ? false
      : true,
  );
  const [demoRunning, setDemoRunning] = useState(false);
  const [demoFinished, setDemoFinished] = useState(false);
  const milestonesHit = useRef<Set<number>>(new Set());
  const demoCancelled = useRef(false);

  const joinUrl = useMemo(() => (origin ? `${origin}/r/${code}` : ""), [origin, code]);

  useEffect(() => {
    setOrigin(typeof window !== "undefined" ? window.location.origin : "");
  }, []);
  useEffect(() => {
    if (!joinUrl) return;
    QRCode.toDataURL(joinUrl, { width: 360, margin: 1, color: { dark: "#1a0f3d", light: "#ffffff" } })
      .then(setQrUrl)
      .catch(() => {});
  }, [joinUrl]);

  // milestone confetti: 1, 5, 10, 25, 50, 100
  useEffect(() => {
    const milestones = [1, 5, 10, 25, 50, 100];
    const hit = milestones.find(
      (m) => participants.length === m && !milestonesHit.current.has(m),
    );
    if (hit) {
      milestonesHit.current.add(hit);
      confetti({
        particleCount: hit * 10 + 30,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#7c5cff", "#ec4899", "#fbbf24", "#34d399"],
      });
    }
  }, [participants.length]);

  // SSE subscription
  useEffect(() => {
    const es = new EventSource(`/api/room/${code}/stream`);
    es.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.type === "snapshot") {
          setParticipants(data.participants);
        } else if (data.type === "join") {
          setParticipants((prev) => {
            if (prev.find((p) => p.id === data.participant.id)) return prev;
            playPop();
            return [...prev, data.participant];
          });
        } else if (data.type === "quiz") {
          setQuizReveal(null);
          setMatch(null);
          setQuiz(data.quiz);
        } else if (data.type === "quiz-reveal") {
          setQuizReveal(data.participant);
          playReveal();
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.45 },
            colors: ["#fbbf24", "#ec4899", "#a78bfa"],
          });
        } else if (data.type === "match") {
          setQuiz(null);
          setQuizReveal(null);
          setMatch(data.match);
          playMatch();
          // dual-side confetti
          confetti({ particleCount: 70, angle: 60, spread: 55, origin: { x: 0, y: 0.6 } });
          confetti({ particleCount: 70, angle: 120, spread: 55, origin: { x: 1, y: 0.6 } });
        }
      } catch {
        /* ignore */
      }
    };
    return () => es.close();
  }, [code]);

  const startQuiz = async () => {
    await fetch(`/api/room/${code}/quiz`, { method: "POST" });
  };
  const revealQuiz = async () => {
    await fetch(`/api/room/${code}/quiz`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reveal" }),
    });
  };
  const runMatch = async () => {
    await fetch(`/api/room/${code}/match`, { method: "POST" });
  };
  const reset = () => {
    setQuiz(null);
    setQuizReveal(null);
    setMatch(null);
  };

  const toggleBgm = useCallback(() => {
    if (bgmOn) {
      stopBgm();
      setBgmOn(false);
    } else {
      startBgm(0.07);
      setBgmOn(true);
    }
  }, [bgmOn]);

  // 베타 데모 — 가상 참가자가 1.5초마다 입장 후 자동 퀴즈 → 매칭
  const runDemo = useCallback(async () => {
    if (demoRunning) return;
    setDemoRunning(true);
    demoCancelled.current = false;
    setCoach(false);
    setQuiz(null);
    setQuizReveal(null);
    setMatch(null);
    // 배경음 자동 시작
    if (!bgmOn) {
      try {
        startBgm(0.06);
        setBgmOn(true);
      } catch {}
    }
    // 8명 입장
    for (let i = 0; i < DEMO_PARTICIPANTS.length; i++) {
      if (demoCancelled.current) {
        setDemoRunning(false);
        return;
      }
      const p = DEMO_PARTICIPANTS[i];
      try {
        await fetch(`/api/room/${code}/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(p),
        });
      } catch {}
      await sleep(1500);
    }
    if (demoCancelled.current) { setDemoRunning(false); return; }
    await sleep(1500);
    // 퀴즈
    await fetch(`/api/room/${code}/quiz`, { method: "POST" });
    await sleep(4000);
    if (demoCancelled.current) { setDemoRunning(false); return; }
    await fetch(`/api/room/${code}/quiz`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reveal" }),
    });
    await sleep(4500);
    if (demoCancelled.current) { setDemoRunning(false); return; }
    // 매칭
    await fetch(`/api/room/${code}/match`, { method: "POST" });
    setDemoRunning(false);
    // 매칭 화면을 8초 보여주고 종료 카드 표시
    await sleep(8000);
    if (!demoCancelled.current) setDemoFinished(true);
  }, [code, demoRunning, bgmOn]);

  const cancelDemo = useCallback(() => {
    demoCancelled.current = true;
    setDemoRunning(false);
  }, []);

  // ?demo=1 인 경우 첫 로드 시 자동 실행
  useEffect(() => {
    if (!demoFlag) return;
    // 한 번만
    const t = setTimeout(() => runDemo(), 1200);
    return () => clearTimeout(t);
  }, [demoFlag, runDemo]);

  // cleanup
  useEffect(() => {
    return () => {
      try { stopBgm(); } catch {}
    };
  }, []);

  return (
    <main className="min-h-screen p-8 flex flex-col relative">
      {/* Coach mark — 처음 진입 시 */}
      <AnimatePresence>
        {coach && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 overflow-y-auto"
            onClick={() => setCoach(false)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-strong rounded-2xl md:rounded-3xl p-5 md:p-8 max-w-xl w-full my-auto max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-4xl md:text-5xl mb-2 md:mb-3">🪶</div>
              <h2 className="text-xl md:text-3xl font-black mb-2">호스트 화면에 오신 걸 환영합니다!</h2>
              <p className="text-wing-100/70 mb-6 text-sm">
                이 화면은 빔 프로젝터에 띄우는 발표자 화면이에요. 사용 흐름은 간단합니다.
              </p>
              <ol className="space-y-3 mb-6">
                <CoachItem n={1} t="좌측 QR을 참가자들에게 보여주세요" d="폰 카메라로 스캔하면 입장 페이지로 이동합니다." />
                <CoachItem n={2} t="참가자가 자기소개를 마치면 카드가 등장" d="‘팝!’ 사운드와 함께 우측 그리드에 카드가 떠요." />
                <CoachItem n={3} t="🎲 Who is this? · 💫 Wing Match 버튼 누르기" d="좌측 하단 버튼으로 게임을 진행합니다." />
              </ol>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setCoach(false)}
                  className="py-3 rounded-xl bg-white/10 hover:bg-white/20 transition font-semibold"
                >
                  알겠어요, 시작 ✨
                </button>
                <button
                  onClick={() => {
                    setCoach(false);
                    runDemo();
                  }}
                  className="py-3 rounded-xl bg-gradient-to-r from-wing-500 to-pink-500 hover:opacity-90 transition font-bold"
                >
                  ▶️ 베타 데모 자동 시연
                </button>
              </div>
              <p className="text-xs text-wing-100/40 mt-3 text-center">
                ‘베타 데모’를 누르면 가상의 참가자 8명이 자동으로 들어와 전체 플로우를 보여줍니다.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 데모 종료 카드 */}
      <AnimatePresence>
        {demoFinished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-md flex items-center justify-center p-3 md:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-strong rounded-2xl md:rounded-3xl p-6 md:p-10 max-w-lg w-full text-center my-auto"
            >
              <div className="text-5xl md:text-6xl mb-3">🎉</div>
              <h2 className="text-2xl md:text-3xl font-black mb-2">데모 시연 완료!</h2>
              <p className="text-wing-100/70 text-sm md:text-base mb-6 leading-relaxed">
                30초 안에 8명이 입장하고, AI가 공통 관심사로 매칭하고,
                아이스브레이커 질문까지 만들어주는 — 이게 GenWing Live입니다.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setDemoFinished(false);
                    // 참가자 다 비우고 다시
                    window.location.href = `/r/${code.replace(/.$/, (c) => String.fromCharCode(c.charCodeAt(0) === 90 ? 65 : c.charCodeAt(0) + 1))}/host?demo=1`;
                  }}
                  className="py-3 rounded-xl bg-white/10 hover:bg-white/20 transition font-semibold text-sm"
                >
                  🔁 새 방에서 다시 보기
                </button>
                <button
                  onClick={() => {
                    setDemoFinished(false);
                    window.location.href = "/";
                  }}
                  className="py-3 rounded-xl bg-gradient-to-r from-wing-500 to-pink-500 hover:opacity-90 transition font-bold text-sm"
                >
                  🎤 직접 호스트로 시작
                </button>
              </div>
              <button
                onClick={() => setDemoFinished(false)}
                className="mt-3 text-xs text-wing-100/40 hover:text-wing-100/80"
              >
                계속 이 화면 보기
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 mb-4 md:mb-6">
        <div className="flex items-center gap-2 md:gap-3">
          <span className="text-2xl md:text-3xl float">🪶</span>
          <div>
            <h1 className="font-black text-base md:text-xl tracking-tight">GenWing Live</h1>
            <p className="hidden md:block text-xs text-wing-100/50">Your AI networking wingman</p>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-5 flex-wrap justify-end">
          <button
            onClick={toggleBgm}
            title={bgmOn ? "배경음 끄기" : "배경음 켜기"}
            className={`w-9 h-9 md:w-10 md:h-10 rounded-xl border transition flex items-center justify-center text-base md:text-lg ${
              bgmOn
                ? "bg-wing-500/30 border-wing-400/50 text-wing-100"
                : "bg-white/5 border-white/10 text-wing-100/40 hover:text-wing-100"
            }`}
          >
            {bgmOn ? "🎵" : "🔈"}
          </button>
          <button
            onClick={demoRunning ? cancelDemo : runDemo}
            disabled={false}
            title={demoRunning ? "데모 중지" : "베타 데모 자동 시연"}
            className={`px-3 md:px-4 h-9 md:h-10 rounded-xl border transition flex items-center gap-1.5 text-xs md:text-sm font-semibold ${
              demoRunning
                ? "bg-red-500/20 border-red-400/40 text-red-100"
                : "bg-gradient-to-r from-wing-500/30 to-pink-500/30 border-wing-400/40 text-wing-50 hover:from-wing-500/40 hover:to-pink-500/40"
            }`}
          >
            {demoRunning ? <><span>⏸</span><span className="hidden sm:inline">데모 중지</span></> : <><span>▶️</span><span className="hidden sm:inline">베타 데모</span><span className="sm:hidden">데모</span></>}
          </button>
          <button
            onClick={() => setCoach(true)}
            title="튜토리얼 다시 보기"
            className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center justify-center text-wing-100/60 hover:text-wing-100"
          >
            ?
          </button>
          <LiveIndicator count={participants.length} />
          <Counter label="참가자" value={participants.length} />
          <div className="text-right">
            <p className="text-[10px] md:text-xs text-wing-100/50">방 코드</p>
            <p className="text-lg md:text-2xl font-mono tracking-widest font-bold">{code}</p>
          </div>
        </div>
      </header>

      {/* Main stage */}
      <div className="flex-1 grid grid-cols-12 gap-6 min-h-0">
        {/* Left: QR + controls */}
        <aside className="col-span-3 glass-strong rounded-3xl p-6 flex flex-col">
          <p className="text-sm text-wing-100/70 mb-3">📱 폰으로 스캔해서 입장</p>
          <div className="bg-white rounded-xl md:rounded-2xl p-2 md:p-3 mb-3 mx-auto w-full max-w-[280px] lg:max-w-none">
            {qrUrl ? (
              <img src={qrUrl} alt="QR 코드 — 스캔해서 입장" className="w-full block" loading="eager" />
            ) : (
              <div className="aspect-square animate-pulse bg-gray-200 rounded-xl" />
            )}
          </div>
          <p className="text-[10px] md:text-[11px] text-wing-100/50 break-all mb-4 md:mb-6 font-mono select-all" aria-label="join url">{joinUrl}</p>

          <div className="mt-auto space-y-2">
            <button
              onClick={startQuiz}
              disabled={participants.length < 1}
              className="w-full py-3 rounded-xl bg-wing-500 hover:bg-wing-600 disabled:opacity-30 transition font-semibold"
            >
              🎲 Who is this?
            </button>
            <button
              onClick={revealQuiz}
              disabled={!quiz}
              className="w-full py-3 rounded-xl bg-pink-500/80 hover:bg-pink-500 disabled:opacity-30 transition font-semibold"
            >
              ✨ 정답 공개
            </button>
            <button
              onClick={runMatch}
              disabled={participants.length < 2}
              className="w-full py-3 rounded-xl bg-amber-500/80 hover:bg-amber-500 disabled:opacity-30 transition font-semibold"
            >
              💫 Wing Match!
            </button>
            {(quiz || match) && (
              <button
                onClick={reset}
                className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 transition text-xs text-wing-100/70"
              >
                ← 참가자 그리드로
              </button>
            )}
          </div>
        </aside>

        {/* Right: stage */}
        <section className="lg:col-span-9 relative glass rounded-2xl md:rounded-3xl p-4 md:p-8 overflow-hidden min-h-[60vh] lg:min-h-0">
          <AnimatePresence mode="wait">
            {match ? (
              <MatchView key="match" match={match} />
            ) : quiz ? (
              <QuizView key="quiz" quiz={quiz} reveal={quizReveal} />
            ) : (
              <ParticipantsGrid
                key="grid"
                participants={participants}
                onRunDemo={runDemo}
                demoRunning={demoRunning}
              />
            )}
          </AnimatePresence>
        </section>
      </div>
    </main>
  );
}

function LiveIndicator({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-400/40">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
      </span>
      <span className="text-xs font-semibold tracking-widest uppercase">LIVE</span>
    </div>
  );
}

function Counter({ label, value }: { label: string; value: number }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (display === value) return;
    const step = value > display ? 1 : -1;
    const id = setInterval(() => {
      setDisplay((d) => {
        if (d === value) {
          clearInterval(id);
          return d;
        }
        return d + step;
      });
    }, 40);
    return () => clearInterval(id);
  }, [value, display]);
  return (
    <div className="text-right">
      <p className="text-xs text-wing-100/50">{label}</p>
      <p className="text-3xl font-black tabular-nums">
        <motion.span
          key={display}
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-block"
        >
          {display}
        </motion.span>
        <span className="text-base text-wing-100/40 ml-1">명</span>
      </p>
    </div>
  );
}

function ParticipantsGrid({
  participants,
  onRunDemo,
  demoRunning,
}: {
  participants: Participant[];
  onRunDemo?: () => void;
  demoRunning?: boolean;
}) {
  if (participants.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="h-full flex flex-col items-center justify-center text-center"
      >
        <div className="text-7xl md:text-8xl mb-4 md:mb-6 float">🪶</div>
        <h2 className="text-2xl md:text-4xl font-black mb-2 md:mb-3">참가자를 기다리는 중...</h2>
        <p className="text-wing-100/60 text-sm md:text-lg mb-6 md:mb-8 px-4">
          왼쪽 QR을 스캔하거나, 방 코드를 입력해 참가하세요.
        </p>

        {onRunDemo && (
          <button
            onClick={onRunDemo}
            disabled={demoRunning}
            className="px-6 py-3 mb-8 rounded-2xl bg-gradient-to-r from-wing-500 to-pink-500 hover:opacity-90 active:scale-95 disabled:opacity-40 transition font-bold text-base md:text-lg shadow-lg shadow-wing-500/30 flex items-center gap-2"
          >
            <span>▶️</span>
            <span>가상 참가자 8명으로 자동 시연</span>
          </button>
        )}

        <div className="grid grid-cols-3 gap-2 md:gap-4 max-w-2xl text-xs md:text-sm text-wing-100/50 px-4">
          <Hint emoji="📱" title="QR 스캔" desc="폰 카메라로 좌측 코드 인식" />
          <Hint emoji="✍️" title="30초 프로필" desc="이름·관심사·TMI 입력" />
          <Hint emoji="💫" title="AI 매칭" desc="공통점 기반 페어 추천" />
        </div>
      </motion.div>
    );
  }

  // newest first for animation, but render newest at front
  const sorted = [...participants].sort((a, b) => b.joinedAt - a.joinedAt);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col"
    >
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-2xl font-bold">🎉 입장한 사람들</h2>
        <p className="text-xs text-wing-100/50">
          최근 입장: <span className="text-wing-100">{sorted[0]?.name}</span>
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 overflow-y-auto pr-1 md:pr-2 flex-1 content-start">
        <AnimatePresence>
          {sorted.map((p) => (
            <motion.div
              key={p.id}
              layout
              initial={{ scale: 0, opacity: 0, rotate: -10 }}
              animate={{
                scale: 1,
                opacity: 1,
                rotate: 0,
                transition: { type: "spring", stiffness: 260, damping: 18 },
              }}
              exit={{ scale: 0, opacity: 0 }}
              className="glass-strong rounded-2xl p-4 text-center relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-wing-500/0 to-wing-500/0 group-hover:from-wing-500/10 group-hover:to-pink-500/10 transition" />
              <div className="relative">
                <div className="text-5xl mb-2">{p.emoji}</div>
                <p className="font-bold truncate">{p.name}</p>
                <p className="text-xs text-wing-100/60 line-clamp-2 mt-1 min-h-[2rem]">{p.intro || "—"}</p>
                <div className="flex flex-wrap justify-center gap-1 mt-2 min-h-[1.25rem]">
                  {p.interests.slice(0, 3).map((t, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-wing-500/30 border border-wing-400/30"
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
    </motion.div>
  );
}

function Hint({ emoji, title, desc }: { emoji: string; title: string; desc: string }) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="text-2xl mb-1">{emoji}</div>
      <p className="font-semibold text-wing-100">{title}</p>
      <p className="text-xs text-wing-100/60 mt-1">{desc}</p>
    </div>
  );
}

function QuizView({ quiz, reveal }: { quiz: Quiz; reveal: Participant | null }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="h-full flex flex-col items-center justify-center text-center"
    >
      <p className="text-wing-100/60 uppercase tracking-widest mb-2 font-semibold">Who is this? 🎲</p>
      <h2 className="text-5xl font-black mb-8">이 사람은 누구일까요?</h2>

      {!reveal ? (
        <motion.div
          key="hints"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-strong rounded-2xl md:rounded-3xl p-6 md:p-10 max-w-2xl w-full mx-4"
        >
          <p className="text-lg md:text-2xl text-wing-100 mb-4 md:mb-6">"{quiz.hints.intro || "(소개 없음)"}"</p>
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {quiz.hints.interests.map((t, i) => (
              <span
                key={i}
                className="px-3 py-1.5 rounded-full bg-wing-500/30 border border-wing-400/40 font-semibold"
              >
                #{t}
              </span>
            ))}
          </div>
          {quiz.hints.tmi && (
            <p className="text-pink-200 italic">💡 TMI: {quiz.hints.tmi}</p>
          )}
          <p className="text-xs text-wing-100/40 mt-6">옆 사람한테 물어보세요 — 누군지 아세요?</p>
        </motion.div>
      ) : (
        <motion.div
          key="reveal"
          initial={{ scale: 0.5, opacity: 0, rotateY: 180 }}
          animate={{ scale: 1, opacity: 1, rotateY: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 18 }}
          className="glass-strong rounded-3xl p-12 max-w-xl"
        >
          <div className="text-9xl mb-4">{reveal.emoji}</div>
          <p className="text-6xl font-black bg-gradient-to-r from-wing-400 to-pink-300 bg-clip-text text-transparent">
            {reveal.name}
          </p>
          <p className="text-xl text-wing-100/80 mt-4">{reveal.intro}</p>
          {reveal.tmi && (
            <p className="text-pink-200 italic mt-4">💡 {reveal.tmi}</p>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}

function MatchView({ match }: { match: Match }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col items-center justify-center"
    >
      <p className="text-amber-300 uppercase tracking-widest mb-2 font-bold text-xs md:text-sm">💫 Wing Match!</p>
      <h2 className="text-2xl md:text-4xl font-black mb-6 md:mb-10 text-center px-4">오늘 꼭 대화해볼 사람</h2>

      <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
        <PersonCard p={match.a} side="left" />
        <motion.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.6, type: "spring", stiffness: 200 }}
          className="text-4xl md:text-6xl"
        >
          🪶
        </motion.div>
        <PersonCard p={match.b} side="right" />
      </div>

      {match.shared.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mt-8 text-center"
        >
          <p className="text-sm text-wing-100/60 mb-2">공통 관심사</p>
          <div className="flex flex-wrap justify-center gap-2">
            {match.shared.map((t, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-100 font-semibold"
              >
                #{t}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="mt-6 max-w-2xl text-center px-4"
      >
        <p className="text-xs uppercase tracking-widest text-wing-100/50 mb-2">
          🪶 추천 아이스브레이커
        </p>
        <p className="text-xl italic text-white leading-relaxed">"{match.icebreaker}"</p>
      </motion.div>
    </motion.div>
  );
}

function PersonCard({ p, side }: { p: Participant; side: "left" | "right" }) {
  return (
    <motion.div
      initial={{
        x: side === "left" ? -100 : 100,
        opacity: 0,
      }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 150, damping: 18 }}
      className="glass-strong rounded-2xl p-4 md:p-6 w-44 md:w-56 text-center"
    >
      <div className="text-4xl md:text-6xl mb-2">{p.emoji}</div>
      <p className="text-lg md:text-2xl font-black truncate">{p.name}</p>
      <p className="text-[11px] md:text-xs text-wing-100/70 mt-1 line-clamp-2 h-8">{p.intro}</p>
    </motion.div>
  );
}

function CoachItem({ n, t, d }: { n: number; t: string; d: string }) {
  return (
    <li className="flex gap-3 items-start">
      <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-gradient-to-br from-wing-500 to-pink-500 font-bold text-sm flex items-center justify-center">
        {n}
      </span>
      <div>
        <p className="font-semibold text-white">{t}</p>
        <p className="text-xs text-wing-100/60">{d}</p>
      </div>
    </li>
  );
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
