import React from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, SHADOWS } from "../../design/theme";

export type TrainCarriageLayerProps = {
  /** Show the lone red-jacket passenger seated near the rear window */
  readonly showPassenger?: boolean;
  /** Optional frame when passenger vanishes after light flicker */
  readonly passengerVanishFrame?: number;
  /** Red dim emergency lighting mode (after sudden brake / power outage) */
  readonly emergencyMode?: boolean;
  /** Flicker ceiling fluorescent lights */
  readonly flickerLights?: boolean;
  /** Whether the train is moving (swaying hand straps + streaks outside) */
  readonly trainMoving?: boolean;
  /** Carriage badge number */
  readonly carriageNumber?: string;
};

/**
 * Dark Paper Cut 2.5D Indonesian commuter train (KRL) last-carriage interior.
 * Lightweight SVG with swaying hanging hand-straps, flickering overhead strips,
 * and optional silhouette of the lone red-jacket passenger.
 */
export const TrainCarriageLayer: React.FC<TrainCarriageLayerProps> = ({
  showPassenger = true,
  passengerVanishFrame,
  emergencyMode = false,
  flickerLights = true,
  trainMoving = true,
  carriageNumber = "08",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Swaying commuter hand straps driven by @remotion/noise
  const swayMult = trainMoving ? 1 : 0.25;
  const strapAngleL = noise2D("strap-l", t * 1.4, 0.2) * 9 * swayMult;
  const strapAngleR = noise2D("strap-r", 0.7, t * 1.3) * 8.5 * swayMult;

  // Ceiling fluorescent flicker (or eerie pulsing red emergency glow)
  let lightOpacity = 0.85;
  if (emergencyMode) {
    lightOpacity = 0.55 + 0.35 * Math.sin(t * 3.8);
  } else if (flickerLights) {
    const glitchDip = frame % 47 < 4 || (frame > 90 && frame % 31 < 3) ? 0.14 : 1;
    lightOpacity = (0.76 + 0.12 * Math.sin(t * 5.2)) * glitchDip;
  }

  const isPassengerVisible =
    showPassenger &&
    (typeof passengerVanishFrame !== "number" || frame < passengerVanishFrame);

  // Passing dark tunnel light streaks outside the windows
  const streakOffset = trainMoving ? (frame * 26) % 480 : 0;

  return (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="trainCeilingGlow" cx="50%" cy="18%" r="65%">
            <stop
              offset="0%"
              stopColor={emergencyMode ? COLORS.accentHorror : "#CBD5E1"}
              stopOpacity={emergencyMode ? "0.45" : "0.34"}
            />
            <stop
              offset="55%"
              stopColor={emergencyMode ? "#7F1D1D" : "#334155"}
              stopOpacity="0.12"
            />
            <stop offset="100%" stopColor={COLORS.skyTop} stopOpacity="0" />
          </radialGradient>

          <linearGradient id="trainFloor" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#07090D" />
            <stop offset="100%" stopColor="#1B2230" />
          </linearGradient>
        </defs>

        {/* Deep Exterior Night Void */}
        <rect width="1080" height="1920" fill={COLORS.skyTop} />

        {/* Passing Tunnel/City Light Streaks Behind Side Windows */}
        {trainMoving && (
          <g opacity="0.22">
            <rect x={120 - streakOffset} y="560" width="90" height="8" fill="#94A3B8" />
            <rect x={600 - streakOffset} y="620" width="110" height="6" fill="#94A3B8" />
            <rect x={920 - streakOffset} y="585" width="80" height="7" fill={COLORS.warmLamp} />
          </g>
        )}

        {/* Perspective Floor & Ceiling */}
        <polygon points="0,1920 290,1360 790,1360 1080,1920" fill="url(#trainFloor)" />
        <polygon points="0,0 290,370 790,370 1080,0" fill="#0D1118" />

        {/* Rear Carriage Bulkhead Wall (BG #242B38) */}
        <rect x="290" y="370" width="500" height="990" fill={COLORS.layerBg} />

        {/* Rear Connecting Door & Window */}
        <rect x="422" y="545" width="236" height="815" fill="#12161F" stroke="#090B10" strokeWidth="6" />
        <rect x="462" y="610" width="156" height="310" rx="8" fill="#06070B" stroke="#2D3648" strokeWidth="4" />

        {/* Carriage Number Plate "GERBONG 08" */}
        <rect x="448" y="455" width="184" height="52" rx="6" fill="#090C11" stroke="#334155" strokeWidth="2" />
        <text
          x="540"
          y="490"
          textAnchor="middle"
          fill={emergencyMode ? COLORS.accentHorror : COLORS.textPrimary}
          fontSize="24"
          fontFamily={FONTS.title}
          fontWeight="700"
          letterSpacing="3"
        >
          GERBONG {carriageNumber}
        </text>

        {/* Side Carriage Walls with Dark Window Cutouts (Mid #151A22) */}
        <path
          fillRule="evenodd"
          d="M0 0 L290 370 L290 1360 L0 1920 Z M52 465 L235 555 L235 960 L52 1045 Z"
          fill={COLORS.layerMid}
        />
        <path
          fillRule="evenodd"
          d="M1080 0 L790 370 L790 1360 L1080 1920 Z M1028 465 L845 555 L845 960 L1028 1045 Z"
          fill={COLORS.layerMid}
        />

        {/* Long Commuter Bench Silhouettes */}
        <polygon points="0,1260 288,1135 288,1360 0,1640" fill="#0E121A" />
        <polygon points="1080,1260 792,1135 792,1360 1080,1640" fill="#0E121A" />

        {/* Vertical Stainless Handrail Poles */}
        <line x1="210" y1="265" x2="210" y2="1465" stroke="#242B38" strokeWidth="10" />
        <line x1="870" y1="265" x2="870" y2="1465" stroke="#242B38" strokeWidth="10" />

        {/* Lone Passenger in Dark Crimson Jacket Seated on Left Bench */}
        {isPassengerVisible && (
          <g style={{ filter: SHADOWS.paperCut }}>
            {/* Coat Torso (Deep Crimson Accent) */}
            <path
              d="M165 1355 L178 1030 Q218 985 268 1035 L292 1265 L235 1385 Z"
              fill="#7F1D1D"
            />
            <path
              d="M175 1040 Q215 1000 256 1042 L268 1220 L184 1275 Z"
              fill="#991B1B"
              opacity="0.7"
            />
            {/* Pale Head & Long Dark Hair Facing the Window */}
            <ellipse cx="222" cy="942" rx="46" ry="56" fill="#090B10" />
            <path
              d="M174 930 Q180 872 225 876 Q274 880 272 955 L268 1055 Q235 1040 176 1055 Z"
              fill="#07080B"
            />
            {/* Faint Pale Side Profile Hint */}
            <path
              d="M248 918 Q265 942 254 975 Q244 985 236 972 Z"
              fill="#CBD5E1"
              opacity="0.42"
            />
          </g>
        )}

        {/* Overhead Ceiling Light Strips */}
        <polygon
          points="335,280 745,280 685,355 395,355"
          fill={emergencyMode ? COLORS.accentHorror : "#E2E8F0"}
          opacity={lightOpacity}
        />
        <polygon
          points="210,120 870,120 805,205 275,205"
          fill={emergencyMode ? COLORS.accentHorror : "#CBD5E1"}
          opacity={lightOpacity * 0.78}
        />
        <circle cx="540" cy="340" r="560" fill="url(#trainCeilingGlow)" opacity={lightOpacity} />

        {/* Foreground Swaying Hand Straps (FG #07080B) */}
        <g style={{ filter: SHADOWS.paperCut }}>
          {[
            { x: 165, y: 205, angle: strapAngleL, scale: 1.1 },
            { x: 320, y: 315, angle: strapAngleL * 0.8, scale: 0.78 },
            { x: 915, y: 205, angle: strapAngleR, scale: 1.1 },
            { x: 760, y: 315, angle: strapAngleR * 0.8, scale: 0.78 },
          ].map((strap, idx) => (
            <g
              key={`strap-${idx}`}
              transform={`translate(${strap.x}, ${strap.y}) rotate(${strap.angle.toFixed(2)}) scale(${strap.scale})`}
            >
              <rect x="-5" y="0" width="10" height="105" fill={COLORS.layerFg} />
              <circle
                cx="0"
                cy="140"
                r="38"
                fill="none"
                stroke={COLORS.layerFg}
                strokeWidth="14"
              />
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
