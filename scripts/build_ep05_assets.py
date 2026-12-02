#!/usr/bin/env python3
"""
Episode 05 ("Hilang dalam Dekapan Semeru — Part 2") Unified Asset & Audio Pipeline:
1) Slices `public/audio/episodes/ep05/custom/narration.wav` cleanly around 83.25s (Dead Silence climax)
2) Loudness normalizes to -16 LUFS & generates `campfire_crackle.mp3` + `tent_zipper.mp3`
3) Resizes 4 new 9:16 backgrounds -> WebP (1080x1920) in `public/images/ep05/`
4) Flood-fill cuts 2 new transparent Wayang puppets (`char_sar.webp`, `char_warga.webp`)
5) Writes `src/episodes/ep05/timings.json` and `src/episodes/ep05/story.json`
"""

import json
import subprocess
from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
RAW_WAV = ROOT / "public" / "audio" / "episodes" / "ep05" / "custom" / "narration.wav"
EP_AUDIO_DIR = ROOT / "public" / "audio" / "episodes" / "ep05"
SFX_DIR = ROOT / "public" / "audio" / "sfx"
RAW_IMG_DIR = ROOT / "public" / "images" / "ep05" / "raw"
OUT_IMG_DIR = ROOT / "public" / "images" / "ep05"
EP_SRC_DIR = ROOT / "src" / "episodes" / "ep05"

FPS = 30
COLD_OPEN_FRAMES = 60
DEAD_SILENCE_FRAMES = 15
CLIMAX_SPLIT_SEC = 83.25
OUTRO_TAIL_FRAMES = 36


def run_ffmpeg(args: list[str]) -> None:
    res = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args], capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg failed: {res.stderr}")


def probe_duration(path: Path) -> float:
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


def generate_sfx() -> None:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    specs = {
        "campfire_crackle.mp3": [
            "-f", "lavfi", "-i",
            "anoisesrc=color=brown:duration=10,lowpass=f=700,tremolo=f=6.5:d=0.5,volume=0.35",
            "-c:a", "libmp3lame", "-b:a", "128k",
        ],
        "tent_zipper.mp3": [
            "-f", "lavfi", "-i",
            "anoisesrc=color=white:duration=1.2,bandpass=f=2400:w=900,aeval='val(0)*sin(2*PI*38*t)^2':c=same,volume=0.65",
            "-af", "afade=t=in:st=0:d=0.1,afade=t=out:st=0.9:d=0.3",
            "-c:a", "libmp3lame", "-b:a", "128k",
        ],
    }
    for name, args in specs.items():
        out = SFX_DIR / name
        if not out.exists():
            run_ffmpeg([*args, str(out)])
            print(f"[SFX] Generated {name}")


def process_audio() -> None:
    EP_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    EP_SRC_DIR.mkdir(parents=True, exist_ok=True)

    p1 = EP_AUDIO_DIR / "narration_part1.mp3"
    p2 = EP_AUDIO_DIR / "narration_part2.mp3"

    run_ffmpeg(["-i", str(RAW_WAV), "-ss", "0", "-to", f"{CLIMAX_SPLIT_SEC:.3f}", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "libmp3lame", "-b:a", "160k", str(p1)])
    run_ffmpeg(["-i", str(RAW_WAV), "-ss", f"{CLIMAX_SPLIT_SEC:.3f}", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "libmp3lame", "-b:a", "160k", str(p2)])

    d1 = probe_duration(p1)
    d2 = probe_duration(p2)
    p1_start = COLD_OPEN_FRAMES
    ds_start = p1_start + round(d1 * FPS)
    p2_start = ds_start + DEAD_SILENCE_FRAMES
    total_frames = p2_start + round(d2 * FPS) + OUTRO_TAIL_FRAMES

    timings = {
        "fps": FPS,
        "coldOpenFrames": COLD_OPEN_FRAMES,
        "climaxSplitSec": CLIMAX_SPLIT_SEC,
        "deadSilenceFrames": DEAD_SILENCE_FRAMES,
        "deadSilenceStartFrame": ds_start,
        "outroTailFrames": OUTRO_TAIL_FRAMES,
        "totalFrames": total_frames,
        "totalDurationSec": round(total_frames / FPS, 3),
        "part1": {"audioFile": "audio/episodes/ep05/narration_part1.mp3", "startFrame": p1_start, "durationSec": round(d1, 3)},
        "part2": {"audioFile": "audio/episodes/ep05/narration_part2.mp3", "startFrame": p2_start, "durationSec": round(d2, 3)},
    }
    (EP_SRC_DIR / "timings.json").write_text(json.dumps(timings, indent=2), encoding="utf-8")

    story = {
        "episodeId": "ep05",
        "compositionId": "Ep05SemeruPart2",
        "title": "HILANG DI DEKAPAN SEMERU",
        "subtitle": "PART 2 • PENCARIAN DI KABUT KALIMATI",
        "category": "Carita Harita • Kisah Nyata Pendakian",
        "fps": FPS,
        "coldOpen": {
            "warningLabel": "CARITA HARITA • PART 2",
            "hookLine": "Berminggu-minggu Tim SAR menyisir Semeru... tak satu pun jejak ditemukan.",
            "subHint": "Hingga suara langkah berhenti tepat di depan tenda...",
        },
    }
    (EP_SRC_DIR / "story.json").write_text(json.dumps(story, indent=2), encoding="utf-8")
    print(f"[AUDIO] part1={d1:.2f}s part2={d2:.2f}s total={total_frames}f ({total_frames/FPS:.2f}s)")


def flood_fill_cutout(im: Image.Image, threshold: int = 228) -> Image.Image:
    im.thumbnail((1100, 1100), Image.Resampling.LANCZOS)
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    bg_mask = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def is_bg(r: int, g: int, b: int) -> bool:
        mx, mn = max(r, g, b), min(r, g, b)
        return mn >= threshold and (mx - mn) <= 22

    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx] and is_bg(*px[x, y][:3]):
                visited[idx] = bg_mask[idx] = 1
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx] and is_bg(*px[x, y][:3]):
                visited[idx] = bg_mask[idx] = 1
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx] and is_bg(*px[nx, ny][:3]):
                    visited[idx] = bg_mask[idx] = 1
                    q.append((nx, ny))

    alpha = Image.new("L", (w, h), 255)
    apx = alpha.load()
    for y in range(h):
        row = y * w
        for x in range(w):
            if bg_mask[row + x]:
                apx[x, y] = 0
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    rgba.putalpha(alpha)
    bbox = rgba.getbbox()
    return rgba.crop(bbox) if bbox else rgba


def process_images() -> None:
    OUT_IMG_DIR.mkdir(parents=True, exist_ok=True)
    bg_map = {
        "bg_pos_kalimati.jpg": "bg_pos_kalimati.webp",
        "bg_sar_search.jpg": "bg_sar_search.webp",
        "bg_tent_interiorbg_tent_interior.jpg": "bg_tent_interior.webp",
        "bg_empty_camp_night.jpg": "bg_empty_camp_night.webp",
    }
    for src_name, dst_name in bg_map.items():
        im = Image.open(RAW_IMG_DIR / src_name).convert("RGB")
        tw, th = 1080, 1920
        sr, tr = im.width / im.height, tw / th
        if abs(sr - tr) > 0.01:
            if sr > tr:
                nw = int(im.height * tr)
                im = im.crop(((im.width - nw) // 2, 0, (im.width + nw) // 2, im.height))
            else:
                nh = int(im.width / tr)
                im = im.crop((0, (im.height - nh) // 2, im.width, (im.height + nh) // 2))
        im.resize((tw, th), Image.Resampling.LANCZOS).save(OUT_IMG_DIR / dst_name, "WEBP", quality=86, method=6)
        print(f"[BG] {dst_name} ({(OUT_IMG_DIR/dst_name).stat().st_size//1024} KB)")

    for char_name in ("char_sar.jpg", "char_warga.jpg"):
        cut = flood_fill_cutout(Image.open(RAW_IMG_DIR / char_name))
        dst = OUT_IMG_DIR / f"{Path(char_name).stem}.webp"
        cut.save(dst, "WEBP", quality=90, method=6)
        print(f"[CHAR] {dst.name} ({cut.width}x{cut.height}, {dst.stat().st_size//1024} KB)")


if __name__ == "__main__":
    generate_sfx()
    process_audio()
    process_images()
    print("EP05_ASSETS_READY")
