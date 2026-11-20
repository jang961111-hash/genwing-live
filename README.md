# GenWing Live

> 행사 참가자가 서로 첫 대화를 쉽게 시작하도록 돕는 네트워킹 웹앱 프로토타입. Genspark Meetup & Hackathon(2026.05.16) 1인 기획과 개발.

*English: A networking web app prototype for event icebreaking, built solo with Genspark OpenClaw at the Genspark Meetup & Hackathon (May 16, 2026).*

**링크**: [포트폴리오 상세 페이지](https://jang961111-hash.github.io/projects/genwing-live) (공개 데모 주소는 없습니다. 아래 "한계" 참고)

![호스트 방 화면](https://jang961111-hash.github.io/projects/genwing/host-room.webp)

*호스트 방 화면. 입장 QR, 참가자 카드 8장, Who is this? 와 Wing Match 버튼(저장소를 다시 실행해 찍은 화면, 자동 데모 참가자는 본인 1명을 뺀 가상 인물).*

## 30초 요약

- **문제**: 밋업과 해커톤에서 참가자가 서로를 알아가고 대화를 시작하기 어렵습니다.
- **해결**: 프로필을 나열하는 대신 참가자 카드, "이 사람은 누구일까요" 퀴즈, Wing Match(관심사 겹침으로 짝 추천), 아이스브레이커 문장으로 대화를 유도합니다.
- **결과**: 방 만들기, 입장, 퀴즈, 매칭이 로컬에서 실시간으로 도는 PWA 프로토타입과 30초 자동 데모(가상 참가자 8명). 대화 시작 부담이 줄었는지는 **측정하지 않았습니다**(기대 효과일 뿐).

## 내 역할

Genspark OpenClaw를 활용한 웹앱 프로토타입입니다.

| 구분 | 내용 |
| --- | --- |
| 역할 | 1인 기획과 개발(문제 정의, UX 설계, 에이전트 워크플로우 구축, 배포) |
| 문제 정의 | 행사 참가자가 첫 대화를 시작하기 어려운 순간(아이스브레이킹) |
| 흐름 설계 | 참가자 카드, 퀴즈, Wing Match로 이어지는 행사 진행 흐름 |
| 화면과 데모 | 데모 모드와 튜토리얼, 30초 자동 데모(가상 참가자 8명) |
| 마무리 | PWA 구성, 이미지 최적화, 임시 배포 |

## 화면

![Who is this 정답 공개](https://jang961111-hash.github.io/projects/genwing/quiz-reveal.webp)

*퀴즈 정답 공개. 힌트(소개, 관심사, TMI)만 보여 주다가 정답을 공개합니다.*

![랜딩 화면](https://jang961111-hash.github.io/projects/genwing/landing.webp)

*랜딩. 행사 방 만들기(호스트), 30초 자동 데모, 방 코드 입장.*

## 구조

```mermaid
flowchart LR
  H["호스트 화면<br/>/r/[code]/host"] -->|"퀴즈, 매칭 요청"| API["API 라우트<br/>/api/room/[code]/*"]
  P["참가자 화면<br/>/r/[code]"] -->|"join"| API
  API --> S["인메모리 방 저장소<br/>lib/store.ts"]
  S -->|"SSE stream"| H
  S -->|"SSE stream"| P
```

- 방, 참가자, 퀴즈 상태는 서버 메모리(`lib/store.ts`)에 두고 SSE로 호스트와 참가자 화면에 퍼뜨립니다.
- **Wing Match**는 관심사 겹침 수와 "만나고 싶은 사람" 문구 겹침을 점수로 매기는 규칙 기반 계산입니다(`computeMatches`).
- **아이스브레이커**는 공통 관심사를 끼워 넣는 문장 템플릿이며, LLM을 호출하지 않습니다(`suggestedIcebreaker`). 기획상 "AI 아이스브레이커"의 자리를 잡아 둔 프로토타입 수준입니다.

**기술 스택**: Next.js 15, React 18, TypeScript, Tailwind CSS, framer-motion, canvas-confetti, qrcode, nanoid. 개발 도구는 Genspark OpenClaw.

## 실행 방법

```bash
npm install
npm run dev
```

`http://localhost:3000`을 엽니다(`next dev -p 3000`). 호스트로 방을 만들거나 "30초 자동 데모 보기"를 누르면 가상 참가자 8명이 들어옵니다. `npm run build`, `npm run start`도 있습니다. `.npmrc`가 `legacy-peer-deps=true`로 설정되어 있습니다.

## 폴더 구조

```text
app/
  page.tsx          랜딩, 튜토리얼
  r/[code]/         참가자 입장 화면
  r/[code]/host/    호스트 화면(QR, 퀴즈, 매칭, 자동 데모)
  api/room/[code]/  join, quiz, match, stream 라우트
lib/
  store.ts          인메모리 방 저장소, 매칭, 퀴즈
  demoFixtures.ts   자동 데모용 가상 참가자
  bgm.ts, sound.ts  배경음, 효과음
public/             PWA manifest, 브랜드 이미지
```

## 한계와 다음 단계

- Genspark Meetup & Hackathon에서 만든 **프로토타입**입니다. 상용 서비스가 아닙니다.
- 저장소는 서버 메모리이므로 서버를 재시작하면 방이 사라지고, Vercel 같은 서버리스에서는 실시간 멀티유저가 제한될 수 있습니다. 공개 데모 주소는 없습니다.
- 서비스화하려면 Redis 또는 Supabase 같은 외부 저장소와 Pusher 또는 Supabase Realtime 같은 실시간 통신 서비스가 필요합니다.
- 아이스브레이커를 실제 LLM 호출로 바꾸는 것이 첫 다음 단계입니다.
- 자동 데모 목록(`lib/demoFixtures.ts`)의 참가자는 장병헌 본인 1명을 뺀 나머지가 가상 인물입니다.

## 관련 링크

- [포트폴리오](https://jang961111-hash.github.io/)
- [GenWing Live 상세](https://jang961111-hash.github.io/projects/genwing-live)
- [제작 배경과 배운 점, 임시 배포 메모](./docs/NOTES.md): 이전 README에 있던 내용을 옮겨 둔 문서
