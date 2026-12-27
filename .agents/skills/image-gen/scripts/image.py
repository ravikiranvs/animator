#!/usr/bin/env python3
"""Generate an image with FLUX schnell on the GB10's ComfyUI."""
import argparse, json, os, pathlib, random, sys, time, urllib.error, urllib.parse, urllib.request

CONFIG_FILE = pathlib.Path.home() / ".config/animator/comfy.env"
WORKFLOW = pathlib.Path(__file__).resolve().parent.parent / "flux-schnell.json"


def setting(name):
    """A value from the environment, else from the private config file."""
    value = os.environ.get(name)
    if not value and CONFIG_FILE.exists():
        for line in CONFIG_FILE.read_text().splitlines():
            if line.startswith(name + "="):
                value = line.split("=", 1)[1].strip()
    if not value:
        sys.exit(f"{name} is not set. Export it or put {name}=... in {CONFIG_FILE}")
    return value


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):  # never forward the token elsewhere
        return None


def call(path, body=None):
    req = urllib.request.Request(setting("COMFY_API_URL").rstrip("/") + path, data=None if body is None else json.dumps(body).encode(),
                                 headers={"Authorization": f"Bearer {setting('COMFY_API_TOKEN')}", "Content-Type": "application/json"})
    try:
        with urllib.request.build_opener(NoRedirect).open(req, timeout=120) as res:
            return res.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"{path.split('?')[0]}: HTTP {e.code} {e.read()[:300].decode(errors='replace')}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("prompt")
    parser.add_argument("-o", "--output", required=True, help="PNG file to write")
    parser.add_argument("--width", type=int, default=1344)
    parser.add_argument("--height", type=int, default=768)
    parser.add_argument("--seed", type=int)
    args = parser.parse_args()
    seed = random.randrange(2**32) if args.seed is None else args.seed
    wf = json.loads(WORKFLOW.read_text())
    wf["2"]["inputs"]["text"] = args.prompt
    wf["4"]["inputs"].update(width=args.width // 16 * 16, height=args.height // 16 * 16)
    wf["5"]["inputs"]["seed"] = seed
    started = time.monotonic()
    prompt_id = json.loads(call("/prompt", {"prompt": wf}))["prompt_id"]
    while time.monotonic() - started < 600:
        entry = json.loads(call(f"/history/{prompt_id}")).get(prompt_id)
        if entry:
            if entry.get("status", {}).get("status_str") == "error":
                sys.exit("ComfyUI failed: " + json.dumps(entry["status"].get("messages"))[:500])
            images = entry.get("outputs", {}).get("7", {}).get("images")
            if images:
                query = urllib.parse.urlencode({k: images[0].get(k, "") for k in ("filename", "subfolder", "type")})
                out = pathlib.Path(args.output)
                out.parent.mkdir(parents=True, exist_ok=True)
                out.write_bytes(call(f"/view?{query}"))
                print(f"{out} (seed {seed}, {time.monotonic() - started:.1f}s)")
                return
        time.sleep(1)
    sys.exit("timed out after 600 s")


if __name__ == "__main__":
    main()
