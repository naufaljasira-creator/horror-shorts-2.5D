import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, GRADIENTS, SHADOWS } from "../../design/theme";

export type NightSkyLayerProps = {
  readonly moonX?: number;
  readonly moonY?: number;
  readonly moonScale?: number;
  readonly cloudSpeed?: number;
  readonly redTint?: boolean;
};

const STARS: ReadonlyArray<{ x: number; y: number; r: number; o: number }> = [
  { x: 112, y: 140, r: 2.1, o: 0.7 },
  { x: 248, y: 210, r: 1.5, o: 0.5 },
  { x: 390, y: 115, r: 2.4, o: 0.8 },
  { x: 520, y: 195, r: 1.4, o: 0.45 },
  { x: 645, y: 130, r: 1.8, o: 0.6 },
  { x: 920, y: 175, r: 2.2, o: 0.75 },
  { x: 970, y: 310, r: 1.5, o: 0.4 },
  { x: 145, y: 390, r: 1.8, o: 0.5 },
  { x: 310, y: 470, r: 1.3, o: 0.35 },
  { x: 855, y: 460, r: 1.7, o: 0.45 },
  { x: 460, y: 320, r: 1.6, o: 0.5 },
  { x: 78, y: 260, r: 2.0, o: 0.55 },
];

export const NightSkyLayer: React.FC<NightSkyLayerProps> = ({
  moonX = 760,
  moonY = 390,
  moonScale = 1,
  cloudSpeed = 1,
  redTint = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;

  const cloudDriftBack = interpolate(seconds * cloudSpeed, [0, 20], [-60, 110]);
  const cloudDriftFront = interpolate(seconds * cloudSpeed, [0, 20], [90, -140]);

  return (
    <AbsoluteFill style={{ background: GRADIENTS.sky }}>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={redTint ? COLORS.accentHorror : COLORS.moonLight}
              stopOpacity={redTint ? "0.38" : "0.28"}
            />
            <stop
              offset="45%"
              stopColor={redTint ? "#7F1D1D" : "#334155"}
              stopOpacity="0.14"
            />
            <stop offset="100%" stopColor={COLORS.skyTop} stopOpacity="0" />
          </radialGradient>

          <radialGradient id="moonSurface" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor={redTint ? "#FCA5A5" : "#F1F5F9"} />
            <stop offset="68%" stopColor={redTint ? "#B91C1C" : "#CBD5E1"} />
            <stop offset="100%" stopColor={redTint ? "#7F1D1D" : "#94A3B8"} />
          </radialGradient>
        </defs>

        {/* Stars */}
        <g>
          {STARS.map((star, idx) => {
            const twinkle = 0.65 + 0.35 * Math.sin(seconds * 1.8 + idx * 1.7);
            return (
              <circle
                key={idx}
                cx={star.x}
                cy={star.y}
                r={star.r}
                fill={COLORS.textPrimary}
                opacity={star.o * twinkle}
              />
            );
          })}
        </g>

        {/* Full Moon Halo & Paper Cut Disc */}
        <g transform={`translate(${moonX}, ${moonY}) scale(${moonScale})`}>
          <circle cx="0" cy="0" r="320" fill="url(#moonHalo)" />
          <circle
            cx="0"
            cy="0"
            r="108"
            fill="url(#moonSurface)"
            style={{ filter: SHADOWS.paperCut }}
          />
          {/* Subtle Paper-Cut Craters */}
          <circle cx="-28" cy="-22" r="24" fill="#64748B" opacity="0.22" />
          <circle cx="32" cy="18" r="30" fill="#475569" opacity="0.18" />
          <circle cx="-12" cy="42" r="16" fill="#64748B" opacity="0.2" />
          <circle cx="24" cy="-38" r="14" fill="#64748B" opacity="0.18" />
        </g>

        {/* Distant Paper-Cut Cloud Band 1 */}
        <g
          transform={`translate(${cloudDriftBack.toFixed(2)}, 0)`}
          style={{ filter: SHADOWS.paperCut }}
        >
          <path
            d="M-180 540 Q-40 480 90 520 Q230 440 390 495 Q560 445 710 510 Q890 465 1060 515 Q1210 490 1320 540 L1320 690 L-180 690 Z"
            fill="#1B2230"
            opacity="0.72"
          />
        </g>

        {/* Closer Paper-Cut Cloud Band 2 passing near moon */}
        <g
          transform={`translate(${cloudDriftFront.toFixed(2)}, 0)`}
          style={{ filter: SHADOWS.paperCut }}
        >
          <path
            d="M-240 430 Q-60 395 110 425 Q260 365 440 412 Q590 385 740 422 Q895 370 1070 418 L1280 445 L1280 510 Q1060 480 860 505 Q640 475 430 502 Q180 475 -240 508 Z"
            fill={COLORS.layerBg}
            opacity="0.62"
          />
        </g>

        {/* Horizon Mist Gradient Strip */}
        <rect
          x="0"
          y="1080"
          width="1080"
          height="840"
          fill={COLORS.skyBottom}
          opacity="0.45"
        />
      </svg>
    </AbsoluteFill>
  );
};
