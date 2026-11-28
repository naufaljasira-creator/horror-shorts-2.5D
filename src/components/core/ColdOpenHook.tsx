import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASINGS, FONTS, SAFE_ZONE, SHADOWS } from "../../design/theme";

export type ColdOpenHookProps = {
  readonly warningLabel?: string;
  readonly hookLine: string;
  readonly subHint?: string;
  readonly backgroundVisual?: React.ReactNode;
};

/**
 * High-retention 2-second Cold Open teaser (frames 0..60) designed to stop YouTube Shorts scrolling
 * with an instant visual shock flash + bold crimson warning hook.
 */
export const ColdOpenHook: React.FC<ColdOpenHookProps> = ({
  warningLabel = "PERINGATAN MALAM",
  hookLine,
  subHint,
  backgroundVisual,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [1.08, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.sudden,
  });

  const textOpacity = interpolate(
    frame,
    [0, 6, Math.max(8, durationInFrames - 8), durationInFrames],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Brief shock flash at frame 2
  const flashOpacity = interpolate(frame, [0, 3, 12], [0.75, 0.55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle horizontal glitch jitter during first 10 frames
  const jitterX = frame < 10 ? (frame % 2 === 0 ? 5 : -5) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.skyTop, overflow: "hidden" }}>
      {backgroundVisual && (
        <AbsoluteFill
          style={{
            opacity: 0.42,
            transform: `scale(${scale.toFixed(4)})`,
          }}
        >
          {backgroundVisual}
        </AbsoluteFill>
      )}

      {/* Dark Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 80% 72% at 50% 48%, rgba(8,9,12,0.35) 0%, rgba(4,5,8,0.96) 100%)",
        }}
      />

      {/* Centered High-Impact Hook Text inside Safe-Zone */}
      <div
        style={{
          position: "absolute",
          top: SAFE_ZONE.top,
          bottom: SAFE_ZONE.bottom,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          opacity: textOpacity,
          transform: `translate3d(${jitterX}px, 0, 0) scale(${scale.toFixed(4)})`,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.subtitle,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.26em",
            color: COLORS.accentHorror,
            textShadow: SHADOWS.horrorGlow,
            marginBottom: 22,
            padding: "8px 20px",
            border: `2px solid ${COLORS.accentHorror}`,
            borderRadius: 8,
            backgroundColor: "rgba(8, 9, 12, 0.85)",
          }}
        >
          {warningLabel}
        </div>
        <div
          style={{
            fontFamily: FONTS.title,
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.18,
            color: COLORS.textPrimary,
            textShadow: SHADOWS.textDark,
          }}
        >
          {hookLine}
        </div>
        {subHint && (
          <div
            style={{
              marginTop: 26,
              fontFamily: FONTS.subtitle,
              fontSize: 30,
              fontWeight: 700,
              color: "#FCA5A5",
              textShadow: SHADOWS.textDark,
            }}
          >
            {subHint}
          </div>
        )}
      </div>

      {/* Opening Flash */}
      {flashOpacity > 0 && (
        <AbsoluteFill style={{ backgroundColor: "#FEE2E2", opacity: flashOpacity }} />
      )}
    </AbsoluteFill>
  );
};
