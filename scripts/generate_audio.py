"""
Audio & Timing Generator for Horror Shorts 2.5D (Dark Paper Cut)
----------------------------------------------------------------
Supports 3 audio sources:
  1. `--source auto` (default):
     - If `public/audio/episodes/<ep>/custom/narration.wav` exists -> slices & syncs it (`custom-full`).
     - Else if individual `scene-*.wav` exist in `custom/` -> uses them (`custom-scenes`).
     - Else -> synthesizes draft Indonesian voiceovers via `edge-tts` (`tts`).
  2. `--source custom-full`:
     - Reads 1 full recording `public/audio/episodes/<ep>/custom/narration.wav`.
     - If `custom/cuts.json` exists (`[{"start": 0.0, "end": 14.2}, ...]`), uses exact cut timestamps.
     - Otherwise automatically detects the `N-1` longest silence gaps between scenes using FFmpeg `silencedetect`
       (when recording, pause ~1.5s between each scene!).
     - Processes each slice (`--fx none` by default to keep authentic human voice + clean loudness norm,
       or `--fx horror` for subtle pitch/reverb).
  3. `--source custom-scenes`:
     - Reads individual `<scene_id>.wav` or `scene-01.wav` files from `custom/`.
  4. `--source tts`:
     - Synthesizes voiceovers per scene via `edge-tts` (`id-ID-ArdiNeural`) + FFmpeg horror voice.

Always probes exact durations via `ffprobe`, generates missing SFX placeholders in `public/audio/sfx/`,
and writes `src/episodes/<ep>/timings.json` so Remotion visuals stay 100% synced!
"""

import argparse
import asyncio
import json
import math
import re
import subprocess
import tempfile
from pathlib import Path

import edge_tts


ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_VOICE = "id-ID-GadisNeural"
DEFAULT_RATE = "-5%"
DEFAULT_PITCH = "-2Hz"
DEFAULT_FPS = 30


def run_cmd(cmd: list[str], capture_stderr: bool = False) -> str:
    result = subprocess.run(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    if result.returncode != 0:
        raise RuntimeError(
            f"Command failed ({result.returncode}): {' '.join(cmd)}\nSTDERR:\n{result.stderr}"
        )
    return result.stderr if capture_stderr else result.stdout.strip()


def probe_duration_seconds(audio_path: Path) -> float:
    out = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(audio_path),
        ]
    )
    return float(out)


async def synthesize_edge_tts(
    text: str,
    voice: str,
    rate: str,
    pitch: str,
    out_path: Path,
    retries: int = 3,
) -> None:
    last_err: Exception | None = None
    for attempt in range(1, retries + 1):
        try:
            communicate = edge_tts.Communicate(
                text=text,
                voice=voice,
                rate=rate,
                pitch=pitch,
            )
            await communicate.save(str(out_path))
            return
        except Exception as err:
            last_err = err
            if attempt < retries:
                print(f"[TTS] Attempt {attempt}/{retries} failed ({err}). Retrying in 2s...")
                await asyncio.sleep(2.0)
    assert last_err is not None
    raise last_err


def split_storyteller_segments(narration: str) -> list[tuple[str, float]]:
    """
    Split a scene's narration into natural spoken phrases while preserving dramatic pauses:
    - Ellipsis (...) -> 0.42s suspense beat
    - Period / Question / Exclamation -> standard sentence breath pause
    """
    # Split after ellipsis OR sentence-ending punctuation
    tokens = re.split(r"(\.\.\.|[.!?]+)\s*", narration.strip())
    segments: list[tuple[str, float]] = []
    i = 0
    while i < len(tokens):
        text_part = tokens[i].strip()
        punct = tokens[i + 1].strip() if i + 1 < len(tokens) else ""
        i += 2
        if not text_part:
            continue
        combined = f"{text_part}{punct}" if punct != "..." else f"{text_part}."
        pause_mult = 1.65 if punct == "..." else 1.0
        segments.append((combined, pause_mult))
    return segments if segments else [(narration.strip(), 1.0)]


async def synthesize_storyteller_scene(
    narration: str,
    voice: str,
    rate: str,
    pitch: str,
    sentence_pause_ms: int,
    tmp_dir: Path,
    scene_id: str,
    out_wav: Path,
) -> None:
    """
    Synthesize each sentence/phrase with native neural rate & pitch, trim dead edges,
    and stitch with natural human breathing pauses so narration feels alive and expressive.
    """
    segments = split_storyteller_segments(narration)
    if len(segments) == 1:
        seg_mp3 = tmp_dir / f"{scene_id}_seg0.mp3"
        await synthesize_edge_tts(segments[0][0], voice, rate, pitch, seg_mp3)
        run_cmd(["ffmpeg", "-y", "-i", str(seg_mp3), "-ar", "44100", "-ac", "1", str(out_wav)])
        return

    inputs: list[str] = []
    filter_parts: list[str] = []
    concat_labels: list[str] = []

    for seg_idx, (seg_text, pause_mult) in enumerate(segments):
        seg_mp3 = tmp_dir / f"{scene_id}_seg{seg_idx}.mp3"
        await synthesize_edge_tts(seg_text, voice, rate, pitch, seg_mp3)
        inputs += ["-i", str(seg_mp3)]

        # Trim tiny trailing silence from edge-tts, then insert natural pause after non-final segments
        is_last = seg_idx == len(segments) - 1
        pad_sec = 0.0 if is_last else max(0.08, (sentence_pause_ms / 1000.0) * pause_mult)
        if pad_sec > 0:
            filter_parts.append(
                f"[{seg_idx}:a]aresample=44100,aformat=channel_layouts=mono,"
                f"silenceremove=start_periods=1:start_threshold=-48dB:stop_periods=-1:stop_duration=0.12:stop_threshold=-48dB,"
                f"apad=pad_dur={pad_sec:.3f}[s{seg_idx}]"
            )
        else:
            filter_parts.append(
                f"[{seg_idx}:a]aresample=44100,aformat=channel_layouts=mono,"
                f"silenceremove=start_periods=1:start_threshold=-48dB:stop_periods=-1:stop_duration=0.15:stop_threshold=-48dB[s{seg_idx}]"
            )
        concat_labels.append(f"[s{seg_idx}]")

    filter_complex = ";".join(filter_parts) + f";{''.join(concat_labels)}concat=n={len(segments)}:v=0:a=1[out]"
    run_cmd(
        [
            "ffmpeg",
            "-y",
            *inputs,
            "-filter_complex",
            filter_complex,
            "-map",
            "[out]",
            "-ar",
            "44100",
            "-ac",
            "1",
            str(out_wav),
        ]
    )


def process_audio_clip(
    input_audio: Path,
    final_mp3: Path,
    fx_mode: str = "storyteller",
    pitch_shift_percent: float = -5.0,
    start_sec: float | None = None,
    end_sec: float | None = None,
) -> None:
    """
    Trim (if start_sec/end_sec provided), apply chosen vocal polish, normalize loudness (-16 LUFS),
    and output clean 192kbps MP3.
      - "storyteller": Clean, intimate, non-boomy studio vocal polish (zero echo, zero robotic pitch shift).
      - "none": Pure loudness normalization only (ideal for raw human .wav).
      - "horror": Legacy dark pitch-down + subtle echo.
    """
    if fx_mode == "storyteller":
        # Crisp, warm, non-boomy (anti-mendengung), silky de-essed storyteller polish
        filter_chain = (
            "aresample=44100,"
            "highpass=f=95,"
            "equalizer=f=240:t=q:w=1.4:g=-2.5,"
            "equalizer=f=3200:t=q:w=1.5:g=1.8,"
            "equalizer=f=6800:t=q:w=2.0:g=-1.6,"
            "acompressor=threshold=-20dB:ratio=2.4:attack=12:release=140:makeup=1.5,"
            "loudnorm=I=-16:TP=-1.5:LRA=9"
        )
    elif fx_mode == "horror":
        pitch_factor = 1.0 + (pitch_shift_percent / 100.0)
        tempo_comp = 1.0 / pitch_factor
        filter_chain = (
            f"aresample=44100,"
            f"asetrate={int(round(44100 * pitch_factor))},"
            f"aresample=44100,"
            f"atempo={tempo_comp:.5f},"
            f"highpass=f=65,"
            f"lowpass=f=8500,"
            f"aecho=0.8:0.88:42:0.16,"
            f"loudnorm=I=-16:TP=-1.5:LRA=11"
        )
    else:
        # Clean human voice mode: gentle rumble cleanup + broadcast loudness normalization
        filter_chain = (
            "aresample=44100,"
            "highpass=f=70,"
            "loudnorm=I=-16:TP=-1.5:LRA=11"
        )

    cmd = ["ffmpeg", "-y"]
    if start_sec is not None:
        cmd += ["-ss", f"{max(0.0, start_sec):.3f}"]
    cmd += ["-i", str(input_audio)]
    if start_sec is not None and end_sec is not None:
        duration = max(0.2, end_sec - start_sec)
        cmd += ["-t", f"{duration:.3f}"]

    cmd += [
        "-af",
        filter_chain,
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        str(final_mp3),
    ]
    run_cmd(cmd)


def detect_scene_splits_from_wav(
    wav_path: Path,
    num_scenes: int,
    silence_db: float = -35.0,
    min_silence_sec: float = 0.75,
) -> list[tuple[float, float]]:
    """
    Detect silence intervals in a single narration.wav file and choose the (num_scenes - 1)
    longest silences as scene split boundaries.
    """
    total_dur = probe_duration_seconds(wav_path)
    if num_scenes <= 1:
        return [(0.0, total_dur)]

    stderr = run_cmd(
        [
            "ffmpeg",
            "-i",
            str(wav_path),
            "-af",
            f"silencedetect=noise={silence_db}dB:d={min_silence_sec}",
            "-f",
            "null",
            "-",
        ],
        capture_stderr=True,
    )

    starts = [float(m) for m in re.findall(r"silence_start:\s*([0-9.]+)", stderr)]
    ends = [float(m) for m in re.findall(r"silence_end:\s*([0-9.]+)", stderr)]

    # Pair silence intervals, ignoring leading/trailing silences near the edges
    gaps: list[tuple[float, float, float]] = []  # (duration, midpoint, start)
    for s, e in zip(starts, ends):
        if s < 0.8 or e > total_dur - 0.8:
            continue
        dur = e - s
        mid = (s + e) / 2.0
        gaps.append((dur, mid, s))

    needed_splits = num_scenes - 1
    if len(gaps) < needed_splits:
        raise RuntimeError(
            f"Found only {len(gaps)} silence gaps (>={min_silence_sec}s at {silence_db}dB) in {wav_path.name}, "
            f"but need {needed_splits} gaps for {num_scenes} scenes. "
            f"Tip: pause ~1.5s between scenes, adjust --silence-db / --min-silence, "
            f"or provide explicit timestamps in {wav_path.parent / 'cuts.json'}."
        )

    # Pick the longest (num_scenes - 1) silence gaps, then sort chronologically
    chosen = sorted(
        sorted(gaps, key=lambda g: g[0], reverse=True)[:needed_splits],
        key=lambda g: g[1],
    )

    boundaries = [0.0] + [g[1] for g in chosen] + [total_dur]
    return [(boundaries[i], boundaries[i + 1]) for i in range(num_scenes)]


def ensure_placeholder_sfx(sfx_dir: Path, force: bool = False) -> None:
    """
    Generate procedural horror placeholder SFX using FFmpeg so Remotion previews
    without missing-file errors. Users can overwrite any file with real SFX anytime.
    """
    sfx_dir.mkdir(parents=True, exist_ok=True)

    required = {
        "ambient_dark.mp3",
        "bgm_horror.mp3",
        "knock.mp3",
        "heartbeat.mp3",
        "riser.mp3",
        "horror_boom.mp3",
        "rain_night.mp3",
        "phone_buzz.mp3",
        "door_creak.mp3",
        "train_ambience.mp3",
        "train_brake.mp3",
    }
    present = {p.name for p in sfx_dir.glob("*.mp3")}
    if required.issubset(present) and not force:
        print(f"[SFX] All {len(required)} SFX/BGM files already present in public/audio/sfx/. Skipping synthesis.")
        return

    print("[SFX] Ensuring procedural horror placeholder SFX via FFmpeg...")

    # 1. ambient_dark.mp3
    p = sfx_dir / "ambient_dark.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i", "anoisesrc=color=brown:duration=20:amplitude=0.14",
                "-f", "lavfi", "-i", "sine=frequency=52:duration=20",
                "-f", "lavfi", "-i", "sine=frequency=78:duration=20",
                "-filter_complex",
                "[0:a]lowpass=f=220,highpass=f=35[n];"
                "[1:a]volume=0.18,tremolo=f=0.22:d=0.45[s1];"
                "[2:a]volume=0.08,tremolo=f=0.15:d=0.6[s2];"
                "[n][s1][s2]amix=inputs=3:normalize=0,afade=t=in:st=0:d=1.2,afade=t=out:st=18.8:d=1.2,volume=0.85[out]",
                "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "160k", str(p),
            ]
        )

    # 2. knock.mp3
    p = sfx_dir / "knock.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i",
                "aevalsrc='0.95*exp(-28*t)*sin(2*PI*240*t)*lt(t,0.22)"
                "+0.95*exp(-28*max(t-0.55,0))*sin(2*PI*225*max(t-0.55,0))*gte(t,0.55)*lt(t,0.77)"
                "+1.0*exp(-24*max(t-1.10,0))*sin(2*PI*210*max(t-1.10,0))*gte(t,1.10)*lt(t,1.35)':s=44100:d=2.2",
                "-af", "bandpass=f=260:width_type=h:w=220,aecho=0.8:0.75:35:0.25,volume=1.6",
                "-c:a", "libmp3lame", "-b:a", "160k", str(p),
            ]
        )

    # 3. heartbeat.mp3
    p = sfx_dir / "heartbeat.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i",
                "aevalsrc='0.95*exp(-22*mod(t,0.95))*sin(2*PI*58*mod(t,0.95))*lt(mod(t,0.95),0.22)"
                "+0.70*exp(-26*max(mod(t,0.95)-0.23,0))*sin(2*PI*50*max(mod(t,0.95)-0.23,0))*gte(mod(t,0.95),0.23)*lt(mod(t,0.95),0.45)':s=44100:d=10.0",
                "-af", "lowpass=f=140,volume=1.5",
                "-c:a", "libmp3lame", "-b:a", "160k", str(p),
            ]
        )

    # 4. riser.mp3
    p = sfx_dir / "riser.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i",
                "aevalsrc='0.35*(t/6.0)*(t/6.0)*sin(2*PI*(65+240*(t/6.0)*(t/6.0))*t)':s=44100:d=6.0",
                "-f", "lavfi", "-i", "anoisesrc=color=pink:duration=6.0:amplitude=0.22",
                "-filter_complex",
                "[1:a]highpass=f=300,lowpass=f=2400,afade=t=in:st=0:d=5.8,volume=0.55[n];"
                "[0:a][n]amix=inputs=2:normalize=0,afade=t=out:st=5.85:d=0.15[out]",
                "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "160k", str(p),
            ]
        )

    # 5. horror_boom.mp3
    p = sfx_dir / "horror_boom.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i",
                "aevalsrc='0.95*exp(-1.7*t)*sin(2*PI*(95*exp(-1.4*t)+36)*t)"
                "+0.30*exp(-2.8*t)*sin(2*PI*193*t)':s=44100:d=3.5",
                "-f", "lavfi", "-i", "anoisesrc=color=brown:duration=3.5:amplitude=0.45",
                "-filter_complex",
                "[1:a]lowpass=f=450,afade=t=out:st=0.05:d=2.2[n];"
                "[0:a][n]amix=inputs=2:normalize=0,aecho=0.8:0.85:70:0.35,afade=t=out:st=2.8:d=0.7,volume=1.35[out]",
                "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", str(p),
            ]
        )

    # 6. rain_night.mp3 — soft cold night drizzle on windowpane (18s loopable)
    p = sfx_dir / "rain_night.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i", "anoisesrc=color=pink:duration=18:amplitude=0.12",
                "-af", "highpass=f=900,lowpass=f=4800,tremolo=f=0.35:d=0.25,afade=t=in:st=0:d=1,afade=t=out:st=17:d=1",
                "-c:a", "libmp3lame", "-b:a", "160k", str(p),
            ]
        )

    # 7. phone_buzz.mp3 — double vibrate buzz + crisp soft notification ping (1.8s)
    p = sfx_dir / "phone_buzz.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i",
                "aevalsrc='0.35*sin(2*PI*145*t)*lt(t,0.22)"
                "+0.35*sin(2*PI*145*t)*gte(t,0.34)*lt(t,0.56)"
                "+0.55*exp(-7*max(t-0.62,0))*sin(2*PI*1180*max(t-0.62,0))*gte(t,0.62)*lt(t,1.25)':s=44100:d=1.8",
                "-af", "aecho=0.8:0.7:45:0.2,volume=1.2",
                "-c:a", "libmp3lame", "-b:a", "160k", str(p),
            ]
        )

    # 8. door_creak.mp3 — slow eerie wooden hinge creak / cold whisper (2.6s)
    p = sfx_dir / "door_creak.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i",
                "aevalsrc='0.32*exp(-0.9*t)*sin(2*PI*(310+120*sin(2*PI*1.1*t))*t)*sin(2*PI*18*t)':s=44100:d=2.6",
                "-af", "bandpass=f=520:width_type=h:w=360,aecho=0.8:0.85:60:0.35,afade=t=in:st=0:d=0.2,afade=t=out:st=2.0:d=0.6,volume=1.4",
                "-c:a", "libmp3lame", "-b:a", "160k", str(p),
            ]
        )

    # 9. bgm_horror.mp3 — minimalist dark minor cello drone + sparse eerie piano pulse (24s loopable)
    p = sfx_dir / "bgm_horror.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i",
                "aevalsrc='0.22*sin(2*PI*55*t)*(0.7+0.3*sin(2*PI*0.12*t))"
                "+0.12*sin(2*PI*82.41*t)*(0.6+0.4*sin(2*PI*0.09*t+1))"
                "+0.16*exp(-2.2*mod(t,4.0))*sin(2*PI*220*mod(t,4.0))*lt(mod(t,4.0),3.2)"
                "+0.13*exp(-2.5*max(mod(t,8.0)-4.0,0))*sin(2*PI*233.08*max(mod(t,8.0)-4.0,0))*gte(mod(t,8.0),4.0)':s=44100:d=24.0",
                "-af", "lowpass=f=1200,highpass=f=40,aecho=0.8:0.88:95:0.32,afade=t=in:st=0:d=1.5,afade=t=out:st=22.5:d=1.5,volume=0.9",
                "-c:a", "libmp3lame", "-b:a", "160k", str(p),
            ]
        )

    # 10. train_ambience.mp3 — rhythmic nocturnal commuter train rail clack & low rumble (20s loopable)
    p = sfx_dir / "train_ambience.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i", "anoisesrc=color=brown:duration=20:amplitude=0.22",
                "-f", "lavfi", "-i",
                "aevalsrc='0.45*exp(-24*mod(t,1.15))*sin(2*PI*72*mod(t,1.15))*lt(mod(t,1.15),0.16)"
                "+0.35*exp(-26*max(mod(t,1.15)-0.18,0))*sin(2*PI*66*max(mod(t,1.15)-0.18,0))*gte(mod(t,1.15),0.18)*lt(mod(t,1.15),0.36)':s=44100:d=20.0",
                "-filter_complex",
                "[0:a]lowpass=f=280,highpass=f=45[rumble];"
                "[1:a]lowpass=f=180,volume=0.8[clack];"
                "[rumble][clack]amix=inputs=2:normalize=0,afade=t=in:st=0:d=1.0,afade=t=out:st=19.0:d=1.0[out]",
                "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "160k", str(p),
            ]
        )

    # 11. train_brake.mp3 — metallic emergency train brake screech + sub thud (3.2s)
    p = sfx_dir / "train_brake.mp3"
    if force or not p.exists():
        run_cmd(
            [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i",
                "aevalsrc='0.28*exp(-0.9*t)*sin(2*PI*(1650-420*t)*t)+0.16*exp(-1.1*t)*sin(2*PI*(2480-520*t)*t)+0.65*exp(-3.2*t)*sin(2*PI*58*t)':s=44100:d=3.2",
                "-af", "bandpass=f=1350:width_type=h:w=1400,aecho=0.8:0.75:50:0.25,afade=t=out:st=2.3:d=0.9,volume=1.1",
                "-c:a", "libmp3lame", "-b:a", "160k", str(p),
            ]
        )

    print("[SFX] All 11 placeholder SFX/BGM ready in public/audio/sfx/.")


async def generate_episode_audio(
    episode_id: str,
    source_mode: str = "auto",
    fx_mode: str = "auto",
    regenerate_sfx: bool = False,
    resume_tts: bool = False,
    silence_db: float = -35.0,
    min_silence_sec: float = 0.75,
) -> None:
    episode_src_dir = ROOT_DIR / "src" / "episodes" / episode_id
    story_path = episode_src_dir / "story.json"
    timings_path = episode_src_dir / "timings.json"
    audio_out_dir = ROOT_DIR / "public" / "audio" / "episodes" / episode_id
    custom_dir = audio_out_dir / "custom"
    sfx_dir = ROOT_DIR / "public" / "audio" / "sfx"

    if not story_path.exists():
        raise FileNotFoundError(f"story.json not found at {story_path}")

    story = json.loads(story_path.read_text(encoding="utf-8"))
    scenes = story["scenes"]
    fps = int(story.get("fps", DEFAULT_FPS))
    voice_cfg = story.get("voice", {})
    voice_name = voice_cfg.get("name", DEFAULT_VOICE)
    default_voice_rate = voice_cfg.get("rate", DEFAULT_RATE)
    default_voice_pitch = voice_cfg.get("pitch", DEFAULT_PITCH)
    default_voice_fx = voice_cfg.get("fxMode", "storyteller")
    pitch_shift = float(voice_cfg.get("pitchShiftPercent", -5.0))

    audio_out_dir.mkdir(parents=True, exist_ok=True)
    custom_dir.mkdir(parents=True, exist_ok=True)
    ensure_placeholder_sfx(sfx_dir, force=regenerate_sfx)

    full_wav = custom_dir / "narration.wav"
    cuts_json = custom_dir / "cuts.json"

    # Resolve source mode automatically if requested
    resolved_source = source_mode
    if source_mode == "auto":
        if full_wav.exists():
            resolved_source = "custom-full"
        elif any(custom_dir.glob("scene-*.wav")):
            resolved_source = "custom-scenes"
        else:
            resolved_source = "tts"

    # Resolve FX mode: storyteller polish for TTS, clean loudness norm for custom WAV
    resolved_fx = fx_mode
    if fx_mode == "auto":
        resolved_fx = default_voice_fx if resolved_source == "tts" else "none"

    print(f"[AUDIO] Episode={episode_id} | Source={resolved_source} | FX={resolved_fx} | Scenes={len(scenes)}")

    # Prepare split ranges if using custom-full narration.wav
    split_ranges: list[tuple[float, float]] | None = None
    if resolved_source == "custom-full":
        if not full_wav.exists():
            raise FileNotFoundError(
                f"Expected custom narration file at: {full_wav}\n"
                f"Save your recorded .wav there and re-run."
            )
        if cuts_json.exists():
            cuts_data = json.loads(cuts_json.read_text(encoding="utf-8"))
            if len(cuts_data) != len(scenes):
                raise ValueError(f"cuts.json has {len(cuts_data)} entries, expected {len(scenes)}")
            split_ranges = [(float(c["start"]), float(c["end"])) for c in cuts_data]
            print(f"[CUSTOM-WAV] Using explicit timestamps from {cuts_json.name}")
        else:
            split_ranges = detect_scene_splits_from_wav(
                full_wav,
                num_scenes=len(scenes),
                silence_db=silence_db,
                min_silence_sec=min_silence_sec,
            )
            print("[CUSTOM-WAV] Auto-detected scene splits via FFmpeg silencedetect:")
            for i, (s, e) in enumerate(split_ranges):
                print(f"  Scene {i + 1}: {s:.2f}s -> {e:.2f}s ({e - s:.2f}s)")

    timings_scenes = []
    current_start_frame = 0

    with tempfile.TemporaryDirectory() as tmp_dir_str:
        tmp_dir = Path(tmp_dir_str)

        for idx, scene in enumerate(scenes):
            scene_id = scene["id"]
            narration = scene["narration"]
            dead_silence_frames = int(scene.get("deadSilenceFrames", 0))
            tail_padding_frames = int(scene.get("tailPaddingFrames", 15))
            transition_after_frames = int(scene.get("transitionAfterFrames", 0))

            final_mp3 = audio_out_dir / f"{scene_id}.mp3"

            if resolved_source == "custom-full" and split_ranges is not None:
                start_sec, end_sec = split_ranges[idx]
                print(f"[CUSTOM-WAV] ({idx + 1}/{len(scenes)}) Slicing {scene_id} ({start_sec:.2f}s - {end_sec:.2f}s)...")
                process_audio_clip(
                    full_wav,
                    final_mp3,
                    fx_mode=resolved_fx,
                    pitch_shift_percent=pitch_shift,
                    start_sec=start_sec,
                    end_sec=end_sec,
                )
            elif resolved_source == "custom-scenes":
                candidates = [
                    custom_dir / f"{scene_id}.wav",
                    custom_dir / f"scene-{idx + 1:02d}.wav",
                ]
                src_wav = next((c for c in candidates if c.exists()), None)
                if src_wav is None:
                    raise FileNotFoundError(
                        f"Missing custom WAV for {scene_id}. Expected one of: {[c.name for c in candidates]}"
                    )
                print(f"[CUSTOM-WAV] ({idx + 1}/{len(scenes)}) Processing {src_wav.name} -> {final_mp3.name}")
                process_audio_clip(
                    src_wav,
                    final_mp3,
                    fx_mode=resolved_fx,
                    pitch_shift_percent=pitch_shift,
                )
            else:
                if resume_tts and final_mp3.exists() and final_mp3.stat().st_size > 1000:
                    print(f"[TTS] ({idx + 1}/{len(scenes)}) Reusing existing {final_mp3.name}")
                else:
                    scene_rate = scene.get("voiceRate", default_voice_rate)
                    scene_pitch = scene.get("voicePitch", default_voice_pitch)
                    pause_ms = int(scene.get("sentencePauseMs", 250))
                    stitched_wav = tmp_dir / f"{scene_id}_stitched.wav"
                    print(
                        f"[TTS] ({idx + 1}/{len(scenes)}) Synthesizing {scene_id} "
                        f"({voice_name}, rate={scene_rate}, pitch={scene_pitch}, pause={pause_ms}ms)..."
                    )
                    await synthesize_storyteller_scene(
                        narration=narration,
                        voice=voice_name,
                        rate=scene_rate,
                        pitch=scene_pitch,
                        sentence_pause_ms=pause_ms,
                        tmp_dir=tmp_dir,
                        scene_id=scene_id,
                        out_wav=stitched_wav,
                    )
                    print(f"[FFmpeg] Polishing vocal ({resolved_fx}) -> {final_mp3.name}")
                    process_audio_clip(
                        stitched_wav,
                        final_mp3,
                        fx_mode=resolved_fx,
                        pitch_shift_percent=pitch_shift,
                    )

            audio_duration_sec = probe_duration_seconds(final_mp3)
            audio_duration_frames = math.ceil(audio_duration_sec * fps)
            scene_duration_frames = dead_silence_frames + audio_duration_frames + tail_padding_frames

            rel_audio_file = f"audio/episodes/{episode_id}/{scene_id}.mp3"

            timings_scenes.append(
                {
                    "id": scene_id,
                    "audioFile": rel_audio_file,
                    "audioDurationSeconds": round(audio_duration_sec, 3),
                    "audioDurationFrames": audio_duration_frames,
                    "deadSilenceFrames": dead_silence_frames,
                    "tailPaddingFrames": tail_padding_frames,
                    "startFrame": current_start_frame,
                    "durationInFrames": scene_duration_frames,
                    "transitionAfterFrames": transition_after_frames,
                }
            )

            current_start_frame += scene_duration_frames - transition_after_frames

    cold_open_frames = int(story.get("coldOpenFrames", 0))
    total_duration_frames = cold_open_frames + current_start_frame

    timings_payload = {
        "episodeId": episode_id,
        "compositionId": story.get("compositionId", "Ep01KetukanLantaiEmpat"),
        "audioSource": resolved_source,
        "fps": fps,
        "coldOpenFrames": cold_open_frames,
        "totalDurationInFrames": total_duration_frames,
        "totalDurationSeconds": round(total_duration_frames / fps, 3),
        "scenes": timings_scenes,
    }

    timings_path.write_text(
        json.dumps(timings_payload, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(
        f"[DONE] Wrote {timings_path} "
        f"(total: {total_duration_frames} frames / {timings_payload['totalDurationSeconds']}s)"
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate/sync episode audio (custom .wav or edge-tts), SFX placeholders, and timings.json"
    )
    parser.add_argument("--episode", default="ep01", help="Episode folder under src/episodes/ (default: ep01)")
    parser.add_argument(
        "--source",
        choices=["auto", "custom-full", "custom-scenes", "tts"],
        default="auto",
        help="Audio source mode (default: auto detects custom/narration.wav -> custom scenes -> tts)",
    )
    parser.add_argument(
        "--fx",
        choices=["auto", "storyteller", "none", "horror"],
        default="auto",
        help="Voice FX mode: storyteller (clean warm non-boomy polish), none (norm only), or horror (pitch/reverb)",
    )
    parser.add_argument("--regenerate-sfx", action="store_true", help="Force regeneration of placeholder SFX files")
    parser.add_argument("--resume-tts", action="store_true", help="Reuse already synthesized scene MP3s when running TTS")
    parser.add_argument("--silence-db", type=float, default=-35.0, help="Silence threshold dB for auto-splitting narration.wav")
    parser.add_argument("--min-silence", type=float, default=0.75, help="Minimum silence duration (s) for auto-splitting")
    args = parser.parse_args()

    asyncio.run(
        generate_episode_audio(
            args.episode,
            source_mode=args.source,
            fx_mode=args.fx,
            regenerate_sfx=args.regenerate_sfx,
            resume_tts=args.resume_tts,
            silence_db=args.silence_db,
            min_silence_sec=args.min_silence,
        )
    )


if __name__ == "__main__":
    main()
