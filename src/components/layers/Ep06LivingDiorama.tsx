import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASINGS, FONTS, SHADOWS } from "../../design/theme";

// ===========================================================================
// EPISODE 06: SMOOTH WHOLE-BODY WAYANG PUPPET + LIVING ENVIRONMENT LAYERS
// ===========================================================================

export type Ep06DioramaAsset =
  | "images/ep06/bg01_basecamp_dusk.webp"
  | "images/ep06/bg02_night_train_home.webp"
  | "images/ep06/bg03_grieving_home_porch.webp"
  | "images/ep06/bg04_village_ritual_house.webp"
  | "images/ep06/bg05_ritual_room_table.webp"
  | "images/ep06/bg06_jelangkung_altar.webp"
  | "images/ep06/bg07_parchment_closeup.webp"
  | "images/ep06/bg08_arif_teary_closeup.webp"
  | "images/ep06/bg09_last_clothes_memory.webp"
  | "images/ep06/bg10_candle_wind_snuff.webp"
  | "images/ep06/bg11_shattered_hope_lamp.webp"
  | "images/ep06/bg12_semeru_spirit_farewell.webp"
  | "images/ep06/bg13_semeru_dawn_horizon.webp"
  | "images/ep06/bg14_boots_compass_tribute.webp"
  | "images/ep06/bg15_peaceful_descent_trail.webp";

export type Ep06PuppetAsset =
  | "images/ep06/char_arif_sit.webp"
  | "images/ep06/char_marsandi_sit.webp"
  | "images/ep06/char_jelangkung.webp"
  | "images/ep06/char_daing_spirit.webp"
  | "images/ep04/char_arif.webp"
  | "images/ep04/char_marsandi.webp";

export type SmoothWayangMotion =
  | "sit-grief"
  | "train-sway"
  | "jelangkung-write"
  | "spirit-farewell"
  | "walk-smooth";

/** Smooth Ken Burns & Atmospheric Diorama Backdrop (100% unique per shot) */
export const Ep06Backdrop: React.FC<{
  readonly src: Ep06DioramaAsset;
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
    <AbsoluteFill style={{ backgroundColor: "#080D14", overflow: "hidden" }}>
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
 * SMOOTH WHOLE-BODY WAYANG PUPPET:
 * Moves the entire handcrafted felt/cardstock cutout as ONE unified silhouette
 * with smooth sinusoidal breathing, gentle sway/tilt, eased gliding, and mood lighting.
 * Zero joint-slicing = zero doubling!
 */
export const SmoothWayangPuppet: React.FC<{
  readonly src: Ep06PuppetAsset;
  readonly motion: SmoothWayangMotion;
  readonly startX: number;
  readonly startY: number;
  readonly endX?: number;
  readonly endY?: number;
  readonly height?: number;
  readonly flipX?: boolean;
  readonly durationFrames?: number;
  readonly baseOpacity?: number;
}> = ({
  src,
  motion,
  startX,
  startY,
  endX = startX,
  endY = startY,
  height = 540,
  flipX = false,
  durationFrames = 180,
  baseOpacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const progress = interpolate(frame, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });
  const posX = interpolate(progress, [0, 1], [startX, endX]);
  const posY = interpolate(progress, [0, 1], [startY, endY]);

  let offsetX = 0;
  let offsetY = 0;
  let rotateDeg = 0;
  let breathScaleY = 1;
  let opacity = baseOpacity;

  if (motion === "sit-grief") {
    offsetY = Math.sin(t * 2.1) * 3.5;
    rotateDeg = Math.sin(t * 1.4) * 1.6;
    breathScaleY = 1 + Math.sin(t * 2.1) * 0.012;
  } else if (motion === "train-sway") {
    offsetY = Math.sin(t * 4.2) * 2.5 + Math.sin(t * 1.8) * 3;
    rotateDeg = Math.sin(t * 2.3) * 1.8;
    breathScaleY = 1 + Math.sin(t * 1.9) * 0.01;
  } else if (motion === "jelangkung-write") {
    // Smooth eerie figure-eight hovering & writing sway
    offsetX = Math.sin(t * 2.4) * 26;
    offsetY = -12 + Math.sin(t * 4.8) * 10;
    rotateDeg = Math.sin(t * 2.4) * 6.5;
  } else if (motion === "spirit-farewell") {
    // Gentle levitating spirit slowly dissolving peacefully into mist
    offsetY = Math.sin(t * 1.6) * 12 - progress * 28;
    rotateDeg = Math.sin(t * 1.2) * 1.5;
    opacity = interpolate(progress, [0, 0.2, 0.72, 1], [0.25, 0.9, 0.75, 0.14]);
  } else if (motion === "walk-smooth") {
    offsetY = -Math.abs(Math.sin(t * 4.6)) * 10;
    rotateDeg = Math.sin(t * 4.6) * 2.4;
    breathScaleY = 1 + Math.sin(t * 4.6) * 0.01;
  }

  const scaleX = flipX ? -1 : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: posX + offsetX,
        top: posY + offsetY,
        height,
        opacity,
        transform: `translate(-50%, -100%) scaleX(${scaleX}) scaleY(${breathScaleY.toFixed(4)}) rotate(${rotateDeg.toFixed(2)}deg)`,
        transformOrigin: "50% 96%",
        filter: SHADOWS.paperCut,
        pointerEvents: "none",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          height: "100%",
          width: "auto",
          display: "block",
        }}
      />
    </div>
  );
};

// ===========================================================================
// LIVING ENVIRONMENT LAYERS (Curling Incense, Candlelight, Train Rain, Dawn)
// ===========================================================================

/** Smooth Drifting Night/Morning Mist */
export const SmoothMistLayer: React.FC<{
  readonly opacity?: number;
  readonly speed?: number;
  readonly warmDawn?: boolean;
  readonly crimsonHint?: boolean;
}> = ({ opacity = 0.48, speed = 1, warmDawn = false, crimsonHint = false }) => {
  const frame = useCurrentFrame();
  const x1 = ((frame * 2.1 * speed) % 1600) - 800;
  const x2 = -((frame * 1.5 * speed) % 1600) + 400;
  const yBob = Math.sin(frame * 0.035) * 16;
  const tint = crimsonHint
    ? "rgba(153, 27, 27, 0.34)"
    : warmDawn
    ? "rgba(253, 230, 188, 0.28)"
    : "rgba(232, 226, 210, 0.34)";

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: x1,
          top: 940 + yBob,
          width: 1900,
          height: 520,
          background: `radial-gradient(ellipse 50% 48% at 50% 50%, ${tint} 0%, rgba(232,226,210,0) 75%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x2,
          top: 1300 - yBob,
          width: 2100,
          height: 560,
          background: `radial-gradient(ellipse 52% 48% at 50% 50%, ${tint} 0%, rgba(232,226,210,0) 76%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** REVISION #2: Living Flickering Candle / Oil Lamp Flame + Warm Halo */
export const CandleFlickerLayer: React.FC<{
  readonly x?: number;
  readonly y?: number;
  readonly radius?: number;
  readonly dying?: boolean;
  readonly showFlame?: boolean;
  readonly windTilt?: number;
}> = ({ x = 540, y = 1280, radius = 360, dying = false, showFlame = true, windTilt = 0 }) => {
  const frame = useCurrentFrame();
  const base = dying ? 0.38 : 0.78;
  const flicker = base + 0.2 * Math.sin(frame * 0.38) * Math.cos(frame * 0.21);
  const flameTilt = windTilt + Math.sin(frame * 0.28) * (dying ? 12 : 6);
  const flameStretch = 1 + Math.sin(frame * 0.45) * 0.14;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: radius * 2,
          height: radius * 1.7,
          transform: "translate(-50%, -50%)",
          background:
            "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(251, 191, 36, 0.46) 0%, rgba(217, 119, 6, 0.18) 48%, rgba(0, 0, 0, 0) 76%)",
          opacity: flicker,
        }}
      />
      {showFlame && (
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <g transform={`translate(${x}, ${y}) rotate(${flameTilt.toFixed(1)}) scale(${dying ? 0.65 : 1}, ${(flameStretch * (dying ? 0.65 : 1)).toFixed(3)})`}>
            <path d="M -14 0 C -18 -24, -5 -48, 0 -64 C 6 -46, 18 -22, 14 0 Z" fill="#F59E0B" opacity={flicker} />
            <path d="M -7 0 C -9 -14, -2 -28, 0 -38 C 4 -26, 9 -14, 7 0 Z" fill="#FEF3C7" opacity={Math.min(1, flicker + 0.15)} />
          </g>
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** REVISION #2: Continuously Rising & Curling Incense / Sajen Smoke Plumes */
export const IncenseSmokeLayer: React.FC<{ readonly x?: number; readonly y?: number }> = ({
  x = 540,
  y = 1480,
}) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {[0, 1, 2, 3, 4].map((i) => {
          const cycle = (frame * 2.4 + i * 110) % 550;
          const cy = y - cycle;
          const cx = x + Math.sin(cycle * 0.022 + i * 1.4) * (24 + cycle * 0.08);
          const r = 14 + cycle * 0.09;
          const op = interpolate(cycle, [0, 80, 420, 550], [0, 0.26, 0.14, 0]);
          return <ellipse key={`smk-${i}`} cx={cx.toFixed(1)} cy={cy.toFixed(1)} rx={r.toFixed(1)} ry={(r * 1.45).toFixed(1)} fill="#EDE7D5" opacity={op} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** REVISION #1: Silky-Smooth Varied Passing Night Landscape Outside Train Window (No Repetitive Triangles!) */
export const TrainPassingNightLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const farShift = -((frame * 3.5) % 2400);
  const nearShift = -((frame * 9.5) % 2400);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", clipPath: "inset(16% 12% 44% 12%)", opacity: 0.48 }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Distant Smooth Rolling Night Hills */}
        <g transform={`translate(${farShift.toFixed(1)}, 0)`}>
          <path
            d="M 0 1120 Q 320 780, 680 920 T 1420 840 T 2400 1120 L 2400 1180 L 0 1180 Z"
            fill="#0A1320"
          />
          <path
            d="M 2400 1120 Q 2720 780, 3080 920 T 3820 840 T 4800 1120 L 4800 1180 L 2400 1180 Z"
            fill="#0A1320"
          />
        </g>
        {/* Soft Distant Passing Warm Village Lights */}
        <g transform={`translate(${nearShift.toFixed(1)}, 0)`}>
          {[280, 940, 1720, 2680, 3340, 4120].map((lx, idx) => (
            <circle key={`vl-${idx}`} cx={lx} cy={880 + (idx % 3) * 38} r={5 + (idx % 2) * 3} fill="#FDE68A" opacity="0.45" />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** REVISION #4: Twinkling Night Stars + Glowing Moon / Sunrise Halo */
export const CelestialGlowLayer: React.FC<{
  readonly mode: "night-moon" | "dawn-sun";
  readonly cx?: number;
  readonly cy?: number;
}> = ({ mode, cx = 540, cy = 360 }) => {
  const frame = useCurrentFrame();
  const pulse = 0.78 + 0.22 * Math.sin(frame * 0.05);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Soft Luminous Moon or Sunrise Halo */}
      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          width: mode === "dawn-sun" ? 1100 : 680,
          height: mode === "dawn-sun" ? 900 : 680,
          transform: "translate(-50%, -50%)",
          background:
            mode === "dawn-sun"
              ? "radial-gradient(circle, rgba(254, 240, 138, 0.42) 0%, rgba(245, 158, 11, 0.16) 44%, rgba(0,0,0,0) 74%)"
              : "radial-gradient(circle, rgba(239, 230, 206, 0.34) 0%, rgba(148, 163, 184, 0.12) 45%, rgba(0,0,0,0) 74%)",
          opacity: pulse,
        }}
      />
      {/* Twinkling Night Stars */}
      {mode === "night-moon" && (
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          {[
            [140, 190], [285, 130], [420, 240], [670, 150], [830, 210],
            [950, 140], [190, 340], [360, 310], [740, 320], [910, 360],
          ].map(([sx, sy], idx) => {
            const tw = 0.25 + 0.72 * Math.abs(Math.sin(frame * (0.04 + (idx % 4) * 0.015) + idx * 1.7));
            return <circle key={`st-${idx}`} cx={sx} cy={sy} r={2.2 + (idx % 2) * 1.4} fill="#F8FAFC" opacity={tw} />;
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** REVISION #5: Slow, Smooth Drifting Sky Clouds */
export const SlowDriftingCloudsLayer: React.FC<{
  readonly warmDawn?: boolean;
  readonly opacity?: number;
}> = ({ warmDawn = false, opacity = 0.36 }) => {
  const frame = useCurrentFrame();
  const c1 = ((frame * 0.55) % 1600) - 300;
  const c2 = ((frame * 0.35 + 650) % 1600) - 300;
  const fill = warmDawn ? "#FDE68A" : "#CBD5E1";

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <g transform={`translate(${c1.toFixed(1)}, 0)`}>
          <ellipse cx="0" cy="310" rx="260" ry="44" fill={fill} opacity="0.28" />
          <ellipse cx="140" cy="325" rx="180" ry="32" fill={fill} opacity="0.22" />
        </g>
        <g transform={`translate(${c2.toFixed(1)}, 0)`}>
          <ellipse cx="0" cy="470" rx="290" ry="48" fill={fill} opacity="0.24" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Handwritten Charcoal/Ink Calligraphy "DARIS" Appearing Stroke-by-Stroke on Parchment (Zero Glow) */
export const ParchmentDarisCalligraphyLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const letters = ["D", "A", "R", "I", "S"];
  const visibleCount = Math.floor(interpolate(frame, [28, 125], [0, 5.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONTS.title,
          fontSize: 132,
          fontWeight: 700,
          letterSpacing: "0.22em",
          color: "#1F1914",
          opacity: 0.88,
          transform: "rotate(-3deg)",
          marginTop: 40,
        }}
      >
        {letters.slice(0, visibleCount).join("")}
      </div>
      {visibleCount >= 5 && (
        <div
          style={{
            marginTop: 14,
            fontFamily: FONTS.subtitle,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: "0.2em",
            color: "#7F1D1D",
            opacity: interpolate(frame, [120, 145], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          — BANG DAING —
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Gentle Golden Dawn Dust/Dew Motes Floating in Closing Tribute Scenes */
export const DawnMotesLayer: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 14 }).map((_, i) => {
          const x = (i * 97 + Math.sin(frame * 0.03 + i) * 32) % 1080;
          const y = 1750 - ((frame * (1.2 + (i % 3) * 0.4) + i * 130) % 1400);
          return <circle key={`mote-${i}`} cx={x} cy={y} r={3 + (i % 3)} fill="#FDE68A" opacity="0.34" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
