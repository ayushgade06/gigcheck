# QA report — GigCheck 兼職驗身 demo film

Checked on the final masters, 2026-11-27. Files: `GigCheck-demo.mp4` (captioned), `GigCheck-demo-clean.mp4` (no burned-in captions), `GigCheck-demo.srt`.

## Results

| Check | Method | Result |
|---|---|---|
| Duration | `ffprobe` | **4:38.2** (278.2 s). Brief: 4:00–4:40 ✓. Devpost limit 5:00 ✓ |
| Video format | `ffprobe` | 1920×1080, 30 fps, H.264 High, yuv420p, TV range, bt709 ✓ |
| Audio format | `ffprobe` | AAC LC, 48 kHz, stereo ✓ |
| Loudness | `ffmpeg ebur128=peak=true` | **−16.1 LUFS** integrated (target −16), LRA 3.5 LU, true peak **−2.0 dBTP** (≤ −1.5) ✓ |
| Black frames | `blackdetect d=0.1 pix_th=0.10` | None. The film holds on the end card instead of fading to black ✓ |
| Frozen picture | `freezedetect n=-60dB d=4` | None ≥ 4 s ✓ |
| Silence | `silencedetect n=-45dB d=2` | None ≥ 2 s ✓ |
| Visual review | 1-fps contact sheets of all 278 s, read frame by frame (first cut in full; changed sections re-checked on the final) | No empty frames, collisions in transitions, clipped text or stale UI states. One highlight at a time. Footage stays above the caption band ✓ |
| Transcript vs script | `scripts/asr_check.py` (faster-whisper small.en) on the final captioned master | Every line heard as written. 636 words recognized ✓ |
| Caption sync | Same script: caption phrase start vs Whisper word start, 99 phrases | Median **+0.045 s**. Outliers are within Whisper's known ±0.5 s phrase-start drift. The single −1.09 s is the film's first word, which Whisper stamps at 0.00 s. Captions are timed from the voice engine's own word boundaries, not from Whisper ✓ |
| Voice | `narration.json` → `scripts/voiceover.py`. Every clip's metadata (`public/vo/*.json`) records `"voice": "en-US-AvaMultilingualNeural"` | **Ava voiced all 39 lines.** No other voice was used anywhere ✓ |
| Language | Script review | Ava speaks English only. Chinese on-screen UI text is captioned in Chinese on a second line and in the SRT (4 cues) ✓ |
| Facts | `VOICEOVER_SCRIPT.md` → Fact sources | Every spoken number traced to the repo, the captured live page text, or the README's cited sources. `npm test` re-run: 47 pass, 0 fail ✓ |
| Synthetic data disclosure | On screen 0:00–0:19 | "SYNTHETIC DEMO DATA · EVERY MESSAGE IN THIS FILM IS A SAMPLE FROM THE APP". Repeated on the end card ✓ |

## Issues found and fixed

1. **Mis-hearable lines (found by the transcript check on the first render):**
   - "Scam-meter Plus" was heard as "scam eater plus"; it is now spoken "Scameter Plus" and heard correctly.
   - "twelve cited Hong Kong red flags" was heard as "12 sided"; the line now reads "twelve Hong Kong red flags, each with an official source".
   - Ava's "AI reads, rules decide" came out mumbled ("I reads Rulis de Cide"); it is now "The AI reads, and the rules decide."

   Each fix was verified on isolated clips first, then on the final master.
2. **"What we learned" scene** was undersized with an empty lower half. The type was enlarged and the frame filled. A bad "one-/off" line break was fixed with a non-breaking hyphen.
3. **Problem section** had ~4 s of empty screen before the first statistic. It now has a heading cued on "By September 2025".
4. **Highlight placement:**
   - The Feasibility privacy crop pointed at the wrong line (the sample buttons); it was re-measured on the full-size still.
   - In "What to do next", the labels covered list items; they now sit to the right of the item.
   - "It never says safe" now highlights the app's own "That isn't a guarantee" sentence.
5. **"1,711"**: the comma was clipped by the text-reveal mask; the mask padding was increased.
6. **Rendering:** the machine ran low on memory, which stopped a full render twice. The film is now rendered in 12 resumable chunks at concurrency 2 (`scripts/render_chunks.sh`), with audio rendered once and the master encoded from the joined chunks.

## Known limitations (stated plainly)

- **The audio was not judged by ear.** Loudness, peaks, silence and the transcript were measured, and the mix was designed with ducking under every line, but no human has listened to the music balance. Listen once before submitting.
- **Ava is a synthetic voice.** Delivery is clear, and Whisper understood every line, but it is a TTS voice, not a recorded narrator.
- **"About three seconds" is the measured p50 (3.0 s, `eval/results.md`).** The two live checks filmed took 6.0 s (sample A) and 3.3 s (sample C), and both are shown at real speed with a "LIVE APP · REAL TIME" badge.
- **The rules-only fallback is not filmed live.** It is stated with the app's own trust card and the e2e test as evidence (see PRODUCTION_PLAN.md).
- **The opening runs 0:00–0:44**, against 0:00–0:35 in the brief. Later sections land within a few seconds of their windows.
- **File sizes are large** (≈ 485 MB each) because the encode is CRF 18 with film grain. Devpost/YouTube accept it. Re-encode at CRF 22 if an upload limit bites.
- **The "7 browser tests" figure is from README/PROGRESS** (5 Playwright specs, 2 of which run on both server modes). The e2e suite was not re-run for this report, because it needs a production build and two servers.
