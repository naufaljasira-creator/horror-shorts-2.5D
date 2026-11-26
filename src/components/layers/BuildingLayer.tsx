import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, SHADOWS } from "../../design/theme";

export type BuildingLayerProps = {
  readonly litWindowOpacity?: number;
  readonly knockFrames?: readonly number[];
};

/**
 * Dark Paper Cut silhouette of an Indonesian 4-story boarding house (gedung kos 4 lantai)
 * with distant neighborhood rooftops in BG (#242B38) and main building in Mid (#151A22),
 * featuring a single dimly glowing 4th-floor window and subtle knock shockwaves.
 */
export const BuildingLayer: React.FC<BuildingLayerProps> = ({
  litWindowOpacity = 1,
  knockFrames = [115, 132, 148],
}) => {
  const frame = useCurrentFrame();

  // Subtle organic dim lamp flicker on the 4th-floor window
  const flicker =
    0.88 +
    0.08 * Math.sin(frame * 0.27) +
    0.04 * Math.cos(frame * 0.71);
  const windowGlow = Math.max(0, Math.min(1, litWindowOpacity * flicker));

  // Center coordinates of the 4th floor lit window (top floor, 3rd column)
  const targetWinX = 636;
  const targetWinY = 746;

  return (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="fourthFloorLampGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={COLORS.warmLampSoft} stopOpacity="0.9" />
            <stop offset="55%" stopColor={COLORS.warmLamp} stopOpacity="0.45" />
            <stop offset="100%" stopColor={COLORS.warmLamp} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Distant Neighborhood Silhouettes (BG #242B38) */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <path
            d="M-40 1920 L-40 1120 L80 1080 L195 1130 L195 1040 L310 1040 L310 1160 L820 1160 L820 1015 L940 970 L1050 1020 L1130 1020 L1130 1920 Z"
            fill={COLORS.layerBg}
          />
          {/* Distant electric pole & cables */}
          <rect x="92" y="880" width="9" height="260" fill={COLORS.layerBg} />
          <rect x="66" y="905" width="60" height="6" fill={COLORS.layerBg} />
          <path
            d="M72 908 Q220 975 340 950 M120 908 Q250 960 340 935"
            stroke={COLORS.layerBg}
            strokeWidth="3"
            fill="none"
          />
        </g>

        {/* Main 4-Story Boarding House Silhouette (Mid #151A22) */}
        <g style={{ filter: SHADOWS.paperCutDeep }}>
          {/* Rooftop water tank (toren air khas kos Indonesia) & antenna */}
          <rect x="335" y="545" width="76" height="82" rx="14" fill={COLORS.layerMid} />
          <rect x="348" y="622" width="10" height="36" fill={COLORS.layerMid} />
          <rect x="388" y="622" width="10" height="36" fill={COLORS.layerMid} />
          <rect x="742" y="505" width="5" height="150" fill={COLORS.layerMid} />
          <line x1="716" y1="530" x2="774" y2="530" stroke={COLORS.layerMid} strokeWidth="5" />
          <line x1="726" y1="556" x2="764" y2="556" stroke={COLORS.layerMid} strokeWidth="4" />

          {/* Parapet & Main Building Body (4 floors) */}
          <path
            d="M270 652 L270 634 L810 634 L810 652 L830 652 L830 1920 L250 1920 L250 652 Z"
            fill={COLORS.layerMid}
          />

          {/* Horizontal Concrete Floor Ledges (4 stories, NO balconies!) */}
          <rect x="242" y="838" width="596" height="14" fill="#1D2430" />
          <rect x="242" y="1062" width="596" height="14" fill="#1D2430" />
          <rect x="242" y="1286" width="596" height="14" fill="#1D2430" />
          <rect x="242" y="1510" width="596" height="14" fill="#1D2430" />

          {/* Flat Facade Vertical Pillars */}
          <rect x="250" y="652" width="24" height="1268" fill="#10141B" />
          <rect x="806" y="652" width="24" height="1268" fill="#10141B" />

          {/* 4 Floors x 4 Windows Grid — all dark except 4th floor window #3 */}
          {[0, 1, 2, 3].map((floorIdx) => {
            const winY = 696 + floorIdx * 224;
            return [0, 1, 2, 3].map((colIdx) => {
              const winX = 312 + colIdx * 124;
              const isLitWindow = floorIdx === 0 && colIdx === 2;

              if (isLitWindow) {
                return (
                  <g key={`f${floorIdx}-c${colIdx}`}>
                    {/* Outer warm spill glow */}
                    <circle
                      cx={targetWinX}
                      cy={targetWinY}
                      r="118"
                      fill="url(#fourthFloorLampGlow)"
                      opacity={windowGlow * 0.72}
                    />
                    {/* Window Frame */}
                    <rect
                      x={winX - 5}
                      y={winY - 5}
                      width="92"
                      height="110"
                      fill="#0B0D12"
                    />
                    {/* Warm Dim Lit Glass */}
                    <rect
                      x={winX}
                      y={winY}
                      width="82"
                      height="100"
                      fill={COLORS.warmLamp}
                      opacity={0.35 + windowGlow * 0.52}
                    />
                    {/* Subtle curtain silhouette inside lit window */}
                    <path
                      d={`M${winX} ${winY} L${winX + 24} ${winY} Q${winX + 18} ${winY + 52} ${winX + 10} ${winY + 100} L${winX} ${winY + 100} Z`}
                      fill="#0E1117"
                      opacity="0.72"
                    />
                    <path
                      d={`M${winX + 82} ${winY} L${winX + 58} ${winY} Q${winX + 64} ${winY + 52} ${winX + 72} ${winY + 100} L${winX + 82} ${winY + 100} Z`}
                      fill="#0E1117"
                      opacity="0.72"
                    />
                    {/* Window Cross Mullions */}
                    <rect x={winX + 39} y={winY} width="4" height="100" fill="#0B0D12" />
                    <rect x={winX} y={winY + 48} width="82" height="4" fill="#0B0D12" />
                  </g>
                );
              }

              return (
                <g key={`f${floorIdx}-c${colIdx}`}>
                  <rect
                    x={winX}
                    y={winY}
                    width="82"
                    height="100"
                    fill="#0A0D12"
                    stroke="#1F2735"
                    strokeWidth="3"
                  />
                  <line
                    x1={winX + 41}
                    y1={winY}
                    x2={winX + 41}
                    y2={winY + 100}
                    stroke="#18202C"
                    strokeWidth="3"
                  />
                </g>
              );
            });
          })}

          {/* Ground Floor Iron Gate Entrance */}
          <rect x="466" y="1590" width="148" height="210" fill="#07080B" />
          <rect x="454" y="1578" width="172" height="16" fill="#1D2430" />
        </g>

        {/* Visual Knock Impact Rings on the 4th Floor Window */}
        {knockFrames.map((kFrame, idx) => {
          const elapsed = frame - kFrame;
          if (elapsed < 0 || elapsed > 20) return null;
          const radius = interpolate(elapsed, [0, 20], [18, 125], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const ringOpacity = interpolate(elapsed, [0, 4, 20], [0, 0.85, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <circle
              key={`knock-${idx}`}
              cx={targetWinX}
              cy={targetWinY}
              r={radius}
              fill="none"
              stroke={COLORS.accentHorror}
              strokeWidth="4"
              opacity={ringOpacity}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
