import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASINGS, FONTS, SHADOWS } from "../../design/theme";

// ===========================================================================
// VERSI A: 100% TACTILE PAPER-CUT FOLKLORE DIORAMA + WAYANG PUPPET ENGINE
// ===========================================================================

export type DioramaAsset =
  | "images/ep04/scene01_three_hikers.webp"
  | "images/ep04/scene02_ranu_kumbolo.webp"
  | "images/ep04/scene03_mahameru_split.webp"
  | "images/ep04/scene04_empty_trail.webp"
  | "images/ep04/scene05_arif_shouting.webp"
  | "images/ep04/bg_semeru_peak.webp"
  | "images/ep04/bg_kalimati_pines.webp"
  | "images/ep04/bg_mahameru_dawn.webp"
  | "images/ep04/bg_silent_branch.webp"
  | "images/ep04/bg_empty_sand.webp"
  | "images/ep04/bg_mist_ravine.webp";

export type WayangCharacterAsset =
  | "images/ep04/char_arif.webp"
  | "images/ep04/char_arif_back.webp"
  | "images/ep04/char_daing.webp"
  | "images/ep04/char_marsandi.webp";

export type WayangMotion =
  | "walk"
  | "exhausted"
  | "climb"
  | "tap-lean"
  | "nod-wait"
  | "dissolve"
  | "shock-recoil";

/**
 * Reusable 2.5D Tactile Paper-Cut Diorama Backdrop (100% authentic fibrous cardstock art)
 */
export const TactileDioramaBackdrop: React.FC<{
  readonly src: DioramaAsset;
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
  const progress = interpolate(frame, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });
  const scale = interpolate(progress, [0, 1], [baseScale, endScale]);
  const tx = interpolate(progress, [0, 1], [0, driftX]);
  const ty = interpolate(progress, [0, 1], [0, driftY]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1622", overflow: "hidden" }}>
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
 * WAYANG KERTAS PUPPET LAYER:
 * Animates transparent tactile felt/cardstock character WebP cutouts independently
 * on top of clean diorama backgrounds — authentic stop-motion / wayang paper-cut motion!
 */
export const WayangPuppet: React.FC<{
  readonly src: WayangCharacterAsset;
  readonly motion: WayangMotion;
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
  });

  const posX = interpolate(progress, [0, 1], [startX, endX]);
  const posY = interpolate(progress, [0, 1], [startY, endY]);

  // Wayang-style expressive puppet motion (pivoted at bottom-center feet)
  let bobY = 0;
  let tiltDeg = 0;
  let opacity = baseOpacity;

  if (motion === "walk") {
    bobY = -Math.abs(Math.sin(t * 5.4)) * 18;
    tiltDeg = Math.sin(t * 5.4) * 4.2;
  } else if (motion === "exhausted") {
    bobY = -Math.abs(Math.sin(t * 3.1)) * 12;
    tiltDeg = 5 + Math.sin(t * 3.1) * 4.5;
  } else if (motion === "climb") {
    bobY = -Math.abs(Math.sin(t * 4.8)) * 20;
    tiltDeg = 7 + Math.sin(t * 4.8) * 4.0;
  } else if (motion === "tap-lean") {
    bobY = Math.sin(t * 2.2) * 4;
    tiltDeg = interpolate(frame % 80, [0, 26, 44, 80], [0, 8.5, 7, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (motion === "nod-wait") {
    bobY = Math.sin(t * 1.9) * 3;
    tiltDeg = Math.sin(t * 2.6) * 3.8;
  } else if (motion === "dissolve") {
    bobY = Math.sin(t * 1.8) * 8;
    tiltDeg = Math.sin(t * 1.4) * 2.5;
    opacity = interpolate(frame, [15, Math.max(30, durationFrames - 20)], [0.96, 0.04], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (motion === "shock-recoil") {
    bobY = interpolate(frame, [0, 16, 40], [0, -14, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    tiltDeg = interpolate(frame, [0, 16, 45], [0, -6.5, -2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  const scaleX = flipX ? -1 : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: posX,
        top: posY + bobY,
        height,
        opacity,
        transform: `translate(-50%, -100%) scaleX(${scaleX}) rotate(${tiltDeg.toFixed(2)}deg)`,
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
// WIND-BLOWN MULTI-LAYER VELLUM FOG & SWAYING PAPER-CUT FOREGROUND
// ===========================================================================

export const PaperCutPineFoliageFG: React.FC<{ readonly intensity?: number }> = ({
  intensity = 1,
}) => {
  const frame = useCurrentFrame();
  const swayL = Math.sin(frame * 0.065) * 3.4 * intensity;
  const swayR = Math.cos(frame * 0.055 + 1.2) * 3.6 * intensity;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <g
          transform={`translate(0, 180) rotate(${swayL.toFixed(2)}) translate(0, -180)`}
          style={{ filter: SHADOWS.paperCut }}
        >
          <path d="M -40 -20 L 245 45 L 180 98 L 285 135 L 155 188 L 210 245 L -40 275 Z" fill="#0A131C" />
        </g>
        <g
          transform={`translate(1080, 1840) rotate(${swayR.toFixed(2)}) translate(-1080, -1840)`}
          style={{ filter: SHADOWS.paperCut }}
        >
          <path d="M 1120 1940 L 820 1940 C 865 1805, 930 1690, 1020 1585 L 1045 1665 L 1120 1540 Z" fill="#0D191E" />
        </g>
        <g
          transform={`translate(0, 1850) rotate(${(-swayL * 0.9).toFixed(2)}) translate(0, -1850)`}
          style={{ filter: SHADOWS.paperCut }}
        >
          <path d="M -40 1940 L 240 1940 C 190 1815, 120 1715, 35 1620 L 5 1705 L -40 1610 Z" fill="#0D191E" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const VellumMistLayer: React.FC<{
  readonly opacity?: number;
  readonly speed?: number;
  readonly crimsonHint?: boolean;
}> = ({ opacity = 0.56, speed = 1, crimsonHint = false }) => {
  const frame = useCurrentFrame();
  const w1 = ((frame * 4.8 * speed) % 1600) - 1600;
  const w2 = ((frame * 7.4 * speed) % 1600) - 1600;
  const w3 = ((frame * 3.1 * speed) % 1600) - 1600;
  const gustY1 = Math.sin(frame * 0.08 * speed) * 26;
  const gustY2 = Math.cos(frame * 0.11 * speed) * 20;
  const fill = crimsonHint ? "#991B1B" : "#ECE6D4";

  const ribbonPath1 =
    "M 0 1120 C 260 1010, 520 1230, 800 1110 C 1080 990, 1340 1210, 1600 1120 L 1600 1310 C 1320 1390, 1060 1190, 800 1310 C 520 1430, 260 1230, 0 1310 Z";
  const ribbonPath2 =
    "M 0 1440 C 280 1340, 540 1540, 800 1420 C 1080 1300, 1340 1500, 1600 1440 L 1600 1680 C 1320 1750, 1060 1560, 800 1680 C 520 1790, 260 1600, 0 1680 Z";
  const ribbonPath3 =
    "M 0 680 C 300 610, 580 760, 800 670 C 1060 580, 1340 730, 1600 680 L 1600 810 C 1320 870, 1060 720, 800 810 C 520 900, 260 750, 0 810 Z";

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <g transform={`translate(${w3.toFixed(1)}, ${(gustY1 * 0.6).toFixed(1)})`}>
          <path d={ribbonPath3} fill={fill} opacity="0.18" />
          <path d={ribbonPath3} transform="translate(1600, 0)" fill={fill} opacity="0.18" />
        </g>
        <g transform={`translate(${w1.toFixed(1)}, ${gustY1.toFixed(1)})`}>
          <path d={ribbonPath1} fill={fill} opacity="0.28" />
          <path d={ribbonPath1} transform="translate(1600, 0)" fill={fill} opacity="0.28" />
        </g>
        <g transform={`translate(${w2.toFixed(1)}, ${gustY2.toFixed(1)})`}>
          <path d={ribbonPath2} fill={fill} opacity="0.34" />
          <path d={ribbonPath2} transform="translate(1600, 0)" fill={fill} opacity="0.34" />
        </g>
        {[380, 620, 940, 1280, 1560].map((sy, idx) => {
          const sx = ((frame * (12 + idx * 3) * speed + idx * 290) % 1500) - 300;
          return (
            <line
              key={`wind-streak-${idx}`}
              x1={sx}
              y1={sy}
              x2={sx + 210 + idx * 25}
              y2={sy - 14}
              stroke={fill}
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.22"
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ===========================================================================
// EDITORIAL PARCHMENT INSERTS (Matched to Tactile Cardstock Aesthetic)
// ===========================================================================

export const SemeruYear2001Shot: React.FC = () => {
  const frame = useCurrentFrame();
  const stampScale = interpolate(frame, [8, 30], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });

  return (
    <AbsoluteFill>
      <TactileDioramaBackdrop
        src="images/ep04/bg_semeru_peak.webp"
        objectPosition="50% 30%"
        baseScale={1.04}
        endScale={1.14}
        durationFrames={110}
      />
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            transform: `scale(${stampScale.toFixed(3)}) rotate(-1.5deg)`,
            backgroundColor: "rgba(14, 24, 38, 0.88)",
            border: "3px solid #D4BC8B",
            padding: "30px 54px",
            textAlign: "center",
            boxShadow: "0 22px 48px rgba(0, 0, 0, 0.72)",
          }}
        >
          <div style={{ fontFamily: FONTS.subtitle, fontSize: 24, fontWeight: 800, letterSpacing: "0.26em", color: "#D4BC8B", marginBottom: 10 }}>
            GUNUNG SEMERU • 3.676 MDPL
          </div>
          <div style={{ fontFamily: FONTS.title, fontSize: 82, fontWeight: 700, letterSpacing: "0.08em", color: "#F3E5C8", lineHeight: 1.05 }}>
            TAHUN 2001
          </div>
          <div style={{ fontFamily: "Consolas, monospace", fontSize: 24, color: "#CBD5E1", marginTop: 10, letterSpacing: "0.14em" }}>
            PASCA-LEBARAN • 3 PENDAKI
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SemeruTrailMapInsertShot: React.FC = () => {
  const frame = useCurrentFrame();
  const routeDraw = interpolate(frame, [15, 165], [980, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D1724", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 54px" }}>
      <div
        style={{
          width: 920,
          height: 1180,
          backgroundColor: "#EAE0C8",
          border: "4px solid #A8946D",
          boxShadow: "0 28px 60px rgba(0, 0, 0, 0.78)",
          padding: "44px 42px",
          transform: "rotate(-1deg)",
        }}
      >
        <div style={{ borderBottom: "3px solid #2A251D", paddingBottom: 16, marginBottom: 24, display: "flex", justifyContent: "space-between", fontFamily: FONTS.subtitle, fontSize: 24, fontWeight: 800, letterSpacing: "0.16em", color: "#3F372B" }}>
          <span>PETA JALUR PENDAKIAN</span>
          <span>SEMERU • 2001</span>
        </div>
        <svg viewBox="0 0 820 960" width="100%" height="940">
          <path d="M 60 820 Q 280 720, 440 770 T 780 680" fill="none" stroke="#C5B594" strokeWidth="3" />
          <path d="M 40 600 Q 250 510, 460 550 T 790 460" fill="none" stroke="#C5B594" strokeWidth="3" />
          <path d="M 80 360 Q 320 260, 520 310 T 770 210" fill="none" stroke="#C5B594" strokeWidth="3" />
          <path d="M 150 820 C 260 710, 410 680, 440 530 C 470 380, 350 320, 570 155" fill="none" stroke="#991B1B" strokeWidth="8" strokeLinecap="round" strokeDasharray="980" strokeDashoffset={routeDraw} />
          <circle cx="150" cy="820" r="16" fill="#1E3A5F" stroke="#EAE0C8" strokeWidth="4" />
          <text x="184" y="814" fill="#1C1917" fontSize="30" fontFamily={FONTS.title} fontWeight="700">RANU KUMBOLO</text>
          <text x="184" y="846" fill="#57534E" fontSize="22" fontFamily="Consolas, monospace">2.400 MDPL • DANAU</text>
          <circle cx="440" cy="530" r="16" fill="#B45309" stroke="#EAE0C8" strokeWidth="4" />
          <text x="476" y="524" fill="#1C1917" fontSize="30" fontFamily={FONTS.title} fontWeight="700">KALIMATI</text>
          <text x="476" y="556" fill="#57534E" fontSize="22" fontFamily="Consolas, monospace">2.700 MDPL • HUTAN PINUS</text>
          <polygon points="570,118 594,166 546,166" fill="#991B1B" />
          <text x="570" y="96" textAnchor="middle" fill="#991B1B" fontSize="34" fontFamily={FONTS.title} fontWeight="700">PUNCAK MAHAMERU</text>
          <text x="570" y="205" textAnchor="middle" fill="#57534E" fontSize="22" fontFamily="Consolas, monospace">3.676 MDPL • JALUR PASIR</text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const TwoMinutesChillShot: React.FC = () => {
  const frame = useCurrentFrame();
  const secsLeft = Math.max(0, 120 - Math.floor(frame * 0.36));
  const mm = String(Math.floor(secsLeft / 60)).padStart(2, "0");
  const ss = String(secsLeft % 60).padStart(2, "0");

  return (
    <AbsoluteFill>
      <TactileDioramaBackdrop
        src="images/ep04/bg_mist_ravine.webp"
        objectPosition="50% 45%"
        baseScale={1.06}
        endScale={1.18}
        tintColor="#08121E"
        tintOpacity={0.34}
        durationFrames={340}
      />
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            backgroundColor: "rgba(10, 16, 26, 0.88)",
            border: "3px solid #A8946D",
            borderRadius: 16,
            padding: "32px 64px",
            textAlign: "center",
            boxShadow: "0 24px 56px rgba(0, 0, 0, 0.8)",
          }}
        >
          <div style={{ fontFamily: "Consolas, monospace", fontSize: 24, color: "#D4BC8B", letterSpacing: "0.24em", marginBottom: 8 }}>
            DUA MENIT DI JALUR TURUN
          </div>
          <div style={{ fontFamily: "Consolas, monospace", fontSize: 122, fontWeight: 700, color: secsLeft <= 20 ? COLORS.accentHorror : "#F3E5C8", letterSpacing: "0.08em", lineHeight: 1.05 }}>
            {mm}:{ss}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
