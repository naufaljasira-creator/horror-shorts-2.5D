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
import { KineticSubtitle, type SubtitleChunk } from "../../components/core/KineticSubtitle";
import { type CameraMode, PaperCutStage } from "../../components/core/PaperCutStage";
import { TheoryPollOverlay } from "../../components/core/TheoryPollOverlay";
import {
  PaperCutPineFoliageFG,
  SemeruTrailMapInsertShot,
  SemeruYear2001Shot,
  TactileDioramaBackdrop,
  TwoMinutesChillShot,
  VellumMistLayer,
  WayangPuppet,
} from "../../components/layers/Ep04DioramaShots";
import { EASINGS, FONTS, SAFE_ZONE, SHADOWS, TYPOGRAPHY } from "../../design/theme";
import story from "./story.json";
import timings from "./timings.json";

const FPS = timings.fps;
const COLD_OPEN_FRAMES = timings.coldOpenFrames;
const DEAD_SILENCE_FRAMES = timings.deadSilenceFrames;
const PART1_START = timings.part1.startFrame;
const PART2_START = timings.part2.startFrame;

const p1Frame = (sec: number): number => PART1_START + Math.round(sec * FPS);
const p2Frame = (sec: number): number => PART2_START + Math.round(sec * FPS);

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

/** Subtle Classy Top Watermark "CaritaHarita" */
const CaritaHaritaWatermark: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 64,
      left: 0,
      right: 0,
      display: "flex",
      justifyContent: "center",
      pointerEvents: "none",
      zIndex: 50,
    }}
  >
    <span
      style={{
        fontFamily: FONTS.title,
        fontSize: 30,
        fontWeight: 700,
        letterSpacing: "0.18em",
        color: "#F3E5C8",
        opacity: 0.72,
        textShadow: "0 3px 12px rgba(0, 0, 0, 0.85)",
      }}
    >
      CaritaHarita
    </span>
  </div>
);

const EpisodeTitleBadge: React.FC<{
  readonly title: string;
  readonly subtitle?: string;
  readonly fadeOutFrame?: number;
}> = ({ title, subtitle, fadeOutFrame = 78 }) => {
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
        top: SAFE_ZONE.top + 18,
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
            color: "#D4BC8B",
            textShadow: SHADOWS.textDark,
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
          color: "#F3E5C8",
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
  readonly swayIntensity?: number;
  readonly cameraShake?: { startFrame: number; durationFrames: number; intensity?: number };
  readonly deadSilenceFrames?: number;
  readonly deadSilenceBlackout?: boolean;
  readonly mid: React.ReactNode;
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
        zoomAmount={shot.zoomAmount ?? 0.1}
        swayIntensity={shot.swayIntensity ?? 9}
        cameraShake={shot.cameraShake}
        deadSilenceFrames={shot.deadSilenceFrames ?? 0}
        deadSilenceBlackout={shot.deadSilenceBlackout ?? false}
        mid={shot.mid}
        fg={shot.fg}
        overlay={
          <>
            <AtmosphereOverlay
              vignetteStrength={shot.vignetteStrength ?? 0.8}
              grainOpacity={0.05}
              mistOpacity={0.14}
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
  return <AbsoluteFill style={{ backgroundColor: "#06090E", opacity: fadeOut }} />;
};

// ===========================================================================
// 22 SHOTS — 100% TACTILE PAPER-CUT ART + WAYANG CHARACTER PUPPETS (ZERO SVG!)
// ===========================================================================
const buildShots = (): ShotConfig[] => {
  const s1 = (startSec: number, endSec: number) => {
    const from = p1Frame(startSec);
    const to = p1Frame(endSec);
    return { from, durationInFrames: Math.max(12, to - from) };
  };
  const s2 = (startSec: number, endSec: number, extraTail = 0) => {
    const from = p2Frame(startSec);
    const to = p2Frame(endSec) + extraTail;
    return { from, durationInFrames: Math.max(12, to - from) };
  };

  const shot18From = timings.deadSilenceStartFrame;
  const shot18To = p2Frame(6.2);

  return [
    // SHOT 01: 0.00 -> 3.45 ("Tahun 2001, libur pasca-Lebaran.")
    {
      id: "ep04-s01",
      name: "01 — Tahun 2001: Semeru Peak Stamp",
      ...s1(0.0, 3.45),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.08,
      mid: <SemeruYear2001Shot />,
      fg: <VellumMistLayer opacity={0.45} speed={1.0} />,
      overlayExtra: (
        <EpisodeTitleBadge title={story.title} subtitle={story.subtitle} fadeOutFrame={96} />
      ),
      subtitles: localSubs(0.0, [
        { text: "Tahun 2001,", highlights: ["2001,"], s: 0.0, e: 1.4 },
        { text: "libur pasca-Lebaran.", highlights: ["pasca-Lebaran."], s: 1.55, e: 3.35 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.42, loop: true }],
    },

    // SHOT 02: 3.45 -> 10.50 ("Tiga sahabat dari Jakarta—Arif, Marsandi, dan Bang Daing—berangkat mendaki Gunung Semeru.")
    {
      id: "ep04-s02",
      name: "02 — Tiga Sahabat Mendaki Semeru (Hero Diorama #1)",
      ...s1(3.45, 10.5),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.12,
      mid: (
        <TactileDioramaBackdrop
          src="images/ep04/scene01_three_hikers.webp"
          objectPosition="50% 62%"
          baseScale={1.04}
          endScale={1.16}
          durationFrames={212}
        />
      ),
      fg: <VellumMistLayer opacity={0.48} speed={1.15} />,
      subtitles: localSubs(3.45, [
        { text: "Tiga sahabat dari Jakarta,", highlights: ["Jakarta,"], s: 3.7, e: 5.3 },
        { text: "Arif, Marsandi, Bang Daing", highlights: ["Arif,", "Bang", "Daing"], s: 5.5, e: 8.1 },
        { text: "mendaki Gunung Semeru.", highlights: ["Semeru."], s: 8.2, e: 10.1 },
      ]),
      sfx: [
        { file: "mountain_wind.mp3", volume: 0.36, loop: true },
        { file: "gravel_footsteps.mp3", volume: 0.4, loop: true },
      ],
    },

    // SHOT 03: 10.50 -> 16.05 ("Awalnya ini hanya perjalanan biasa untuk menikmati puncak tertinggi di Pulau Jawa.")
    {
      id: "ep04-s03",
      name: "03 — Puncak Semeru & 3 Wayang Melangkah",
      ...s1(10.5, 16.05),
      cameraMode: "macro-drift",
      zoomAmount: 0.08,
      mid: (
        <AbsoluteFill>
          <TactileDioramaBackdrop
            src="images/ep04/bg_semeru_peak.webp"
            objectPosition="50% 45%"
            baseScale={1.04}
            endScale={1.12}
            durationFrames={167}
          />
          <WayangPuppet src="images/ep04/char_marsandi.webp" motion="walk" startX={300} startY={1620} endX={520} endY={1540} height={420} durationFrames={167} />
          <WayangPuppet src="images/ep04/char_daing.webp" motion="walk" startX={200} startY={1660} endX={400} endY={1580} height={430} durationFrames={167} />
          <WayangPuppet src="images/ep04/char_arif.webp" motion="walk" startX={110} startY={1700} endX={290} endY={1620} height={440} durationFrames={167} />
        </AbsoluteFill>
      ),
      fg: <VellumMistLayer opacity={0.42} speed={1.2} />,
      subtitles: localSubs(10.5, [
        { text: "Awalnya hanya perjalanan biasa", highlights: [], s: 11.05, e: 13.4 },
        { text: "menikmati puncak tertinggi", highlights: ["puncak"], s: 13.4, e: 14.8 },
        { text: "di Pulau Jawa.", highlights: ["Jawa."], s: 14.8, e: 15.8 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.4, loop: true }],
    },

    // SHOT 04: 16.05 -> 22.80 ("Tak satu pun dari mereka tahu... tidak semuanya akan pulang dengan jumlah yang sama.")
    {
      id: "ep04-s04",
      name: "04 — Firasat: Bang Daing Memudar di Belakang",
      ...s1(16.05, 22.8),
      cameraMode: "dutch-left",
      zoomAmount: 0.12,
      crimsonPulse: 0.16,
      mid: (
        <AbsoluteFill>
          <TactileDioramaBackdrop
            src="images/ep04/bg_mist_ravine.webp"
            objectPosition="50% 60%"
            baseScale={1.06}
            endScale={1.16}
            tintColor="#1A0B0E"
            tintOpacity={0.22}
            durationFrames={203}
          />
          <WayangPuppet src="images/ep04/char_marsandi.webp" motion="walk" startX={660} startY={1580} endX={790} endY={1560} height={460} durationFrames={203} />
          <WayangPuppet src="images/ep04/char_arif.webp" motion="walk" startX={480} startY={1620} endX={600} endY={1600} height={470} durationFrames={203} />
          <WayangPuppet src="images/ep04/char_daing.webp" motion="dissolve" startX={300} startY={1640} endX={300} endY={1640} height={470} durationFrames={203} />
        </AbsoluteFill>
      ),
      fg: <VellumMistLayer opacity={0.58} speed={1.35} />,
      subtitles: localSubs(16.05, [
        { text: "Tak satu pun dari mereka tahu...", highlights: ["tahu..."], s: 16.45, e: 18.2 },
        { text: "tidak semuanya akan pulang", highlights: ["tidak", "pulang"], s: 18.7, e: 20.4 },
        { text: "dengan jumlah yang sama.", highlights: ["jumlah", "sama."], s: 20.4, e: 22.0 },
      ]),
      sfx: [
        { file: "ambient_dark.mp3", volume: 0.32, loop: true },
        { file: "heartbeat.mp3", volume: 0.45, loop: true },
      ],
    },

    // SHOT 05: 22.80 -> 30.15 ("Sejak melewati Ranu Kumbolo hingga mendekati kawasan Kalimati, suasana gunung terasa berbeda.")
    {
      id: "ep04-s05",
      name: "05 — Peta Jalur: Ranu Kumbolo ke Kalimati",
      ...s1(22.8, 30.15),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.08,
      vignetteStrength: 0.62,
      mid: <SemeruTrailMapInsertShot />,
      subtitles: localSubs(22.8, [
        { text: "Melewati Ranu Kumbolo", highlights: ["Ranu", "Kumbolo"], s: 23.9, e: 25.8 },
        { text: "hingga kawasan Kalimati,", highlights: ["Kalimati,"], s: 25.8, e: 27.6 },
        { text: "suasana terasa berbeda.", highlights: ["berbeda."], s: 27.8, e: 29.9 },
      ]),
      sfx: [
        { file: "paper_rustle.mp3", delayFrames: 12, volume: 0.55, loop: false },
        { file: "mountain_wind.mp3", volume: 0.35, loop: true },
      ],
    },

    // SHOT 06: 30.15 -> 35.90 ("Kabut tipis turun lebih cepat dari biasanya, memeluk pepohonan pinus yang sunyi.")
    {
      id: "ep04-s06",
      name: "06 — Ranu Kumbolo & Kabut Pinus (Hero Diorama #2)",
      ...s1(30.15, 35.9),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.12,
      mid: (
        <TactileDioramaBackdrop
          src="images/ep04/scene02_ranu_kumbolo.webp"
          objectPosition="50% 42%"
          baseScale={1.16}
          endScale={1.04}
          durationFrames={173}
        />
      ),
      fg: <VellumMistLayer opacity={0.68} speed={1.55} />,
      subtitles: localSubs(30.15, [
        { text: "Kabut tipis turun lebih cepat,", highlights: ["Kabut"], s: 30.65, e: 33.4 },
        { text: "memeluk pepohonan pinus", highlights: ["pinus"], s: 33.65, e: 35.1 },
        { text: "yang sunyi.", highlights: ["sunyi."], s: 35.1, e: 35.8 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.52, loop: true }],
    },

    // SHOT 07: 35.90 -> 42.80 ("Kondisi fisik Arif mulai menurun drastis, langkahnya makin berat dan tertinggal di belakang.")
    {
      id: "ep04-s07",
      name: "07 — Arif Berjalan Berat di Hutan Kalimati (Wayang)",
      ...s1(35.9, 42.8),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.08,
      mid: (
        <AbsoluteFill>
          <TactileDioramaBackdrop
            src="images/ep04/bg_kalimati_pines.webp"
            objectPosition="50% 55%"
            baseScale={1.04}
            endScale={1.12}
            durationFrames={207}
          />
          <WayangPuppet src="images/ep04/char_arif.webp" motion="exhausted" startX={280} startY={1620} endX={580} endY={1580} height={580} durationFrames={207} />
        </AbsoluteFill>
      ),
      fg: (
        <>
          <VellumMistLayer opacity={0.5} speed={1.15} />
          <PaperCutPineFoliageFG intensity={1.1} />
        </>
      ),
      subtitles: localSubs(35.9, [
        { text: "Kondisi fisik Arif", highlights: ["Arif"], s: 36.4, e: 38.0 },
        { text: "mulai menurun drastis,", highlights: ["menurun"], s: 38.0, e: 39.5 },
        { text: "langkahnya makin berat", highlights: ["berat"], s: 39.5, e: 41.0 },
        { text: "tertinggal di belakang.", highlights: ["belakang."], s: 41.0, e: 42.5 },
      ]),
      sfx: [
        { file: "gravel_footsteps.mp3", volume: 0.48, loop: true },
        { file: "heartbeat.mp3", volume: 0.5, loop: true },
      ],
    },

    // SHOT 08: 42.80 -> 49.40 ("Di jalur menuju Puncak Mahameru, kelelahan dan ego perlahan memecah kekompakan mereka.")
    {
      id: "ep04-s08",
      name: "08 — Jalur Puncak Mahameru: Tim Terpecah (Hero Diorama #3)",
      ...s1(42.8, 49.4),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.12,
      mid: (
        <TactileDioramaBackdrop
          src="images/ep04/scene03_mahameru_split.webp"
          objectPosition="50% 48%"
          baseScale={1.04}
          endScale={1.16}
          durationFrames={198}
        />
      ),
      fg: <VellumMistLayer opacity={0.52} speed={1.25} />,
      overlayExtra: (
        <ClueBadge clueNumber={1} text="ROMBONGAN TERPECAH DI JALUR MAHAMERU" startFrame={42} endFrame={185} />
      ),
      subtitles: localSubs(42.8, [
        { text: "Di jalur Puncak Mahameru,", highlights: ["Mahameru,"], s: 43.75, e: 45.7 },
        { text: "kelelahan dan ego", highlights: ["ego"], s: 45.7, e: 47.2 },
        { text: "memecah kekompakan mereka.", highlights: ["memecah"], s: 47.2, e: 49.1 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.46, loop: true }],
    },

    // SHOT 09: 49.40 -> 54.30 ("Marsandi memilih berjalan lebih dulu demi mengejar matahari terbit di puncak.")
    {
      id: "ep04-s09",
      name: "09 — Marsandi Mendaki Lebih Dulu (Wayang Climb)",
      ...s1(49.4, 54.3),
      cameraMode: "macro-drift",
      zoomAmount: 0.08,
      mid: (
        <AbsoluteFill>
          <TactileDioramaBackdrop
            src="images/ep04/bg_mahameru_dawn.webp"
            objectPosition="50% 40%"
            baseScale={1.04}
            endScale={1.14}
            durationFrames={147}
          />
          <WayangPuppet src="images/ep04/char_marsandi.webp" motion="climb" startX={320} startY={1620} endX={680} endY={1320} height={540} durationFrames={147} />
        </AbsoluteFill>
      ),
      fg: <VellumMistLayer opacity={0.46} speed={1.35} />,
      subtitles: localSubs(49.4, [
        { text: "Marsandi berjalan lebih dulu", highlights: ["Marsandi"], s: 49.85, e: 51.9 },
        { text: "mengejar matahari terbit.", highlights: ["terbit."], s: 51.9, e: 54.0 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.5, loop: true }],
    },

    // SHOT 10: 54.30 -> 62.10 ("Melihat kondisi Arif yang tak lagi sanggup memaksakan diri, Bang Daing memutuskan menemani Arif untuk turun lebih dulu.")
    {
      id: "ep04-s10",
      name: "10 — Bang Daing & Arif Turun Bersama (Wayang Walk)",
      ...s1(54.3, 62.1),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.08,
      mid: (
        <AbsoluteFill>
          <TactileDioramaBackdrop
            src="images/ep04/bg_kalimati_pines.webp"
            objectPosition="50% 72%"
            baseScale={1.08}
            endScale={1.16}
            tintColor="#08121E"
            tintOpacity={0.18}
            durationFrames={234}
          />
          <WayangPuppet src="images/ep04/char_daing.webp" motion="walk" startX={740} startY={1560} endX={410} endY={1640} height={540} flipX={true} durationFrames={234} />
          <WayangPuppet src="images/ep04/char_arif.webp" motion="exhausted" startX={890} startY={1540} endX={570} endY={1620} height={530} flipX={true} durationFrames={234} />
        </AbsoluteFill>
      ),
      fg: (
        <>
          <VellumMistLayer opacity={0.5} speed={1.2} />
          <PaperCutPineFoliageFG intensity={0.9} />
        </>
      ),
      subtitles: localSubs(54.3, [
        { text: "Melihat Arif tak sanggup lagi,", highlights: ["Arif"], s: 54.7, e: 57.5 },
        { text: "Bang Daing menemani Arif", highlights: ["Bang", "Daing"], s: 57.5, e: 59.8 },
        { text: "untuk turun lebih dulu.", highlights: ["turun"], s: 59.8, e: 61.5 },
      ]),
      sfx: [
        { file: "gravel_footsteps.mp3", volume: 0.45, loop: true },
        { file: "mountain_wind.mp3", volume: 0.35, loop: true },
      ],
    },

    // SHOT 11: 62.10 -> 67.40 ("Jalur turun yang mereka lewati mendadak terasa asing dan sangat sepi.")
    {
      id: "ep04-s11",
      name: "11 — Jalur Turun Mendadak Asing & Sepi",
      ...s1(62.1, 67.4),
      cameraMode: "dutch-right",
      zoomAmount: 0.12,
      mid: (
        <TactileDioramaBackdrop
          src="images/ep04/bg_empty_sand.webp"
          objectPosition="50% 35%"
          baseScale={1.04}
          endScale={1.16}
          durationFrames={159}
        />
      ),
      fg: <VellumMistLayer opacity={0.62} speed={1.45} />,
      subtitles: localSubs(62.1, [
        { text: "Jalur turun mendadak", highlights: ["mendadak"], s: 63.1, e: 64.9 },
        { text: "terasa asing dan sepi.", highlights: ["asing", "sepi."], s: 64.9, e: 67.1 },
      ]),
      sfx: [{ file: "ambient_dark.mp3", volume: 0.34, loop: true }],
    },

    // SHOT 12: 67.40 -> 72.15 ("Tak ada suara pendaki lain, bahkan suara burung pun menghilang sepenuhnya.")
    {
      id: "ep04-s12",
      name: "12 — Dahan Pinus Sunyi Tanpa Burung",
      ...s1(67.4, 72.15),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.1,
      mid: (
        <TactileDioramaBackdrop
          src="images/ep04/bg_silent_branch.webp"
          objectPosition="50% 45%"
          baseScale={1.14}
          endScale={1.04}
          durationFrames={143}
        />
      ),
      fg: <VellumMistLayer opacity={0.44} speed={1.1} />,
      subtitles: localSubs(67.4, [
        { text: "Tak ada pendaki lain,", highlights: ["Tak"], s: 67.85, e: 69.6 },
        { text: "suara burung pun menghilang.", highlights: ["menghilang."], s: 69.6, e: 71.85 },
      ]),
      sfx: [{ file: "ambient_dark.mp3", volume: 0.38, loop: true }],
    },

    // SHOT 13: 72.15 -> 77.65 ("Hanya gesekan pasir vulkanik di bawah sepatu dan angin dingin yang menusuk tulang.")
    {
      id: "ep04-s13",
      name: "13 — Langkah di Pasir Vulkanik & Angin Dingin (Wayang)",
      ...s1(72.15, 77.65),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <TactileDioramaBackdrop
            src="images/ep04/bg_mahameru_dawn.webp"
            objectPosition="50% 80%"
            baseScale={1.14}
            endScale={1.24}
            tintColor="#08121E"
            tintOpacity={0.32}
            durationFrames={165}
          />
          <WayangPuppet src="images/ep04/char_arif.webp" motion="walk" startX={300} startY={1660} endX={580} endY={1660} height={600} durationFrames={165} />
          <WayangPuppet src="images/ep04/char_daing.webp" motion="walk" startX={510} startY={1640} endX={770} endY={1640} height={580} durationFrames={165} />
        </AbsoluteFill>
      ),
      fg: <VellumMistLayer opacity={0.58} speed={1.65} />,
      subtitles: localSubs(72.15, [
        { text: "Hanya gesekan pasir vulkanik", highlights: ["pasir"], s: 72.55, e: 74.9 },
        { text: "dan angin dingin menusuk.", highlights: ["dingin"], s: 74.9, e: 76.7 },
      ]),
      sfx: [
        { file: "gravel_footsteps.mp3", volume: 0.62, loop: true },
        { file: "mountain_wind.mp3", volume: 0.52, loop: true },
      ],
    },

    // SHOT 14: 77.65 -> 83.35 ("Di tengah jalur berkabut itu, Arif mendadak merasa ingin buang air kecil.")
    {
      id: "ep04-s14",
      name: "14 — Arif Berhenti di Pinggir Jalur Berkabut",
      ...s1(77.65, 83.35),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <TactileDioramaBackdrop
            src="images/ep04/bg_kalimati_pines.webp"
            objectPosition="25% 55%"
            baseScale={1.12}
            endScale={1.22}
            durationFrames={171}
          />
          <WayangPuppet src="images/ep04/char_arif_back.webp" motion="exhausted" startX={520} startY={1640} endX={540} endY={1640} height={620} durationFrames={171} />
        </AbsoluteFill>
      ),
      fg: <VellumMistLayer opacity={0.54} speed={1.1} />,
      subtitles: localSubs(77.65, [
        { text: "Di tengah jalur berkabut,", highlights: ["berkabut,"], s: 78.65, e: 80.5 },
        { text: "Arif ingin buang air kecil.", highlights: ["Arif"], s: 80.65, e: 83.05 },
      ]),
      sfx: [{ file: "heartbeat.mp3", volume: 0.54, loop: true }],
    },

    // SHOT 15: 83.35 -> 87.65 ("Ia menepuk bahu Bang Daing dan meminta waktu sebentar di pinggir jalur.")
    {
      id: "ep04-s15",
      name: "15 — Arif Menepuk Bahu Bang Daing (Wayang Lean)",
      ...s1(83.35, 87.65),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.08,
      mid: (
        <AbsoluteFill>
          <TactileDioramaBackdrop
            src="images/ep04/bg_empty_sand.webp"
            objectPosition="50% 62%"
            baseScale={1.12}
            endScale={1.2}
            durationFrames={129}
          />
          <WayangPuppet src="images/ep04/char_daing.webp" motion="nod-wait" startX={650} startY={1640} height={610} flipX={true} durationFrames={129} />
          <WayangPuppet src="images/ep04/char_arif.webp" motion="tap-lean" startX={420} startY={1650} height={610} durationFrames={129} />
        </AbsoluteFill>
      ),
      fg: <VellumMistLayer opacity={0.5} speed={0.95} />,
      overlayExtra: (
        <ClueBadge clueNumber={2} text="ARIF IZIN 2 MENIT — BANG DAING MENUNGGU" startFrame={16} endFrame={120} />
      ),
      subtitles: localSubs(83.35, [
        { text: "Ia menepuk bahu Bang Daing,", highlights: ["Bang", "Daing,"], s: 83.75, e: 85.5 },
        { text: "minta waktu sebentar.", highlights: ["sebentar."], s: 85.5, e: 87.35 },
      ]),
      sfx: [{ file: "heartbeat.mp3", volume: 0.58, loop: true }],
    },

    // SHOT 16: 87.65 -> 94.40 ("Bang Daing hanya mengangguk pelan, lalu berdiri menunggu tepat beberapa langkah di belakangnya.")
    {
      id: "ep04-s16",
      name: "16 — Bang Daing Mengangguk & Menunggu di Kabut (Wayang)",
      ...s1(87.65, 94.4),
      cameraMode: "macro-drift",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <TactileDioramaBackdrop
            src="images/ep04/bg_kalimati_pines.webp"
            objectPosition="75% 58%"
            baseScale={1.14}
            endScale={1.24}
            tintColor="#08121E"
            tintOpacity={0.22}
            durationFrames={202}
          />
          <WayangPuppet src="images/ep04/char_daing.webp" motion="nod-wait" startX={540} startY={1640} height={660} durationFrames={202} />
        </AbsoluteFill>
      ),
      fg: <VellumMistLayer opacity={0.62} speed={1.2} />,
      subtitles: localSubs(87.65, [
        { text: "Bang Daing mengangguk pelan,", highlights: ["pelan,"], s: 88.05, e: 89.8 },
        { text: "berdiri menunggu tepat", highlights: ["menunggu"], s: 89.8, e: 91.5 },
        { text: "beberapa langkah di belakang.", highlights: ["belakang."], s: 91.5, e: 93.0 },
      ]),
      sfx: [{ file: "heartbeat.mp3", volume: 0.62, loop: true }],
    },

    // SHOT 17: 94.40 -> 105.55 ("Arif membelakangi jalur hanya sekitar dua menit... angin berhenti... dingin menusuk.")
    {
      id: "ep04-s17-timer",
      name: "17 — Dua Menit: Angin Berhenti & Udara Membeku",
      ...s1(94.4, 105.55),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.12,
      crimsonPulse: 0.24,
      mid: <TwoMinutesChillShot />,
      fg: <VellumMistLayer opacity={0.56} speed={0.45} />,
      subtitles: localSubs(94.4, [
        { text: "Arif membelakangi jalur", highlights: [], s: 94.85, e: 96.2 },
        { text: "hanya sekitar dua menit.", highlights: ["dua", "menit."], s: 96.2, e: 97.6 },
        { text: "Angin tiba-tiba berhenti...", highlights: ["berhenti..."], s: 98.05, e: 101.9 },
        { text: "udara berubah dingin menusuk.", highlights: ["dingin", "menusuk."], s: 102.45, e: 105.35 },
      ]),
      sfx: [{ file: "riser.mp3", delayFrames: 140, volume: 0.82, loop: false }],
    },

    // SHOT 18 (DEAD SILENCE 15f + CLIMAX!): "Begitu Arif selesai dan berbalik badan... tubuhnya langsung membeku."
    {
      id: "ep04-s18-climax",
      name: "18 — KLIMAKS: Dead Silence & Arif Membeku (Hero Diorama #4)",
      from: shot18From,
      durationInFrames: shot18To - shot18From,
      cameraMode: "climax-shake",
      zoomAmount: 0.18,
      deadSilenceFrames: DEAD_SILENCE_FRAMES,
      deadSilenceBlackout: true,
      cameraShake: { startFrame: DEAD_SILENCE_FRAMES + 4, durationFrames: 26, intensity: 24 },
      flashAtFrame: DEAD_SILENCE_FRAMES + 4,
      flashColor: "#F3E5C8",
      flashMaxOpacity: 0.6,
      glitchAtFrame: DEAD_SILENCE_FRAMES + 4,
      glitchDuration: 14,
      crimsonPulse: 0.36,
      mid: (
        <TactileDioramaBackdrop
          src="images/ep04/scene04_empty_trail.webp"
          objectPosition="50% 60%"
          baseScale={1.06}
          endScale={1.22}
          durationFrames={201}
        />
      ),
      fg: <VellumMistLayer opacity={0.68} speed={1.8} crimsonHint={true} />,
      subtitles: localSubs(0.0, [
        { text: "Begitu Arif berbalik badan...", highlights: ["berbalik"], s: 0.2, e: 3.1 },
        { text: "tubuhnya langsung membeku.", highlights: ["membeku."], s: 3.45, e: 5.5 },
      ]),
      sfx: [
        { file: "horror_boom.mp3", delayFrames: DEAD_SILENCE_FRAMES + 2, volume: 0.96, loop: false },
        { file: "heartbeat.mp3", delayFrames: DEAD_SILENCE_FRAMES + 18, volume: 0.72, loop: true },
      ],
    },

    // SHOT 19: part2 6.20 -> 16.40 ("Tempat Bang Daing berdiri tadi kini kosong melompong... tak ada jejak sepatu...")
    {
      id: "ep04-s19",
      name: "19 — Jalur Pasir Vulkanik Kosong Tanpa Jejak",
      ...s2(6.2, 16.4),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.14,
      crimsonPulse: 0.28,
      mid: (
        <TactileDioramaBackdrop
          src="images/ep04/bg_empty_sand.webp"
          objectPosition="50% 78%"
          baseScale={1.12}
          endScale={1.28}
          durationFrames={306}
        />
      ),
      fg: <VellumMistLayer opacity={0.64} speed={1.5} />,
      overlayExtra: (
        <ClueBadge clueNumber={3} text="KOSONG MELOMPONG — TAK ADA JEJAK SEPATU" startFrame={36} endFrame={285} />
      ),
      subtitles: localSubs(6.2, [
        { text: "Tempat Bang Daing berdiri", highlights: ["Bang", "Daing"], s: 6.65, e: 8.3 },
        { text: "kini kosong melompong.", highlights: ["kosong"], s: 8.3, e: 9.7 },
        { text: "Tak ada sosoknya,", highlights: ["Tak"], s: 10.1, e: 11.4 },
        { text: "tak ada suara langkah,", highlights: [], s: 11.4, e: 13.0 },
        { text: "tak ada jejak sepatu.", highlights: ["jejak", "sepatu."], s: 13.0, e: 16.1 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.45, loop: true }],
    },

    // SHOT 20: part2 16.40 -> 22.30 ("Bang Daing raib begitu saja dalam dua menit, seolah ditelan kabut Semeru.")
    {
      id: "ep04-s20",
      name: "20 — Bang Daing Memudar Ditelan Kabut (Wayang Dissolve)",
      ...s2(16.4, 22.3),
      cameraMode: "dutch-left",
      zoomAmount: 0.14,
      crimsonPulse: 0.34,
      mid: (
        <AbsoluteFill>
          <TactileDioramaBackdrop
            src="images/ep04/bg_mist_ravine.webp"
            objectPosition="50% 42%"
            baseScale={1.08}
            endScale={1.2}
            tintColor="#220A0E"
            tintOpacity={0.28}
            durationFrames={177}
          />
          <WayangPuppet src="images/ep04/char_daing.webp" motion="dissolve" startX={540} startY={1580} height={600} durationFrames={177} />
        </AbsoluteFill>
      ),
      fg: <VellumMistLayer opacity={0.74} speed={1.7} crimsonHint={true} />,
      subtitles: localSubs(16.4, [
        { text: "Bang Daing raib begitu saja", highlights: ["raib"], s: 16.8, e: 18.9 },
        { text: "dalam dua menit,", highlights: ["dua", "menit,"], s: 18.9, e: 20.1 },
        { text: "ditelan kabut Semeru.", highlights: ["kabut", "Semeru."], s: 20.1, e: 21.8 },
      ]),
      sfx: [{ file: "distant_echo.mp3", delayFrames: 18, volume: 0.65, loop: false }],
    },

    // SHOT 21: part2 22.30 -> 30.00 ("Arif berteriak memanggil nama sahabatnya sekuat tenaga, tapi hanya gema kosong yang kembali...")
    {
      id: "ep04-s21",
      name: "21 — Arif Berteriak ke Jurang Kabut (Hero Diorama #5)",
      ...s2(22.3, 30.0),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.14,
      mid: (
        <TactileDioramaBackdrop
          src="images/ep04/scene05_arif_shouting.webp"
          objectPosition="50% 48%"
          baseScale={1.16}
          endScale={1.04}
          durationFrames={231}
        />
      ),
      fg: <VellumMistLayer opacity={0.62} speed={1.4} />,
      subtitles: localSubs(22.3, [
        { text: "Arif berteriak memanggil", highlights: ["berteriak"], s: 22.65, e: 24.4 },
        { text: "nama sahabatnya,", highlights: [], s: 24.4, e: 25.8 },
        { text: "hanya gema kosong kembali.", highlights: ["gema", "kosong"], s: 26.2, e: 29.1 },
      ]),
      sfx: [
        { file: "distant_echo.mp3", delayFrames: 12, volume: 0.75, loop: false },
        { file: "mountain_wind.mp3", volume: 0.42, loop: true },
      ],
    },

    // SHOT 22: part2 30.00 -> end + outro ("Ke mana perginya Bang Daing? Tulis dugaanmu & lanjut Part 2!")
    {
      id: "ep04-s22",
      name: "22 — Cliffhanger & Teori A/B/C Menuju Part 2",
      ...s2(30.0, timings.part2.durationSec, timings.outroTailFrames),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.1,
      vignetteStrength: 0.86,
      mid: (
        <TactileDioramaBackdrop
          src="images/ep04/bg_mist_ravine.webp"
          objectPosition="50% 30%"
          baseScale={1.14}
          endScale={1.04}
          tintColor="#08121E"
          tintOpacity={0.28}
          durationFrames={380}
        />
      ),
      fg: <VellumMistLayer opacity={0.55} speed={1.0} />,
      overlayExtra: (
        <>
          <EpisodeTitleBadge title="LANJUT KE PART 2" subtitle="CARITA HARITA • SEMERU" fadeOutFrame={0} />
          <TheoryPollOverlay
            options={[
              {
                key: "A",
                text: "Bang Daing terpeleset ke jurang kabut tanpa sempat bersuara",
                appearFrame: Math.round((31.2 - 30.0) * FPS),
              },
              {
                key: "B",
                text: "Jalur gunung 'disembunyikan' penunggu Semeru dalam 2 menit",
                appearFrame: Math.round((32.8 - 30.0) * FPS),
              },
              {
                key: "C",
                text: "Sosok yang menemani Arif turun sejak awal bukan Bang Daing",
                appearFrame: Math.round((34.4 - 30.0) * FPS),
              },
            ]}
          />
          <ClosingOutroDim />
        </>
      ),
      subtitleFontSize: 54,
      subtitles: localSubs(30.0, [
        { text: "Ke mana perginya Bang Daing?", highlights: ["Bang", "Daing?"], s: 30.0, e: 32.5 },
        { text: "Tulis dugaanmu di komentar...", highlights: ["komentar..."], s: 33.2, e: 35.4 },
        { text: "lanjut ke Part 2!", highlights: ["Part", "2!"], s: 35.7, e: 40.9 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.32, loop: true }],
    },
  ];
};

const SHOTS = buildShots();

export const Ep04SemeruPart1: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#08101A" }}>
      {/* COLD OPEN (0..60 frames = 2.0s) */}
      <Sequence name="00 — Cold Open (2s Hook)" from={0} durationInFrames={COLD_OPEN_FRAMES}>
        <ColdOpenHook
          warningLabel={story.coldOpen.warningLabel}
          hookLine={story.coldOpen.hookLine}
          subHint={story.coldOpen.subHint}
          backgroundVisual={
            <TactileDioramaBackdrop
              src="images/ep04/bg_semeru_peak.webp"
              objectPosition="50% 45%"
              baseScale={1.06}
              endScale={1.16}
              durationFrames={COLD_OPEN_FRAMES}
            />
          }
        />
        <Audio src={staticFile("audio/sfx/mountain_wind.mp3")} volume={0.55} />
        <Audio src={staticFile("audio/sfx/horror_boom.mp3")} volume={0.62} />
      </Sequence>

      {/* 22 SHOTS — 100% TACTILE DIORAMA ART + ANIMATED WAYANG PUPPETS */}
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

      {/* CLASSY TOP "CaritaHarita" WATERMARK (NO RED PROGRESS BAR!) */}
      <CaritaHaritaWatermark />
    </AbsoluteFill>
  );
};
