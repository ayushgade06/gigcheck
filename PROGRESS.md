# PROGRESS

Running log for GigCheck 兼職驗身. Plan: `HACKATHON_PROJECT_PLAN.md`.

## Milestones

| # | Milestone | Status | Notes |
|---|---|---|---|
| M1 | Foundation + deploy | Done | Live: https://gigcheck-delta.vercel.app (Vercel, Node runtime, key in production env). GitHub repo not yet published. |
| M2 | Domain data | Done | 12 cited rules (≥2 EN + ≥2 中文 patterns each), 4 synthetic samples, 24 core eval cases (+12 held-out, +10 blind). |
| M3 | Core engines | Done | Grounding with offset map, regex engine, scoring, True Pay. Rules-only baseline: 100% on core (optimistic, written together), 13% HIGH recall on held-out paraphrases. |
| M4 | Design system + shell | Done | Paper/ink "health-check report" tokens, Inter + Noto Sans TC + IBM Plex Mono, EN/繁中 toggle persisted in localStorage. |
| M5 | Input experience | Done | Auto-sizing textarea (CSS `field-sizing`), counter, Ctrl/Cmd+Enter, 4 samples, inline bilingual validation, 3-step loading. |
| M6 | Rules-only backend + results UI | Done | `/api/check`, verdict stamp, highlighted message, flag cards, next steps, degraded notice. |
| M7 | Claude extraction + grounding | Done | Real Opus 5.5 structured output, prompt caching, server-side refusal fallbacks, typed errors, 12 s timeout. Recorded fixtures in `tests/fixtures/`. |
| M8 | True Pay + Plan Fit UI | Done | Tutoring sample: HK$100.0/hr advertised → **HK$37.8/hr** real (unit-tested worked example). |
| M9 | Eval + learning loop | Done | v1 → v2 documented in `eval/results.md` and README. Blind set run once after v2. Haiku 5.5 comparison recorded. |
| M10 | Reliability, e2e | Done | 7 Playwright tests over two prod servers (AI + forced fallback). Error boundary (`catchError`), 404, favicon, metadata. Production URL checks pending deploy. |
| M11 | UI/UX polish | Done | Mobile (Pixel 7) and desktop reviewed in both languages; screenshots in `docs/screenshots/`. |
| M12 | Submission readiness | Docs done | README, `SUBMISSION.md` (Devpost texts, video script, pitch outline, Q&A). Video recording and Devpost submission are manual. |

## Decisions

- **Schema nullables use `anyOf`** rather than `type: [.., "null"]`: `anyOf` is documented as supported by Claude structured outputs.
- **Schema additions vs plan §17.2:** `pay.units_per_week`, `costs.transport_hkd_per_trip` (True Pay needs them), and in v2 `employer.kind`.
- **Beta endpoint** (`client.beta.messages.create`) because server-side refusal fallbacks are a beta feature; JSON is parsed and validated with zod ourselves.
- **Prompt caching** on the fixed system prompt (Opus 5.5 minimum cacheable prefix is 512 tokens). Uncached input fell from ~3,200 to ~80 tokens per check.
- **`assess()` shared** by the route and the eval so the eval measures exactly the production path.
- **Extra eval sets.** The plan's 24 cases were written alongside the rules, which makes rules-only look perfect. Added a held-out paraphrase set (frozen before tuning) and, after v2 used it, a blind set run once.
- **High-risk results show Next steps before True Pay**, and collapse True Pay behind "calculate anyway": a scam's advertised pay is not meaningful.
- **Per-IP cap of 20 AI checks / 10 min** (in-memory, per instance); over the cap the check runs rules-only. Not in the plan; added because the endpoint is public and pays per call.
- **No UI component library**, per plan §19.0 rule 9 (dependency allow-list). 14 inline SVG icons instead of an icon package.
- **Node test runner on `.ts`** via native type stripping (Node 26), `"type": "module"`, `allowImportingTsExtensions`.
- **System CJK font instead of Noto Sans TC web font** (plan §15.1 said Noto via `next/font`). The Noto `@font-face` table was a 113 KB render-blocking stylesheet; dropping it moved mobile Lighthouse FCP from 4.1 s to 0.8 s and LCP from 5.8 s to 3.1 s. HK devices ship PingFang HK / Microsoft JhengHei / Noto Sans CJK TC.
- **Default model stays `claude-opus-5-5`** (Q1). Haiku 5.5 measured at ~HK$0.002/check with the same blind-set recall and one more false alarm; switching is the owner's call.

## Verified prices and facts

- Anthropic pricing (from the `claude-api` skill table, cached 2026-11-03): Opus 5.5 US$4 / US$20 per MTok, cache read US$0.20; Haiku 5.5 US$0.10 / US$0.50. Re-check on https://www.anthropic.com/pricing before the pitch.
- SMW HK$43.1/hr from 2026-05-01: Labour Department Concise Guide 2026.

## Lighthouse (local production build, this laptop)

| Preset | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Mobile (simulated 4x CPU) | 62 | 100 | 100 | 100 | 0.8 s | 3.3 s | 4.6 s | 0 |
| Desktop | 80 | 100 | – | – | 0.3 s | 0.7 s | 0.46 s | 0 |

The host's Lighthouse benchmark index was ~400 (typical machines score 1,000+), which inflates simulated TBT. An unthrottled trace has no main-thread task over 30 ms; with 4x throttling the largest task is ~0.5 s of layout spent on first-time CJK font fallback in headless Chromium. **Re-measure on the deployed URL with PageSpeed Insights.** Mobile performance is below the plan's ≥85 target until that is confirmed.

## Known issues

- Blind-set false alarm: legit "急聘" exhibition-helper post → CAUTION. Left unfixed on purpose (blind set).
- Rate limiting is best-effort per serverless instance.
- `HACKATHON_PROJECT_PLAN.md` includes personal details (university, age) and judge research. Decide whether to keep it in a public repo.

## Blockers needing the owner

1. **Publish to GitHub** (public repo) — `gh repo create gigcheck --public --source . --push`.
2. ~~Deploy to Vercel~~ Done 25 Nov: https://gigcheck-delta.vercel.app, all 4 samples verified live in AI mode.
3. **Anthropic Console spend limit** — manual.
4. **Rotate the API key after the event** — it was pasted into a chat session.
5. Demo video, Devpost form, Application Form, WhatsApp group.

## Time log

- Wed 25 Nov: M1–M11 implemented, tested and evaluated in one session.

## Lighthouse on production (https://gigcheck-delta.vercel.app, mobile, run from this laptop)

Performance 70 · Accessibility 100 · Best practices 100 · SEO 100 · FCP 1.0 s · LCP 2.5 s · TBT 1.66 s · CLS 0 (benchmark index 712). Performance is still below the plan's 85 target; TBT is the remaining cost.
