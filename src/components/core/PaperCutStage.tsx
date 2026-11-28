import React from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASINGS, PARALLAX } from "../../design/theme";

export type CameraMode =
  | "slow-zoom-in"
  | "slow-zoom-out"
  | "static"
  | "climax-shake"
  | "dutch-left"
  | "dutch-right"
  | "whip-pan-left"
  | "whip-pan-right"
  | "handheld-run"
  | "macro-drift";

export type CameraShakeConfig = {
  readonly startFrame: number;
  readonly durationFrames: number;
  readonly intensity?: number;
};

export type PaperCutStageProps = {
  readonly sky?: React.ReactNode;
  readonly bg?: React.ReactNode;
  readonly mid?: React.ReactNode;
  readonly fg?: React.ReactNode;
  readonly overlay?: React.ReactNode;
  readonly cameraMode?: CameraMode;
  readonly zoomAmount?: number;
  readonly panX?: number;
  readonly panY?: number;
  readonly swayIntensity?: number;
  readonly cameraShake?: CameraShakeConfig | boolean;
  readonly deadSilenceFrames?: number;
  readonly deadSilenceBlackout?: boolean;
  readonly seed?: string;
};

/**
 * Deep 2.5D Dark Paper Cut Diorama Stage:
 * - True multi-plane CSS 3D depth (perspective: 950px, preserve-3d, Z-planes -240px..+65px)
 * - Pronounced parallax separation (Sky 0.08x -> BG 0.28x -> Mid 0.62x -> FG 1.35x)
 * - Subtle organic 3D camera orbit (rotateX / rotateY) + differential depth zoom
 * - Zero WebGL, zero backdrop-filter blur, cloud-render optimized
 */
export const PaperCutStage: React.FC<PaperCutStageProps> = ({
  sky,
  bg,
  mid,
  fg,
  overlay,
  cameraMode = "slow-zoom-in",
  zoomAmount = 0.14,
  panX = 0,
  panY = 0,
  swayIntensity = 16,
  cameraShake = false,
  deadSilenceFrames = 0,
  deadSilenceBlackout = false,
  seed = "stage",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const inDeadSilence = deadSilenceFrames > 0 && frame < deadSilenceFrames;
  const activeFrame = Math.max(0, frame - deadSilenceFrames);
  const activeDuration = Math.max(1, durationInFrames - deadSilenceFrames);
  const timeSec = activeFrame / fps;

  let zoomProgress = 0;
  let extraPanX = 0;
  let extraPanY = 0;
  let baseTiltDeg = 0;
  let orbitYDeg = 0;

  if (cameraMode === "slow-zoom-in") {
    zoomProgress = interpolate(activeFrame, [0, activeDuration], [0, zoomAmount], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.creep,
    });
    orbitYDeg = interpolate(activeFrame, [0, activeDuration], [-1.3, 1.3], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.creep,
    });
  } else if (cameraMode === "slow-zoom-out") {
    zoomProgress = interpolate(activeFrame, [0, activeDuration], [zoomAmount, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.cinematic,
    });
    orbitYDeg = interpolate(activeFrame, [0, activeDuration], [1.2, -1.2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.cinematic,
    });
  } else if (cameraMode === "climax-shake") {
    zoomProgress = interpolate(
      activeFrame,
      [0, Math.min(18, activeDuration), activeDuration],
      [0.02, zoomAmount * 1.25, zoomAmount * 1.45],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.sudden,
      }
    );
  } else if (cameraMode === "dutch-left") {
    baseTiltDeg = interpolate(activeFrame, [0, activeDuration], [-2.6, -5.4], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.creep,
    });
    zoomProgress = interpolate(activeFrame, [0, activeDuration], [0.04, zoomAmount + 0.06], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    orbitYDeg = -1.6;
  } else if (cameraMode === "dutch-right") {
    baseTiltDeg = interpolate(activeFrame, [0, activeDuration], [2.4, 5.2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.creep,
    });
    zoomProgress = interpolate(activeFrame, [0, activeDuration], [0.04, zoomAmount + 0.06], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    orbitYDeg = 1.6;
  } else if (cameraMode === "whip-pan-left") {
    extraPanX = interpolate(activeFrame, [0, Math.min(20, activeDuration), activeDuration], [130, -24, -56], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.sudden,
    });
    orbitYDeg = interpolate(activeFrame, [0, Math.min(22, activeDuration), activeDuration], [2.6, -0.8, -1.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.sudden,
    });
    zoomProgress = interpolate(activeFrame, [0, activeDuration], [0.06, zoomAmount + 0.04], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (cameraMode === "whip-pan-right") {
    extraPanX = interpolate(activeFrame, [0, Math.min(20, activeDuration), activeDuration], [-130, 24, 56], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.sudden,
    });
    orbitYDeg = interpolate(activeFrame, [0, Math.min(22, activeDuration), activeDuration], [-2.6, 0.8, 1.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.sudden,
    });
    zoomProgress = interpolate(activeFrame, [0, activeDuration], [0.06, zoomAmount + 0.04], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (cameraMode === "handheld-run") {
    zoomProgress = interpolate(activeFrame, [0, activeDuration], [0.02, zoomAmount + 0.16], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    extraPanY = Math.abs(Math.sin(timeSec * 10.5)) * 28 - 14;
    extraPanX = Math.sin(timeSec * 5.25) * 24;
    baseTiltDeg = Math.sin(timeSec * 5.25) * 1.6;
    orbitYDeg = Math.sin(timeSec * 5.25) * 1.4;
  } else if (cameraMode === "macro-drift") {
    zoomProgress = interpolate(activeFrame, [0, activeDuration], [0.04, zoomAmount + 0.1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.cinematic,
    });
    extraPanX = interpolate(activeFrame, [0, activeDuration], [-28, 28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    orbitYDeg = interpolate(activeFrame, [0, activeDuration], [-1.5, 1.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  // Organic handheld camera sway + micro 3D pitch/yaw orbit via @remotion/noise
  const effectiveSway = inDeadSilence ? 0 : swayIntensity;
  const swayX = noise2D(`${seed}-sway-x`, timeSec * 0.44, 0.3) * effectiveSway * 1.25;
  const swayY = noise2D(`${seed}-sway-y`, 0.7, timeSec * 0.38) * (effectiveSway * 0.82);
  const swayRotZ = noise2D(`${seed}-sway-r`, timeSec * 0.28, 1.4) * (inDeadSilence ? 0 : 0.52);
  const swayRotX = noise2D(`${seed}-sway-rx`, timeSec * 0.32, 2.2) * (inDeadSilence ? 0 : 1.15);
  const swayRotY = noise2D(`${seed}-sway-ry`, 2.6, timeSec * 0.34) * (inDeadSilence ? 0 : 1.2);

  const currentPanX = interpolate(activeFrame, [0, activeDuration], [0, panX], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.creep,
  });
  const currentPanY = interpolate(activeFrame, [0, activeDuration], [0, panY], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.creep,
  });

  // High-frequency climax camera shake
  let shakeX = 0;
  let shakeY = 0;
  let shakeRot = 0;

  if (cameraShake) {
    const shakeCfg: CameraShakeConfig =
      typeof cameraShake === "boolean"
        ? {
            startFrame: deadSilenceFrames,
            durationFrames: 24,
            intensity: 26,
          }
        : cameraShake;

    const shakeElapsed = frame - shakeCfg.startFrame;
    if (shakeElapsed >= 0 && shakeElapsed <= shakeCfg.durationFrames) {
      const decay = interpolate(
        shakeElapsed,
        [0, shakeCfg.durationFrames],
        [1, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.sudden,
        }
      );
      const amp = (shakeCfg.intensity ?? 26) * decay;
      shakeX = noise2D(`${seed}-shake-x`, frame * 1.35, 0.2) * amp;
      shakeY = noise2D(`${seed}-shake-y`, 0.9, frame * 1.45) * amp;
      shakeRot = noise2D(`${seed}-shake-r`, frame * 1.15, 2.1) * decay * 1.9;
    }
  }

  const totalX = currentPanX + extraPanX + swayX + shakeX;
  const totalY = currentPanY + extraPanY + swayY + shakeY;
  const tiltBleed = Math.abs(baseTiltDeg) > 0.5 ? 0.1 : 0.03;

  // True 3D camera rig rotation applied to the diorama world container
  const worldRotY = inDeadSilence ? 0 : orbitYDeg + swayRotY;
  const worldRotX = inDeadSilence ? 0 : swayRotX;
  const worldRotZ = baseTiltDeg + swayRotZ + shakeRot;

  const layerTransform = (factor: number, baseBleed: number, zPx: number) => {
    const tx = (totalX * factor).toFixed(2);
    const ty = (totalY * factor).toFixed(2);
    // Closer planes zoom much faster than far planes (genuine 2.5D parallax dolly!)
    const scale = (baseBleed + tiltBleed + zoomProgress * (0.35 + factor * 0.95)).toFixed(4);
    return `translate3d(${tx}px, ${ty}px, ${zPx}px) scale(${scale})`;
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.skyTop,
        overflow: "hidden",
        perspective: 950,
      }}
    >
      {/* 3D Diorama World Container */}
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transformOrigin: "50% 50%",
          transform: `rotateX(${worldRotX.toFixed(3)}deg) rotateY(${worldRotY.toFixed(3)}deg) rotateZ(${worldRotZ.toFixed(3)}deg)`,
        }}
      >
        {/* Layer 1: Sky (Far Horizon — Parallax 0.08x, Z: -240px) */}
        {sky && (
          <AbsoluteFill
            style={{
              transform: layerTransform(PARALLAX.sky, 1.32, -240),
              transformOrigin: "center center",
            }}
          >
            {sky}
          </AbsoluteFill>
        )}

        {/* Layer 2: Background (Mid-Far Diorama — Parallax 0.28x, Z: -130px) */}
        {bg && (
          <AbsoluteFill
            style={{
              transform: layerTransform(PARALLAX.bg, 1.22, -130),
              transformOrigin: "center center",
            }}
          >
            {bg}
          </AbsoluteFill>
        )}

        {/* Layer 3: Midground (Primary Subject — Parallax 0.62x, Z: -20px) */}
        {mid && (
          <AbsoluteFill
            style={{
              transform: layerTransform(PARALLAX.mid, 1.12, -20),
              transformOrigin: "center center",
            }}
          >
            {mid}
          </AbsoluteFill>
        )}

        {/* Layer 4: Foreground (Near-Camera Frame — Parallax 1.35x, Z: +65px) */}
        {fg && (
          <AbsoluteFill
            style={{
              transform: layerTransform(PARALLAX.fg, 1.06, 65),
              transformOrigin: "center center",
            }}
          >
            {fg}
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* Dead Silence Blackout Tension Cut */}
      {inDeadSilence && deadSilenceBlackout && (
        <AbsoluteFill
          style={{
            backgroundColor: "#030406",
            opacity: interpolate(frame, [0, Math.max(1, deadSilenceFrames - 1)], [0.92, 0.98], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        />
      )}

      {/* Layer 5: Overlay (Atmosphere, Fog, UI, Subtitles — locked flat to camera lens) */}
      {overlay && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>{overlay}</AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
