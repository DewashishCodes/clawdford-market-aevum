#!/usr/bin/env bash
# Render the motion preview: one headless Chrome screenshot per frame, 8 in parallel, then encode.
# Usage: bash video/render.sh <seconds> <out.mp4>
set -e
export MSYS_NO_PATHCONV=1
DIR="$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)"
DUR=$1; OUT=$2; FPS=30; N=$(python -c "print(round($DUR*$FPS))")
mkdir -p "$DIR/work/frames"; rm -f "$DIR"/work/frames/*.png
C="/c/Program Files/Google/Chrome/Application/chrome.exe"
URL="file:///${DIR// /%20}/frames.html"
seq 0 $((N-1)) | xargs -P 8 -I{} bash -c '
  i={}; w=$((i%8)); T=$(python -c "print(round($i/'$FPS',4))")
  "'"$C"'" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --user-data-dir="'"$DIR"'/work/prof$w" --window-size=1920,1080 --virtual-time-budget=4000 --screenshot="'"$DIR"'/work/frames/$(printf %05d $i).png" "'"$URL"'?T=$T" 2>/dev/null'
ffmpeg -loglevel error -y -framerate $FPS -i "$DIR/work/frames/%05d.png" -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart "$OUT"
echo "frames: $(ls "$DIR/work/frames" | wc -l) of $N"
