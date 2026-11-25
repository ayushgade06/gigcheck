import { handleCheck } from "@/lib/check.ts";
import { ExtractionFailed, extractWithClaude, type Extractor } from "@/lib/extract.ts";

// Cost guard: at most 20 AI-assisted checks per IP per 10 minutes. Over the cap the check still
// runs, rules-only. ponytail: in-memory per serverless instance; move to Vercel Firewall rate
// limiting or a KV store if abuse ever shows up. The Anthropic Console spend limit is the hard cap.
const WINDOW_MS = 10 * 60_000;
const MAX_AI = 20;
const seen = new Map<string, { n: number; reset: number }>();

const limited: Extractor = async () => {
  throw new ExtractionFailed("LLM_UNAVAILABLE", "rate_limited");
};

function overLimit(ip: string): boolean {
  const now = Date.now();
  const e = seen.get(ip);
  if (!e || e.reset < now) {
    if (seen.size > 5000) seen.clear();
    seen.set(ip, { n: 1, reset: now + WINDOW_MS });
    return false;
  }
  return ++e.n > MAX_AI;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return handleCheck(req, overLimit(ip) ? limited : extractWithClaude);
}
