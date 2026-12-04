#!/usr/bin/env python3
"""
Episode 06 ("Hilang dalam Dekapan Semeru — Part 3 / Tamat") Asset & Audio Pipeline:
1) Slices `public/audio/episodes/ep06/custom/narration.wav` cleanly around 53.65s (Dead Silence climax)
2) Loudness normalizes to -16 LUFS & synthesizes `candle_draft.mp3` + `morning_birds.mp3`
3) Resizes all 15 unique 9:16 backgrounds (`bg01`..`bg15`) -> WebP (1080x1920)
4) Flood-fill cuts 4 new transparent whole-body Wayang puppets (`char_arif_sit`, `char_marsandi_sit`, `char_jelangkung`, `char_daing_spirit`)
5) Writes `src/episodes/ep06/timings.json` and `src/episodes/ep06/story.json`
"""

import json
import subprocess
from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
RAW_WAV = ROOT / "public" / "audio" / "episodes" / "ep06" / "custom" / "narration.wav"
EP_AUDIO_DIR = ROOT / "public" / "audio" / "episodes" / "ep06"
SFX_DIR = ROOT / "public" / "audio" / "sfx"
RAW_IMG_DIR = ROOT / "public" / "images" / "ep06" / "raw"
OUT_IMG_DIR = ROOT / "public" / "images" / "ep06"
EP_SRC_DIR = ROOT / "src" / "episodes" / "ep06"

import argparse

FPS = 30
COLD_OPEN_FRAMES = 60
DEAD_SILENCE_FRAMES = 15
CLIMAX_SPLIT_SEC = 59.40
OUTRO_TAIL_FRAMES = 42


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
        "candle_draft.mp3": [
            "-f", "lavfi", "-i",
            "anoisesrc=color=pink:duration=2.4,lowpass=f=650,highpass=f=120,aeval='val(0)*exp(-1.4*t)':c=same,volume=0.72",
            "-af", "afade=t=in:st=0:d=0.12,afade=t=out:st=1.8:d=0.6",
            "-c:a", "libmp3lame", "-b:a", "128k",
        ],
        "dawn_calm.mp3": [
            "-f", "lavfi", "-i",
            "aevalsrc='0.14*sin(2*PI*220*t)*exp(-0.2*t)+0.10*sin(2*PI*330*t)*exp(-0.18*t)+0.06*sin(2*PI*440*t)*exp(-0.22*t)':s=44100:d=8",
            "-af", "afade=t=in:st=0:d=1.2,afade=t=out:st=6.0:d=2.0,lowpass=f=1200",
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
        "part1": {"audioFile": "audio/episodes/ep06/narration_part1.mp3", "startFrame": p1_start, "durationSec": round(d1, 3)},
        "part2": {"audioFile": "audio/episodes/ep06/narration_part2.mp3", "startFrame": p2_start, "durationSec": round(d2, 3)},
    }
    (EP_SRC_DIR / "timings.json").write_text(json.dumps(timings, indent=2), encoding="utf-8")

    story = {
        "episodeId": "ep06",
        "compositionId": "Ep06SemeruPart3",
        "title": "HILANG DI DEKAPAN SEMERU",
        "subtitle": "PART 3 (TAMAT) • JAWABAN DI LUAR NALAR",
        "category": "Carita Harita • Kisah Nyata Pendakian",
        "fps": FPS,
        "coldOpen": {
            "warningLabel": "CARITA HARITA • PART 3 (TAMAT)",
            "hookLine": "Dalam ritual terakhir... boneka kayu itu menyebut pakaian terakhir Bang Daing dengan tepat.",
            "subHint": "Jawaban yang meruntuhkan seluruh harapan...",
        },
    }
    (EP_SRC_DIR / "story.json").write_text(json.dumps(story, indent=2), encoding="utf-8")
    print(f"[AUDIO] part1={d1:.2f}s part2={d2:.2f}s total={total_frames}f ({total_frames/FPS:.2f}s)")


def flood_fill_cutout(im: Image.Image, threshold: int = 226) -> Image.Image:
    im.thumbnail((1100, 1100), Image.Resampling.LANCZOS)
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    bg_mask = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def is_bg(r: int, g: int, b: int) -> bool:
        mx, mn = max(r, g, b), min(r, g, b)
        return mn >= threshold and (mx - mn) <= 24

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
    for src in sorted(RAW_IMG_DIR.glob("bg*.jpg")):
        im = Image.open(src).convert("RGB")
        tw, th = 1080, 1920
        sr, tr = im.width / im.height, tw / th
        if abs(sr - tr) > 0.01:
            if sr > tr:
                nw = int(im.height * tr)
                im = im.crop(((im.width - nw) // 2, 0, (im.width + nw) // 2, im.height))
            else:
                nh = int(im.width / tr)
                im = im.crop((0, (im.height - nh) // 2, im.width, (im.height + nh) // 2))
        dst = OUT_IMG_DIR / f"{src.stem}.webp"
        im.resize((tw, th), Image.Resampling.LANCZOS).save(dst, "WEBP", quality=86, method=6)
        print(f"[BG] {dst.name} ({dst.stat().st_size // 1024} KB)")

    for src in sorted(RAW_IMG_DIR.glob("char_*.jpg")):
        cut = flood_fill_cutout(Image.open(src))
        dst = OUT_IMG_DIR / f"{src.stem}.webp"
        cut.save(dst, "WEBP", quality=90, method=6)
        print(f"[CHAR] {dst.name} ({cut.width}x{cut.height}, {dst.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio-only", action="store_true")
    args = parser.parse_args()
    generate_sfx()
    process_audio()
    if not args.audio_only:
        process_images()
    print("EP06_ASSETS_READY")
