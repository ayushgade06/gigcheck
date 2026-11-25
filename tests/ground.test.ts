import { test } from "node:test";
import assert from "node:assert/strict";
import { findQuoteSpan, normalize } from "../src/lib/ground.ts";

const at = (text: string, q: string) => {
  const s = findQuoteSpan(text, q);
  return s && text.slice(s.start, s.end);
};

test("normalize: NFKC, lower-case, whitespace, quotes", () => {
  assert.equal(normalize("  ＨＫ＄８００  per\n\nDAY "), "hk$800 per day");
  assert.equal(normalize("「快錢」“easy”"), '"快錢""easy"');
});

test("finds Chinese quotes", () => {
  assert.equal(at("高薪兼職：借出你嘅銀行戶口收款。", "借出你嘅銀行戶口"), "借出你嘅銀行戶口");
});

test("tolerates full-width vs half-width", () => {
  assert.equal(at("Pay ＨＫ＄３００ deposit", "HK$300 deposit"), "ＨＫ＄３００ deposit");
});

test("tolerates extra whitespace and case", () => {
  assert.equal(at("Just  lend us\nyour bank   account.", "just lend us your bank account"), "Just  lend us\nyour bank   account");
});

test("strips surrounding punctuation the model may add", () => {
  assert.equal(at("Limited slots today!", '"Limited slots today!"'), "Limited slots today");
});

test("missing quote returns null (ungrounded claim is dropped)", () => {
  assert.equal(findQuoteSpan("Part-time café job, HK$60/hour.", "send us your bank password"), null);
});

test("ellipsis-elided quote falls back to its longest fragment", () => {
  assert.equal(at("Send a photo of your HKID + bank card and start today.", "Send a photo of your HKID… start today"), "Send a photo of your HKID");
});
