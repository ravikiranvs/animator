#!/usr/bin/env bash
# HyperFrames CLI with this workspace's settings: telemetry off, no global skill installs,
# local browser and Python. Run from a project folder: ../.agents/skills/explainer-video/scripts/hf.sh check
set -euo pipefail
root="$(cd "$(dirname "$(readlink -f "$0")")/../../../.." && pwd)"
export HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 HYPERFRAMES_SKIP_SKILLS=1 HYPERFRAMES_NO_UPDATE_CHECK=1
[[ -x "$root/.tools/chrome/chrome-headless-shell" ]] && export HYPERFRAMES_BROWSER_PATH="$root/.tools/chrome/chrome-headless-shell"
[[ -d "$root/.venv/bin" ]] && export PATH="$root/.venv/bin:$PATH"
exec npx -y hyperframes@0.10.75 "$@"
