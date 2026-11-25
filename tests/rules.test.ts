import { test } from "node:test";
import assert from "node:assert/strict";
import { RULES, runRegexRules, type RuleId } from "../src/lib/rules.ts";

test("rulebook data: 12 unique rules, bilingual, >=2 EN and >=2 Chinese patterns, https sources", () => {
  assert.equal(RULES.length, 12);
  assert.equal(new Set(RULES.map((r) => r.id)).size, 12);
  for (const r of RULES) {
    assert.ok(r.title.en && r.title.zh && r.why.en && r.why.zh, `${r.id} bilingual text`);
    assert.ok(r.patterns.en.length >= 2, `${r.id} EN patterns`);
    assert.ok(r.patterns.zh.length >= 2, `${r.id} Chinese patterns`);
    assert.match(r.source.url, /^https:\/\//, `${r.id} source`);
    assert.equal(r.critical, ["ADVANCE_FEE", "ACCOUNT_LENDING", "TASK_COMMISSION", "BORROW_MONEY"].includes(r.id));
  }
});

// One positive pair (EN + Chinese) and one negative example per rule.
const CASES: Record<RuleId, { pos: string[]; neg: string }> = {
  ADVANCE_FEE: { pos: ["Please pay a registration fee of $300", "入職前要交$500按金"], neg: "Salary is paid monthly by bank transfer." },
  ACCOUNT_LENDING: { pos: ["Just lend us your bank account for a week", "借你個銀行戶口用一個月"], neg: "Wages go into your own bank account." },
  TASK_COMMISSION: { pos: ["Help shops boost sales from home", "網上刷單賺錢"], neg: "Sales assistant at a bookshop, HK$55/hour." },
  BORROW_MONEY: { pos: ["You need to apply for a loan first", "要以你嘅名義借錢"], neg: "Student advice is available at the SAO." },
  IMPERSONATION: { pos: ["You are suspected of fraud", "我係內地公安，你涉嫌案件"], neg: "Apply to the Auxiliary Police recruitment exercise." },
  CRYPTO_GIFTCARD: { pos: ["We pay you in USDT daily", "用比特幣出糧"], neg: "Paid by cheque or bank transfer." },
  PERSONAL_DATA: { pos: ["Send a photo of your HKID", "請提供身份證副本"], neg: "Please bring your HKID and address proof to onboarding after signing." },
  TOO_GOOD_PAY: { pos: ["Easy money for students!", "日賺$2000"], neg: "HK$60 per hour, weekend shifts." },
  VAGUE_EMPLOYER: { pos: ["We cannot disclose the company name yet", "暫時唔方便透露公司名"], neg: "ABC Trading Ltd, Kwun Tong office." },
  RUSHED_HIRING: { pos: ["No interview, start today", "免面試，即日上班"], neg: "Two interview rounds, start next month." },
  URGENCY: { pos: ["Limited slots, reply now", "名額有限，盡快報名"], neg: "Applications close on 30 November." },
  OFF_PLATFORM: { pos: ["Add me on Telegram for details", "加我微信傾"], neg: "Apply through our careers page." },
};

for (const [id, c] of Object.entries(CASES)) {
  test(`rule ${id}: fires on positives, silent on negative`, () => {
    for (const p of c.pos) assert.ok(runRegexRules(p).some((h) => h.ruleId === id), `${id} should match: ${p}`);
    assert.ok(!runRegexRules(c.neg).some((h) => h.ruleId === id), `${id} should not match: ${c.neg}`);
  });
}

test("regex hits map back to original offsets, including full-width text", () => {
  const text = "Hi  請  ＡＤＤ　ＭＥ on Telegram 啊";
  const hit = runRegexRules(text).find((h) => h.ruleId === "OFF_PLATFORM");
  assert.ok(hit);
  assert.equal(text.slice(hit.start, hit.end), hit.quote);
  assert.match(hit.quote, /^ＡＤＤ/);
});

test("regexes stay fast on long adversarial input (no catastrophic backtracking)", () => {
  const text = "pay ".repeat(1000) + "a".repeat(2000);
  const t0 = performance.now();
  runRegexRules(text);
  assert.ok(performance.now() - t0 < 300);
});
