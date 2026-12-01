#!/usr/bin/env python3
"""카테고리 3D 아이콘 파일럿 생성기 (OpenRouter / gemini-2.5-flash-image).

사용: python build/gen-icon-pilot.py [--limit N]
결과: images/icons/cat-XX.png + build/art-probe/icon-cost.json
"""
import base64
import json
import os
import pathlib
import re
import threading
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "images" / "icons"
OUT.mkdir(parents=True, exist_ok=True)
MODEL = "google/gemini-2.5-flash-image"

CATS = [
    ("cat01", "a sleek briefcase"),
    ("cat02", "a classical government building with columns"),
    ("cat03", "a graduation cap"),
    ("cat04", "a military helmet"),
    ("cat05", "a smartphone with a heart notification"),
    ("cat06", "a friendly robot head"),
    ("cat07", "a crystal ball"),
    ("cat08", "a flying saucer UFO"),
    ("cat09", "a wrench and screwdriver crossed"),
    ("cat10", "a game controller"),
]

STYLE = (
    "3D isometric app icon, subject: {subject}. Glossy glass and brushed metal, "
    "neon cyan #22d3ee and magenta #e879f9 rim light, deep navy #0b1220 rounded-square tile background, "
    "soft volumetric studio glow, subtle reflections, centered composition, generous padding, "
    "premium dark-mode mobile app icon, no text, no letters, no numbers, no logo, square 1:1."
)


def load_key() -> str:
    key = os.environ.get("OPENROUTER_API_KEY")
    if key:
        return key.strip()
    env = pathlib.Path(r"D:\workspace\.env")
    for line in env.read_text(encoding="utf-8", errors="ignore").splitlines():
        if line.strip().startswith("OPENROUTER_API_KEY"):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise SystemExit("OPENROUTER_API_KEY not found")


KEY = load_key()
lock = threading.Lock()
costs = []


def gen(slug: str, subject: str) -> None:
    body = {
        "model": MODEL,
        "messages": [{"role": "user", "content": STYLE.format(subject=subject)}],
        "modalities": ["image", "text"],
        "usage": {"include": True},
    }
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/chat/completions",
        data=json.dumps(body).encode(),
        headers={"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"},
    )
    try:
        resp = json.load(urllib.request.urlopen(req, timeout=240))
    except Exception as e:  # pragma: no cover
        with lock:
            print(f"{slug} FAILED {type(e).__name__}: {e}")
        return
    usage = resp.get("usage") or {}
    imgs = resp["choices"][0]["message"].get("images") or []
    if not imgs:
        with lock:
            print(f"{slug} no image")
        return
    m = re.match(r"data:image/(\w+);base64,(.*)", imgs[0]["image_url"]["url"], re.S)
    path = OUT / f"{slug}.png"
    path.write_bytes(base64.b64decode(m.group(2)))
    with lock:
        costs.append({"slug": slug, "cost": usage.get("cost"), "bytes": path.stat().st_size})
        print(f"{slug} ok ${usage.get('cost')} {path.stat().st_size}B")


threads = [threading.Thread(target=gen, args=c) for c in CATS]
for t in threads:
    t.start()
for t in threads:
    t.join()

total = sum(c["cost"] or 0 for c in costs)
print(f"TOTAL images={len(costs)} cost=${total:.4f}")
(ROOT / "build" / "art-probe" / "icon-cost.json").write_text(json.dumps(costs, indent=2), encoding="utf-8")
