import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASINGS, FONTS, SAFE_ZONE, SHADOWS, TYPOGRAPHY } from "../../design/theme";

export type SubtitleChunk = {
  readonly text: string;
  readonly highlights?: readonly string[];
  /** Optional exact start time in seconds relative to scene audio start */
  readonly startSec?: number;
  /** Optional exact end time in seconds relative to scene audio start */
  readonly endSec?: number;
};

export type KineticSubtitleProps = {
  readonly chunks: readonly SubtitleChunk[];
  readonly startFrame?: number;
  readonly durationInFrames: number;
  readonly position?: "bottom" | "center";
  readonly fontSize?: number;
  /** Enable active word-by-word emphasis glow across each chunk */
  readonly wordPop?: boolean;
};

type TimedChunk = SubtitleChunk & {
  start: number;
  end: number;
};

const normalizeToken = (word: string): string =>
  word.toLowerCase().replace(/[^a-z0-9\u00C0-\u024F]/gi, "");

export const KineticSubtitle: React.FC<KineticSubtitleProps> = ({
  chunks,
  startFrame = 0,
  durationInFrames,
  position = "bottom",
  fontSize = TYPOGRAPHY.subtitleSizeDefault,
  wordPop = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const timedChunks = useMemo<TimedChunk[]>(() => {
    if (chunks.length === 0) return [];

    const hasExactTimings = chunks.every(
      (c) => typeof c.startSec === "number" && typeof c.endSec === "number"
    );

    if (hasExactTimings) {
      return chunks.map((chunk) => ({
        ...chunk,
        start: startFrame + Math.round((chunk.startSec ?? 0) * fps),
        end: startFrame + Math.max(
          Math.round((chunk.startSec ?? 0) * fps) + 8,
          Math.round((chunk.endSec ?? 0) * fps)
        ),
      }));
    }

    const weights = chunks.map((c) => Math.max(6, c.text.replace(/\s+/g, "").length + 4));
    const totalWeight = weights.reduce((acc, w) => acc + w, 0);

    let cursor = startFrame;
    return chunks.map((chunk, index) => {
      const isLast = index === chunks.length - 1;
      const sliceFrames = isLast
        ? startFrame + durationInFrames - cursor
        : Math.max(10, Math.round((weights[index] / totalWeight) * durationInFrames));
      const item: TimedChunk = {
        ...chunk,
        start: cursor,
        end: cursor + sliceFrames,
      };
      cursor += sliceFrames;
      return item;
    });
  }, [chunks, startFrame, durationInFrames, fps]);

  const activeChunk = timedChunks.find((c) => frame >= c.start && frame < c.end);
  if (!activeChunk) {
    return null;
  }

  const localFrame = frame - activeChunk.start;
  const chunkLength = Math.max(1, activeChunk.end - activeChunk.start);
  const enterFrames = Math.min(6, Math.floor(chunkLength * 0.25));
  const exitFrames = Math.min(5, Math.floor(chunkLength * 0.2));

  const opacityIn = interpolate(localFrame, [0, Math.max(1, enterFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.sudden,
  });

  const opacityOut = interpolate(
    localFrame,
    [Math.max(enterFrames, chunkLength - exitFrames), chunkLength],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const translateY = interpolate(localFrame, [0, Math.max(1, enterFrames)], [16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.sudden,
  });

  const scale = interpolate(localFrame, [0, Math.max(1, enterFrames)], [0.94, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.sudden,
  });

  const highlightSet = new Set((activeChunk.highlights ?? []).map(normalizeToken));
  const words = activeChunk.text.trim().split(/\s+/);
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor((localFrame / chunkLength) * words.length)
  );

  const containerStyle: React.CSSProperties =
    position === "center"
      ? {
          position: "absolute",
          top: SAFE_ZONE.top,
          bottom: SAFE_ZONE.bottom,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }
      : {
          position: "absolute",
          bottom: SAFE_ZONE.bottom + 36,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          pointerEvents: "none",
        };

  return (
    <div style={containerStyle}>
      <div
        style={{
          fontFamily: FONTS.subtitle,
          fontSize,
          fontWeight: 800,
          lineHeight: 1.22,
          textAlign: "center",
          letterSpacing: "-0.01em",
          opacity: Math.min(opacityIn, opacityOut),
          transform: `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
          maxWidth: SAFE_ZONE.contentWidth,
          padding: "16px 26px",
          // Soft dark radial readability backing (zero backdrop-filter blur)
          background:
            "radial-gradient(ellipse 90% 85% at 50% 50%, rgba(5, 6, 9, 0.78) 0%, rgba(5, 6, 9, 0) 100%)",
        }}
      >
        {words.map((word, idx) => {
          const isHighlighted = highlightSet.has(normalizeToken(word));
          const isSpokenNow = wordPop && idx === activeWordIdx;
          const isUpcoming = wordPop && idx > activeWordIdx;
          const wordScale = isSpokenNow ? 1.06 : 1.0;

          return (
            <span
              key={`${word}-${idx}`}
              style={{
                display: "inline-block",
                marginRight: idx < words.length - 1 ? "0.28em" : 0,
                color: isHighlighted ? COLORS.accentHorror : COLORS.textPrimary,
                opacity: isUpcoming ? 0.82 : 1,
                transform: `scale(${wordScale})`,
                textShadow: isHighlighted ? SHADOWS.horrorGlow : SHADOWS.textDark,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
