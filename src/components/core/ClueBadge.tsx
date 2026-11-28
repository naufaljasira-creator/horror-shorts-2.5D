import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASINGS, FONTS, SAFE_ZONE } from "../../design/theme";

export type ClueBadgeProps = {
  readonly clueNumber: number;
  readonly text: string;
  readonly startFrame: number;
  readonly endFrame: number;
};

/**
 * Riddle Horror visual clue badge inside top-left Shorts Safe-Zone.
 * Encourages viewers to track clues and rewatch to solve the mystery (zero backdrop-filter blur).
 */
export const ClueBadge: React.FC<ClueBadgeProps> = ({
  clueNumber,
  text,
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();

  if (frame < startFrame || frame > endFrame) return null;

  const opacityIn = interpolate(frame, [startFrame, startFrame + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.sudden,
  });
  const opacityOut = interpolate(frame, [endFrame - 12, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const slideX = interpolate(frame, [startFrame, startFrame + 14], [-36, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.sudden,
  });

  const opacity = Math.min(opacityIn, opacityOut);
  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.top + 8,
        left: SAFE_ZONE.left,
        maxWidth: SAFE_ZONE.contentWidth - 20,
        opacity,
        transform: `translate3d(${slideX.toFixed(2)}px, 0, 0)`,
        backgroundColor: "rgba(11, 14, 20, 0.92)",
        borderLeft: `6px solid ${COLORS.accentHorror}`,
        borderTop: "1px solid rgba(220, 38, 38, 0.35)",
        borderRight: "1px solid rgba(255, 255, 255, 0.08)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "4px 12px 12px 4px",
        padding: "14px 22px",
        boxShadow: "0 12px 28px rgba(0, 0, 0, 0.88)",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONTS.subtitle,
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: COLORS.accentHorror,
          marginBottom: 4,
        }}
      >
        PETUNJUK #{clueNumber}
      </div>
      <div
        style={{
          fontFamily: FONTS.subtitle,
          fontSize: 28,
          fontWeight: 700,
          lineHeight: 1.25,
          color: COLORS.textPrimary,
        }}
      >
        {text}
      </div>
    </div>
  );
};
