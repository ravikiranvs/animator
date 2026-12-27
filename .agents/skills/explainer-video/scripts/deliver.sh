#!/usr/bin/env bash
# Copy a finished video to the workspace's output/ folder (shared with Windows).
# Run inside the project: deliver.sh [video.mp4]   (default: the newest file in renders/)
set -euo pipefail
root="$(cd "$(dirname "$(readlink -f "$0")")/../../../.." && pwd)"
out="$root/output"
mountpoint -q "$out" || { echo "output/ is not mounted; the file would not reach Windows. Ask the user to mount it." >&2; exit 1; }
project="$(pwd)"
[[ "$project" == "$root"/?* ]] || { echo "run this inside a project folder" >&2; exit 1; }
video="${1:-$(ls -t renders/*.mp4 2>/dev/null | head -1)}"
[[ -f "$video" ]] || { echo "no video found: render first" >&2; exit 1; }
name="${project#"$root"/}"; name="${name//\//-}"
target="$out/$name.mp4"
n=2
while [[ -e "$target" ]] && ! cmp -s "$video" "$target"; do target="$out/$name-$n.mp4"; n=$((n + 1)); done  # keep earlier versions
cp "$video" "$target"
echo "delivered: output/${target##*/}"
