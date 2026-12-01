import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SHADOWS } from "../../design/theme";

export type HikerIdentity = "arif" | "marsandi" | "daing";

export type HikerPose =
  | "walk-side"
  | "walk-back"
  | "exhausted"
  | "climb-steep"
  | "tap-shoulder"
  | "nod-wait"
  | "dissolve-mist";

const PALETTES: Record<
  HikerIdentity,
  { jacket: string; jacketDark: string; beanie: string; pack: string; pants: string }
> = {
  arif: {
    jacket: "#5B6B47", // moss-olive felt jacket
    jacketDark: "#3F4B30",
    beanie: "#9C4A30", // rust terracotta beanie
    pack: "#7A8268",
    pants: "#3A312A",
  },
  marsandi: {
    jacket: "#B37A3C", // warm ochre felt jacket
    jacketDark: "#825525",
    beanie: "#52667A", // slate cap
    pack: "#5A5248",
    pants: "#3E4347",
  },
  daing: {
    jacket: "#324863", // Prussian navy felt jacket
    jacketDark: "#213144",
    beanie: "#C79642", // ochre-gold beanie
    pack: "#9C8462",
    pants: "#6E5E49",
  },
};

/**
 * Tactile Paper-Cut Articulated Hiker Character Rig (Arif, Marsandi, Bang Daing):
 * Independently animated limbs, walking stride, head nod, shoulder tap, breathing,
 * and backpack bobbing — styled in warm earthy felt & cardstock matching Versi A!
 */
export const SemeruHikerCharacter: React.FC<{
  readonly who: HikerIdentity;
  readonly pose: HikerPose;
  readonly x?: number;
  readonly y?: number;
  readonly scale?: number;
  readonly flipX?: boolean;
  readonly opacity?: number;
}> = ({ who, pose, x = 540, y = 1150, scale = 1, flipX = false, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pal = PALETTES[who];

  const dir = flipX ? -1 : 1;

  // Independent character motions
  const walkCycle = Math.sin(t * 5.2);
  const legSwing = pose === "walk-side" || pose === "climb-steep" ? walkCycle * 22 : pose === "walk-back" ? walkCycle * 12 : 0;
  const armSwing = pose === "walk-side" || pose === "climb-steep" ? -walkCycle * 18 : 0;
  const bobY =
    pose === "walk-side" || pose === "walk-back" || pose === "climb-steep"
      ? Math.abs(Math.sin(t * 5.2)) * 12
      : pose === "exhausted"
      ? Math.sin(t * 3.8) * 6
      : Math.sin(t * 1.6) * 3;

  const headNod =
    pose === "nod-wait"
      ? Math.sin(t * 2.4) * 10
      : pose === "exhausted"
      ? 14 + Math.sin(t * 3.8) * 5
      : Math.sin(t * 1.3) * 2.5;

  const tapReach =
    pose === "tap-shoulder"
      ? interpolate(frame % 75, [0, 22, 36, 55, 75], [-10, -52, -46, -12, -10], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const dissolveOp =
    pose === "dissolve-mist"
      ? interpolate(frame, [20, 150], [0.95, 0.08], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : opacity;

  return (
    <g
      opacity={dissolveOp}
      transform={`translate(${x}, ${(y - bobY).toFixed(1)}) scale(${(scale * dir).toFixed(3)}, ${scale.toFixed(3)})`}
      style={{ filter: SHADOWS.paperCut }}
    >
      {/* Hiking Backpack (Paper-Cut Layered Felt) */}
      <g transform={`translate(-56, -118) rotate(${(bobY * 0.25).toFixed(1)})`}>
        <rect x="-42" y="-75" width="76" height="165" rx="22" fill={pal.pack} stroke="#1B1916" strokeWidth="4" />
        <rect x="-36" y="-42" width="64" height="24" rx="6" fill="#2A241E" opacity="0.45" />
        <rect x="-32" y="18" width="56" height="46" rx="10" fill={pal.jacketDark} opacity="0.65" />
      </g>

      {/* Back Leg */}
      <g transform={`translate(-10, 48) rotate(${(-legSwing).toFixed(1)})`}>
        <path d="M -22 0 L -26 172 L 22 172 L 24 0 Z" fill={pal.pants} stroke="#151311" strokeWidth="3.5" />
        <path d="M -26 162 L 38 162 C 46 162, 48 188, 36 192 L -28 192 Z" fill="#4A3525" stroke="#151311" strokeWidth="3" />
      </g>

      {/* Front Leg */}
      <g transform={`translate(14, 48) rotate(${legSwing.toFixed(1)})`}>
        <path d="M -22 0 L -20 172 L 26 172 L 24 0 Z" fill={pal.pants} stroke="#151311" strokeWidth="3.5" />
        <path d="M -22 162 L 42 162 C 50 162, 52 188, 40 192 L -24 192 Z" fill="#5C422E" stroke="#151311" strokeWidth="3" />
      </g>

      {/* Torso / Felt Hiking Jacket */}
      <g transform={`rotate(${pose === "exhausted" ? 12 : pose === "climb-steep" ? 10 : 0})`}>
        <path
          d="M -52 -148 C -36 -172, 36 -172, 54 -148 L 62 62 C 24 72, -24 72, -58 62 Z"
          fill={pal.jacket}
          stroke="#181614"
          strokeWidth="4"
        />
        {/* Jacket Zipper & Pocket Seam */}
        <line x1="16" y1="-154" x2="18" y2="66" stroke={pal.jacketDark} strokeWidth="5" />
        <rect x="-26" y="-45" width="32" height="36" rx="5" fill={pal.jacketDark} opacity="0.55" />

        {/* Front Articulated Arm (Swinging or Reaching Out to Tap Shoulder!) */}
        <g transform={`translate(16, -124) rotate(${(armSwing + tapReach).toFixed(1)})`}>
          <path
            d="M -18 0 L -14 138 L 22 138 L 20 0 Z"
            fill={pal.jacketDark}
            stroke="#151311"
            strokeWidth="3.5"
          />
          <circle cx="4" cy="148" r="18" fill="#D4A67A" stroke="#151311" strokeWidth="3" />
          {/* Trekking Stick When Exhausted or Climbing */}
          {(pose === "exhausted" || pose === "climb-steep") && (
            <line x1="14" y1="148" x2="48" y2="345" stroke="#5A4634" strokeWidth="9" strokeLinecap="round" />
          )}
        </g>

        {/* Articulated Head & Beanie / Cap */}
        <g transform={`translate(6, -166) rotate(${headNod.toFixed(1)})`}>
          <ellipse cx="0" cy="-42" rx="44" ry="50" fill="#D4A67A" stroke="#181614" strokeWidth="3.5" />
          {/* Simple Expressive Folklore Eyes & Brow */}
          {pose !== "walk-back" && (
            <>
              <circle cx="18" cy="-46" r="4.5" fill="#181614" />
              <path d="M 8 -58 Q 18 -64 28 -58" fill="none" stroke="#181614" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 10 -22 Q 20 -26 28 -22" fill="none" stroke="#5C4030" strokeWidth="3" strokeLinecap="round" />
            </>
          )}
          {/* Knit Felt Beanie */}
          <path
            d="M -46 -54 C -46 -104, 46 -104, 46 -54 L 48 -42 Q 0 -54 -48 -42 Z"
            fill={pal.beanie}
            stroke="#181614"
            strokeWidth="3.5"
          />
        </g>
      </g>
    </g>
  );
};
