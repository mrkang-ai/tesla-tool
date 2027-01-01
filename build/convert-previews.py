#!/usr/bin/env python3
"""Convert captured PNG previews in build/tmp-previews/ to optimized 640x400 WebP in images/previews/."""
import os
from pathlib import Path
from PIL import Image

ROOT = Path.cwd()
TMP_DIR = ROOT / "build" / "tmp-previews"
OUT_DIR = ROOT / "images" / "previews"
OUT_DIR.mkdir(parents=True, exist_ok=True)

TARGET_SIZE = (640, 400)
QUALITY = 80

pngs = sorted(TMP_DIR.glob("*.png"))
total_in = 0
total_out = 0

for p in pngs:
    out_path = OUT_DIR / f"{p.stem}.webp"
    total_in += p.stat().st_size
    with Image.open(p) as im:
        im = im.convert("RGB")
        if im.size != TARGET_SIZE:
            im = im.resize(TARGET_SIZE, Image.Resampling.LANCZOS)
        im.save(out_path, "WEBP", quality=QUALITY, method=6)
    total_out += out_path.stat().st_size

print(f"Converted {len(pngs)} PNG -> WebP")
print(f"Input total:  {total_in / 1024 / 1024:.2f} MB")
print(f"Output total: {total_out / 1024 / 1024:.2f} MB")
print(f"Average WebP: {(total_out / max(1, len(pngs))) / 1024:.1f} KB")
