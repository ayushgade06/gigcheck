import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 px-6">
      <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-ink-3">404 · GigCheck 兼職驗身</p>
      <h1 className="text-3xl font-semibold tracking-tight">This page doesn&apos;t exist · 搵唔到呢頁</h1>
      <Link href="/" className="inline-flex min-h-11 items-center rounded-xl bg-ink px-5 text-sm font-semibold text-white">
        Back to GigCheck · 返回
      </Link>
    </main>
  );
}
