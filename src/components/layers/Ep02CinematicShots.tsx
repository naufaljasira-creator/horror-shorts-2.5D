import React from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASINGS, FONTS, SAFE_ZONE, SHADOWS } from "../../design/theme";
import { RedCoatGhostCharacter } from "./RedCoatGhostCharacter";

/**
 * SHOT 01: Digital LED Station Clock Board "23:42" hanging under rain-soaked roof canopy.
 */
export const StationClockShot: React.FC = () => {
  const frame = useCurrentFrame();
  const colonOpacity = Math.floor(frame / 15) % 2 === 0 ? 1 : 0.25;

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Distant station steel canopy arches */}
        <path d="M-40 340 Q540 160 1120 340 L1120 420 L-40 420 Z" fill={COLORS.layerMid} />
        <rect x="260" y="340" width="16" height="290" fill={COLORS.layerFg} />
        <rect x="804" y="340" width="16" height="290" fill={COLORS.layerFg} />

        {/* Hanging Digital LED Clock Housing */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <rect x="170" y="610" width="740" height="310" rx="22" fill={COLORS.layerFg} stroke={COLORS.layerBg} strokeWidth="6" />
          <rect x="205" y="645" width="670" height="240" rx="12" fill="#0A0D12" />
          <text
            x="540"
            y="702"
            textAnchor="middle"
            fill={COLORS.textMuted}
            fontSize="26"
            fontFamily={FONTS.subtitle}
            fontWeight="800"
            letterSpacing="6"
          >
            KERETA TERAKHIR • PERON 4
          </text>
          <text
            x="385"
            y="835"
            textAnchor="middle"
            fill={COLORS.accentHorror}
            fontSize="138"
            fontFamily={FONTS.title}
            fontWeight="700"
            letterSpacing="8"
          >
            23
          </text>
          <text
            x="540"
            y="828"
            textAnchor="middle"
            fill={COLORS.accentHorror}
            fontSize="132"
            fontFamily={FONTS.title}
            fontWeight="700"
            opacity={colonOpacity}
          >
            :
          </text>
          <text
            x="695"
            y="835"
            textAnchor="middle"
            fill={COLORS.accentHorror}
            fontSize="138"
            fontFamily={FONTS.title}
            fontWeight="700"
            letterSpacing="8"
          >
            42
          </text>
        </g>

        {/* Wet platform floor silhouette */}
        <rect x="0" y="1360" width="1080" height="560" fill={COLORS.layerFg} />
        <rect x="0" y="1360" width="1080" height="14" fill="#F59E0B" opacity="0.35" />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 02: Wide Third-Person POV — silhouette sprinting across rain-soaked platform toward glowing KRL headlights.
 */
export const PlatformRunShot: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const runnerX = interpolate(frame, [0, durationInFrames], [110, 520], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const strideBob = Math.abs(Math.sin(frame * 0.45)) * 18;
  const trainX = interpolate(frame, [0, durationInFrames], [780, 560], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="trainHeadlight" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.85" />
            <stop offset="40%" stopColor="#94A3B8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#08090C" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Station Roof & Pillars (BG) */}
        <polygon points="0,380 1080,480 1080,550 0,480" fill={COLORS.layerBg} />
        <rect x="180" y="450" width="32" height="920" fill={COLORS.layerBg} />
        <rect x="520" y="485" width="26" height="885" fill={COLORS.layerBg} />

        {/* Waiting Commuter Train Silhouette on Right */}
        <g transform={`translate(${trainX.toFixed(1)}, 0)`} style={{ filter: SHADOWS.paperCut }}>
          <rect x="0" y="760" width="680" height="580" rx="28" fill={COLORS.layerMid} stroke="#2D3648" strokeWidth="4" />
          <rect x="42" y="830" width="160" height="170" rx="10" fill="#1E293B" opacity="0.8" />
          <rect x="240" y="830" width="160" height="170" rx="10" fill="#1E293B" opacity="0.8" />
          <rect x="440" y="830" width="160" height="170" rx="10" fill="#1E293B" opacity="0.8" />
          {/* Crimson KRL Stripe */}
          <rect x="0" y="1065" width="680" height="24" fill={COLORS.accentHorror} opacity="0.8" />
          {/* Headlight Beam */}
          <circle cx="14" cy="1195" r="240" fill="url(#trainHeadlight)" />
          <circle cx="16" cy="1195" r="20" fill="#F8FAFC" />
        </g>

        {/* Wet Platform Ground */}
        <rect x="0" y="1320" width="1080" height="600" fill={COLORS.layerFg} />
        <line x1="0" y1="1340" x2="1080" y2="1340" stroke="#F59E0B" strokeWidth="10" opacity="0.45" />

        {/* Smooth Anatomically Fluid Third-Person Sprinting Silhouette */}
        <g transform={`translate(${runnerX.toFixed(1)}, ${(1005 - strideBob).toFixed(1)})`} style={{ filter: SHADOWS.paperCut }}>
          {/* Smooth Head & Wind-Swept Hair */}
          <path d="M 62 12 C 86 10, 102 28, 96 52 C 92 66, 76 74, 62 70 C 46 66, 40 46, 46 28 C 49 18, 55 13, 62 12 Z" fill={COLORS.layerFg} />
          {/* Smooth Curved Jacket Torso & Draped Backpack */}
          <path d="M 48 72 C 72 68, 98 84, 96 122 C 94 155, 84 188, 74 206 C 56 212, 34 204, 24 192 C 26 154, 34 102, 48 72 Z" fill={COLORS.layerFg} />
          <path d="M 10 88 C 26 76, 46 82, 48 106 L 38 170 C 20 174, 6 164, 4 146 Z" fill="#141923" />
          {/* Swinging Bent Forearm */}
          <path d="M 78 96 C 102 114, 120 132, 134 128 C 138 138, 128 150, 108 148 C 90 144, 72 124, 64 108 Z" fill={COLORS.layerFg} />
          {/* Fluid Bent Sprinting Legs */}
          <path d="M 44 196 C 32 232, 16 266, 0 296 C 10 306, 24 304, 34 290 C 48 262, 58 232, 64 204 Z" fill={COLORS.layerFg} />
          <path d="M 64 194 C 86 220, 108 252, 128 286 C 118 298, 104 298, 94 286 C 78 260, 62 232, 50 206 Z" fill={COLORS.layerFg} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 03: First-Person POV Stepping Across Platform Gap into Open KRL Door "GERBONG 08".
 */
export const BoardDoorPovShot: React.FC = () => {
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Dim interior visible inside open doorway */}
        <rect width="1080" height="1920" fill="#0B0E14" />
        <rect x="240" y="340" width="600" height="1140" fill="#131822" />
        <rect x="330" y="470" width="420" height="40" fill="#CBD5E1" opacity="0.35" />
        {/* Faint red silhouette way in the back */}
        <path d="M295 1120 Q330 980 375 1120 L385 1350 L285 1350 Z" fill="#7F1D1D" opacity="0.65" />

        {/* Open Train Door Exterior Steel Walls (Framing First-Person POV) */}
        <path
          fillRule="evenodd"
          d="M-40 -40 H1120 V1960 H-40 Z M230 340 H850 V1490 H230 Z"
          fill={COLORS.layerMid}
        />
        {/* Red KRL Exterior Stripe */}
        <rect x="0" y="1140" width="230" height="36" fill={COLORS.accentHorror} opacity="0.75" />
        <rect x="850" y="1140" width="230" height="36" fill={COLORS.accentHorror} opacity="0.75" />

        {/* Overhead Door Number */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <rect x="310" y="210" width="460" height="90" rx="10" fill={COLORS.layerFg} stroke={COLORS.layerBg} strokeWidth="4" />
          <text
            x="540"
            y="268"
            textAnchor="middle"
            fill={COLORS.textPrimary}
            fontSize="40"
            fontFamily={FONTS.title}
            fontWeight="700"
            letterSpacing="6"
          >
            GERBONG 08
          </text>
        </g>

        {/* Yellow Platform Warning Strip at Bottom */}
        <polygon points="150,1520 930,1520 1080,1920 0,1920" fill={COLORS.layerFg} />
        <rect x="220" y="1490" width="640" height="22" fill="#F59E0B" opacity="0.55" />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 06: Upward Ceiling POV looking straight at stark fluorescent tubes flickering twice.
 */
export const CeilingLightPovShot: React.FC = () => {
  const frame = useCurrentFrame();
  // Exact 2 dramatic flickers across the ~2.2s shot
  const isFlicker1 = frame >= 16 && frame <= 23;
  const isFlicker2 = frame >= 36 && frame <= 44;
  const lightLevel = isFlicker1 || isFlicker2 ? 0.08 : 0.92;

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="tubeHalo" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#475569" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#07080B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1080" height="1920" fill="#0A0D13" />
        {/* Ceiling Metal Ribs */}
        <rect x="0" y="320" width="1080" height="24" fill={COLORS.layerMid} />
        <rect x="0" y="760" width="1080" height="24" fill={COLORS.layerMid} />
        <rect x="0" y="1200" width="1080" height="24" fill={COLORS.layerMid} />

        {/* Overhead AC Vents */}
        <rect x="130" y="140" width="110" height="1640" fill="#121721" />
        <rect x="840" y="140" width="110" height="1640" fill="#121721" />

        {/* Central Fluorescent Tube Housing */}
        <circle cx="540" cy="880" r="560" fill="url(#tubeHalo)" opacity={lightLevel} />
        <rect x="462" y="120" width="156" height="1680" rx="18" fill={COLORS.layerFg} stroke={COLORS.layerBg} strokeWidth="5" />
        <rect
          x="492"
          y="165"
          width="96"
          height="1590"
          rx="10"
          fill="#F8FAFC"
          opacity={lightLevel}
        />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 08: Medium Side Profile — rigid upright posture on empty metal bench, no bag, no phone.
 */
export const PassengerProfileShot: React.FC = () => {
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Train wall & dark night window behind */}
        <rect width="1080" height="1920" fill={COLORS.layerMid} />
        <rect x="90" y="310" width="900" height="580" rx="22" fill="#07090D" stroke={COLORS.layerBg} strokeWidth="10" />

        {/* Empty Long Stainless Commuter Bench */}
        <rect x="40" y="1260" width="1000" height="48" rx="8" fill="#242B38" />
        <rect x="40" y="1308" width="1000" height="612" fill="#0D1118" />

        {/* Canonical Smooth Side-Profile Ghost Rig (zero bag, rigid motionless lap) */}
        <RedCoatGhostCharacter pose="side-profile" creepMotion={0.55} />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 09: Split Macro Close-Up — rain-lashed window left vs bone-dry crimson jacket & hair right.
 */
export const DryCoatMacroShot: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Left Half: Dark Rain-Lashed Window Glass */}
        <rect x="0" y="0" width="540" height="1920" fill="#0A0E16" />
        {[80, 175, 285, 390, 465].map((x, idx) => {
          const y = ((idx * 340 + frame * 18) % 1980) - 60;
          return (
            <g key={`drop-${idx}`} opacity="0.65">
              <ellipse cx={x} cy={y} rx="7" ry="22" fill="#94A3B8" />
              <line x1={x} y1={y - 90} x2={x} y2={y} stroke="#CBD5E1" strokeWidth="2.5" opacity="0.45" />
            </g>
          );
        })}

        {/* Vertical Split Divider */}
        <rect x="534" y="0" width="12" height="1920" fill={COLORS.layerFg} />

        {/* Right Half: Extreme Macro of Canonical Bone-Dry Crimson Coat & Silky Hair */}
        <rect x="546" y="0" width="534" height="1920" fill="#141923" />
        <RedCoatGhostCharacter pose="macro-shoulder" creepMotion={0.6} />

        {/* Subtle Macro Comparison Labels inside Safe Zone */}
        <text x="270" y="1390" textAnchor="middle" fill="#94A3B8" fontSize="28" fontFamily={FONTS.subtitle} fontWeight="800" letterSpacing="4">
          LUAR: HUJAN DERAS
        </text>
        <text x="810" y="1390" textAnchor="middle" fill={COLORS.accentHorror} fontSize="28" fontFamily={FONTS.subtitle} fontWeight="800" letterSpacing="4">
          JAKET: KERING TOTAL
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 10: First-Person Hand Holding Glowing Vibrating Smartphone with Incoming Banner.
 */
export const PhoneVibrateHandShot: React.FC = () => {
  const frame = useCurrentFrame();
  const buzzX = frame < 32 ? Math.sin(frame * 2.8) * 8 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080C" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Vibrating Sound Arcs */}
        {frame < 34 && (
          <g opacity={interpolate(frame, [0, 8, 34], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <path d="M165 650 Q120 780 165 910" fill="none" stroke={COLORS.accentHorror} strokeWidth="6" strokeLinecap="round" />
            <path d="M915 650 Q960 780 915 910" fill="none" stroke={COLORS.accentHorror} strokeWidth="6" strokeLinecap="round" />
          </g>
        )}

        {/* Phone Body Held in Dark Hand Silhouette */}
        <g transform={`translate(${buzzX.toFixed(1)}, 0)`} style={{ filter: SHADOWS.paperCut }}>
          <rect x="235" y="420" width="610" height="1060" rx="54" fill="#0C1018" stroke={COLORS.layerBg} strokeWidth="8" />
          <rect x="265" y="465" width="550" height="970" rx="34" fill="#101622" />

          {/* Lockscreen Clock 23:46 */}
          <text x="540" y="655" textAnchor="middle" fill={COLORS.textPrimary} fontSize="118" fontFamily={FONTS.title} fontWeight="700">
            23:46
          </text>

          {/* Incoming Notification Banner */}
          <rect x="300" y="750" width="480" height="165" rx="22" fill="#1A2232" stroke={COLORS.accentHorror} strokeWidth="3" />
          <text x="336" y="810" fill={COLORS.accentHorror} fontSize="26" fontFamily={FONTS.subtitle} fontWeight="800">
            PESAN BARU • RAKA
          </text>
          <text x="336" y="865" fill={COLORS.textPrimary} fontSize="30" fontFamily={FONTS.subtitle} fontWeight="700">
            Bro, kamu masih di gerbong 8?
          </text>

          {/* Dark Hand Grip Silhouettes */}
          <path d="M135 1240 L255 1130 L275 1420 L140 1680 Z" fill={COLORS.layerFg} />
          <path d="M945 1180 L825 1090 L805 1440 L945 1700 Z" fill={COLORS.layerFg} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 13: Macro Dutch-Angle Close-Up of Hand Yanking Jammed Metallic Train Door Handle.
 */
export const HandleJamMacroShot: React.FC = () => {
  const frame = useCurrentFrame();
  const yankX = Math.sin(frame * 1.9) * 10;

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Steel Inter-Carriage Door Surface */}
        <rect width="1080" height="1920" fill="#141A24" />
        <rect x="495" y="0" width="32" height="1920" fill="#07090D" />
        <rect x="0" y="1090" width="1080" height="32" fill={COLORS.accentHorror} opacity="0.6" />

        {/* Blinking Red "TERKUNCI" Lock Indicator */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <rect x="270" y="420" width="540" height="115" rx="14" fill="#090C11" stroke={COLORS.accentHorror} strokeWidth="4" />
          <text
            x="540"
            y="494"
            textAnchor="middle"
            fill={COLORS.accentHorror}
            fontSize="48"
            fontFamily={FONTS.title}
            fontWeight="700"
            letterSpacing="8"
            opacity={Math.floor(frame / 8) % 2 === 0 ? 1 : 0.35}
          >
            TERKUNCI
          </text>
        </g>

        {/* Jammed Vertical Steel Handle + Pulling Hand Silhouette */}
        <g transform={`translate(${yankX.toFixed(1)}, 0)`} style={{ filter: SHADOWS.paperCut }}>
          <rect x="595" y="700" width="84" height="440" rx="22" fill="#2D3748" stroke="#94A3B8" strokeWidth="4" />
          <rect x="618" y="750" width="38" height="340" rx="12" fill="#CBD5E1" />
          {/* Gripping Hand Silhouette */}
          <path d="M620 820 Q760 800 840 900 L990 1040 L920 1220 L740 1050 Q620 1030 610 940 Z" fill={COLORS.layerFg} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 15: Side-Window Tunnel Emergency Braking Shot with Steel Wheel Sparks.
 */
export const TunnelBrakeShot: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Rapid deceleration of concrete tunnel pillars to a dead stop
  const deceleration = interpolate(frame, [0, Math.round(durationInFrames * 0.55)], [0, 920], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.sudden,
  });
  const sparksOpacity = interpolate(frame, [0, 20, 65], [0.95, 0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Concrete Dark Tunnel Exterior */}
        <rect width="1080" height="1920" fill="#06070B" />

        {/* Passing Tunnel Concrete Ribs Decelerating */}
        {[0, 1, 2, 3, 4].map((idx) => {
          const x = ((idx * 360 - deceleration) % 1800 + 1800) % 1800 - 240;
          return <rect key={`rib-${idx}`} x={x} y="260" width="76" height="1060" fill="#171D28" />;
        })}

        {/* Brake Sparks Flying Outside Lower Window */}
        {sparksOpacity > 0.01 && (
          <g opacity={sparksOpacity}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const sx = 120 + ((i * 190 + frame * 32) % 860);
              const sy = 1040 + ((i * 73) % 210);
              return (
                <line
                  key={`sp-${i}`}
                  x1={sx}
                  y1={sy}
                  x2={sx + 85}
                  y2={sy - 26}
                  stroke="#F59E0B"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}

        {/* Interior Train Window Frame Cutout */}
        <path
          fillRule="evenodd"
          d="M-40 -40 H1120 V1960 H-40 Z M110 340 H970 V1280 H110 Z"
          fill={COLORS.layerMid}
        />
        <rect x="110" y="340" width="860" height="940" fill="none" stroke={COLORS.layerFg} strokeWidth="22" />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 17: Ultra-Low Floor-Level POV — wet dark footprints appearing step-by-step on dry steel floor.
 */
export const FloorFootstepsShot: React.FC = () => {
  const frame = useCurrentFrame();
  const steps = [
    { x: 480, y: 780, scale: 0.48, appear: 8 },
    { x: 590, y: 920, scale: 0.62, appear: 28 },
    { x: 465, y: 1100, scale: 0.78, appear: 50 },
    { x: 605, y: 1310, scale: 0.96, appear: 74 },
  ];

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="redFloorSpill" cx="50%" cy="22%" r="60%">
            <stop offset="0%" stopColor={COLORS.accentHorror} stopOpacity="0.34" />
            <stop offset="100%" stopColor="#07080B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1080" height="1920" fill="#07090D" />
        {/* Perspective Dry Steel Floor */}
        <polygon points="0,1920 340,640 740,640 1080,1920" fill="#141A24" />
        <polygon points="0,1920 340,640 740,640 1080,1920" fill="url(#redFloorSpill)" />

        {/* Floor Perspective Grid Lines */}
        <line x1="540" y1="640" x2="540" y2="1920" stroke="#1E2736" strokeWidth="4" />
        <line x1="340" y1="640" x2="0" y2="1920" stroke="#090B10" strokeWidth="14" />
        <line x1="740" y1="640" x2="1080" y2="1920" stroke="#090B10" strokeWidth="14" />

        {/* Wet Dark Footprints Materializing Step-by-Step */}
        {steps.map((st, idx) => {
          const opacity = interpolate(frame, [st.appear, st.appear + 12], [0, 0.92], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          if (opacity <= 0.01) return null;
          return (
            <g
              key={`fp-${idx}`}
              transform={`translate(${st.x}, ${st.y}) scale(${st.scale})`}
              opacity={opacity}
            >
              {/* Water Puddle Halo */}
              <ellipse cx="0" cy="0" rx="58" ry="118" fill="#050608" opacity="0.55" />
              {/* Shoe Sole + Heel Print */}
              <ellipse cx="0" cy="-34" rx="34" ry="58" fill="#030406" stroke="#334155" strokeWidth="3" />
              <rect x="-24" y="38" width="48" height="44" rx="14" fill="#030406" stroke="#334155" strokeWidth="3" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 19: Extreme Macro Close-Up of Pale Fingers Holding Weathered "1998" Paper Train Ticket.
 */
export const Ticket1998MacroShot: React.FC = () => {
  const frame = useCurrentFrame();
  const riseY = interpolate(frame, [0, 32], [65, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.creep,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090D" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="ticketGlow" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor={COLORS.accentHorror} stopOpacity="0.28" />
            <stop offset="100%" stopColor="#07090D" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="540" cy="860" r="520" fill="url(#ticketGlow)" />

        <g transform={`translate(540, ${(860 + riseY).toFixed(1)}) rotate(-6)`} style={{ filter: SHADOWS.paperCut }}>
          {/* Vintage Perforated Paper Ticket */}
          <rect x="-320" y="-175" width="640" height="350" rx="14" fill="#D1D5DB" stroke="#64748B" strokeWidth="6" />
          <line x1="-320" y1="-65" x2="320" y2="-65" stroke="#64748B" strokeWidth="4" strokeDasharray="12 10" />
          <text x="0" y="-108" textAnchor="middle" fill="#1E293B" fontSize="34" fontFamily={FONTS.subtitle} fontWeight="800" letterSpacing="6">
            KARCIS KERETA MALAM
          </text>
          <text x="0" y="70" textAnchor="middle" fill={COLORS.accentHorror} fontSize="158" fontFamily={FONTS.title} fontWeight="700" letterSpacing="12">
            1998
          </text>
          <text x="0" y="132" textAnchor="middle" fill="#334155" fontSize="26" fontFamily={FONTS.subtitle} fontWeight="800" letterSpacing="4">
            GERBONG 08 • SATU ARAH
          </text>

          {/* Gaunt Pale Fingers Gripping Ticket */}
          <path d="M-380 40 Q-250 10 -190 95 L-230 220 L-420 260 Z" fill="#94A3B8" opacity="0.82" />
          <path d="M380 -10 Q255 -35 205 60 L250 200 L430 240 Z" fill="#94A3B8" opacity="0.82" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 22: Macro Phone Lockscreen Glitching Time from "23:55" Backwards to "23:42"!
 */
export const PhoneClockTwistShot: React.FC<{ readonly flipFrame?: number }> = ({ flipFrame = 135 }) => {
  const frame = useCurrentFrame();
  const isGlitching = Math.abs(frame - flipFrame) < 12;
  const isRewound = frame >= flipFrame;
  const displayTime = isRewound ? "23:42" : "23:55";
  const jitterX = isGlitching ? ((frame % 2 === 0 ? 12 : -12)) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06070B" }}>
      <div
        style={{
          position: "absolute",
          top: SAFE_ZONE.top + 80,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          display: "flex",
          justifyContent: "center",
          transform: `translate3d(${jitterX}px, 0, 0)`,
        }}
      >
        <div
          style={{
            width: 680,
            height: 920,
            borderRadius: 56,
            backgroundColor: "#0B0E14",
            border: `6px solid ${isRewound ? COLORS.accentHorror : COLORS.layerBg}`,
            boxShadow: isRewound
              ? "0 0 70px rgba(220, 38, 38, 0.45), 0 24px 60px rgba(0,0,0,0.95)"
              : "0 24px 60px rgba(0,0,0,0.95)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 36,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.subtitle,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: "0.22em",
              color: isRewound ? COLORS.accentHorror : COLORS.textMuted,
              marginBottom: 20,
            }}
          >
            {isRewound ? "WAKTU BERULANG" : "KAMIS MALAM"}
          </div>
          <div
            style={{
              fontFamily: FONTS.title,
              fontSize: 162,
              fontWeight: 700,
              lineHeight: 1,
              color: isRewound ? COLORS.accentHorror : COLORS.textPrimary,
              textShadow: isRewound ? SHADOWS.horrorGlow : SHADOWS.textDark,
            }}
          >
            {displayTime}
          </div>
          <div
            style={{
              marginTop: 32,
              fontFamily: FONTS.subtitle,
              fontSize: 28,
              fontWeight: 700,
              color: COLORS.textMuted,
            }}
          >
            Tidak Ada Layanan • Gerbong 08
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * SHOT 23: Dark Glossy Phone Screen Turning into a Mirror — Revealing Pale Smile Right Beside Shoulder!
 */
export const PhoneMirrorTwistShot: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [10, 58], [0.12, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.creep,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#040508" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Phone Bezel Filling Most of Frame */}
        <rect x="130" y="210" width="820" height="1320" rx="64" fill="#0B0E14" stroke={COLORS.layerBg} strokeWidth="10" />
        <clipPath id="phoneMirrorClip">
          <rect x="165" y="255" width="750" height="1230" rx="44" />
        </clipPath>

        <g clipPath="url(#phoneMirrorClip)">
          <rect x="165" y="255" width="750" height="1230" fill="#090C12" />
          {/* Smooth Narrator Shoulder & Head Foreground Left */}
          <path d="M 105 1485 C 145 1210, 225 1070, 355 1085 C 445 1095, 495 1215, 515 1485 Z" fill="#141923" />
          <path d="M 315 845 C 385 845, 428 910, 420 990 C 414 1055, 372 1105, 315 1108 C 258 1105, 216 1055, 210 990 C 202 910, 245 845, 315 845 Z" fill="#0F141D" />

          {/* HORROR TWIST: Canonical Detailed RedCoatGhostCharacter Leaning Right Beside Ear! */}
          <RedCoatGhostCharacter pose="phone-beside" opacity={reveal} crimsonEyes={true} creepMotion={0.85} />

          {/* Glossy Diagonal Screen Reflection Glint */}
          <polygon points="165,255 460,255 165,860" fill="#E2E8F0" opacity="0.06" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 24: Dark Misty Railway Tracks Receding into Tunnel Darkness (Calm Closing CTA Background).
 */
export const RecedingTracksShot: React.FC = () => {
  const frame = useCurrentFrame();
  const tailGlow = 0.55 + 0.35 * Math.sin(frame * 0.14);

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="vanishingTrainGlow" cx="50%" cy="46%" r="36%">
            <stop offset="0%" stopColor={COLORS.accentHorror} stopOpacity="0.38" />
            <stop offset="100%" stopColor="#07080B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1080" height="1920" fill={COLORS.skyTop} />
        <circle cx="540" cy="880" r="380" fill="url(#vanishingTrainGlow)" opacity={tailGlow} />

        {/* Tunnel Arch */}
        <path d="M0 1920 L0 640 Q540 160 1080 640 L1080 1920 Z" fill="#0D1119" />
        {/* Receding Steel Rails */}
        <line x1="510" y1="880" x2="180" y2="1920" stroke="#334155" strokeWidth="10" />
        <line x1="570" y1="880" x2="900" y2="1920" stroke="#334155" strokeWidth="10" />

        {/* Two Distant Red Tail Lights of Train Disappearing into Fog */}
        <circle cx="505" cy="875" r="8" fill={COLORS.accentHorror} opacity={tailGlow} />
        <circle cx="575" cy="875" r="8" fill={COLORS.accentHorror} opacity={tailGlow} />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 05: Over-the-Shoulder View of the Lone Red-Jacket Woman Facing the Dark Train Window.
 */
export const RedCoatOtsShot: React.FC = () => {
  const frame = useCurrentFrame();
  const streakX = (frame * 34) % 900;

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Train side wall & wide panoramic night window */}
        <rect width="1080" height="1920" fill={COLORS.layerMid} />
        <rect x="60" y="290" width="960" height="720" rx="26" fill="#06080D" stroke={COLORS.layerBg} strokeWidth="12" />
        {/* Fast night city light streaks outside */}
        <g opacity="0.24">
          <rect x={960 - streakX} y="470" width="140" height="8" fill="#CBD5E1" />
          <rect x={720 - streakX} y="620" width="190" height="6" fill={COLORS.warmLamp} />
        </g>

        {/* Canonical Over-the-Shoulder RedCoatGhostCharacter */}
        <RedCoatGhostCharacter pose="back-ots" creepMotion={0.85} />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 07: Angled Side-Window Dark Glass Reflection Showing Uncanny Pale Staring Silhouette.
 */
export const WindowSideReflectionShot: React.FC = () => {
  const frame = useCurrentFrame();
  const appear = interpolate(frame, [10, 62], [0.18, 0.9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.creep,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#090C12" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Diagonal Perspective Train Window Pane */}
        <polygon points="80,260 1000,360 1000,1260 80,1380" fill="#05070B" stroke={COLORS.layerBg} strokeWidth="14" />
        {/* Canonical Ghost Reflection in Dark Side Window */}
        <RedCoatGhostCharacter pose="reflection-distant" opacity={appear} creepMotion={0.8} />
        {/* Diagonal Window Reflection Glint */}
        <polygon points="120,275 340,300 120,890" fill="#E2E8F0" opacity="0.07" />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 14: Whip-Pan Reveal of the Empty Cold Metal Bench Where the Red-Jacket Woman Just Vanished.
 */
export const EmptyBenchVanishedShot: React.FC = () => {
  const frame = useCurrentFrame();
  const strapSwing = Math.sin(frame * 0.22) * 14;

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="emptySeatSpot" cx="50%" cy="55%" r="55%">
            <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#07080B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1080" height="1920" fill={COLORS.layerMid} />
        <rect x="85" y="310" width="910" height="540" rx="22" fill="#06080D" stroke={COLORS.layerBg} strokeWidth="10" />
        <circle cx="540" cy="1080" r="460" fill="url(#emptySeatSpot)" />

        {/* Empty Stainless Bench (completely vacant!) */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <rect x="40" y="1060" width="1000" height="58" rx="10" fill="#2A3342" />
          <rect x="75" y="1118" width="930" height="115" fill="#131822" />
          <rect x="130" y="1233" width="38" height="320" fill={COLORS.layerFg} />
          <rect x="912" y="1233" width="38" height="320" fill={COLORS.layerFg} />
          {/* Faint damp/dark shadow silhouette imprint left on empty seat */}
          <ellipse cx="540" cy="1088" rx="145" ry="16" fill="#050608" opacity="0.65" />
        </g>

        {/* Single Swaying Hand Strap Directly Above the Empty Seat */}
        <g transform={`translate(540, 180) rotate(${strapSwing.toFixed(2)})`} style={{ filter: SHADOWS.paperCut }}>
          <rect x="-8" y="0" width="16" height="240" fill={COLORS.layerFg} />
          <circle cx="0" cy="295" r="64" fill="none" stroke={COLORS.layerFg} strokeWidth="20" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 16: Pitch-Black Ceiling Emergency Light Beacon Pulsing Dim Crimson ("DARURAT").
 */
export const EmergencyBeaconShot: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.28 + 0.72 * Math.abs(Math.sin(frame * 0.14));

  return (
    <AbsoluteFill style={{ backgroundColor: "#040507" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="crimsonBeacon" cx="50%" cy="42%" r="54%">
            <stop offset="0%" stopColor={COLORS.accentHorror} stopOpacity="0.82" />
            <stop offset="40%" stopColor="#7F1D1D" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#040507" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Pulsing Red Emergency Glow in Pitch-Black Carriage */}
        <circle cx="540" cy="790" r="620" fill="url(#crimsonBeacon)" opacity={pulse} />

        {/* Dark Ceiling Steel Archway Silhouettes */}
        <path d="M0 440 Q540 240 1080 440 L1080 510 Q540 310 0 510 Z" fill="#0D1119" />
        <path d="M0 1040 Q540 880 1080 1040 L1080 1100 Q540 940 0 1100 Z" fill="#0B0E14" />

        {/* Emergency Red Box Lamp */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <rect x="290" y="690" width="500" height="190" rx="22" fill="#090B10" stroke="#3B0D0D" strokeWidth="6" />
          <rect x="330" y="725" width="420" height="120" rx="12" fill={COLORS.accentHorror} opacity={pulse} />
          <text
            x="540"
            y="805"
            textAnchor="middle"
            fill="#FEF2F2"
            fontSize="56"
            fontFamily={FONTS.title}
            fontWeight="700"
            letterSpacing="10"
            opacity={pulse}
          >
            DARURAT
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ===========================================================================
// NEAR-CAMERA 2.5D FOREGROUND FRAMING LAYERS (FG Plane — Parallax 1.35x, Z +65px)
// Sweeps faster than Mid & BG layers to create deep, tangible 3D diorama parallax!
// ===========================================================================

/**
 * Foreground Commuter Train Poles & Oversized Swaying Hand Straps (Parallax 1.35x).
 */
export const TrainForegroundStraps: React.FC<{ readonly moving?: boolean }> = ({ moving = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const amp = moving ? 10 : 3;
  const angleL = noise2D("fg-strap-l", t * 1.3, 0.2) * amp;
  const angleR = noise2D("fg-strap-r", 0.9, t * 1.2) * amp;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Near-camera left & right silhouette handrail poles */}
        <rect x="-12" y="-60" width="42" height="2040" fill="#040507" />
        <rect x="1050" y="-60" width="42" height="2040" fill="#040507" />
        {/* Oversized foreground swaying straps hanging into top frame edges */}
        <g transform={`translate(110, -20) rotate(${angleL.toFixed(2)})`} style={{ filter: SHADOWS.paperCut }}>
          <rect x="-9" y="0" width="18" height="220" fill="#050608" />
          <circle cx="0" cy="282" r="64" fill="none" stroke="#050608" strokeWidth="22" />
        </g>
        <g transform={`translate(970, -20) rotate(${angleR.toFixed(2)})`} style={{ filter: SHADOWS.paperCut }}>
          <rect x="-9" y="0" width="18" height="205" fill="#050608" />
          <circle cx="0" cy="267" r="64" fill="none" stroke="#050608" strokeWidth="22" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Foreground Dark Station Steel Framing Beams (Parallax 1.35x).
 */
export const StationForegroundPillars: React.FC = () => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Near-camera dark canopy overhang & side steel columns */}
        <path d="M-60 -40 L1140 -40 L1140 160 L960 220 L960 1960 L1080 1960 L1080 -40 Z" fill="#040507" />
        <rect x="-35" y="-40" width="96" height="2000" fill="#040507" />
        <polygon points="-40,-40 1120,-40 1120,120 -40,185" fill="#050608" />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Foreground Frosted Window Edge Frame + Diagonal Specular Glint (Parallax 1.35x)
 * Placed in front of Ghost Face so glass physically separates camera from the reflection!
 */
export const GlassWindowForegroundFrame: React.FC = () => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Crisp dark window bezel framing outer edges */}
        <path
          fillRule="evenodd"
          d="M-60 -60 H1140 V1980 H-60 Z M72 165 H1008 V1620 H72 Z"
          fill="#050609"
        />
        {/* Faint diagonal condensation reflection streaks floating on foreground glass */}
        <polygon points="72,165 360,165 72,820" fill="#E2E8F0" opacity="0.06" />
        <polygon points="840,165 980,165 440,1620 320,1620" fill="#CBD5E1" opacity="0.04" />
      </svg>
    </AbsoluteFill>
  );
};
