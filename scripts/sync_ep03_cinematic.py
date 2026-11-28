"""
Cinematic 25-Shot Sync Script for Episode 03 ("Rekaman CCTV Shift Malam")
-------------------------------------------------------------------------
1. Synthesizes 7 tailored minimarket/CCTV SFX via FFmpeg into `public/audio/sfx/`.
2. Cleanly splits & broadcast-normalizes `public/audio/episodes/ep03/custom/narration.wav`
   at the exact climax dead-silence point (98.91s) into:
     - `narration_part1.mp3` (0.00s -> 98.91s)
     - `narration_part2.mp3` (98.91s -> 137.77s)
3. Writes `src/episodes/ep03/timings.json` and `src/episodes/ep03/story.json`.
"""

import json
import math
import subprocess
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT_DIR / "public" / "audio" / "sfx"
EP03_AUDIO_DIR = ROOT_DIR / "public" / "audio" / "episodes" / "ep03"
EP03_WAV = EP03_AUDIO_DIR / "custom" / "narration.wav"
EP03_SRC_DIR = ROOT_DIR / "src" / "episodes" / "ep03"
EP03_TIMINGS = EP03_SRC_DIR / "timings.json"
EP03_STORY = EP03_SRC_DIR / "story.json"

FPS = 30
COLD_OPEN_FRAMES = 60
DEAD_SILENCE_FRAMES = 15
CLIMAX_SPLIT_SEC = 98.91
OUTRO_TAIL_FRAMES = 30


def run_cmd(cmd: list[str]) -> str:
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg failed: {' '.join(cmd)}\n{res.stderr}")
    return res.stdout.strip()


def probe_duration(path: Path) -> float:
    return float(
        run_cmd(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(path),
            ]
        )
    )


def ensure_ep03_sfx() -> None:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    print("[SFX] Generating 7 tailored Episode 03 minimarket/CCTV SFX via FFmpeg...")

    # 1. cctv_static.mp3 — analog CCTV CRT static burst + subtle hum (2.4s)
    p = SFX_DIR / "cctv_static.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "anoisesrc=color=white:duration=2.4:amplitude=0.28",
        "-f", "lavfi", "-i", "sine=frequency=100:duration=2.4",
        "-filter_complex",
        "[0:a]bandpass=f=2600:width_type=h:w=3200,tremolo=f=14:d=0.65,afade=t=in:st=0:d=0.08,afade=t=out:st=1.9:d=0.5[st];"
        "[1:a]volume=0.12[hm];"
        "[st][hm]amix=inputs=2:normalize=0,volume=1.1[out]",
        "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 2. cctv_beep.mp3 — sharp low-fi security monitor alert double-beep (1.6s)
    p = SFX_DIR / "cctv_beep.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.48*sin(2*PI*1480*t)*lt(t,0.14)+0.48*sin(2*PI*1480*t)*gte(t,0.24)*lt(t,0.40)':s=44100:d=1.6",
        "-af", "bandpass=f=1500:width_type=h:w=600,aecho=0.8:0.7:45:0.2",
        "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 3. fridge_hum.mp3 — cold minimarket beverage chiller electric hum (12s loopable)
    p = SFX_DIR / "fridge_hum.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "sine=frequency=100:duration=12",
        "-f", "lavfi", "-i", "sine=frequency=200:duration=12",
        "-f", "lavfi", "-i", "anoisesrc=color=brown:duration=12:amplitude=0.08",
        "-filter_complex",
        "[0:a]volume=0.22[s1];[1:a]volume=0.08[s2];[2:a]lowpass=f=320[n];"
        "[s1][s2][n]amix=inputs=3:normalize=0,afade=t=in:st=0:d=0.8,afade=t=out:st=11.2:d=0.8[out]",
        "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 4. slow_footsteps.mp3 — cautious creeping footsteps on tile floor (6.0s)
    p = SFX_DIR / "slow_footsteps.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.72*exp(-34*mod(t,0.88))*sin(2*PI*185*mod(t,0.88))*lt(mod(t,0.88),0.12)':s=44100:d=6.0",
        "-af", "bandpass=f=340:width_type=h:w=420,aecho=0.8:0.78:60:0.25,volume=1.35",
        "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 5. water_drip.mp3 — eerie echoing dark water drops onto ceramic floor (5.5s)
    p = SFX_DIR / "water_drip.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.78*exp(-22*mod(t,1.35))*sin(2*PI*(620+980*mod(t,1.35))*mod(t,1.35))*lt(mod(t,1.35),0.14)':s=44100:d=5.5",
        "-af", "bandpass=f=1100:width_type=h:w=900,aecho=0.8:0.86:95:0.38,volume=1.4",
        "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 6. paper_rustle.mp3 — crisp old newspaper unfolding rustle (2.0s)
    p = SFX_DIR / "paper_rustle.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "anoisesrc=color=pink:duration=2.0:amplitude=0.32",
        "-af", "highpass=f=1800,lowpass=f=6800,tremolo=f=4.5:d=0.75,afade=t=in:st=0:d=0.15,afade=t=out:st=1.4:d=0.6",
        "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 7. clock_tick.mp3 — quiet late-night digital/wall clock pulse (3.0s)
    p = SFX_DIR / "clock_tick.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.65*exp(-65*mod(t,1.0))*sin(2*PI*1600*mod(t,1.0))*lt(mod(t,1.0),0.05)':s=44100:d=3.0",
        "-af", "aecho=0.8:0.7:50:0.18,volume=1.1",
        "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    print("[SFX] All 7 new Ep03 SFX generated.")


def sync_ep03_narration() -> None:
    if not EP03_WAV.exists():
        raise FileNotFoundError(f"Missing Ep03 narration.wav at {EP03_WAV}")

    EP03_SRC_DIR.mkdir(parents=True, exist_ok=True)
    total_wav_sec = probe_duration(EP03_WAV)
    part1_mp3 = EP03_AUDIO_DIR / "narration_part1.mp3"
    part2_mp3 = EP03_AUDIO_DIR / "narration_part2.mp3"

    clean_filter = "aresample=44100,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11"

    print(f"[AUDIO] Slicing Ep03 narration_part1.mp3 (0.00s -> {CLIMAX_SPLIT_SEC:.2f}s)...")
    run_cmd([
        "ffmpeg", "-y",
        "-ss", "0", "-t", f"{CLIMAX_SPLIT_SEC:.3f}",
        "-i", str(EP03_WAV),
        "-af", clean_filter,
        "-c:a", "libmp3lame", "-b:a", "192k",
        str(part1_mp3),
    ])

    part2_dur_raw = total_wav_sec - CLIMAX_SPLIT_SEC
    print(f"[AUDIO] Slicing Ep03 narration_part2.mp3 ({CLIMAX_SPLIT_SEC:.2f}s -> {total_wav_sec:.2f}s)...")
    run_cmd([
        "ffmpeg", "-y",
        "-ss", f"{CLIMAX_SPLIT_SEC:.3f}", "-t", f"{part2_dur_raw:.3f}",
        "-i", str(EP03_WAV),
        "-af", clean_filter,
        "-c:a", "libmp3lame", "-b:a", "192k",
        str(part2_mp3),
    ])

    part1_sec = probe_duration(part1_mp3)
    part2_sec = probe_duration(part2_mp3)
    part1_frames = round(part1_sec * FPS)
    part2_frames = math.ceil(part2_sec * FPS)

    part1_start = COLD_OPEN_FRAMES
    silence_start = part1_start + part1_frames
    part2_start = silence_start + DEAD_SILENCE_FRAMES
    total_frames = part2_start + part2_frames + OUTRO_TAIL_FRAMES

    timings_payload = {
        "episodeId": "ep03",
        "compositionId": "Ep03RekamanCctvShiftMalam",
        "audioSource": "custom-full",
        "fps": FPS,
        "coldOpenFrames": COLD_OPEN_FRAMES,
        "deadSilenceFrames": DEAD_SILENCE_FRAMES,
        "climaxSplitSec": CLIMAX_SPLIT_SEC,
        "part1": {
            "audioFile": "audio/episodes/ep03/narration_part1.mp3",
            "startFrame": part1_start,
            "durationSeconds": round(part1_sec, 3),
            "durationInFrames": part1_frames,
        },
        "deadSilenceStartFrame": silence_start,
        "part2": {
            "audioFile": "audio/episodes/ep03/narration_part2.mp3",
            "startFrame": part2_start,
            "durationSeconds": round(part2_sec, 3),
            "durationInFrames": part2_frames,
        },
        "outroTailFrames": OUTRO_TAIL_FRAMES,
        "totalDurationInFrames": total_frames,
        "totalDurationSeconds": round(total_frames / FPS, 3),
    }

    story_payload = {
        "episodeId": "ep03",
        "compositionId": "Ep03RekamanCctvShiftMalam",
        "title": "REKAMAN CCTV SHIFT MALAM",
        "category": "Creepypasta • Riddle Horror",
        "fps": FPS,
        "coldOpen": {
            "warningLabel": "PERINGATAN SHIFT MALAM",
            "hookLine": "Kalau CCTV menampilkan dirimu di kasir... jangan pernah menoleh.",
            "subHint": "Cek dulu apakah kameranya masih menyala..."
        }
    }

    EP03_TIMINGS.write_text(json.dumps(timings_payload, indent=2) + "\n", encoding="utf-8")
    EP03_STORY.write_text(json.dumps(story_payload, indent=2) + "\n", encoding="utf-8")
    print(
        f"[DONE] Wrote {EP03_TIMINGS} "
        f"(total: {total_frames} frames / {timings_payload['totalDurationSeconds']}s)"
    )


if __name__ == "__main__":
    ensure_ep03_sfx()
    sync_ep03_narration()
