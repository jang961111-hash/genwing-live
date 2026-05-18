// Fixture participants used by the auto-demo (BetaMode) so reviewers can
// see a full live-event without needing real attendees.
export type FixtureParticipant = {
  name: string;
  intro: string;
  interests: string[];
  wantToMeet: string;
  tmi: string;
};

export const DEMO_PARTICIPANTS: FixtureParticipant[] = [
  {
    name: "장병헌",
    intro: "AI 좋아하는 솔로 창업러",
    interests: ["AI", "창업", "RAG"],
    wantToMeet: "LLM 빌더",
    tmi: "오늘 점심으로 치킨텐더 먹음 🍗",
  },
  {
    name: "김민지",
    intro: "디자이너→PM, 첫 해커톤 🎨",
    interests: ["AI", "디자인", "창업"],
    wantToMeet: "AI 프로덕트 빌더",
    tmi: "Figma 단축키 200개 외움",
  },
  {
    name: "박지호",
    intro: "백엔드 엔지니어, 커피 4잔째 ☕",
    interests: ["Go", "DevOps", "AI"],
    wantToMeet: "ML 엔지니어",
    tmi: "키캡 모으는 게 취미",
  },
  {
    name: "이수진",
    intro: "프론트엔드 + 고양이 집사 🐈",
    interests: ["Next.js", "UX", "RAG"],
    wantToMeet: "디자이너",
    tmi: "VS Code 테마 47번 바꿈",
  },
  {
    name: "정태우",
    intro: "ML 리서처, RAG로 논문 씀",
    interests: ["LLM", "RAG", "AI"],
    wantToMeet: "프로덕트 빌더",
    tmi: "오늘이 27번째 해커톤",
  },
  {
    name: "최유나",
    intro: "스타트업 마케터, GTM 덕후",
    interests: ["창업", "마케팅", "AI"],
    wantToMeet: "테크 창업자",
    tmi: "월 50개 뉴스레터 구독 중",
  },
  {
    name: "한도윤",
    intro: "프리랜서 풀스택",
    interests: ["Next.js", "Go", "DevOps"],
    wantToMeet: "디자이너",
    tmi: "8년차 야간형 인간 🌙",
  },
  {
    name: "오서연",
    intro: "AI 아트 작가",
    interests: ["디자인", "AI", "UX"],
    wantToMeet: "엔지니어",
    tmi: "오늘 발표 자료 새벽 4시에 마감",
  },
];
