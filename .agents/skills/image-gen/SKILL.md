---
name: image-gen
description: Generate still images (backgrounds, textures, illustrations, collage pieces) with FLUX schnell on the user's GB10 over HTTPS. Use when a video needs still artwork that does not exist. Characters that must move are drawn as vectors instead.
---

# Image generation

Self-hosted ComfyUI on the user's GB10, reached at `COMFY_API_URL`.
FLUX.1 schnell, Apache-2.0: commercial use allowed.

```bash
python3 ../.agents/skills/image-gen/scripts/image.py "flat vector illustration of ..." -o assets/images/name.png
```

Options: `--width`, `--height` (default 1344x768), `--seed`.

- `COMFY_API_URL` and `COMFY_API_TOKEN` come from the environment or `~/.config/animator/comfy.env`.
  Never print the token, copy it into a project or commit it.
- Prompts leave this laptop for a personal server. Do not put confidential or work material in them
  without asking.
- One style sentence, reused word for word in every prompt of a video, keeps images consistent. Vary
  only the subject. Characters will still differ between images: this model cannot edit from a reference.
- Text in generated images is unreliable; draw words in HTML.
- Look at every image before using it.
- Do not use the Qwen-Image workflows on that server: research licence, no commercial use.
- Only image generation is exposed. A failure with HTTP 502 usually means ComfyUI is down or busy.

## Cut-out props
A cut-out can only slide, scale or bounce; for anything that must act, use vector parts (see `explainer-video`).
To keep a picture consistent, generate it once and reuse it. Ask for it "isolated on a plain
pure white background, no text", save to `assets/images/raw/`, then from the project folder run
`../.venv/bin/python ../.agents/skills/image-gen/scripts/cutout.py` (writes transparent PNGs to
`assets/images/`). Avoid words like "website" in prompts; they tend to add garbled lettering.
