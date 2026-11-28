import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AtmosphereOverlay } from "../../components/core/AtmosphereOverlay";
import { ClueBadge } from "../../components/core/ClueBadge";
import { ColdOpenHook } from "../../components/core/ColdOpenHook";
import { HorrorProgressBar } from "../../components/core/HorrorProgressBar";
import { KineticSubtitle, type SubtitleChunk } from "../../components/core/KineticSubtitle";
import { type CameraMode, PaperCutStage } from "../../components/core/PaperCutStage";
import { TheoryPollOverlay } from "../../components/core/TheoryPollOverlay";
import { ClockRainLayer } from "../../components/layers/ClockRainLayer";
import {
  BoardDoorPovShot,
  CeilingLightPovShot,
  DryCoatMacroShot,
  EmergencyBeaconShot,
  EmptyBenchVanishedShot,
  FloorFootstepsShot,
  GlassWindowForegroundFrame,
  HandleJamMacroShot,
  PassengerProfileShot,
  PhoneClockTwistShot,
  PhoneMirrorTwistShot,
  PhoneVibrateHandShot,
  PlatformRunShot,
  RecedingTracksShot,
  RedCoatOtsShot,
  StationClockShot,
  StationForegroundPillars,
  Ticket1998MacroShot,
  TrainForegroundStraps,
  TunnelBrakeShot,
  WindowSideReflectionShot,
} from "../../components/layers/Ep02CinematicShots";
import { FogOverlay } from "../../components/layers/FogOverlay";
import { NightSkyLayer } from "../../components/layers/NightSkyLayer";
import { PhoneChatLayer } from "../../components/layers/PhoneChatLayer";
import { TrainCarriageLayer } from "../../components/layers/TrainCarriageLayer";
import { TrainDoorLayer } from "../../components/layers/TrainDoorLayer";
import { TrainReflectionLayer } from "../../components/layers/TrainReflectionLayer";
import { COLORS, EASINGS, FONTS, SAFE_ZONE, SHADOWS, TYPOGRAPHY } from "../../design/theme";
import story from "./story.json";
import timings from "./timings.json";

const FPS = timings.fps;
const COLD_OPEN_FRAMES = timings.coldOpenFrames;
const CLIMAX_SPLIT_SEC = timings.climaxSplitSec;
const DEAD_SILENCE_FRAMES = timings.deadSilenceFrames;
const PART1_START = timings.part1.startFrame;
const PART2_START = timings.part2.startFrame;

/** Convert global narration.wav timestamp (seconds) into exact master timeline frame */
const wavSecToGlobalFrame = (sec: number): number => {
  if (sec < CLIMAX_SPLIT_SEC) {
    return PART1_START + Math.round(sec * FPS);
  }
  return PART2_START + Math.round((sec - CLIMAX_SPLIT_SEC) * FPS);
};

/** Helper to map global narration.wav subtitle ranges into local shot seconds */
const localSubs = (
  shotStartSec: number,
  items: ReadonlyArray<{ text: string; highlights?: readonly string[]; s: number; e: number }>
): SubtitleChunk[] =>
  items.map((item) => ({
    text: item.text,
    highlights: item.highlights,
    startSec: Math.max(0, Number((item.s - shotStartSec).toFixed(3))),
    endSec: Math.max(0.25, Number((item.e - shotStartSec).toFixed(3))),
  }));

const EpisodeTitleBadge: React.FC<{
  readonly title: string;
  readonly subtitle?: string;
  readonly fadeOutFrame?: number;
}> = ({ title, subtitle, fadeOutFrame = 75 }) => {
  const frame = useCurrentFrame();
  const opacityIn = interpolate(frame, [4, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });
  const opacityOut =
    fadeOutFrame > 0
      ? interpolate(frame, [fadeOutFrame - 16, fadeOutFrame], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const opacity = Math.min(opacityIn, opacityOut);
  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.top + 10,
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        opacity,
        pointerEvents: "none",
      }}
    >
      {subtitle && (
        <div
          style={{
            fontFamily: FONTS.subtitle,
            fontSize: 23,
            fontWeight: 800,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: COLORS.accentHorror,
            textShadow: SHADOWS.horrorGlow,
            marginBottom: 10,
          }}
        >
          {subtitle}
        </div>
      )}
      <h1
        style={{
          margin: 0,
          fontFamily: FONTS.title,
          fontSize: TYPOGRAPHY.titleSizeMin,
          fontWeight: 700,
          lineHeight: 1.06,
          letterSpacing: "0.05em",
          color: COLORS.textPrimary,
          textShadow: SHADOWS.textDark,
        }}
      >
        {title}
      </h1>
    </div>
  );
};

/**
 * Subtle dark ambient BGM across Episode 02 that automatically drops to absolute 0
 * during the 0.5s (15-frame) dead silence right before the climax twist.
 */
const EpisodeBgmTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const silenceStart = timings.deadSilenceStartFrame;
  const silenceEnd = silenceStart + DEAD_SILENCE_FRAMES;
  const isDeadSilence = frame >= silenceStart && frame < silenceEnd;

  const introFade = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outroFade = interpolate(
    frame,
    [Math.max(0, durationInFrames - 45), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const volume = isDeadSilence ? 0 : 0.13 * introFade * outroFade;
  return <Audio src={staticFile("audio/sfx/bgm_horror.mp3")} loop volume={volume} />;
};

type ShotSfx = {
  readonly file: string;
  readonly delayFrames?: number;
  readonly volume: number;
  readonly loop?: boolean;
};

type ShotConfig = {
  readonly id: string;
  readonly name: string;
  readonly from: number;
  readonly durationInFrames: number;
  readonly cameraMode: CameraMode;
  readonly zoomAmount?: number;
  readonly panX?: number;
  readonly panY?: number;
  readonly swayIntensity?: number;
  readonly cameraShake?: { startFrame: number; durationFrames: number; intensity?: number };
  readonly deadSilenceFrames?: number;
  readonly deadSilenceBlackout?: boolean;
  readonly sky?: React.ReactNode;
  readonly bg?: React.ReactNode;
  readonly mid?: React.ReactNode;
  readonly fg?: React.ReactNode;
  readonly overlayExtra?: React.ReactNode;
  readonly vignetteStrength?: number;
  readonly crimsonPulse?: number;
  readonly flashAtFrame?: number;
  readonly flashColor?: string;
  readonly flashMaxOpacity?: number;
  readonly glitchAtFrame?: number;
  readonly glitchDuration?: number;
  readonly darknessOpacity?: number;
  readonly subtitles: readonly SubtitleChunk[];
  readonly subtitlePosition?: "bottom" | "center";
  readonly subtitleFontSize?: number;
  readonly sfx?: readonly ShotSfx[];
};

const CinematicShot: React.FC<{ readonly shot: ShotConfig }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Gentle 6-frame edge fade on SFX to prevent abrupt audio pops on rapid cuts
  const sfxTailFade = interpolate(
    frame,
    [Math.max(0, durationInFrames - 6), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill>
      <PaperCutStage
        seed={shot.id}
        cameraMode={shot.cameraMode}
        zoomAmount={shot.zoomAmount ?? 0.12}
        panX={shot.panX ?? 0}
        panY={shot.panY ?? 0}
        swayIntensity={shot.swayIntensity ?? 11}
        cameraShake={shot.cameraShake}
        deadSilenceFrames={shot.deadSilenceFrames ?? 0}
        deadSilenceBlackout={shot.deadSilenceBlackout ?? false}
        sky={shot.sky}
        bg={shot.bg}
        mid={shot.mid}
        fg={shot.fg}
        overlay={
          <>
            <AtmosphereOverlay
              vignetteStrength={shot.vignetteStrength ?? 0.84}
              grainOpacity={0.07}
              mistOpacity={0.22}
              crimsonPulse={shot.crimsonPulse ?? 0}
              flashAtFrame={shot.flashAtFrame}
              flashColor={shot.flashColor}
              flashMaxOpacity={shot.flashMaxOpacity}
              glitchAtFrame={shot.glitchAtFrame}
              glitchDuration={shot.glitchDuration}
              darknessOpacity={shot.darknessOpacity ?? 0}
            />
            {shot.overlayExtra}
            <KineticSubtitle
              chunks={shot.subtitles}
              startFrame={shot.deadSilenceFrames ?? 0}
              durationInFrames={durationInFrames - (shot.deadSilenceFrames ?? 0)}
              position={shot.subtitlePosition ?? "bottom"}
              fontSize={shot.subtitleFontSize ?? 56}
            />
          </>
        }
      />
      {(shot.sfx ?? []).map((item, idx) => (
        <Audio
          key={`${shot.id}-sfx-${idx}`}
          src={staticFile(`audio/sfx/${item.file}`)}
          from={item.delayFrames ?? 0}
          loop={item.loop ?? false}
          volume={item.volume * sfxTailFade}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Closing shot overlay with smooth fade-to-black on final 28 frames */
const ClosingOutroDim: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 28), durationInFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  if (fadeOut <= 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: "#040507", opacity: fadeOut }} />;
};

// ===========================================================================
// 24 UNIQUE PER-SENTENCE SHOTS LOCKED TO `narration.wav` (ZERO REPEATED SCENES)
// ===========================================================================
const buildShots = (): ShotConfig[] => {
  const spanPart1 = (startSec: number, endSec: number) => {
    const from = wavSecToGlobalFrame(startSec);
    const to = wavSecToGlobalFrame(endSec);
    return { from, durationInFrames: Math.max(12, to - from) };
  };

  const spanPart2 = (startSec: number, endSec: number, extraTail = 0) => {
    const from = wavSecToGlobalFrame(startSec);
    const to = wavSecToGlobalFrame(endSec) + extraTail;
    return { from, durationInFrames: Math.max(12, to - from) };
  };

  // Shot 20 includes the 15-frame Dead Silence blackout right before Part 2 audio starts
  const shot20From = timings.deadSilenceStartFrame;
  const shot20To = wavSecToGlobalFrame(87.15);

  return [
    // SHOT 01: 0.00 -> 2.61 ("Jam sebelas lewat empat puluh dua malam.")
    {
      id: "ep02-shot-01",
      name: "01 — Jam Stasiun 23:42 (Macro)",
      ...spanPart1(0.0, 2.61),
      cameraMode: "macro-drift",
      zoomAmount: 0.12,
      swayIntensity: 8,
      sky: <NightSkyLayer moonX={800} moonY={330} moonScale={0.85} cloudSpeed={0.8} />,
      bg: <FogOverlay opacity={0.32} speed={0.7} />,
      mid: <StationClockShot />,
      fg: (
        <>
          <StationForegroundPillars />
          <ClockRainLayer showRain={true} rainOpacity={0.68} showClock={false} />
        </>
      ),
      overlayExtra: (
        <EpisodeTitleBadge
          title={story.title}
          subtitle={story.category}
          fadeOutFrame={78}
        />
      ),
      subtitles: localSubs(0.0, [
        { text: "Jam 23:42 malam.", highlights: ["23:42"], s: 0.0, e: 2.5 },
      ]),
      sfx: [
        { file: "rain_night.mp3", volume: 0.28, loop: true },
        { file: "ambient_dark.mp3", volume: 0.22, loop: true },
      ],
    },

    // SHOT 02: 2.61 -> 6.84 ("Hujan deras mengguyur stasiun saat aku lari mengejar kereta terakhir.")
    {
      id: "ep02-shot-02",
      name: "02 — Lari Mengejar Kereta (Third-POV)",
      ...spanPart1(2.61, 6.84),
      cameraMode: "handheld-run",
      zoomAmount: 0.1,
      panX: -36,
      swayIntensity: 14,
      sky: <NightSkyLayer moonX={260} moonY={340} moonScale={0.8} cloudSpeed={1.4} />,
      bg: <FogOverlay opacity={0.36} speed={1.1} />,
      mid: <PlatformRunShot />,
      fg: (
        <>
          <StationForegroundPillars />
          <ClockRainLayer showRain={true} rainOpacity={0.8} showClock={false} />
        </>
      ),
      subtitles: localSubs(2.61, [
        { text: "Hujan deras mengguyur stasiun", highlights: ["deras"], s: 2.9, e: 4.75 },
        { text: "saat aku lari mengejar", highlights: ["lari"], s: 4.75, e: 5.85 },
        { text: "kereta terakhir.", highlights: ["terakhir."], s: 5.85, e: 6.75 },
      ]),
      sfx: [
        { file: "rain_night.mp3", volume: 0.34, loop: true },
        { file: "footsteps_run.mp3", volume: 0.62, loop: true },
        { file: "train_ambience.mp3", volume: 0.24, loop: true },
      ],
    },

    // SHOT 03: 6.84 -> 9.86 ("Karena lelah, aku masuk ke gerbong paling belakang.")
    {
      id: "ep02-shot-03",
      name: "03 — Masuk Gerbong 08 (First-Person POV)",
      ...spanPart1(6.84, 9.86),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.24,
      swayIntensity: 12,
      sky: <AbsoluteFill style={{ backgroundColor: COLORS.skyTop }} />,
      mid: <BoardDoorPovShot />,
      fg: <FogOverlay opacity={0.3} speed={0.8} />,
      subtitles: localSubs(6.84, [
        { text: "Karena lelah,", highlights: [], s: 7.1, e: 8.1 },
        { text: "aku masuk ke gerbong", highlights: [], s: 8.1, e: 9.0 },
        { text: "paling belakang.", highlights: ["belakang."], s: 9.0, e: 9.8 },
      ]),
      sfx: [
        { file: "train_door_chime.mp3", volume: 0.65, loop: false },
        { file: "train_ambience.mp3", volume: 0.26, loop: true },
      ],
    },

    // SHOT 04: 9.86 -> 12.01 ("Gerbong delapan nyaris kosong,")
    {
      id: "ep02-shot-04",
      name: "04 — Lorong Gerbong Kosong (Wide Dolly)",
      ...spanPart1(9.86, 12.01),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.14,
      swayIntensity: 10,
      sky: <AbsoluteFill style={{ backgroundColor: COLORS.skyTop }} />,
      bg: <FogOverlay opacity={0.28} speed={0.7} />,
      mid: (
        <TrainCarriageLayer
          showPassenger={false}
          flickerLights={false}
          trainMoving={true}
          carriageNumber="08"
        />
      ),
      fg: <TrainForegroundStraps moving={true} />,
      subtitles: localSubs(9.86, [
        { text: "Gerbong delapan nyaris kosong,", highlights: ["kosong,"], s: 10.1, e: 11.9 },
      ]),
      sfx: [{ file: "train_ambience.mp3", volume: 0.3, loop: true }],
    },

    // SHOT 05: 12.01 -> 15.57 ("hanya ada satu wanita berjaket merah duduk menghadap kaca.")
    {
      id: "ep02-shot-05",
      name: "05 — Wanita Berjaket Merah (Over-the-Shoulder)",
      ...spanPart1(12.01, 15.57),
      cameraMode: "whip-pan-right",
      zoomAmount: 0.16,
      panX: 30,
      swayIntensity: 10,
      bg: <FogOverlay opacity={0.26} speed={0.7} />,
      mid: <RedCoatOtsShot />,
      fg: <TrainForegroundStraps moving={true} />,
      subtitles: localSubs(12.01, [
        { text: "hanya ada satu wanita", highlights: [], s: 12.2, e: 13.45 },
        { text: "berjaket merah", highlights: ["merah"], s: 13.45, e: 14.35 },
        { text: "duduk menghadap kaca.", highlights: ["kaca."], s: 14.35, e: 15.45 },
      ]),
      sfx: [
        { file: "train_ambience.mp3", volume: 0.26, loop: true },
        { file: "ambient_dark.mp3", volume: 0.24, loop: true },
      ],
    },

    // SHOT 06: 15.57 -> 17.78 ("Lampu gerbong berkedip dua kali.")
    {
      id: "ep02-shot-06",
      name: "06 — Lampu Neon Berkedip (Upward Ceiling POV)",
      ...spanPart1(15.57, 17.78),
      cameraMode: "dutch-left",
      zoomAmount: 0.1,
      swayIntensity: 13,
      mid: <CeilingLightPovShot />,
      flashAtFrame: 16,
      flashColor: "#F8FAFC",
      flashMaxOpacity: 0.45,
      subtitles: localSubs(15.57, [
        { text: "Lampu gerbong berkedip", highlights: ["berkedip"], s: 15.95, e: 17.0 },
        { text: "dua kali.", highlights: ["dua"], s: 17.0, e: 17.7 },
      ]),
      sfx: [
        { file: "light_flicker.mp3", volume: 0.82, loop: false },
        { file: "train_ambience.mp3", volume: 0.22, loop: true },
      ],
    },

    // SHOT 07: 17.78 -> 21.56 ("Dari pantulan kaca gelap, aku baru sadar ada yang ganjil.")
    {
      id: "ep02-shot-07",
      name: "07 — Pantulan Kaca Samping (Angled POV)",
      ...spanPart1(17.78, 21.56),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.18,
      swayIntensity: 10,
      mid: <WindowSideReflectionShot />,
      fg: <ClockRainLayer showRain={true} rainOpacity={0.42} showClock={false} />,
      subtitles: localSubs(17.78, [
        { text: "Dari pantulan kaca gelap,", highlights: ["pantulan"], s: 18.05, e: 19.6 },
        { text: "aku baru sadar", highlights: [], s: 19.6, e: 20.5 },
        { text: "ada yang ganjil.", highlights: ["ganjil."], s: 20.5, e: 21.45 },
      ]),
      sfx: [
        { file: "heartbeat.mp3", volume: 0.45, loop: true },
        { file: "train_ambience.mp3", volume: 0.22, loop: true },
      ],
    },

    // SHOT 08: 21.56 -> 24.90 ("Wanita itu duduk kaku tanpa tas dan tanpa ponsel.")
    {
      id: "ep02-shot-08",
      name: "08 — Duduk Kaku Tanpa Tas (Side Profile)",
      ...spanPart1(21.56, 24.9),
      cameraMode: "macro-drift",
      zoomAmount: 0.12,
      swayIntensity: 7,
      mid: <PassengerProfileShot />,
      fg: <TrainForegroundStraps moving={true} />,
      subtitles: localSubs(21.56, [
        { text: "Wanita itu duduk kaku", highlights: ["kaku"], s: 21.85, e: 23.25 },
        { text: "tanpa tas dan ponsel.", highlights: ["tanpa"], s: 23.25, e: 24.8 },
      ]),
      sfx: [
        { file: "heartbeat.mp3", volume: 0.5, loop: true },
        { file: "train_ambience.mp3", volume: 0.2, loop: true },
      ],
    },

    // SHOT 09: 24.90 -> 31.51 ("Padahal hujan di luar sangat deras... tapi jaket merah dan rambutnya kering sempurna, tak setetes air pun menempel.")
    {
      id: "ep02-shot-09",
      name: "09 — Petunjuk #1: Jaket Kering (Split Macro)",
      ...spanPart1(24.9, 31.51),
      cameraMode: "macro-drift",
      zoomAmount: 0.16,
      swayIntensity: 8,
      mid: <DryCoatMacroShot />,
      overlayExtra: (
        <ClueBadge
          clueNumber={1}
          text="JAKET & RAMBUT KERING SAAT HUJAN DERAS"
          startFrame={70}
          endFrame={192}
        />
      ),
      subtitles: localSubs(24.9, [
        { text: "Padahal hujan di luar", highlights: [], s: 25.15, e: 26.25 },
        { text: "sangat deras...", highlights: ["deras..."], s: 26.25, e: 27.3 },
        { text: "jaket merah dan rambutnya", highlights: ["merah"], s: 27.4, e: 28.95 },
        { text: "kering sempurna,", highlights: ["kering", "sempurna,"], s: 28.95, e: 30.05 },
        { text: "tak setetes air pun.", highlights: ["tak"], s: 30.05, e: 31.4 },
      ]),
      sfx: [
        { file: "rain_night.mp3", volume: 0.28, loop: true },
        { file: "heartbeat.mp3", volume: 0.54, loop: true },
      ],
    },

    // SHOT 10: 31.51 -> 36.60 ("Tiba-tiba ponselku bergetar. Pesan dari temanku yang baru turun di stasiun sebelumnya.")
    {
      id: "ep02-shot-10",
      name: "10 — Ponsel Bergetar (First-Person Hand POV)",
      ...spanPart1(31.51, 36.6),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.15,
      swayIntensity: 11,
      cameraShake: { startFrame: 8, durationFrames: 26, intensity: 9 },
      mid: <PhoneVibrateHandShot />,
      flashAtFrame: 10,
      flashColor: "#CBD5E1",
      flashMaxOpacity: 0.34,
      subtitles: localSubs(31.51, [
        { text: "Tiba-tiba ponselku bergetar.", highlights: ["bergetar."], s: 31.8, e: 33.6 },
        { text: "Pesan dari temanku", highlights: [], s: 33.75, e: 35.1 },
        { text: "di stasiun sebelumnya.", highlights: ["sebelumnya."], s: 35.1, e: 36.5 },
      ]),
      sfx: [
        { file: "phone_buzz.mp3", delayFrames: 6, volume: 0.92, loop: false },
        { file: "train_ambience.mp3", volume: 0.2, loop: true },
      ],
    },

    // SHOT 11: 36.60 -> 44.20 ("Bro, kamu masih di gerbong delapan? Pindah sekarang! Tadi petugas bilang gerbong paling belakang itu harusnya dikunci sejak tadi sore.")
    {
      id: "ep02-shot-11",
      name: "11 — Petunjuk #2: Chat Peringatan (Tight Screen)",
      ...spanPart1(36.6, 44.2),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.1,
      swayIntensity: 9,
      sky: <AbsoluteFill style={{ backgroundColor: "#06080C" }} />,
      mid: (
        <PhoneChatLayer
          enterFrame={0}
          senderName="Raka (Stasiun Sebelumnya)"
          headerTime="23:46"
          messages={[
            {
              text: "Bro, kamu masih di gerbong 8?",
              time: "23:46",
              appearFrame: 6,
            },
            {
              text: "PINDAH SEKARANG!",
              time: "23:46",
              appearFrame: 78,
              isUrgent: true,
            },
            {
              text: "Tadi petugas bilang gerbong belakang itu harusnya DIKUNCI dari sore!",
              time: "23:46",
              appearFrame: 118,
              isUrgent: true,
            },
          ]}
        />
      ),
      crimsonPulse: 0.16,
      overlayExtra: (
        <ClueBadge
          clueNumber={2}
          text="GERBONG 8 HARUSNYA DIKUNCI SEJAK SORE"
          startFrame={122}
          endFrame={224}
        />
      ),
      subtitles: localSubs(36.6, [
        { text: "\"Masih di gerbong delapan?\"", highlights: ["delapan?\""], s: 36.9, e: 39.15 },
        { text: "\"Pindah sekarang!\"", highlights: ["sekarang!\""], s: 39.25, e: 40.45 },
        { text: "\"Petugas bilang gerbong ini\"", highlights: [], s: 40.5, e: 42.3 },
        { text: "\"harusnya dikunci dari sore.\"", highlights: ["dikunci"], s: 42.3, e: 44.1 },
      ]),
      sfx: [
        { file: "heartbeat.mp3", volume: 0.62, loop: true },
        { file: "phone_buzz.mp3", delayFrames: 78, volume: 0.52, loop: false },
      ],
    },

    // SHOT 12: 44.20 -> 47.76 ("Tanpa pikir panjang aku berlari ke pintu penghubung gerbong tujuh.")
    {
      id: "ep02-shot-12",
      name: "12 — Lari ke Pintu Gerbong 7 (Handheld Run POV)",
      ...spanPart1(44.2, 47.76),
      cameraMode: "handheld-run",
      zoomAmount: 0.22,
      swayIntensity: 15,
      mid: (
        <TrainCarriageLayer
          showPassenger={false}
          flickerLights={true}
          trainMoving={true}
          carriageNumber="07"
        />
      ),
      fg: <TrainForegroundStraps moving={true} />,
      subtitles: localSubs(44.2, [
        { text: "Tanpa pikir panjang", highlights: [], s: 44.5, e: 45.65 },
        { text: "aku berlari ke pintu", highlights: ["berlari"], s: 45.65, e: 46.75 },
        { text: "gerbong tujuh.", highlights: ["tujuh."], s: 46.75, e: 47.68 },
      ]),
      sfx: [
        { file: "footsteps_run.mp3", volume: 0.78, loop: true },
        { file: "heartbeat.mp3", volume: 0.66, loop: true },
      ],
    },

    // SHOT 13: 47.76 -> 51.69 ("Kutarik gagangnya sekuat tenaga... tapi macet dan terkunci mati.")
    {
      id: "ep02-shot-13",
      name: "13 — Gagang Pintu Macet (Dutch Angle Macro)",
      ...spanPart1(47.76, 51.69),
      cameraMode: "dutch-left",
      zoomAmount: 0.14,
      swayIntensity: 12,
      cameraShake: { startFrame: 8, durationFrames: 82, intensity: 14 },
      mid: <HandleJamMacroShot />,
      crimsonPulse: 0.22,
      subtitles: localSubs(47.76, [
        { text: "Kutarik gagangnya", highlights: ["Kutarik"], s: 48.0, e: 49.0 },
        { text: "sekuat tenaga...", highlights: ["tenaga..."], s: 49.0, e: 49.85 },
        { text: "macet dan terkunci mati.", highlights: ["terkunci", "mati."], s: 49.9, e: 51.6 },
      ]),
      sfx: [
        { file: "door_jammed.mp3", delayFrames: 4, volume: 0.9, loop: false },
        { file: "heartbeat.mp3", volume: 0.68, loop: true },
      ],
    },

    // SHOT 14: 51.69 -> 56.76 ("Saat aku menoleh balik ke dalam gerbong, kursi wanita berjaket merah itu sudah kosong melompong.")
    {
      id: "ep02-shot-14",
      name: "14 — Menoleh Balik: Bangku Kosong (Whip-Pan POV)",
      ...spanPart1(51.69, 56.76),
      cameraMode: "whip-pan-left",
      zoomAmount: 0.16,
      swayIntensity: 12,
      bg: <FogOverlay opacity={0.34} speed={0.95} />,
      mid: <EmptyBenchVanishedShot />,
      fg: <TrainForegroundStraps moving={true} />,
      subtitles: localSubs(51.69, [
        { text: "Saat kumenoleh balik,", highlights: [], s: 51.95, e: 53.95 },
        { text: "kursi wanita berjaket merah", highlights: ["merah"], s: 54.0, e: 55.4 },
        { text: "sudah kosong melompong.", highlights: ["kosong"], s: 55.4, e: 56.65 },
      ]),
      sfx: [
        { file: "door_creak.mp3", delayFrames: 18, volume: 0.65, loop: false },
        { file: "heartbeat.mp3", volume: 0.68, loop: true },
      ],
    },

    // SHOT 15: 56.76 -> 63.34 ("Seketika rem kereta berdecit tajam. Kereta berhenti mendadak di tengah terowongan gelap, bukan di stasiun.")
    {
      id: "ep02-shot-15",
      name: "15 — Rem Darurat di Terowongan (Dutch Right + Sparks)",
      ...spanPart1(56.76, 63.34),
      cameraMode: "dutch-right",
      zoomAmount: 0.14,
      swayIntensity: 14,
      cameraShake: { startFrame: 4, durationFrames: 68, intensity: 22 },
      mid: <TunnelBrakeShot />,
      subtitles: localSubs(56.76, [
        { text: "Seketika rem kereta", highlights: ["rem"], s: 57.05, e: 58.2 },
        { text: "berdecit tajam.", highlights: ["berdecit"], s: 58.2, e: 59.4 },
        { text: "Berhenti mendadak di tengah", highlights: ["mendadak"], s: 59.5, e: 61.0 },
        { text: "terowongan gelap,", highlights: ["gelap,"], s: 61.0, e: 62.05 },
        { text: "bukan di stasiun.", highlights: ["bukan"], s: 62.05, e: 63.25 },
      ]),
      sfx: [
        { file: "train_brake.mp3", delayFrames: 4, volume: 0.9, loop: false },
        { file: "ambient_dark.mp3", delayFrames: 65, volume: 0.28, loop: true },
      ],
    },

    // SHOT 16: 63.34 -> 68.61 ("Semua lampu neon padam total... hanya menyisakan cahaya lampu darurat merah yang berkedip pelan.")
    {
      id: "ep02-shot-16",
      name: "16 — Lampu Darurat Merah DARURAT (Zoom-Out)",
      ...spanPart1(63.34, 68.61),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.16,
      swayIntensity: 10,
      bg: <FogOverlay opacity={0.44} speed={0.65} tintColor="#3B0D0D" />,
      mid: <EmergencyBeaconShot />,
      fg: <TrainForegroundStraps moving={false} />,
      crimsonPulse: 0.36,
      vignetteStrength: 0.9,
      subtitles: localSubs(63.34, [
        { text: "Semua lampu padam total...", highlights: ["padam", "total..."], s: 63.55, e: 65.5 },
        { text: "hanya lampu darurat merah", highlights: ["merah"], s: 65.5, e: 67.35 },
        { text: "berkedip pelan.", highlights: [], s: 67.35, e: 68.5 },
      ]),
      sfx: [
        { file: "power_down.mp3", delayFrames: 2, volume: 0.85, loop: false },
        { file: "ambient_dark.mp3", volume: 0.3, loop: true },
      ],
    },

    // SHOT 17: 68.61 -> 73.78 ("Dari ujung gerbong terdengar langkah sepatu basah mendekat pelan, padahal lantai kering.")
    {
      id: "ep02-shot-17",
      name: "17 — Langkah Sepatu Basah (Low-Angle Floor POV)",
      ...spanPart1(68.61, 73.78),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.2,
      swayIntensity: 9,
      mid: <FloorFootstepsShot />,
      fg: <FogOverlay opacity={0.35} speed={0.8} tintColor="#3B0D0D" />,
      crimsonPulse: 0.22,
      subtitles: localSubs(68.61, [
        { text: "Dari ujung gerbong", highlights: [], s: 68.95, e: 70.1 },
        { text: "terdengar langkah sepatu basah", highlights: ["basah"], s: 70.1, e: 71.65 },
        { text: "mendekat pelan,", highlights: ["mendekat"], s: 71.65, e: 72.55 },
        { text: "padahal lantai kering.", highlights: ["kering."], s: 72.55, e: 73.7 },
      ]),
      sfx: [
        { file: "wet_footsteps.mp3", delayFrames: 6, volume: 0.92, loop: false },
        { file: "heartbeat.mp3", volume: 0.7, loop: true },
      ],
    },

    // SHOT 18: 73.78 -> 78.85 ("Di kaca pintu darurat depan wajahku, muncul pantulan wanita itu tersenyum sangat lebar...")
    {
      id: "ep02-shot-18",
      name: "18 — Pantulan Senyum Lebar (Tight Face-to-Face POV)",
      ...spanPart1(73.78, 78.85),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.24,
      swayIntensity: 14,
      sky: <AbsoluteFill style={{ backgroundColor: "#040508" }} />,
      bg: <FogOverlay opacity={0.55} speed={1.1} tintColor="#3B0D0D" />,
      mid: (
        <TrainReflectionLayer
          faceRevealStartFrame={18}
          faceRevealDuration={64}
          initialFaceOpacity={0.05}
          showTicket1998={false}
          showHandwriting={false}
        />
      ),
      fg: <GlassWindowForegroundFrame />,
      crimsonPulse: 0.34,
      subtitles: localSubs(73.78, [
        { text: "Di kaca depan wajahku,", highlights: [], s: 74.0, e: 75.8 },
        { text: "muncul pantulan wanita itu", highlights: ["pantulan"], s: 75.8, e: 77.3 },
        { text: "tersenyum sangat lebar...", highlights: ["tersenyum", "lebar..."], s: 77.3, e: 78.75 },
      ]),
      sfx: [
        { file: "heartbeat.mp3", volume: 0.78, loop: true },
        { file: "riser.mp3", delayFrames: 30, volume: 0.72, loop: false },
      ],
    },

    // SHOT 19: 78.85 -> 82.93 ("...sambil mengangkat tiket kertas lusuh bertuliskan tahun 1998.")
    {
      id: "ep02-shot-19",
      name: "19 — Petunjuk #3: Tiket 1998 (Extreme Macro)",
      ...spanPart1(78.85, 82.93),
      cameraMode: "macro-drift",
      zoomAmount: 0.18,
      swayIntensity: 12,
      mid: <Ticket1998MacroShot />,
      crimsonPulse: 0.38,
      overlayExtra: (
        <ClueBadge
          clueNumber={3}
          text="TIKET KERTAS LUSUH TAHUN 1998"
          startFrame={36}
          endFrame={118}
        />
      ),
      subtitles: localSubs(78.85, [
        { text: "sambil mengangkat tiket lusuh", highlights: ["tiket"], s: 79.05, e: 81.15 },
        { text: "bertuliskan tahun 1998.", highlights: ["1998."], s: 81.15, e: 82.85 },
      ]),
      sfx: [{ file: "riser.mp3", delayFrames: 0, volume: 0.88, loop: false }],
    },

    // SHOT 20: Dead Silence (15f) + 82.93 -> 87.15 ("Di kaca jendela muncul tulisan merah: 'KAMU TURUN DI SINI'.")
    {
      id: "ep02-shot-20",
      name: "20 — Klimaks: KAMU TURUN DI SINI (Dead Silence + Glitch)",
      from: shot20From,
      durationInFrames: shot20To - shot20From,
      cameraMode: "climax-shake",
      zoomAmount: 0.2,
      swayIntensity: 18,
      deadSilenceFrames: DEAD_SILENCE_FRAMES,
      deadSilenceBlackout: true,
      cameraShake: { startFrame: DEAD_SILENCE_FRAMES + 64, durationFrames: 36, intensity: 30 },
      sky: <AbsoluteFill style={{ backgroundColor: "#040508" }} />,
      bg: <FogOverlay opacity={0.58} speed={1.3} tintColor="#3B0D0D" />,
      mid: (
        <TrainReflectionLayer
          initialFaceOpacity={1}
          showTicket1998={false}
          showHandwriting={false}
          crimsonEyes={true}
        />
      ),
      fg: (
        <>
          <GlassWindowForegroundFrame />
          <TrainReflectionLayer
            onlyWriting={true}
            showHandwriting={true}
            writeStartFrame={DEAD_SILENCE_FRAMES + 42}
            writeDurationFrames={56}
          />
        </>
      ),
      flashAtFrame: DEAD_SILENCE_FRAMES + 64,
      flashColor: "#FEE2E2",
      flashMaxOpacity: 0.84,
      glitchAtFrame: DEAD_SILENCE_FRAMES + 64,
      glitchDuration: 20,
      crimsonPulse: 0.46,
      vignetteStrength: 0.92,
      subtitles: localSubs(82.93, [
        { text: "Di kaca muncul tulisan merah:", highlights: ["merah:"], s: 83.25, e: 85.4 },
        { text: "\"KAMU TURUN DI SINI\".", highlights: ["\"KAMU", "TURUN", "SINI\"."], s: 85.45, e: 87.05 },
      ]),
      sfx: [
        { file: "horror_boom.mp3", delayFrames: DEAD_SILENCE_FRAMES + 62, volume: 0.96, loop: false },
      ],
    },

    // SHOT 21: 87.15 -> 90.10 ("Pintu kereta otomatis terbuka ke kegelapan terowongan.")
    {
      id: "ep02-shot-21",
      name: "21 — Pintu Terbuka ke Kegelapan (Abyss Pull-Out)",
      ...spanPart2(87.15, 90.1),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.16,
      swayIntensity: 12,
      mid: (
        <TrainDoorLayer
          mode="slide-open"
          actionStartFrame={6}
          actionDurationFrames={56}
          emergencyRed={true}
        />
      ),
      fg: <FogOverlay opacity={0.56} speed={1.1} tintColor="#3B0D0D" />,
      crimsonPulse: 0.3,
      subtitles: localSubs(87.15, [
        { text: "Pintu kereta otomatis terbuka", highlights: ["terbuka"], s: 87.5, e: 88.95 },
        { text: "ke kegelapan terowongan.", highlights: ["kegelapan"], s: 88.95, e: 90.05 },
      ]),
      sfx: [
        { file: "door_slide_open.mp3", delayFrames: 2, volume: 0.88, loop: false },
        { file: "ambient_dark.mp3", volume: 0.28, loop: true },
      ],
    },

    // SHOT 22: 90.10 -> 99.84 ("Saat kulirik layar ponselku, jam tidak lagi menunjukkan 23:55... melainkan kembali ke 23:42.")
    {
      id: "ep02-shot-22",
      name: "22 — Jam HP Kembali 23:42 (Macro Glitch Twist)",
      ...spanPart2(90.1, 99.84),
      cameraMode: "dutch-left",
      zoomAmount: 0.15,
      swayIntensity: 10,
      mid: <PhoneClockTwistShot flipFrame={Math.round((96.8 - 90.1) * FPS)} />,
      glitchAtFrame: Math.round((96.5 - 90.1) * FPS),
      glitchDuration: 18,
      flashAtFrame: Math.round((96.8 - 90.1) * FPS),
      flashColor: "#FEE2E2",
      flashMaxOpacity: 0.52,
      crimsonPulse: 0.26,
      subtitles: localSubs(90.1, [
        { text: "Saat kulirik layar ponselku,", highlights: [], s: 90.35, e: 92.8 },
        { text: "jam tidak lagi 23:55...", highlights: ["23:55..."], s: 92.95, e: 96.15 },
        { text: "melainkan kembali ke", highlights: ["kembali"], s: 96.3, e: 98.1 },
        { text: "23:42.", highlights: ["23:42."], s: 98.1, e: 99.6 },
      ]),
      sfx: [
        { file: "clock_glitch.mp3", delayFrames: Math.round((96.5 - 90.1) * FPS), volume: 0.88, loop: false },
        { file: "ambient_dark.mp3", volume: 0.26, loop: true },
      ],
    },

    // SHOT 23: 99.84 -> 105.67 ("Dan dari pantulan layar, seseorang sudah duduk tepat di sampingku sejak awal.")
    {
      id: "ep02-shot-23",
      name: "23 — Pantulan Layar HP di Sampingku (Final Twist)",
      ...spanPart2(99.84, 105.67),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.22,
      swayIntensity: 14,
      cameraShake: { startFrame: 68, durationFrames: 26, intensity: 18 },
      mid: <PhoneMirrorTwistShot />,
      flashAtFrame: 68,
      flashColor: "#FEE2E2",
      flashMaxOpacity: 0.58,
      glitchAtFrame: 68,
      glitchDuration: 14,
      crimsonPulse: 0.42,
      vignetteStrength: 0.92,
      subtitles: localSubs(99.84, [
        { text: "Dan dari pantulan layar,", highlights: ["pantulan"], s: 100.3, e: 102.0 },
        { text: "seseorang sudah duduk", highlights: ["seseorang"], s: 102.0, e: 103.5 },
        { text: "tepat di sampingku", highlights: ["sampingku"], s: 103.5, e: 104.55 },
        { text: "sejak awal.", highlights: ["awal."], s: 104.55, e: 105.5 },
      ]),
      sfx: [
        { file: "horror_boom.mp3", delayFrames: 64, volume: 0.72, loop: false },
        { file: "door_creak.mp3", delayFrames: 18, volume: 0.55, loop: false },
      ],
    },

    // SHOT 24: 105.67 -> 118.26 + tail ("Menurutmu, apa yang sebenarnya terjadi... Pilih teorimu A, B, atau C...")
    {
      id: "ep02-shot-24",
      name: "24 — Penutup & Teori A/B/C (Calm Pull-Out CTA)",
      ...spanPart2(105.67, 118.26, timings.outroTailFrames),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.14,
      swayIntensity: 6,
      mid: <RecedingTracksShot />,
      fg: <FogOverlay opacity={0.62} speed={0.6} />,
      vignetteStrength: 0.9,
      overlayExtra: (
        <>
          <EpisodeTitleBadge
            title="PECAHKAN MISTERINYA"
            subtitle="RIDDLE HORROR • EP. 02"
            fadeOutFrame={0}
          />
          <TheoryPollOverlay
            options={[
              {
                key: "A",
                text: "Ia terjebak di loop waktu tragedi kereta 1998",
                appearFrame: Math.round((111.1 - 105.67) * FPS),
              },
              {
                key: "B",
                text: "Wanita berjaket merah mencoba memperingatkan",
                appearFrame: Math.round((112.4 - 105.67) * FPS),
              },
              {
                key: "C",
                text: "Ia sebenarnya tak pernah keluar dari stasiun",
                appearFrame: Math.round((113.6 - 105.67) * FPS),
              },
            ]}
          />
          <ClosingOutroDim />
        </>
      ),
      subtitleFontSize: 54,
      subtitles: localSubs(105.67, [
        { text: "Menurutmu, apa yang terjadi", highlights: [], s: 106.25, e: 108.55 },
        { text: "di gerbong delapan?", highlights: ["delapan?"], s: 108.55, e: 110.25 },
        { text: "Pilih teorimu:", highlights: ["teorimu:"], s: 111.1, e: 112.1 },
        { text: "A, B, atau C di komentar.", highlights: ["A,", "B,", "C"], s: 112.35, e: 114.95 },
        { text: "Hati-hati di kereta terakhir", highlights: ["terakhir"], s: 115.25, e: 117.15 },
        { text: "malam ini.", highlights: ["ini."], s: 117.15, e: 118.4 },
      ]),
      sfx: [{ file: "ambient_dark.mp3", volume: 0.24, loop: true }],
    },
  ];
};

const SHOTS = buildShots();

// ===========================================================================
// ROOT EPISODE 02 COMPOSITION — 24 UNIQUE SHOTS LOCKED TO MASTER AUDIO
// ===========================================================================
export const Ep02PenumpangGerbongTerakhir: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.skyTop }}>
      {/* COLD OPEN (0..60 frames = 2.0s) */}
      <Sequence name="00 — Cold Open (2s Hook)" from={0} durationInFrames={COLD_OPEN_FRAMES}>
        <ColdOpenHook
          warningLabel={story.coldOpen.warningLabel}
          hookLine={story.coldOpen.hookLine}
          subHint={story.coldOpen.subHint}
          backgroundVisual={
            <TrainReflectionLayer
              initialFaceOpacity={0.85}
              showTicket1998={false}
              showHandwriting={true}
              writeStartFrame={-100}
              writeDurationFrames={10}
            />
          }
        />
        <Audio src={staticFile("audio/sfx/horror_boom.mp3")} volume={0.62} />
      </Sequence>

      {/* 24 UNIQUE PER-SENTENCE VISUAL SHOTS */}
      {SHOTS.map((shot) => (
        <Sequence
          key={shot.id}
          name={shot.name}
          from={shot.from}
          durationInFrames={shot.durationInFrames}
        >
          <CinematicShot shot={shot} />
        </Sequence>
      ))}

      {/* MASTER VOICEOVER TRACKS (ZERO DRIFT, ZERO SPLICE POPS) */}
      <Audio
        src={staticFile(timings.part1.audioFile)}
        from={PART1_START}
        volume={1}
      />
      <Audio
        src={staticFile(timings.part2.audioFile)}
        from={PART2_START}
        volume={1}
      />

      {/* DARK AMBIENT BGM (AUTO-MUTES DURING 15-FRAME DEAD SILENCE) */}
      <EpisodeBgmTrack />

      {/* RAZOR-THIN CRIMSON PROGRESS BAR */}
      <HorrorProgressBar />
    </AbsoluteFill>
  );
};
