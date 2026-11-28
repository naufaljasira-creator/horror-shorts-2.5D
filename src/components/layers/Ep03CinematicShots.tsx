import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASINGS, FONTS, SHADOWS } from "../../design/theme";
import { CashierGirlCharacter } from "./CashierGirlCharacter";
import { RaincoatGhostCharacter } from "./RaincoatGhostCharacter";

// ===========================================================================
// REUSABLE DARK PAPER CUT MINIMARKET PROPS (Stocked Shelves, Showcase, Rak Rokok)
// ===========================================================================

/** Moody dark-toned product colors that enrich the palette without breaking horror mood */
const PACK_COLORS = [
  "#991B1B", // deep crimson snack
  "#1E3A5F", // midnight navy box
  "#B45309", // muted amber biscuit
  "#14532D", // dark forest green tea
  "#475569", // steel slate pack
  "#7C2D12", // dark rust coffee
  "#312E81", // deep indigo candy
  "#A16207", // warm ochre chips
] as const;

/** Reusable Cigarette Display Rack (Rak Rokok) Behind Cashier Counter */
const CigaretteRackBackWall: React.FC<{
  readonly x?: number;
  readonly y?: number;
  readonly width?: number;
  readonly height?: number;
  readonly opacity?: number;
}> = ({ x = 140, y = 250, width = 800, height = 500, opacity = 1 }) => {
  const rows = 4;
  const cols = 10;
  const headerH = 54;
  const padX = 24;
  const rowH = (height - headerH - 26) / rows;
  const cellW = (width - padX * 2) / cols;

  return (
    <g opacity={opacity} style={{ filter: SHADOWS.paperCut }}>
      {/* Cabinet Outer Frame */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="10"
        fill="#0F141E"
        stroke="#2B3648"
        strokeWidth="5"
      />
      {/* Top Promo / 18+ Warning Header Bar */}
      <rect x={x + 12} y={y + 12} width={width - 24} height={headerH - 12} rx="6" fill="#1E293B" />
      <rect x={x + 12} y={y + 12} width={width - 24} height="8" fill="#B91C1C" opacity="0.88" />
      <rect x={x + 12} y={y + 22} width={width - 24} height="5" fill="#D97706" opacity="0.85" />
      <text
        x={x + width / 2}
        y={y + 44}
        textAnchor="middle"
        fill="#CBD5E1"
        fontSize="18"
        fontFamily="Consolas, monospace"
        fontWeight="700"
        letterSpacing="5"
      >
        RAK ROKOK • 18+ AREA KASIR
      </text>

      {/* Warm Under-Header Accent Light Strip */}
      <rect x={x + 20} y={y + headerH + 6} width={width - 40} height="6" fill="#F59E0B" opacity="0.32" />

      {/* 4 Stocked Rows of Neatly Partitioned Cigarette Packs */}
      {Array.from({ length: rows }).map((_, r) => {
        const shelfY = y + headerH + 18 + r * rowH;
        return (
          <g key={`cig-row-${r}`}>
            {/* Back recessed shadow */}
            <rect
              x={x + padX - 6}
              y={shelfY + 4}
              width={width - padX * 2 + 12}
              height={rowH - 14}
              fill="#070A10"
            />
            {Array.from({ length: cols }).map((__, c) => {
              const px = x + padX + c * cellW + 5;
              const pw = cellW - 10;
              const ph = rowH - 28;
              const py = shelfY + 12;
              const color = PACK_COLORS[(r * 3 + c * 5) % PACK_COLORS.length];
              return (
                <g key={`cig-${r}-${c}`}>
                  <rect x={px} y={py} width={pw} height={ph} rx="3" fill={color} opacity="0.78" />
                  {/* Crisp pale top cap typical of cigarette packs */}
                  <rect x={px} y={py} width={pw} height={ph * 0.28} rx="2" fill="#E2E8F0" opacity="0.34" />
                  <rect x={px + 4} y={py + ph * 0.44} width={pw - 8} height="4" fill="#0B0F17" opacity="0.45" />
                </g>
              );
            })}
            {/* Shelf Lip & White Price Strip */}
            <rect x={x + padX - 8} y={shelfY + rowH - 12} width={width - padX * 2 + 16} height="9" fill="#243044" />
            <rect x={x + padX} y={shelfY + rowH - 9} width={width - padX * 2} height="3" fill="#CBD5E1" opacity="0.42" />
          </g>
        );
      })}
    </g>
  );
};

/** Reusable Perspective Stocked Gondola Shelves (Left & Right Aisle Walls) */
const PerspectiveStockedAisleShelves: React.FC<{
  readonly vanishLeftX?: number;
  readonly vanishRightX?: number;
  readonly topBackY?: number;
  readonly botBackY?: number;
  readonly monochrome?: boolean;
}> = ({
  vanishLeftX = 300,
  vanishRightX = 780,
  topBackY = 440,
  botBackY = 1280,
  monochrome = false,
}) => {
  const tiers = [0.16, 0.36, 0.56, 0.76, 0.94];
  const segments = 6;

  const renderSide = (isLeft: boolean) => {
    const xOuter = isLeft ? 0 : 1080;
    const xInner = isLeft ? vanishLeftX : vanishRightX;
    const yOuterTop = 180;
    const yOuterBot = 1640;

    return (
      <g>
        {/* Main Gondola Wall Backboard */}
        <polygon
          points={`${xOuter},${yOuterTop} ${xInner},${topBackY} ${xInner},${botBackY} ${xOuter},${yOuterBot}`}
          fill={monochrome ? "#10151E" : "#0D131D"}
          stroke="#242F42"
          strokeWidth="4"
        />

        {/* Stocked Shelf Tiers with Perspective-Scaled Product Packs & Price Rails */}
        {tiers.map((tierFrac, tIdx) => {
          const yOut = yOuterTop + (yOuterBot - yOuterTop) * tierFrac;
          const yIn = topBackY + (botBackY - topBackY) * tierFrac;
          const yPrevOut = yOuterTop + (yOuterBot - yOuterTop) * Math.max(0.03, tierFrac - 0.16);
          const yPrevIn = topBackY + (botBackY - topBackY) * Math.max(0.03, tierFrac - 0.16);

          return (
            <g key={`side-${isLeft ? "L" : "R"}-t-${tIdx}`}>
              {/* Product Boxes / Snack Bags Sitting on Shelf */}
              {Array.from({ length: segments }).map((_, sIdx) => {
                const f0 = sIdx / segments + 0.025;
                const f1 = (sIdx + 1) / segments - 0.025;
                const px0 = xOuter + (xInner - xOuter) * f0;
                const px1 = xOuter + (xInner - xOuter) * f1;
                const pyBot0 = yOut + (yIn - yOut) * f0;
                const pyBot1 = yOut + (yIn - yOut) * f1;
                const hScale = 0.62 + ((tIdx * 3 + sIdx) % 3) * 0.12;
                const pyTop0 = pyBot0 - (pyBot0 - (yPrevOut + (yPrevIn - yPrevOut) * f0)) * hScale;
                const pyTop1 = pyBot1 - (pyBot1 - (yPrevOut + (yPrevIn - yPrevOut) * f1)) * hScale;
                const fillColor = monochrome
                  ? sIdx % 2 === 0
                    ? "#253042"
                    : "#1A2230"
                  : PACK_COLORS[(tIdx * 5 + sIdx * 3 + (isLeft ? 0 : 2)) % PACK_COLORS.length];

                return (
                  <polygon
                    key={`p-${sIdx}`}
                    points={`${px0.toFixed(1)},${pyTop0.toFixed(1)} ${px1.toFixed(1)},${pyTop1.toFixed(1)} ${px1.toFixed(1)},${pyBot1.toFixed(1)} ${px0.toFixed(1)},${pyBot0.toFixed(1)}`}
                    fill={fillColor}
                    opacity={monochrome ? 0.72 : 0.76}
                    stroke="#070A10"
                    strokeWidth="2"
                  />
                );
              })}

              {/* Shelf Rail & Price Tag Strip */}
              <line
                x1={xOuter}
                y1={yOut}
                x2={xInner}
                y2={yIn}
                stroke={monochrome ? "#334155" : "#475569"}
                strokeWidth="7"
              />
              <line
                x1={xOuter}
                y1={yOut + 3}
                x2={xInner}
                y2={yIn + 3}
                stroke={monochrome ? "#64748B" : "#EAB308"}
                strokeWidth="2.5"
                opacity="0.45"
              />
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <g>
      {renderSide(true)}
      {renderSide(false)}
    </g>
  );
};

// ===========================================================================
// 2.5D FOREGROUND FRAMING LAYERS (FG Plane — Parallax 1.35x, Z +65px)
// ===========================================================================

export const MinimarketShelfFG: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      {/* Dark near-camera stocked snack shelves framing left/right for deep 2.5D parallax */}
      <path d="M-40 -40 L125 -40 L102 1960 L-40 1960 Z" fill="#05070B" />
      <path d="M1120 -40 L955 -40 L978 1960 L1120 1960 Z" fill="#05070B" />

      {/* Left Foreground Stocked Silhouettes + Subtle Price Strips */}
      {[420, 760, 1100].map((y, idx) => (
        <g key={`fg-L-${y}`}>
          <rect x="-20" y={y - 115} width="65" height="112" rx="8" fill={PACK_COLORS[idx % PACK_COLORS.length]} opacity="0.28" />
          <rect x="50" y={y - 95} width="54" height="92" rx="6" fill={PACK_COLORS[(idx + 2) % PACK_COLORS.length]} opacity="0.24" />
          <rect x="-40" y={y} width="155" height="22" fill="#0D121B" />
          <rect x="-40" y={y + 8} width="152" height="5" fill="#D97706" opacity="0.34" />
        </g>
      ))}
      {/* Right Foreground Stocked Silhouettes + Subtle Price Strips */}
      {[420, 760, 1100].map((y, idx) => (
        <g key={`fg-R-${y}`}>
          <rect x="975" y={y - 108} width="56" height="105" rx="8" fill={PACK_COLORS[(idx + 4) % PACK_COLORS.length]} opacity="0.26" />
          <rect x="1036" y={y - 90} width="62" height="88" rx="6" fill={PACK_COLORS[(idx + 1) % PACK_COLORS.length]} opacity="0.24" />
          <rect x="965" y={y} width="155" height="22" fill="#0D121B" />
          <rect x="968" y={y + 8} width="152" height="5" fill="#D97706" opacity="0.34" />
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);

export const CctvMonitorBezelFG: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      {/* Thick physical CRT/LCD security monitor bezel around outer frame */}
      <path
        fillRule="evenodd"
        d="M-60 -60 H1140 V1980 H-60 Z M62 155 H1018 V1635 H62 Z"
        fill="#050609"
      />
      <rect x="62" y="155" width="956" height="1480" fill="none" stroke="#1E2533" strokeWidth="6" />
      <circle cx="940" cy="1685" r="7" fill={COLORS.accentHorror} />
    </svg>
  </AbsoluteFill>
);

export const StorefrontRainFrameFG: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      {/* Minimarket storefront aluminum window mullions framing foreground */}
      <rect x="-40" y="-40" width="1160" height="150" fill="#040507" />
      <rect x="-40" y="-40" width="76" height="2000" fill="#040507" />
      <rect x="1044" y="-40" width="76" height="2000" fill="#040507" />
      <polygon points="36,110 310,110 36,780" fill="#38BDF8" opacity="0.06" />
    </svg>
  </AbsoluteFill>
);

// ===========================================================================
// SHARED SUBTLE CCTV HUD OVERLAY (Clean monospace, restrained flat tones)
// ===========================================================================
const CctvCameraHud: React.FC<{
  readonly camLabel: string;
  readonly timestamp?: string;
  readonly status?: string;
  readonly alertRed?: boolean;
}> = ({ camLabel, timestamp = "03:11:42", status = "REC", alertRed = false }) => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 15) % 2 === 0;

  return (
    <g>
      <path d="M 105 265 V 225 H 155 M 975 265 V 225 H 925 M 105 1475 V 1515 H 155 M 975 1475 V 1515 H 925" fill="none" stroke="#94A3B8" strokeWidth="3" opacity="0.55" />
      <text x="122" y="275" fill={alertRed ? COLORS.accentHorror : "#E2E8F0"} fontSize="28" fontFamily="Consolas, monospace" fontWeight="700" letterSpacing="2">
        {camLabel}
      </text>
      <circle cx="848" cy="265" r="8" fill={COLORS.accentHorror} opacity={blink ? 1 : 0.2} />
      <text x="866" y="275" fill="#E2E8F0" fontSize="26" fontFamily="Consolas, monospace" fontWeight="700">
        {status}
      </text>
      <text x="122" y="1495" fill="#CBD5E1" fontSize="26" fontFamily="Consolas, monospace" opacity="0.82">
        28-11 • {timestamp}
      </text>
    </g>
  );
};

// ===========================================================================
// 25 UNIQUE SHOTS FOR EPISODE 03 ("REKAMAN CCTV SHIFT MALAM")
// ===========================================================================

/** SHOT 01: Digital Cashier Register Clock reading "03:11" */
export const CashierClock0311Shot: React.FC = () => {
  const frame = useCurrentFrame();
  const colon = Math.floor(frame / 15) % 2 === 0 ? 1 : 0.25;
  return (
    <AbsoluteFill style={{ backgroundColor: "#07090E" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="clockAmbientTeal" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#1E3A5F" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#07090E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="540" cy="780" r="560" fill="url(#clockAmbientTeal)" />
        <rect x="0" y="1280" width="1080" height="640" fill="#101622" />
        {/* Minimarket Desk Trim Stripe */}
        <rect x="0" y="1280" width="1080" height="12" fill="#1E3A5F" />
        <rect x="0" y="1294" width="1080" height="6" fill="#B91C1C" opacity="0.8" />
        <g style={{ filter: SHADOWS.paperCut }}>
          <rect x="165" y="610" width="750" height="330" rx="22" fill="#0B0F17" stroke="#2B3648" strokeWidth="6" />
          <rect x="200" y="648" width="680" height="254" rx="12" fill="#05070B" />
          <text x="540" y="704" textAnchor="middle" fill="#94A3B8" fontSize="24" fontFamily="Consolas, monospace" letterSpacing="5">
            KASIR 01 • SHIFT MALAM
          </text>
          <text x="382" y="846" textAnchor="middle" fill={COLORS.accentHorror} fontSize="144" fontFamily="Consolas, monospace" fontWeight="700">
            03
          </text>
          <text x="540" y="838" textAnchor="middle" fill={COLORS.accentHorror} fontSize="136" fontFamily="Consolas, monospace" fontWeight="700" opacity={colon}>
            :
          </text>
          <text x="698" y="846" textAnchor="middle" fill={COLORS.accentHorror} fontSize="144" fontFamily="Consolas, monospace" fontWeight="700">
            11
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 02: Wide Third-Person Exterior — lonely 24-hour minimarket with visible interior shelves, chillers & ponytail cashier */
export const MinimarketExteriorShot: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="storeWarmCyanSpill" cx="50%" cy="60%" r="54%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
          <stop offset="45%" stopColor="#D97706" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#07090D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="interiorGlassGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2A2018" />
          <stop offset="45%" stopColor="#142334" />
          <stop offset="100%" stopColor="#0E2C3E" />
        </linearGradient>
      </defs>
      {/* Distant dark roadside trees & utility poles */}
      <path d="M-40 1240 L-40 940 Q110 860 220 970 L1120 970 L1120 1240 Z" fill="#0F1522" opacity="0.72" />
      <circle cx="540" cy="1080" r="560" fill="url(#storeWarmCyanSpill)" />

      {/* 24-Hour Minimarket Building Silhouette */}
      <g style={{ filter: SHADOWS.paperCut }}>
        <rect x="125" y="740" width="830" height="580" fill="#111824" stroke="#2B3648" strokeWidth="4" />
        {/* Iconic 3-Color Indonesian Minimarket Fascia (Crimson / Royal Blue / Gold) */}
        <rect x="110" y="720" width="860" height="94" rx="6" fill="#0B0F17" />
        <rect x="110" y="720" width="860" height="18" fill="#B91C1C" opacity="0.92" />
        <rect x="110" y="742" width="860" height="14" fill="#1D4ED8" opacity="0.82" />
        <rect x="110" y="760" width="860" height="10" fill="#D97706" opacity="0.88" />
        <text x="540" y="801" textAnchor="middle" fill={COLORS.textPrimary} fontSize="28" fontFamily={FONTS.subtitle} fontWeight="800" letterSpacing="8">
          MINIMARKET 24 JAM
        </text>

        {/* Illuminated Glass Storefront Showing Counter + Stocked Shelves + Glowing Chillers */}
        <rect x="165" y="846" width="750" height="444" fill="url(#interiorGlassGrad)" />

        {/* Left Bay: Warm Counter Area + Cigarette Rack + Ponytail Cashier Girl Silhouette */}
        <rect x="188" y="905" width="185" height="145" rx="4" fill="#1C1917" stroke="#D97706" strokeWidth="2" opacity="0.75" />
        {[0, 1, 2].map((r) => (
          <rect key={`ext-cig-${r}`} x="198" y={922 + r * 38} width="165" height="22" fill="#991B1B" opacity="0.45" />
        ))}
        {/* Cashier Girl Silhouette with Iconic Ponytail & Navy Vest Behind Desk */}
        <path d="M 272 1110 C 242 1135, 240 1185, 252 1222 C 266 1212, 274 1216, 282 1222 C 282 1175, 282 1140, 290 1115 Z" fill="#07090E" />
        <circle cx="298" cy="1088" r="24" fill="#090C12" />
        <path d="M 254 1210 L 266 1126 Q 298 1112 330 1126 L 342 1210 Z" fill="#1E3A5F" />
        <rect x="256" y="1162" width="84" height="8" fill="#B91C1C" opacity="0.85" />
        {/* Cashier Desk & POS Register */}
        <rect x="182" y="1192" width="218" height="98" fill="#0B111C" stroke="#334155" strokeWidth="2" />
        <rect x="330" y="1152" width="44" height="40" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" opacity="0.8" />

        {/* Center Bay: Stocked Minimarket Gondola Shelves */}
        {[955, 1045, 1135, 1225].map((sy, rIdx) => (
          <g key={`ext-sh-${rIdx}`}>
            <rect x="446" y={sy} width="210" height="8" fill="#1E293B" />
            {[0, 1, 2, 3, 4, 5].map((c) => (
              <rect
                key={`es-${c}`}
                x={452 + c * 33}
                y={sy - 44}
                width="26"
                height="42"
                rx="3"
                fill={PACK_COLORS[(rIdx * 3 + c) % PACK_COLORS.length]}
                opacity="0.72"
              />
            ))}
          </g>
        ))}

        {/* Right Bay: Glowing Cold Cyan-Teal Beverage Chiller Showcases */}
        {[698, 798].map((cx, cIdx) => (
          <g key={`ext-ch-${cIdx}`}>
            <rect x={cx} y="905" width="90" height="365" rx="6" fill="#0F354C" stroke="#38BDF8" strokeWidth="2" opacity="0.82" />
            {[970, 1040, 1110, 1180].map((ry) => (
              <line key={`ec-${ry}`} x1={cx + 6} y1={ry} x2={cx + 84} y2={ry} stroke="#07131E" strokeWidth="4" />
            ))}
          </g>
        ))}

        {/* Glass Storefront Aluminum Mullions */}
        <rect x="415" y="846" width="12" height="444" fill="#0A0D13" />
        <rect x="674" y="846" width="12" height="444" fill="#0A0D13" />
      </g>

      {/* Wet Empty Asphalt Highway Foreground With Reflected Store Glow */}
      <rect x="0" y="1310" width="1080" height="610" fill="#07090E" />
      <rect x="170" y="1325" width="740" height="160" fill="url(#storeWarmCyanSpill)" opacity="0.35" />
      <rect x="140" y="1520" width="210" height="12" fill="#64748B" opacity="0.45" />
      <rect x="460" y="1520" width="210" height="12" fill="#64748B" opacity="0.45" />
      <rect x="780" y="1520" width="210" height="12" fill="#64748B" opacity="0.45" />
    </svg>
  </AbsoluteFill>
);

/** SHOT 03: Looking Out Rain-Streaked Window onto Empty Wet Road & Flickering Warm Streetlamp */
export const EmptyRainRoadPovShot: React.FC = () => {
  const frame = useCurrentFrame();
  const lampPulse = frame % 37 < 3 ? 0.25 : 0.88;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="streetLampCone" cx="50%" cy="20%" r="72%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#B45309" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#07080B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="#090E18" />
        <polygon points="0,1920 340,1040 740,1040 1080,1920" fill="#121824" />
        <line x1="540" y1="1040" x2="540" y2="1920" stroke="#94A3B8" strokeWidth="6" strokeDasharray="36 44" opacity="0.42" />
        <rect x="260" y="420" width="14" height="840" fill="#07090D" />
        <path d="M260 430 L380 430 L395 452 L260 452 Z" fill="#151A22" />
        <ellipse cx="385" cy="790" rx="290" ry="460" fill="url(#streetLampCone)" opacity={lampPulse} />
        <ellipse cx="385" cy="454" rx="22" ry="8" fill="#FEF3C7" opacity={lampPulse} />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 04: Rich Minimarket Interior — Cold Teal-Blue Beverage Chillers + Warm Snack Showcase + Stocked Goods
 */
export const BeverageChillerShot: React.FC = () => {
  const frame = useCurrentFrame();
  const humGlow = 0.82 + 0.08 * Math.sin(frame * 0.65);

  const drinkColors = [
    ["#B91C1C", "#DC2626", "#991B1B", "#B91C1C", "#7F1D1D"], // cola / red soda
    ["#15803D", "#166534", "#14532D", "#15803D", "#166534"], // green tea
    ["#D97706", "#B45309", "#F59E0B", "#D97706", "#B45309"], // orange / tea amber
    ["#1D4ED8", "#0284C7", "#1E40AF", "#0369A1", "#1D4ED8"], // isotonic blue
    ["#E2E8F0", "#CBD5E1", "#94A3B8", "#E2E8F0", "#CBD5E1"], // cold milk cartons
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#070B12" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="chillerTealInterior" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#0C4A6E" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#082F49" stopOpacity="0.24" />
          </linearGradient>
          <linearGradient id="warmShowcaseInterior" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#78350F" stopOpacity="0.22" />
          </linearGradient>
          <radialGradient id="floorChillerReflect" cx="46%" cy="74%" r="48%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#070B12" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Overhead Minimarket Signage Strip Above Showcases */}
        <rect x="88" y="218" width="904" height="72" rx="8" fill="#0E1522" stroke="#243044" strokeWidth="4" />
        <rect x="88" y="218" width="600" height="10" fill="#0284C7" opacity="0.88" />
        <rect x="688" y="218" width="304" height="10" fill="#D97706" opacity="0.88" />
        <text x="388" y="268" textAnchor="middle" fill="#BAE6FD" fontSize="24" fontFamily={FONTS.subtitle} fontWeight="800" letterSpacing="6">
          MINUMAN DINGIN
        </text>
        <text x="840" y="268" textAnchor="middle" fill="#FDE68A" fontSize="24" fontFamily={FONTS.subtitle} fontWeight="800" letterSpacing="4">
          SHOWCASE
        </text>

        {/* 2 Tall Cold Beverage Chillers (Left & Center) */}
        <g style={{ filter: SHADOWS.paperCut }}>
          {[95, 392].map((x, idx) => (
            <g key={`chiller-${idx}`}>
              <rect x={x} y="310" width="275" height="1070" rx="14" fill="#101826" stroke="#2D3D54" strokeWidth="6" />
              <rect x={x + 18} y="352" width="239" height="956" rx="8" fill="url(#chillerTealInterior)" opacity={humGlow} />
              {/* Top Cold LED Bar Inside Chiller */}
              <rect x={x + 28} y="360" width="219" height="10" rx="4" fill="#E0F2FE" opacity={humGlow} />

              {/* 5 Rows of Colorful-Yet-Moody Drink Bottles & Cans */}
              {[495, 655, 815, 975, 1135].map((sy, sIdx) => (
                <g key={`sh-${idx}-${sIdx}`}>
                  {drinkColors[sIdx].map((col, b) => (
                    <g key={`b-${b}`}>
                      {/* Bottle Body */}
                      <rect
                        x={x + 32 + b * 44}
                        y={sy - 72}
                        width="30"
                        height="70"
                        rx="6"
                        fill={col}
                        opacity="0.86"
                        stroke="#070B12"
                        strokeWidth="2"
                      />
                      {/* Bottle Cap & Specular Label */}
                      <rect x={x + 40 + b * 44} y={sy - 82} width="14" height="11" rx="2" fill="#0F172A" />
                      <rect x={x + 35 + b * 44} y={sy - 46} width="24" height="18" fill="#F8FAFC" opacity="0.28" />
                    </g>
                  ))}
                  <rect x={x + 18} y={sy} width="239" height="10" fill="#0A101B" />
                  <rect x={x + 22} y={sy + 3} width="231" height="3" fill="#E2E8F0" opacity="0.4" />
                </g>
              ))}
              {/* Vertical Door Handle */}
              <rect x={x + 242} y="730" width="12" height="225" rx="6" fill="#CBD5E1" opacity="0.75" />
            </g>
          ))}

          {/* Right Unit: Warm Amber Glass Showcase (Roti / Pastry / Ready-to-Eat) + Lower Snack Bins */}
          <g>
            <rect x="692" y="310" width="292" height="1070" rx="14" fill="#141821" stroke="#363B48" strokeWidth="6" />
            {/* Upper Illuminated Warm Glass Showcase */}
            <rect x="712" y="352" width="252" height="515" rx="8" fill="url(#warmShowcaseInterior)" opacity={humGlow} />
            <rect x="722" y="362" width="232" height="10" rx="4" fill="#FEF3C7" opacity="0.82" />
            {[495, 655, 815].map((wy, wIdx) => (
              <g key={`warm-tr-${wIdx}`}>
                {/* Trays of Pastry / Onigiri / Packaged Buns */}
                {[0, 1, 2, 3].map((p) => (
                  <g key={`item-${p}`}>
                    <rect
                      x={728 + p * 56}
                      y={wy - 52}
                      width="44"
                      height="48"
                      rx="10"
                      fill={wIdx === 0 ? "#B45309" : wIdx === 1 ? "#92400E" : "#991B1B"}
                      opacity="0.84"
                      stroke="#1C1917"
                      strokeWidth="2"
                    />
                    <rect x={736 + p * 56} y={wy - 42} width="28" height="12" rx="4" fill="#FDE68A" opacity="0.35" />
                  </g>
                ))}
                <rect x="712" y={wy} width="252" height="9" fill="#1C1917" />
              </g>
            ))}

            {/* Lower Stocked Instant Noodle / Snack Shelves */}
            <rect x="712" y="892" width="252" height="416" rx="6" fill="#0D121B" />
            {[1035, 1185].map((ly, lIdx) => (
              <g key={`low-sn-${lIdx}`}>
                {[0, 1, 2, 3].map((c) => (
                  <rect
                    key={`sn-${c}`}
                    x={726 + c * 57}
                    y={ly - 92}
                    width="48"
                    height="90"
                    rx="5"
                    fill={PACK_COLORS[(lIdx * 4 + c) % PACK_COLORS.length]}
                    opacity="0.8"
                  />
                ))}
                <rect x="712" y={ly} width="252" height="10" fill="#1E293B" />
              </g>
            ))}
          </g>
        </g>

        {/* Glossy Ceramic Store Floor Reflecting Cold Teal & Warm Showcase Light */}
        <rect x="0" y="1380" width="1080" height="540" fill="#0A0F18" />
        <ellipse cx="520" cy="1480" rx="520" ry="180" fill="url(#floorChillerReflect)" />
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 05: First-Person Cashier Desk POV — Quad CCTV Monitor Flickering Static */
export const CctvQuadDeskShot: React.FC = () => {
  const frame = useCurrentFrame();
  const staticBandY = (frame * 67) % 520;
  return (
    <AbsoluteFill style={{ backgroundColor: "#06080D" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {/* Desk surface with POS scanner & receipt clutter */}
        <polygon points="0,1920 110,1255 970,1255 1080,1920" fill="#121824" />
        <rect x="110" y="1255" width="860" height="10" fill="#1E3A5F" opacity="0.8" />
        <g style={{ filter: SHADOWS.paperCut }}>
          <rect x="460" y="1130" width="160" height="145" fill="#0A0D13" />
          <rect x="340" y="1265" width="400" height="32" rx="8" fill="#1A2230" />
          <rect x="115" y="470" width="850" height="680" rx="22" fill="#0B0F17" stroke="#2D3748" strokeWidth="8" />
          <rect x="148" y="505" width="784" height="600" fill="#0C141E" />
          <line x1="540" y1="505" x2="540" y2="1105" stroke="#334155" strokeWidth="4" />
          <line x1="148" y1="805" x2="932" y2="805" stroke="#334155" strokeWidth="4" />
          <text x="172" y="544" fill="#94A3B8" fontSize="22" fontFamily="Consolas, monospace">CAM 01 • KASIR</text>
          <text x="564" y="544" fill="#94A3B8" fontSize="22" fontFamily="Consolas, monospace">CAM 02 • PINTU</text>
          <text x="172" y="844" fill={COLORS.accentHorror} fontSize="22" fontFamily="Consolas, monospace" fontWeight="700">CAM 03 • LORONG 3</text>
          <text x="564" y="844" fill="#94A3B8" fontSize="22" fontFamily="Consolas, monospace">CAM 04 • PARKIR</text>
          <rect x="148" y={520 + staticBandY} width="784" height="34" fill="#38BDF8" opacity="0.18" />
          <rect x="148" y={562 + staticBandY} width="784" height="10" fill="#E2E8F0" opacity="0.34" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 06 & 07: Overhead CCTV CAM-03 Feed Showing Middle-Aged Raincoat Ghost in Stocked Aisle 3 */
export const CctvCam03GhostShot: React.FC<{ readonly closeZoom?: boolean }> = ({ closeZoom = false }) => (
  <AbsoluteFill style={{ backgroundColor: "#0B0F15" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <g transform={closeZoom ? "translate(540, 740) scale(1.52) translate(-540, -740)" : undefined}>
        {/* Perspective Floor & Stocked Monochrome CCTV Shelves */}
        <polygon points="0,1920 280,1260 800,1260 1080,1920" fill="#171E29" />
        <PerspectiveStockedAisleShelves
          vanishLeftX={280}
          vanishRightX={800}
          topBackY={460}
          botBackY={1260}
          monochrome={true}
        />
        {/* Back Beverage Cooler Showcase Wall */}
        <rect x="280" y="460" width="520" height="800" fill="#1D2838" />
        {[580, 720, 860, 1000, 1140].map((ry) => (
          <line key={`c3-r-${ry}`} x1="280" y1={ry} x2="800" y2={ry} stroke="#0E141E" strokeWidth="5" />
        ))}
        <line x1="453" y1="460" x2="453" y2="1260" stroke="#0B0E14" strokeWidth="8" />
        <line x1="626" y1="460" x2="626" y2="1260" stroke="#0B0E14" strokeWidth="8" />

        {/* Canonical Middle-Aged RaincoatGhostCharacter Standing Tall Facing Lens */}
        <RaincoatGhostCharacter pose="cctv-aisle" crimsonEyes={closeZoom} creepMotion={0.9} />
      </g>
      <CctvCameraHud camLabel="CAM 03 • LORONG 3" timestamp={closeZoom ? "03:11:51" : "03:11:44"} />
    </svg>
  </AbsoluteFill>
);

/**
 * SHOT 08: FULL MINIMARKET CASHIER COUNTER SCENE (Revisions #1, #5 & #6!)
 * - Female Cashier ("Aku") with animated ponytail & navy/crimson/gold minimarket vest
 * - Authentic Cigarette Display Rack ("Rak Rokok") behind her on the back wall
 * - Cashier Counter Desk with POS Touch-Screen Cash Register, Barcode Scanner & CCTV Monitor
 */
export const CashierCounterOtsShot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#080C14" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="counterWarmBackGlow" cx="50%" cy="32%" r="54%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.22" />
          <stop offset="55%" stopColor="#1E3A5F" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#080C14" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="monitorColdCast" cx="82%" cy="68%" r="44%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#080C14" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Back Wall & Subtle Dual Warm/Cool Store Lighting */}
      <rect width="1080" height="1920" fill="#0B111C" />
      <circle cx="540" cy="610" r="580" fill="url(#counterWarmBackGlow)" />
      <circle cx="840" cy="1180" r="420" fill="url(#monitorColdCast)" />

      {/* Authentic Back-Wall Cigarette Display Rack (Rak Rokok) Behind Cashier */}
      <CigaretteRackBackWall x={120} y={245} width={840} height={515} />

      {/* Female Minimarket Cashier ("Aku") Standing Behind Cashier Counter */}
      <CashierGirlCharacter pose="counter-front" nervous={true} />

      {/* Foreground Cashier Counter Desk + POS Cash Register + Barcode Scanner + CCTV Monitor */}
      <g style={{ filter: SHADOWS.paperCut }}>
        {/* Countertop Surface */}
        <polygon points="0,1245 1080,1245 1080,1325 0,1325" fill="#1E293B" stroke="#334155" strokeWidth="4" />
        {/* Counter Front Panel With Signature Minimarket Stripes */}
        <rect x="0" y="1325" width="1080" height="595" fill="#0F172A" />
        <rect x="0" y="1352" width="1080" height="22" fill="#B91C1C" opacity="0.88" />
        <rect x="0" y="1382" width="1080" height="12" fill="#D97706" opacity="0.84" />

        {/* LEFT: POS Touch-Screen Cash Register (Mesin Kasir) + Receipt Roll + Cash Drawer */}
        <g transform="translate(88, 1005)">
          {/* Heavy Cash Drawer Base */}
          <rect x="0" y="218" width="295" height="62" rx="6" fill="#0B0F17" stroke="#334155" strokeWidth="4" />
          <rect x="112" y="242" width="72" height="12" rx="4" fill="#64748B" />
          {/* Register Neck & Angled POS Touch Screen */}
          <rect x="115" y="162" width="58" height="60" fill="#141C2B" />
          <rect x="18" y="34" width="252" height="148" rx="10" fill="#0A0E16" stroke="#475569" strokeWidth="5" />
          <rect x="34" y="50" width="220" height="114" rx="4" fill="#0E293B" />
          {/* POS Screen UI Grid */}
          <rect x="46" y="62" width="112" height="22" rx="3" fill="#38BDF8" opacity="0.45" />
          <rect x="46" y="92" width="84" height="12" rx="2" fill="#94A3B8" opacity="0.45" />
          <rect x="46" y="112" width="96" height="12" rx="2" fill="#94A3B8" opacity="0.35" />
          <rect x="172" y="62" width="68" height="86" rx="4" fill="#1E3A5F" opacity="0.85" />
          {/* Thermal Receipt Printer + White Paper Roll */}
          <rect x="278" y="148" width="74" height="72" rx="6" fill="#141B29" stroke="#334155" strokeWidth="3" />
          <path d="M 294 148 L 294 108 L 336 108 L 336 148 Z" fill="#E2E8F0" opacity="0.85" />
        </g>

        {/* CENTER: Red-Laser Barcode Scanner + Impulse Candy Rack */}
        <g transform="translate(465, 1188)">
          <rect x="0" y="34" width="128" height="36" rx="6" fill="#0C111B" stroke="#334155" strokeWidth="3" />
          <rect x="18" y="42" width="92" height="14" rx="3" fill="#B91C1C" opacity="0.65" />
        </g>

        {/* RIGHT: Angled Security CCTV Monitor Glowing Cold Cyan on Desk */}
        <g transform="translate(738, 1020)">
          <rect x="108" y="198" width="68" height="58" fill="#0B0F17" />
          <rect x="52" y="246" width="180" height="18" rx="6" fill="#1E293B" />
          <polygon points="10,20 278,0 278,205 10,218" fill="#0B0F17" stroke="#475569" strokeWidth="5" />
          <polygon points="26,36 262,20 262,190 26,202" fill="#112434" />
          <line x1="144" y1="28" x2="144" y2="196" stroke="#38BDF8" strokeWidth="2" opacity="0.45" />
          <line x1="26" y1="118" x2="262" y2="106" stroke="#38BDF8" strokeWidth="2" opacity="0.45" />
          <circle cx="242" cy="40" r="5" fill={COLORS.accentHorror} />
        </g>
      </g>
    </svg>
  </AbsoluteFill>
);

/** SHOT 09: Upward Macro of Automatic Door Chime Sensor (Completely Dormant / Silent) */
export const DoorSensorMacroShot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#080B12" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <rect x="0" y="520" width="1080" height="320" fill="#121926" />
      <rect x="0" y="520" width="1080" height="10" fill="#1E3A5F" />
      <g style={{ filter: SHADOWS.paperCut }}>
        <rect x="210" y="610" width="660" height="190" rx="22" fill="#0C1018" stroke="#2D3748" strokeWidth="6" />
        <rect x="305" y="665" width="470" height="78" rx="14" fill="#050609" stroke="#1E2533" strokeWidth="4" />
        <circle cx="540" cy="704" r="14" fill="#334155" />
        <text x="540" y="880" textAnchor="middle" fill={COLORS.textMuted} fontSize="28" fontFamily="Consolas, monospace" letterSpacing="6">
          SENSOR PINTU • TIDAK AKTIF
        </text>
      </g>
      <rect x="110" y="960" width="860" height="960" fill="#0B111C" stroke="#242B38" strokeWidth="8" />
      <line x1="540" y1="960" x2="540" y2="1920" stroke="#040507" strokeWidth="14" />
    </svg>
  </AbsoluteFill>
);

/** SHOT 10: Whip-Pan to Sealed Minimarket Glass Entrance Doors (Closed Tight in Rain) */
export const LockedGlassEntranceShot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#060910" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="outsideAmberHalo" cx="50%" cy="48%" r="54%">
          <stop offset="0%" stopColor="#D97706" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#060910" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="95" y="270" width="890" height="1360" fill="#0B121D" stroke="#2B3648" strokeWidth="12" />
      <circle cx="540" cy="880" r="460" fill="url(#outsideAmberHalo)" />
      {/* Iconic Minimarket Red/Blue/Yellow Glass Safety Strip */}
      <rect x="95" y="1095" width="890" height="14" fill="#B91C1C" opacity="0.72" />
      <rect x="95" y="1113" width="890" height="10" fill="#1D4ED8" opacity="0.65" />
      <rect x="95" y="1127" width="890" height="8" fill="#D97706" opacity="0.68" />
      <line x1="540" y1="270" x2="540" y2="1630" stroke="#040507" strokeWidth="18" />
      <rect x="468" y="850" width="22" height="240" rx="10" fill="#CBD5E1" />
      <rect x="590" y="850" width="22" height="240" rx="10" fill="#CBD5E1" />
      <g style={{ filter: SHADOWS.paperCut }}>
        <rect x="200" y="540" width="240" height="130" rx="12" fill="#10151F" stroke={COLORS.accentHorror} strokeWidth="4" />
        <text x="320" y="618" textAnchor="middle" fill={COLORS.textPrimary} fontSize="34" fontFamily={FONTS.subtitle} fontWeight="800">
          24 JAM
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);

/**
 * SHOT 11: THIRD-PERSON POV FROM BEHIND — Female Cashier ("Aku") Walking Down Stocked Aisle Toward Lorong 3!
 * (Revisions #1, #2, #4 & #6)
 */
export const WalkToAisle3Shot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#080C14" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="aisleEndTealGlow" cx="50%" cy="46%" r="44%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#0C4A6E" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#080C14" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Perspective Ceramic Floor Tiles with Cold End-of-Aisle Spill */}
      <polygon points="0,1920 300,1280 780,1280 1080,1920" fill="#141C2A" />
      <line x1="540" y1="1280" x2="540" y2="1920" stroke="#243044" strokeWidth="3" />
      <line x1="420" y1="1280" x2="220" y2="1920" stroke="#1E293B" strokeWidth="3" />
      <line x1="660" y1="1280" x2="860" y2="1920" stroke="#1E293B" strokeWidth="3" />

      {/* Back Cold Beverage Chiller Showcase at End of Aisle 3 */}
      <rect x="300" y="440" width="480" height="840" fill="#0F2C40" stroke="#26384F" strokeWidth="5" />
      <circle cx="540" cy="840" r="390" fill="url(#aisleEndTealGlow)" />
      {[560, 700, 840, 980, 1120].map((cy) => (
        <line key={`wk-c-${cy}`} x1="305" y1={cy} x2="775" y2={cy} stroke="#081521" strokeWidth="5" />
      ))}
      <line x1="460" y1="440" x2="460" y2="1280" stroke="#080E17" strokeWidth="8" />
      <line x1="620" y1="440" x2="620" y2="1280" stroke="#080E17" strokeWidth="8" />

      {/* Stocked Minimarket Gondola Shelves on Left & Right */}
      <PerspectiveStockedAisleShelves
        vanishLeftX={300}
        vanishRightX={780}
        topBackY={440}
        botBackY={1280}
        monochrome={false}
      />

      {/* Hanging Aisle Marker Sign "LORONG 3" */}
      <g style={{ filter: SHADOWS.paperCut }}>
        <line x1="415" y1="0" x2="415" y2="325" stroke="#334155" strokeWidth="5" />
        <line x1="665" y1="0" x2="665" y2="325" stroke="#334155" strokeWidth="5" />
        <rect x="365" y="325" width="350" height="92" rx="10" fill="#0D1422" stroke={COLORS.accentHorror} strokeWidth="4" />
        <rect x="365" y="325" width="350" height="12" rx="4" fill="#1D4ED8" opacity="0.85" />
        <text x="540" y="388" textAnchor="middle" fill={COLORS.textPrimary} fontSize="36" fontFamily={FONTS.title} fontWeight="700" letterSpacing="5">
          LORONG 3
        </text>
      </g>

      {/* Third-Person POV From Behind: Female Cashier Girl Walking Slowly Toward Aisle 3 */}
      <CashierGirlCharacter pose="walk-back" walking={true} nervous={true} />
    </svg>
  </AbsoluteFill>
);

/** SHOT 12: Upward Ceiling Neon Flickering Coldly Above Drink Coolers */
export const AisleNeonFlickerShot: React.FC = () => {
  const frame = useCurrentFrame();
  const dip = frame % 19 < 4 || (frame > 42 && frame < 50) ? 0.12 : 0.92;
  return (
    <AbsoluteFill style={{ backgroundColor: "#070B12" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="coldNeonHalo" cx="50%" cy="46%" r="55%">
            <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#070B12" stopOpacity="0" />
          </radialGradient>
        </defs>
        {[280, 560, 840, 1120, 1400].map((y) => (
          <line key={`cg-${y}`} x1="0" y1={y} x2="1080" y2={y} stroke="#1B2230" strokeWidth="3" />
        ))}
        <circle cx="540" cy="860" r="540" fill="url(#coldNeonHalo)" opacity={dip} />
        <rect x="420" y="140" width="240" height="1620" rx="14" fill="#0C1018" stroke="#2D3748" strokeWidth="5" />
        <rect x="458" y="185" width="46" height="1530" rx="8" fill="#E0F2FE" opacity={dip} />
        <rect x="576" y="185" width="46" height="1530" rx="8" fill="#E0F2FE" opacity={dip * 0.88} />
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 13: Wide Empty Aisle 3 Reveal — Stocked Shelves & Glowing Beverage Showcases, Eerily Vacant */
export const EmptyAisle3RevealShot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#080D16" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="emptyChillerGlow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#0C4A6E" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      {/* Glowing Stocked Chiller Doors on Back Wall — Completely Empty Floor! */}
      <rect x="220" y="340" width="640" height="960" fill="url(#emptyChillerGlow)" stroke="#2D3D54" strokeWidth="6" />
      {[470, 620, 770, 920, 1070, 1210].map((ry, rIdx) => (
        <g key={`emp-row-${ry}`}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((b) => (
            <rect
              key={`eb-${b}`}
              x={240 + b * 68}
              y={ry - 54}
              width="42"
              height="52"
              rx="5"
              fill={PACK_COLORS[(rIdx * 2 + b) % PACK_COLORS.length]}
              opacity="0.72"
            />
          ))}
          <rect x="220" y={ry} width="640" height="8" fill="#0B111C" />
        </g>
      ))}
      <line x1="433" y1="340" x2="433" y2="1300" stroke="#090C12" strokeWidth="10" />
      <line x1="646" y1="340" x2="646" y2="1300" stroke="#090C12" strokeWidth="10" />

      {/* Stocked Side Shelves Framing the Vacant Corridor */}
      <PerspectiveStockedAisleShelves
        vanishLeftX={220}
        vanishRightX={860}
        topBackY={340}
        botBackY={1300}
        monochrome={false}
      />

      {/* Wide Empty Tile Floor */}
      <polygon points="0,1920 220,1300 860,1300 1080,1920" fill="#131C2B" />
      <line x1="540" y1="1300" x2="540" y2="1920" stroke="#243044" strokeWidth="3" />
      <line x1="360" y1="1300" x2="180" y2="1920" stroke="#243044" strokeWidth="3" />
      <line x1="720" y1="1300" x2="900" y2="1920" stroke="#243044" strokeWidth="3" />
    </svg>
  </AbsoluteFill>
);

/** SHOT 14: Ultra-Low Ceramic Floor POV — Black Water Drops Rippling on Cool Store Tiles */
export const BlackWaterDripsShot: React.FC = () => {
  const frame = useCurrentFrame();
  const dripPhase = (frame % 42) / 42;
  const rippleR = interpolate(dripPhase, [0, 1], [12, 115]);
  const rippleOp = interpolate(dripPhase, [0, 0.2, 1], [0, 0.85, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B111C" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <polygon points="0,1920 260,560 820,560 1080,1920" fill="#192434" />
        {[720, 920, 1180, 1500].map((y) => (
          <line key={`tf-${y}`} x1="0" y1={y} x2="1080" y2={y} stroke="#0E141E" strokeWidth="4" />
        ))}
        <line x1="540" y1="560" x2="540" y2="1920" stroke="#0E141E" strokeWidth="4" />
        <ellipse cx="485" cy="960" rx="88" ry="34" fill="#030406" opacity="0.92" />
        <ellipse cx="620" cy="1160" rx="115" ry="44" fill="#030406" opacity="0.95" />
        <ellipse cx="450" cy="1380" rx="68" ry="26" fill="#030406" opacity="0.88" />
        <ellipse cx="620" cy={720 + dripPhase * 420} rx="5" ry="18" fill="#020305" opacity={dripPhase < 0.85 ? 0.9 : 0} />
        <ellipse cx="620" cy="1160" rx={rippleR} ry={rippleR * 0.36} fill="none" stroke="#38BDF8" strokeWidth="3" opacity={rippleOp * 0.75} />
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 15: Handheld Fast Retreat Back to Cashier Counter (Cigarette Rack + POS Register + CCTV Monitor Ahead!) */
export const FastRetreatCounterShot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#080C14" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <polygon points="0,1920 240,1240 840,1240 1080,1920" fill="#121A28" />
      {/* Back-Wall Cigarette Rack Visible Above Cashier Counter Ahead */}
      <CigaretteRackBackWall x={235} y={390} width={610} height={365} opacity={0.85} />
      {/* Cashier Counter Ahead With POS Cash Register & CCTV Monitor */}
      <g style={{ filter: SHADOWS.paperCut }}>
        <rect x="210" y="950" width="660" height="310" fill="#131C2B" stroke="#2D3D54" strokeWidth="5" />
        <rect x="192" y="934" width="696" height="28" fill="#243044" />
        <rect x="210" y="1010" width="660" height="18" fill="#B91C1C" opacity="0.85" />
        <rect x="210" y="1034" width="660" height="10" fill="#D97706" opacity="0.82" />
        {/* Glowing CCTV Monitor & POS Cash Register */}
        <rect x="275" y="750" width="225" height="184" rx="12" fill="#0B0F16" stroke="#475569" strokeWidth="5" />
        <rect x="292" y="768" width="191" height="142" fill="#122638" />
        <rect x="575" y="790" width="210" height="144" rx="8" fill="#0E141F" stroke="#334155" strokeWidth="4" />
        <rect x="595" y="808" width="170" height="92" rx="4" fill="#1E3A5F" opacity="0.72" />
      </g>
    </svg>
  </AbsoluteFill>
);

/** SHOT 16: Top-Down Desk POV — Shift Logbook with Yellowed Torn Newspaper Peeking Out */
export const ShiftLogbookDeskShot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0B0E14" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <rect width="1080" height="1920" fill="#131824" />
      <g transform="translate(590, 960) rotate(9)" style={{ filter: SHADOWS.paperCut }}>
        <path d="M-240 -260 L250 -250 L235 280 L-220 295 L-260 120 Z" fill="#E8DFCD" stroke="#9CA3AF" strokeWidth="3" />
        <rect x="-195" y="-210" width="380" height="24" fill="#1F2937" opacity="0.82" />
        <rect x="-195" y="-165" width="280" height="16" fill="#4B5563" opacity="0.65" />
        <rect x="-195" y="-120" width="350" height="12" fill="#6B7280" opacity="0.55" />
        <rect x="-195" y="-92" width="310" height="12" fill="#6B7280" opacity="0.55" />
      </g>
      <g transform="translate(380, 860) rotate(-7)" style={{ filter: SHADOWS.paperCut }}>
        <rect x="-250" y="-330" width="500" height="660" rx="12" fill="#162338" stroke="#334155" strokeWidth="6" />
        <rect x="-250" y="-330" width="44" height="660" rx="4" fill="#0B0F17" />
        <rect x="-206" y="-330" width="456" height="18" fill="#B91C1C" opacity="0.8" />
        <rect x="-160" y="-220" width="330" height="120" rx="6" fill="#0E131C" stroke="#475569" strokeWidth="2" />
        <text x="5" y="-168" textAnchor="middle" fill={COLORS.textPrimary} fontSize="28" fontFamily={FONTS.title} fontWeight="700" letterSpacing="4">
          LAPORAN SHIFT
        </text>
        <text x="5" y="-126" textAnchor="middle" fill={COLORS.textMuted} fontSize="20" fontFamily="Consolas, monospace">
          MINIMARKET • 24 JAM
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);

/**
 * SHOT 17: Editorial Vintage Newspaper Clipping (`article-highlights` skill compliant):
 * - Warm ivory newsprint (#F3EDE0), neutral border, neutral shadow, ZERO neon/glow!
 * - Restrained semi-transparent physical highlighter stroke wiped left-to-right BEHIND text!
 */
export const NewspaperArticleShot: React.FC = () => {
  const frame = useCurrentFrame();
  const wipe1 = interpolate(frame, [45, 95], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });
  const wipe2 = interpolate(frame, [155, 215], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0E1117",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: `0 64px`,
      }}
    >
      <div
        style={{
          width: 880,
          backgroundColor: "#F3EDE0",
          border: "2px solid #C8BFA8",
          boxShadow: "0 24px 48px rgba(0, 0, 0, 0.72)",
          padding: "56px 58px 64px",
          transform: "rotate(-1.2deg)",
          color: "#181A1F",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderBottom: "3px solid #181A1F",
            paddingBottom: 14,
            marginBottom: 28,
            fontFamily: FONTS.subtitle,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.18em",
            color: "#4B5058",
            textTransform: "uppercase",
          }}
        >
          <span>ARSIP KRIMINAL KOTA</span>
          <span>5 TAHUN LALU</span>
        </div>

        <h2
          style={{
            margin: "0 0 28px 0",
            fontFamily: FONTS.title,
            fontSize: 58,
            fontWeight: 700,
            lineHeight: 1.15,
            color: "#111317",
          }}
        >
          Tragedi Kasir Shift Malam di Minimarket Pinggir Jalan
        </h2>

        <div
          style={{
            fontFamily: FONTS.subtitle,
            fontSize: 36,
            fontWeight: 700,
            lineHeight: 1.52,
            color: "#23272F",
          }}
        >
          <p style={{ margin: "0 0 22px 0" }}>
            Seorang penjaga{" "}
            <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: "12%",
                  height: "78%",
                  width: `${wipe1.toFixed(1)}%`,
                  backgroundColor: "rgba(217, 159, 43, 0.44)",
                  borderRadius: "4px 8px 3px 6px",
                  zIndex: 0,
                }}
              />
              <span style={{ position: "relative", zIndex: 1 }}>shift malam 5 tahun lalu</span>
            </span>{" "}
            ditemukan menghilang tanpa jejak pukul 03:11 dini hari.
          </p>
          <p style={{ margin: 0 }}>
            Saksi terakhir melihat sosok tinggi mengenakan{" "}
            <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: "12%",
                  height: "78%",
                  width: `${wipe2.toFixed(1)}%`,
                  backgroundColor: "rgba(185, 28, 28, 0.28)",
                  borderRadius: "5px 4px 8px 3px",
                  zIndex: 0,
                }}
              />
              <span style={{ position: "relative", zIndex: 1 }}>jas hujan hitam</span>
            </span>{" "}
            berdiri di lorong minuman.
          </p>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** SHOT 18: Macro Zoom on Newspaper Date Stamp with Hand-Drawn Red Ink Circle (ZERO Glow) */
export const NewspaperDateMacroShot: React.FC = () => {
  const frame = useCurrentFrame();
  const circleProgress = interpolate(frame, [38, 84], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.sudden,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EFE8D8",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <line x1="120" y1="680" x2="960" y2="680" stroke="#181A1F" strokeWidth="6" />
        <line x1="120" y1="1060" x2="960" y2="1060" stroke="#181A1F" strokeWidth="3" />
        <text x="540" y="760" textAnchor="middle" fill="#4B5058" fontSize="34" fontFamily={FONTS.subtitle} fontWeight="800" letterSpacing="8">
          TANGGAL KEJADIAN
        </text>
        <text x="540" y="925" textAnchor="middle" fill="#111317" fontSize="118" fontFamily={FONTS.title} fontWeight="700" letterSpacing="8">
          28 NOV
        </text>
        <text x="540" y="1010" textAnchor="middle" fill="#4B5058" fontSize="36" fontFamily="Consolas, monospace" fontWeight="700">
          PUKUL 03:11 WIB • ARSIP POLRES
        </text>
        <ellipse
          cx="540"
          cy="885"
          rx="320"
          ry="118"
          fill="none"
          stroke="#B91C1C"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray="1450"
          strokeDashoffset={(1 - circleProgress) * 1450}
          transform="rotate(-3 540 885)"
        />
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 19: CCTV CAM-03 Empty Feed ("NO MOTION" — Stocked Aisle Vacant, Only Black Puddle Left) */
export const CctvCam03EmptyShot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0A0E14" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <polygon points="0,1920 280,1260 800,1260 1080,1920" fill="#171E29" />
      <PerspectiveStockedAisleShelves
        vanishLeftX={280}
        vanishRightX={800}
        topBackY={460}
        botBackY={1260}
        monochrome={true}
      />
      <rect x="280" y="460" width="520" height="800" fill="#1D2634" />
      <ellipse cx="540" cy="1438" rx="110" ry="20" fill="#030406" opacity="0.82" />
      <text x="540" y="920" textAnchor="middle" fill="#94A3B8" fontSize="34" fontFamily="Consolas, monospace" letterSpacing="6" opacity="0.72">
        [ NO MOTION DETECTED ]
      </text>
      <CctvCameraHud camLabel="CAM 03 • LORONG 3" timestamp="03:13:04" />
    </svg>
  </AbsoluteFill>
);

/**
 * SHOT 20: CCTV CAM-01 Cashier Feed — Middle-Aged Raincoat Ghost Raising Knife Right Behind Ponytail Cashier!
 * (Revisions #1, #3 & #5)
 */
export const CctvCam01BehindChairShot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0A0E14" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      {/* Overhead View of Cashier Area With Dim Cigarette Rack Behind */}
      <rect x="100" y="290" width="880" height="1220" fill="#111722" />
      <CigaretteRackBackWall x={180} y={320} width={720} height={310} opacity={0.42} />

      {/* Tall Creepy Middle-Aged Raincoat Ghost Raising Gleaming Knife Directly Behind Cashier! */}
      <RaincoatGhostCharacter pose="cctv-behind-chair" crimsonEyes={true} creepMotion={0.85} />

      {/* Ponytail Cashier Girl ("Aku") Seated/Frozen at Cashier Counter Foreground */}
      <CashierGirlCharacter pose="counter-ots" />

      {/* Foreground Cashier Desk Edge & POS Register Silhouette */}
      <rect x="100" y="1430" width="880" height="115" fill="#0B0F17" stroke="#243044" strokeWidth="4" />
      <rect x="165" y="1385" width="155" height="60" rx="6" fill="#162032" stroke="#334155" strokeWidth="3" />
      <CctvCameraHud camLabel="CAM 01 • MEJA KASIR" timestamp="03:13:09" alertRed={true} />
    </svg>
  </AbsoluteFill>
);

/**
 * SHOT 21: Tight Back-of-Neck Dread Shot — Frozen Ponytail Cashier Girl on Left While Hooded Man Raises Gleaming Knife Behind Her!
 * (Revisions #1 & #3)
 */
export const BackOfNeckDreadShot: React.FC = () => {
  const frame = useCurrentFrame();
  const glint = 0.52 + 0.44 * Math.abs(Math.sin(frame * 0.18));
  const raiseY = Math.sin(frame * 0.14) * 5;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080E" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="dreadCrimsonRim" cx="76%" cy="38%" r="48%">
            <stop offset="0%" stopColor="#991B1B" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#06080E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="800" cy="700" r="520" fill="url(#dreadCrimsonRim)" />

        {/* Looming Wet Black Raincoat Hood & Gaunt Hand Raising Gleaming Knife Behind Right Edge */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <path
            d="M 660 360 C 830 340, 995 450, 1080 690 L 1080 1760 L 590 1760 C 630 1290, 595 790, 660 360 Z"
            fill="#080B11"
            stroke="#242E3F"
            strokeWidth="5"
          />
          {/* Menacing Raised Chef Knife Glinting Right Behind Cashier's Head */}
          <g transform={`translate(760, ${(520 + raiseY).toFixed(1)}) rotate(-16)`}>
            {/* Long Sharp Steel Blade Pointing Down-Left Toward Her Neck */}
            <path
              d="M -30 -20 L -290 -185 C -260 -105, -165 -18, -42 36 Z"
              fill="#94A3B8"
              stroke="#F8FAFC"
              strokeWidth="4"
            />
            <path d="M -36 -14 L -275 -172 L -215 -98 L -42 12 Z" fill="#FFFFFF" opacity={glint} />
            <path d="M -290 -185 L -240 -122 L -218 -138 Z" fill={COLORS.accentHorror} opacity="0.78" />
            {/* Handle & Pale Gaunt Clenched Fingers */}
            <path d="M -38 -24 L 46 38 L 22 72 L -60 8 Z" fill="#0B0E14" stroke="#475569" strokeWidth="3.5" />
            <path
              d="M -52 28 C -56 -4, -22 -28, 12 -10 C 44 8, 58 42, 46 74 C 28 98, -14 96, -42 70 Z"
              fill="#9EA8B8"
              stroke="#1E2533"
              strokeWidth="3.5"
            />
          </g>
        </g>

        {/* Frozen Female Cashier Side-Back Silhouette on Left (Navy/Red/Gold Vest + Flowing Ponytail!) */}
        <g style={{ filter: SHADOWS.paperCut }}>
          {/* Navy Minimarket Vest Shoulders */}
          <path
            d="M -40 1920 L -40 1180 C 120 1105, 310 1145, 435 1290 L 495 1920 Z"
            fill="#162C4D"
            stroke="#0A1220"
            strokeWidth="5"
          />
          <path d="M -40 1370 L 448 1398 L 456 1434 L -40 1408 Z" fill="#B91C1C" opacity="0.88" />
          <path d="M -40 1420 L 458 1448 L 462 1468 L -40 1442 Z" fill="#D97706" opacity="0.84" />
          {/* White Collared Shirt Neckline */}
          <path d="M 110 1145 Q 245 1215 362 1188 L 340 1132 Q 240 1152 135 1110 Z" fill="#CBD5E1" opacity="0.88" />
          {/* Neck & Head */}
          <rect x="188" y="1025" width="96" height="120" rx="34" fill="#BAC5D4" opacity="0.72" />
          <path
            d="M 240 680 C 348 680, 418 785, 408 925 C 398 1042, 332 1126, 240 1130 C 145 1126, 80 1042, 70 925 C 60 785, 132 680, 240 680 Z"
            fill="#0A0D14"
          />
          {/* Crimson Scrunchie & Flowing Ponytail Tied Behind Head */}
          <ellipse cx="145" cy="942" rx="28" ry="18" fill="#991B1B" transform="rotate(-24 145 942)" />
          <path
            d="M 132 952 C 52 1035, 34 1188, 66 1355 C 102 1328, 128 1340, 156 1360 C 185 1205, 192 1068, 166 962 Z"
            fill="#06080D"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * SHOT 22: Authentic CCTV System Terminal Alert (`terminal-inserts` skill compliant — ZERO neon/glow!)
 */
export const CctvTerminalAlertShot: React.FC<{ readonly startOffset?: number }> = ({ startOffset = 15 }) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - startOffset);

  const cmd = "cctv-daemon --watch cam01";
  const typedLen = Math.min(cmd.length, Math.floor(local * 1.1));
  const showCursor = Math.floor(local / 10) % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0A0C0F",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 56px",
      }}
    >
      <div
        style={{
          width: 920,
          backgroundColor: "#101214",
          border: "1px solid #2A2F38",
          borderRadius: 12,
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.85)",
          overflow: "hidden",
          fontFamily: "Consolas, 'Courier New', monospace",
          transform: "perspective(1100px) rotateX(6deg) rotateY(-2deg)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 24px",
            backgroundColor: "#15181B",
            borderBottom: "1px solid #242932",
          }}
        >
          <div style={{ display: "flex", gap: 10 }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: "#4B525E" }} />
            <span style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: "#4B525E" }} />
            <span style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: "#4B525E" }} />
          </div>
          <span style={{ fontSize: 22, color: "#8B949E" }}>dvr-minimarket — tty1</span>
          <span style={{ fontSize: 22, color: "#8B949E" }}>03:13</span>
        </div>

        <div style={{ padding: "38px 36px 46px", fontSize: 30, lineHeight: 1.65, color: "#E5E7EB" }}>
          <div>
            <span style={{ color: "#8B949E" }}>~ $ </span>
            <span>{cmd.slice(0, typedLen)}</span>
            {typedLen < cmd.length && (
              <span style={{ opacity: showCursor ? 1 : 0 }}>▊</span>
            )}
          </div>

          {local >= 24 && (
            <div style={{ marginTop: 20, color: "#9CA3AF" }}>┌ checking ceiling feed cam01...</div>
          )}
          {local >= 34 && (
            <div style={{ color: "#9CA3AF" }}>◇ hardware probe: /dev/video0 ... timeout</div>
          )}
          {local >= 44 && (
            <div style={{ color: "#9CA3AF" }}>◇ last ceiling frame: 5 YEARS AGO</div>
          )}
          {local >= 54 && (
            <div
              style={{
                marginTop: 28,
                padding: "20px 24px",
                backgroundColor: "#1D1012",
                borderLeft: `6px solid ${COLORS.accentHorror}`,
                color: COLORS.accentHorror,
                fontSize: 44,
                fontWeight: 700,
                letterSpacing: "0.06em",
              }}
            >
              ✗ KAMERA SATU OFFLINE
            </div>
          )}
          {local >= 70 && (
            <div style={{ marginTop: 18, color: "#D1D5DB", fontSize: 26 }}>
              ! peringatan: sumber rekaman berasal dari jarak &lt; 0.5m di belakang kasir{" "}
              <span style={{ opacity: showCursor ? 1 : 0 }}>▊</span>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** SHOT 23: Upward POV of Dead Cracked Ceiling CCTV Dome Camera (Unlit LED) */
export const DeadCeilingCameraShot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#070A10" }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <line x1="0" y1="540" x2="1080" y2="540" stroke="#182030" strokeWidth="4" />
      <line x1="0" y1="1080" x2="1080" y2="1080" stroke="#182030" strokeWidth="4" />
      <line x1="540" y1="0" x2="540" y2="1920" stroke="#182030" strokeWidth="4" />

      <g style={{ filter: SHADOWS.paperCut }}>
        <path d="M 540 500 Q 650 560 720 680" fill="none" stroke="#030406" strokeWidth="10" strokeLinecap="round" />
        <circle cx="540" cy="820" r="235" fill="#18202D" stroke="#2D3748" strokeWidth="8" />
        <circle cx="540" cy="820" r="168" fill="#06080C" stroke="#11161F" strokeWidth="6" />
        <path d="M 445 730 L 540 820 L 620 760 M 540 820 L 490 935 M 540 820 L 650 885" stroke="#64748B" strokeWidth="3.5" opacity="0.72" />
        <circle cx="540" cy="618" r="10" fill="#1F2937" />
      </g>
    </svg>
  </AbsoluteFill>
);

/**
 * SHOT 24: Glossy Black Monitor Screen Reflection — Middle-Aged Raincoat Ghost Raising Knife & Smiling Right Behind Ponytail Cashier!
 * (Revisions #1 & #3)
 */
export const MonitorReflectionClimaxShot: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [12, 62], [0.18, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.creep,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#040507" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="climaxBloodReflect" cx="65%" cy="44%" r="50%">
            <stop offset="0%" stopColor="#991B1B" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#080B10" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Dark Off-Screen Monitor Surface */}
        <rect x="65" y="160" width="950" height="1470" fill="#080B11" />
        <circle cx="670" cy="790" r="460" fill="url(#climaxBloodReflect)" opacity={reveal} />

        {/* Canonical Middle-Aged RaincoatGhostCharacter Grinning Wide & Raising Gleaming Knife Behind Her Head! */}
        <RaincoatGhostCharacter pose="monitor-reflection" opacity={reveal} crimsonEyes={true} creepMotion={0.95} />

        {/* Female Cashier Girl ("Aku") Reflected Frozen in Dark Monitor Glass Foreground Left */}
        <CashierGirlCharacter pose="monitor-foreground" />

        {/* Glossy Monitor Glass Reflection Glint */}
        <polygon points="65,160 440,160 65,920" fill="#E2E8F0" opacity="0.06" />
      </svg>
    </AbsoluteFill>
  );
};

/** SHOT 25: Closing Dark Minimarket Aisle Fading into Night Mist (Calm CTA Background) */
export const ClosingMinimarketMistShot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.skyTop }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="exitMistGlow" cx="50%" cy="44%" r="48%">
          <stop offset="0%" stopColor="#0E3A53" stopOpacity="0.46" />
          <stop offset="65%" stopColor="#1E293B" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#08090C" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="540" cy="840" r="540" fill="url(#exitMistGlow)" />
      <polygon points="0,1920 340,1180 740,1180 1080,1920" fill="#0D121C" />
      <PerspectiveStockedAisleShelves
        vanishLeftX={340}
        vanishRightX={740}
        topBackY={560}
        botBackY={1180}
        monochrome={true}
      />
    </svg>
  </AbsoluteFill>
);
