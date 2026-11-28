import React from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../design/theme";

export type AtmosphereOverlayProps = {
  readonly vignetteStrength?: number;
  readonly grainOpacity?: number;
  readonly mistOpacity?: number;
  readonly flashAtFrame?: number;
  readonly flashDuration?: number;
  readonly flashColor?: string;
  readonly flashMaxOpacity?: number;
  readonly darknessOpacity?: number;
  readonly crimsonPulse?: number;
  /** Optional lightweight horror chromatic/scanline glitch burst (zero blur) */
  readonly glitchAtFrame?: number;
  readonly glitchDuration?: number;
};

/**
 * Lightweight atmospheric overlay strictly complying with Dark Paper Cut constraints:
 * - No WebGL / Three.js
 * - No CSS backdrop-filter blur
 * - Radial-gradient vignette & mist, lightweight SVG procedural grain, and frame-driven flash
 */
export const AtmosphereOverlay: React.FC<AtmosphereOverlayProps> = ({
  vignetteStrength = 0.82,
  grainOpacity = 0.07,
  mistOpacity = 0.28,
  flashAtFrame,
  flashDuration = 9,
  flashColor = "#F8FAFC",
  flashMaxOpacity = 0.78,
  darknessOpacity = 0,
  crimsonPulse = 0,
  glitchAtFrame,
  glitchDuration = 14,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const t = frame / fps;
  const mistShiftX = noise2D("atm-mist-x", t * 0.16, 0.4) * 70;
  const mistShiftY = noise2D("atm-mist-y", 1.1, t * 0.14) * 35;

  // Lightweight deterministic grain offset per frame (2 frames step for filmic 15fps grain feel)
  const grainStep = Math.floor(frame / 2);
  const grainX = ((grainStep * 47) % 120) - 60;
  const grainY = ((grainStep * 73) % 120) - 60;

  // Brief shock flash calculation
  let flashOpacity = 0;
  if (typeof flashAtFrame === "number") {
    const localFlash = frame - flashAtFrame;
    if (localFlash >= 0 && localFlash <= flashDuration) {
      flashOpacity = interpolate(
        localFlash,
        [0, 2, flashDuration],
        [0, flashMaxOpacity, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }
      );
    }
  }

  // Optional subtle red horror vignette pulse
  const redBreath =
    crimsonPulse > 0
      ? crimsonPulse * (0.65 + 0.35 * Math.sin(t * 4.5))
      : 0;

  // Lightweight horizontal chromatic tear glitch burst (zero blur filters)
  const inGlitch =
    typeof glitchAtFrame === "number" &&
    frame >= glitchAtFrame &&
    frame < glitchAtFrame + glitchDuration;
  const glitchLocal = inGlitch ? frame - (glitchAtFrame ?? 0) : 0;
  const glitchShiftA = ((glitchLocal * 37) % 28) - 14;
  const glitchShiftB = ((glitchLocal * 53) % 34) - 17;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* Soft radial-gradient fog/mist drift (zero backdrop-filter) */}
      {mistOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: -120,
            opacity: mistOpacity,
            transform: `translate3d(${mistShiftX.toFixed(1)}px, ${mistShiftY.toFixed(1)}px, 0)`,
            background:
              "radial-gradient(ellipse 68% 42% at 32% 76%, rgba(148, 163, 184, 0.16) 0%, rgba(20, 25, 35, 0) 70%), " +
              "radial-gradient(ellipse 62% 38% at 75% 28%, rgba(100, 116, 139, 0.12) 0%, rgba(8, 9, 12, 0) 72%)",
          }}
        />
      )}

      {/* Optional crimson dread vignette */}
      {redBreath > 0 && (
        <AbsoluteFill
          style={{
            opacity: redBreath,
            background: `radial-gradient(circle at 50% 45%, rgba(220, 38, 38, 0) 42%, ${COLORS.accentHorror}55 100%)`,
          }}
        />
      )}

      {/* Dark cinematic vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 84% 78% at 50% 48%, rgba(0, 0, 0, 0) 38%, rgba(4, 5, 8, ${vignetteStrength}) 100%)`,
        }}
      />

      {/* Lightweight film grain pattern (pure SVG speckle dots, zero heavy filter passes) */}
      {grainOpacity > 0 && (
        <svg
          width="1240"
          height="2080"
          viewBox="0 0 620 1040"
          style={{
            position: "absolute",
            left: -80,
            top: -80,
            opacity: grainOpacity,
            transform: `translate3d(${grainX}px, ${grainY}px, 0)`,
          }}
        >
          <defs>
            <pattern id="paperGrainTile" width="60" height="60" patternUnits="userSpaceOnUse">
              <rect x="4" y="7" width="1.5" height="1.5" fill="#E5E7EB" opacity="0.6" />
              <rect x="19" y="14" width="1.2" height="1.2" fill="#94A3B8" opacity="0.5" />
              <rect x="33" y="5" width="1.5" height="1.5" fill="#E5E7EB" opacity="0.45" />
              <rect x="49" y="18" width="1.2" height="1.2" fill="#CBD5E1" opacity="0.6" />
              <rect x="11" y="29" width="1.5" height="1.5" fill="#E5E7EB" opacity="0.4" />
              <rect x="27" y="34" width="1.2" height="1.2" fill="#94A3B8" opacity="0.55" />
              <rect x="44" y="31" width="1.5" height="1.5" fill="#F1F5F9" opacity="0.45" />
              <rect x="55" y="42" width="1.2" height="1.2" fill="#E5E7EB" opacity="0.5" />
              <rect x="7" y="49" width="1.4" height="1.4" fill="#CBD5E1" opacity="0.55" />
              <rect x="23" y="53" width="1.2" height="1.2" fill="#E5E7EB" opacity="0.4" />
              <rect x="39" y="47" width="1.5" height="1.5" fill="#94A3B8" opacity="0.5" />
              <rect x="52" y="56" width="1.2" height="1.2" fill="#E5E7EB" opacity="0.6" />
            </pattern>
          </defs>
          <rect width="620" height="1040" fill="url(#paperGrainTile)" />
        </svg>
      )}

      {/* Scene darkness dimming (e.g. turning off bedroom light) */}
      {darknessOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#040507",
            opacity: darknessOpacity,
          }}
        />
      )}

      {/* Lightweight horror chromatic scanline glitch burst */}
      {inGlitch && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 380 + ((glitchLocal * 130) % 720),
              height: 18,
              backgroundColor: "rgba(220, 38, 38, 0.32)",
              transform: `translate3d(${glitchShiftA}px, 0, 0)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 640 + ((glitchLocal * 97) % 620),
              height: 10,
              backgroundColor: "rgba(56, 189, 248, 0.24)",
              transform: `translate3d(${glitchShiftB}px, 0, 0)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.14,
              background:
                "repeating-linear-gradient(0deg, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 2px, transparent 2px, transparent 6px)",
            }}
          />
        </AbsoluteFill>
      )}

      {/* Brief shock flash */}
      {flashOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: flashColor,
            opacity: flashOpacity,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
