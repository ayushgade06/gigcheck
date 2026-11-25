import { findQuoteSpan, normalizeWithMap } from "./ground.ts";
import { ExtractionFailed, PROMPT_VERSION, type ExtractResult, type Extractor } from "./extract.ts";
import { runRegexRules, type Hit } from "./rules.ts";
import { CheckRequest, type CheckResponse, type DegradedReason, type EconomicWarning, type ExtractedFacts, type Extraction } from "./schema.ts";
import { derivedFlags, mergeHits, scoreAndBand } from "./score.ts";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Ground AI signals: keep only those whose quote really exists in the message. */
export function groundSignals(text: string, signals: { rule_id: Hit["ruleId"]; quote: string }[]) {
  const n = normalizeWithMap(text);
  const hits: Hit[] = [];
  let dropped = 0;
  for (const s of signals) {
    const span = findQuoteSpan(text, s.quote, n);
    if (!span) {
      dropped++;
      continue;
    }
    hits.push({ ruleId: s.rule_id, start: span.start, end: span.end, quote: text.slice(span.start, span.end), origin: "ai" });
  }
  return { hits, dropped };
}

export function economicWarnings(facts: ExtractedFacts | null): EconomicWarning[] {
  if (!facts) return [];
  const w: EconomicWarning[] = [];
  if (facts.pay.unit === "task" && !facts.pay.hours_per_unit) w.push("PIECE_RATE_UNKNOWN_HOURS");
  if (facts.pay.currency && !/hk/i.test(facts.pay.currency)) w.push("NON_HKD_CURRENCY");
  return w;
}

/** Deterministic decision: regex hits + grounded AI hits + fact checks => flags, score, band. */
export function assess(text: string, extraction: Extraction | null) {
  const regexHits = runRegexRules(text);
  let aiHits: Hit[] = [];
  let facts: ExtractedFacts | null = null;
  let groundingDropped = 0;
  if (extraction) {
    const { signals, ...rest } = extraction;
    const g = groundSignals(text, signals);
    aiHits = g.hits;
    groundingDropped = g.dropped;
    facts = rest;
  }
  const flags = mergeHits(regexHits, aiHits, facts ? derivedFlags(facts) : [], text);
  return { flags, ...scoreAndBand(flags), facts, groundingDropped };
}

/** The whole /api/check pipeline. The extractor is injected so tests can stub it. */
export async function handleCheck(req: Request, extract: Extractor): Promise<Response> {
  const t0 = performance.now();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "BAD_REQUEST" }, 400);
  }
  const parsed = CheckRequest.safeParse(body);
  if (!parsed.success) {
    const code = parsed.error.issues[0]?.message;
    return json({ error: code === "TEXT_TOO_SHORT" || code === "TEXT_TOO_LONG" ? code : "BAD_REQUEST" }, 400);
  }
  const { text } = parsed.data;

  try {
    let mode: CheckResponse["mode"] = "rules_only";
    let degraded: DegradedReason | null = null;
    let r: ExtractResult | null = null;
    let meta = { model: null as string | null, inputTokens: null as number | null, outputTokens: null as number | null, groundingDropped: 0 };

    try {
      r = await extract(text);
      mode = "ai";
    } catch (err) {
      if (!(err instanceof ExtractionFailed)) throw err;
      degraded = err.reason;
    }

    const { flags, score, band, facts, groundingDropped } = assess(text, r?.extraction ?? null);
    if (r) meta = { model: r.model, inputTokens: r.inputTokens, outputTokens: r.outputTokens, groundingDropped };
    const latencyMs = Math.round(performance.now() - t0);

    // One structured line per request. Never the message text.
    console.log(
      JSON.stringify({
        evt: "check",
        mode,
        rulesFired: flags.map((f) => f.ruleId),
        band,
        latencyMs,
        inputTokens: meta.inputTokens,
        outputTokens: meta.outputTokens,
        groundingDropped: meta.groundingDropped,
        degradedReason: degraded,
      }),
    );

    const res: CheckResponse = {
      mode,
      degraded: degraded ? { reason: degraded } : null,
      risk: { score, band, flags },
      extracted: facts,
      economicWarnings: economicWarnings(facts),
      meta: { ...meta, promptVersion: mode === "ai" ? PROMPT_VERSION : null, latencyMs },
    };
    return json(res);
  } catch (err) {
    console.error(JSON.stringify({ evt: "check_error", name: err instanceof Error ? err.name : "unknown" }));
    return json({ error: "INTERNAL" }, 500);
  }
}
