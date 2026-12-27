#!/usr/bin/env python3
"""Turn scenes.json into per-scene narration audio, scene lengths and word timings."""
import argparse, difflib, hashlib, json, pathlib, re, subprocess, sys, urllib.request, uuid

API = "http://127.0.0.1:3900"
SKILL = pathlib.Path(__file__).resolve().parent.parent
VOICES = json.loads((SKILL / "voices.json").read_text())


def post(path, fields, files):
    """POST multipart/form-data and return the response body."""
    boundary = uuid.uuid4().hex
    body = b""
    for name, value in fields.items():
        body += f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n'.encode()
    for name, file in files.items():
        body += (f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"; filename="{file.name}"\r\n'
                 "Content-Type: audio/wav\r\n\r\n").encode() + file.read_bytes() + b"\r\n"
    body += f"--{boundary}--\r\n".encode()
    req = urllib.request.Request(API + path, data=body,
                                 headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    with urllib.request.urlopen(req, timeout=900) as res:
        return res.read()


def norm(word):
    return re.sub(r"\W", "", word).lower()


def align(script, heard, seconds):
    """Give each script word a start and end, taken from what speech recognition heard."""
    words = script.split()
    times = [None] * len(words)
    matcher = difflib.SequenceMatcher(a=[norm(w) for w in words], b=[norm(h["word"]) for h in heard],
                                      autojunk=False)
    for a, b, size in matcher.get_matching_blocks():
        for i in range(size):
            times[a + i] = (heard[b + i]["start"], heard[b + i]["end"])
    matched = sum(t is not None for t in times)
    if matched < 0.7 * len(words):
        print(f"  warning: only {matched}/{len(words)} words recognised; listen to this take", file=sys.stderr)
    # Spread unrecognised runs evenly between their recognised neighbours.
    i = 0
    while i < len(words):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(words) and times[j] is None:
            j += 1
        start = times[i - 1][1] if i else 0.0
        step = ((times[j][0] if j < len(words) else seconds) - start) / (j - i)
        for k in range(i, j):
            times[k] = (start + step * (k - i), start + step * (k - i + 1))
        i = j
    return [{"id": f"w{n}", "text": w, "start": round(s, 3), "end": round(e, 3)}
            for n, (w, (s, e)) in enumerate(zip(words, times))]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scenes")
    parser.add_argument("--voice", choices=sorted(VOICES), default="female")
    args = parser.parse_args()
    scenes = json.loads(pathlib.Path(args.scenes).read_text())
    out = pathlib.Path("assets/narration")
    out.mkdir(parents=True, exist_ok=True)
    manifest_path = out / "manifest.json"
    old = {}
    if manifest_path.exists():
        old = {s["id"]: s for s in json.loads(manifest_path.read_text())}
    manifest = []
    for scene in scenes:
        sid, text = scene["id"], scene["text"]
        if not re.fullmatch(r"[\w-]+", sid):
            sys.exit(f"bad scene id: {sid!r}")
        voice, seed = VOICES[scene.get("voice", args.voice)], scene.get("seed", 42)
        ref = SKILL / voice["ref"]
        key = hashlib.sha256(json.dumps([text, voice, seed]).encode() + ref.read_bytes()).hexdigest()
        audio = out / f"{sid}.wav"
        if old.get(sid, {}).get("key") == key and audio.exists():
            manifest.append(old[sid])
            print(f"{sid}: unchanged")
            continue
        audio.write_bytes(post("/generate", {"text": text, "engine": voice["engine"], "seed": seed,
                                             "ref_text": voice["ref_text"], "effect_preset": "raw"},
                               {"ref_audio": ref}))
        seconds = float(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(audio)]))
        heard = json.loads(post("/v1/audio/transcriptions",
                                {"model": "whisper-1", "response_format": "verbose_json",
                                 "timestamp_granularities[]": "word"}, {"file": audio}))
        found = heard.get("words") or [w for s in heard.get("segments", []) for w in s.get("words", [])]
        manifest.append({"id": sid, "key": key, "audio": f"assets/narration/{sid}.wav",
                         "duration": round(seconds, 3), "words": align(text, found, seconds)})
        manifest_path.write_text(json.dumps(manifest, indent=2))
        print(f"{sid}: {seconds:.2f}s, {len(found)} words heard")
    manifest_path.write_text(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
