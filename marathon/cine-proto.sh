#!/usr/bin/env bash
# Prototype "one model at a time" Short: four 7s cinematic-cut clips of one
# subject (different shot list + shirt colour per model). Assembly is separate.
#   env -u DISPLAY -u XAUTHORITY marathon/cine-proto.sh xmas-nutcracker
set -u
cd "$(dirname "$(readlink -f "$0")")/.."
K=$1; SH=recordings/shorts-mode
M=("haiku55|Haiku|22c55e|1" "sonnet55|Sonnet|3b82f6|2" "opus|Opus|ef4444|3" "fable|Fable|9333ea|0")
pids=()
for m in "${M[@]}"; do IFS='|' read -r suf name col var <<<"$m"
  out="$SH/$K-cine-$suf-7s.mp4"; [ -f "$out" ] && continue
  nix develop .#record --command node scripts/record-demo.mjs --single "$K-$suf" --order flood-fill --promptText none \
    --moonlight 1 --weather snow --winter 1 --cam cine --camVariant "$var" --bot "$name" --botColor "$col" \
    --duration 7 --width 1080 --height 1920 --fps 30 --out "$out" > "marathon/cine-$K-$suf.log" 2>&1 &
  pids+=($!)
done
wait "${pids[@]}"
ls -la $SH/$K-cine-*-7s.mp4
