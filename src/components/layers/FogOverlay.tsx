import React from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SHADOWS } from "../../design/theme";

export type FogOverlayProps = {
  readonly opacity?: number;
  readonly speed?: number;
  readonly tintColor?: string;
};

/**
 * Slowly drifting multi-layered fog using pure SVG & radial-gradient (zero backdrop-filter blur).
 */
export const FogOverlay: React.FC<FogOverlayProps> = ({
  opacity = 0.55,
  speed = 1,
  tintColor = COLORS.layerBg,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame / fps) * speed;

  const drift1X = interpolate(t, [0, 16], [-180, 140]);
  const drift2X = interpolate(t, [0, 16], [160, -210]);
  const bob1Y = noise2D("fog-bob-1", t * 0.2, 0.3) * 26;
  const bob2Y = noise2D("fog-bob-2", 0.8, t * 0.18) * 32;

  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none", overflow: "hidden" }}>
      {/* Soft radial mist pools */}
      <div
        style={{
          position: "absolute",
          inset: -160,
          transform: `translate3d(${drift1X.toFixed(1)}px, ${bob1Y.toFixed(1)}px, 0)`,
          background:
            "radial-gradient(ellipse 65% 32% at 28% 72%, rgba(203, 213, 225, 0.22) 0%, rgba(20, 25, 35, 0) 72%), " +
            "radial-gradient(ellipse 58% 28% at 74% 52%, rgba(148, 163, 184, 0.18) 0%, rgba(20, 25, 35, 0) 74%)",
        }}
      />

      {/* Paper-Cut Layered Low Fog Ribbons */}
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="fogRibbonBack" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.24" />
            <stop offset="100%" stopColor={tintColor} stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="fogRibbonFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.20" />
            <stop offset="100%" stopColor={COLORS.skyTop} stopOpacity="0.04" />
          </linearGradient>
        </defs>

        <g
          transform={`translate(${drift1X.toFixed(2)}, ${bob1Y.toFixed(2)})`}
          style={{ filter: SHADOWS.paperCut }}
        >
          <path
            d="M-320 1320 Q-120 1245 85 1300 Q310 1210 545 1292 Q780 1220 1020 1295 Q1230 1255 1440 1315 L1440 1760 L-320 1760 Z"
            fill="url(#fogRibbonBack)"
          />
        </g>

        <g
          transform={`translate(${drift2X.toFixed(2)}, ${bob2Y.toFixed(2)})`}
          style={{ filter: SHADOWS.paperCut }}
        >
          <path
            d="M-360 1480 Q-110 1410 140 1470 Q380 1385 630 1455 Q890 1390 1160 1465 L1460 1490 L1460 1960 L-360 1960 Z"
            fill="url(#fogRibbonFront)"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
