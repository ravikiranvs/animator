#!/usr/bin/env bash
# Create a ready-to-fill explainer. Run from the workspace folder: new-video.sh <name>
set -euo pipefail
here="$(dirname "$(readlink -f "$0")")"
"$here/new-project.sh" "$1"
cp -r "$here/../template/." "$1/"
echo "Next: cd $1, then follow RECIPE steps in .agents/skills/explainer-video/SKILL.md"
# A short instruction file replaces the long generated one, so small models are not swamped.
for f in "$1/AGENTS.md" "$1/CLAUDE.md"; do
  cat > "$f" <<'TXT'
Explainer video project. Follow the RECIPE in ../.agents/skills/explainer-video/SKILL.md and ../AGENTS.md.
Edit only scenes.json and scenes.js. No usage notes, sign-in, paid services or skill installs.
TXT
done
