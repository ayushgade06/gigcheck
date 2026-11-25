"use client";
import { catchError, type ErrorInfo } from "next/error";
import { useState } from "react";
import { BAND_CAUTION, BAND_HIGH, HOTLINE, LINKS } from "@/lib/constants.ts";
import { fmt, NEXT_STEPS, type Lang, type TKey } from "@/lib/i18n.ts";
import { RULE_BY_ID } from "@/lib/rules.ts";
import type { CheckResponse } from "@/lib/schema.ts";
import type { Band, Flag } from "@/lib/score.ts";
import { Icon } from "./Icon";
import { TruePayPanel } from "./TruePayPanel";

type T = (k: TKey) => string;
type Props = { res: CheckResponse; text: string; lang: Lang; t: T; onReset: () => void };

const BAND_STYLE: Record<Band, { fg: string; bg: string; ring: string; icon: "shield" | "alert" | "checkCircle" }> = {
  HIGH: { fg: "text-high", bg: "bg-high-bg", ring: "border-high", icon: "shield" },
  CAUTION: { fg: "text-caution", bg: "bg-caution-bg", ring: "border-caution", icon: "alert" },
  LOW: { fg: "text-low", bg: "bg-low-bg", ring: "border-low", icon: "checkCircle" },
};

type Severity = "critical" | "warning" | "minor";
const severity = (f: Flag): Severity => (f.critical ? "critical" : f.weight >= 25 ? "warning" : "minor");

export function Results({ res, text, lang, t, onReset }: Props) {
  const { band, score, flags } = res.risk;
  const style = BAND_STYLE[band];
  const critical = flags.filter((f) => f.critical).length;
  const summary =
    flags.length === 0
      ? t("summaryNone")
      : band === "LOW"
        ? fmt(t("summaryLowMinor"), { n: flags.length })
      : (flags.length === 1 ? t("summaryFlag1") : fmt(t("summaryFlags"), { n: flags.length })) + (critical ? fmt(t("summaryCritical"), { c: critical }) : "") + t("summaryEnd");

  return (
    <div className="mt-10 space-y-5">
      {/* Verdict */}
      <section
        aria-labelledby="verdict-title"
        className="animate-rise relative overflow-hidden rounded-[var(--radius-sheet)] border border-line bg-sheet shadow-[var(--shadow-sheet)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-2 px-5 py-2.5 sm:px-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">{t("reportTitle")}</span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${
              res.mode === "ai" ? "bg-accent-soft text-accent-ink" : "bg-paper-2 text-ink-2"
            }`}
          >
            <Icon name={res.mode === "ai" ? "sparkle" : "book"} size={13} />
            {res.mode === "ai" ? t("modeAi") : t("modeRules")}
          </span>
        </div>
        <div className="flex items-start gap-4 px-5 py-6 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className={`flex items-center gap-2 text-sm font-semibold ${style.fg}`}>
              <Icon name={style.icon} size={18} />
              {t(("band" + band) as TKey)}
            </p>
            <h2 id="verdict-title" className="mt-2 text-[22px] font-semibold leading-snug tracking-tight sm:text-[26px]">
              {summary}
            </h2>
            <ScoreMeter score={score} band={band} label={t("riskScore")} />
          </div>
          <div
            aria-hidden="true"
            className={`animate-stamp hidden shrink-0 rounded-lg border-[3px] px-3 py-2 text-center sm:block ${style.ring} ${style.fg}`}
            style={{ boxShadow: "inset 0 0 0 2px currentColor", outline: "1px solid transparent" }}
          >
            <span className="block font-mono text-[10px] tracking-[0.2em] opacity-80">GIGCHECK</span>
            <span className="block whitespace-nowrap text-lg font-bold tracking-wider">{t(("stamp" + band) as TKey)}</span>
            <span className="tabular block font-mono text-[11px] opacity-80">{score}/100</span>
          </div>
        </div>
        {res.degraded && (
          <p className="flex items-start gap-2 border-t border-caution/20 bg-caution-bg/60 px-5 py-3 text-sm text-caution sm:px-6">
            <Icon name="info" size={17} className="mt-0.5" />
            {t("degraded")}
          </p>
        )}
      </section>

      <HighlightedMessage text={text} flags={flags} t={t} />

      {flags.length > 0 && (
        <section aria-labelledby="flags-title">
          <h3 id="flags-title" className="mb-3 flex items-baseline gap-2 text-lg font-semibold">
            {t("redFlags")} <span className="tabular font-mono text-sm text-ink-3">{flags.length}</span>
          </h3>
          <ol className="grid gap-3 md:grid-cols-2">
            {flags.map((f, i) => (
              <FlagCard key={f.ruleId} flag={f} n={i + 1} lang={lang} t={t} />
            ))}
          </ol>
        </section>
      )}

      {band === "HIGH" ? (
        <>
          {/* For a likely scam, the safe next step matters more than the pay maths. */}
          <NextSteps band={band} lang={lang} t={t} />
          <PayGate t={t}>
            <TruePayPanel extracted={res.extracted} warnings={res.economicWarnings} t={t} />
          </PayGate>
        </>
      ) : (
        <>
          <TruePayPanel extracted={res.extracted} warnings={res.economicWarnings} t={t} />
          <NextSteps band={band} lang={lang} t={t} />
        </>
      )}

      <div className="flex flex-wrap gap-3 pt-1">
        <CopySummary res={res} lang={lang} t={t} summary={summary} />
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-white transition hover:bg-[#0c1830]"
        >
          <Icon name="arrowUp" size={16} />
          {t("checkAnother")}
        </button>
      </div>
    </div>
  );
}

function PayGate({ t, children }: { t: T; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  if (open) return <>{children}</>;
  return (
    <div className="flex flex-col items-start gap-3 rounded-[var(--radius-sheet)] border border-dashed border-line bg-sheet/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <p className="text-sm text-ink-2">{t("payGateText")}</p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-line bg-sheet px-4 text-sm font-semibold text-ink hover:border-ink/30"
      >
        {t("payGateButton")}
      </button>
    </div>
  );
}

function ScoreMeter({ score, band, label }: { score: number; band: Band; label: string }) {
  const color = band === "HIGH" ? "bg-high" : band === "CAUTION" ? "bg-caution" : "bg-low";
  return (
    <div className="mt-5 max-w-md">
      <div className="mb-1.5 flex items-baseline justify-between text-[12px] text-ink-3">
        <span>{label}</span>
        <span className="tabular font-mono text-ink">{score}/100</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        className="relative h-2 rounded-full bg-paper-2"
      >
        <div className={`h-full rounded-full ${color} transition-[width] duration-700`} style={{ width: `${Math.max(score, 2)}%` }} />
        {[BAND_CAUTION, BAND_HIGH].map((x) => (
          <span key={x} className="absolute -top-0.5 h-3 w-px bg-ink/25" style={{ left: `${x}%` }} />
        ))}
      </div>
    </div>
  );
}

type Mark = { start: number; end: number; n: number; sev: Severity; ruleId: string };

function HighlightedMessage({ text, flags, t }: { text: string; flags: Flag[]; t: T }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 700;
  const marks: Mark[] = flags.flatMap((f, i) => f.spans.map((s) => ({ start: s.start, end: s.end, n: i + 1, sev: severity(f), ruleId: f.ruleId })));
  const cuts = [...new Set([0, text.length, ...marks.flatMap((m) => [m.start, m.end])])].sort((a, b) => a - b);
  const rank = { critical: 0, warning: 1, minor: 2 };

  const parts = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]];
    const seg = text.slice(a, b);
    const covering = marks.filter((m) => m.start <= a && m.end >= b).sort((x, y) => rank[x.sev] - rank[y.sev]);
    if (!covering.length) {
      parts.push(<span key={a}>{seg}</span>);
      continue;
    }
    const top = covering[0];
    const starting = [...new Set(covering.filter((m) => m.start === a).map((m) => m.n))].sort((x, y) => x - y);
    const cls =
      top.sev === "critical"
        ? "bg-high-bg/80 decoration-high decoration-2"
        : top.sev === "warning"
          ? "bg-caution-bg/80 decoration-caution decoration-2"
          : "bg-caution-bg/40 decoration-caution/70 decoration-dotted decoration-2";
    parts.push(
      <mark
        key={a}
        role="link"
        tabIndex={0}
        aria-label={`${seg} (${starting.length ? "#" + starting.join(", #") : "#" + top.n})`}
        onClick={() => focusCard(top.ruleId)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            focusCard(top.ruleId);
          }
        }}
        className={`cursor-pointer rounded-[3px] underline underline-offset-[3px] ${cls}`}
      >
        {starting.length > 0 && (
          <sup
            aria-hidden="true"
            className={`mr-0.5 inline-grid size-[15px] place-items-center rounded-full align-[0.35em] font-mono text-[9px] font-semibold text-white no-underline ${
              top.sev === "critical" ? "bg-high" : "bg-caution"
            }`}
          >
            {starting[0]}
          </sup>
        )}
        {seg}
      </mark>,
    );
  }

  return (
    <section aria-labelledby="msg-title" className="rounded-[var(--radius-sheet)] border border-line bg-sheet p-5 shadow-[var(--shadow-sheet)] sm:p-6">
      <h3 id="msg-title" className="text-lg font-semibold">
        {t("yourMessage")}
      </h3>
      {marks.length > 0 && <p className="mt-1 text-sm text-ink-3">{t("yourMessageHint")}</p>}
      <div className="relative mt-4">
        <p
          className={`whitespace-pre-wrap break-words border-l-2 border-line pl-4 text-[15px] leading-[1.9] text-ink-2 ${
            long && !open ? "max-h-64 overflow-hidden" : ""
          }`}
        >
          {parts}
        </p>
        {long && !open && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-sheet" />}
      </div>
      {long && (
        <button type="button" onClick={() => setOpen(!open)} className="mt-3 min-h-11 text-sm font-semibold text-accent hover:text-accent-ink">
          {open ? t("showLess") : t("showAll")}
        </button>
      )}
    </section>
  );
}

function focusCard(ruleId: string) {
  const el = document.getElementById(`flag-${ruleId}`);
  if (!el) return;
  el.scrollIntoView({ block: "center" });
  el.focus({ preventScroll: true });
}

function FlagCard({ flag, n, lang, t }: { flag: Flag; n: number; lang: Lang; t: T }) {
  const rule = RULE_BY_ID[flag.ruleId];
  const sev = severity(flag);
  const chip =
    sev === "critical" ? "bg-high-bg text-high" : sev === "warning" ? "bg-caution-bg text-caution" : "bg-paper-2 text-ink-2";
  const origins = new Set(flag.spans.map((s) => s.origin));
  return (
    <li
      id={`flag-${flag.ruleId}`}
      tabIndex={-1}
      className={`animate-rise flex flex-col rounded-[var(--radius-sheet)] border bg-sheet p-4 shadow-[var(--shadow-sheet)] outline-none transition-shadow focus:ring-2 focus:ring-accent sm:p-5 ${
        sev === "critical" ? "border-high/35" : "border-line"
      }`}
      style={{ animationDelay: `${Math.min(n, 8) * 50}ms` }}
    >
      <div className="flex items-center gap-2">
        <span
          className={`grid size-6 place-items-center rounded-full font-mono text-[12px] font-semibold text-white ${
            sev === "critical" ? "bg-high" : sev === "warning" ? "bg-caution" : "bg-ink-3"
          }`}
        >
          {n}
        </span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${chip}`}>{t(sev)}</span>
      </div>
      <h4 className="mt-3 text-[16px] font-semibold leading-snug">{rule.title[lang]}</h4>
      {flag.spans.length > 0 ? (
        <div className="mt-2 space-y-1.5">
          {flag.spans.map((s) => (
            <p key={s.start} className="flex gap-1.5 text-sm text-ink">
              <Icon name="quote" size={14} className="mt-0.5 text-ink-3" />
              <span className="sr-only">{t("quote")}: </span>
              <q className="font-medium [quotes:none]">{s.quote}</q>
            </p>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm italic text-ink-2">{flag.derived === "pay" ? t("derivedPay") : t("derivedEmployer")}</p>
      )}
      <p className="mt-2.5 text-sm leading-relaxed text-ink-2">{rule.why[lang]}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line-2 pt-3 text-[12px] text-ink-3">
        <a
          href={rule.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-8 items-center gap-1 font-medium text-accent underline-offset-2 hover:underline"
        >
          {t("source")}: {rule.source.label[lang]}
          <Icon name="external" size={12} />
        </a>
        {flag.spans.length > 0 && (
          <span>
            {t("foundBy")}: {[...new Set([...origins].flatMap((o) => (o === "both" ? ["regex", "ai"] : [o])))].map((o) => (o === "regex" ? t("byRegex") : t("byAi"))).join(" + ")}
          </span>
        )}
      </div>
    </li>
  );
}

function NextSteps({ band, lang, t }: { band: Band; lang: Lang; t: T }) {
  const href = (k?: string) =>
    k === "tel" ? `tel:${HOTLINE}` : k === "scameter" ? LINKS.scameter : k === "companiesRegistry" ? LINKS.companiesRegistry : undefined;
  const style = BAND_STYLE[band];
  return (
    <section aria-labelledby="next-title" className="rounded-[var(--radius-sheet)] border border-line bg-sheet p-5 shadow-[var(--shadow-sheet)] sm:p-6">
      <h3 id="next-title" className="text-lg font-semibold">
        {t("nextTitle")}
      </h3>
      <ol className="mt-3 space-y-2.5">
        {NEXT_STEPS[band].map((s, i) => {
          const h = href(s.href);
          return (
            <li key={i} className="flex gap-3 text-[15px] leading-relaxed">
              <span className={`tabular mt-0.5 font-mono text-sm font-semibold ${style.fg}`}>{String(i + 1).padStart(2, "0")}</span>
              {h ? (
                <a
                  href={h}
                  {...(s.href === "tel" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                  className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
                >
                  {s[lang]}
                  <Icon name={s.href === "tel" ? "phone" : "external"} size={14} className="ml-1.5 inline-block align-[-2px]" />
                </a>
              ) : (
                <span>{s[lang]}</span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function CopySummary({ res, lang, t, summary }: { res: CheckResponse; lang: Lang; t: T; summary: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    const lines = [
      `GigCheck 兼職驗身: ${t(("band" + res.risk.band) as TKey)} (${res.risk.score}/100)`,
      summary,
      ...res.risk.flags.map((f, i) => {
        const q = f.spans[0]?.quote;
        return `${i + 1}. ${RULE_BY_ID[f.ruleId].title[lang]}${q ? `: "${q}"` : ""}`;
      }),
      `${NEXT_STEPS[res.risk.band][0][lang]}`,
      lang === "zh" ? `防騙易熱線 ${HOTLINE}` : `Anti-Scam Helpline ${HOTLINE}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked; nothing else to do */
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-sheet px-5 text-sm font-semibold text-ink transition hover:border-ink/30"
    >
      <Icon name={copied ? "check" : "clipboard"} size={16} className={copied ? "text-low" : ""} />
      <span aria-live="polite">{copied ? t("copied") : t("copy")}</span>
    </button>
  );
}

function Fallback(props: { message: string }, { retry }: ErrorInfo) {
  return (
    <div className="mt-10 flex items-center justify-between gap-3 rounded-[var(--radius-sheet)] border border-high/30 bg-high-bg/50 p-5 text-high">
      <span className="flex items-center gap-2 font-medium">
        <Icon name="alert" />
        {props.message}
      </span>
      <button
        type="button"
        onClick={() => retry()}
        aria-label="Retry"
        className="grid min-h-11 min-w-11 place-items-center rounded-xl border border-line bg-sheet text-ink"
      >
        <Icon name="retry" size={16} />
      </button>
    </div>
  );
}

export const ResultsBoundary = catchError(Fallback);
