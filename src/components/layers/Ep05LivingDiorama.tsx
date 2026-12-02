import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASINGS, FONTS, SHADOWS } from "../../design/theme";

// ===========================================================================
// EPISODE 05: ARTICULATED WAYANG PUPPETS + LIVING MOUNTAIN ENVIRONMENT LAYERS
// ===========================================================================

export type Ep05DioramaAsset =
  | "images/ep05/bg_pos_kalimati.webp"
  | "images/ep05/bg_sar_search.webp"
  | "images/ep05/bg_tent_interior.webp"
  | "images/ep05/bg_empty_camp_night.webp"
  | "images/ep05/ep05_scree_descent.webp"
  | "images/ep05/ep05_closeup_pale_panic.webp"
  | "images/ep05/ep05_ranu_kumbolo_night.webp"
  | "images/ep05/ep05_kalimati_ravine.webp";

export type Ep05PuppetAsset =
  | "images/ep04/char_arif.webp"
  | "images/ep04/char_arif_back.webp"
  | "images/ep04/char_marsandi.webp"
  | "images/ep04/char_daing.webp"
  | "images/ep05/char_sar.webp"
  | "images/ep05/char_warga.webp";

export type ArticulatedMotion =
  | "run-panic"
  | "walk"
  | "search-sweep"
  | "lantern-guide"
  | "shout-call"
  | "pant-tremble"
  | "stand-dread";

/** Tactile Diorama Backdrop */
export const Ep05Backdrop: React.FC<{
  readonly src: Ep05DioramaAsset;
  readonly objectPosition?: string;
  readonly baseScale?: number;
  readonly endScale?: number;
  readonly driftX?: number;
  readonly driftY?: number;
  readonly tintColor?: string;
  readonly tintOpacity?: number;
  readonly durationFrames?: number;
}> = ({
  src,
  objectPosition = "50% 50%",
  baseScale = 1.04,
  endScale = 1.14,
  driftX = 0,
  driftY = 0,
  tintColor,
  tintOpacity = 0,
  durationFrames = 180,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });
  const scale = interpolate(p, [0, 1], [baseScale, endScale]);
  const tx = interpolate(p, [0, 1], [0, driftX]);
  const ty = interpolate(p, [0, 1], [0, driftY]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#08121D", overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
          transformOrigin: objectPosition,
        }}
      />
      {tintColor && tintOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: tintColor,
            opacity: tintOpacity,
            mixBlendMode: "multiply",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * REQUIREMENT #2 & #5: NON-OVERLAPPING ARTICULATED WAYANG KERTAS PUPPET + EXPRESSIONS
 * Splits the transparent tactile felt/cardstock cutout into 3 STRICTLY NON-OVERLAPPING
 * horizontal joint bands (Head 0-24%, Torso 24-60%, Legs 60-100%) so body parts NEVER double!
 */
export const ArticulatedWayangPuppet: React.FC<{
  readonly src: Ep05PuppetAsset;
  readonly motion: ArticulatedMotion;
  readonly expression?: "neutral" | "panic" | "pale-shock" | "shout" | "dread";
  readonly startX: number;
  readonly startY: number;
  readonly endX?: number;
  readonly endY?: number;
  readonly height?: number;
  readonly flipX?: boolean;
  readonly durationFrames?: number;
  readonly withLanternGlow?: boolean;
  readonly withFlashlight?: boolean;
}> = ({
  src,
  motion,
  expression = "neutral",
  startX,
  startY,
  endX = startX,
  endY = startY,
  height = 560,
  flipX = false,
  durationFrames = 180,
  withLanternGlow = false,
  withFlashlight = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const progress = interpolate(frame, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const posX = interpolate(progress, [0, 1], [startX, endX]);
  const posY = interpolate(progress, [0, 1], [startY, endY]);

  let rootBobY = 0;
  let legRot = 0;
  let torsoRot = 0;
  let headRot = 0;

  if (motion === "run-panic") {
    rootBobY = -Math.abs(Math.sin(t * 8.2)) * 20;
    legRot = Math.sin(t * 8.2) * 9;
    torsoRot = 5 + Math.sin(t * 8.2) * 2.5;
    headRot = -3 + Math.sin(t * 8.2 + 0.5) * 4.5;
  } else if (motion === "walk") {
    rootBobY = -Math.abs(Math.sin(t * 4.8)) * 11;
    legRot = Math.sin(t * 4.8) * 6.5;
    torsoRot = 1.5 + Math.sin(t * 4.8) * 1.8;
    headRot = Math.sin(t * 2.4) * 3.5;
  } else if (motion === "search-sweep") {
    rootBobY = -Math.abs(Math.sin(t * 3.6)) * 8;
    legRot = Math.sin(t * 3.6) * 5.5;
    torsoRot = 2 + Math.sin(t * 1.8) * 2.2;
    headRot = Math.sin(t * 1.8) * 6.5;
  } else if (motion === "lantern-guide") {
    rootBobY = -Math.abs(Math.sin(t * 3.0)) * 7;
    legRot = Math.sin(t * 3.0) * 4.5;
    torsoRot = 1.5 + Math.sin(t * 1.5) * 1.8;
    headRot = Math.sin(t * 1.4) * 4;
  } else if (motion === "shout-call") {
    rootBobY = Math.sin(t * 3.4) * 5;
    torsoRot = -3 + Math.sin(t * 3.4) * 2.5;
    headRot = -7 + Math.sin(t * 3.4) * 5.5;
  } else if (motion === "pant-tremble") {
    rootBobY = Math.sin(t * 4.4) * 5;
    torsoRot = 4 + Math.sin(t * 4.4) * 2.5;
    headRot = 5 + Math.sin(t * 4.4) * 4.5;
  } else {
    rootBobY = Math.sin(t * 1.8) * 3;
    torsoRot = Math.sin(t * 1.4) * 1.5;
    headRot = Math.sin(t * 1.2) * 4;
  }

  const trembleX = expression === "panic" || expression === "pale-shock" ? Math.sin(frame * 1.7) * 2.5 : 0;
  const exprFilter =
    expression === "pale-shock"
      ? `${SHADOWS.paperCut} saturate(0.45) brightness(1.12) contrast(1.08)`
      : expression === "dread"
      ? `${SHADOWS.paperCut} saturate(0.7) brightness(0.92)`
      : SHADOWS.paperCut;

  const scaleX = flipX ? -1 : 1;
  const imgStyle: React.CSSProperties = { height: "100%", width: "auto", display: "block" };
  const flicker = 0.74 + 0.26 * Math.sin(frame * 0.45) * Math.cos(frame * 0.23);

  return (
    <div
      style={{
        position: "absolute",
        left: posX + trembleX,
        top: posY + rootBobY,
        height,
        transform: `translate(-50%, -100%) scaleX(${scaleX})`,
        transformOrigin: "50% 96%",
        filter: exprFilter,
        pointerEvents: "none",
      }}
    >
      <Img src={staticFile(src)} style={{ ...imgStyle, opacity: 0 }} />

      {/* JOINT 1 (STRICTLY 60%..100%): LEGS — ZERO OVERLAP! */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "inset(60% 0 0 0)",
          transform: `rotate(${legRot.toFixed(2)}deg)`,
          transformOrigin: "50% 60%",
        }}
      >
        <Img src={staticFile(src)} style={imgStyle} />
      </div>

      {/* JOINT 2 (STRICTLY 24%..60%): TORSO + ARMS + BACKPACK — ZERO OVERLAP! */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "inset(24% 0 40% 0)",
          transform: `rotate(${torsoRot.toFixed(2)}deg)`,
          transformOrigin: "50% 60%",
        }}
      >
        <Img src={staticFile(src)} style={imgStyle} />

        {withLanternGlow && (
          <div
            style={{
              position: "absolute",
              left: "78%",
              top: "52%",
              width: 120,
              height: 120,
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(254, 240, 138, 0.85) 0%, rgba(245, 158, 11, 0.45) 36%, rgba(245, 158, 11, 0) 74%)",
              opacity: flicker,
            }}
          />
        )}

        {withFlashlight && (
          <div
            style={{
              position: "absolute",
              left: "76%",
              top: "46%",
              width: 520,
              height: 220,
              transform: "translate(0, -50%)",
              background:
                "linear-gradient(90deg, rgba(224, 242, 254, 0.55) 0%, rgba(186, 230, 253, 0.16) 55%, rgba(186, 230, 253, 0) 100%)",
              clipPath: "polygon(0 45%, 100% 0, 100% 100%, 0 55%)",
              opacity: 0.78,
            }}
          />
        )}
      </div>

      {/* JOINT 3 (STRICTLY 0%..24%): HEAD — ZERO OVERLAP! */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "inset(0 0 76% 0)",
          transform: `rotate(${headRot.toFixed(2)}deg)`,
          transformOrigin: "50% 24%",
        }}
      >
        <Img src={staticFile(src)} style={imgStyle} />
      </div>
    </div>
  );
};

/** REQUIREMENT #3: Animated Rippling Moonlight Water for Ranu Kumbolo Lake */
export const RipplingLakeWaterLayer: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {[1140, 1210, 1290, 1380, 1480, 1590, 1710].map((y, idx) => {
          const dx = Math.sin(frame * 0.07 + idx * 1.3) * 32;
          const op = 0.16 + 0.12 * Math.sin(frame * 0.09 + idx);
          return (
            <path
              key={`rip-${idx}`}
              d={`M ${120 + dx} ${y} Q ${360 + dx} ${y - 10}, ${540 + dx} ${y} T ${960 + dx} ${y}`}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={3 + (idx % 2)}
              strokeLinecap="round"
              opacity={op}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ===========================================================================
// REQUIREMENT #1: LIVING MOUNTAIN ENVIRONMENT LAYERS
// ===========================================================================

/** Silky-Smooth Slow Drifting Mountain Fog (Soft Gaussian-like Gradients, Zero Harsh Bands) */
export const SilkyMountainFog: React.FC<{
  readonly opacity?: number;
  readonly speed?: number;
  readonly crimsonHint?: boolean;
}> = ({ opacity = 0.52, speed = 1, crimsonHint = false }) => {
  const frame = useCurrentFrame();
  const x1 = ((frame * 2.2 * speed) % 1600) - 800;
  const x2 = -((frame * 1.6 * speed) % 1600) + 400;
  const yBob = Math.sin(frame * 0.03) * 16;
  const tint = crimsonHint ? "rgba(153, 27, 27, 0.34)" : "rgba(232, 226, 210, 0.34)";

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: x1,
          top: 980 + yBob,
          width: 1900,
          height: 520,
          background: `radial-gradient(ellipse 50% 48% at 50% 50%, ${tint} 0%, rgba(232,226,210,0) 75%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x2,
          top: 1320 - yBob,
          width: 2100,
          height: 560,
          background: `radial-gradient(ellipse 52% 48% at 50% 50%, ${tint} 0%, rgba(232,226,210,0) 76%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Wind-Swaying Pine Trees & Mountain Ferns Framing Edges */
export const SwayingPineTreesFG: React.FC<{ readonly wind?: number }> = ({ wind = 1 }) => {
  const frame = useCurrentFrame();
  const sL = Math.sin(frame * 0.055) * 3.2 * wind;
  const sR = Math.cos(frame * 0.048 + 1.1) * 3.5 * wind;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <g transform={`translate(0, 200) rotate(${sL.toFixed(2)}) translate(0, -200)`} style={{ filter: SHADOWS.paperCut }}>
          <path d="M -40 -20 L 230 50 L 165 105 L 270 145 L 145 198 L 195 258 L -40 285 Z" fill="#09131C" />
        </g>
        <g transform={`translate(1080, 240) rotate(${(-sR).toFixed(2)}) translate(-1080, -240)`} style={{ filter: SHADOWS.paperCut }}>
          <path d="M 1120 0 L 870 65 L 930 120 L 835 162 L 950 218 L 1120 270 Z" fill="#09131C" />
        </g>
        <g transform={`translate(1080, 1850) rotate(${sR.toFixed(2)}) translate(-1080, -1850)`} style={{ filter: SHADOWS.paperCut }}>
          <path d="M 1120 1940 L 830 1940 C 875 1810, 935 1695, 1025 1590 L 1050 1670 L 1120 1550 Z" fill="#0C181E" />
        </g>
        <g transform={`translate(0, 1850) rotate(${(-sL).toFixed(2)}) translate(0, -1850)`} style={{ filter: SHADOWS.paperCut }}>
          <path d="M -40 1940 L 235 1940 C 185 1815, 118 1715, 34 1620 L 4 1705 L -40 1615 Z" fill="#0C181E" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Animated Flickering Campfire Flames, Warm Glow & Rising Embers at Campsite */
export const CampfireGlowLayer: React.FC<{ readonly x?: number; readonly y?: number }> = ({
  x = 540,
  y = 1520,
}) => {
  const frame = useCurrentFrame();
  const flicker = 0.78 + 0.22 * Math.sin(frame * 0.52) * Math.cos(frame * 0.31);
  const flameH = 1 + 0.14 * Math.sin(frame * 0.65);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Warm Ambient Campfire Radiance */}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: 720,
          height: 520,
          transform: "translate(-50%, -60%)",
          background:
            "radial-gradient(ellipse 50% 50% at 50% 60%, rgba(245, 158, 11, 0.42) 0%, rgba(217, 119, 6, 0.16) 45%, rgba(0,0,0,0) 75%)",
          opacity: flicker,
        }}
      />
      {/* Paper-Cut Flickering Campfire Flame + Rising Glowing Embers */}
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <g transform={`translate(${x}, ${y}) scale(1, ${flameH.toFixed(3)})`}>
          <path d="M -42 0 C -50 -48, -14 -88, 0 -118 C 18 -82, 48 -46, 40 0 Z" fill="#EA580C" opacity="0.88" />
          <path d="M -24 0 C -28 -34, -8 -62, 0 -82 C 12 -58, 28 -32, 22 0 Z" fill="#FBBF24" opacity="0.94" />
          <path d="M -10 0 C -12 -18, -2 -34, 0 -46 C 6 -32, 12 -18, 10 0 Z" fill="#FEF3C7" />
        </g>
        {/* Rising Glowing Ember Sparks */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const rise = ((frame * (2.6 + i * 0.45) + i * 70) % 340);
          const ex = x - 35 + i * 16 + Math.sin(frame * 0.08 + i) * 18;
          const ey = y - 60 - rise;
          const op = interpolate(rise, [0, 60, 340], [0, 0.9, 0]);
          return <circle key={`emb-${i}`} cx={ex} cy={ey} r={3.5 - (i % 2)} fill="#FDE047" opacity={op} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Sweeping SAR Searchlight Beams Cutting Through Mist */
export const SweepingSearchlightLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const angle1 = -24 + Math.sin(frame * 0.045) * 26;
  const angle2 = 22 + Math.cos(frame * 0.038) * 24;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sarBeamGrad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g transform={`translate(180, 1680) rotate(${angle1.toFixed(1)})`}>
          <polygon points="-14,0 14,0 165,-1200 -165,-1200" fill="url(#sarBeamGrad)" />
        </g>
        <g transform={`translate(900, 1640) rotate(${angle2.toFixed(1)})`}>
          <polygon points="-14,0 14,0 155,-1180 -155,-1180" fill="url(#sarBeamGrad)" opacity="0.82" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Vintage Parchment SAR Missing Report Insert (Zero Neon, Authentic Paper) */
export const SarMissingReportInsert: React.FC = () => {
  const frame = useCurrentFrame();
  const stampOp = interpolate(frame, [40, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1420", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 54px" }}>
      <div
        style={{
          width: 900,
          backgroundColor: "#EAE0C8",
          border: "4px solid #A8946D",
          boxShadow: "0 28px 60px rgba(0, 0, 0, 0.8)",
          padding: "50px 48px",
          transform: "rotate(-1.2deg)",
          color: "#1C1917",
        }}
      >
        <div style={{ borderBottom: "3px solid #1C1917", paddingBottom: 14, marginBottom: 24, display: "flex", justifyContent: "space-between", fontFamily: FONTS.subtitle, fontSize: 22, fontWeight: 800, letterSpacing: "0.16em", color: "#44403C" }}>
          <span>LAPORAN OPERASI SAR</span>
          <span>SEMERU • 2001</span>
        </div>
        <div style={{ fontFamily: FONTS.title, fontSize: 54, fontWeight: 700, lineHeight: 1.12, marginBottom: 26 }}>
          Pencarian Pendaki Hilang: Bang Daing (Daris)
        </div>
        <div style={{ fontFamily: "Consolas, monospace", fontSize: 28, lineHeight: 1.7, color: "#292524" }}>
          <div>• AREA SISIR : MAHAMERU — KALIMATI — RANU KUMBOLO</div>
          <div>• DURASI     : BERMINGGU-MINGGU</div>
          <div>• JEJAK TAS  : TIDAK DITEMUKAN</div>
          <div>• JEJAK KAKI : NIHIL</div>
        </div>
        <div
          style={{
            marginTop: 34,
            display: "inline-block",
            border: "5px solid #991B1B",
            color: "#991B1B",
            padding: "10px 28px",
            fontFamily: FONTS.title,
            fontSize: 42,
            fontWeight: 700,
            letterSpacing: "0.12em",
            transform: "rotate(-4deg)",
            opacity: stampOp,
          }}
        >
          HASIL: NIHIL
        </div>
      </div>
    </AbsoluteFill>
  );
};
