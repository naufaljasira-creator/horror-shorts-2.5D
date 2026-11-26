import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASINGS, SHADOWS } from "../../design/theme";

export type WindowCurtainLayerProps = {
  /** Frame when curtains begin parting */
  readonly openStartFrame?: number;
  /** Duration of parting animation in frames */
  readonly openDurationFrames?: number;
  /** Static open amount override (0 = closed, 1 = wide open) */
  readonly initialOpen?: number;
  /** Target open amount (0..1) */
  readonly targetOpen?: number;
  /** Optional bedroom warm lamp that flickers then turns off at this frame */
  readonly lampOffFrame?: number;
  /** Optional frost/condensation mist inside the glass */
  readonly glassCondensationOpacity?: number;
};

/**
 * Dark Paper Cut bedroom window frame + two-layered curtains that part organically.
 * Designed so layers behind it (NightSky, ShadowFace, Fog) are clearly visible through the window glass.
 */
export const WindowCurtainLayer: React.FC<WindowCurtainLayerProps> = ({
  openStartFrame = 75,
  openDurationFrames = 55,
  initialOpen = 0.08,
  targetOpen = 0.88,
  lampOffFrame,
  glassCondensationOpacity = 0.24,
}) => {
  const frame = useCurrentFrame();

  const openProgress = interpolate(
    frame,
    [openStartFrame, openStartFrame + Math.max(1, openDurationFrames)],
    [initialOpen, targetOpen],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.creep,
    }
  );

  // Curtain horizontal slide & horizontal fold compression
  const leftSlideX = interpolate(openProgress, [0, 1], [0, -345]);
  const rightSlideX = interpolate(openProgress, [0, 1], [0, 345]);
  const foldScaleX = interpolate(openProgress, [0, 1], [1, 0.56]);

  // Bedroom warm interior light flicker -> click off
  let interiorLampOpacity = 0;
  if (typeof lampOffFrame === "number") {
    if (frame < lampOffFrame - 18) {
      interiorLampOpacity = 0.34;
    } else if (frame < lampOffFrame) {
      // Unstable horror bulb flicker right before switch-off
      const f = frame - (lampOffFrame - 18);
      const pattern = [0.34, 0.08, 0.38, 0.32, 0.04, 0.28, 0.05, 0.35, 0.02];
      interiorLampOpacity = pattern[Math.floor(f / 2) % pattern.length];
    } else {
      interiorLampOpacity = 0;
    }
  }

  return (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="glassFog" cx="50%" cy="46%" r="55%">
            <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.32" />
            <stop offset="62%" stopColor="#64748B" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.04" />
          </radialGradient>

          <radialGradient id="bedroomLampWarmth" cx="50%" cy="22%" r="70%">
            <stop offset="0%" stopColor={COLORS.warmLampSoft} stopOpacity="0.55" />
            <stop offset="55%" stopColor={COLORS.warmLamp} stopOpacity="0.22" />
            <stop offset="100%" stopColor="#07080B" stopOpacity="0" />
          </radialGradient>

          {/* Clip glass area so condensation stays neatly inside window */}
          <clipPath id="windowGlassClip">
            <rect x="135" y="290" width="810" height="1080" />
          </clipPath>
        </defs>

        {/* Glass Condensation & Faint Diagonal Specular Glint */}
        <g clipPath="url(#windowGlassClip)" opacity={glassCondensationOpacity}>
          <rect x="135" y="290" width="810" height="1080" fill="url(#glassFog)" />
          <polygon
            points="170,290 360,290 135,760 135,540"
            fill="#E2E8F0"
            opacity="0.1"
          />
          <polygon
            points="690,290 790,290 340,1370 250,1370"
            fill="#E2E8F0"
            opacity="0.06"
          />
        </g>

        {/* Window Wooden Mullions (Cross Bars) */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <rect x="528" y="280" width="24" height="1100" fill="#10141C" />
          <rect x="125" y="810" width="830" height="24" fill="#10141C" />
        </g>

        {/* Outer Bedroom Wall + Recessed Paper-Cut Window Frame */}
        <g style={{ filter: SHADOWS.paperCutDeep }}>
          {/* Solid wall with window cutout (evenodd) */}
          <path
            fillRule="evenodd"
            d="M-60 -60 H1140 V1980 H-60 Z M135 290 H945 V1370 H135 Z"
            fill={COLORS.layerMid}
          />
          {/* Inner dark wood casing */}
          <path
            fillRule="evenodd"
            d="M105 260 H975 V1405 H105 Z M142 296 H938 V1364 H142 Z"
            fill={COLORS.layerFg}
          />
          {/* Window Sill Ledge */}
          <rect x="82" y="1364" width="916" height="46" rx="4" fill="#0D1017" />
          <rect x="94" y="1410" width="892" height="18" fill="#06070A" />
        </g>

        {/* Curtain Rail / Rod */}
        <g style={{ filter: SHADOWS.paperCut }}>
          <rect x="52" y="228" width="976" height="20" rx="10" fill="#0B0E14" />
          <circle cx="54" cy="238" r="18" fill="#151A22" />
          <circle cx="1026" cy="238" r="18" fill="#151A22" />
        </g>

        {/* Left Two-Layer Paper-Cut Curtain */}
        <g
          transform={`translate(${leftSlideX.toFixed(2)}, 0)`}
          style={{ filter: SHADOWS.paperCutDeep }}
        >
          {/* Back Fold Layer */}
          <g transform={`translate(75, 0) scale(${foldScaleX.toFixed(4)}, 1) translate(-75, 0)`}>
            <path
              d="M70 242 L548 242 Q525 680 542 1120 Q555 1380 520 1620 L70 1620 Z"
              fill="#1E2533"
            />
            {/* Front Deep Fold Layer */}
            <path
              d="M70 242 L440 242 Q405 700 432 1130 Q445 1400 412 1620 L70 1620 Z"
              fill="#11161F"
            />
            {/* Crisp Vertical Paper-Cut Pleat Shadows */}
            <path
              d="M185 242 Q165 860 190 1620 L235 1620 Q212 860 228 242 Z"
              fill={COLORS.layerFg}
              opacity="0.65"
            />
            <path
              d="M320 242 Q295 880 326 1620 L368 1620 Q342 880 356 242 Z"
              fill={COLORS.layerFg}
              opacity="0.55"
            />
          </g>
        </g>

        {/* Right Two-Layer Paper-Cut Curtain */}
        <g
          transform={`translate(${rightSlideX.toFixed(2)}, 0)`}
          style={{ filter: SHADOWS.paperCutDeep }}
        >
          <g transform={`translate(1005, 0) scale(${foldScaleX.toFixed(4)}, 1) translate(-1005, 0)`}>
            <path
              d="M532 242 L1010 242 L1010 1620 L560 1620 Q525 1380 538 1120 Q555 680 532 242 Z"
              fill="#1E2533"
            />
            <path
              d="M640 242 L1010 242 L1010 1620 L668 1620 Q635 1400 648 1130 Q675 700 640 242 Z"
              fill="#11161F"
            />
            <path
              d="M895 242 Q915 860 890 1620 L845 1620 Q868 860 852 242 Z"
              fill={COLORS.layerFg}
              opacity="0.65"
            />
            <path
              d="M760 242 Q785 880 754 1620 L712 1620 Q738 880 724 242 Z"
              fill={COLORS.layerFg}
              opacity="0.55"
            />
          </g>
        </g>

        {/* Interior Bedroom Warm Lamp Light Overlay (flickers then shuts off) */}
        {interiorLampOpacity > 0 && (
          <rect
            x="0"
            y="0"
            width="1080"
            height="1920"
            fill="url(#bedroomLampWarmth)"
            opacity={interiorLampOpacity}
          />
        )}
      </svg>
    </AbsoluteFill>
  );
};
