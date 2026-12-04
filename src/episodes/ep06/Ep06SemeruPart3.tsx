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
  CandleFlickerLayer,
  CelestialGlowLayer,
  DawnMotesLayer,
  Ep06Backdrop,
  IncenseSmokeLayer,
  ParchmentDarisCalligraphyLayer,
  SlowDriftingCloudsLayer,
  SmoothMistLayer,
  SmoothWayangPuppet,
  TrainPassingNightLayer,
} from "../../components/layers/Ep06LivingDiorama";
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
        zoomAmount={Math.min(shot.zoomAmount ?? 0.04, 0.06)}
        swayIntensity={0.6}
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
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 30), durationInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (fadeOut <= 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: "#06090E", opacity: fadeOut }} />;
};

// ===========================================================================
// 15 SENTENCES = 15 100%-UNIQUE SCENES (ZERO REPEATS, SMOOTH WAYANG PUPPETS)
// ===========================================================================
const buildShots = (): ShotConfig[] => {
  const s1 = (a: number, b: number) => ({ from: p1(a), durationInFrames: Math.max(12, p1(b) - p1(a)) });
  const s2 = (a: number, b: number, tail = 0) => ({ from: p2(a), durationInFrames: Math.max(12, p2(b) - p2(a) + tail) });

  const climaxFrom = timings.deadSilenceStartFrame;
  const climaxTo = p2(7.55);

  return [
    // KALIMAT 01: 0.00 -> 5.65 ("Berminggu-minggu pencarian di Gunung Semeru resmi dihentikan tanpa membawa kabar apa pun.")
    {
      id: "ep06-s01",
      name: "01 — Pos Basecamp Semeru Ditinggalkan (Senja)",
      ...s1(0.0, 5.65),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.04,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg01_basecamp_dusk.webp" baseScale={1.05} endScale={1.02} durationFrames={170} />
          <CelestialGlowLayer mode="night-moon" cx={540} cy={320} />
          <SlowDriftingCloudsLayer opacity={0.38} />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.48} speed={0.9} />,
      overlayExtra: <EpisodeTitleBadge title={story.title} subtitle={story.subtitle} fadeOutFrame={96} />,
      subtitles: localSubs(0.0, [
        { text: "Berminggu-minggu pencarian", highlights: ["Berminggu-minggu"], s: 0.0, e: 2.4 },
        { text: "resmi dihentikan tanpa kabar.", highlights: ["dihentikan"], s: 2.4, e: 5.2 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.42, loop: true }],
    },

    // KALIMAT 02: 5.65 -> 13.55 ("Arif dan Marsandi terpaksa pulang ke Jakarta dengan hati hancur dan rasa bersalah yang terus menghantui.")
    {
      id: "ep06-s02",
      name: "02 — Kereta Malam Pulang ke Jakarta (Smooth Wayang)",
      ...s1(5.65, 13.55),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.08,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg02_night_train_home.webp" baseScale={1.04} endScale={1.12} durationFrames={237} />
          <TrainPassingNightLayer />
          <SmoothWayangPuppet src="images/ep06/char_arif_sit.webp" motion="train-sway" startX={370} startY={1640} height={520} durationFrames={237} />
          <SmoothWayangPuppet src="images/ep06/char_marsandi_sit.webp" motion="train-sway" startX={710} startY={1640} height={520} flipX={true} durationFrames={237} />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.3} speed={0.7} />,
      subtitles: localSubs(5.65, [
        { text: "Arif dan Marsandi terpaksa", highlights: ["Arif", "Marsandi"], s: 6.1, e: 8.6 },
        { text: "pulang dengan hati hancur", highlights: ["hancur"], s: 8.6, e: 10.6 },
        { text: "dan rasa bersalah menghantui.", highlights: ["bersalah"], s: 10.6, e: 13.0 },
      ]),
      sfx: [{ file: "train_ambience.mp3", volume: 0.34, loop: true }],
    },

    // KALIMAT 03: 13.55 -> 20.65 ("Keluarga dan sahabat tidak sanggup menerima kenyataan bahwa Bang Daing hilang begitu saja tanpa kejelasan.")
    {
      id: "ep06-s03",
      name: "03 — Beranda Rumah & Kursi Kosong Menunggu",
      ...s1(13.55, 20.65),
      cameraMode: "macro-drift",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg03_grieving_home_porch.webp" baseScale={1.04} endScale={1.14} durationFrames={213} />
          <CandleFlickerLayer x={640} y={980} radius={320} />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.34} speed={0.65} />,
      subtitles: localSubs(13.55, [
        { text: "Keluarga tak sanggup menerima", highlights: ["Keluarga"], s: 14.1, e: 16.9 },
        { text: "Bang Daing hilang tanpa kejelasan.", highlights: ["kejelasan."], s: 16.9, e: 20.1 },
      ]),
      sfx: [{ file: "ambient_dark.mp3", volume: 0.32, loop: true }],
    },

    // KALIMAT 04: 20.65 -> 26.80 ("Dalam keputusasaan, mereka memutuskan menempuh cara di luar nalar untuk mencari jawaban.")
    {
      id: "ep06-s04",
      name: "04 — Rumah Kayu Terpencil Tengah Malam",
      ...s1(20.65, 26.8),
      cameraMode: "dutch-left",
      zoomAmount: 0.12,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg04_village_ritual_house.webp" baseScale={1.04} endScale={1.16} durationFrames={184} />
          <CandleFlickerLayer x={540} y={1020} radius={260} />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.5} speed={0.95} />,
      subtitles: localSubs(20.65, [
        { text: "Dalam keputusasaan,", highlights: ["keputusasaan,"], s: 21.1, e: 22.8 },
        { text: "mereka menempuh cara", highlights: [], s: 22.8, e: 24.6 },
        { text: "di luar nalar.", highlights: ["luar", "nalar."], s: 24.6, e: 26.3 },
      ]),
      sfx: [{ file: "heartbeat.mp3", volume: 0.52, loop: true }],
    },

    // KALIMAT 05: 26.80 -> 33.75 ("Di sebuah ruangan temaram beraroma kemenyan, mereka mencoba media ritual tradisional jelangkung.")
    {
      id: "ep06-s05",
      name: "05 — Ruangan Kemenyan & Meja Ritual (Smooth Wayang)",
      ...s1(26.8, 33.75),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg05_ritual_room_table.webp" baseScale={1.04} endScale={1.12} durationFrames={209} />
          <CandleFlickerLayer x={540} y={1280} radius={380} />
          <IncenseSmokeLayer x={540} y={1420} />
          <SmoothWayangPuppet src="images/ep06/char_arif_sit.webp" motion="sit-grief" startX={270} startY={1660} height={490} durationFrames={209} />
          <SmoothWayangPuppet src="images/ep06/char_marsandi_sit.webp" motion="sit-grief" startX={810} startY={1660} height={490} flipX={true} durationFrames={209} />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.38} speed={0.75} />,
      subtitles: localSubs(26.8, [
        { text: "Di ruangan beraroma kemenyan,", highlights: ["kemenyan,"], s: 27.3, e: 30.2 },
        { text: "mereka mencoba ritual jelangkung.", highlights: ["jelangkung."], s: 30.2, e: 33.3 },
      ]),
      sfx: [{ file: "ambient_dark.mp3", volume: 0.36, loop: true }],
    },

    // KALIMAT 06: 33.75 -> 40.50 ("Suasana ruangan mendadak terasa berat saat boneka kayu jelangkung itu mulai bergerak pelan di genggaman.")
    {
      id: "ep06-s06",
      name: "06 — Boneka Kayu Jelangkung Mulai Bergerak (Smooth Wayang)",
      ...s1(33.75, 40.5),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.12,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg06_jelangkung_altar.webp" baseScale={1.04} endScale={1.14} durationFrames={203} />
          <CandleFlickerLayer x={540} y={1220} radius={360} />
          <SmoothWayangPuppet src="images/ep06/char_jelangkung.webp" motion="jelangkung-write" startX={540} startY={1440} height={540} durationFrames={203} />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.44} speed={0.85} />,
      overlayExtra: <ClueBadge clueNumber={1} text="BONEKA JELANGKUNG BERGERAK SENDIRI" startFrame={35} endFrame={185} />,
      subtitles: localSubs(33.75, [
        { text: "Ruangan terasa berat,", highlights: ["berat,"], s: 34.2, e: 36.5 },
        { text: "jelangkung bergerak pelan.", highlights: ["bergerak"], s: 36.5, e: 40.1 },
      ]),
      sfx: [
        { file: "door_creak.mp3", delayFrames: 55, volume: 0.45, loop: false },
        { file: "heartbeat.mp3", volume: 0.58, loop: true },
      ],
    },

    // KALIMAT 07: 40.50 -> 46.65 ("Entitas yang hadir mengaku bahwa dirinya adalah Daris... nama asli dari Bang Daing.")
    {
      id: "ep06-s07",
      name: "07 — Perkamen Menulis Nama Asli: DARIS",
      ...s1(40.5, 46.65),
      cameraMode: "macro-drift",
      zoomAmount: 0.1,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg07_parchment_closeup.webp" baseScale={1.04} endScale={1.12} durationFrames={184} />
          <CandleFlickerLayer x={380} y={760} radius={420} />
          <ParchmentDarisCalligraphyLayer />
        </AbsoluteFill>
      ),
      overlayExtra: <ClueBadge clueNumber={2} text="ENTITAS MENGAKU SEBAGAI DARIS (BANG DAING)" startFrame={45} endFrame={170} />,
      subtitles: localSubs(40.5, [
        { text: "Entitas itu mengaku bernama", highlights: [], s: 40.85, e: 43.3 },
        { text: "\"DARIS\"... nama asli Bang Daing.", highlights: ["\"DARIS\"...", "Bang", "Daing."], s: 43.3, e: 46.1 },
      ]),
      sfx: [
        { file: "paper_rustle.mp3", delayFrames: 18, volume: 0.58, loop: false },
        { file: "heartbeat.mp3", volume: 0.62, loop: true },
      ],
    },

    // KALIMAT 08: 46.65 -> 52.80 ("Tak mau langsung percaya, Arif menanyakan satu hal dengan suara bergetar dan air mata tertahan.")
    {
      id: "ep06-s08",
      name: "08 — Close-Up Arif Bertanya dengan Air Mata Tertahan",
      ...s1(46.65, 52.8),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.14,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg08_arif_teary_closeup.webp" objectPosition="50% 40%" baseScale={1.04} endScale={1.18} durationFrames={185} />
          <CandleFlickerLayer x={360} y={980} radius={380} />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.3} speed={0.6} />,
      subtitles: localSubs(46.65, [
        { text: "Tak mau langsung percaya,", highlights: [], s: 47.1, e: 48.9 },
        { text: "Arif bertanya dengan suara", highlights: ["Arif"], s: 48.9, e: 50.8 },
        { text: "bergetar dan air mata tertahan.", highlights: ["bergetar"], s: 50.8, e: 52.4 },
      ]),
      sfx: [{ file: "heartbeat.mp3", volume: 0.64, loop: true }],
    },

    // KALIMAT 09: 52.80 -> 59.40 ("Ia menanyakan detail pakaian terakhir yang dikenakan Bang Daing sesaat sebelum menghilang di jalur Semeru.")
    {
      id: "ep06-s09",
      name: "09 — Pertanyaan Uji: Detail Pakaian Terakhir Bang Daing",
      ...s1(52.8, 59.4),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.12,
      mid: <Ep06Backdrop src="images/ep06/bg09_last_clothes_memory.webp" baseScale={1.04} endScale={1.16} durationFrames={198} />,
      fg: <SmoothMistLayer opacity={0.48} speed={1.0} />,
      subtitles: localSubs(52.8, [
        { text: "Ia menanyakan detail pakaian", highlights: ["pakaian"], s: 53.2, e: 55.6 },
        { text: "terakhir Bang Daing", highlights: ["terakhir"], s: 55.6, e: 57.1 },
        { text: "sebelum menghilang di Semeru.", highlights: ["Semeru."], s: 57.1, e: 58.9 },
      ]),
      sfx: [{ file: "riser.mp3", delayFrames: 65, volume: 0.84, loop: false }],
    },

    // KALIMAT 10 (DEAD SILENCE 15f + CLIMAX!): "Seketika ruangan terasa membeku saat jawaban yang muncul persis 100% dengan pakaian terakhir Bang Daing."
    {
      id: "ep06-s10-climax",
      name: "10 — KLIMAKS: Dead Silence & Jawaban 100% Persis",
      from: climaxFrom,
      durationInFrames: climaxTo - climaxFrom,
      cameraMode: "climax-shake",
      zoomAmount: 0.16,
      deadSilenceFrames: DEAD_SILENCE_FRAMES,
      deadSilenceBlackout: true,
      cameraShake: { startFrame: DEAD_SILENCE_FRAMES + 4, durationFrames: 26, intensity: 24 },
      flashAtFrame: DEAD_SILENCE_FRAMES + 4,
      flashColor: "#F3E5C8",
      flashMaxOpacity: 0.56,
      crimsonPulse: 0.36,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg10_candle_wind_snuff.webp" baseScale={1.06} endScale={1.2} durationFrames={241} />
          <CandleFlickerLayer x={540} y={1020} radius={320} dying={true} />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.62} speed={1.6} crimsonHint={true} />,
      overlayExtra: <ClueBadge clueNumber={3} text="JAWABAN PERSIS 100% — PAKAIAN TERAKHIR" startFrame={32} endFrame={220} />,
      subtitles: localSubs(0.0, [
        { text: "Ruangan terasa membeku...", highlights: ["membeku..."], s: 0.45, e: 2.8 },
        { text: "jawabannya persis 100%", highlights: ["100%"], s: 2.8, e: 5.2 },
        { text: "pakaian terakhir Bang Daing.", highlights: ["Bang", "Daing."], s: 5.2, e: 7.1 },
      ]),
      sfx: [
        { file: "horror_boom.mp3", delayFrames: DEAD_SILENCE_FRAMES + 2, volume: 0.94, loop: false },
        { file: "candle_draft.mp3", delayFrames: DEAD_SILENCE_FRAMES + 4, volume: 0.72, loop: false },
      ],
    },

    // KALIMAT 11: part2 7.55 -> 12.85 ("Seketika itu juga harapan terakhir keluarga dan sahabat runtuh berkeping-keping.")
    {
      id: "ep06-s11",
      name: "11 — Harapan Terakhir Runtuh Berkeping-keping",
      ...s2(7.55, 12.85),
      cameraMode: "dutch-right",
      zoomAmount: 0.12,
      crimsonPulse: 0.24,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg11_shattered_hope_lamp.webp" baseScale={1.04} endScale={1.16} durationFrames={159} />
          <CandleFlickerLayer x={540} y={1180} radius={220} dying={true} />
          <IncenseSmokeLayer x={540} y={1180} />
        </AbsoluteFill>
      ),
      subtitles: localSubs(7.55, [
        { text: "Harapan terakhir keluarga", highlights: ["Harapan"], s: 8.1, e: 10.2 },
        { text: "dan sahabat runtuh berkeping.", highlights: ["runtuh"], s: 10.2, e: 12.4 },
      ]),
      sfx: [{ file: "heartbeat.mp3", volume: 0.56, loop: true }],
    },

    // KALIMAT 12: part2 12.85 -> 20.30 ("Sahabat mereka ternyata tidak pernah benar-benar turun... ia telah berpulang selamanya di dekapan Gunung Semeru.")
    {
      id: "ep06-s12",
      name: "12 — Perpisahan: Bang Daing di Dekapan Semeru (Smooth Wayang)",
      ...s2(12.85, 20.3),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.04,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg12_semeru_spirit_farewell.webp" baseScale={1.06} endScale={1.02} durationFrames={224} />
          <CelestialGlowLayer mode="night-moon" cx={540} cy={310} />
          <SlowDriftingCloudsLayer opacity={0.34} />
          <SmoothWayangPuppet src="images/ep06/char_daing_spirit.webp" motion="spirit-farewell" startX={540} startY={1540} height={540} durationFrames={224} />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.58} speed={0.85} />,
      subtitles: localSubs(12.85, [
        { text: "Ia tak pernah benar-benar turun...", highlights: ["turun..."], s: 13.3, e: 16.0 },
        { text: "telah berpulang selamanya", highlights: ["berpulang"], s: 16.0, e: 18.0 },
        { text: "di dekapan Gunung Semeru.", highlights: ["Semeru."], s: 18.0, e: 19.9 },
      ]),
      sfx: [{ file: "dawn_calm.mp3", volume: 0.45, loop: false }],
    },

    // KALIMAT 13: part2 20.30 -> 25.75 ("Kisah nyata ini menjadi pengingat keras bagi siapa pun yang ingin melangkah ke alam bebas.")
    {
      id: "ep06-s13",
      name: "13 — Fajar Semeru: Pengingat Keras di Alam Bebas",
      ...s2(20.3, 25.75),
      cameraMode: "slow-zoom-in",
      zoomAmount: 0.04,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg13_semeru_dawn_horizon.webp" baseScale={1.02} endScale={1.06} durationFrames={164} />
          <CelestialGlowLayer mode="dawn-sun" cx={540} cy={420} />
          <SlowDriftingCloudsLayer warmDawn={true} opacity={0.42} />
          <DawnMotesLayer />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.34} speed={0.6} warmDawn={true} />,
      subtitles: localSubs(20.3, [
        { text: "Kisah nyata ini menjadi", highlights: ["nyata"], s: 20.75, e: 22.8 },
        { text: "pengingat bagi pendaki.", highlights: ["pengingat"], s: 22.8, e: 25.4 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.28, loop: true }],
    },

    // KALIMAT 14: part2 25.75 -> 33.15 ("Selalu jaga adab, patuhi aturan adat, jaga kekompakan tim dan minta restu jujur kepada orang tua.")
    {
      id: "ep06-s14",
      name: "14 — Pesan Moral: Adab, Adat, Tim & Restu Orang Tua",
      ...s2(25.75, 33.15),
      cameraMode: "macro-drift",
      zoomAmount: 0.08,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg14_boots_compass_tribute.webp" baseScale={1.04} endScale={1.12} durationFrames={222} />
          <DawnMotesLayer />
        </AbsoluteFill>
      ),
      subtitles: localSubs(25.75, [
        { text: "Jaga adab & patuhi adat,", highlights: ["adab", "adat,"], s: 26.2, e: 28.9 },
        { text: "jaga kekompakan tim,", highlights: ["kekompakan"], s: 28.9, e: 30.8 },
        { text: "minta restu orang tua.", highlights: ["restu", "orang", "tua."], s: 30.8, e: 32.8 },
      ]),
      sfx: [{ file: "dawn_calm.mp3", volume: 0.36, loop: false }],
    },

    // KALIMAT 15: part2 33.15 -> end + outro ("Karena gunung bukan hanya soal menaklukkan puncak... tapi tentang siapa yang kembali pulang dengan selamat.")
    {
      id: "ep06-s15",
      name: "15 — Penutup & Penghormatan: Kembali Pulang dengan Selamat",
      ...s2(33.15, timings.part2.durationSec, timings.outroTailFrames),
      cameraMode: "slow-zoom-out",
      zoomAmount: 0.08,
      vignetteStrength: 0.84,
      mid: (
        <AbsoluteFill>
          <Ep06Backdrop src="images/ep06/bg15_peaceful_descent_trail.webp" baseScale={1.12} endScale={1.04} durationFrames={256} />
          <SmoothWayangPuppet src="images/ep04/char_marsandi.webp" motion="walk-smooth" startX={430} startY={1600} endX={520} endY={1640} height={470} flipX={true} durationFrames={256} />
          <SmoothWayangPuppet src="images/ep04/char_arif.webp" motion="walk-smooth" startX={590} startY={1580} endX={670} endY={1620} height={470} flipX={true} durationFrames={256} />
          <DawnMotesLayer />
        </AbsoluteFill>
      ),
      fg: <SmoothMistLayer opacity={0.36} speed={0.55} warmDawn={true} />,
      overlayExtra: (
        <>
          <EpisodeTitleBadge title="KISAH SELESAI" subtitle="AL-FATIHAH UNTUK BANG DAING" fadeOutFrame={0} />
          <TheoryPollOverlay
            options={[
              { key: "A", text: "Pelajaran adab & kekompakan tim paling membekas dari kisah ini", appearFrame: 12 },
              { key: "B", text: "Momen ritual jelangkung menjawab pakaian terakhir bikin merinding", appearFrame: 42 },
              { key: "C", text: "Selalu minta restu jujur orang tua sebelum mendaki gunung mana pun", appearFrame: 72 },
            ]}
          />
          <ClosingOutroDim />
        </>
      ),
      subtitleFontSize: 54,
      subtitles: localSubs(33.15, [
        { text: "Gunung bukan soal puncak...", highlights: ["puncak..."], s: 33.6, e: 36.4 },
        { text: "tapi siapa yang pulang selamat.", highlights: ["pulang", "selamat."], s: 36.8, e: 40.1 },
      ]),
      sfx: [{ file: "mountain_wind.mp3", volume: 0.25, loop: true }],
    },
  ];
};

const SHOTS = buildShots();

export const Ep06SemeruPart3: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#08101A" }}>
      {/* COLD OPEN (0..60 frames = 2.0s) */}
      <Sequence name="00 — Cold Open (2s Hook)" from={0} durationInFrames={COLD_OPEN_FRAMES}>
        <ColdOpenHook
          warningLabel={story.coldOpen.warningLabel}
          hookLine={story.coldOpen.hookLine}
          subHint={story.coldOpen.subHint}
          backgroundVisual={
            <Ep06Backdrop src="images/ep06/bg06_jelangkung_altar.webp" baseScale={1.06} endScale={1.16} durationFrames={COLD_OPEN_FRAMES} />
          }
        />
        <Audio src={staticFile("audio/sfx/mountain_wind.mp3")} volume={0.48} />
        <Audio src={staticFile("audio/sfx/horror_boom.mp3")} volume={0.62} />
      </Sequence>

      {/* 15 100%-UNIQUE SCENES — ONE PER SENTENCE, SMOOTH WHOLE-BODY WAYANG */}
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

      {/* CLASSY TOP "CaritaHarita" WATERMARK */}
      <CaritaHaritaWatermark />
    </AbsoluteFill>
  );
};
