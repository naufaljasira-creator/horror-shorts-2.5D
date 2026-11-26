import React from "react";
import { evolvePath } from "@remotion/paths";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASINGS, SHADOWS } from "../../design/theme";

export type ShadowFaceLayerProps = {
  /** Frame when the pale silhouette face begins emerging */
  readonly faceRevealStartFrame?: number;
  /** Duration of face emergence */
  readonly faceRevealDuration?: number;
  /** Base opacity if face is already revealed (e.g., Scene 4) */
  readonly initialFaceOpacity?: number;
  /** Whether to show and animate handwritten "JANGAN MENOLEH" */
  readonly showHandwriting?: boolean;
  /** Frame when handwriting animation starts */
  readonly writeStartFrame?: number;
  /** Total duration for handwriting strokes */
  readonly writeDurationFrames?: number;
  /** Stroke color for "JANGAN MENOLEH" (e.g. frosted pale or horror red #DC2626) */
  readonly handwritingColor?: string;
  /** Optional subtle glow behind red horror writing */
  readonly horrorWritingGlow?: boolean;
};

/**
 * Hand-crafted eerie scratchy vector strokes for "JANGAN" (row 1) and "MENOLEH" (row 2),
 * positioned inside the window pane (x: 195..885, y: 860..1120) safely above Shorts bottom UI.
 */
const HANDWRITING_STROKES: readonly string[] = [
  // --- ROW 1: J A N G A N ---
  // J
  "M 235 895 L 285 892 M 266 894 L 260 956 Q 256 978 232 974 Q 218 970 218 955",
  // A
  "M 314 974 L 342 894 L 372 975 M 324 944 L 364 941",
  // N
  "M 402 974 L 406 894 L 456 973 L 460 893",
  // G
  "M 548 906 Q 522 888 498 910 Q 484 934 498 962 Q 522 982 550 964 L 552 938 L 524 938",
  // A
  "M 582 974 L 612 894 L 642 975 M 593 944 L 632 941",
  // N
  "M 672 974 L 676 894 L 728 973 L 732 893",

  // --- ROW 2: M E N O L E H ---
  // M
  "M 192 1106 L 198 1020 L 234 1072 L 268 1018 L 274 1106",
  // E
  "M 354 1022 L 304 1024 L 302 1104 L 356 1102 M 304 1062 L 346 1060",
  // N
  "M 386 1104 L 390 1022 L 442 1103 L 446 1021",
  // O
  "M 510 1021 Q 478 1024 476 1064 Q 478 1104 512 1105 Q 546 1102 548 1062 Q 544 1020 510 1021",
  // L
  "M 580 1022 L 578 1104 L 628 1102",
  // E
  "M 706 1022 L 656 1024 L 654 1104 L 708 1102 M 656 1062 L 698 1060",
  // H
  "M 738 1021 L 736 1105 M 792 1021 L 790 1105 M 738 1063 L 792 1061",
];

export const ShadowFaceLayer: React.FC<ShadowFaceLayerProps> = ({
  faceRevealStartFrame = 15,
  faceRevealDuration = 65,
  initialFaceOpacity = 0,
  showHandwriting = false,
  writeStartFrame = 15,
  writeDurationFrames = 55,
  handwritingColor = COLORS.accentHorror,
  horrorWritingGlow = true,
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

  const faceRiseY =
    initialFaceOpacity >= 1
      ? 0
      : interpolate(
          frame,
          [faceRevealStartFrame, faceRevealStartFrame + Math.max(1, faceRevealDuration)],
          [42, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: EASINGS.creep,
          }
        );

  // Subtle unnatural widening of the smile over time
  const smileStretch = interpolate(frame, [0, 140], [0.96, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle pinpoint pupil glow pulse
  const eyePulse = 0.72 + 0.28 * Math.sin(frame * 0.16);

  return (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="paleFaceGrad" cx="50%" cy="42%" r="58%">
            <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.46" />
            <stop offset="55%" stopColor="#64748B" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="condensationHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.22" />
            <stop offset="70%" stopColor="#475569" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#08090C" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Eerie Fog Breath Halo Behind Glass */}
        <ellipse
          cx="540"
          cy="680"
          rx="340"
          ry="360"
          fill="url(#condensationHalo)"
          opacity={faceOpacity * 0.9}
        />

        {/* Pale Silhouette Figure & Smiling Face */}
        <g
          opacity={faceOpacity}
          transform={`translate(0, ${faceRiseY.toFixed(2)})`}
          style={{ filter: SHADOWS.paperCutDeep }}
        >
          {/* Dark Hooded / Shadowy Shoulders Behind Glass */}
          <path
            d="M235 1380 Q275 1030 400 945 L680 945 Q805 1030 845 1380 Z"
            fill="#090B10"
          />

          {/* Gaunt Head Silhouette */}
          <path
            d="M540 420 C642 420 698 518 686 648 C676 765 612 878 540 886 C468 878 404 765 394 648 C382 518 438 420 540 420 Z"
            fill="#121721"
          />

          {/* Pale Paper-Cut Cheekbone & Forehead Highlights */}
          <path
            d="M540 436 C628 436 676 524 666 644 C657 748 602 854 540 862 C478 854 423 748 414 644 C404 524 452 436 540 436 Z"
            fill="url(#paleFaceGrad)"
          />

          {/* Deep Hollow Eye Sockets */}
          <path
            d="M442 602 Q478 580 512 604 Q482 634 442 602 Z"
            fill="#050608"
          />
          <path
            d="M638 602 Q602 580 568 604 Q598 634 638 602 Z"
            fill="#050608"
          />

          {/* Faint Staring Pinpoint Eyes */}
          <circle
            cx="479"
            cy="606"
            r="5.5"
            fill={horrorWritingGlow && showHandwriting ? COLORS.accentHorror : COLORS.textPrimary}
            opacity={eyePulse}
          />
          <circle
            cx="601"
            cy="606"
            r="5.5"
            fill={horrorWritingGlow && showHandwriting ? COLORS.accentHorror : COLORS.textPrimary}
            opacity={eyePulse}
          />

          {/* Subtle Nasal Bridge Shadow */}
          <path
            d="M535 618 L528 692 L540 700 L552 692 L545 618 Z"
            fill="#0A0D12"
            opacity="0.72"
          />

          {/* Unsettling Wide Smiling Mouth */}
          <g transform={`translate(540, 760) scale(${smileStretch.toFixed(4)}, 1) translate(-540, -760)`}>
            <path
              d="M440 726 Q540 832 640 726 Q596 778 540 784 Q484 778 440 726 Z"
              fill="#050608"
            />
            {/* Faint Pale Teeth Sliver */}
            <path
              d="M466 742 Q540 800 614 742 Q540 778 466 742 Z"
              fill="#CBD5E1"
              opacity="0.48"
            />
          </g>

          {/* Pressed Hand Silhouette on Right Side of Glass */}
          <path
            d="M782 795 L796 680 Q802 664 814 676 L812 775 L828 655 Q836 642 848 656 L838 776 L858 672 Q868 662 876 676 L860 792 L882 720 Q892 712 898 726 L876 838 Q865 895 824 912 Q782 900 774 845 Z"
            fill="#1D2432"
            opacity="0.62"
          />
        </g>

        {/* Animated Handwritten "JANGAN MENOLEH" via @remotion/paths */}
        {showHandwriting && (
          <g
            style={{
              filter: horrorWritingGlow
                ? "drop-shadow(0 0 14px rgba(220,38,38,0.85)) drop-shadow(0 8px 18px rgba(0,0,0,0.95))"
                : SHADOWS.paperCut,
            }}
          >
            {HANDWRITING_STROKES.map((d, idx) => {
              const strokeCount = HANDWRITING_STROKES.length;
              const perStrokeWindow = writeDurationFrames / strokeCount;
              const strokeStart = writeStartFrame + idx * perStrokeWindow * 0.85;
              const strokeEnd = strokeStart + Math.max(4, perStrokeWindow * 1.45);

              const progress = interpolate(frame, [strokeStart, strokeEnd], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASINGS.sudden,
              });

              if (progress <= 0) {
                return null;
              }

              const evolved = evolvePath(progress, d);

              return (
                <path
                  key={`hw-${idx}`}
                  d={d}
                  fill="none"
                  stroke={handwritingColor}
                  strokeWidth="12"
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
