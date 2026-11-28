"""
Cinematic 24-Shot Sync Script for Episode 02 (`narration.wav`)
--------------------------------------------------------------
1. Synthesizes 8 tailored horror/commuter-train SFX via FFmpeg into `public/audio/sfx/`.
2. Cleanly splits & broadcast-normalizes `public/audio/episodes/ep02/custom/narration.wav`
   into two seamless parts around the exact climax dead-silence point (82.93s):
     - `narration_part1.mp3` (0.00s -> 82.93s)
     - `narration_part2.mp3` (82.93s -> end)
3. Writes `src/episodes/ep02/timings.json` with exact frame-locked totalDurationInFrames.
"""

import json
import math
import subprocess
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT_DIR / "public" / "audio" / "sfx"
EP02_AUDIO_DIR = ROOT_DIR / "public" / "audio" / "episodes" / "ep02"
EP02_WAV = EP02_AUDIO_DIR / "custom" / "narration.wav"
EP02_TIMINGS = ROOT_DIR / "src" / "episodes" / "ep02" / "timings.json"

FPS = 30
COLD_OPEN_FRAMES = 60
DEAD_SILENCE_FRAMES = 15
CLIMAX_SPLIT_SEC = 82.93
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


def ensure_ep02_sfx() -> None:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    print("[SFX] Generating 8 tailored Episode 02 cinematic SFX via FFmpeg...")

    # 1. footsteps_run.mp3 — rapid sprinting footsteps on wet concrete/floor (4.2s)
    p = SFX_DIR / "footsteps_run.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.85*exp(-38*mod(t,0.34))*sin(2*PI*145*mod(t,0.34))*lt(mod(t,0.34),0.12)':s=44100:d=4.2",
        "-f", "lavfi", "-i", "anoisesrc=color=pink:duration=4.2:amplitude=0.35",
        "-filter_complex",
        "[1:a]bandpass=f=1800:width_type=h:w=1200,tremolo=f=2.94:d=0.95,volume=0.45[splash];"
        "[0:a][splash]amix=inputs=2:normalize=0,aecho=0.8:0.7:40:0.2,volume=1.35[out]",
        "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 2. train_door_chime.mp3 — two-tone commuter train door chime + pneumatic air hiss (2.8s)
    p = SFX_DIR / "train_door_chime.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.45*exp(-3.5*t)*sin(2*PI*880*t)*lt(t,0.55)"
        "+0.45*exp(-3.5*max(t-0.55,0))*sin(2*PI*660*max(t-0.55,0))*gte(t,0.55)*lt(t,1.35)':s=44100:d=2.8",
        "-f", "lavfi", "-i", "anoisesrc=color=white:duration=2.8:amplitude=0.2",
        "-filter_complex",
        "[1:a]highpass=f=2400,lowpass=f=6800,afade=t=in:st=1.1:d=0.25,afade=t=out:st=1.7:d=0.9,volume=0.45[hiss];"
        "[0:a]aecho=0.8:0.75:60:0.25[bell];"
        "[bell][hiss]amix=inputs=2:normalize=0[out]",
        "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 3. light_flicker.mp3 — fluorescent tube electrical buzz + 2 sharp switch flickers (2.2s)
    p = SFX_DIR / "light_flicker.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.22*sin(2*PI*120*t)+0.10*sin(2*PI*360*t)"
        "+0.75*exp(-55*max(t-0.52,0))*sin(2*PI*2200*max(t-0.52,0))*gte(t,0.52)*lt(t,0.68)"
        "+0.75*exp(-55*max(t-1.22,0))*sin(2*PI*2100*max(t-1.22,0))*gte(t,1.22)*lt(t,1.38)':s=44100:d=2.2",
        "-af", "bandpass=f=900:width_type=h:w=1600,volume=1.3",
        "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 4. door_jammed.mp3 — metallic rattling handle yanks on locked train door (3.4s)
    p = SFX_DIR / "door_jammed.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.85*exp(-22*mod(t,0.42))*sin(2*PI*310*mod(t,0.42))*lt(mod(t,0.42),0.18)"
        "+0.40*exp(-30*mod(t,0.42))*sin(2*PI*890*mod(t,0.42))*lt(mod(t,0.42),0.12)':s=44100:d=3.4",
        "-af", "bandpass=f=480:width_type=h:w=520,aecho=0.8:0.7:35:0.25,afade=t=out:st=2.8:d=0.6,volume=1.35",
        "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 5. power_down.mp3 — electrical train blackout descending hum + heavy breaker clunk (3.2s)
    p = SFX_DIR / "power_down.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.9*exp(-26*t)*sin(2*PI*110*t)*lt(t,0.18)"
        "+0.42*exp(-0.85*t)*sin(2*PI*(260*exp(-0.9*t)+40)*t)':s=44100:d=3.2",
        "-af", "lowpass=f=850,aecho=0.8:0.82:75:0.3,afade=t=out:st=2.4:d=0.8,volume=1.35",
        "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 6. wet_footsteps.mp3 — eerie slow echoing wet shoe steps on steel floor (4.8s)
    p = SFX_DIR / "wet_footsteps.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.85*exp(-30*mod(t,0.95))*sin(2*PI*190*mod(t,0.95))*lt(mod(t,0.95),0.14)':s=44100:d=4.8",
        "-f", "lavfi", "-i", "anoisesrc=color=white:duration=4.8:amplitude=0.32",
        "-filter_complex",
        "[1:a]bandpass=f=2400:width_type=h:w=1400,tremolo=f=1.0526:d=0.98,volume=0.4[wet];"
        "[0:a][wet]amix=inputs=2:normalize=0,aecho=0.8:0.86:85:0.35,volume=1.45[out]",
        "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 7. door_slide_open.mp3 — pneumatic air hiss + hollow metallic sliding door opening (3.0s)
    p = SFX_DIR / "door_slide_open.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "anoisesrc=color=pink:duration=3.0:amplitude=0.35",
        "-f", "lavfi", "-i",
        "aevalsrc='0.28*sin(2*PI*(180+35*t)*t)*lt(t,2.2)':s=44100:d=3.0",
        "-filter_complex",
        "[0:a]highpass=f=1600,lowpass=f=5600,afade=t=in:st=0:d=0.15,afade=t=out:st=1.4:d=1.4,volume=0.55[air];"
        "[1:a]bandpass=f=320:width_type=h:w=240,afade=t=out:st=1.8:d=0.8,volume=0.75[slide];"
        "[air][slide]amix=inputs=2:normalize=0,aecho=0.8:0.8:55:0.25[out]",
        "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    # 8. clock_glitch.mp3 — sharp digital time-rewind static burst (1.4s)
    p = SFX_DIR / "clock_glitch.mp3"
    run_cmd([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i",
        "aevalsrc='0.45*exp(-3.5*t)*sin(2*PI*(1400-800*t)*t)*sin(2*PI*38*t)':s=44100:d=1.4",
        "-f", "lavfi", "-i", "anoisesrc=color=white:duration=1.4:amplitude=0.25",
        "-filter_complex",
        "[1:a]bandpass=f=3200:width_type=h:w=2200,afade=t=out:st=0.2:d=0.9,volume=0.55[st];"
        "[0:a][st]amix=inputs=2:normalize=0,volume=1.2[out]",
        "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "160k", str(p),
    ])

    print("[SFX] All 8 new Ep02 SFX generated.")


def sync_ep02_narration() -> None:
    if not EP02_WAV.exists():
        raise FileNotFoundError(f"Missing Ep02 narration.wav at {EP02_WAV}")

    # Remove old draft scene-*.mp3 so repo stays clean
    for old in EP02_AUDIO_DIR.glob("scene-*.mp3"):
        old.unlink()

    total_wav_sec = probe_duration(EP02_WAV)
    part1_mp3 = EP02_AUDIO_DIR / "narration_part1.mp3"
    part2_mp3 = EP02_AUDIO_DIR / "narration_part2.mp3"

    # Clean vocal loudness norm only (preserving authentic natural voice)
    clean_filter = "aresample=44100,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11"

    print(f"[AUDIO] Slicing narration_part1.mp3 (0.00s -> {CLIMAX_SPLIT_SEC:.2f}s)...")
    run_cmd([
        "ffmpeg", "-y",
        "-ss", "0", "-t", f"{CLIMAX_SPLIT_SEC:.3f}",
        "-i", str(EP02_WAV),
        "-af", clean_filter,
        "-c:a", "libmp3lame", "-b:a", "192k",
        str(part1_mp3),
    ])

    part2_dur_raw = total_wav_sec - CLIMAX_SPLIT_SEC
    print(f"[AUDIO] Slicing narration_part2.mp3 ({CLIMAX_SPLIT_SEC:.2f}s -> {total_wav_sec:.2f}s)...")
    run_cmd([
        "ffmpeg", "-y",
        "-ss", f"{CLIMAX_SPLIT_SEC:.3f}", "-t", f"{part2_dur_raw:.3f}",
        "-i", str(EP02_WAV),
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
        "episodeId": "ep02",
        "compositionId": "Ep02PenumpangGerbongTerakhir",
        "audioSource": "custom-full",
        "fps": FPS,
        "coldOpenFrames": COLD_OPEN_FRAMES,
        "deadSilenceFrames": DEAD_SILENCE_FRAMES,
        "climaxSplitSec": CLIMAX_SPLIT_SEC,
        "part1": {
            "audioFile": "audio/episodes/ep02/narration_part1.mp3",
            "startFrame": part1_start,
            "durationSeconds": round(part1_sec, 3),
            "durationInFrames": part1_frames,
        },
        "deadSilenceStartFrame": silence_start,
        "part2": {
            "audioFile": "audio/episodes/ep02/narration_part2.mp3",
            "startFrame": part2_start,
            "durationSeconds": round(part2_sec, 3),
            "durationInFrames": part2_frames,
        },
        "outroTailFrames": OUTRO_TAIL_FRAMES,
        "totalDurationInFrames": total_frames,
        "totalDurationSeconds": round(total_frames / FPS, 3),
    }

    EP02_TIMINGS.write_text(json.dumps(timings_payload, indent=2) + "\n", encoding="utf-8")
    print(
        f"[DONE] Wrote {EP02_TIMINGS} "
        f"(total: {total_frames} frames / {timings_payload['totalDurationSeconds']}s)"
    )


if __name__ == "__main__":
    ensure_ep02_sfx()
    sync_ep02_narration()
