#!/usr/bin/env bash
# Low-memory, resumable render: video in chunks (fresh process each, low concurrency), audio rendered once,
# then joined and mastered. ONE=1 renders at most one missing chunk per call (for short foreground runs).
# then joined and mastered (TV-range yuv420p, H.264 CRF 18, -16 LUFS / -1.5 dBTP).
#   bash scripts/render_chunks.sh            # captioned -> out/film.mp4
#   PROPS='{"captions":false}' TAG=clean bash scripts/render_chunks.sh   # -> out/film_clean.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
TAG=${TAG:-cap}; PROPS=${PROPS:-'{"captions":true}'}; CONC=${CONC:-2}; N=${N:-4}
TOTAL=$(node -e "console.log(require('./src/timeline.json').total)")
STEP=$(( (TOTAL + N - 1) / N ))
mkdir -p out/chunks
list=out/chunks/${TAG}.txt; : > "$list"
for i in $(seq 0 $((N - 1))); do
  a=$(( i * STEP )); b=$(( a + STEP - 1 )); [ $b -ge $TOTAL ] && b=$(( TOTAL - 1 ))
  f=out/chunks/${TAG}_$i.mp4
  if [ ! -s "$f" ]; then
    npx remotion render Film "$f.part.mp4" --props="$PROPS" --frames=$a-$b --concurrency=$CONC --crf=16 --muted --log=error
    mv "$f.part.mp4" "$f"
    echo "CHUNK_DONE $TAG $i ($a-$b)"
    [ "${ONE:-0}" = "1" ] && { echo ONE_CHUNK_EXIT; exit 0; }
  fi
  echo "file '$(basename "$f")'" >> "$list"
done
[ -s out/chunks/audio.wav ] || npx remotion render Film out/chunks/audio.wav --codec=wav --log=error
ffmpeg -v error -y -f concat -safe 0 -i "$list" -i out/chunks/audio.wav -map 0:v -map 1:a \
  -vf "scale=in_range=full:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 18 \
  -profile:v high -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -movflags +faststart \
  "out/film$([ "$TAG" = cap ] || echo _$TAG).mp4"
echo MASTER_DONE $TAG
