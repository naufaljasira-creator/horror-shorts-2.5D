import React from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASINGS, PARALLAX, SHADOWS } from "../../design/theme";

export type CameraMode =
  | "slow-zoom-in"
  | "slow-zoom-out"
  | "static"
  | "climax-shake";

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
  swayIntensity = 14,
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

  // Base zoom progression driven strictly by frame + easing
  let zoomProgress = 0;
  if (cameraMode === "slow-zoom-in") {
    zoomProgress = interpolate(activeFrame, [0, activeDuration], [0, zoomAmount], {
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
  } else if (cameraMode === "climax-shake") {
    zoomProgress = interpolate(
      activeFrame,
      [0, Math.min(18, activeDuration), activeDuration],
      [0.02, zoomAmount * 1.15, zoomAmount * 1.35],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.sudden,
      }
    );
  }

  // Organic handheld camera sway via @remotion/noise (frozen during dead silence)
  const timeSec = activeFrame / fps;
  const effectiveSway = inDeadSilence ? 0 : swayIntensity;
  const swayX = noise2D(`${seed}-sway-x`, timeSec * 0.42, 0.3) * effectiveSway;
  const swayY = noise2D(`${seed}-sway-y`, 0.7, timeSec * 0.36) * (effectiveSway * 0.72);
  const swayRot = noise2D(`${seed}-sway-r`, timeSec * 0.28, 1.4) * (inDeadSilence ? 0 : 0.45);

  // Camera pan over scene duration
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
      shakeRot = noise2D(`${seed}-shake-r`, frame * 1.15, 2.1) * decay * 1.8;
    }
  }

  const totalX = currentPanX + swayX + shakeX;
  const totalY = currentPanY + swayY + shakeY;

  const layerTransform = (factor: number, baseBleed: number, zPx: number) => {
    const tx = (totalX * factor).toFixed(2);
    const ty = (totalY * factor).toFixed(2);
    const scale = (baseBleed + zoomProgress * factor).toFixed(4);
    const rot = ((swayRot + shakeRot) * Math.min(1, factor + 0.25)).toFixed(3);
    return `translate3d(${tx}px, ${ty}px, ${zPx}px) scale(${scale}) rotate(${rot}deg)`;
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.skyTop,
        overflow: "hidden",
        perspective: 1200,
      }}
    >
      {/* Layer 1: Sky (Parallax 0.1x) */}
      {sky && (
        <AbsoluteFill
          style={{
            transform: layerTransform(PARALLAX.sky, 1.04, -180),
            transformOrigin: "center center",
            willChange: "transform",
          }}
        >
          {sky}
        </AbsoluteFill>
      )}

      {/* Layer 2: Background (Parallax 0.25x) */}
      {bg && (
        <AbsoluteFill
          style={{
            transform: layerTransform(PARALLAX.bg, 1.07, -100),
            transformOrigin: "center center",
            filter: SHADOWS.paperCut,
            willChange: "transform",
          }}
        >
          {bg}
        </AbsoluteFill>
      )}

      {/* Layer 3: Midground (Parallax 0.5x) */}
      {mid && (
        <AbsoluteFill
          style={{
            transform: layerTransform(PARALLAX.mid, 1.09, -40),
            transformOrigin: "center center",
            filter: SHADOWS.paperCut,
            willChange: "transform",
          }}
        >
          {mid}
        </AbsoluteFill>
      )}

      {/* Layer 4: Foreground (Parallax 1.0x) */}
      {fg && (
        <AbsoluteFill
          style={{
            transform: layerTransform(PARALLAX.fg, 1.12, 20),
            transformOrigin: "center center",
            filter: SHADOWS.paperCutDeep,
            willChange: "transform",
          }}
        >
          {fg}
        </AbsoluteFill>
      )}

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

      {/* Layer 5: Overlay (Atmosphere, Fog, UI, Subtitles) */}
      {overlay && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>{overlay}</AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
