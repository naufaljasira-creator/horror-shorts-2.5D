import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, SHADOWS } from "../../design/theme";

export type ClockRainLayerProps = {
  readonly showRain?: boolean;
  readonly rainOpacity?: number;
  readonly showClock?: boolean;
  readonly clockX?: number;
  readonly clockY?: number;
  readonly clockScale?: number;
};

const RAIN_DROPS: ReadonlyArray<{ x: number; y: number; len: number; speed: number; o: number }> = [
  { x: 95, y: 120, len: 74, speed: 34, o: 0.25 },
  { x: 185, y: 420, len: 92, speed: 40, o: 0.32 },
  { x: 260, y: 860, len: 68, speed: 31, o: 0.22 },
  { x: 350, y: 210, len: 88, speed: 38, o: 0.28 },
  { x: 430, y: 1120, len: 80, speed: 35, o: 0.24 },
  { x: 520, y: 340, len: 96, speed: 42, o: 0.3 },
  { x: 615, y: 740, len: 72, speed: 33, o: 0.22 },
  { x: 705, y: 150, len: 90, speed: 39, o: 0.3 },
  { x: 790, y: 980, len: 76, speed: 36, o: 0.26 },
  { x: 875, y: 520, len: 94, speed: 41, o: 0.32 },
  { x: 965, y: 1320, len: 70, speed: 32, o: 0.24 },
  { x: 140, y: 1480, len: 82, speed: 37, o: 0.22 },
  { x: 480, y: 1620, len: 86, speed: 38, o: 0.25 },
  { x: 830, y: 1540, len: 78, speed: 35, o: 0.24 },
];

/**
 * Diagonal night drizzle streaks + optional Dark Paper Cut bedroom wall clock reading 02:07
 * with ticking second hand driven purely by useCurrentFrame().
 */
export const ClockRainLayer: React.FC<ClockRainLayerProps> = ({
  showRain = true,
  rainOpacity = 0.5,
  showClock = false,
  clockX = 240,
  clockY = 560,
  clockScale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Ticking wall clock second hand (discrete 1-second tick with slight spring settle)
  const wholeSeconds = Math.floor(frame / fps);
  const subSec = (frame % fps) / fps;
  const tickKick = subSec < 0.08 ? (subSec / 0.08) * 1.4 : 0;
  const secondAngle = ((wholeSeconds % 60) * 6 + tickKick) % 360;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Falling Diagonal Night Drizzle */}
        {showRain && (
          <g opacity={rainOpacity}>
            {RAIN_DROPS.map((drop, idx) => {
              const yPos = ((drop.y + frame * drop.speed) % 2100) - 100;
              const xPos = ((drop.x - frame * (drop.speed * 0.16)) % 1200 + 1200) % 1200 - 60;
              return (
                <line
                  key={`rain-${idx}`}
                  x1={xPos}
                  y1={yPos}
                  x2={xPos - drop.len * 0.16}
                  y2={yPos + drop.len}
                  stroke="#CBD5E1"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity={drop.o}
                />
              );
            })}
          </g>
        )}

        {/* Eerie Dark Paper Cut Wall Clock showing 02:07 */}
        {showClock && (
          <g
            transform={`translate(${clockX}, ${clockY}) scale(${clockScale})`}
            style={{ filter: SHADOWS.paperCutDeep }}
          >
            {/* Outer dark wood/plastic bezel */}
            <circle cx="0" cy="0" r="102" fill={COLORS.layerFg} />
            <circle cx="0" cy="0" r="88" fill="#121721" stroke={COLORS.layerBg} strokeWidth="4" />

            {/* 12 Hour Markers */}
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const isMajor = i % 3 === 0;
              const r1 = isMajor ? 66 : 72;
              const r2 = 80;
              return (
                <line
                  key={`tick-${i}`}
                  x1={Math.sin(angle) * r1}
                  y1={-Math.cos(angle) * r1}
                  x2={Math.sin(angle) * r2}
                  y2={-Math.cos(angle) * r2}
                  stroke={COLORS.textMuted}
                  strokeWidth={isMajor ? 4 : 2}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Faint Roman 12 */}
            <text
              x="0"
              y="-46"
              textAnchor="middle"
              fill={COLORS.textMuted}
              fontSize="16"
              fontFamily={FONTS.title}
              fontWeight="700"
              opacity="0.7"
            >
              XII
            </text>

            {/* Hour Hand (~02:07 => 63.5 deg) */}
            <line
              x1="0"
              y1="10"
              x2="0"
              y2="-44"
              stroke={COLORS.textPrimary}
              strokeWidth="6"
              strokeLinecap="round"
              transform="rotate(63.5)"
            />

            {/* Minute Hand (07 min => 42 deg) */}
            <line
              x1="0"
              y1="14"
              x2="0"
              y2="-64"
              stroke={COLORS.textPrimary}
              strokeWidth="4"
              strokeLinecap="round"
              transform="rotate(42)"
            />

            {/* Red Ticking Second Hand */}
            <line
              x1="0"
              y1="18"
              x2="0"
              y2="-72"
              stroke={COLORS.accentHorror}
              strokeWidth="2.5"
              strokeLinecap="round"
              transform={`rotate(${secondAngle.toFixed(2)})`}
            />

            <circle cx="0" cy="0" r="6" fill={COLORS.accentHorror} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
