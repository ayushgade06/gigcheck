import { z } from "zod";
import { TEXT_MAX, TEXT_MIN } from "./constants.ts";
import { RULE_IDS, type RuleId } from "./rules.ts";
import type { Band, Flag } from "./score.ts";

export const CheckRequest = z.object({
  text: z.string().trim().min(TEXT_MIN, "TEXT_TOO_SHORT").max(TEXT_MAX, "TEXT_TOO_LONG"),
  lang: z.enum(["en", "zh"]).default("en"),
});

const num = z.number().nullable();
export const PAY_UNITS = ["hour", "session", "day", "week", "month", "task", "unknown"] as const;

export const Extraction = z.object({
  is_offer: z.boolean(),
  employer: z.object({
    kind: z.enum(["company", "individual", "unknown"]),
    name: z.string().nullable(),
    has_registration_or_address: z.boolean(),
    contact_channels: z.array(z.string()),
  }),
  pay: z.object({
    amount: num,
    currency: z.string().nullable(),
    unit: z.enum(PAY_UNITS),
    hours_per_unit: num,
    units_per_week: num,
  }),
  hours: z.object({
    paid_hours_per_week: num,
    unpaid_hours_per_week: num,
    trips_per_week: num,
    commute_minutes_round_trip: num,
  }),
  costs: z.object({
    upfront_fee_hkd: num,
    transport_hkd_per_trip: num,
    other_costs_hkd_per_week: num,
    platform_fee_percent: num,
  }),
  skills_required: z.enum(["none", "some", "specialised", "unknown"]),
  signals: z.array(z.object({ rule_id: z.enum(RULE_IDS as [RuleId, ...RuleId[]]), quote: z.string() })),
});
export type Extraction = z.infer<typeof Extraction>;
export type ExtractedFacts = Omit<Extraction, "signals">;

// JSON Schema sent to Claude structured outputs. Nullable fields use anyOf (documented as supported).
const nNum = { anyOf: [{ type: "number" }, { type: "null" }] };
const nStr = { anyOf: [{ type: "string" }, { type: "null" }] };
const obj = (properties: Record<string, unknown>) => ({
  type: "object",
  additionalProperties: false,
  required: Object.keys(properties),
  properties,
});

export const EXTRACTION_JSON_SCHEMA = obj({
  is_offer: { type: "boolean" },
  employer: obj({
    kind: { type: "string", enum: ["company", "individual", "unknown"] },
    name: nStr,
    has_registration_or_address: { type: "boolean" },
    contact_channels: { type: "array", items: { type: "string" } },
  }),
  pay: obj({
    amount: nNum,
    currency: nStr,
    unit: { type: "string", enum: [...PAY_UNITS] },
    hours_per_unit: nNum,
    units_per_week: nNum,
  }),
  hours: obj({
    paid_hours_per_week: nNum,
    unpaid_hours_per_week: nNum,
    trips_per_week: nNum,
    commute_minutes_round_trip: nNum,
  }),
  costs: obj({
    upfront_fee_hkd: nNum,
    transport_hkd_per_trip: nNum,
    other_costs_hkd_per_week: nNum,
    platform_fee_percent: nNum,
  }),
  skills_required: { type: "string", enum: ["none", "some", "specialised", "unknown"] },
  signals: {
    type: "array",
    items: obj({ rule_id: { type: "string", enum: RULE_IDS }, quote: { type: "string" } }),
  },
});

export type DegradedReason = "NO_API_KEY" | "LLM_UNAVAILABLE" | "LLM_REFUSED" | "LLM_TRUNCATED" | "LLM_INVALID";
export type EconomicWarning = "PIECE_RATE_UNKNOWN_HOURS" | "NON_HKD_CURRENCY";

export type CheckResponse = {
  mode: "ai" | "rules_only";
  degraded: null | { reason: DegradedReason };
  risk: { score: number; band: Band; flags: Flag[] };
  extracted: ExtractedFacts | null;
  economicWarnings: EconomicWarning[];
  meta: {
    model: string | null;
    promptVersion: string | null;
    latencyMs: number;
    inputTokens: number | null;
    outputTokens: number | null;
    groundingDropped: number;
  };
};
