# Animator workspace
- Videos are made with HyperFrames. Each subfolder is a separate project.
- Finished videos go to `output/` (shared with Windows): run `deliver.sh` once the user approves the render.
  Drafts stay in the project's `renders/`.
- Start agents from this folder. Skills are shared, in `.agents/skills`.
- For explainer videos, read the `explainer-video` and `hyperframes` skills. Any style is welcome: pick what suits the topic.
  The night-sky cartoon kit is optional, not the default.

## Self-hosted only
- No new subscriptions or hosted services: no HeyGen voices, music, avatars or cloud render, no
  HyperFrames Pro templates, no ElevenLabs or Gemini keys. Do not sign in or run `auth`.
- Do not send HyperFrames usage notes (`events`), even though its skills say to.
- Do not run `skills update`, `skills check` or `npx skills add`.
- Run the CLI only through `hf.sh` (telemetry off, local browser and Python), wherever a skill says `npx hyperframes`.
- Images: the `image-gen` skill (FLUX schnell on the user's GB10, their own server). Never print its token.

## Commands
```bash
.agents/skills/explainer-video/scripts/new-project.sh <name>     # from this folder (new-video.sh for the optional kit)
cd <name>
python3 ../.agents/skills/explainer-video/scripts/narrate.py scenes.json
../.agents/skills/explainer-video/scripts/hf.sh check            # kit projects: scripts/verify.sh instead
../.agents/skills/explainer-video/scripts/hf.sh render
../.agents/skills/explainer-video/scripts/deliver.sh            # approved video -> ../output/<name>.mp4
../.agents/skills/explainer-video/scripts/hf.sh preview --background
python3 ../.agents/skills/explainer-video/scripts/music.py "mood, instruments, bpm"   # optional
```

## VoiceStudio
- Voiceover and music come from the local HTTP API at `http://127.0.0.1:3900`, not MCP. The app must be running.
- Offer a female or male voice for every video. Female is the default; use `--voice male` for male.
- Use the commercial-safe engines named in the skill (Qwen3-TTS, ACE Music). One GPU model at a time.
