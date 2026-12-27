#!/usr/bin/env python3
"""Make the white background around each raw picture transparent and trim it."""
import pathlib
from PIL import Image, ImageDraw, ImageFilter

KEY = (255, 0, 255)
for raw in sorted(pathlib.Path("assets/images/raw").glob("*.png")):
    image = Image.open(raw).convert("RGB")
    filled = image.copy()
    w, h = image.size
    border = [(x, y) for x in range(0, w, 16) for y in (0, h - 1)]
    border += [(x, y) for y in range(0, h, 16) for x in (0, w - 1)]
    for seed in border:
        if min(filled.getpixel(seed)) > 225:
            ImageDraw.floodfill(filled, seed, KEY, thresh=28)
    alpha = Image.new("L", image.size, 255)
    alpha.putdata([0 if p == KEY else 255 for p in filled.getdata()])
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = image.convert("RGBA")
    out.putalpha(alpha)
    out = out.crop(alpha.getbbox())
    out.save(raw.parent.parent / raw.name)
    print(raw.stem, out.size)
