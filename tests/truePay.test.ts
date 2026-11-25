import { test } from "node:test";
import assert from "node:assert/strict";
import { computeTruePay, weeksToGoal, type TruePayInputs } from "../src/lib/truePay.ts";

const base: TruePayInputs = {
  amount: null, unit: "hour", hoursPerUnit: null, unitsPerWeek: null, paidHoursPerWeek: null, unpaidHoursPerWeek: null,
  commuteMinRoundTrip: null, tripsPerWeek: null, transportPerTrip: null, otherCostsWeekly: null, feePct: null,
};
const ok = (i: Partial<TruePayInputs>) => {
  const r = computeTruePay({ ...base, ...i });
  assert.equal(r.status, "ok");
  return r as Extract<typeof r, { status: "ok" }>;
};

test("worked example (tutoring sample): HK$150 x 2 sessions => HK$37.8/hr vs advertised HK$100/hr", () => {
  const r = ok({ amount: 150, unit: "session", hoursPerUnit: 1.5, unitsPerWeek: 2, unpaidHoursPerWeek: 2, commuteMinRoundTrip: 50, tripsPerWeek: 2, transportPerTrip: 24 });
  assert.equal(r.grossWeekly, 300);
  assert.equal(r.netWeekly, 252);
  assert.equal(r.advertisedHourly, 100);
  assert.equal(r.netHourly.toFixed(1), "37.8");
  assert.equal(r.belowBenchmark, true);
  assert.equal(Math.round(r.dropPct * 100), 62);
});

test("hour unit", () => {
  const r = ok({ amount: 60, unit: "hour", paidHoursPerWeek: 12 });
  assert.equal(r.grossWeekly, 720);
  assert.equal(r.netHourly, 60);
  assert.equal(r.belowBenchmark, false);
});

test("day, week, month and task units", () => {
  assert.equal(ok({ amount: 600, unit: "day", hoursPerUnit: 6, unitsPerWeek: 1 }).netHourly, 100);
  assert.equal(ok({ amount: 1000, unit: "week", paidHoursPerWeek: 20 }).netHourly, 50);
  assert.equal(ok({ amount: 5200, unit: "month", paidHoursPerWeek: 20 }).grossWeekly, 1200);
  assert.equal(ok({ amount: 50, unit: "task", hoursPerUnit: 0.5, unitsPerWeek: 10 }).netHourly, 100);
});

test("platform fee and other costs come off the top", () => {
  const r = ok({ amount: 100, unit: "hour", paidHoursPerWeek: 10, feePct: 10, otherCostsWeekly: 100 });
  assert.equal(r.netWeekly, 800);
  assert.equal(r.netHourly, 80);
});

test("task or session with unknown hours => needs_hours", () => {
  assert.equal(computeTruePay({ ...base, amount: 30, unit: "task", unitsPerWeek: 5 }).status, "needs_hours");
  assert.equal(computeTruePay({ ...base, amount: 30, unit: "hour" }).status, "needs_hours");
});

test("zero / missing / non-finite inputs => invalid, never NaN or Infinity", () => {
  assert.equal(computeTruePay({ ...base }).status, "invalid");
  assert.equal(computeTruePay({ ...base, amount: 0, unit: "hour", paidHoursPerWeek: 10 }).status, "invalid");
  assert.equal(computeTruePay({ ...base, amount: 100, unit: "session", hoursPerUnit: 1, unitsPerWeek: 0 }).status, "invalid");
  const r = ok({ amount: 100, unit: "hour", paidHoursPerWeek: 1, transportPerTrip: Number.NaN, tripsPerWeek: Infinity });
  assert.ok(Number.isFinite(r.netHourly));
});

test("weeksToGoal", () => {
  assert.equal(weeksToGoal(5000, 252), 20);
  assert.equal(weeksToGoal(5000, -10), null);
  assert.equal(weeksToGoal(0, 100), null);
});
