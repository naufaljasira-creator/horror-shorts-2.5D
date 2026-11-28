import React from "react";
import { evolvePath } from "@remotion/paths";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASINGS, FONTS, SHADOWS } from "../../design/theme";
import { RedCoatGhostCharacter } from "./RedCoatGhostCharacter";

export type TrainReflectionLayerProps = {
  readonly faceRevealStartFrame?: number;
  readonly faceRevealDuration?: number;
  readonly initialFaceOpacity?: number;
  readonly showTicket1998?: boolean;
  readonly showHandwriting?: boolean;
  readonly writeStartFrame?: number;
  readonly writeDurationFrames?: number;
  /** Render ONLY the crimson glass writing (for floating on the FG 2.5D plane in front of the ghost!) */
  readonly onlyWriting?: boolean;
  /** Render crimson glowing pinpoint eyes */
  readonly crimsonEyes?: boolean;
};

/**
 * Handcrafted crimson scratch vector paths for "KAMU TURUN" (row 1) + "DI SINI" (row 2),
 * centered cleanly above the Shorts bottom safe-zone (y: 890..1140).
 */
const TRAIN_WRITING_STROKES: readonly string[] = [
  // --- ROW 1: K A M U   T U R U N ---
  "M 145 900 L 143 976 M 186 902 L 145 940 L 190 976",
  "M 210 976 L 234 902 L 260 976 M 219 950 L 252 948",
  "M 282 976 L 286 902 L 315 948 L 344 902 L 348 976",
  "M 374 902 L 376 960 Q 378 978 402 978 Q 426 978 428 960 L 430 902",
  "M 490 904 L 548 902 M 519 904 L 517 976",
  "M 566 902 L 568 960 Q 570 978 594 978 Q 618 978 620 960 L 622 902",
  "M 648 976 L 650 902 L 686 902 Q 704 904 702 926 Q 700 944 650 944 M 674 944 L 706 976",
  "M 728 902 L 730 960 Q 732 978 756 978 Q 780 978 782 960 L 784 902",
  "M 810 976 L 812 902 L 860 975 L 862 902",

  // --- ROW 2: D I   S I N I ---
  "M 272 1025 L 270 1106 L 312 1104 Q 344 1096 344 1064 Q 344 1030 310 1025 Z",
  "M 380 1026 L 378 1106",
  "M 510 1036 Q 486 1020 462 1034 Q 448 1048 468 1062 L 502 1076 Q 518 1090 498 1104 Q 472 1112 452 1096",
  "M 552 1026 L 550 1106",
  "M 588 1106 L 590 1026 L 642 1105 L 644 1026",
  "M 684 1026 L 682 1106",
];

/**
 * Eerie reflection of the canonical RedCoatGhostCharacter + optional 1998 ticket
 * and animated crimson fog writing "KAMU TURUN DI SINI" via @remotion/paths.
 */
export const TrainReflectionLayer: React.FC<TrainReflectionLayerProps> = ({
  faceRevealStartFrame = 18,
  faceRevealDuration = 68,
  initialFaceOpacity = 0,
  showTicket1998 = false,
  showHandwriting = false,
  writeStartFrame = 18,
  writeDurationFrames = 60,
  onlyWriting = false,
  crimsonEyes = false,
}) => {
  const frame = useCurrentFrame();

  const faceOpacity =
    initialFaceOpacity >= 1
      ? 1
      : interpolate(
          frame,
          [faceRevealStartFrame, faceRevealStartFrame + Math.max(1, faceRevealDuration)],
          [initialFaceOpacity, 0.94],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: EASINGS.creep,
          }
        );

  return (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        {!onlyWriting && (
          <>
            <RedCoatGhostCharacter
              pose="front-close"
              opacity={faceOpacity}
              crimsonEyes={crimsonEyes || showHandwriting}
              creepMotion={1}
            />

            {/* Faded Vintage Paper Train Ticket "1998" */}
            {showTicket1998 && (
              <g
                transform="translate(650, 920) rotate(-11)"
                opacity={faceOpacity}
                style={{ filter: SHADOWS.paperCut }}
              >
                <rect
                  x="0"
                  y="0"
                  width="250"
                  height="120"
                  rx="8"
                  fill="#CBD5E1"
                  opacity="0.88"
                  stroke="#475569"
                  strokeWidth="4"
                />
                <line x1="0" y1="36" x2="250" y2="36" stroke="#475569" strokeWidth="2" strokeDasharray="6 6" />
                <text
                  x="125"
                  y="26"
                  textAnchor="middle"
                  fill="#1E293B"
                  fontSize="16"
                  fontFamily={FONTS.subtitle}
                  fontWeight="800"
                  letterSpacing="2"
                >
                  TIKET KERETA MALAM
                </text>
                <text
                  x="125"
                  y="92"
                  textAnchor="middle"
                  fill={COLORS.accentHorror}
                  fontSize="52"
                  fontFamily={FONTS.title}
                  fontWeight="700"
                  letterSpacing="6"
                >
                  1998
                </text>
              </g>
            )}
          </>
        )}

        {/* Animated Crimson Fog Writing "KAMU TURUN DI SINI" via @remotion/paths */}
        {showHandwriting && (
          <g
            style={{
              filter: "drop-shadow(0 0 12px rgba(220,38,38,0.85))",
            }}
          >
            {TRAIN_WRITING_STROKES.map((d, idx) => {
              const count = TRAIN_WRITING_STROKES.length;
              const step = writeDurationFrames / count;
              const start = writeStartFrame + idx * step * 0.85;
              const end = start + Math.max(4, step * 1.45);
              const progress = interpolate(frame, [start, end], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASINGS.sudden,
              });
              if (progress <= 0) return null;
              const evolved = evolvePath(progress, d);

              return (
                <path
                  key={`tw-${idx}`}
                  d={d}
                  fill="none"
                  stroke={COLORS.accentHorror}
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={evolved.strokeDasharray}
                  strokeDashoffset={evolved.strokeDashoffset}
                />
              );
            })}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
