# Animator

Narrated videos, made by asking an agent. HyperFrames draws them; VoiceStudio (local) speaks them. Everything is self-hosted.

## Setup after a fresh clone

Needs Linux or WSL with Node.js (built with v26), Python 3.12, FFmpeg, and the VoiceStudio app.

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
mkdir -p output        # or mount your shared folder here
```

- Sound effects are not in git. Copy the `.mp3` files from `skills/media-use/audio/assets/sfx/` in
  [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) (commit in `skills-lock.json`) into
  `.agents/skills/media-use/audio/assets/sfx/`, and `ping`, `pop` and `whoosh` also into
  `.agents/skills/explainer-video/template/assets/sfx/`. The cartoon kit needs them.
- `output/` must be a mount point, or `deliver.sh` refuses to copy. Mount the folder you want finished videos in.
- The first `hf.sh` run downloads the pinned HyperFrames CLI through `npx`.
- Optional: put a `chrome-headless-shell` in `.tools/chrome/`. `hf.sh` uses it if present.
- Optional, for images: create `~/.config/animator/comfy.env` for your ComfyUI server:

  ```
  COMFY_API_URL=https://your-server/comfy-api
  COMFY_API_TOKEN=...
  ```

## Making a video

1. Open VoiceStudio.
2. In this folder, start `claude`, `devin` or `opencode`.
3. Ask for the video. Only **Topic** is required:

```
Make an explainer video in a new project called <name>.

Topic:     what to explain
Audience:  who it is for, and what they already know
Takeaway:  the one thing they should remember
Story:     points to cover, in order (or "you propose")
Source:    files, links or notes to take facts from
Length:    e.g. 60 seconds
Voice:     female (default) or male
Style:     e.g. dark and minimal, brand colours #..., hand-drawn
Format:    16:9 1080p (default) or 9:16 vertical
Use:       personal, or business/monetised

Show me the script, then one scene, before building the rest.
```

There is no house style. Name a look, or leave Style blank and the agent offers a few.

To change something, point at a scene and say what should differ: "Scene 2: shorten the narration to one
sentence", "Use the male voice", "Say 'OAuth' as 'oh-auth'". For a ready-made effect, ask by name ("use a
glitch transition"); HyperFrames has a registry of transitions, captions, charts and camera moves.

For a quick draft, or a small model, there is an optional night-sky cartoon kit:
`.agents/skills/explainer-video/scripts/new-video.sh <name>`. No small model has completed a video with it unaided.

## Projects

Each video is its own folder here, and none of them are in git: the repository holds only the shared workspace.
Back up projects separately if you want to keep them.

Inside a project:

```bash
S=../.agents/skills/explainer-video/scripts
python3 $S/narrate.py scenes.json
$S/hf.sh check
$S/hf.sh render
$S/deliver.sh          # copies the approved video to ../output/
```

## Where things are

| Path | What it is |
|---|---|
| `AGENTS.md` | Rules and commands the agents follow |
| `.agents/skills/explainer-video/` | Workflow, voices, lessons and the optional kit |
| `.agents/skills/image-gen/` | Still images with FLUX schnell on your own GB10 |
| `.agents/skills/hyperframes*`, `media-use/` | Third-party skills from `heygen-com/hyperframes`, pinned in `skills-lock.json` |
| `.claude/skills/` | Links to the skills above |
| `<project>/` | One video each; drafts in `renders/` (not in git) |
| `output/` | Finished videos (not in git) |
| `input/` | Source photos and files (not in git) |

## Licences

This repository is under the Apache License 2.0 (see `LICENSE`). These parts keep their own terms:

| Part | Terms |
|---|---|
| `.agents/skills/hyperframes*`, `media-use/` | Apache-2.0, from `heygen-com/hyperframes` |
| Fonts in `hyperframes/assets/frame-presets/` (EB Garamond, Inter, JetBrains Mono) | SIL Open Font License |
| `gsap.min.js` | [GSAP standard licence](https://gsap.com/standard-license): free to use, not open source |
| Sound effects (not in git) | Pixabay Content License: fine inside videos, not to be passed on as files |

For the videos themselves: Qwen3-TTS (Apache-2.0), FLUX.1 schnell (Apache-2.0) and ACE Music (under USD 500,000
revenue) allow commercial use.
