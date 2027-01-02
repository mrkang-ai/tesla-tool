#!/usr/bin/env python3
"""Convert build/tmp-covers/*.png to crisp ultra-lightweight WebP in images/previews/."""
from pathlib import Path
from PIL import Image

ROOT = Path.cwd()
TMP_DIR = ROOT / "build" / "tmp-covers"
OUT_DIR = ROOT / "images" / "previews"
OUT_DIR.mkdir(parents=True, exist_ok=True)

pngs = sorted(TMP_DIR.glob("*.png"))
total_out = 0
for p in pngs:
    out_path = OUT_DIR / f"{p.stem}.webp"
    with Image.open(p) as im:
        im = im.convert("RGB")
        if im.size != (640, 400):
            im = im.resize((640, 400), Image.Resampling.LANCZOS)
        im.save(out_path, "WEBP", quality=84, method=6)
    total_out += out_path.stat().st_size

print(f"Converted {len(pngs)} editorial covers -> WebP")
print(f"Total size: {total_out / 1024 / 1024:.2f} MB (avg {(total_out / max(1, len(pngs))) / 1024:.1f} KB)")
