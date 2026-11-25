"use client";
import { useEffect, useRef, useState } from "react";
import { TEXT_MAX, TEXT_MIN } from "@/lib/constants.ts";
import { SAMPLES } from "@/lib/samples.ts";
import type { CheckResponse } from "@/lib/schema.ts";
import { HowItWorks } from "./HowItWorks";
import { Icon } from "./Icon";
import { setLang, useLang } from "./lang";
import { Results, ResultsBoundary } from "./Results";

type Status = "idle" | "loading" | "done" | "error";
type ErrKind = "server" | "network";

export function App() {
  const { lang, t } = useLang();
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<{ res: CheckResponse; text: string; id: number } | null>(null);
  const [inputErr, setInputErr] = useState<"short" | "long" | null>(null);
  const [errKind, setErrKind] = useState<ErrKind>("server");
  const [step, setStep] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const runId = useRef(0);

  // Progress text while waiting. Purely cosmetic pacing of the 3 real stages.
  useEffect(() => {
    if (status !== "loading") return;
    const a = setTimeout(() => setStep(1), 900);
    const b = setTimeout(() => setStep(2), 2600);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [status]);

  useEffect(() => {
    if (status === "done" || status === "loading") {
      resultsRef.current?.scrollIntoView({ block: "start" });
    }
  }, [status, result]);

  async function submit(raw: string) {
    const value = raw.trim();
    if (value.length < TEXT_MIN) return setInputErr("short");
    if (value.length > TEXT_MAX) return setInputErr("long");
    setInputErr(null);
    setStep(0);
    setStatus("loading");
    const id = ++runId.current;
    try {
      const r = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: value, lang }),
      });
      if (id !== runId.current) return; // a newer check started
      if (r.status === 400) {
        const { error } = (await r.json()) as { error: string };
        setStatus("idle");
        setInputErr(error === "TEXT_TOO_LONG" ? "long" : "short");
        return;
      }
      if (!r.ok) throw new Error("server");
      const res = (await r.json()) as CheckResponse;
      setResult({ res, text: value, id });
      setStatus("done");
    } catch (e) {
      if (id !== runId.current) return;
      setErrKind(e instanceof Error && e.message === "server" ? "server" : "network");
      setStatus("error");
    }
  }

  function reset() {
    runId.current++;
    setText("");
    setResult(null);
    setStatus("idle");
    setInputErr(null);
    window.scrollTo({ top: 0 });
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50);
  }

  const count = text.length;
  const busy = status === "loading";

  return (
    <div className="paper-texture min-h-dvh">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 pt-5 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5" aria-label="GigCheck 兼職驗身">
          <LogoMark />
          <span className="text-[17px] font-semibold tracking-tight">
            GigCheck <span className="font-medium text-ink-3">兼職驗身</span>
          </span>
        </a>
        <div role="group" aria-label={t("langLabel")} className="flex rounded-full border border-line bg-sheet p-0.5 text-sm">
          {(["en", "zh"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`min-h-9 rounded-full px-3.5 font-medium transition-colors ${
                lang === l ? "bg-ink text-white" : "text-ink-2 hover:text-ink"
              }`}
            >
              {l === "en" ? "EN" : "繁中"}
            </button>
          ))}
        </div>
      </header>

      <main id="top" className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
        <section className="pt-10 sm:pt-14">
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-accent">{t("heroKicker")}</p>
          <h1 className="mt-3 max-w-[20ch] text-[32px] font-semibold leading-[1.12] tracking-tight text-balance sm:text-[44px]">
            {t("heroTitle")}
          </h1>
          <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-ink-2 sm:text-[17px]">{t("heroSub")}</p>

          <form
            className="mt-8 overflow-hidden rounded-[var(--radius-sheet)] border border-line bg-sheet shadow-[var(--shadow-sheet)]"
            onSubmit={(e) => {
              e.preventDefault();
              submit(text);
            }}
          >
            <div className="flex items-center justify-between border-b border-line-2 px-4 py-2.5 sm:px-5">
              <label htmlFor="offer" className="text-sm font-semibold">
                {t("inputLabel")}
              </label>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">GC-01</span>
            </div>
            <textarea
              id="offer"
              ref={inputRef}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (inputErr) setInputErr(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  submit(text);
                }
              }}
              placeholder={t("inputPlaceholder")}
              aria-describedby="offer-hint offer-err"
              aria-invalid={inputErr ? true : undefined}
              maxLength={TEXT_MAX + 500}
              rows={6}
              className="block max-h-[50vh] min-h-40 w-full resize-none bg-transparent px-4 py-4 text-[16px] leading-relaxed outline-none [field-sizing:content] placeholder:text-ink-3/80 sm:px-5"
            />
            <div className="flex flex-col gap-3 border-t border-line-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p id="offer-hint" className="text-[13px] text-ink-3">
                <span className={`tabular font-mono ${count > TEXT_MAX ? "text-high" : ""}`}>
                  {count.toLocaleString()} / {TEXT_MAX.toLocaleString()}
                </span>
                <span className="mx-2 text-line">|</span>
                {t("inputHint")}
              </p>
              <button
                type="submit"
                disabled={busy}
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ink px-6 text-[15px] font-semibold text-white shadow-sm transition hover:bg-[#0c1830] active:translate-y-px disabled:cursor-progress disabled:opacity-80"
              >
                {busy ? <Spinner /> : null}
                {busy ? t("checking") : t("check")}
                {!busy && <Icon name="arrowRight" size={17} className="transition-transform group-hover:translate-x-0.5" />}
              </button>
            </div>
          </form>
          <p id="offer-err" role="alert" className="min-h-6 pt-2 text-sm font-medium text-high">
            {inputErr === "short" ? t("errTooShort") : inputErr === "long" ? t("errTooLong") : ""}
          </p>

          <div className="mt-1">
            <p className="text-[13px] font-medium text-ink-3">{t("tryExample")}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SAMPLES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={busy}
                  data-sample={s.id}
                  onClick={() => {
                    setText(s.text);
                    submit(s.text);
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-sheet px-4 text-sm font-medium text-ink-2 transition hover:border-ink/30 hover:text-ink disabled:opacity-60"
                >
                  <span className="font-mono text-[11px] text-ink-3">{String.fromCharCode(65 + i)}</span>
                  {s.label[lang]}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-5 flex items-center gap-2 text-[13px] text-ink-3">
            <Icon name="lock" size={15} />
            {t("privacyLine")}
          </p>
        </section>

        <div ref={resultsRef} id="results" aria-live="polite" aria-busy={busy} className="scroll-mt-4">
          {status === "loading" && <Loading step={step} t={t} />}
          {status === "error" && (
            <div className="mt-10 flex flex-col items-start gap-3 rounded-[var(--radius-sheet)] border border-high/30 bg-high-bg/50 p-5">
              <p className="flex items-center gap-2 font-medium text-high">
                <Icon name="alert" />
                {errKind === "network" ? t("errNetwork") : t("errServer")}
              </p>
              <button
                type="button"
                onClick={() => submit(text)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-sheet px-4 text-sm font-semibold hover:border-ink/30"
              >
                <Icon name="retry" size={16} />
                {t("retry")}
              </button>
            </div>
          )}
          {status === "done" && result && (
            <ResultsBoundary key={result.id} message={t("resultError")}>
              <Results res={result.res} text={result.text} lang={lang} t={t} onReset={reset} />
            </ResultsBoundary>
          )}
        </div>

        <HowItWorks t={t} lang={lang} />
      </main>

      <footer className="border-t border-line bg-paper-2/60">
        <div className="mx-auto max-w-3xl px-4 py-8 text-[13px] leading-relaxed text-ink-3 sm:px-6">
          <p className="max-w-[70ch]">{t("footerDisclaimer")}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{t("footerBuilt")}</span>
            <a className="underline underline-offset-2 hover:text-ink" href="https://github.com/ayushgade06/gigcheck" target="_blank" rel="noopener noreferrer">
              {t("github")}
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

function LogoMark() {
  return (
    <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg bg-ink text-white">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12.5h3.2l2-5 3.6 10 2.2-5H20" />
      </svg>
    </span>
  );
}

function Spinner() {
  return <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />;
}

function Loading({ step, t }: { step: number; t: ReturnType<typeof useLang>["t"] }) {
  const steps = [t("step1"), t("step2"), t("step3")];
  return (
    <div className="mt-10 overflow-hidden rounded-[var(--radius-sheet)] border border-line bg-sheet p-5 shadow-[var(--shadow-sheet)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-3">
          <div className="h-3 w-28 animate-pulse rounded bg-paper-2" />
          <div className="h-7 w-2/3 animate-pulse rounded bg-paper-2" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-paper-2" />
        </div>
        <div className="size-20 animate-pulse rounded-xl border-2 border-dashed border-line" />
      </div>
      <ol className="mt-6 space-y-2">
        {steps.map((s, i) => (
          <li key={s} className={`flex items-center gap-2.5 text-sm ${i <= step ? "text-ink" : "text-ink-3/60"}`}>
            {i < step ? (
              <Icon name="check" size={16} className="text-low" />
            ) : i === step ? (
              <span className="size-4 animate-spin rounded-full border-2 border-line border-t-accent" />
            ) : (
              <span className="size-4 rounded-full border-2 border-line" />
            )}
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}
