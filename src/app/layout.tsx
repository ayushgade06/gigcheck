import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Noto_Sans_TC } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
// CJK font is large; let the browser fetch only the unicode ranges it needs.
const notoTC = Noto_Sans_TC({ variable: "--font-noto-tc", weight: ["400", "500", "700"], preload: false, display: "swap" });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", weight: ["400", "500"], subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "GigCheck 兼職驗身: check a job offer before you say yes",
  description:
    "Paste a job, internship or side-gig message. GigCheck highlights Hong Kong scam red flags in the text and shows what the gig really pays. 答應之前，驗一驗。",
  openGraph: {
    title: "GigCheck 兼職驗身",
    description: "Before you say yes: is it real, and is it worth it?",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#f7f5f0" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${notoTC.variable} ${plexMono.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
