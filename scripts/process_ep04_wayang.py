#!/usr/bin/env python3
"""
Process Episode 04 raw Versi A assets:
1) Resize & optimize 6 clean 9:16 diorama backgrounds -> WebP (1080x1920)
2) Flood-fill remove solid white background from 4 tactile felt character cutouts
   with smooth anti-aliased edge feathering -> transparent WebP puppets for Wayang animation!
"""

from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "public" / "images" / "ep04" / "raw"
OUT_DIR = ROOT / "public" / "images" / "ep04"


def process_backgrounds() -> None:
    for src in sorted(RAW_DIR.glob("bg_*.jpg")):
        im = Image.open(src).convert("RGB")
        # Center-crop to exact 9:16 if needed, then resize to 1080x1920
        tw, th = 1080, 1920
        src_ratio = im.width / im.height
        tgt_ratio = tw / th
        if abs(src_ratio - tgt_ratio) > 0.01:
            if src_ratio > tgt_ratio:
                new_w = int(im.height * tgt_ratio)
                left = (im.width - new_w) // 2
                im = im.crop((left, 0, left + new_w, im.height))
            else:
                new_h = int(im.width / tgt_ratio)
                top = (im.height - new_h) // 2
                im = im.crop((0, top, im.width, top + new_h))
        im = im.resize((tw, th), Image.Resampling.LANCZOS)
        dst = OUT_DIR / f"{src.stem}.webp"
        im.save(dst, "WEBP", quality=86, method=6)
        print(f"[BG] {dst.name} ({dst.stat().st_size // 1024} KB)")


def flood_fill_remove_white_bg(im: Image.Image, threshold: int = 232) -> Image.Image:
    """
    Remove outer connected near-white background via BFS flood-fill from image borders,
    preserving any light tones inside the character, with soft anti-aliased alpha edge.
    """
    # Downscale working image first for fast, crisp processing (~1100px max dim)
    im.thumbnail((1100, 1100), Image.Resampling.LANCZOS)
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    visited = bytearray(w * h)
    bg_mask = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def is_bg_pixel(r: int, g: int, b: int) -> bool:
        # Near-white or very light neutral gray paper backdrop
        mx = max(r, g, b)
        mn = min(r, g, b)
        return mn >= threshold and (mx - mn) <= 22

    # Seed BFS from all 4 borders
    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx]:
                r, g, b, _ = px[x, y]
                if is_bg_pixel(r, g, b):
                    visited[idx] = 1
                    bg_mask[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx]:
                r, g, b, _ = px[x, y]
                if is_bg_pixel(r, g, b):
                    visited[idx] = 1
                    bg_mask[idx] = 1
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx]:
                    r, g, b, _ = px[nx, ny]
                    if is_bg_pixel(r, g, b):
                        visited[idx] = 1
                        bg_mask[idx] = 1
                        q.append((nx, ny))

    # Build alpha channel: 0 for bg, 255 for fg, slight blur to feather edge cleanly
    alpha = Image.new("L", (w, h), 255)
    apx = alpha.load()
    for y in range(h):
        row = y * w
        for x in range(w):
            if bg_mask[row + x]:
                apx[x, y] = 0

    # Erode 1px + slight smooth to eliminate white halo fringe
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    rgba.putalpha(alpha)

    # Auto-crop to bounding box of non-transparent pixels
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    return rgba


def process_characters() -> None:
    for src in sorted(RAW_DIR.glob("char_*.jpg")):
        im = Image.open(src)
        cutout = flood_fill_remove_white_bg(im, threshold=228)
        dst = OUT_DIR / f"{src.stem}.webp"
        cutout.save(dst, "WEBP", quality=90, method=6)
        print(f"[CHAR] {dst.name} ({cutout.width}x{cutout.height}, {dst.stat().st_size // 1024} KB)")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    process_backgrounds()
    process_characters()
    print("WAYANG_ASSETS_READY")


if __name__ == "__main__":
    main()
