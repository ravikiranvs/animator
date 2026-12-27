#!/usr/bin/env bash
# Create a HyperFrames project. Run from the workspace folder: new-project.sh <name>
set -euo pipefail
name="${1:?usage: new-project.sh <name>}"
[[ "$name" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "use lowercase letters, digits and dashes" >&2; exit 1; }
[[ -e "$name" ]] && { echo "$name already exists" >&2; exit 1; }
hf="$(dirname "$(readlink -f "$0")")/hf.sh"
"$hf" init "$name" --skip-skills --non-interactive --example blank
# The generated instruction files suggest skill updates and usage notes; put workspace rules first.
for f in "$name/AGENTS.md" "$name/CLAUDE.md"; do
  [[ -f "$f" ]] || continue
  { printf '%s\n\n' "> Workspace rules in ../AGENTS.md override this file: no usage notes, sign-in, paid services or skill installs. Run the CLI through ../.agents/skills/explainer-video/scripts/hf.sh."; cat "$f"; } > "$f.tmp" && mv "$f.tmp" "$f"
done
