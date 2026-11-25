# Submission kit: GigCheck 兼職驗身

Everything below uses numbers the app and `eval/results.md` actually produce. Re-check them if you re-run the eval.

## Devpost fields

**Name:** GigCheck 兼職驗身
**Track:** Finance Track｜理財賽道
**Tagline:** Before you say yes: is it real, and is it worth it? 答應之前，驗一驗。

### Problem (~200 words)

University students in Hong Kong are among the most targeted groups for fraud. Police recorded 1,711 scam cases involving university students by September 2025, with losses of HK$180 million, and a PolyU-led survey of 3,189 students found 82% had encountered scams. Increasingly, the scam arrives as a job: "remote" internships that end in HK$190,000 losses, "boost-sales" task jobs that require prepayments, and "easy money" offers that recruit students as money mules, a crime carrying up to 14 years' imprisonment. These messages arrive through the same WhatsApp, Instagram, LinkedIn and Xiaohongshu channels as real tutoring and part-time offers, and students must decide quickly. Even real gigs mislead: advertised hourly rates ignore unpaid preparation, commuting and costs, so students take work that pays below the minimum-wage benchmark without realising it. Police advice exists, but it is scattered and generic. Scameter+ checks phone numbers and links, not whether an offer makes sense. Students lack a fast way, at the moment of decision, to answer two questions: is this real, and is it worth it? This matters because a first job should be an investment in yourself, not a debt, a criminal record or a loss of savings.

### Solution (~200 words)

GigCheck is a one-page bilingual web app for the moment a student receives an offer. Paste any job, internship or side-gig message in English, Traditional Chinese or a mix, and in about three seconds you get:

1. **A verdict:** High risk, Be careful, or "No major red flags found". It never says "safe".
2. **Evidence in your own message:** each red flag is underlined where it appears, numbered, and linked to a card that explains it in plain language and cites the Police, Labour Department or Anti-Deception Coordination Centre source.
3. **True Pay:** advertised vs real hourly pay once unpaid prep, commute time, fares and fees are counted, compared with the HK$43.1 minimum-wage benchmark, plus how many weeks it takes to reach a savings goal. A "HK$150 a lesson" tutoring offer turns out to pay HK$37.8 an hour.
4. **The next safe step:** Scameter+, the 18222 hotline, the Companies Registry, a written contract.

There are no accounts and nothing is stored: the message is checked and discarded. The whole app, including the rulebook, evaluation and tests, was built during the event.

### Technical (~200 words)

Next.js 16 and TypeScript on Vercel, with one API route and no database. The design principle is "AI reads, rules decide". Claude Opus 5.5 does one structured-output call that extracts pay terms, hours, costs, employer details and red-flag signals, each with a verbatim quote. Every quote is grounded: it must be found in the original message after Unicode normalisation, with an offset map so the exact characters are highlighted; invented quotes are discarded. A fixed rulebook of 12 cited Hong Kong red flags (English and Chinese regex) runs independently on the raw text, so prompt injection cannot lower the score, and if the API fails, times out or refuses, the app still answers in rules-only mode. Scoring is deterministic: any critical rule means High risk. True Pay runs in the browser on editable fields.

We measured it on 46 synthetic messages. On a blind set written after the final version, rules alone caught 0 of 6 scams; AI plus rules caught 6 of 6 with 1 false alarm in 4 legit messages. p50 latency is 3.0 s; prompt caching brings cost to about HK$0.056 per check. 47 unit tests and 7 Playwright tests cover the core.

### AI tools and usage

1. **Claude Code (Anthropic)** was used during the event for planning, writing code, tests and documentation, and debugging.
2. **Claude Opus 5.5 via the Anthropic API** runs inside the product for structured extraction only (facts and quotes). It never decides the risk score; a deterministic, cited rulebook does. Every AI quote is verified against the original message.
3. All demo and test messages are synthetic.

### Links

- Demo: _Vercel URL after deploy_
- Repo: _GitHub URL after publishing_
- Video: _YouTube (unlisted) URL_

## Demo video (target 4:30, hard limit 5:00)

| Time | Scene | Say |
|---|---|---|
| 0:00–0:40 | Phone with two messages side by side | "1,711 scam cases, HK$180M lost by university students. These two messages arrived the same day. One is a crime. One is a bad deal. Which is which?" |
| 0:40–1:40 | Sample A ("Easy money" DM) | Stamp: HIGH RISK. Point at the red underline on "lend us your bank account". Tap it → card: money mule, 14 years / HK$5M, Labour Department source. Next steps: Scameter+, 18222. |
| 1:40–2:40 | Sample C (tutoring, 中文) | "No major red flags." Scroll to True Pay: HK$100/hr advertised → **HK$37.8/hr** real, below HK$43.1. Change the fare to 0 → updates instantly. Plan fit: weeks to HK$5,000. |
| 2:40–3:10 | Toggle 繁中; paste a fresh message typed live | Shows it isn't canned. |
| 3:10–3:50 | "How it works" section | AI reads, rules decide. Quotes must exist in your message. Works even when the AI is down (show the "Rule-based check only" chip). |
| 3:50–4:20 | Costs section | HK$0.056 per check measured, HK$0 hosting, Haiku option at HK$0.002; distribution through university SAO and careers offices. |
| 4:20–4:30 | Eval table | Blind set: rules alone 0/6 scams, AI + rules 6/6. v1 → v2 fixed false alarms. Close on the tagline. |

Upload as **YouTube Unlisted** and open it in an incognito window before submitting.

## Pitch deck (6 slides, rehearse to 4:45)

1. **Problem:** 1,711 cases · HK$180M · 82% · the two-messages hook.
2. **Live demo** (video as backup).
3. **How it works:** the flowchart from README; "the AI can only point, the rules decide".
4. **Costs and risks:** HK$0.056 / check, HK$0 hosting, spend limit, rate cap, fallback, no data stored.
5. **What we learned:** rules-only 0/6 on blind set; v1 → v2 false-alarm fix; honest about synthetic data.
6. **Next steps / ask:** pilot with one university careers office; screenshot input; more rules from ADCC alerts.

## Q&A prep

- **Accuracy?** Measured on 46 synthetic messages, including a blind set written after the final version: 6/6 scams caught, 1 false alarm in 4 legit. Small, synthetic, so indicative. It's a warning tool and never says "safe".
- **Why not Scameter+?** Scameter+ checks numbers, accounts and links against police data. We read the offer and do the economics, then send people to Scameter+ as the next step. Complementary.
- **Can scammers game it?** Rules are data and update quickly. The AI catches paraphrases (rules alone caught 0/6 on the blind set). Quotes must be grounded. The score is deterministic; injected instructions can't lower it.
- **Privacy?** No storage, no accounts, no cookies, no message text in logs.
- **Cost at scale?** HK$0.056 per check on Opus 5.5, ≈ HK$564 per 10,000 checks; Haiku 5.5 ≈ HK$20 per 10,000 with the same blind-set recall. Hosting is free tier.
- **Who pays / distribution?** Free for students. Universities already run anti-scam pages and quizzes (HKU, CityU, EdUHK) and can link it. Bank anti-fraud education budgets are a possible sponsor (hypothesis).
- **What did you learn?** Rules alone don't survive paraphrase; the first version's biggest problem was false alarms, not misses; be strict about not tuning on your test set.

## Final checklist

- [ ] Publish GitHub repo (public, MIT). Check `git log -p | grep -c "sk-ant"` returns 0.
- [ ] Deploy to Vercel; set `ANTHROPIC_API_KEY`; open the URL logged out; run all 4 samples + one custom message in EN and 中文.
- [ ] Set the Anthropic Console monthly spend limit.
- [ ] Update README "Live demo" and Devpost links.
- [ ] Record and upload the video (≤ 5:00, unlisted, plays logged out).
- [ ] Fill Devpost fields above; Finance Track; submit by **Fri 27 Nov 23:00 IST**.
- [ ] Application Form confirmed; WhatsApp group joined.
- [ ] After the event: rotate the API key.
