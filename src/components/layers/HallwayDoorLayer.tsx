import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASINGS, FONTS, SHADOWS } from "../../design/theme";

export type HallwayDoorLayerProps = {
  /** Whether the door appears cracked slightly ajar (hallway POV) or shut with locked deadbolt */
  readonly mode?: "hallway-ajar" | "interior-locked";
  /** Frame when the door subtly cracks open or bolt highlights */
  readonly actionFrame?: number;
  /** Door room number plaque */
  readonly roomNumber?: string;
  /** Overhead corridor bulb flicker intensity (0..1) */
  readonly bulbFlicker?: number;
};

/**
 * Dark Paper Cut Indonesian boarding house (kos) hallway & door 403.
 * Supports two storytelling angles:
 *  - "hallway-ajar": Dim narrow corridor with flickering hanging bulb and Door 403 cracked slightly ajar.
 *  - "interior-locked": Bedroom door seen from inside with iron deadbolt (grendel) & key firmly locked.
 */
export const HallwayDoorLayer: React.FC<HallwayDoorLayerProps> = ({
  mode = "hallway-ajar",
  actionFrame = 45,
  roomNumber = "403",
  bulbFlicker = 1,
}) => {
  const frame = useCurrentFrame();

  // Unstable hallway fluorescent/tungsten bulb flicker
  const flickerWave =
    0.78 +
    0.16 * Math.sin(frame * 0.43) +
    0.12 * Math.sin(frame * 1.37) * (frame % 23 < 3 ? 0.25 : 1);
  const bulbOpacity = Math.max(0.18, Math.min(1, bulbFlicker * flickerWave));

  // Subtle door ajar crack opening width (px)
  const ajarGap = interpolate(
    frame,
    [actionFrame, actionFrame + 48],
    [14, 58],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.creep,
    }
  );

  if (mode === "interior-locked") {
    const boltPulse = interpolate(
      frame,
      [actionFrame, actionFrame + 18, actionFrame + 40],
      [0.35, 1, 0.55],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }
    );

    return (
      <AbsoluteFill>
        <svg
          viewBox="0 0 1080 1920"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="boltSpotlight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={COLORS.accentHorror} stopOpacity="0.35" />
              <stop offset="100%" stopColor="#07080B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="underDoorGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.warmLamp} stopOpacity="0.42" />
              <stop offset="100%" stopColor={COLORS.skyTop} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Dark Bedroom Wall */}
          <rect width="1080" height="1920" fill={COLORS.layerMid} />

          {/* Heavy Wooden Door Frame */}
          <g style={{ filter: SHADOWS.paperCutDeep }}>
            <rect x="195" y="250" width="690" height="1450" fill={COLORS.layerFg} />
            <rect x="235" y="290" width="610" height="1400" fill="#12161E" />

            {/* Recessed Door Panels */}
            <rect x="295" y="365" width="490" height="430" rx="6" fill="#0D1118" stroke="#1E2533" strokeWidth="4" />
            <rect x="295" y="885" width="490" height="650" rx="6" fill="#0D1118" stroke="#1E2533" strokeWidth="4" />

            {/* Subtle hallway light leaking under locked door */}
            <rect x="235" y="1682" width="610" height="12" fill={COLORS.warmLampSoft} opacity={0.5 * bulbOpacity} />
            <polygon points="235,1694 845,1694 940,1850 140,1850" fill="url(#underDoorGlow)" opacity={0.55 * bulbOpacity} />
          </g>

          {/* Locked Iron Deadbolt (Grendel Besi) & Hanging Key */}
          <g transform="translate(715, 920)" style={{ filter: SHADOWS.paperCut }}>
            <circle cx="0" cy="0" r="150" fill="url(#boltSpotlight)" opacity={boltPulse} />
            {/* Slide Bolt Base Plate */}
            <rect x="-78" y="-32" width="150" height="64" rx="8" fill="#1E2533" stroke="#334155" strokeWidth="3" />
            {/* Bolt Latch Bar firmly slid into frame */}
            <rect x="-56" y="-12" width="166" height="24" rx="10" fill="#CBD5E1" />
            <circle cx="-32" cy="0" r="14" fill="#94A3B8" stroke="#0F172A" strokeWidth="3" />
            {/* Catch Bracket on Frame */}
            <rect x="86" y="-28" width="34" height="56" rx="5" fill="#1E2533" stroke="#334155" strokeWidth="3" />

            {/* Door Handle & Key Hanging Below */}
            <g transform="translate(24, 145)">
              <rect x="-32" y="-58" width="64" height="156" rx="12" fill="#1B2230" stroke="#334155" strokeWidth="3" />
              <rect x="-82" y="-12" width="96" height="22" rx="10" fill="#94A3B8" />
              {/* Keyhole + Key Still Inserted */}
              <circle cx="0" cy="54" r="10" fill="#07080B" />
              <rect x="-4" y="54" width="8" height="26" fill="#07080B" />
              <circle cx="0" cy="76" r="16" fill="none" stroke="#CBD5E1" strokeWidth="4" />
              <line x1="0" y1="92" x2="0" y2="124" stroke="#CBD5E1" strokeWidth="4" />
            </g>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // Default: "hallway-ajar" — Perspective corridor of 4th-floor kos with Room 403 slightly open
  return (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="hallBulbGlow" cx="50%" cy="22%" r="62%">
            <stop offset="0%" stopColor={COLORS.warmLampSoft} stopOpacity="0.58" />
            <stop offset="48%" stopColor={COLORS.warmLamp} stopOpacity="0.16" />
            <stop offset="100%" stopColor="#07080B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="floorDepth" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#080A0F" />
            <stop offset="100%" stopColor="#1B2230" />
          </linearGradient>
        </defs>

        {/* Corridor End Wall (BG #242B38) */}
        <rect width="1080" height="1920" fill="#10141C" />
        <rect x="260" y="340" width="560" height="1060" fill={COLORS.layerBg} />

        {/* Corridor Floor & Ceiling Perspective Planes */}
        <polygon points="0,1920 260,1400 820,1400 1080,1920" fill="url(#floorDepth)" />
        <polygon points="0,0 260,340 820,340 1080,0" fill="#0A0D13" />

        {/* Side Corridor Walls (Mid #151A22) */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <polygon points="0,0 260,340 260,1400 0,1920" fill={COLORS.layerMid} />
          <polygon points="1080,0 820,340 820,1400 1080,1920" fill={COLORS.layerMid} />

          {/* Neighbor Doors in Perspective */}
          <polygon points="48,410 190,480 190,1490 48,1670" fill="#0D1118" stroke="#1F2735" strokeWidth="3" />
          <polygon points="1032,410 890,480 890,1490 1032,1670" fill="#0D1118" stroke="#1F2735" strokeWidth="3" />
        </g>

        {/* Center Door 403 — Pitch Black Interior Crack + Slightly Ajar Door */}
        <g style={{ filter: SHADOWS.paperCutDeep }}>
          {/* Door Frame */}
          <rect x="355" y="545" width="370" height="855" fill={COLORS.layerFg} />
          {/* Pitch black gap behind the slightly opened door */}
          <rect x="378" y="568" width="324" height="832" fill="#030406" />

          {/* Door Leaf slightly pivoted inward (leaving dark gap on the right side!) */}
          <polygon
            points={`378,568 ${(702 - ajarGap).toFixed(1)},584 ${(702 - ajarGap).toFixed(1)},1388 378,1400`}
            fill="#161C27"
            stroke="#242B38"
            strokeWidth="3"
          />

          {/* Room Number Plaque "403" */}
          <rect x="485" y="645" width="96" height="46" rx="4" fill="#0B0E14" stroke="#334155" strokeWidth="2" />
          <text
            x="533"
            y="677"
            textAnchor="middle"
            fill={COLORS.textPrimary}
            fontSize="28"
            fontFamily={FONTS.title}
            fontWeight="700"
            letterSpacing="3"
          >
            {roomNumber}
          </text>

          {/* Subtle Faint Eye Pair Peering From Inside the Dark Crack */}
          {ajarGap > 28 && (
            <g opacity={interpolate(ajarGap, [28, 56], [0, 0.65], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
              <circle cx="678" cy="840" r="3.5" fill={COLORS.textPrimary} />
              <circle cx="690" cy="840" r="3.5" fill={COLORS.textPrimary} />
            </g>
          )}
        </g>

        {/* Overhead Flickering Hanging Corridor Bulb */}
        <g>
          <rect x="537" y="0" width="6" height="390" fill={COLORS.layerFg} />
          <path d="M512 390 L568 390 L554 414 L526 414 Z" fill="#1E2533" />
          <circle
            cx="540"
            cy="428"
            r="14"
            fill={COLORS.warmLampSoft}
            opacity={bulbOpacity}
          />
          <circle
            cx="540"
            cy="440"
            r="460"
            fill="url(#hallBulbGlow)"
            opacity={bulbOpacity * 0.85}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
