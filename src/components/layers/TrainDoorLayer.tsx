import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASINGS, FONTS, SHADOWS } from "../../design/theme";

export type TrainDoorLayerProps = {
  /** "locked-rattle": jammed connecting door rattling when pulled; "slide-open": automatic door opening to dark tunnel */
  readonly mode?: "locked-rattle" | "slide-open";
  /** Frame when door rattle or automatic opening starts */
  readonly actionStartFrame?: number;
  /** Duration of rattle or slide opening */
  readonly actionDurationFrames?: number;
  /** Red dim emergency glow */
  readonly emergencyRed?: boolean;
};

/**
 * Dark Paper Cut KRL sliding train doors with frosted glass panes and "GERBONG 08" warning strip.
 */
export const TrainDoorLayer: React.FC<TrainDoorLayerProps> = ({
  mode = "locked-rattle",
  actionStartFrame = 40,
  actionDurationFrames = 48,
  emergencyRed = false,
}) => {
  const frame = useCurrentFrame();

  let leftSlide = 0;
  let rightSlide = 0;
  let rattleX = 0;

  if (mode === "slide-open") {
    const openProgress = interpolate(
      frame,
      [actionStartFrame, actionStartFrame + Math.max(1, actionDurationFrames)],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.creep,
      }
    );
    leftSlide = -openProgress * 310;
    rightSlide = openProgress * 310;
  } else {
    const elapsed = frame - actionStartFrame;
    if (elapsed >= 0 && elapsed < actionDurationFrames) {
      rattleX = Math.sin(elapsed * 2.1) * 7;
    }
  }

  return (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="tunnelAbyss" cx="50%" cy="48%" r="55%">
            <stop
              offset="0%"
              stopColor={emergencyRed ? "#450A0A" : "#141923"}
              stopOpacity="0.65"
            />
            <stop offset="100%" stopColor="#030406" stopOpacity="1" />
          </radialGradient>
        </defs>

        {/* Pitch-Black Tunnel Abyss Visible Behind Sliding Doors */}
        <rect width="1080" height="1920" fill="url(#tunnelAbyss)" />

        {/* Left Sliding Door Leaf */}
        <g
          transform={`translate(${(leftSlide + rattleX).toFixed(2)}, 0)`}
          style={{ filter: SHADOWS.paperCut }}
        >
          <rect x="140" y="290" width="398" height="1340" fill="#161C27" stroke="#0B0E14" strokeWidth="6" />
          {/* Door Window Pane */}
          <rect x="195" y="420" width="290" height="540" rx="22" fill="#080B10" stroke="#2D3648" strokeWidth="8" />
          {/* Warning Line */}
          <rect x="140" y="1030" width="398" height="16" fill={COLORS.accentHorror} opacity="0.65" />
          {/* Vertical Rubber Seal */}
          <rect x="524" y="290" width="16" height="1340" fill="#07080B" />
        </g>

        {/* Right Sliding Door Leaf */}
        <g
          transform={`translate(${(rightSlide + rattleX).toFixed(2)}, 0)`}
          style={{ filter: SHADOWS.paperCut }}
        >
          <rect x="542" y="290" width="398" height="1340" fill="#161C27" stroke="#0B0E14" strokeWidth="6" />
          {/* Door Window Pane */}
          <rect x="595" y="420" width="290" height="540" rx="22" fill="#080B10" stroke="#2D3648" strokeWidth="8" />
          <rect x="542" y="1030" width="398" height="16" fill={COLORS.accentHorror} opacity="0.65" />
          <rect x="540" y="290" width="16" height="1340" fill="#07080B" />
        </g>

        {/* Outer Carriage Wall Frame */}
        <path
          fillRule="evenodd"
          d="M-40 -40 H1120 V1960 H-40 Z M140 290 H940 V1630 H140 Z"
          fill={COLORS.layerMid}
        />

        {/* Overhead Door Indicator Box */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <rect x="275" y="170" width="530" height="86" rx="10" fill={COLORS.layerFg} stroke="#242B38" strokeWidth="4" />
          <circle
            cx="326"
            cy="213"
            r="14"
            fill={COLORS.accentHorror}
            opacity={0.55 + 0.45 * Math.sin(frame * 0.25)}
          />
          <text
            x="560"
            y="223"
            textAnchor="middle"
            fill={COLORS.textPrimary}
            fontSize="30"
            fontFamily={FONTS.title}
            fontWeight="700"
            letterSpacing="4"
          >
            {mode === "locked-rattle" ? "PINTU TERKUNCI" : "GERBONG 08"}
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
