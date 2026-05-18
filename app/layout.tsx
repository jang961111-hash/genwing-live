import "./globals.css";
import type { Metadata, Viewport } from "next";

// SITE_URL: optionally set via NEXT_PUBLIC_SITE_URL env. Falls back to a generic
// genwing.live placeholder so we never leak the temporary tunnel hostname in dev tools.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://genwing.live";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "GenWing Live — Your AI networking wingman",
  description:
    "해커톤·밋업·강연에서 처음 만난 사람들끼리 30초 만에 대화를 시작하는 실시간 AI 네트워킹 게임.",
  keywords: ["네트워킹", "해커톤", "AI", "아이스브레이커", "GenWing", "Genspark"],
  icons: {
    icon: [
      { url: "/brand/logo-icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/brand/logo-icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/brand/logo-icon-512.png", sizes: "512x512" }],
    shortcut: "/brand/logo-icon-192.png",
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "GenWing Live — Your AI networking wingman",
    description: "행사에서 처음 만난 사람들끼리 30초 만에 대화 시작 — 실시간 AI 네트워킹 게임.",
    images: [
      {
        url: "/brand/og-banner.jpg",
        width: 1200,
        height: 675,
        alt: "GenWing Live — Your AI networking wingman",
      },
    ],
    type: "website",
    locale: "ko_KR",
    siteName: "GenWing Live",
  },
  twitter: {
    card: "summary_large_image",
    title: "GenWing Live",
    description: "Your AI networking wingman for live events.",
    images: ["/brand/og-banner.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#1a0f3d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
