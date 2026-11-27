# GigCheck 兼職驗身 — demo film

The SMBP FinHack 2026 (Finance Track) demo video, built with Remotion from real footage of the live app.

## Deliverables

| File | What |
|---|---|
| `GigCheck-demo.mp4` | Final film with burned-in captions (EN + Chinese line for on-screen Chinese UI text) |
| `GigCheck-demo-clean.mp4` | Same film, no burned-in captions |
| `GigCheck-demo.srt` | Subtitles (same phrases and timings; upload to Devpost/YouTube with the clean MP4 if you prefer) |
| `VOICEOVER_SCRIPT.md` | Every narrated line with its timestamp, and a source for every fact |
| `PRODUCTION_PLAN.md` | Scene-by-scene plan, footage list, honesty notes, what was cut |
| `QA_REPORT.md` | Duration, loudness, caption sync, transcript check, voice confirmation |
| `src/`, `scripts/`, `narration.json`, `public/` | Remotion source and the assets it renders from |

## Reproduce

Needs Node 22+, Python 3 with `edge-tts numpy scipy pillow faster-whisper`, and ffmpeg on PATH.

```bash
cd video
npm install
npx playwright install chromium         # once
node scripts/capture.mjs                # re-capture footage from the live app (optional; costs ~4 real checks)
py scripts/voiceover.py                 # Ava voice clips (cached), src/timeline.json, captions/film.srt
py scripts/audio.py                     # music bed + SFX (public/audio/bed.wav), grain texture
npx tsc -p .                            # typecheck
node scripts/stills.mjs && py scripts/sheet.py   # QA stills (out/sheet*.jpg)
bash scripts/master.sh                  # render captioned + clean, master to 1080p30 yuv420p, -16 LUFS
CONC=2 N=12 bash scripts/render_chunks.sh   # low-memory alternative to master.sh (resumable; ONE=1 = one chunk per call)
py scripts/asr_check.py out/film.mp4    # Whisper transcript vs script, caption offsets
npx remotion studio                     # interactive preview
```

Re-capturing changes the footage and may change element positions; `src/boxes.json` is rewritten by the capture so highlights follow.

## Credits and licences

- Footage: the live GigCheck app (MIT, this repo). All demo messages are the app's synthetic samples.
- Voice: Microsoft Ava neural voice (`en-US-AvaMultilingualNeural`) via the `edge-tts` package. Synthetic voice.
- Music and sound effects: synthesized from scratch by `scripts/audio.py`; no third-party audio.
- Fonts: Inter and IBM Plex Mono (SIL OFL), from `@fontsource`; Chinese text uses the system font, as the app does.
- Built with Remotion 4 (see Remotion's licence terms for commercial use; this is a hackathon entry by an individual).
