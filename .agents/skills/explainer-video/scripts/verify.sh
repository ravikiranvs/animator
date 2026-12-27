#!/usr/bin/env bash
# Build, check, render and make renders/sheet.png (one frame every 2 s). Run inside the project.
set -euo pipefail
hf="$(dirname "$(readlink -f "$0")")/hf.sh"
python3 build.py
log="$("$hf" check 2>&1)" || { echo "$log" | grep -E "✗|error" | head -20; echo "CHECK FAILED: fix the ✗ lines, then run again"; exit 1; }
echo "check passed"
"$hf" render -o renders/video.mp4 >/dev/null 2>&1 || { echo "RENDER FAILED"; exit 1; }
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 renders/video.mp4)
rows=$(python3 -c "import math;print(max(1,math.ceil($d/2/4)))")
ffmpeg -v error -y -i renders/video.mp4 -vf "fps=1/2,scale=480:-1,tile=4x${rows}:padding=6:color=white" -frames:v 1 -update 1 renders/sheet.png
echo "video: renders/video.mp4 (${d}s)   now LOOK at renders/sheet.png"
