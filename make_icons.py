#!/usr/bin/env python3
"""Generate Momentum app icons (dark tile, green mark)."""
from PIL import Image, ImageDraw, ImageFont
import os

BASE = os.path.dirname(os.path.abspath(__file__))
BG = (14, 17, 22, 255)
ACC = (111, 227, 111, 255)


def make(size, path):
    img = Image.new("RGBA", (size, size), BG)
    d = ImageDraw.Draw(img)
    # rounded-corner mask
    r = int(size * 0.22)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=255)

    # three ascending bars = momentum
    bw = int(size * 0.13)
    gap = int(size * 0.09)
    total = bw * 3 + gap * 2
    x0 = (size - total) // 2
    base = int(size * 0.74)
    heights = [0.22, 0.36, 0.50]
    for i, h in enumerate(heights):
        hh = int(size * h)
        x = x0 + i * (bw + gap)
        d.rounded_rectangle([x, base - hh, x + bw, base], radius=int(bw * 0.35), fill=ACC)

    img.putalpha(mask)
    img.save(path, "PNG")


for s in (180, 192, 512):
    make(s, os.path.join(BASE, f"icon-{s}.png"))
print("icons written:", sorted(f for f in os.listdir(BASE) if f.startswith("icon-")))
