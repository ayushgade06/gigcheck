// GigCheck eval: runs every labelled case through rules-only and AI mode (real Claude API calls),
// then appends a results section to eval/results.md and refreshes the in-app measured costs.
// Usage: npm run eval            (ANTHROPIC_MODEL=claude-haiku-5-5 npm run eval to compare models)
//        npm run eval -- --rules-only   (no API calls)
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { assess } from "../src/lib/check.ts";
import { DEFAULT_MODEL, extractWithClaude, PROMPT_VERSION, type ExtractResult } from "../src/lib/extract.ts";
import type { RuleId } from "../src/lib/rules.ts";
import type { Band } from "../src/lib/score.ts";

type Case = { id: string; lang: string; text: string; expectedBand: Band; expectedRules: RuleId[] };
type Row = { c: Case; band: Band; rules: RuleId[]; dropped: number; ms?: number; usage?: ExtractResult; error?: string };

// USD per million tokens (Anthropic pricing, verified 2026-11-25). Cache write 1.25x input (5-min TTL).
const PRICES: Record<string, { in: number; out: number; cacheRead: number }> = {
  "claude-opus-5-5": { in: 4, out: 20, cacheRead: 0.2 },
  "claude-haiku-5-5": { in: 0.1, out: 0.5, cacheRead: 0.01 },
  "claude-sonnet-5-5": { in: 2, out: 10, cacheRead: 0.1 },
};
const USD_HKD = 7.8;

const SETS: { name: string; file: string; note: string }[] = [
  { name: "core", file: "eval/cases.json", note: "24 cases written alongside the rulebook (optimistic for rules-only)" },
  { name: "holdout", file: "eval/holdout.json", note: "12 paraphrased cases written after the v1 rulebook was frozen (v2 fixes were informed by its errors)" },
  { name: "blind", file: "eval/blind.json", note: "10 cases written after v2 was frozen; never used for tuning" },
];

const rulesOnly = process.argv.includes("--rules-only");
const only = process.argv.find((a) => a.startsWith("--sets="))?.slice(7).split(",");
const model = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;

const pct = (a: number, b: number) => (b === 0 ? "n/a" : `${((a / b) * 100).toFixed(0)}%`);
const quantile = (xs: number[], q: number) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};

function metrics(rows: Row[]) {
  const ok = rows.filter((r) => !r.error);
  const correct = ok.filter((r) => r.band === r.c.expectedBand).length;
  const predHigh = ok.filter((r) => r.band === "HIGH");
  const trueHigh = ok.filter((r) => r.c.expectedBand === "HIGH");
  const tp = predHigh.filter((r) => r.c.expectedBand === "HIGH").length;
  const expected = ok.flatMap((r) => r.c.expectedRules.map((id) => r.rules.includes(id)));
  return {
    n: rows.length,
    errors: rows.length - ok.length,
    bandAcc: pct(correct, ok.length),
    highPrecision: pct(tp, predHigh.length),
    highRecall: pct(tp, trueHigh.length),
    ruleRecall: pct(expected.filter(Boolean).length, expected.length),
    falseAlarms: ok.filter((r) => r.c.expectedBand === "LOW" && r.band !== "LOW").length,
    dropped: ok.reduce((s, r) => s + r.dropped, 0),
    misses: ok.filter((r) => r.band !== r.c.expectedBand).map((r) => `${r.c.id} (expected ${r.c.expectedBand}, got ${r.band})`),
  };
}

async function run() {
  const date = new Date().toISOString();
  const lines: string[] = [`\n## Run ${date.slice(0, 16).replace("T", " ")} UTC · prompt ${PROMPT_VERSION} · ${rulesOnly ? "rules-only" : model}\n`];
  const allAi: Row[] = [];

  for (const set of SETS.filter((s) => !only || only.includes(s.name))) {
    const cases = JSON.parse(readFileSync(set.file, "utf8")) as Case[];
    const rules: Row[] = cases.map((c) => {
      const a = assess(c.text, null);
      return { c, band: a.band, rules: a.flags.map((f) => f.ruleId), dropped: 0 };
    });
    const ai: Row[] = [];
    if (!rulesOnly) {
      for (const c of cases) {
        const t0 = performance.now();
        try {
          const r = await extractWithClaude(c.text);
          const ms = Math.round(performance.now() - t0);
          const a = assess(c.text, r.extraction);
          ai.push({ c, band: a.band, rules: a.flags.map((f) => f.ruleId), dropped: a.groundingDropped, ms, usage: r });
          process.stdout.write(".");
        } catch (e) {
          ai.push({ c, band: "LOW", rules: [], dropped: 0, error: e instanceof Error ? (e as { reason?: string }).reason ?? e.message : String(e) });
          process.stdout.write("x");
        }
      }
      allAi.push(...ai);
    }

    const mr = metrics(rules);
    lines.push(`### ${set.name}: ${set.note}\n`);
    lines.push("| Mode | Band accuracy | HIGH precision | HIGH recall | Rule recall | False alarms on legit | Ungrounded quotes dropped | API errors |");
    lines.push("|---|---|---|---|---|---|---|---|");
    lines.push(`| Rules only | ${mr.bandAcc} | ${mr.highPrecision} | ${mr.highRecall} | ${mr.ruleRecall} | ${mr.falseAlarms} | n/a | n/a |`);
    if (ai.length) {
      const ma = metrics(ai);
      lines.push(`| AI + rules | ${ma.bandAcc} | ${ma.highPrecision} | ${ma.highRecall} | ${ma.ruleRecall} | ${ma.falseAlarms} | ${ma.dropped} | ${ma.errors} |`);
      lines.push("");
      lines.push(`Misclassified, rules only: ${mr.misses.join("; ") || "none"}  `);
      lines.push(`Misclassified, AI + rules: ${ma.misses.join("; ") || "none"}`);
    } else {
      lines.push("", `Misclassified, rules only: ${mr.misses.join("; ") || "none"}`);
    }
    lines.push("");
  }

  if (allAi.length) {
    const ok = allAi.filter((r) => r.usage);
    const price = PRICES[model];
    const avg = (f: (u: ExtractResult) => number) => ok.reduce((s, r) => s + f(r.usage!), 0) / ok.length;
    const inTok = avg((u) => u.inputTokens);
    const outTok = avg((u) => u.outputTokens);
    const readTok = avg((u) => u.cacheReadTokens);
    const writeTok = avg((u) => u.cacheWriteTokens);
    const usd = price ? (inTok * price.in + writeTok * price.in * 1.25 + readTok * price.cacheRead + outTok * price.out) / 1e6 : NaN;
    const lat = ok.map((r) => r.ms!);
    lines.push("### Latency and cost (all AI calls)\n");
    lines.push("| Calls | p50 latency | p95 latency | Avg uncached input | Avg cache read | Avg cache write | Avg output | Cost per check |");
    lines.push("|---|---|---|---|---|---|---|---|");
    lines.push(
      `| ${ok.length} | ${(quantile(lat, 0.5) / 1000).toFixed(1)} s | ${(quantile(lat, 0.95) / 1000).toFixed(1)} s | ${inTok.toFixed(0)} | ${readTok.toFixed(0)} | ${writeTok.toFixed(0)} | ${outTok.toFixed(0)} | US$${usd.toFixed(4)} ≈ HK$${(usd * USD_HKD).toFixed(3)} |`,
    );
    lines.push("");
    if (price && model === DEFAULT_MODEL && !only) {
      writeFileSync(
        "src/lib/measured.json",
        JSON.stringify(
          {
            note: "Written by eval/run.ts from real API usage. Do not edit by hand.",
            model,
            date,
            checks: ok.length,
            usdPerCheck: Number(usd.toFixed(5)),
            hkdPerCheck: Number((usd * USD_HKD).toFixed(4)),
            p50LatencyMs: quantile(lat, 0.5),
          },
          null,
          2,
        ) + "\n",
      );
    }
    writeFileSync(
      `eval/last-run-${model}.json`,
      JSON.stringify(allAi.map((r) => ({ id: r.c.id, expected: r.c.expectedBand, band: r.band, rules: r.rules, dropped: r.dropped, ms: r.ms, error: r.error })), null, 2) + "\n",
    );
  }

  if (!existsSync("eval/results.md")) {
    writeFileSync("eval/results.md", "# GigCheck eval results\n\nAll cases are synthetic. Each run is appended; earlier runs are kept to show what changed.\n");
  }
  appendFileSync("eval/results.md", lines.join("\n") + "\n");
  console.log("\n" + lines.join("\n"));
}

await run();
