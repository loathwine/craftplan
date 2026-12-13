#!/usr/bin/env bash
# Assemble the "one model at a time" Short from marathon/cine-proto.sh clips.
#   nix develop .#record --command marathon/cine-assemble.sh xmas-lucia '"Saint Lucia wearing a crown of candles"' 50
set -eu
cd "$(dirname "$(readlink -f "$0")")/.."
K=$1; HEADER=$2; START=${3:-50}; SH=recordings/shorts-mode; C=recordings/characters
node scripts/stitch-sequence.mjs \
  --clip "HAIKU 5.5||22c55e|$SH/$K-cine-haiku55-7s.mp4|$C/haiku.png" \
  --clip "SONNET 5.5||3b82f6|$SH/$K-cine-sonnet55-7s.mp4|$C/sonnet.png" \
  --clip "OPUS 5.5||ef4444|$SH/$K-cine-opus-7s.mp4|$C/opus.png" \
  --clip "FABLE 5.2||9333ea|$SH/$K-cine-fable-7s.mp4|$C/fable.png" \
  --grid "$SH/$K-cine-grid.mp4" --gridFrom 0.2 --gridDur 4.5 --header "$HEADER" \
  --music "recordings/audio/Snow in the Server Room.wav" --start "$START" \
  --out "$SH/$K-sequence.mp4"
