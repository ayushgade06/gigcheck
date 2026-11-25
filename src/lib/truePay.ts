import { SMW_HKD } from "./constants.ts";

export type PayUnit = "hour" | "session" | "day" | "week" | "month" | "task";

export type TruePayInputs = {
  amount: number | null;
  unit: PayUnit;
  /** Hours worked per session/day/task. */
  hoursPerUnit: number | null;
  /** Sessions/days/tasks per week (session, day, task units). */
  unitsPerWeek: number | null;
  /** Paid hours per week (hour, week, month units). */
  paidHoursPerWeek: number | null;
  unpaidHoursPerWeek: number | null;
  commuteMinRoundTrip: number | null;
  tripsPerWeek: number | null;
  transportPerTrip: number | null;
  otherCostsWeekly: number | null;
  feePct: number | null;
};

export type TruePayResult =
  | { status: "needs_hours" | "invalid" }
  | {
      status: "ok";
      grossWeekly: number;
      costsWeekly: number;
      netWeekly: number;
      netMonthly: number;
      paidHours: number;
      totalHours: number;
      unpaidHours: number;
      commuteHours: number;
      advertisedHourly: number;
      netHourly: number;
      dropPct: number;
      belowBenchmark: boolean;
      benchmark: number;
    };

const num = (v: number | null | undefined) => (v != null && Number.isFinite(v) && v > 0 ? v : 0);
const PER_UNIT: PayUnit[] = ["session", "day", "task"];

export function computeTruePay(i: TruePayInputs): TruePayResult {
  const amount = num(i.amount);
  if (!amount) return { status: "invalid" };

  let paidHours: number;
  let grossWeekly: number;
  if (PER_UNIT.includes(i.unit)) {
    const hpu = num(i.hoursPerUnit);
    if (!hpu) return { status: "needs_hours" };
    const units = num(i.unitsPerWeek);
    if (!units) return { status: "invalid" };
    paidHours = hpu * units;
    grossWeekly = amount * units;
  } else {
    paidHours = num(i.paidHoursPerWeek);
    if (!paidHours) return { status: "needs_hours" };
    grossWeekly = i.unit === "hour" ? amount * paidHours : i.unit === "week" ? amount : (amount * 12) / 52;
  }

  const trips = num(i.tripsPerWeek);
  const fee = (grossWeekly * Math.min(num(i.feePct), 100)) / 100;
  const costsWeekly = fee + num(i.transportPerTrip) * trips + num(i.otherCostsWeekly);
  const netWeekly = grossWeekly - costsWeekly;
  const unpaidHours = num(i.unpaidHoursPerWeek);
  const commuteHours = (num(i.commuteMinRoundTrip) * trips) / 60;
  const totalHours = paidHours + unpaidHours + commuteHours;
  if (!(totalHours > 0) || !Number.isFinite(netWeekly)) return { status: "invalid" };

  const advertisedHourly = grossWeekly / paidHours;
  const netHourly = netWeekly / totalHours;
  return {
    status: "ok",
    grossWeekly,
    costsWeekly,
    netWeekly,
    netMonthly: (netWeekly * 52) / 12,
    paidHours,
    totalHours,
    unpaidHours,
    commuteHours,
    advertisedHourly,
    netHourly,
    dropPct: advertisedHourly > 0 ? Math.max(0, (advertisedHourly - netHourly) / advertisedHourly) : 0,
    belowBenchmark: netHourly < SMW_HKD,
    benchmark: SMW_HKD,
  };
}

/** Weeks needed to reach a savings goal at the given weekly net. Null if it never gets there. */
export function weeksToGoal(goal: number, netWeekly: number): number | null {
  if (!(goal > 0) || !(netWeekly > 0)) return null;
  return Math.ceil(goal / netWeekly);
}
