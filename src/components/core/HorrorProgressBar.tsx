import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SAFE_ZONE } from "../../design/theme";

export type HorrorProgressBarProps = {
  readonly color?: string;
  readonly height?: number;
};

/**
 * Razor-thin tension progress bar anchored cleanly at the top edge of the YouTube Shorts Safe-Zone.
 */
export const HorrorProgressBar: React.FC<HorrorProgressBarProps> = ({
  color = COLORS.accentHorror,
  height = 4,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.top - 22,
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        height,
        borderRadius: height,
        backgroundColor: "rgba(229, 231, 235, 0.14)",
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: `${progress.toFixed(2)}%`,
          height: "100%",
          backgroundColor: color,
          boxShadow: "0 0 10px rgba(220, 38, 38, 0.8)",
        }}
      />
    </div>
  );
};
