#!/usr/bin/env python3
"""Make background music with VoiceStudio's ACE Music: music.py "description" [--seconds 45]. Takes a few minutes."""
import argparse, json, pathlib, urllib.error, urllib.request

B = "http://127.0.0.1:3900"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("description")
parser.add_argument("--seconds", type=int, default=45)
args = parser.parse_args()


def call(path, data=None, method=None):
    req = urllib.request.Request(B + path, data=data, method=method, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=900) as res:
        return res.read()


for model in json.loads(call("/model/loaded"))["models"]:  # one model at a time on an 8 GB GPU
    if model.get("unloadable"):
        try:
            call(f"/model/unload/{model['id']}", method="POST")
        except urllib.error.HTTPError as e:
            print(f"could not unload {model['id']}: HTTP {e.code}")
body = {"prompt": f"instrumental, {args.description}, no vocals", "lyrics": "[instrumental]",
        "duration": args.seconds, "seed": 5}
reply = json.loads(call("/api/music/generate", json.dumps(body).encode()))
out = pathlib.Path("assets/music/bed.wav")
out.parent.mkdir(parents=True, exist_ok=True)
out.write_bytes(call(reply["audio_url"]))
print(out)
