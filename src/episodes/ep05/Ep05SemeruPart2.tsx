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
  ArticulatedWayangPuppet,
  CampfireGlowLayer,
  Ep05Backdrop,
  RipplingLakeWaterLayer,
  SarMissingReportInsert,
  SilkyMountainFog,
  SwayingPineTreesFG,
  SweepingSearchlightLayer,
} from "../../components/layers/Ep05LivingDiorama";
import { EASINGS, FONTS, SAFE_ZONE, SHADOWS, TYPOGRAPHY } from "../../design/theme";
import story from "./story.json";
import timings from "./timings.json";

const FPS = timings.fps;
const COLD_OPEN_FRAMES = timings.coldOpenFrames;
const DEAD_SILENCE_FRAMES = timings.deadSilenceFrames;
const PART1_START = timings.part1.startFrame;
const PART2_START = timings.part2.startFrame;

const p1 = (sec: number): number => PART1_START + Math.round(sec * FPS);
const p2 = (sec: number): number => PART2_START + Math.round(sec * FPS);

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

/** Classy Top Watermark "CaritaHarita" (Zero Red Timeline Bar!) */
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
  const opacityIn = interpolate(frame, [4, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASINGS.cinematic });
  const opacityOut =
    fadeOutFrame > 0
      ? interpolate(frame, [fadeOutFrame - 16, fadeOutFrame], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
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
        <div style={{ fontFamily: FONTS.subtitle, fontSize: 23, fontWeight: 800, letterSpacing: "0.22em", textTransform: "uppercase", color: "#D4BC8B", textShadow: SHADOWS.textDark, marginBottom: 10 }}>
          {subtitle}
        </div>
      )}
      <h1 style={{ margin: 0, fontFamily: FONTS.title, fontSize: TYPOGRAPHY.titleSizeMin, fontWeight: 700, lineHeight: 1.06, letterSpacing: "0.05em", color: "#F3E5C8", textShadow: SHADOWS.textDark }}>
        {title}
      </h1>
    </div>
  );
};

const EpisodeBgmTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const silenceStart = timings.deadSilenceStartFrame;
  const isDeadSilence = frame >= silenceStart && frame < silenceStart + DEAD_SILENCE_FRAMES;
  const introFade = interpolate(frame, [0, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const outroFade = interpolate(frame, [Math.max(0, durationInFrames - 45), durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Audio src={staticFile("audio/sfx/bgm_horror.mp3")} loop volume={isDeadSilence ? 0 : 0.13 * introFade * outroFade} />;
};

type ShotSfx = { readonly file: string; readonly delayFrames?: number; readonly volume: number; readonly loop?: boolean };

type ShotConfig = {
  readonly id: string;
  readonly name: string;
  readonly from: number;
  readonly durationInFrames: number;
  readonly cameraMode: CameraMode;
  readonly zoomAmount?: number;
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
  const sfxTailFade = interpolate(frame, [Math.max(0, durationInFrames - 6), durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <PaperCutStage
        seed={shot.id}
        cameraMode={shot.cameraMode}
        zoomAmount={shot.zoomAmount ?? 0.1}
        swayIntensity={8}
        cameraShake={shot.cameraShake}
        deadSilenceFrames={shot.deadSilenceFrames ?? 0}
        deadSilenceBlackout={shot.deadSilenceBlackout ?? false}
        mid={shot.mid}
        fg={shot.fg}
        overlay={
          <>
            <AtmosphereOverlay
              vignetteStrength={shot.vignetteStrength ?? 0.78}
              grainOpacity={0.05}
              mistOpacity={0.12}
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
        <Audio key={`${shot.id}-sfx-${idx}`} src={staticFile(`audio/sfx/${item.file}`)} from={item.delayFrames ?? 0} loop={item.loop ?? false} volume={item.volume * sfxTailFade} />
      ))}
    </AbsoluteFill>
  );
};

const ClosingOutroDim: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 28), durationInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (fadeOut <= 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: "#06090E", opacity: fadeOut }} />;
};

// ===========================================================================
// 16 100%-UNIQUE LIVING SHOTS (EVERY SENTENCE CHANGES, ARTICULATED WAYANG!)
// ===========================================================================
const buildShots = (): ShotConfig[] => {
  const s1 = (a: number, b: number) => ({ from: p1(a), durationInFrames: Math.max(12, p1(b) - p1(a)) });
  const s2 = (a: number, b: number, tail = 0) => ({ from: p2(a), durationInFrames: Math.max(12, p2(b) - p2(a) + tail) });

  const climaxFrom = timings.deadSilenceStartFrame;
  const climaxTo = p2(9.75);

  return [
    // SHOT 01: 0.00 -> 5.95 ("Setelah Bang Daing raib tanpa jejak dalam 2 menit, Arif berlari panik menuruni jalur pasir Semeru.")
    {
      id: "ep05-s01",
      name: "01 — Arif Berlari Panik Turun Jalur Pasir (Ep05 Exclusive)",
      ...s1(0.0, 5.95),
      cameraMode: "handheld-run",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <Ep05Backdrop src="images/ep05/ep05_scree_descent.webp" objectPosition="50% 55%" baseScale={1.06} endScale={1.16} durationFrames={178} />
          <ArticulatedWayangPuppet src="images/ep04/char_arif.webp" motion="run-panic" expression="panic" startX={240} startY={1520} endX={760} endY={1660} height={540} durationFrames={178} />
        </AbsoluteFill>
      ),
      fg: (
        <>
          <SilkyMountainFog opacity={0.48} speed={1.2} />
          <SwayingPineTreesFG wind={1.2} />
        </>
      ),
      overlayExtra: <EpisodeTitleBadge title={story.title} subtitle={story.subtitle} fadeOutFrame={96} />,
      subtitles: localSubs(0.0, [
        { text: "Setelah Bang Daing raib,", highlights: ["raib,"], s: 0.0, e: 2.8 },
        { text: "Arif berlari panik menuruni", highlights: ["panik"], s: 2.8, e: 4.5 },
        { text: "jalur pasir Semeru.", highlights: ["Semeru."], s: 4.5, e: 5.7 },
      ]),
      sfx: [
        { file: "footsteps_run.mp3", volume: 0.65, loop: false },
        { file: "mountain_wind.mp3", volume: 0.42, loop: true },
      ],
    },

    // SHOT 02: 5.95 -> 12.45 ("Napasnya tersengal, jantungnya nyaris meledak saat tiba di titik kumpul dan bertemu Marsandi.")
    {
      id: "ep05-s02",
      name: "02 — Bertemu Marsandi di Pos Tenda & Api Unggun",
      ...s1(5.95, 12.45),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.08,
      mid: (
        <AbsoluteFill>
          <Ep05Backdrop src="images/ep05/bg_pos_kalimati.webp" objectPosition="50% 55%" baseScale={1.04} endScale={1.12} durationFrames={195} />
          <CampfireGlowLayer x={540} y={1560} />
          <ArticulatedWayangPuppet src="images/ep04/char_marsandi.webp" motion="stand-dread" startX={720} startY={1620} height={540} flipX={true} durationFrames={195} />
          <ArticulatedWayangPuppet src="images/ep04/char_arif.webp" motion="pant-tremble" startX={320} startY={1630} endX={420} endY={1630} height={540} durationFrames={195} />
        </AbsoluteFill>
      ),
      fg: <SilkyMountainFog opacity={0.38} speed={0.8} />,
      subtitles: localSubs(5.95, [
        { text: "Napasnya tersengal,", highlights: ["tersengal,"], s: 6.3, e: 7.5 },
        { text: "jantungnya nyaris meledak", highlights: ["meledak"], s: 7.8, e: 9.8 },
        { text: "saat bertemu Marsandi.", highlights: ["Marsandi."], s: 9.8, e: 12.0 },
      ]),
      sfx: [
        { file: "campfire_crackle.mp3", volume: 0.45, loop: true },
        { file: "heartbeat.mp3", volume: 0.56, loop: true },
      ],
    },

    // SHOT 03: 12.45 -> 21.85 ("Dengan suara gemetar, Arif menceritakan semuanya... Wajah Marsandi langsung pucat.")
    {
      id: "ep05-s03",
      name: "03 — Close-Up Zoom-In Wajah Pucat & Panik",
      ...s1(12.45, 21.85),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.22,
      mid: (
        <Ep05Backdrop
          src="images/ep05/ep05_closeup_pale_panic.webp"
          objectPosition="50% 38%"
          baseScale={1.04}
          endScale={1.28}
          durationFrames={282}
        />
      ),
      fg: <SilkyMountainFog opacity={0.36} speed={0.85} />,
      subtitles: localSubs(12.45, [
        { text: "Dengan suara gemetar,", highlights: ["gemetar,"], s: 12.95, e: 15.5 },
        { text: "Bang Daing lenyap begitu saja", highlights: ["lenyap"], s: 16.0, e: 19.2 },
        { text: "Wajah Marsandi langsung pucat.", highlights: ["pucat."], s: 19.95, e: 21.6 },
      ]),
      sfx: [{ file: "heartbeat.mp3", volume: 0.58, loop: true }],
    },

    // SHOT 04: 21.85 -> 27.90 ("Mereka berdua segera naik kembali menyusuri jalur yang sama sambil berteriak memanggil nama Bang Daing.")
    {
      id: "ep05-s04",
      name: "04 — Arif & Marsandi Naik Berteriak Memanggil",
      ...s1(21.85, 27.9),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <Ep05Backdrop src="images/ep05/ep05_scree_descent.webp" objectPosition="50% 35%" baseScale={1.08} endScale={1.18} durationFrames={182} />
          <ArticulatedWayangPuppet src="images/ep04/char_marsandi.webp" motion="shout-call" expression="panic" startX={430} startY={1600} endX={520} endY={1540} height={540} durationFrames={182} />
          <ArticulatedWayangPuppet src="images/ep04/char_arif.webp" motion="shout-call" expression="panic" startX={260} startY={1640} endX={360} endY={1580} height={540} durationFrames={182} />
        </AbsoluteFill>
      ),
      fg: <SilkyMountainFog opacity={0.5} speed={1.1} />,
      subtitles: localSubs(21.85, [
        { text: "Mereka segera naik kembali", highlights: ["naik"], s: 22.15, e: 24.8 },
        { text: "berteriak memanggil Bang Daing.", highlights: ["Bang", "Daing."], s: 24.8, e: 27.6 },
      ]),
      sfx: [{ file: "distant_echo.mp3", delayFrames: 55, volume: 0.65, loop: false }],
    },

    // SHOT 05: 27.90 -> 34.85 ("Namun lereng Semeru tetap membisu. Kabut pekat terus turun menyelimuti hutan pinus Kalimati.")
    {
      id: "ep05-s05",
      name: "05 — Hutan Pinus Kalimati Membisu & Berkabut",
      ...s1(27.9, 34.85),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.12,
      mid: <Ep05Backdrop src="images/ep05/ep05_kalimati_ravine.webp" objectPosition="50% 45%" baseScale={1.14} endScale={1.04} durationFrames={208} />,
      fg: (
        <>
          <SilkyMountainFog opacity={0.64} speed={1.2} />
          <SwayingPineTreesFG wind={1.3} />
        </>
      ),
      subtitles: localSubs(27.9, [
        { text: "Lereng Semeru tetap membisu.", highlights: ["membisu."], s: 28.35, e: 30.8 },
        { text: "Kabut pekat terus turun", highlights: ["Kabut"], s: 31.45, e: 33.2 },
        { text: "menyelimuti hutan Kalimati.", highlights: ["Kalimati."], s: 33.2, e: 34.6 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.5, loop: true }],
    },

    // SHOT 06: 34.85 -> 40.70 ("Setiap teriakan mereka hanya memantul menjadi gema hampa di antara jurang dan pepohonan tua.")
    {
      id: "ep05-s06",
      name: "06 — Gema Hampa di Jurang Semeru",
      ...s1(34.85, 40.7),
      cameraMode: "dutch-left",
      zoomAmount: 0.12,
      mid: <Ep05Backdrop src="images/ep05/bg_sar_search.webp" objectPosition="50% 30%" baseScale={1.08} endScale={1.2} durationFrames={176} />,
      fg: <SilkyMountainFog opacity={0.62} speed={1.15} />,
      subtitles: localSubs(34.85, [
        { text: "Setiap teriakan mereka", highlights: [], s: 35.2, e: 37.2 },
        { text: "memantul jadi gema hampa.", highlights: ["gema", "hampa."], s: 37.2, e: 40.4 },
      ]),
      sfx: [{ file: "distant_echo.mp3", delayFrames: 18, volume: 0.72, loop: false }],
    },

    // SHOT 07: 40.70 -> 51.05 ("Keesokan harinya, kabar hilangnya Bang Daing memicu operasi pencarian besar-besaran. Tim SAR, relawan, warga lokal...")
    {
      id: "ep05-s07",
      name: "07 — Operasi Tim SAR & Warga Lokal (Senter & Lentera Hidup!)",
      ...s1(40.7, 51.05),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <Ep05Backdrop src="images/ep05/bg_sar_search.webp" objectPosition="50% 50%" baseScale={1.04} endScale={1.14} durationFrames={310} />
          <SweepingSearchlightLayer />
          <ArticulatedWayangPuppet src="images/ep05/char_sar.webp" motion="search-sweep" startX={280} startY={1620} endX={520} endY={1580} height={560} withFlashlight={true} durationFrames={310} />
          <ArticulatedWayangPuppet src="images/ep05/char_warga.webp" motion="lantern-guide" startX={660} startY={1640} endX={780} endY={1610} height={540} flipX={true} withLanternGlow={true} durationFrames={310} />
        </AbsoluteFill>
      ),
      fg: <SilkyMountainFog opacity={0.48} speed={1.0} />,
      overlayExtra: <ClueBadge clueNumber={1} text="TIM SAR & WARGA MENYISIR SEMUA JALUR" startFrame={35} endFrame={280} />,
      subtitles: localSubs(40.7, [
        { text: "Keesokan harinya,", highlights: [], s: 41.1, e: 42.3 },
        { text: "operasi pencarian besar-besaran.", highlights: ["besar-besaran."], s: 42.6, e: 46.1 },
        { text: "Tim SAR hingga warga lokal", highlights: ["Tim", "SAR"], s: 46.6, e: 50.8 },
      ]),
      sfx: [
        { file: "gravel_footsteps.mp3", volume: 0.5, loop: true },
        { file: "mountain_wind.mp3", volume: 0.4, loop: true },
      ],
    },

    // SHOT 08: 51.05 -> 55.60 ("...dari lereng Mahameru, hutan Kalimati, sampai tepian Ranu Kumbolo.")
    {
      id: "ep05-s08",
      name: "08 — Danau Ranu Kumbolo Malam & Air Bergerak",
      ...s1(51.05, 55.6),
      cameraMode: "macro-drift",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <Ep05Backdrop src="images/ep05/ep05_ranu_kumbolo_night.webp" objectPosition="50% 55%" baseScale={1.06} endScale={1.14} durationFrames={136} />
          <RipplingLakeWaterLayer />
          <SweepingSearchlightLayer />
        </AbsoluteFill>
      ),
      fg: <SilkyMountainFog opacity={0.46} speed={0.9} />,
      subtitles: localSubs(51.05, [
        { text: "Dari lereng Mahameru,", highlights: ["Mahameru,"], s: 51.35, e: 53.0 },
        { text: "sampai tepian Ranu Kumbolo.", highlights: ["Ranu", "Kumbolo."], s: 53.0, e: 55.3 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.44, loop: true }],
    },

    // SHOT 09: 55.60 -> 61.30 ("Hari berganti minggu. Ratusan langkah telah menyusuri jurang terjal dan semak lebat.")
    {
      id: "ep05-s09",
      name: "09 — Hari Berganti Minggu: Jurang & Semak Lebat",
      ...s1(55.6, 61.3),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.12,
      mid: (
        <AbsoluteFill>
          <Ep05Backdrop src="images/ep05/ep05_kalimati_ravine.webp" objectPosition="50% 70%" baseScale={1.08} endScale={1.18} durationFrames={171} />
          <ArticulatedWayangPuppet src="images/ep05/char_sar.webp" motion="search-sweep" expression="dread" startX={660} startY={1620} endX={360} endY={1620} height={560} flipX={true} withFlashlight={true} durationFrames={171} />
        </AbsoluteFill>
      ),
      fg: (
        <>
          <SilkyMountainFog opacity={0.54} speed={1.1} />
          <SwayingPineTreesFG wind={1.0} />
        </>
      ),
      subtitles: localSubs(55.6, [
        { text: "Hari berganti minggu.", highlights: ["minggu."], s: 56.1, e: 57.3 },
        { text: "Ratusan langkah menyusuri", highlights: [], s: 57.75, e: 59.6 },
        { text: "jurang terjal dan semak.", highlights: ["jurang"], s: 59.6, e: 61.0 },
      ]),
      sfx: [{ file: "gravel_footsteps.mp3", volume: 0.54, loop: true }],
    },

    // SHOT 10: 61.30 -> 72.80 ("Anehnya, tidak ditemukan satu pun petunjuk—tak ada tas keril, tak ada kupluk, tak ada bekas tergelincir...")
    {
      id: "ep05-s10",
      name: "10 — Laporan SAR: Hasil Nihil (Parchment Report)",
      ...s1(61.3, 72.8),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.08,
      vignetteStrength: 0.62,
      mid: <SarMissingReportInsert />,
      overlayExtra: <ClueBadge clueNumber={2} text="BERMINGGU-MINGGU NIHIL — TAK ADA SATU PUN JEJAK" startFrame={45} endFrame={320} />,
      subtitles: localSubs(61.3, [
        { text: "Anehnya, tak ada satu pun petunjuk.", highlights: ["Anehnya,"], s: 61.65, e: 64.7 },
        { text: "Tak ada tas keril, tak ada kupluk,", highlights: ["tas", "kupluk,"], s: 65.2, e: 69.0 },
        { text: "seolah ditelan utuh oleh gunung.", highlights: ["ditelan", "gunung."], s: 69.25, e: 72.5 },
      ]),
      sfx: [
        { file: "paper_rustle.mp3", delayFrames: 10, volume: 0.55, loop: false },
        { file: "heartbeat.mp3", volume: 0.52, loop: true },
      ],
    },

    // SHOT 11: 72.80 -> 83.25 ("Di malam terakhir pencarian, suhu turun menusuk tulang. Di tenda pos yang remang, Arif menatap kabut gelap...")
    {
      id: "ep05-s11",
      name: "11 — Malam Terakhir di Tenda Pos & Api Unggun Meredup",
      ...s1(72.8, 83.25),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <Ep05Backdrop src="images/ep05/bg_tent_interior.webp" objectPosition="50% 48%" baseScale={1.04} endScale={1.14} durationFrames={314} />
          <ArticulatedWayangPuppet src="images/ep04/char_arif_back.webp" motion="stand-dread" startX={390} startY={1660} height={600} durationFrames={314} />
        </AbsoluteFill>
      ),
      fg: <SilkyMountainFog opacity={0.56} speed={0.85} />,
      subtitles: localSubs(72.8, [
        { text: "Di malam terakhir pencarian,", highlights: ["terakhir"], s: 73.25, e: 75.0 },
        { text: "suhu turun menusuk tulang.", highlights: ["menusuk"], s: 75.0, e: 76.6 },
        { text: "Di tenda pos yang remang,", highlights: ["tenda"], s: 77.1, e: 79.0 },
        { text: "Arif menatap kabut gelap.", highlights: ["kabut", "gelap."], s: 79.0, e: 82.9 },
      ]),
      sfx: [
        { file: "campfire_crackle.mp3", volume: 0.36, loop: true },
        { file: "riser.mp3", delayFrames: 185, volume: 0.78, loop: false },
      ],
    },

    // SHOT 12 (DEAD SILENCE 15f + CLIMAX!): "Tepat tengah malam, kabut di depan tenda tiba-tiba berembus kencang... suara langkah berat berhenti tepat di luar pintu tenda."
    {
      id: "ep05-s12-climax",
      name: "12 — KLIMAKS: Dead Silence & Langkah Berat di Depan Tenda",
      from: climaxFrom,
      durationInFrames: climaxTo - climaxFrom,
      cameraMode: "climax-shake",
      zoomAmount: 0.16,
      deadSilenceFrames: DEAD_SILENCE_FRAMES,
      deadSilenceBlackout: true,
      cameraShake: { startFrame: DEAD_SILENCE_FRAMES + 4, durationFrames: 26, intensity: 22 },
      flashAtFrame: DEAD_SILENCE_FRAMES + 4,
      flashColor: "#F3E5C8",
      flashMaxOpacity: 0.52,
      crimsonPulse: 0.34,
      mid: (
        <AbsoluteFill>
          <Ep05Backdrop src="images/ep05/bg_empty_camp_night.webp" objectPosition="50% 50%" baseScale={1.06} endScale={1.2} durationFrames={308} />
          <CampfireGlowLayer x={260} y={1620} />
        </AbsoluteFill>
      ),
      fg: (
        <>
          <SilkyMountainFog opacity={0.72} speed={1.9} crimsonHint={true} />
          <SwayingPineTreesFG wind={1.8} />
        </>
      ),
      overlayExtra: <ClueBadge clueNumber={3} text="LANGKAH BERAT BERHENTI TEPAT DI DEPAN TENDA" startFrame={65} endFrame={290} />,
      subtitles: localSubs(0.0, [
        { text: "Tepat tengah malam,", highlights: ["tengah", "malam,"], s: 0.45, e: 1.6 },
        { text: "kabut berembus kencang...", highlights: ["kencang..."], s: 1.8, e: 4.1 },
        { text: "terdengar suara langkah berat", highlights: ["langkah", "berat"], s: 4.8, e: 7.4 },
        { text: "berhenti tepat di pintu tenda.", highlights: ["pintu", "tenda."], s: 7.4, e: 9.5 },
      ]),
      sfx: [
        { file: "horror_boom.mp3", delayFrames: DEAD_SILENCE_FRAMES + 2, volume: 0.94, loop: false },
        { file: "slow_footsteps.mp3", delayFrames: DEAD_SILENCE_FRAMES + 95, volume: 0.78, loop: false },
      ],
    },

    // SHOT 13: part2 9.75 -> 19.30 ("Saat Arif memberanikan diri membuka resleting tenda, tidak ada siapa-siapa di sana—hanya bau tanah basah dan angin sedingin es.")
    {
      id: "ep05-s13",
      name: "13 — Resleting Tenda Dibuka: Kosong & Angin Sedingin Es",
      ...s2(9.75, 19.3),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.14,
      crimsonPulse: 0.24,
      mid: (
        <Ep05Backdrop
          src="images/ep05/bg_tent_interior.webp"
          objectPosition="50% 42%"
          baseScale={1.18}
          endScale={1.34}
          tintColor="#06111F"
          tintOpacity={0.28}
          durationFrames={286}
        />
      ),
      fg: <SilkyMountainFog opacity={0.68} speed={1.5} />,
      subtitles: localSubs(9.75, [
        { text: "Saat membuka resleting tenda,", highlights: ["resleting"], s: 10.15, e: 13.0 },
        { text: "tidak ada siapa-siapa di sana.", highlights: ["tidak", "siapa-siapa"], s: 13.3, e: 15.2 },
        { text: "Hanya bau tanah basah", highlights: ["tanah", "basah"], s: 15.5, e: 17.2 },
        { text: "dan angin sedingin es.", highlights: ["sedingin", "es."], s: 17.2, e: 19.0 },
      ]),
      sfx: [
        { file: "tent_zipper.mp3", delayFrames: 18, volume: 0.78, loop: false },
        { file: "mountain_wind.mp3", volume: 0.56, loop: true },
      ],
    },

    // SHOT 14: part2 19.30 -> 30.85 ("Pencarian resmi dihentikan tanpa hasil. Dalam keputusasaan... mereka menempuh satu cara terakhir di luar nalar.")
    {
      id: "ep05-s14",
      name: "14 — Pencarian Dihentikan: Satu Cara di Luar Nalar",
      ...s2(19.3, 30.85),
      cameraMode: "dutch-right",
      zoomAmount: 0.12,
      mid: (
        <AbsoluteFill>
          <Ep05Backdrop src="images/ep05/bg_pos_kalimati.webp" objectPosition="50% 35%" baseScale={1.1} endScale={1.2} tintColor="#160A0E" tintOpacity={0.26} durationFrames={346} />
          <ArticulatedWayangPuppet src="images/ep05/char_warga.webp" motion="lantern-guide" startX={540} startY={1640} height={600} withLanternGlow={true} durationFrames={346} />
        </AbsoluteFill>
      ),
      fg: <SilkyMountainFog opacity={0.62} speed={1.0} />,
      subtitles: localSubs(19.3, [
        { text: "Pencarian resmi dihentikan", highlights: ["dihentikan"], s: 19.6, e: 22.4 },
        { text: "tanpa hasil.", highlights: ["tanpa", "hasil."], s: 22.4, e: 23.6 },
        { text: "Mereka menempuh satu cara", highlights: ["satu", "cara"], s: 24.1, e: 28.0 },
        { text: "terakhir di luar nalar.", highlights: ["luar", "nalar."], s: 28.0, e: 30.5 },
      ]),
      sfx: [{ file: "ambient_dark.mp3", volume: 0.36, loop: true }],
    },

    // SHOT 15: part2 30.85 -> end + outro ("Tulis teorimu di komentar... bersiaplah untuk Part Tiga, akhir kisah yang paling membuat bulu kuduk berdiri.")
    {
      id: "ep05-s15",
      name: "15 — Cliffhanger & Teori A/B/C Menuju Part 3 (Tamat)",
      ...s2(30.85, timings.part2.durationSec, timings.outroTailFrames),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.1,
      vignetteStrength: 0.86,
      mid: <Ep05Backdrop src="images/ep05/bg_sar_search.webp" objectPosition="50% 35%" baseScale={1.14} endScale={1.04} tintColor="#08121E" tintOpacity={0.3} durationFrames={294} />,
      fg: <SilkyMountainFog opacity={0.54} speed={0.9} />,
      overlayExtra: (
        <>
          <EpisodeTitleBadge title="LANJUT PART 3 (TAMAT)" subtitle="CARITA HARITA • SEMERU" fadeOutFrame={0} />
          <TheoryPollOverlay
            options={[
              { key: "A", text: "Langkah di depan tenda itu adalah Bang Daing yang ingin pamit", appearFrame: 12 },
              { key: "B", text: "Penunggu Kalimati memperingatkan tim agar segera turun", appearFrame: 48 },
              { key: "C", text: "Ritual di Part 3 akan mengungkap nasib asli Bang Daing", appearFrame: 84 },
            ]}
          />
          <ClosingOutroDim />
        </>
      ),
      subtitleFontSize: 54,
      subtitles: localSubs(30.85, [
        { text: "Tulis teorimu di komentar...", highlights: ["komentar..."], s: 31.2, e: 33.4 },
        { text: "bersiaplah untuk Part Tiga,", highlights: ["Part", "Tiga,"], s: 33.6, e: 36.2 },
        { text: "akhir yang paling merinding.", highlights: ["merinding."], s: 36.4, e: 39.2 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.34, loop: true }],
    },
  ];
};

const SHOTS = buildShots();

export const Ep05SemeruPart2: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#08101A" }}>
      {/* COLD OPEN (0..60 frames = 2.0s) */}
      <Sequence name="00 — Cold Open (2s Hook)" from={0} durationInFrames={COLD_OPEN_FRAMES}>
        <ColdOpenHook
          warningLabel={story.coldOpen.warningLabel}
          hookLine={story.coldOpen.hookLine}
          subHint={story.coldOpen.subHint}
          backgroundVisual={
            <Ep05Backdrop src="images/ep05/bg_sar_search.webp" objectPosition="50% 45%" baseScale={1.06} endScale={1.16} durationFrames={COLD_OPEN_FRAMES} />
          }
        />
        <Audio src={staticFile("audio/sfx/mountain_wind.mp3")} volume={0.55} />
        <Audio src={staticFile("audio/sfx/horror_boom.mp3")} volume={0.62} />
      </Sequence>

      {/* 15 LIVING SHOTS — ARTICULATED WAYANG + CAMPFIRE + SEARCHLIGHTS + SILKY FOG */}
      {SHOTS.map((shot) => (
        <Sequence key={shot.id} name={shot.name} from={shot.from} durationInFrames={shot.durationInFrames}>
          <CinematicShot shot={shot} />
        </Sequence>
      ))}

      {/* MASTER VOICEOVER TRACKS */}
      <Audio src={staticFile(timings.part1.audioFile)} from={PART1_START} volume={1} />
      <Audio src={staticFile(timings.part2.audioFile)} from={PART2_START} volume={1} />

      {/* AUTO-MUTING DARK AMBIENT BGM */}
      <EpisodeBgmTrack />

      {/* CLASSY TOP "CaritaHarita" WATERMARK (NO RED TIMELINE BAR!) */}
      <CaritaHaritaWatermark />
    </AbsoluteFill>
  );
};
