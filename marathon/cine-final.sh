#!/usr/bin/env bash
# 2x2 payoff for the "one model at a time" Short: the four finished builds,
# slow orbit, no builder avatars -> recordings/shorts-mode/<k>-cine-grid.mp4
#   env -u DISPLAY -u XAUTHORITY marathon/cine-final.sh xmas-lucia '"Saint Lucia wearing a crown of candles"'
set -u
cd "$(dirname "$(readlink -f "$0")")/.."
K=$1; HEADER=$2; SH=recordings/shorts-mode
pids=(); args=()
for m in "haiku55|HAIKU 5.5" "sonnet55|SONNET 5.5" "opus|OPUS 5.5" "fable|FABLE 5.2"; do IFS='|' read -r suf label <<<"$m"
  out="$SH/$K-cine-final-$suf.mp4"; args+=(--clip "$label|$out")
  [ -f "$out" ] && continue
  nix develop .#record --command node scripts/record-demo.mjs --single "$K-$suf" --order flood-fill --promptText none \
    --moonlight 1 --weather snow --winter 1 --buildFrac 0.01 --sweep 0.18 --hideBot 1 \
    --duration 4.8 --width 1080 --height 1920 --fps 30 --out "$out" > "marathon/cine-final-$K-$suf.log" 2>&1 &
  pids+=($!)
done
[ ${#pids[@]} -gt 0 ] && wait "${pids[@]}"
nix develop .#record --command node scripts/stitch-grid.mjs "${args[@]}" --duration 4.8 --header "$HEADER" --out "$SH/$K-cine-grid.mp4"
