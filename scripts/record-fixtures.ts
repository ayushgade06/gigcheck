// Calls the real Claude API on each demo sample and saves the responses as recorded test fixtures.
// Usage: node --env-file=.env.local scripts/record-fixtures.ts
import { writeFileSync } from "node:fs";
import { extractWithClaude, PROMPT_VERSION } from "../src/lib/extract.ts";
import { SAMPLES } from "../src/lib/samples.ts";

for (const s of SAMPLES) {
  const t0 = performance.now();
  const r = await extractWithClaude(s.text);
  const ms = Math.round(performance.now() - t0);
  const fixture = { recorded: new Date().toISOString(), promptVersion: PROMPT_VERSION, latencyMs: ms, sampleId: s.id, text: s.text, ...r };
  writeFileSync(`tests/fixtures/${s.id}.json`, JSON.stringify(fixture, null, 2) + "\n");
  console.log(s.id, ms + "ms", r.model, r.inputTokens, r.outputTokens);
  console.log(JSON.stringify(r.extraction));
}
