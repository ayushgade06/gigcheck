import { test } from "node:test";
import assert from "node:assert/strict";
import { derivedFlags, mergeHits, scoreAndBand, type Flag } from "../src/lib/score.ts";
import type { Hit } from "../src/lib/rules.ts";

const flag = (weight: number, critical = false): Flag => ({ ruleId: "URGENCY", weight, critical, spans: [] });

test("thresholds: 24 LOW, 25 CAUTION, 59 CAUTION, 60 HIGH", () => {
  assert.equal(scoreAndBand([flag(24)]).band, "LOW");
  assert.equal(scoreAndBand([flag(25)]).band, "CAUTION");
  assert.equal(scoreAndBand([flag(59)]).band, "CAUTION");
  assert.equal(scoreAndBand([flag(60)]).band, "HIGH");
});

test("any critical rule alone => HIGH; score capped at 100", () => {
  assert.equal(scoreAndBand([flag(10, true)]).band, "HIGH");
  assert.equal(scoreAndBand([flag(70), flag(70)]).score, 100);
});

test("merge: one flag per rule, overlapping spans merged, provenance kept, max 3 spans", () => {
  const text = "lend us your bank account now please, one two three four";
  const h = (s: number, e: number, origin: "regex" | "ai"): Hit => ({ ruleId: "ACCOUNT_LENDING", start: s, end: e, quote: text.slice(s, e), origin });
  const flags = mergeHits([h(0, 25, "regex"), h(38, 41, "regex"), h(42, 45, "regex"), h(46, 51, "regex")], [h(8, 29, "ai")], [], text);
  assert.equal(flags.length, 1);
  assert.equal(flags[0].spans.length, 3);
  assert.deepEqual(flags[0].spans[0], { start: 0, end: 29, quote: "lend us your bank account now", origin: "both" });
});

test("flags sorted by weight; derived flags only when no quoted flag exists", () => {
  const hits: Hit[] = [
    { ruleId: "URGENCY", start: 0, end: 3, quote: "now", origin: "regex" },
    { ruleId: "ADVANCE_FEE", start: 5, end: 8, quote: "fee", origin: "ai" },
  ];
  const flags = mergeHits(hits, [], [
    { ruleId: "VAGUE_EMPLOYER", derived: "employer" },
    { ruleId: "URGENCY", derived: "pay" },
  ]);
  assert.deepEqual(flags.map((f) => f.ruleId), ["ADVANCE_FEE", "VAGUE_EMPLOYER", "URGENCY"]);
  assert.equal(flags[1].derived, "employer");
});

const facts = (over: object = {}) => ({
  is_offer: true,
  skills_required: "none",
  pay: { amount: 800, currency: "HKD", unit: "day", hours_per_unit: 0.5 },
  employer: { kind: "company", name: "ABC Ltd", has_registration_or_address: true },
  ...over,
});

test("numeric TOO_GOOD_PAY: over 3x SMW for unskilled work", () => {
  assert.deepEqual(derivedFlags(facts()), [{ ruleId: "TOO_GOOD_PAY", derived: "pay" }]);
  assert.deepEqual(derivedFlags(facts({ skills_required: "specialised" })), []);
  assert.deepEqual(derivedFlags(facts({ pay: { amount: 60, currency: "HKD", unit: "hour", hours_per_unit: null } })), []);
  assert.deepEqual(derivedFlags(facts({ pay: { amount: 800, currency: "USD", unit: "day", hours_per_unit: 1 } })), []);
});

test("VAGUE_EMPLOYER from facts; nothing when not an offer", () => {
  const f = facts({ employer: { kind: "company", name: null, has_registration_or_address: false }, skills_required: "some" });
  assert.deepEqual(derivedFlags({ ...f, employer: { ...f.employer, kind: "individual" } }), [], "individuals hiring for themselves are not vague employers");
  assert.deepEqual(derivedFlags(f), [{ ruleId: "VAGUE_EMPLOYER", derived: "employer" }]);
  assert.deepEqual(derivedFlags({ ...f, is_offer: false }), []);
});
