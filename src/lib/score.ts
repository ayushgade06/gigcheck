import { BAND_CAUTION, BAND_HIGH, SMW_HKD } from "./constants.ts";
import { RULES, RULE_BY_ID, type Hit, type RuleId } from "./rules.ts";

export type Band = "HIGH" | "CAUTION" | "LOW";
export type Span = { start: number; end: number; quote: string; origin: "regex" | "ai" | "both" };
export type Flag = {
  ruleId: RuleId;
  weight: number;
  critical: boolean;
  spans: Span[];
  /** Set when the flag comes from extracted facts rather than a quote. */
  derived?: "pay" | "employer";
};

const MAX_SPANS = 3;
const ORDER = new Map(RULES.map((r, i) => [r.id, i]));

/** Merge regex and grounded AI hits: one flag per rule, overlapping spans merged, at most 3 spans. */
export function mergeHits(
  regexHits: Hit[],
  aiHits: Hit[],
  derived: { ruleId: RuleId; derived: "pay" | "employer" }[] = [],
  text?: string,
): Flag[] {
  const byRule = new Map<RuleId, Span[]>();
  for (const h of [...regexHits, ...aiHits]) {
    const list = byRule.get(h.ruleId) ?? [];
    list.push({ start: h.start, end: h.end, quote: h.quote, origin: h.origin });
    byRule.set(h.ruleId, list);
  }
  const flags: Flag[] = [];
  for (const [ruleId, spans] of byRule) {
    spans.sort((a, b) => a.start - b.start || b.end - a.end);
    const merged: Span[] = [];
    for (const s of spans) {
      const last = merged[merged.length - 1];
      if (last && s.start < last.end) {
        if (s.end > last.end) {
          last.end = s.end;
          if (text != null) last.quote = text.slice(last.start, last.end);
        }
        if (s.origin !== last.origin) last.origin = "both";
      } else merged.push({ ...s });
    }
    const rule = RULE_BY_ID[ruleId];
    flags.push({ ruleId, weight: rule.weight, critical: rule.critical, spans: merged.slice(0, MAX_SPANS) });
  }
  for (const d of derived) {
    if (byRule.has(d.ruleId)) continue;
    const rule = RULE_BY_ID[d.ruleId];
    flags.push({ ruleId: d.ruleId, weight: rule.weight, critical: rule.critical, spans: [], derived: d.derived });
  }
  return flags.sort((a, b) => b.weight - a.weight || ORDER.get(a.ruleId)! - ORDER.get(b.ruleId)!);
}

export function scoreAndBand(flags: Flag[]): { score: number; band: Band } {
  const score = Math.min(100, flags.reduce((s, f) => s + f.weight, 0));
  const critical = flags.some((f) => f.critical);
  const band: Band = critical || score >= BAND_HIGH ? "HIGH" : score >= BAND_CAUTION ? "CAUTION" : "LOW";
  return { score, band };
}

/** Advertised hourly from extracted pay terms, or null when it can't be known. */
export function advertisedHourlyFromFacts(pay: {
  amount: number | null;
  unit: string;
  hours_per_unit: number | null;
}): number | null {
  const { amount, unit, hours_per_unit } = pay;
  if (amount == null || amount <= 0) return null;
  if (unit === "hour") return amount;
  if ((unit === "session" || unit === "day" || unit === "task") && hours_per_unit && hours_per_unit > 0) return amount / hours_per_unit;
  // A day rate with unknown hours: assume an 8-hour day (generous to the offer).
  if (unit === "day") return amount / 8;
  return null;
}

/** Fact-based checks that regexes can't do: numeric too-good pay, and an unidentifiable employer. */
export function derivedFlags(facts: {
  is_offer: boolean;
  skills_required: string;
  pay: { amount: number | null; currency: string | null; unit: string; hours_per_unit: number | null };
  employer: { kind: string; name: string | null; has_registration_or_address: boolean };
}): { ruleId: RuleId; derived: "pay" | "employer" }[] {
  const out: { ruleId: RuleId; derived: "pay" | "employer" }[] = [];
  if (!facts.is_offer) return out;
  const hkd = facts.pay.currency == null || /hk/i.test(facts.pay.currency);
  const hourly = hkd ? advertisedHourlyFromFacts(facts.pay) : null;
  if (hourly != null && hourly > 3 * SMW_HKD && (facts.skills_required === "none" || facts.skills_required === "unknown")) {
    out.push({ ruleId: "TOO_GOOD_PAY", derived: "pay" });
  }
  // v2: only an unnamed *company* is suspicious. Parents and one-off clients hiring for themselves rarely name a business.
  if (facts.employer.kind === "company" && !facts.employer.name && !facts.employer.has_registration_or_address) {
    out.push({ ruleId: "VAGUE_EMPLOYER", derived: "employer" });
  }
  return out;
}
