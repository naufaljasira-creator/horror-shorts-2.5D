import React from "react";
import { AbsoluteFill } from "remotion";
import { AtmosphereOverlay } from "./AtmosphereOverlay";
import { ShadowFaceLayer } from "../layers/ShadowFaceLayer";
import { TrainReflectionLayer } from "../layers/TrainReflectionLayer";
import { WindowCurtainLayer } from "../layers/WindowCurtainLayer";
import { TrainDoorLayer } from "../layers/TrainDoorLayer";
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
          <ShadowFaceLayer
            initialFaceOpacity={1}
            showHandwriting={true}
            writeStartFrame={-100}
            writeDurationFrames={10}
            handwritingColor={COLORS.accentHorror}
            horrorWritingGlow={true}
          />
          <WindowCurtainLayer
            openStartFrame={0}
            openDurationFrames={1}
            initialOpen={0.94}
            targetOpen={0.94}
            glassCondensationOpacity={0.34}
          />
        </>
      ) : (
        <>
          <TrainReflectionLayer
            initialFaceOpacity={1}
            showTicket1998={true}
            showHandwriting={true}
            writeStartFrame={-100}
            writeDurationFrames={10}
          />
          <TrainDoorLayer mode="slide-open" actionStartFrame={-100} actionDurationFrames={1} emergencyRed={true} />
        </>
      )}

      <AtmosphereOverlay
        vignetteStrength={0.88}
        grainOpacity={0.08}
        mistOpacity={0.22}
        crimsonPulse={0.35}
      />

      {/* High-contrast Title Block inside Top Safe-Zone */}
      <div
        style={{
          position: "absolute",
          top: SAFE_ZONE.top - 20,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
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
            padding: "8px 24px",
            borderRadius: 8,
            marginBottom: 20,
            boxShadow: "0 8px 24px rgba(220, 38, 38, 0.55)",
          }}
        >
          {badge}
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: FONTS.title,
            fontSize: 88,
            fontWeight: 700,
            lineHeight: 1.04,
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

      {/* Bottom Curiosity Teaser inside Safe-Zone */}
      <div
        style={{
          position: "absolute",
          bottom: SAFE_ZONE.bottom + 20,
          left: SAFE_ZONE.left,
          right: SAFE_ZONE.right,
          textAlign: "center",
          fontFamily: FONTS.subtitle,
          fontSize: 42,
          fontWeight: 800,
          color: COLORS.textPrimary,
          textShadow: SHADOWS.textDark,
          padding: "16px 24px",
          background:
            "radial-gradient(ellipse 90% 85% at 50% 50%, rgba(5, 6, 9, 0.85) 0%, rgba(5, 6, 9, 0) 100%)",
        }}
      >
        {teaserLine}
      </div>
    </AbsoluteFill>
  );
};
