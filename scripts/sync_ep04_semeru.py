#!/usr/bin/env python3
"""
Episode 04 ("Hilang dalam Dekapan Semeru — Part 1") Audio Sync & Mountain SFX Pipeline.
- Slices `public/audio/episodes/ep04/custom/narration.wav` cleanly around:
  1) Climax Dead Silence split at 105.55s (before "Begitu Arif selesai dan berbalik badan...")
  2) Cleanly removes accidental spoken "Jeda satu detik." (127.60s -> 130.10s) and replaces with 0.65s clean silence
- Loudness normalizes to broadcast -16 LUFS (`loudnorm=I=-16:TP=-1.5:LRA=11`)
- Synthesizes tailored mountain horror SFX (`mountain_wind.mp3`, `gravel_footsteps.mp3`, `distant_echo.mp3`)
- Writes `src/episodes/ep04/timings.json` and `src/episodes/ep04/story.json`
"""

import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW_WAV = ROOT / "public" / "audio" / "episodes" / "ep04" / "custom" / "narration.wav"
EP_AUDIO_DIR = ROOT / "public" / "audio" / "episodes" / "ep04"
SFX_DIR = ROOT / "public" / "audio" / "sfx"
EP_SRC_DIR = ROOT / "src" / "episodes" / "ep04"

FPS = 30
COLD_OPEN_FRAMES = 60          # 2.0s Cold Open Hook
DEAD_SILENCE_FRAMES = 15       # 0.5s Dead Silence before climax
CLIMAX_SPLIT_SEC = 105.55      # End of Bagian 6 ("...berubah dingin menusuk.")
JEDA_CUT_START = 127.55        # Before spoken "Jeda satu detik."
JEDA_CUT_END = 130.10          # After spoken "Jeda satu detik."
JEDA_REPLACE_SEC = 0.65        # Clean silent pause replacing spoken "Jeda satu detik."
OUTRO_TAIL_FRAMES = 36         # 1.2s calm fade-out tail


def run_ffmpeg(args: list[str]) -> None:
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg failed: {' '.join(cmd)}\n{res.stderr}")


def probe_duration(path: Path) -> float:
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


def generate_mountain_sfx() -> None:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    specs = {
        "mountain_wind.mp3": [
            "-f", "lavfi", "-i",
            "anoisesrc=color=pink:duration=12,lowpass=f=480,highpass=f=90,tremolo=f=0.22:d=0.65,volume=0.32",
            "-af", "afade=t=in:st=0:d=1.2,afade=t=out:st=10.5:d=1.5",
            "-c:a", "libmp3lame", "-b:a", "128k",
        ],
        "gravel_footsteps.mp3": [
            "-f", "lavfi", "-i",
            "anoisesrc=color=brown:duration=6,highpass=f=220,lowpass=f=1800,"
            "aeval='val(0)*max(0,sin(2*PI*1.35*t))^10':c=same,volume=0.55",
            "-c:a", "libmp3lame", "-b:a", "128k",
        ],
        "distant_echo.mp3": [
            "-f", "lavfi", "-i",
            "aevalsrc='0.22*sin(2*PI*195*t)*exp(-0.45*t)+0.14*sin(2*PI*292*t)*exp(-0.35*t)':s=44100:d=5",
            "-af", "aecho=0.8:0.88:320|640:0.45|0.25,lowpass=f=900",
            "-c:a", "libmp3lame", "-b:a", "128k",
        ],
    }
    for name, args in specs.items():
        out_path = SFX_DIR / name
        if not out_path.exists():
            run_ffmpeg([*args, str(out_path)])
            print(f"[SFX] Generated {name}")
        else:
            print(f"[SFX] Exists {name}")


def main() -> None:
    if not RAW_WAV.exists():
        raise FileNotFoundError(f"Missing raw narration: {RAW_WAV}")

    EP_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    EP_SRC_DIR.mkdir(parents=True, exist_ok=True)

    generate_mountain_sfx()

    part1_mp3 = EP_AUDIO_DIR / "narration_part1.mp3"
    part2_mp3 = EP_AUDIO_DIR / "narration_part2.mp3"

    # Part 1: 0.00 -> 105.55s
    run_ffmpeg([
        "-i", str(RAW_WAV),
        "-ss", "0", "-to", f"{CLIMAX_SPLIT_SEC:.3f}",
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:a", "libmp3lame", "-b:a", "160k",
        str(part1_mp3),
    ])

    # Part 2: (105.65 -> 127.55) + 0.65s clean silence + (130.10 -> end)
    # Cleanly strips out spoken "Jeda satu detik."
    filter_complex = (
        f"[0:a]atrim=start=105.65:end={JEDA_CUT_START:.3f},asetpts=PTS-STARTPTS[a1];"
        f"anullsrc=r=24000:cl=mono,atrim=duration={JEDA_REPLACE_SEC:.3f}[sil];"
        f"[0:a]atrim=start={JEDA_CUT_END:.3f},asetpts=PTS-STARTPTS[a2];"
        "[a1][sil][a2]concat=n=3:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11[out]"
    )
    run_ffmpeg([
        "-i", str(RAW_WAV),
        "-filter_complex", filter_complex,
        "-map", "[out]",
        "-c:a", "libmp3lame", "-b:a", "160k",
        str(part2_mp3),
    ])

    dur1 = probe_duration(part1_mp3)
    dur2 = probe_duration(part2_mp3)

    part1_start = COLD_OPEN_FRAMES
    dead_silence_start = part1_start + round(dur1 * FPS)
    part2_start = dead_silence_start + DEAD_SILENCE_FRAMES
    total_frames = part2_start + round(dur2 * FPS) + OUTRO_TAIL_FRAMES

    timings = {
        "fps": FPS,
        "coldOpenFrames": COLD_OPEN_FRAMES,
        "climaxSplitSec": CLIMAX_SPLIT_SEC,
        "deadSilenceFrames": DEAD_SILENCE_FRAMES,
        "deadSilenceStartFrame": dead_silence_start,
        "outroTailFrames": OUTRO_TAIL_FRAMES,
        "totalFrames": total_frames,
        "totalDurationSec": round(total_frames / FPS, 3),
        "part1": {
            "audioFile": "audio/episodes/ep04/narration_part1.mp3",
            "startFrame": part1_start,
            "durationSec": round(dur1, 3),
        },
        "part2": {
            "audioFile": "audio/episodes/ep04/narration_part2.mp3",
            "startFrame": part2_start,
            "durationSec": round(dur2, 3),
        },
    }

    (EP_SRC_DIR / "timings.json").write_text(json.dumps(timings, indent=2), encoding="utf-8")

    story = {
        "episodeId": "ep04",
        "compositionId": "Ep04SemeruPart1",
        "title": "HILANG DI DEKAPAN SEMERU",
        "subtitle": "PART 1 • DUA MENIT DI KABUT",
        "category": "Carita Harita • Kisah Nyata Pendakian",
        "fps": FPS,
        "coldOpen": {
            "warningLabel": "CARITA HARITA • PART 1",
            "hookLine": "Cuma dua menit membelakangi jalur... sahabatnya raib ditelan kabut Semeru.",
            "subHint": "Kisah nyata pendakian Gunung Semeru, 2001...",
        },
    }
    (EP_SRC_DIR / "story.json").write_text(json.dumps(story, indent=2), encoding="utf-8")

    print(f"SYNC_OK part1={dur1:.2f}s part2={dur2:.2f}s total={total_frames}f ({total_frames/FPS:.2f}s)")


if __name__ == "__main__":
    main()
