#!/bin/bash
# Renders design.html into ../screenshots-v3 as 8 PNG files of 1080 x 1920.
cd "$(dirname "$0")"; OUT="$(cd .. && pwd)/screenshots-v3"; mkdir -p "$OUT"; T=$(mktemp -d)
N=(1-water-sort 2-how-to-play 3-one-colour 4-bonus 5-hint 6-levels 7-stars 8-themes-offline)
one(){ "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir="$T/$1" --allow-file-access-from-files --hide-scrollbars --force-device-scale-factor=1 --window-size=1080,1920 --virtual-time-budget=3000 --screenshot="$OUT/${N[$1]}.png" "file://${PWD// /%20}/design.html?p=$1" >/dev/null 2>&1; }
for b in 0 4; do for i in 0 1 2 3; do one $((b+i)) & done; wait; done
ls "$OUT"
