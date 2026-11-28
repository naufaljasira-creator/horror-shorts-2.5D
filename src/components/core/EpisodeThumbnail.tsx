import React from "react";
import { AbsoluteFill } from "remotion";
import { AtmosphereOverlay } from "./AtmosphereOverlay";
import { GlassWindowForegroundFrame } from "../layers/Ep02CinematicShots";
import { FogOverlay } from "../layers/FogOverlay";
import { ShadowFaceLayer } from "../layers/ShadowFaceLayer";
import { TrainReflectionLayer } from "../layers/TrainReflectionLayer";
import { WindowCurtainLayer } from "../layers/WindowCurtainLayer";
import { COLORS, FONTS, SAFE_ZONE, SHADOWS } from "../../design/theme";

export type EpisodeThumbnailProps = {
  readonly episode: "ep01" | "ep02";
  readonly badge: string;
  readonly titleLine1: string;
  readonly titleLine2: string;
  readonly teaserLine: string;
};

/**
 * Reusable 1080x1920 Remotion <Still> thumbnail cover optimized for YouTube Shorts high CTR.
 * Clean symmetrical poster framing with unobstructed crimson handwriting & terrifying character focus.
 */
export const EpisodeThumbnail: React.FC<EpisodeThumbnailProps> = ({
  episode,
  badge,
  titleLine1,
  titleLine2,
  teaserLine,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.skyTop, overflow: "hidden" }}>
      {episode === "ep01" ? (
        <>
          <FogOverlay opacity={0.45} speed={0} tintColor="#242B38" />
          <ShadowFaceLayer
            initialFaceOpacity={1}
            showHandwriting={false}
          />
          <WindowCurtainLayer
            openStartFrame={0}
            openDurationFrames={1}
            initialOpen={0.94}
            targetOpen={0.94}
            glassCondensationOpacity={0.28}
          />
          {/* Crisp unobstructed crimson writing floating cleanly in front of mullions */}
          <ShadowFaceLayer
            initialFaceOpacity={0}
            faceRevealStartFrame={999}
            showHandwriting={true}
            writeStartFrame={-100}
            writeDurationFrames={10}
            handwritingColor={COLORS.accentHorror}
            horrorWritingGlow={true}
          />
        </>
      ) : (
        <>
          <FogOverlay opacity={0.52} speed={0} tintColor="#3B0D0D" />
          {/* Ghost Woman Centered Cleanly Inside Dark Frosted Window */}
          <div style={{ position: "absolute", inset: 0, transform: "translate3d(0, 75px, 0) scale(1.06)" }}>
            <TrainReflectionLayer
              initialFaceOpacity={1}
              showTicket1998={false}
              showHandwriting={false}
              crimsonEyes={true}
            />
          </div>
          {/* Clean Outer Glass Frame (zero side clipping on handwriting!) */}
          <GlassWindowForegroundFrame />
          {/* Unobstructed Glowing Crimson Writing Floating Cleanly Below Her Smile */}
          <div style={{ position: "absolute", inset: 0, transform: "translate3d(0, 140px, 0) scale(0.94)" }}>
            <TrainReflectionLayer
              onlyWriting={true}
              showHandwriting={true}
              writeStartFrame={-100}
              writeDurationFrames={10}
            />
          </div>
        </>
      )}

      <AtmosphereOverlay
        vignetteStrength={0.86}
        grainOpacity={0.07}
        mistOpacity={0.2}
        crimsonPulse={0.34}
      />

      {/* Symmetrical High-Contrast Poster Title Block */}
      <div
        style={{
          position: "absolute",
          top: SAFE_ZONE.top - 50,
          left: 60,
          right: 60,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONTS.subtitle,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.24em",
            color: "#FFFFFF",
            backgroundColor: COLORS.accentHorror,
            padding: "8px 26px",
            borderRadius: 8,
            marginBottom: 20,
            boxShadow: "0 8px 24px rgba(220, 38, 38, 0.6)",
          }}
        >
          {badge}
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: FONTS.title,
            fontSize: 92,
            fontWeight: 700,
            lineHeight: 1.03,
            letterSpacing: "0.05em",
            color: COLORS.textPrimary,
            textShadow: SHADOWS.textDark,
          }}
        >
          {titleLine1}
          <br />
          <span style={{ color: COLORS.accentHorror, textShadow: SHADOWS.horrorGlow }}>
            {titleLine2}
          </span>
        </h1>
      </div>

      {/* Symmetrical Bottom Curiosity Teaser inside Safe-Zone */}
      <div
        style={{
          position: "absolute",
          bottom: SAFE_ZONE.bottom - 10,
          left: 60,
          right: 60,
          textAlign: "center",
          fontFamily: FONTS.subtitle,
          fontSize: 44,
          fontWeight: 800,
          color: COLORS.textPrimary,
          textShadow: SHADOWS.textDark,
          padding: "18px 26px",
          background:
            "radial-gradient(ellipse 92% 88% at 50% 50%, rgba(5, 6, 9, 0.9) 0%, rgba(5, 6, 9, 0) 100%)",
        }}
      >
        {teaserLine}
      </div>
    </AbsoluteFill>
  );
};
