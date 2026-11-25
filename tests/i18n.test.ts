import { test } from "node:test";
import assert from "node:assert/strict";
import { DICT, NEXT_STEPS } from "../src/lib/i18n.ts";

test("every UI string exists and is non-empty in both languages", () => {
  const en = Object.keys(DICT.en).sort();
  assert.deepEqual(Object.keys(DICT.zh).sort(), en);
  for (const k of en) {
    assert.ok(DICT.en[k as keyof typeof DICT.en].trim(), `en.${k}`);
    assert.ok(DICT.zh[k as keyof typeof DICT.zh].trim(), `zh.${k}`);
  }
});

test("Chinese strings are actually translated (contain CJK) where the English has words", () => {
  const skip = new Set(["appName", "appNameZh", "github"]);
  for (const [k, v] of Object.entries(DICT.zh)) {
    if (skip.has(k)) continue;
    if (/[a-z]{3,}/i.test(DICT.en[k as keyof typeof DICT.en])) assert.match(v, /\p{Script=Han}/u, `zh.${k} looks untranslated`);
  }
});

test("next steps exist for every band in both languages", () => {
  for (const band of ["HIGH", "CAUTION", "LOW"] as const) {
    assert.ok(NEXT_STEPS[band].length >= 3);
    for (const s of NEXT_STEPS[band]) assert.ok(s.en && s.zh);
  }
});
