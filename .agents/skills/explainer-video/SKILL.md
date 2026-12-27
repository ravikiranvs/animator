---
name: explainer-video
description: Make narrated explainer videos in this workspace with HyperFrames and VoiceStudio. Use when creating or editing an explainer, its voiceover, music or visual style. Any style; includes an optional fill-in kit for quick drafts.
---

# Explainer videos

No house style. Choose the look, layout and motion that suit this topic and audience. Anything HyperFrames
can do is allowed, within the self-hosted rules in `AGENTS.md`.

## Making a video
1. Read the `hyperframes` skill and the reference for this kind of video. From the workspace folder:
   `.agents/skills/explainer-video/scripts/new-project.sh <name>`
2. Offer three storylines, female or male voice (female is default), and two or three clearly different looks.
   Vary the looks between videos.
3. Get the script approved. Then build ONE scene and show it before building the rest.
4. Look for ready-made pieces before drawing: `scripts/hf.sh catalog <words> --json`, then
   `scripts/hf.sh add <name> --no-clipboard` (one exact item name; a tag name installs everything under it).
   Free registry items only. The 13 presets in `hyperframes/assets/frame-presets` can supply colours and fonts.
5. Draw or generate what the registry lacks: vectors for things that move, `image-gen` for stills.
6. Narration: `narrate.py scenes.json` gives word timings; time actions to them. Music: `music.py`.
7. `hf.sh check`, then look at snapshots. Say what you did not watch or hear.
8. Render with `hf.sh render`. When the user approves the video, or asked for the file without stops, run
   `scripts/deliver.sh` in the project. It copies to `output/<name>.mp4` and keeps earlier versions.

### Traps in this setup
- Registry items tagged `webgpu` do not render here (no WebGPU in the headless browser). Pick another.
- After `add`, open the file: remove CDN `<script>` tags, and set its durations to the video's length
  (some default to a few seconds, then leave a blank background).
- Fonts load only when set in CSS (`style="font-family: 'Outfit'"`), not as an SVG `font-family` attribute.
- `check` can pass with both faults above, so look at frames from the end of the video too.

## Optional kit
A night-sky cartoon template for quick drafts, or for a model that cannot build from scratch. It is one look
among many: use it only if the user picks it, or you cannot do the above (tell the user so). If its parts do not
fit the topic, say so before building.

## Kit recipe

Run step 1 from the workspace folder (`animator/`), all later steps inside the new project.
`SK` below means `../.agents/skills/explainer-video`.

1. `.agents/skills/explainer-video/scripts/new-video.sh my-topic` then `cd my-topic`
2. Offer the user three storylines, one sentence each, and female or male voice (female is default).
   Wait for the answer.
3. Write the whole script (3 to 8 scenes, one idea each, at most 20 words each). Show it and wait for approval.
4. ONE scene first. In `scenes.json` keep only the most important scene; in `scenes.js` keep only its entry
   (delete the example entries). The ids must match.
   `{"id": "root", "text": "...", "sounds": [["ping", "dot"]]}`: sounds are `ping` or `pop`, played on a word.
5. `python3 SK/scripts/narrate.py scenes.json` (add `--voice male` if chosen). Run it again after any text change.
6. `SK/scripts/verify.sh`. If it prints CHECK FAILED, fix the `✗` lines and run it again.
7. Open `renders/sheet.png` and LOOK. Go through "Look for these". Fix, repeat step 6.
8. Show the user `renders/video.mp4`. Only after they like it, add the other scenes to both files and repeat
   steps 5 to 7.
9. Optional music, after the pictures are right: `python3 SK/scripts/music.py "playful marimba, curious, 108 bpm"`
   (a few minutes), then step 6 again.
10. When the user approves the finished video: `SK/scripts/deliver.sh`. It copies it to `output/`.

Edit only `scenes.json` and `scenes.js`. Never edit `index.html` (it is generated).

### Parts, used in `draw(P)` and joined with `+` (later parts are drawn on top)
| Part | Use it for | Good position |
| --- | --- | --- |
| `P.owl("id", x)` | helper, expert, lookup | x 1350, or 1500 next to a cabinet |
| `P.guide("id", x)` | gatekeeper, root, authority (tree with a face) | x 1200 |
| `P.server("id", x)` | a computer or service | x 1500 |
| `P.cabinet("id", x)` | records, storage, cache | x 920, with `P.desk()` before it |
| `P.node("id", x, y, "label")` | a category or choice, up to 6 letters | y 300 to 460, 400 apart |
| `P.link("id", x1, y1, x2, y2)` | connection that lights up | list it before what it joins |
| `P.bubble("id", x, y, "words")` | something said, up to 18 letters | y 420 |
| `P.card("id", x, y, "words")` | a name, number or packet | y 500 |

Add `{ hidden: true }` as the last argument of a part that should appear later (then `s.pop` it).
For owl, guide, server and cabinet write `P.owl("id", x, undefined, { hidden: true })`.

### Actions, used in `play(s)`; `s.at("word")` is when that word is spoken
`s.pop(sel, t)` appear · `s.hide(sel, t)` · `s.dim(sel, t)` fade the others · `s.move(sel, dx, dy, t)` ·
`s.jump(sel, t)` · `s.light(node, t)` · `s.draw(link, t)` · `s.open(cabinet, t)` · `s.shrug(owl, t)` ·
`s.surprise(t)` and `s.wave(t)` (the messenger). `sel` is `"#id"`, or `"#a, #b"`.

### Look for these
- Text overlapping anything, cut off, or hard to read.
- A character or prop hidden behind another.
- A scene where nothing changes: add an action on a spoken word.
- A picture that only labels the narration: show the change instead (open, pick, split, travel, light up).
- Two scenes that look the same.

If a needed object does not exist, use a `P.card` or `P.node` with its name, and tell the user. A larger
model may add a new part to the project's `cast.js`, copying the pattern of an existing one.

## What we learned
- **The tool was never the limit; art direction was.** The first videos passed every check and looked dull.
- **The picture must do the explaining.** DNS became a tree where the right branch lights up.
- **Things that move need separate parts.** Build them as vectors. A generated picture can only slide or bounce.
  Use `image-gen` for still backgrounds, never for text, characters that must act, or repeated characters.
- **Characters feel alive when parts move at different times**: blink, shrug, look, then react.
- **Scene changes need a cause**: the messenger walks and the camera follows.
- **The voice is the clock.** Time every action to a spoken word, never to a typed number of seconds.
- **A passing check is not a good video.** Look at the frames. Stills do not show motion or sound, so
  say what you did not watch or hear.
- **Show one scene before building all of them.**

## Voices
- Settings are in `voices.json`. Engine: Qwen3-TTS 1.7B (Apache-2.0) in VoiceStudio, copying a clip in
  `voices/` (made with Kokoro, Apache-2.0). `narrate.py` writes `assets/narration/<id>.wav` and `manifest.json`.
- The older OmniVoice profiles are non-commercial; only for personal use when asked. Only clone a real
  person's voice with their consent.

## VoiceStudio
- HTTP API at `http://127.0.0.1:3900`, not MCP. The app must be running. Schema: `/openapi.json`.
- Only generate and read. Ask before deleting, changing settings or installing models.
- 8 GB GPU: one model at a time (`music.py` unloads the speech models first).

## Sound
- Effects in `template/assets/sfx` (Pixabay Content License, see `CREDITS.md`).
- Music: ACE Music; commercial use allowed below USD 500,000 annual revenue.
- Aim the mix at -16 to -14 LUFS:
  `ffmpeg -i renders/video.mp4 -vn -af ebur128=peak=true -f null -`


