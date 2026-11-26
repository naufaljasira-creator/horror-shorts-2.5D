import React from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SHADOWS } from "../../design/theme";

export type TreeBranchFGProps = {
  readonly windStrength?: number;
  readonly opacity?: number;
};

/**
 * Foreground Dark Paper Cut dead tree branches (#07080B) framing left & right edges,
 * organically swaying in the night breeze via @remotion/noise.
 */
export const TreeBranchFG: React.FC<TreeBranchFGProps> = ({
  windStrength = 1,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const leftSway = noise2D("branch-left", t * 0.45, 0.2) * 2.4 * windStrength;
  const rightSway = noise2D("branch-right", 0.6, t * 0.4) * 2.2 * windStrength;
  const bottomSway = noise2D("branch-bottom", t * 0.35, 1.3) * 1.6 * windStrength;

  return (
    <AbsoluteFill style={{ opacity }}>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Top-Left Gnarled Branch Silhouette */}
        <g
          transform={`rotate(${leftSway.toFixed(2)} -20 420)`}
          style={{ filter: SHADOWS.paperCutDeep }}
        >
          <path
            d="M-60 220 L85 280 L175 245 L255 268 L195 292 L130 302 L225 365 L320 350 L365 375 L270 390 L195 380 L110 340 L185 430 L275 460 L215 478 L125 435 L40 375 L-60 410 Z"
            fill={COLORS.layerFg}
          />
          <path
            d="M-40 590 L70 555 L155 582 L215 562 L175 604 L95 594 L-40 660 Z"
            fill={COLORS.layerFg}
          />
        </g>

        {/* Top-Right Jagged Branch Silhouette */}
        <g
          transform={`rotate(${rightSway.toFixed(2)} 1100 520)`}
          style={{ filter: SHADOWS.paperCutDeep }}
        >
          <path
            d="M1140 280 L980 345 L895 315 L815 348 L885 366 L940 375 L840 445 L745 435 L710 462 L815 470 L905 452 L990 405 L915 510 L820 545 L885 560 L980 510 L1050 455 L1140 495 Z"
            fill={COLORS.layerFg}
          />
          <path
            d="M1130 740 L1005 705 L920 735 L865 715 L910 755 L995 745 L1130 805 Z"
            fill={COLORS.layerFg}
          />
        </g>

        {/* Bottom Left & Right Framing Foliage / Dead Bushes */}
        <g
          transform={`rotate(${bottomSway.toFixed(2)} 540 1940)`}
          style={{ filter: SHADOWS.paperCutDeep }}
        >
          <path
            d="M-50 1950 L-50 1440 L45 1540 L110 1490 L150 1620 L245 1595 L295 1730 L395 1765 L455 1950 Z"
            fill={COLORS.layerFg}
          />
          <path
            d="M1130 1950 L1130 1460 L1025 1560 L965 1510 L920 1640 L835 1615 L770 1750 L685 1790 L630 1950 Z"
            fill={COLORS.layerFg}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
