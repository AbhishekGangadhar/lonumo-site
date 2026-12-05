#!/bin/bash
# Makes the optimised screenshots in site/static/img from source-assets/shots.
# Run once (or when a screenshot changes): bash site/tools/images.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
FF="${FFMPEG:-$HOME/.local/bin/ffmpeg}"
SRC="$ROOT/source-assets/shots"
OUT="$ROOT/site/static/img"
mkdir -p "$OUT"
SHOTS="today-after-first-session-release 02-quit-midday 04-quit-slipped-today 03-quit-checkin lookback-cairn-explainer-closed 15-quit-foothold 09-kept-shelf-quit"
for s in $SHOTS; do
  for w in 300 600; do
    base="$OUT/$s-$w"
    "$FF" -loglevel error -y -i "$SRC/$s.jpg" -vf "scale=$w:-2:flags=lanczos" -q:v 4 "$base.jpg"
    "$FF" -loglevel error -y -i "$SRC/$s.jpg" -vf "scale=$w:-2:flags=lanczos" -c:v libwebp -quality 78 -compression_level 6 "$base.webp"
    "$FF" -loglevel error -y -i "$SRC/$s.jpg" -vf "scale=$w:-2:flags=lanczos,format=yuv420p" -c:v libaom-av1 -still-picture 1 -crf 34 -cpu-used 4 "$base.avif"
  done
done
ls -la "$OUT"
