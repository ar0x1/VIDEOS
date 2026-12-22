#!/usr/bin/env python3
"""Side-by-side contact sheet: reference frames (top row) vs our frames (bottom row).

usage: compare.py OUT.jpg --refs a.jpg b.jpg c.jpg --ours x.jpg y.jpg z.jpg [--title "stickman"]
Any input may also be VIDEO@SECONDS (e.g. src/abc.mp4@12.5); the frame is pulled with ffmpeg.
"""
import argparse, subprocess, tempfile, os
from PIL import Image, ImageDraw, ImageFont

CELL_H = 640  # every cell is scaled to this height, width keeps the aspect


def load(spec, tmp):
    if "@" in spec and not os.path.exists(spec):
        path, t = spec.rsplit("@", 1)
        out = os.path.join(tmp, f"f{abs(hash(spec))}.png")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", t, "-i", path, "-frames:v", "1", out], check=True)
        spec = out
    im = Image.open(spec).convert("RGB")
    return im.resize((round(im.width * CELL_H / im.height), CELL_H), Image.LANCZOS)


def font(size):
    for f in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/Helvetica.ttc"):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--refs", nargs="+", required=True)
    ap.add_argument("--ours", nargs="+", required=True)
    ap.add_argument("--title", default="")
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        rows = [[load(s, tmp) for s in a.refs], [load(s, tmp) for s in a.ours]]
    gap, label_w, head = 12, 150, 70 if a.title else 0
    w = label_w + max(sum(i.width for i in r) + gap * (len(r) - 1) for r in rows) + gap
    h = head + 2 * CELL_H + 3 * gap
    sheet = Image.new("RGB", (w, h), (18, 18, 22))
    d = ImageDraw.Draw(sheet)
    if a.title:
        d.text((gap, 14), a.title, fill=(255, 255, 255), font=font(40))
    for ri, (row, name) in enumerate(zip(rows, ("REF", "OURS"))):
        y = head + gap + ri * (CELL_H + gap)
        d.text((gap, y + CELL_H // 2 - 20), name, fill=(255, 210, 60) if ri else (150, 200, 255), font=font(38))
        x = label_w
        for im in row:
            sheet.paste(im, (x, y))
            x += im.width + gap
    sheet.save(a.out, quality=88)
    print(a.out, sheet.size)


if __name__ == "__main__":
    main()
