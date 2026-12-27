#!/usr/bin/env python3
"""DO NOT EDIT. Writes index.html from video.template, cast.js, scenes.js, scenes.json and the narration."""
import json, pathlib, subprocess, sys

os_path = pathlib.Path
GAP, TAIL = 0.7, 1.8
if not os_path("assets/narration/manifest.json").exists():
    sys.exit("No narration yet: run narrate.py scenes.json first.")
manifest = {m["id"]: m for m in json.loads(os_path("assets/narration/manifest.json").read_text())}
script = json.loads(os_path("scenes.json").read_text())
os_path("assets/mix").mkdir(parents=True, exist_ok=True)


def run(*args):
    return subprocess.check_output(args)


def level(source, target, lufs):
    run("ffmpeg", "-v", "error", "-y", "-i", source, "-af", f"loudnorm=I={lufs}:TP=-1.5:LRA=11", "-ar", "48000", target)


def length_of(path):
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path))


def clean(word):
    return "".join(c for c in word.lower() if c.isalnum())


def audio(ident, src, start, length, track, volume, extra=""):
    return (f'  <audio id="{ident}" class="clip" src="{src}" data-start="{start:.3f}" data-duration="{length:.3f}" '
            f'data-track-index="{track}" data-volume="{volume}"{extra}></audio>')


scenes, tags, sounds, t = {}, [], [], 0.0
for n, scene in enumerate(script):
    name = scene["id"]
    m = manifest[name]
    level(m["audio"], f"assets/mix/{name}.wav", -17)
    lead = 0.5 if n == 0 else GAP
    words = [[w["text"], round(t + lead + w["start"], 3)] for w in m["words"]]
    length = round(lead + m["duration"], 3)
    scenes[name] = {"start": round(t, 3), "length": length, "words": words}
    tags.append(audio(f"vo-{name}", f"assets/mix/{name}.wav", t + lead, m["duration"], 1, 1))
    if n:
        sounds.append(("whoosh", max(0, t - 0.3), 0.3))
    for effect, word in scene.get("sounds", []):
        hits = [at for text, at in words if clean(text).startswith(clean(word))]
        if not hits:
            sys.exit(f'scene "{name}": sound word "{word}" is not in the narration')
        sounds.append((effect, hits[0], 0.35))
    t += length
total = round(t + TAIL, 3)

if os_path("assets/music/bed.wav").exists():
    level("assets/music/bed.wav", "assets/mix/music.wav", -20)
    tags.append(audio("music", "assets/mix/music.wav", 0, min(total, length_of("assets/mix/music.wav")), 2, 0.15,
                      ' data-fade-in="0.5" data-fade-out="1.2"'))
ends = {}
for i, (effect, at, volume) in enumerate(sorted(sounds, key=lambda s: s[1])):
    path = f"assets/sfx/{effect}.mp3"
    dur = min(length_of(path), total - at)
    track = next(k for k in range(3, 20) if ends.get(k, 0) <= at)
    ends[track] = at + dur + 0.01
    tags.append(audio(f"sfx-{i}", path, at, dur, track, volume))

html = os_path("video.template").read_text()
html = html.replace("__TOTAL__", str(total)).replace("__AUDIO__", "\n".join(tags))
html = html.replace("__CAST__", os_path("cast.js").read_text()).replace("__SCENES__", os_path("scenes.js").read_text())
os_path("index.html").write_text(html.replace("__DATA__", json.dumps({"total": total, "scenes": scenes})))
print(f"index.html written: {total} s, {len(script)} scenes")
