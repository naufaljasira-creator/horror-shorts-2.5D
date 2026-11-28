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
  AisleNeonFlickerShot,
  BackOfNeckDreadShot,
  BeverageChillerShot,
  BlackWaterDripsShot,
  CashierClock0311Shot,
  CashierCounterOtsShot,
  CctvCam01BehindChairShot,
  CctvCam03EmptyShot,
  CctvCam03GhostShot,
  CctvMonitorBezelFG,
  CctvQuadDeskShot,
  CctvTerminalAlertShot,
  ClosingMinimarketMistShot,
  DeadCeilingCameraShot,
  DoorSensorMacroShot,
  EmptyAisle3RevealShot,
  EmptyRainRoadPovShot,
  FastRetreatCounterShot,
  LockedGlassEntranceShot,
  MinimarketExteriorShot,
  MinimarketShelfFG,
  MonitorReflectionClimaxShot,
  NewspaperArticleShot,
  NewspaperDateMacroShot,
  ShiftLogbookDeskShot,
  StorefrontRainFrameFG,
  WalkToAisle3Shot,
} from "../../components/layers/Ep03CinematicShots";
import { FogOverlay } from "../../components/layers/FogOverlay";
import { NightSkyLayer } from "../../components/layers/NightSkyLayer";
import { RaincoatGhostCharacter } from "../../components/layers/RaincoatGhostCharacter";
import { COLORS, EASINGS, FONTS, SAFE_ZONE, SHADOWS, TYPOGRAPHY } from "../../design/theme";
import story from "./story.json";
import timings from "./timings.json";

const FPS = timings.fps;
const COLD_OPEN_FRAMES = timings.coldOpenFrames;
const CLIMAX_SPLIT_SEC = timings.climaxSplitSec;
const DEAD_SILENCE_FRAMES = timings.deadSilenceFrames;
const PART1_START = timings.part1.startFrame;
const PART2_START = timings.part2.startFrame;

const wavSecToGlobalFrame = (sec: number): number => {
  if (sec < CLIMAX_SPLIT_SEC) {
    return PART1_START + Math.round(sec * FPS);
  }
  return PART2_START + Math.round((sec - CLIMAX_SPLIT_SEC) * FPS);
};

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
  readonly subtitles: readonly SubtitleChunk[];
  readonly subtitleFontSize?: number;
  readonly sfx?: readonly ShotSfx[];
};

const CinematicShot: React.FC<{ readonly shot: ShotConfig }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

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
              mistOpacity={0.2}
              crimsonPulse={shot.crimsonPulse ?? 0}
              flashAtFrame={shot.flashAtFrame}
              flashColor={shot.flashColor}
              flashMaxOpacity={shot.flashMaxOpacity}
              glitchAtFrame={shot.glitchAtFrame}
              glitchDuration={shot.glitchDuration}
            />
            {shot.overlayExtra}
            <KineticSubtitle
              chunks={shot.subtitles}
              startFrame={shot.deadSilenceFrames ?? 0}
              durationInFrames={durationInFrames - (shot.deadSilenceFrames ?? 0)}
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
// 25 UNIQUE PER-SENTENCE SHOTS LOCKED TO `ep03/custom/narration.wav`
// ===========================================================================
const buildShots = (): ShotConfig[] => {
  const span1 = (s: number, e: number) => {
    const from = wavSecToGlobalFrame(s);
    const to = wavSecToGlobalFrame(e);
    return { from, durationInFrames: Math.max(12, to - from) };
  };
  const span2 = (s: number, e: number, extraTail = 0) => {
    const from = wavSecToGlobalFrame(s);
    const to = wavSecToGlobalFrame(e) + extraTail;
    return { from, durationInFrames: Math.max(12, to - from) };
  };

  const shot22From = timings.deadSilenceStartFrame;
  const shot22To = wavSecToGlobalFrame(106.89);

  return [
    // SHOT 01: 0.00 -> 2.12 ("Jam tiga lewat sebelas pagi.")
    {
      id: "ep03-s01",
      name: "01 — Jam Kasir 03:11 (Macro)",
      ...span1(0.0, 2.12),
      cameraMode: "macro-drift",
      zoomAmount: 0.12,
      swayIntensity: 8,
      mid: <CashierClock0311Shot />,
      fg: <CctvMonitorBezelFG />,
      overlayExtra: (
        <EpisodeTitleBadge title={story.title} subtitle={story.category} fadeOutFrame={62} />
      ),
      subtitles: localSubs(0.0, [
        { text: "Jam 03:11 pagi.", highlights: ["03:11"], s: 0.0, e: 2.0 },
      ]),
      sfx: [
        { file: "clock_tick.mp3", volume: 0.45, loop: true },
        { file: "rain_night.mp3", volume: 0.2, loop: true },
      ],
    },

    // SHOT 02: 2.12 -> 6.24 ("Aku jaga shift malam sendirian di minimarket pinggir jalan yang sepi.")
    {
      id: "ep03-s02",
      name: "02 — Eksterior Minimarket 24 Jam (Wide Third-POV)",
      ...span1(2.12, 6.24),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.16,
      swayIntensity: 10,
      sky: <NightSkyLayer moonX={810} moonY={340} moonScale={0.85} cloudSpeed={0.9} />,
      bg: <FogOverlay opacity={0.34} speed={0.75} />,
      mid: <MinimarketExteriorShot />,
      fg: <ClockRainLayer showRain={true} rainOpacity={0.55} showClock={false} />,
      subtitles: localSubs(2.12, [
        { text: "Aku jaga shift malam", highlights: ["malam"], s: 2.4, e: 4.1 },
        { text: "sendirian di minimarket", highlights: ["sendirian"], s: 4.1, e: 5.25 },
        { text: "pinggir jalan sepi.", highlights: ["sepi."], s: 5.25, e: 6.1 },
      ]),
      sfx: [
        { file: "rain_night.mp3", volume: 0.28, loop: true },
        { file: "ambient_dark.mp3", volume: 0.22, loop: true },
      ],
    },

    // SHOT 03: 6.24 -> 11.13 ("Hujan rintik turun di luar, tak ada satu pun kendaraan melintas.")
    {
      id: "ep03-s03",
      name: "03 — Jalan Sepi di Luar Kaca (Window POV)",
      ...span1(6.24, 11.13),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.12,
      swayIntensity: 9,
      mid: <EmptyRainRoadPovShot />,
      fg: (
        <>
          <StorefrontRainFrameFG />
          <ClockRainLayer showRain={true} rainOpacity={0.62} showClock={false} />
        </>
      ),
      subtitles: localSubs(6.24, [
        { text: "Hujan rintik di luar,", highlights: [], s: 6.7, e: 8.6 },
        { text: "tak ada satu pun", highlights: ["tak"], s: 9.05, e: 10.0 },
        { text: "kendaraan melintas.", highlights: ["melintas."], s: 10.0, e: 11.0 },
      ]),
      sfx: [{ file: "rain_night.mp3", volume: 0.34, loop: true }],
    },

    // SHOT 04: 11.13 -> 14.91 ("Hanya dengung lemari pendingin yang menemani di balik meja kasir.")
    {
      id: "ep03-s04",
      name: "04 — Isi Minimarket: Showcase & Pendingin (Low-Angle)",
      ...span1(11.13, 14.91),
      cameraMode: "macro-drift",
      zoomAmount: 0.14,
      swayIntensity: 8,
      mid: <BeverageChillerShot />,
      fg: <MinimarketShelfFG />,
      subtitles: localSubs(11.13, [
        { text: "Hanya dengung lemari pendingin", highlights: ["dengung"], s: 11.5, e: 13.3 },
        { text: "di balik meja kasir.", highlights: ["kasir."], s: 13.3, e: 14.75 },
      ]),
      sfx: [{ file: "fridge_hum.mp3", volume: 0.48, loop: true }],
    },

    // SHOT 05: 14.91 -> 19.89 ("Tiba-tiba, layar monitor CCTV di depanku berkedip statis.")
    {
      id: "ep03-s05",
      name: "05 — Monitor CCTV Statis (First-Person Desk POV)",
      ...span1(14.91, 19.89),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.2,
      swayIntensity: 12,
      mid: <CctvQuadDeskShot />,
      glitchAtFrame: 48,
      glitchDuration: 16,
      flashAtFrame: 48,
      flashColor: "#E2E8F0",
      flashMaxOpacity: 0.36,
      subtitles: localSubs(14.91, [
        { text: "Tiba-tiba...", highlights: ["Tiba-tiba..."], s: 15.2, e: 16.2 },
        { text: "layar monitor CCTV", highlights: ["CCTV"], s: 16.6, e: 18.2 },
        { text: "berkedip statis.", highlights: ["statis."], s: 18.2, e: 19.65 },
      ]),
      sfx: [
        { file: "cctv_static.mp3", delayFrames: 42, volume: 0.78, loop: false },
        { file: "fridge_hum.mp3", volume: 0.24, loop: true },
      ],
    },

    // SHOT 06: 19.89 -> 25.45 ("Di kotak kamera lorong tiga, muncul sosok pria tinggi berjas hujan hitam.")
    {
      id: "ep03-s06",
      name: "06 — CAM 03: Sosok Jas Hujan Hitam (CCTV Feed)",
      ...span1(19.89, 25.45),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.16,
      swayIntensity: 9,
      mid: <CctvCam03GhostShot closeZoom={false} />,
      fg: <CctvMonitorBezelFG />,
      subtitles: localSubs(19.89, [
        { text: "Di kamera lorong tiga,", highlights: ["tiga,"], s: 20.25, e: 22.1 },
        { text: "muncul sosok pria tinggi", highlights: ["sosok"], s: 22.3, e: 23.8 },
        { text: "berjas hujan hitam.", highlights: ["jas", "hitam."], s: 23.8, e: 25.25 },
      ]),
      sfx: [
        { file: "cctv_static.mp3", volume: 0.38, loop: false },
        { file: "ambient_dark.mp3", volume: 0.28, loop: true },
      ],
    },

    // SHOT 07: 25.45 -> 30.62 ("Ia berdiri diam membelakangi rak minuman, menatap lurus ke lensa kamera.")
    {
      id: "ep03-s07",
      name: "07 — CAM 03: Menatap Lurus ke Lensa (Tight Zoom)",
      ...span1(25.45, 30.62),
      cameraMode: "macro-drift",
      zoomAmount: 0.2,
      swayIntensity: 10,
      mid: <CctvCam03GhostShot closeZoom={true} />,
      fg: <CctvMonitorBezelFG />,
      crimsonPulse: 0.16,
      subtitles: localSubs(25.45, [
        { text: "Ia berdiri diam", highlights: ["diam"], s: 25.85, e: 27.1 },
        { text: "membelakangi rak minuman,", highlights: [], s: 27.1, e: 28.35 },
        { text: "menatap lurus ke kamera.", highlights: ["menatap", "kamera."], s: 28.6, e: 30.45 },
      ]),
      sfx: [{ file: "heartbeat.mp3", volume: 0.5, loop: true }],
    },

    // SHOT 08: 30.62 -> 32.63 ("Keningku langsung berkerut.")
    {
      id: "ep03-s08",
      name: "08 — Kasir di Meja, POS & Rak Rokok (Front Medium)",
      ...span1(30.62, 32.63),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.1,
      swayIntensity: 7,
      mid: <CashierCounterOtsShot />,
      subtitles: localSubs(30.62, [
        { text: "Keningku langsung berkerut.", highlights: ["berkerut."], s: 31.0, e: 32.45 },
      ]),
      sfx: [{ file: "heartbeat.mp3", volume: 0.52, loop: true }],
    },

    // SHOT 09: 32.63 -> 36.60 ("Sensor bel pintu otomatis di depan tidak pernah berbunyi sama sekali.")
    {
      id: "ep03-s09",
      name: "09 — Petunjuk #1: Sensor Bel Mati (Upward Macro)",
      ...span1(32.63, 36.6),
      cameraMode: "macro-drift",
      zoomAmount: 0.14,
      swayIntensity: 8,
      mid: <DoorSensorMacroShot />,
      overlayExtra: (
        <ClueBadge
          clueNumber={1}
          text="SENSOR BEL PINTU TIDAK PERNAH BERBUNYI"
          startFrame={24}
          endFrame={115}
        />
      ),
      subtitles: localSubs(32.63, [
        { text: "Sensor bel pintu depan", highlights: ["Sensor"], s: 32.95, e: 34.65 },
        { text: "tidak pernah berbunyi", highlights: ["tidak", "berbunyi"], s: 34.65, e: 36.4 },
      ]),
      sfx: [{ file: "heartbeat.mp3", volume: 0.54, loop: true }],
    },

    // SHOT 10: 36.60 -> 41.74 ("Dan saat kulirik pintu kaca masuk, pintunya masih tertutup rapat dari tadi.")
    {
      id: "ep03-s10",
      name: "10 — Pintu Kaca Tertutup Rapat (Whip-Pan Left)",
      ...span1(36.6, 41.74),
      cameraMode: "whip-pan-left",
      zoomAmount: 0.14,
      swayIntensity: 10,
      mid: <LockedGlassEntranceShot />,
      fg: (
        <>
          <StorefrontRainFrameFG />
          <ClockRainLayer showRain={true} rainOpacity={0.5} showClock={false} />
        </>
      ),
      subtitles: localSubs(36.6, [
        { text: "Saat kulirik pintu masuk,", highlights: ["pintu"], s: 36.9, e: 39.2 },
        { text: "masih tertutup rapat", highlights: ["tertutup", "rapat"], s: 39.45, e: 40.9 },
        { text: "dari tadi.", highlights: [], s: 40.9, e: 41.6 },
      ]),
      sfx: [
        { file: "rain_night.mp3", volume: 0.28, loop: true },
        { file: "heartbeat.mp3", volume: 0.56, loop: true },
      ],
    },

    // SHOT 11: 41.74 -> 48.20 ("Dengan napas tertahan, aku beranjak dari kasir dan berjalan pelan menuju lorong tiga.")
    {
      id: "ep03-s11",
      name: "11 — Berjalan ke Lorong 3 (Third-Person POV Belakang)",
      ...span1(41.74, 48.2),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.18,
      swayIntensity: 11,
      mid: <WalkToAisle3Shot />,
      fg: <MinimarketShelfFG />,
      subtitles: localSubs(41.74, [
        { text: "Dengan napas tertahan,", highlights: ["tertahan,"], s: 42.05, e: 43.65 },
        { text: "aku beranjak dari kasir", highlights: [], s: 43.65, e: 45.45 },
        { text: "berjalan pelan menuju", highlights: ["pelan"], s: 45.7, e: 47.0 },
        { text: "lorong tiga.", highlights: ["tiga."], s: 47.0, e: 48.0 },
      ]),
      sfx: [
        { file: "slow_footsteps.mp3", volume: 0.68, loop: true },
        { file: "heartbeat.mp3", volume: 0.62, loop: true },
      ],
    },

    // SHOT 12: 48.20 -> 51.56 ("Lampu neon di atas rak minuman berkedip dingin.")
    {
      id: "ep03-s12",
      name: "12 — Lampu Neon Berkedip (Upward Ceiling Dutch)",
      ...span1(48.2, 51.56),
      cameraMode: "dutch-left",
      zoomAmount: 0.12,
      swayIntensity: 12,
      mid: <AisleNeonFlickerShot />,
      flashAtFrame: 19,
      flashColor: "#E0F2FE",
      flashMaxOpacity: 0.38,
      subtitles: localSubs(48.2, [
        { text: "Lampu neon rak minuman", highlights: ["neon"], s: 48.65, e: 50.15 },
        { text: "berkedip dingin.", highlights: ["berkedip"], s: 50.15, e: 51.4 },
      ]),
      sfx: [{ file: "light_flicker.mp3", volume: 0.85, loop: false }],
    },

    // SHOT 13: 51.56 -> 56.19 ("Tapi begitu aku sampai di ujung lorong... tidak ada siapa-siapa.")
    {
      id: "ep03-s13",
      name: "13 — Lorong 3 Kosong (Wide Reveal)",
      ...span1(51.56, 56.19),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.16,
      swayIntensity: 10,
      mid: <EmptyAisle3RevealShot />,
      fg: <MinimarketShelfFG />,
      subtitles: localSubs(51.56, [
        { text: "Sampai di ujung lorong...", highlights: [], s: 51.95, e: 54.15 },
        { text: "tidak ada siapa-siapa.", highlights: ["tidak", "siapa-siapa."], s: 54.65, e: 56.0 },
      ]),
      sfx: [
        { file: "ambient_dark.mp3", volume: 0.28, loop: true },
        { file: "heartbeat.mp3", volume: 0.64, loop: true },
      ],
    },

    // SHOT 14: 56.19 -> 62.22 ("Lorong tiga kosong melompong, hanya jejak air hitam menetes di lantai keramik.")
    {
      id: "ep03-s14",
      name: "14 — Petunjuk #2: Jejak Air Hitam (Low-Angle Floor POV)",
      ...span1(56.19, 62.22),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.2,
      swayIntensity: 9,
      mid: <BlackWaterDripsShot />,
      fg: <FogOverlay opacity={0.3} speed={0.7} />,
      overlayExtra: (
        <ClueBadge
          clueNumber={2}
          text="LORONG 3 KOSONG — HANYA JEJAK AIR HITAM"
          startFrame={42}
          endFrame={175}
        />
      ),
      subtitles: localSubs(56.19, [
        { text: "Lorong tiga kosong melompong,", highlights: ["kosong"], s: 56.65, e: 58.6 },
        { text: "hanya jejak air hitam", highlights: ["air", "hitam"], s: 58.6, e: 60.45 },
        { text: "menetes di keramik.", highlights: ["menetes"], s: 60.45, e: 62.05 },
      ]),
      sfx: [
        { file: "water_drip.mp3", volume: 0.85, loop: false },
        { file: "heartbeat.mp3", volume: 0.64, loop: true },
      ],
    },

    // SHOT 15: 62.22 -> 65.95 ("Aku bergegas kembali ke meja kasir dengan tangan gemetar.")
    {
      id: "ep03-s15",
      name: "15 — Bergegas Balik ke Kasir (Handheld Run POV)",
      ...span1(62.22, 65.95),
      cameraMode: "handheld-run",
      zoomAmount: 0.2,
      swayIntensity: 15,
      mid: <FastRetreatCounterShot />,
      fg: <MinimarketShelfFG />,
      subtitles: localSubs(62.22, [
        { text: "Aku bergegas kembali", highlights: ["bergegas"], s: 62.6, e: 63.95 },
        { text: "ke meja kasir", highlights: [], s: 63.95, e: 64.9 },
        { text: "dengan tangan gemetar.", highlights: ["gemetar."], s: 64.9, e: 65.85 },
      ]),
      sfx: [
        { file: "footsteps_run.mp3", volume: 0.68, loop: false },
        { file: "heartbeat.mp3", volume: 0.66, loop: true },
      ],
    },

    // SHOT 16: 65.95 -> 71.22 ("Mataku tertuju pada potongan koran lama yang terselip di bawah buku laporan shift.")
    {
      id: "ep03-s16",
      name: "16 — Buku Laporan & Koran Lama (Top-Down Desk POV)",
      ...span1(65.95, 71.22),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.16,
      swayIntensity: 8,
      mid: <ShiftLogbookDeskShot />,
      subtitles: localSubs(65.95, [
        { text: "Mataku tertuju pada", highlights: [], s: 66.35, e: 67.7 },
        { text: "potongan koran lama", highlights: ["koran", "lama"], s: 67.7, e: 69.25 },
        { text: "di bawah buku shift.", highlights: [], s: 69.25, e: 71.05 },
      ]),
      sfx: [
        { file: "paper_rustle.mp3", delayFrames: 24, volume: 0.72, loop: false },
        { file: "ambient_dark.mp3", volume: 0.25, loop: true },
      ],
    },

    // SHOT 17: 71.22 -> 82.30 ("Judul beritanya membuat tengkukku merinding: tragedi kasir shift malam lima tahun lalu, pelakunya mengenakan jas hujan hitam.")
    {
      id: "ep03-s17",
      name: "17 — Kliping Berita Tragedi (Editorial Article-Highlights)",
      ...span1(71.22, 82.3),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.1,
      swayIntensity: 5,
      vignetteStrength: 0.55,
      mid: <NewspaperArticleShot />,
      subtitles: localSubs(71.22, [
        { text: "Judul beritanya membuat", highlights: [], s: 71.6, e: 73.1 },
        { text: "tengkukku merinding:", highlights: ["merinding:"], s: 73.1, e: 74.1 },
        { text: "tragedi kasir shift malam", highlights: ["tragedi"], s: 74.3, e: 76.15 },
        { text: "lima tahun lalu,", highlights: ["lima"], s: 76.15, e: 77.35 },
        { text: "pelakunya mengenakan", highlights: ["pelakunya"], s: 77.6, e: 79.7 },
        { text: "jas hujan hitam.", highlights: ["jas", "hitam."], s: 79.7, e: 82.1 },
      ]),
      sfx: [
        { file: "paper_rustle.mp3", delayFrames: 6, volume: 0.55, loop: false },
        { file: "heartbeat.mp3", volume: 0.65, loop: true },
      ],
    },

    // SHOT 18: 82.30 -> 88.18 ("Dan tanggal kejadian di koran itu... persis tanggal malam ini.")
    {
      id: "ep03-s18",
      name: "18 — Petunjuk #3: Tanggal Kejadian Sama (Macro Circle)",
      ...span1(82.3, 88.18),
      cameraMode: "macro-drift",
      zoomAmount: 0.14,
      swayIntensity: 6,
      vignetteStrength: 0.58,
      mid: <NewspaperDateMacroShot />,
      overlayExtra: (
        <ClueBadge
          clueNumber={3}
          text="TANGGAL TRAGEDI PERSIS TANGGAL MALAM INI"
          startFrame={55}
          endFrame={170}
        />
      ),
      subtitles: localSubs(82.3, [
        { text: "Dan tanggal di koran itu...", highlights: ["tanggal"], s: 82.75, e: 84.55 },
        { text: "persis tanggal malam ini.", highlights: ["persis", "ini."], s: 84.8, e: 88.0 },
      ]),
      sfx: [{ file: "riser.mp3", delayFrames: 45, volume: 0.62, loop: false }],
    },

    // SHOT 19: 88.18 -> 92.23 ("Tiba-tiba layar CCTV kembali berbunyi pelan. Sosok berjas hujan hitam itu menghilang dari kamera lorong tiga.")
    {
      id: "ep03-s19",
      name: "19 — CAM 03: Sosok Menghilang (Empty CCTV Feed)",
      ...span1(88.18, 92.23),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.14,
      swayIntensity: 10,
      mid: <CctvCam03EmptyShot />,
      fg: <CctvMonitorBezelFG />,
      glitchAtFrame: 12,
      glitchDuration: 12,
      subtitles: localSubs(88.18, [
        { text: "Layar CCTV berbunyi pelan.", highlights: ["CCTV"], s: 88.45, e: 90.15 },
        { text: "Sosok itu menghilang", highlights: ["menghilang"], s: 90.15, e: 91.2 },
        { text: "dari lorong tiga.", highlights: ["tiga."], s: 91.2, e: 92.1 },
      ]),
      sfx: [
        { file: "cctv_beep.mp3", delayFrames: 4, volume: 0.85, loop: false },
        { file: "cctv_static.mp3", delayFrames: 12, volume: 0.55, loop: false },
      ],
    },

    // SHOT 20: 92.23 -> 95.55 ("Sedetik kemudian, ia muncul di kamera satu... berdiri tepat di belakang kursi kasirku.")
    {
      id: "ep03-s20",
      name: "20 — CAM 01: Tepat di Belakang Kursi Kasir (Overhead)",
      ...span1(92.23, 95.55),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.22,
      swayIntensity: 13,
      mid: <CctvCam01BehindChairShot />,
      fg: <CctvMonitorBezelFG />,
      crimsonPulse: 0.34,
      subtitles: localSubs(92.23, [
        { text: "Ia muncul di kamera satu...", highlights: ["satu..."], s: 92.6, e: 94.1 },
        { text: "di belakang kursi kasirku.", highlights: ["belakang", "kasirku."], s: 94.1, e: 95.4 },
      ]),
      sfx: [
        { file: "riser.mp3", volume: 0.78, loop: false },
        { file: "heartbeat.mp3", volume: 0.76, loop: true },
      ],
    },

    // SHOT 21: 95.55 -> 98.91 ("Tubuhku kaku, aku tidak berani menoleh ke belakang.")
    {
      id: "ep03-s21",
      name: "21 — Kaku Tak Berani Menoleh (Tight Neck Dread)",
      ...span1(95.55, 98.91),
      cameraMode: "dutch-right",
      zoomAmount: 0.18,
      swayIntensity: 14,
      mid: <BackOfNeckDreadShot />,
      fg: <FogOverlay opacity={0.42} speed={1.0} tintColor="#3B0D0D" />,
      crimsonPulse: 0.38,
      subtitles: localSubs(95.55, [
        { text: "Tubuhku kaku,", highlights: ["kaku,"], s: 95.95, e: 97.1 },
        { text: "tak berani menoleh.", highlights: ["menoleh."], s: 97.1, e: 98.65 },
      ]),
      sfx: [{ file: "riser.mp3", volume: 0.88, loop: false }],
    },

    // SHOT 22: Dead Silence (15f) + 98.91 -> 106.89 ("Tiba-tiba muncul tulisan merah di layar monitor: KAMERA SATU OFFLINE. Seketika darahku membeku.")
    {
      id: "ep03-s22",
      name: "22 — Klimaks: Terminal KAMERA SATU OFFLINE (Dead Silence)",
      from: shot22From,
      durationInFrames: shot22To - shot22From,
      cameraMode: "climax-shake",
      zoomAmount: 0.12,
      swayIntensity: 10,
      deadSilenceFrames: DEAD_SILENCE_FRAMES,
      deadSilenceBlackout: true,
      cameraShake: { startFrame: DEAD_SILENCE_FRAMES + 54, durationFrames: 32, intensity: 26 },
      mid: <CctvTerminalAlertShot startOffset={DEAD_SILENCE_FRAMES} />,
      fg: <CctvMonitorBezelFG />,
      flashAtFrame: DEAD_SILENCE_FRAMES + 54,
      flashColor: "#FEE2E2",
      flashMaxOpacity: 0.72,
      glitchAtFrame: DEAD_SILENCE_FRAMES + 54,
      glitchDuration: 18,
      crimsonPulse: 0.36,
      subtitles: localSubs(98.91, [
        { text: "Muncul tulisan merah:", highlights: ["merah:"], s: 99.4, e: 101.2 },
        { text: "\"KAMERA SATU OFFLINE\".", highlights: ["\"KAMERA", "OFFLINE\"."], s: 101.2, e: 103.3 },
        { text: "Seketika darahku membeku.", highlights: ["darahku", "membeku."], s: 103.4, e: 106.7 },
      ]),
      sfx: [
        { file: "horror_boom.mp3", delayFrames: DEAD_SILENCE_FRAMES + 52, volume: 0.96, loop: false },
        { file: "cctv_beep.mp3", delayFrames: DEAD_SILENCE_FRAMES + 10, volume: 0.62, loop: false },
      ],
    },

    // SHOT 23: 106.89 -> 114.49 ("Kalau kamera langit-langit sudah mati sejak tadi... lalu siapa yang sedang merekam punggungku dari jarak sedekat ini?")
    {
      id: "ep03-s23",
      name: "23 — Kamera Langit-Langit Mati (Upward Dutch POV)",
      ...span2(106.89, 114.49),
      cameraMode: "dutch-left",
      zoomAmount: 0.18,
      swayIntensity: 12,
      mid: <DeadCeilingCameraShot />,
      fg: <FogOverlay opacity={0.44} speed={0.85} tintColor="#3B0D0D" />,
      crimsonPulse: 0.32,
      subtitles: localSubs(106.89, [
        { text: "Kalau kamera langit-langit", highlights: ["kamera"], s: 107.25, e: 109.2 },
        { text: "sudah mati sejak tadi...", highlights: ["mati"], s: 109.2, e: 111.3 },
        { text: "siapa yang merekam punggungku", highlights: ["merekam", "punggungku"], s: 111.5, e: 113.2 },
        { text: "sedekat ini?", highlights: ["sedekat"], s: 113.2, e: 114.35 },
      ]),
      sfx: [
        { file: "door_creak.mp3", delayFrames: 42, volume: 0.62, loop: false },
        { file: "ambient_dark.mp3", volume: 0.3, loop: true },
      ],
    },

    // SHOT 24: 114.49 -> 126.12 ("Di pantulan kaca monitor yang gelap, sosok berjas hujan itu tersenyum lebar tepat di belakang kepalaku.")
    {
      id: "ep03-s24",
      name: "24 — Pantulan Monitor Gelap di Belakang Kepala (Twist)",
      ...span2(114.49, 126.12),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.22,
      swayIntensity: 14,
      cameraShake: { startFrame: 125, durationFrames: 30, intensity: 22 },
      mid: <MonitorReflectionClimaxShot />,
      fg: <CctvMonitorBezelFG />,
      flashAtFrame: 125,
      flashColor: "#FEE2E2",
      flashMaxOpacity: 0.65,
      glitchAtFrame: 125,
      glitchDuration: 18,
      crimsonPulse: 0.44,
      vignetteStrength: 0.92,
      subtitles: localSubs(114.49, [
        { text: "Di pantulan monitor gelap,", highlights: ["pantulan"], s: 114.75, e: 118.45 },
        { text: "sosok berjas hujan itu", highlights: ["jas"], s: 118.95, e: 121.2 },
        { text: "tersenyum lebar", highlights: ["tersenyum", "lebar"], s: 121.35, e: 123.3 },
        { text: "tepat di belakang kepalaku.", highlights: ["belakang", "kepalaku."], s: 123.3, e: 125.8 },
      ]),
      sfx: [
        { file: "horror_boom.mp3", delayFrames: 122, volume: 0.85, loop: false },
        { file: "cctv_static.mp3", delayFrames: 24, volume: 0.42, loop: false },
      ],
    },

    // SHOT 25: 126.12 -> 137.77 + tail ("Menurutmu, apa yang sebenarnya terjadi... Pilih teorimu A, B, atau C...")
    {
      id: "ep03-s25",
      name: "25 — Penutup & Teori A/B/C (Calm Pull-Out CTA)",
      ...span2(126.12, 137.77, timings.outroTailFrames),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.14,
      swayIntensity: 6,
      mid: <ClosingMinimarketMistShot />,
      fg: <FogOverlay opacity={0.62} speed={0.6} />,
      vignetteStrength: 0.9,
      overlayExtra: (
        <>
          <EpisodeTitleBadge
            title="PECAHKAN MISTERINYA"
            subtitle="CREEPYPASTA • EP. 03"
            fadeOutFrame={0}
          />
          <TheoryPollOverlay
            options={[
              {
                key: "A",
                text: "Rekaman live berasal dari ponsel pelaku di belakang",
                appearFrame: Math.round((130.8 - 126.12) * FPS),
              },
              {
                key: "B",
                text: "Kasir mengulang tragedi 5 tahun lalu di tanggal sama",
                appearFrame: Math.round((132.1 - 126.12) * FPS),
              },
              {
                key: "C",
                text: "Sosok berjas hujan sudah bersembunyi sejak awal shift",
                appearFrame: Math.round((133.4 - 126.12) * FPS),
              },
            ]}
          />
          <ClosingOutroDim />
        </>
      ),
      subtitleFontSize: 54,
      subtitles: localSubs(126.12, [
        { text: "Apa yang sebenarnya terjadi", highlights: [], s: 126.65, e: 128.85 },
        { text: "di minimarket malam itu?", highlights: ["malam"], s: 128.85, e: 130.2 },
        { text: "Pilih A, B, atau C", highlights: ["A,", "B,", "C"], s: 130.8, e: 133.3 },
        { text: "di kolom komentar...", highlights: ["komentar..."], s: 133.3, e: 134.9 },
        { text: "jangan kerja shift malam", highlights: ["jangan"], s: 134.9, e: 136.4 },
        { text: "sendirian.", highlights: ["sendirian."], s: 136.4, e: 137.8 },
      ]),
      sfx: [{ file: "ambient_dark.mp3", volume: 0.24, loop: true }],
    },
  ];
};

const SHOTS = buildShots();

export const Ep03RekamanCctvShiftMalam: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.skyTop }}>
      {/* COLD OPEN (0..60 frames = 2.0s) */}
      <Sequence name="00 — Cold Open (2s Hook)" from={0} durationInFrames={COLD_OPEN_FRAMES}>
        <ColdOpenHook
          warningLabel={story.coldOpen.warningLabel}
          hookLine={story.coldOpen.hookLine}
          subHint={story.coldOpen.subHint}
          backgroundVisual={
            <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
              <RaincoatGhostCharacter
                pose="hood-close"
                crimsonEyes={true}
                creepMotion={0.5}
                holdingKnife={true}
              />
            </svg>
          }
        />
        <Audio src={staticFile("audio/sfx/cctv_static.mp3")} volume={0.58} />
        <Audio src={staticFile("audio/sfx/horror_boom.mp3")} volume={0.62} />
      </Sequence>

      {/* 25 UNIQUE PER-SENTENCE VISUAL SHOTS */}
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

      {/* MASTER VOICEOVER TRACKS */}
      <Audio src={staticFile(timings.part1.audioFile)} from={PART1_START} volume={1} />
      <Audio src={staticFile(timings.part2.audioFile)} from={PART2_START} volume={1} />

      {/* AUTO-MUTING DARK AMBIENT BGM */}
      <EpisodeBgmTrack />

      {/* RAZOR-THIN CRIMSON PROGRESS BAR */}
      <HorrorProgressBar />
    </AbsoluteFill>
  );
};
