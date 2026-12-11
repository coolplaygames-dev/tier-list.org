#!/usr/bin/env python3
"""Generate the raster brand assets from code, so they can be rebuilt.

    python3 scripts/make-assets.py

Outputs public/og.png (1200x630) and public/apple-touch-icon.png (180x180).
The SVG favicon is hand-written and checked in.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

BG = (10, 11, 15)
SURFACE = (18, 20, 28)
SURFACE_2 = (23, 26, 35)
BORDER = (38, 42, 54)
FG = (243, 245, 249)
MUTED = (154, 163, 180)
MUTED_2 = (115, 124, 141)
ACCENT = (200, 247, 81)
TIERS = {
    "S": (255, 90, 95),
    "A": (255, 159, 67),
    "B": (255, 217, 61),
    "C": (76, 217, 123),
    "D": (74, 168, 255),
    "F": (139, 147, 167),
}


def font(size: int, bold: bool = False):
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/Library/Fonts/Arial.ttf",
    ]
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size)
        except OSError:
            continue
    return ImageFont.load_default()


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def chip(draw, x, y, label, color, width, height=34):
    rounded(draw, (x, y, x + width, y + height), 7, SURFACE_2, BORDER, 1)
    draw.rectangle((x + 1, y + 8, x + 5, y + height - 8), fill=color)
    draw.text((x + 14, y + 7), label, font=font(16, True), fill=FG)


def build_og():
    image = Image.new("RGB", (1200, 630), BG)
    draw = ImageDraw.Draw(image)
    # Quiet grid: enough texture to read as a designed card, not a gradient.
    for x in range(0, 1200, 40):
        draw.line((x, 0, x, 630), fill=(16, 18, 24), width=1)
    for y in range(0, 630, 40):
        draw.line((0, y, 1200, y), fill=(16, 18, 24), width=1)

    draw.text((64, 58), "TIER LIST  /  FREE MAKER", font=font(17, True), fill=ACCENT)
    draw.text((64, 108), "Rank anything.", font=font(64, True), fill=FG)
    draw.text((64, 184), "Settle everything.", font=font(64, True), fill=FG)
    draw.text(
        (64, 282),
        "Drag items into S through F, compare a dated\nstarter board with live votes, then share a\nlink or export a clean PNG.",
        font=font(23),
        fill=MUTED,
        spacing=10,
    )
    rounded(draw, (64, 414, 264, 462), 10, ACCENT)
    draw.text((92, 426), "Make a tier list", font=font(18, True), fill=BG)
    rounded(draw, (280, 414, 448, 462), 10, SURFACE, BORDER, 1)
    draw.text((304, 426), "Browse boards", font=font(18, True), fill=FG)
    draw.text((64, 520), "tier-list.org  ·  no sign-up  ·  1400px PNG", font=font(16), fill=MUTED_2)

    # Board card
    left, top, right, bottom = 636, 92, 1136, 552
    rounded(draw, (left, top, right, bottom), 18, SURFACE, BORDER, 1)
    draw.text((left + 24, top + 22), "STARTER + COMMUNITY", font=font(13, True), fill=MUTED_2)
    rows = [
        ("S", ["Neuvillette", "Furina"]),
        ("A", ["Kazuha", "Nahida", "Zhongli"]),
        ("B", ["Hu Tao", "Bennett"]),
        ("C", ["Diluc"]),
        ("F", ["Amber"]),
    ]
    y = top + 62
    for tier, items in rows:
        height = 78
        draw.rectangle((left + 18, y, right - 18, y + height), fill=SURFACE_2)
        color = TIERS[tier]
        draw.rectangle((left + 18, y, left + 92, y + height), fill=color)
        draw.text((left + 48, y + 21), tier, font=font(32, True), fill=BG)
        x = left + 112
        for item in items:
            width = 26 + len(item) * 9
            chip(draw, x, y + 22, item, color, width)
            x += width + 8
        y += height + 4

    image.save(PUBLIC / "og.png", "PNG", optimize=True)


def build_icon():
    size = 180
    image = Image.new("RGB", (size, size), BG)
    draw = ImageDraw.Draw(image)
    rounded(draw, (0, 0, size, size), 40, BG)
    bars = [("S", 34, 150, 30), ("A", 34, 104, 30), ("C", 34, 70, 30)]
    y = 42
    for tier, width, _, height in bars:
        draw.rounded_rectangle((34, y, 34 + width, y + height), radius=8, fill=TIERS[tier])
        y += height + 14
    draw.ellipse((132, 118, 150, 136), fill=ACCENT)
    image.save(PUBLIC / "apple-touch-icon.png", "PNG", optimize=True)


if __name__ == "__main__":
    PUBLIC.mkdir(parents=True, exist_ok=True)
    build_og()
    build_icon()
    print("wrote public/og.png and public/apple-touch-icon.png")
