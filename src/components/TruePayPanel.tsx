"use client";
import { useState } from "react";
import { SMW_HKD, STUDY_HOURS_GUIDELINE } from "@/lib/constants.ts";
import { fmt, type TKey } from "@/lib/i18n.ts";
import type { EconomicWarning, ExtractedFacts } from "@/lib/schema.ts";
import { computeTruePay, weeksToGoal, type PayUnit, type TruePayInputs } from "@/lib/truePay.ts";
import { Icon } from "./Icon";

type T = (k: TKey) => string;
type Field = Exclude<keyof TruePayInputs, "unit">;
type Form = Record<Field, string> & { unit: PayUnit };

const UNITS: PayUnit[] = ["hour", "session", "day", "week", "month", "task"];
const PER_UNIT: PayUnit[] = ["session", "day", "task"];

const s = (v: number | null | undefined) => (v == null || !Number.isFinite(v) ? "" : String(v));
const n = (v: string) => (v.trim() === "" ? null : Number(v));
const money = (v: number) => `HK$${v.toLocaleString("en-HK", { maximumFractionDigits: v >= 1000 ? 0 : 1, minimumFractionDigits: 0 })}`;
const hk1 = (v: number) => `HK$${v.toFixed(1)}`;

function initial(x: ExtractedFacts | null): Form {
  const hkd = !x?.pay.currency || /hk/i.test(x.pay.currency);
  const unit: PayUnit = x && x.pay.unit !== "unknown" ? x.pay.unit : "hour";
  const units = x?.pay.units_per_week ?? (PER_UNIT.includes(unit) ? x?.hours.trips_per_week : null);
  const trips = x?.hours.trips_per_week ?? (PER_UNIT.includes(unit) ? x?.pay.units_per_week : null);
  return {
    amount: hkd ? s(x?.pay.amount) : "",
    unit,
    hoursPerUnit: s(x?.pay.hours_per_unit),
    unitsPerWeek: s(units),
    paidHoursPerWeek: s(x?.hours.paid_hours_per_week),
    unpaidHoursPerWeek: s(x?.hours.unpaid_hours_per_week),
    commuteMinRoundTrip: s(x?.hours.commute_minutes_round_trip),
    tripsPerWeek: s(trips),
    transportPerTrip: s(x?.costs.transport_hkd_per_trip),
    otherCostsWeekly: s(x?.costs.other_costs_hkd_per_week),
    feePct: s(x?.costs.platform_fee_percent),
  };
}

export function TruePayPanel({ extracted, warnings, t }: { extracted: ExtractedFacts | null; warnings: EconomicWarning[]; t: T }) {
  const [f, setF] = useState<Form>(() => initial(extracted));
  const prefilled = extracted != null && f.amount !== "";
  const r = computeTruePay({
    unit: f.unit,
    amount: n(f.amount),
    hoursPerUnit: n(f.hoursPerUnit),
    unitsPerWeek: n(f.unitsPerWeek),
    paidHoursPerWeek: n(f.paidHoursPerWeek),
    unpaidHoursPerWeek: n(f.unpaidHoursPerWeek),
    commuteMinRoundTrip: n(f.commuteMinRoundTrip),
    tripsPerWeek: n(f.tripsPerWeek),
    transportPerTrip: n(f.transportPerTrip),
    otherCostsWeekly: n(f.otherCostsWeekly),
    feePct: n(f.feePct),
  });
  const set = (k: keyof Form) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const unitName = t(("u" + f.unit) as TKey);

  return (
    <section aria-labelledby="tp-title" className="overflow-hidden rounded-[var(--radius-sheet)] border border-line bg-sheet shadow-[var(--shadow-sheet)]">
      <div className="p-5 sm:p-6">
        <h3 id="tp-title" className="flex items-center gap-2 text-lg font-semibold">
          {t("truePayTitle")}
          <span className="font-medium text-ink-3">· 真實時薪</span>
        </h3>
        <p className="mt-1 text-sm text-ink-2">{t("truePaySub")}</p>
        {warnings.includes("NON_HKD_CURRENCY") && (
          <p className="mt-3 flex items-center gap-2 rounded-lg bg-caution-bg/60 px-3 py-2 text-sm text-caution">
            <Icon name="info" size={16} />
            {t("nonHkd")}
          </p>
        )}

        <div aria-live="polite" className="mt-5">
          {r.status === "ok" ? (
            <Outcome r={r} t={t} />
          ) : (
            <p className="rounded-xl border border-dashed border-line bg-paper/60 px-4 py-5 text-sm text-ink-2">
              {r.status === "needs_hours" ? t("needsHours") : f.amount ? t("invalid") : t("truePayEmpty")}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-line-2 bg-paper/50 p-5 sm:p-6">
        <p className="mb-4 flex items-center gap-2 text-[13px] text-ink-3">
          <Icon name={prefilled ? "sparkle" : "info"} size={14} />
          {prefilled ? t("truePayPrefilled") : t("truePayEmpty")}
        </p>
        <div className="grid gap-5 md:grid-cols-3">
          <fieldset className="space-y-3">
            <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">{t("fOffer")}</legend>
            <div className="flex gap-2">
              <NumField id="amount" label={t("fAmount")} value={f.amount} onChange={set("amount")} />
              <label className="block w-[46%] shrink-0 text-[13px] font-medium text-ink-2">
                {t("fUnit")}
                <select
                  value={f.unit}
                  onChange={(e) => set("unit")(e.target.value)}
                  className="mt-1 block h-11 w-full rounded-lg border border-line bg-sheet px-2 text-[15px] text-ink"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {t(("u" + u) as TKey)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {PER_UNIT.includes(f.unit) ? (
              <>
                <NumField id="hpu" label={fmt(t("fHoursPerUnit"), { u: unitName })} value={f.hoursPerUnit} onChange={set("hoursPerUnit")} />
                <NumField id="upw" label={fmt(t("fUnitsPerWeek"), { u: unitName })} value={f.unitsPerWeek} onChange={set("unitsPerWeek")} />
              </>
            ) : (
              <NumField id="phw" label={t("fPaidHours")} value={f.paidHoursPerWeek} onChange={set("paidHoursPerWeek")} />
            )}
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">{t("fHidden")}</legend>
            <NumField id="unpaid" label={t("fUnpaid")} value={f.unpaidHoursPerWeek} onChange={set("unpaidHoursPerWeek")} />
            <NumField id="commute" label={t("fCommute")} value={f.commuteMinRoundTrip} onChange={set("commuteMinRoundTrip")} />
            <NumField id="trips" label={t("fTrips")} value={f.tripsPerWeek} onChange={set("tripsPerWeek")} />
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">{t("fCosts")}</legend>
            <NumField id="transport" label={t("fTransport")} value={f.transportPerTrip} onChange={set("transportPerTrip")} />
            <NumField id="other" label={t("fOther")} value={f.otherCostsWeekly} onChange={set("otherCostsWeekly")} />
            <NumField id="fee" label={t("fFee")} value={f.feePct} onChange={set("feePct")} />
          </fieldset>
        </div>
        <p className="mt-5 text-[12px] leading-relaxed text-ink-3">{t("smwNote")}</p>
      </div>

      <PlanFit netWeekly={r.status === "ok" ? r.netWeekly : null} totalHours={r.status === "ok" ? r.totalHours : null} t={t} />
    </section>
  );
}

function NumField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label htmlFor={`tp-${id}`} className="block min-w-0 flex-1 text-[13px] font-medium text-ink-2">
      {label}
      <input
        id={`tp-${id}`}
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="tabular mt-1 block h-11 w-full rounded-lg border border-line bg-sheet px-3 text-[15px] text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
    </label>
  );
}

function Outcome({ r, t }: { r: Extract<ReturnType<typeof computeTruePay>, { status: "ok" }>; t: T }) {
  const below = r.belowBenchmark;
  const max = Math.max(r.advertisedHourly, r.netHourly, SMW_HKD) * 1.12;
  const pct = (v: number) => `${Math.max(0, Math.min(100, (v / max) * 100))}%`;
  const dropped = r.dropPct > 0.005;
  const time = [
    { k: "paidTime", v: r.paidHours, c: "bg-ink" },
    { k: "unpaidTime", v: r.unpaidHours, c: "bg-caution" },
    { k: "commuteTime", v: r.commuteHours, c: "bg-accent" },
  ] as const;

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-xl border border-line bg-paper/60 p-4">
          <p className="text-[13px] font-medium text-ink-3">{t("advertised")}</p>
          <p className="tabular mt-1 text-[26px] font-semibold tracking-tight text-ink-2 sm:text-[32px]">
            {hk1(r.advertisedHourly)}
            <span className="text-base font-medium text-ink-3">{t("perHour")}</span>
          </p>
        </div>
        <div className={`rounded-xl border p-4 ${below ? "border-high/30 bg-high-bg/60" : "border-low/30 bg-low-bg/50"}`}>
          <p className={`text-[13px] font-semibold ${below ? "text-high" : "text-low"}`}>{t("real")}</p>
          <p data-testid="real-hourly" className={`tabular mt-1 text-[26px] font-bold tracking-tight sm:text-[32px] ${below ? "text-high" : "text-low"}`}>
            {hk1(r.netHourly)}
            <span className="text-base font-medium opacity-70">{t("perHour")}</span>
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm font-medium text-ink-2">{dropped ? fmt(t("drop"), { p: Math.round(r.dropPct * 100) }) : t("noDrop")}</p>

      {/* Bar comparison against the minimum-wage benchmark */}
      <div className="mt-4 space-y-2.5" aria-hidden="true">
        {[
          { label: t("advertised"), v: r.advertisedHourly, c: "bg-ink-3/40" },
          { label: t("real"), v: r.netHourly, c: below ? "bg-high" : "bg-low" },
        ].map((b) => (
          <div key={b.label} className="grid grid-cols-[72px_1fr] items-center gap-3 text-[12px] text-ink-3">
            <span>{b.label}</span>
            <div className="relative h-3 rounded-full bg-paper-2">
              <div className={`h-full rounded-full ${b.c} transition-[width] duration-500`} style={{ width: pct(b.v) }} />
              <span className="absolute -top-1 h-5 border-l-2 border-dashed border-ink/50" style={{ left: pct(SMW_HKD) }} />
            </div>
          </div>
        ))}
      </div>
      <p className={`mt-2 flex items-center gap-1.5 text-[13px] font-semibold ${below ? "text-high" : "text-low"}`}>
        <span className="inline-block h-3 border-l-2 border-dashed border-ink/50" />
        {below ? t("belowSmw") : t("aboveSmw")}
      </p>

      <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line-2 pt-4 text-sm">
        <Stat label={t("netWeekly")} value={money(r.netWeekly)} />
        <Stat label={t("netMonthly")} value={money(r.netMonthly)} />
        <Stat label={t("hoursWeekly")} value={`${r.totalHours.toFixed(1)} h`} />
      </dl>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-[12px] font-medium text-ink-3">{t("breakdownTime")}</p>
          <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-paper-2">
            {time.map((x) => (
              <div key={x.k} className={x.c} style={{ width: `${(x.v / r.totalHours) * 100}%` }} />
            ))}
          </div>
          <ul className="mt-2 space-y-1 text-[12px] text-ink-2">
            {time.map((x) => (
              <li key={x.k} className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className={`size-2 rounded-full ${x.c}`} />
                  {t(x.k)}
                </span>
                <span className="tabular font-mono">{x.v.toFixed(1)} h</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[12px] font-medium text-ink-3">{t("breakdownMoney")}</p>
          <ul className="mt-2 space-y-1 text-[12px] text-ink-2">
            <li className="flex justify-between">
              <span>{t("gross")}</span>
              <span className="tabular font-mono">{money(r.grossWeekly)}</span>
            </li>
            <li className="flex justify-between">
              <span>{t("costs")}</span>
              <span className="tabular font-mono text-high">−{money(r.costsWeekly)}</span>
            </li>
            <li className="flex justify-between border-t border-line-2 pt-1 font-semibold text-ink">
              <span>{t("netWeekly")}</span>
              <span className="tabular font-mono">{money(r.netWeekly)}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[12px] text-ink-3">{label}</dt>
      <dd className="tabular mt-0.5 font-semibold">{value}</dd>
    </div>
  );
}

const GOAL_KEY = "gc.planGoal";

function PlanFit({ netWeekly, totalHours, t }: { netWeekly: number | null; totalHours: number | null; t: T }) {
  const [goal, setGoal] = useState(() => {
    try {
      return (typeof window !== "undefined" && localStorage.getItem(GOAL_KEY)) || "5000";
    } catch {
      return "5000";
    }
  });
  const g = Number(goal);
  const weeks = netWeekly != null ? weeksToGoal(g, netWeekly) : null;
  return (
    <div className="border-t border-line-2 p-5 sm:p-6">
      <h4 className="font-semibold">{t("planTitle")}</h4>
      <p className="mt-0.5 text-sm text-ink-2">{t("planSub")}</p>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
        <label htmlFor="plan-goal" className="block text-[13px] font-medium text-ink-2 sm:w-56">
          {t("planGoal")}
          <input
            id="plan-goal"
            type="number"
            inputMode="decimal"
            min={0}
            value={goal}
            onChange={(e) => {
              setGoal(e.target.value);
              try {
                localStorage.setItem(GOAL_KEY, e.target.value);
              } catch {
                /* ignore */
              }
            }}
            className="tabular mt-1 block h-11 w-full rounded-lg border border-line bg-sheet px-3 text-[15px] text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </label>
        <div aria-live="polite" className="text-sm">
          {netWeekly == null ? (
            <p className="text-ink-3">{t("planNeedPay")}</p>
          ) : weeks == null ? (
            <p className="font-medium text-high">{g > 0 ? t("planNever") : ""}</p>
          ) : (
            <p>
              <span className="tabular text-[22px] font-semibold">{fmt(t("planWeeks"), { w: weeks })}</span>{" "}
              <span className="text-ink-2">{fmt(t("planResult"), { h: totalHours!.toFixed(1) })}</span>
            </p>
          )}
        </div>
      </div>
      {totalHours != null && totalHours > STUDY_HOURS_GUIDELINE && (
        <p className="mt-3 flex items-start gap-2 text-[13px] text-caution">
          <Icon name="info" size={15} className="mt-0.5" />
          {fmt(t("planHeavy"), { g: STUDY_HOURS_GUIDELINE })}
        </p>
      )}
    </div>
  );
}
