"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";

function genCode() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export default function Home() {
  const router = useRouter();
  const [code, setCode] = useState("");

  return (
    <main className="min-h-screen">
      {/* HERO */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center px-6 pt-10">
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 150 }}
            className="text-7xl mb-4 float"
          >
            🪶
          </motion.div>
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-5xl md:text-7xl font-black tracking-tight bg-gradient-to-r from-wing-400 via-pink-300 to-amber-300 bg-clip-text text-transparent"
          >
            GenWing Live
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-wing-100/80 mt-4 text-lg md:text-2xl"
          >
            Your AI networking wingman for live events.
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-wing-100/50 mt-2 text-sm md:text-base"
          >
            해커톤·밋업·강연에서 처음 만난 사람들끼리, AI가 도와주는 실시간 네트워킹 게임
          </motion.p>
        </div>

        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="glass-strong rounded-3xl p-8 w-full max-w-md space-y-6"
        >
          <button
            onClick={() => router.push(`/r/${genCode()}/host`)}
            className="w-full py-4 rounded-2xl bg-wing-500 hover:bg-wing-600 active:scale-95 transition text-white font-bold text-lg shadow-lg shadow-wing-500/30"
          >
            🎤 행사 방 만들기 (호스트)
          </button>

          <button
            onClick={() => router.push(`/r/${genCode()}/host?demo=1`)}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-wing-500/20 to-pink-500/20 border border-wing-400/40 hover:from-wing-500/30 hover:to-pink-500/30 active:scale-95 transition text-white font-semibold flex items-center justify-center gap-2"
          >
            ▶️ 30초 자동 데모 보기
            <span className="text-xs text-wing-100/60 font-normal">(가상 참가자 8명)</span>
          </button>

          <div className="flex items-center gap-3 text-wing-100/40 text-sm">
            <div className="flex-1 h-px bg-white/10" />
            <span>또는 참가자로 입장</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <div className="space-y-3">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="방 코드 (예: ABC12)"
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-center text-2xl tracking-widest font-mono focus:outline-none focus:border-wing-400"
              maxLength={5}
            />
            <button
              disabled={code.length < 4}
              onClick={() => router.push(`/r/${code}`)}
              className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition font-semibold"
            >
              참가하기
            </button>
          </div>
        </motion.div>

        <p className="mt-6 text-wing-100/40 text-xs text-center max-w-md">
          💡 처음이세요? 위 <strong className="text-wing-100/70">‘30초 자동 데모 보기’</strong>를 누르면
          가상의 참가자 8명이 자동으로 들어와 전체 게임 흐름을 보여드립니다.
        </p>

        <a
          href="#about"
          className="mt-10 text-wing-100/50 text-sm hover:text-wing-100 transition flex flex-col items-center gap-1"
        >
          <span>↓ 서비스 소개 · 튜토리얼</span>
        </a>
      </section>

      {/* ABOUT */}
      <section id="about" className="py-24 px-6 max-w-5xl mx-auto">
        <p className="text-wing-100/50 uppercase tracking-widest text-sm font-semibold mb-2">
          🪶 What is GenWing Live?
        </p>
        <h2 className="text-3xl md:text-5xl font-black mb-6">
          처음 만난 사람들이 <br />
          <span className="bg-gradient-to-r from-wing-400 to-pink-300 bg-clip-text text-transparent">
            30초 안에
          </span>{" "}
          대화를 시작하는 법.
        </h2>
        <p className="text-wing-100/70 text-lg leading-relaxed max-w-3xl">
          GenWing Live는 해커톤, 밋업, 워크숍 등 오프라인 행사에서 사용할 수 있는
          <strong className="text-white"> 실시간 AI 네트워킹 게임</strong>입니다.
          참가자는 QR이나 링크로 접속해 30초 만에 자기소개를 입력하고,
          AI가 공통 관심사를 찾아 어색함을 줄여주는 게임을 시작합니다.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mt-8 md:mt-12">
          <Feature
            emoji="🎲"
            title="Who is this?"
            desc="익명 힌트만 화면에 — 옆 사람과 추측하면서 자연스럽게 대화 시작"
          />
          <Feature
            emoji="💫"
            title="Wing Match"
            desc="AI가 공통 관심사 기반으로 오늘 꼭 만나야 할 사람을 추천"
          />
          <Feature
            emoji="🪶"
            title="AI Icebreaker"
            desc="추천된 페어에게 한국어 대화 시작 질문 자동 생성"
          />
        </div>
      </section>

      {/* TUTORIAL */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
        <p className="text-wing-100/50 uppercase tracking-widest text-sm font-semibold mb-2">
          📖 How to Play
        </p>
        <h2 className="text-3xl md:text-5xl font-black mb-12">
          행사에서 어떻게 쓰나요?
        </h2>

        <div className="space-y-5">
          <Step
            n={1}
            title="발표자가 방을 만듭니다"
            body="이 페이지에서 [🎤 행사 방 만들기] 버튼을 누르면 5자리 방 코드가 자동 생성됩니다. 빔 프로젝터에 호스트 화면을 띄우세요 (F11로 풀스크린 추천)."
          />
          <Step
            n={2}
            title="참가자가 QR 또는 코드로 입장"
            body="호스트 화면 좌측의 QR을 폰 카메라로 스캔하거나, 이 페이지 상단에서 방 코드를 직접 입력합니다. 별도 앱 설치 없이 브라우저 하나면 끝."
          />
          <Step
            n={3}
            title="30초 프로필 작성"
            body="이름, 한 줄 소개, 관심사 5개까지, 만나고 싶은 사람, TMI를 입력합니다. 입장하는 순간 발표자 화면에 카드가 ‘팝!’ 등장 — 사운드와 confetti 효과로 라이브 행사 분위기."
          />
          <Step
            n={4}
            title="🎲 Who is this? 퀴즈"
            body="호스트가 버튼 한 번 누르면 임의의 참가자의 소개·관심사·TMI만 노출됩니다. 누군지 옆 사람과 함께 추측 → ✨ 정답 공개 시 카드 플립 + 골드 confetti."
          />
          <Step
            n={5}
            title="💫 Wing Match — AI가 매칭"
            body="공통 관심사 점수 + 만나고 싶은 사람 텍스트 매칭으로 베스트 페어 자동 선정. AI가 한국어 아이스브레이커 질문까지 만들어줍니다."
          />
          <Step
            n={6}
            title="자연스럽게 대화 시작"
            body="더 이상 ‘처음 뵙겠습니다…’의 어색함 없음. AI 추천 질문으로 바로 본 대화로 들어갑니다."
          />
        </div>
      </section>

      {/* DEMO LIVE */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
        <p className="text-wing-100/50 uppercase tracking-widest text-sm font-semibold mb-2">
          🎥 Live Demo
        </p>
        <h2 className="text-3xl md:text-5xl font-black mb-4">
          지금 바로 직접 체험해보세요.
        </h2>
        <p className="text-wing-100/70 text-lg mb-8 max-w-3xl">
          별도 영상이나 캡처가 필요 없습니다. 이 페이지가 곧 데모입니다.
          상단에서 <strong className="text-white">방을 만들어보거나</strong>,
          누군가의 방 코드를 입력해 <strong className="text-white">참가자로 입장</strong>해보세요.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          <DemoCard
            emoji="▶️"
            title="자동 시연 보기"
            desc="가상 참가자 8명이 1.5초마다 입장 → 퀴즈 → 매칭까지, 진짜 행사 분위기를 30초로 압축."
            cta="베타 데모 ▶️"
            featured
            onClick={() => router.push(`/r/${genCode()}/host?demo=1`)}
          />
          <DemoCard
            emoji="🎤"
            title="호스트로 시작"
            desc="발표자 화면 → 빔에 띄우는 라이브 스테이지를 직접 운영해보세요."
            cta="방 만들기"
            onClick={() => router.push(`/r/${genCode()}/host`)}
          />
          <DemoCard
            emoji="📱"
            title="참가자로 입장"
            desc="이미 진행 중인 방이 있다면, 코드만 입력하면 참가자로 들어갈 수 있어요."
            cta="페이지 상단으로 ↑"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          />
        </div>
      </section>

      {/* TECH */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
        <p className="text-wing-100/50 uppercase tracking-widest text-sm font-semibold mb-2">
          ⚙️ How it’s built
        </p>
        <h2 className="text-3xl md:text-5xl font-black mb-8">
          Genspark + Next.js로 30분 만에.
        </h2>
        <div className="grid md:grid-cols-2 gap-6 text-wing-100/80">
          <div className="glass rounded-2xl p-6">
            <p className="font-bold text-white mb-2">🧠 Genspark의 활용</p>
            <ul className="space-y-1.5 text-sm list-disc list-inside leading-relaxed">
              <li>브레인스토밍 (이름 후보, 컨셉, 슬로건)</li>
              <li>브랜딩 (로고·OG 배너 이미지 생성)</li>
              <li>발표 흐름 설계 + 데모 시나리오 작성</li>
              <li>도메인 가용성 확인 등 리서치</li>
            </ul>
          </div>
          <div className="glass rounded-2xl p-6">
            <p className="font-bold text-white mb-2">⚙️ MVP 기술 스택</p>
            <ul className="space-y-1.5 text-sm list-disc list-inside leading-relaxed">
              <li>Next.js 15 App Router · React 18 · TypeScript</li>
              <li>Tailwind CSS · Framer Motion · canvas-confetti</li>
              <li>실시간: Server-Sent Events (in-memory store)</li>
              <li>WebAudio 효과음 · QR 동적 생성</li>
            </ul>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 px-6 text-center text-wing-100/40 text-xs border-t border-white/5">
        <p className="text-base mb-1">🪶 GenWing Live</p>
        <p className="text-amber-400/80 font-bold mb-2">Hackathon Prototype Demo</p>
        <p>Built for the AI-native generation. 🍗 Powered by chicken tenders.</p>
        <p className="mt-3">Genspark Meetup Seoul Hackathon · 2026</p>
      </footer>
    </main>
  );
}

function Feature({ emoji, title, desc }: { emoji: string; title: string; desc: string }) {
  return (
    <div className="glass rounded-2xl p-6 hover:bg-white/[0.08] transition">
      <div className="text-3xl mb-3">{emoji}</div>
      <p className="font-bold text-white text-lg mb-1">{title}</p>
      <p className="text-sm text-wing-100/70 leading-relaxed">{desc}</p>
    </div>
  );
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="glass rounded-2xl p-6 flex gap-5">
      <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-wing-500 to-pink-500 flex items-center justify-center font-black text-xl">
        {n}
      </div>
      <div>
        <p className="font-bold text-white text-lg mb-1">{title}</p>
        <p className="text-sm text-wing-100/70 leading-relaxed">{body}</p>
      </div>
    </div>
  );
}

function DemoCard({
  emoji,
  title,
  desc,
  cta,
  onClick,
  featured,
}: {
  emoji: string;
  title: string;
  desc: string;
  cta: string;
  onClick: () => void;
  featured?: boolean;
}) {
  return (
    <div
      className={`rounded-3xl p-7 flex flex-col relative overflow-hidden ${
        featured
          ? "bg-gradient-to-br from-wing-500/20 via-pink-500/15 to-amber-500/10 border border-wing-400/40"
          : "glass-strong"
      }`}
    >
      {featured && (
        <span className="absolute top-3 right-3 text-[10px] uppercase tracking-widest px-2 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-100 font-bold">
          추천
        </span>
      )}
      <div className="text-4xl mb-3">{emoji}</div>
      <p className="text-2xl font-black mb-2">{title}</p>
      <p className="text-sm text-wing-100/70 mb-5 leading-relaxed flex-1">{desc}</p>
      <button
        onClick={onClick}
        className={`w-full py-3 rounded-xl active:scale-95 transition font-bold ${
          featured
            ? "bg-gradient-to-r from-wing-500 to-pink-500 hover:opacity-90"
            : "bg-wing-500 hover:bg-wing-600"
        }`}
      >
        {cta}
      </button>
    </div>
  );
}
