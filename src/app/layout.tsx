import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { ScrollProgress } from "@/components/ScrollProgress";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Innovator Projects — Innovating the Future",
  description:
    "An AI-native venture studio that conceives, builds, launches, and scales companies at the speed of software.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/*
        suppressHydrationWarning on <body>: Grammarly and other browser
        extensions inject data-gr-* / data-new-gr-* attributes onto the body
        before React hydrates, causing a benign hydration mismatch. This
        flag tells React to ignore attribute-level mismatches on this
        element only (it does NOT suppress mismatches on children).
      */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ScrollProgress />
        <Nav />
        <main className="flex-1">
          {children}
        </main>
        <footer className="relative border-t border-[var(--line)] py-8 mt-auto">
          {/* Hairline gradient at top of footer */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="mx-auto max-w-6xl px-6 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.32em] text-white/30">
            <span>The Innovator Projects</span>
            <span>© {new Date().getFullYear()}</span>
            <span>Innovating the Future</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
