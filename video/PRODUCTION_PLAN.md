# GigCheck 兼職驗身 — production plan

**Entry:** SMBP FinHack 2026, Finance Track. **Watched on:** Devpost (limit 5:00). **Length:** 4:38.2 (target 4:00–4:40).
**Story:** one real decision the product makes, twice. Two synthetic messages arrive the same day; one is a crime (sample A, "Easy money" DM), the other a bad deal (sample C, tutoring, 中文). GigCheck tells them apart: HIGH RISK with evidence for the first, "No major red flags" but HK$37.8/hr real pay for the second.
**Voice:** Ava (`en-US-AvaMultilingualNeural`) on every line, English only, ≈149 wpm.
**Look:** the app's own tokens — paper `#F7F5F0`, ink `#14213D`, teal `#2A6F97`, high-risk red `#B42318` — and its fonts (Inter, IBM Plex Mono; CJK from the system font, as in the app). Paper for product and proof scenes, ink for the problem, feasibility and end card.

## Footage (all real, from https://gigcheck-delta.vercel.app, AI mode)

Captured by `scripts/capture.mjs` (Playwright Chromium, 1920×1080 viewport, CSS zoom 1.5 so the 1280 px layout renders natively at 1080p). Every result was checked to be "AI-assisted reading".

| Asset | What it is |
|---|---|
| `shots/msgA.png`, `msgC.png` | The live input box with sample A / C typed in (not submitted) |
| `clips/checkA.mp4` (9.7 s) | Tap sample A → loading steps → live result + stamp. Real time: the check took 6.0 s |
| `clips/tapMark.mp4` (3.6 s) | Tap the underline → the app jumps to the explanation card |
| `clips/checkC.mp4` (7.2 s) | Tap sample C → live result (3.3 s) |
| `clips/fare0.mp4` (5.7 s) | Set "Transport per trip" 24 → 0; True Pay recalculates |
| `clips/toggleZh.mp4` (3.9 s) | Tap 繁中; the whole UI switches without reload |
| `shots/resultA.png`, `resultC.png`, `resultC_fare0.png`, `resultC_zh.png` | Full-page stills of each settled state (1920 × 5.9–6.9k px) for camera moves |
| `src/boxes.json` | Element boxes measured in the page (highlights are placed from these, not guessed) |

Clips are fixed-camera (smooth scrolling disabled, so the app's own scroll-to-result is an instant cut, not a follow-cam). A small round cursor marker was injected after hydration so viewers can see where the real mouse clicks; it follows real mouse events. Each clip is bracketed by its own first/last frame, and the full-page still at the same scroll takes over seamlessly, so every camera move happens on a still.

## Scenes

| # | Time | Scene | Narration (summary) | Visuals | Honesty notes |
|---|---|---|---|---|---|
| 1 | 0:00–0:44 | `problem` (ink) | Two messages, same day. One a crime, one a bad deal: which is which? 1,711 cases, HK$180M, 82% of 3,189. The scam looks like a job. | The two real input crops side by side, each brought forward as it is described; kinetic type for the question; stats as big numbers with source lines. | On screen: "SYNTHETIC DEMO DATA · EVERY MESSAGE IN THIS FILM IS A SAMPLE FROM THE APP". Stats carry their sources. |
| 2 | 0:44–1:39 | `scam` (paper, reveal) | This is GigCheck … tap the easy-money one … High risk, 8 flags, 2 critical … underlined in your message … lend us your bank account → money mule, 14 years, HK$5M, Labour Department … Scameter+, 18222. | Logo lock-up → clip: highlights on the input, then the samples; real click; real 6 s wait with a "LIVE APP · REAL TIME" badge; stamp lands (stamp SFX). Full-page still: verdict → message → the red underline. Clip: tap → card. Push in: why-text, then source link. Next steps: Scameter+, then 18222. | One highlight at a time. Wait shown at real speed, not cut. |
| 3 | 1:39–2:33 | `deal` (paper) | Tutoring offer in Chinese … no major red flags, never says safe … True Pay: prep, round trip, fares … HK$100.0 → HK$37.8, 62% less, below HK$43.1 … fare 0 → HK$45.0 … Plan fit 17 weeks to HK$5,000. | Clip: tap sample C → result. Highlights: verdict, the "isn't a guarantee" summary, the prep phrase, the student's note, advertised, real, 62%, the benchmark bars. Fare clip (wide framing so the field and the result are both visible). Plan fit on the post-edit page. | Plan fit shows 17 weeks because it is filmed after the fare edit, and the narration says so ("with free travel"). Chinese message captioned in Chinese. |
| 4 | 2:33–2:53 | `zh` (paper) | Bilingual; one tap on the language switch … verdict, True Pay, next steps follow. | Clip: highlight on the input ("English, 中文 or mixed"), then the 繁中 button; real tap; UI switches. Pan the 繁中 result: verdict, then True Pay. | Chinese UI text captioned in Chinese. |
| 5 | 2:53–3:22 | `how` (paper) | AI reads, rules decide. Claude extracts facts + exact quotes; quotes checked, fakes dropped; 12 cited rules set the score; rules-only fallback. | Redrawn pipeline (5 nodes) built up word by word; grounding shows the real sample-A quote kept and "a quote not in the message — dropped"; dashed bypass for the fallback; crop of the live app's "Why you can trust the verdict" card as evidence. | Diagram labelled as a diagram of the repo's pipeline (`extract.ts → ground.ts → rules.ts + score.ts`). No fake UI. |
| 6 | 3:22–3:44 | `proof` (paper, wipe) | Do we need the AI? Blind set … rules alone 0/6, AI + rules 6/6, 1 false alarm in 4 … verdict. | CLAIM → EVIDENCE → VERDICT cards; bars fill on the spoken numbers; stamp in the app's own stamp style. | Values from `eval/results.md` (blind run 2026-11-25 14:46 UTC), source line on screen. |
| 7 | 3:45–4:12 | `feasible` (ink) | HK$0.056 per check, HK$0 hosting; ~3 s; no accounts, nothing stored, no message text in logs; 47 + 7 tests pass; plan: free, via university careers and student-affairs offices. | Four tiles revealed on the narration; real crops of the app's cost row and privacy line. | "≈ 3 s" labelled as p50 3.0 s (the filmed live checks took 3.3 s and 6.0 s, shown at real speed earlier). Distribution labelled "THE PLAN". |
| 8 | 4:12–4:25 | `learned` (paper) | v1's biggest problem was false alarms; v2 fixed them; blind set kept honest. | Headline + v1/v2 chips (8 of 12 legit flagged; held-out 83% → 100%) + "kept honest" card. | Sources on screen. |
| 9 | 4:25–4:36 | `close` (ink) | GigCheck. Before you say yes: is it real, and is it worth it? | Logo, tagline EN + 答應之前，驗一驗。, live URL, "LIVE · NO ACCOUNT · FREE · DEMO DATA IS SYNTHETIC". Holds; no fade to black. | |

Transitions: 18-frame crossfades; one wipe, into the proof scene (the story's turn from demo to evidence).

## Sound

Original synthesized bed (`scripts/audio.py`): soft pads (Am–F–C–G), a low pulse under the opening question only, sparse plucks after the reveal, a resolution chord on the end card. Music ducks ~9 dB under every narration line. SFX: one impact at the start and on the reveal, soft whooshes on cuts, a quiet click on each real click in the footage, a stamp thud when the app's verdict stamp lands, quiet ticks on revealed numbers. No third-party audio. Mastered to −16 LUFS, −1.5 dBTP.

## What was cut, and why

- **Typing a fresh message live** (SUBMISSION.md's draft plan): cut for time; the four sample buttons are the honest, reproducible demo and the brief asks for them.
- **Showing the "Rule-based check only" chip live:** the live app runs in AI mode and forcing a fallback would mean breaking it or burning the rate limit. The fallback is stated with the app's own trust card and the e2e test as evidence instead of staged footage.
- **The costs table's hosting row** names the host's brand; the film shows only the measured cost row and states hosting HK$0 in its own type.
- **Haiku cost comparison:** true but a second model would add a branch the story doesn't need.
