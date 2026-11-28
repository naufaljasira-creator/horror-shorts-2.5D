import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASINGS, FONTS, SAFE_ZONE } from "../../design/theme";

export type TheoryOption = {
  readonly key: "A" | "B" | "C";
  readonly text: string;
  readonly appearFrame: number;
};

export type TheoryPollOverlayProps = {
  readonly heading?: string;
  readonly options: readonly TheoryOption[];
};

/**
 * Interactive-style A/B/C theory poll card for Riddle Horror CTA scenes.
 * Positioned safely above the bottom KineticSubtitle safe-zone to maximize comment engagement.
 */
export const TheoryPollOverlay: React.FC<TheoryPollOverlayProps> = ({
  heading = "TEORIMU YANG MANA? TULIS DI KOMENTAR!",
  options,
}) => {
  const frame = useCurrentFrame();
  const firstAppear = options[0]?.appearFrame ?? 0;

  if (frame < firstAppear) return null;

  const headOpacity = interpolate(frame, [firstAppear, firstAppear + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.top + 250,
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONTS.subtitle,
          fontSize: 23,
          fontWeight: 800,
          letterSpacing: "0.14em",
          color: COLORS.accentHorror,
          textAlign: "center",
          opacity: headOpacity,
          marginBottom: 4,
        }}
      >
        {heading}
      </div>

      {options.map((opt) => {
        const local = frame - opt.appearFrame;
        if (local < 0) return null;

        const opacity = interpolate(local, [0, 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.sudden,
        });
        const slideY = interpolate(local, [0, 14], [24, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.sudden,
        });

        return (
          <div
            key={opt.key}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "18px 22px",
              borderRadius: 14,
              backgroundColor: "rgba(15, 20, 29, 0.92)",
              border: "2px solid rgba(220, 38, 38, 0.45)",
              boxShadow: "0 12px 24px rgba(0,0,0,0.85)",
              opacity,
              transform: `translate3d(0, ${slideY.toFixed(2)}px, 0)`,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                minWidth: 48,
                borderRadius: 10,
                backgroundColor: COLORS.accentHorror,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONTS.title,
                fontSize: 28,
                fontWeight: 700,
                color: "#FFFFFF",
              }}
            >
              {opt.key}
            </div>
            <div
              style={{
                fontFamily: FONTS.subtitle,
                fontSize: 29,
                fontWeight: 700,
                lineHeight: 1.28,
                color: COLORS.textPrimary,
              }}
            >
              {opt.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};
