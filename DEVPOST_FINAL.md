# Devpost submission — copy-ready (SMBP FinHack 2026)

Every number below comes from the app, `eval/results.md` or the README's cited sources (same facts as the video).
Write-up approach: TL;DR first for skimmers, sections mirror the judging criteria (User need 25 · Prototype 30 · Feasibility & costs 25 · Originality & learning 20), and the order echoes the demo video.

---

## Project name
GigCheck 兼職驗身

## Elevator pitch (≤ 200 chars)
Paste any job or side-gig message. GigCheck underlines Hong Kong scam red flags in your own text and works out what the gig really pays. 答應之前，驗一驗。

## Track
Finance Track｜理財賽道

## Built with (tags)
next.js, react, typescript, tailwindcss, claude, anthropic-api, zod, playwright, vercel, node.js

## Links
- **Demo / prototype:** https://gigcheck-delta.vercel.app
- **GitHub:** _publish first, then paste the URL_ (e.g. https://github.com/ayushgade06/gigcheck)
- **Video:** _YouTube (Unlisted) URL of `video/GigCheck-demo.mp4`_ — 4:38, captions burned in; or upload `GigCheck-demo-clean.mp4` + `GigCheck-demo.srt`

---

## Problem Introduction｜問題介紹

Two messages arrive on the same day. One offers "easy money, HK$800 a day, no interview". The other is a maths tutoring job at HK$150 a lesson. One is a crime; the other is a bad deal. A student has minutes to tell which.

University students in Hong Kong are among the most targeted groups for fraud. Police recorded **1,711 scam cases involving university students by September 2025, with HK$180 million lost**, and in a PolyU-led survey **82% of 3,189 students** had encountered scams. More and more of these arrive as a *job*: "remote" internships, "boost sales" task jobs that need prepayments, and "easy money" offers that recruit students as **money mules** (up to 14 years' jail and a HK$5M fine).

They arrive through the same WhatsApp, IG, LinkedIn and Xiaohongshu channels as real offers. Even real gigs mislead: "HK$150 a lesson" can pay **below the HK$43.1/hr minimum-wage benchmark** once unpaid prep and travel are counted.

Scameter+ checks phone numbers, accounts and links. Nothing reads **the offer itself** and does **the economics** at the moment of decision. Students need two answers, fast: *is it real, and is it worth it?*

## Solution Introduction｜解決方案介紹

GigCheck is a one-page, bilingual (English / 繁中) web app. Paste any job, internship or side-gig message — English, Chinese or mixed — and in about 3 seconds you get:

1. **A verdict that never says "safe":** High risk / Be careful / "No major red flags found".
2. **Evidence inside your own message:** every red flag is underlined where it appears. Tap it to jump to a card explaining it in plain language, with the Police, Labour Department or Anti-Deception Coordination Centre source.
3. **True Pay:** advertised vs real hourly pay once unpaid prep, commute time, fares and fees are counted, against the HK$43.1 minimum-wage benchmark. Every field is editable and recalculates instantly. **Plan fit** turns pay into time: weeks to reach a savings goal.
4. **The next safe step:** Scameter+, the 18222 Anti-Scam Helpline, Companies Registry, a written contract.

**Two real results (synthetic sample messages, live app):**
- "Easy money" DM → **High risk, 8 red flags, 2 critical.** "Just lend us your bank account" is underlined; its card explains money mules (14 years / HK$5M), sourced from the Labour Department.
- Tutoring offer (中文) → **No major red flags** — but True Pay shows **HK$100.0/hr advertised → HK$37.8/hr real (62% less)**, below HK$43.1. Even with zero fares it's HK$45.0/hr; 17 weeks to save HK$5,000.

No accounts, nothing stored: the message is checked and discarded.

## Technical Introduction｜技術介紹

Next.js 16 + TypeScript on Vercel, one API route, no database. Design principle: **"AI reads, rules decide."**

- **Claude Opus 5.5** makes one structured-output call that extracts facts (pay, hours, costs, employer) and red-flag signals, **each with a verbatim quote**. It never sets the score.
- **Quote grounding:** every quote must be found in the original message (after Unicode NFKC normalisation with an offset map back to the original characters). A quote that isn't really there is discarded and counted. 0 ungrounded quotes across 46 AI calls.
- **A fixed rulebook of 12 cited Hong Kong red flags** (English + Chinese regex) runs on the raw text and sets a deterministic score: any critical rule ⇒ High risk. Prompt injection can't lower it.
- **Always answers:** missing key, rate limit, 12 s timeout, refusal or invalid JSON → rules-only result with a visible notice.
- **True Pay** runs in the browser on editable fields.

**Measured (synthetic data, `eval/results.md`):**

| Test set | Rules only | AI + rules |
|---|---|---|
| Blind set (10, written after the final version, never tuned on) | 0 / 6 scams caught | **6 / 6**, 1 false alarm in 4 legit |
| Held-out paraphrases (12) | 1 / 8 | 8 / 8, 0 false alarms |

46 synthetic test messages in total. p50 latency 3.0 s. **47 unit/integration tests + 7 Playwright e2e tests** (including forced AI failure → rules-only).

**Feasibility and costs:** measured **HK$0.056 per check** (prompt caching cuts uncached input from ~3,200 to ~80 tokens) ≈ HK$564 per 10,000 checks; hosting **HK$0**. Claude Haiku 5.5 measured at HK$0.002/check with the same blind-set recall. Cost guards: 2,000 max tokens, 20 AI checks per IP per 10 min, monthly spend cap. **Distribution plan:** free for students, linked from university careers and student-affairs offices, which already run anti-scam pages.

**What we learned:** (1) Rules alone don't survive paraphrase — 100% on messages written with them, 0/6 on the blind set. (2) v1's biggest problem was false alarms, not misses: it flagged "employer can't be identified" on 8 of 12 legit messages; v2 only flags an unnamed *company* (held-out accuracy 83% → 100%). (3) We wrote a blind set after freezing v2 and ran it once, so the numbers stay honest.

## AI Tools and Usage｜AI 工具及用途

1. **Claude Code (Anthropic)** — used during the event for planning, code, tests, documentation, debugging, and producing the demo video (Remotion).
2. **Claude Opus 5.5 via the Anthropic API** — runs inside the product for structured extraction only (facts + exact quotes). It never decides the risk score; a deterministic, cited rulebook does, and every AI quote is verified against the original message.
3. **Demo video voice:** Microsoft "Ava" neural text-to-speech (edge-tts). Music and sound effects were synthesized in code; no third-party audio.

All demo and test messages are synthetic. Open-source libraries: Next.js, React, Tailwind CSS, zod, @anthropic-ai/sdk (MIT); Playwright (Apache-2.0); Inter, IBM Plex Mono (OFL).

## Built during the event vs pre-existing
Everything was written during the event (19–28 Nov 2026). A private pre-build plan was written first.

---

## "About the project" (Devpost story field, Markdown)

**TL;DR**
- Paste a job/side-gig message → Hong Kong scam red flags **underlined in your own text**, each with an official source.
- **True Pay:** HK$100/hr advertised → **HK$37.8/hr** real for a tutoring offer, below the HK$43.1 minimum wage.
- **AI reads, rules decide:** Claude extracts quoted facts; a fixed rulebook of 12 cited HK red flags sets the score. Blind test: rules alone 0/6 scams, AI + rules 6/6.
- **HK$0.056 per check**, HK$0 hosting, no accounts, nothing stored. Bilingual EN / 繁中.

## Inspiration
_(Problem Introduction above)_

## What it does
_(Solution Introduction above)_

## How we built it
_(Technical Introduction above, minus the learning paragraph)_

## Challenges we ran into
- v1 raised false alarms on legit tutoring and family jobs ("employer can't be identified"); fixed by teaching the extractor the difference between a company and an individual.
- Scam text can trip AI safety filters; we use server-side refusal fallbacks and a rules-only path so students always get an answer.
- Matching AI quotes against Chinese/full-width text needed Unicode normalisation with an offset map so the exact characters are highlighted.

## Accomplishments that we're proud of
Evidence highlighted in the user's own message; a verdict that never says "safe"; a blind test set we never tuned on; under 6 HK cents per check.

## What we learned
_(learning paragraph above)_

## What's next for GigCheck 兼職驗身
Pilot with one university careers office; screenshot input; more rules from new ADCC alerts.
