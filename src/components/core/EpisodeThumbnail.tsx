import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { AtmosphereOverlay } from "./AtmosphereOverlay";
import { GlassWindowForegroundFrame } from "../layers/Ep02CinematicShots";
import { CctvMonitorBezelFG } from "../layers/Ep03CinematicShots";
import { PaperCutPineFoliageFG, VellumMistLayer } from "../layers/Ep04DioramaShots";
import { FogOverlay } from "../layers/FogOverlay";
import { RaincoatGhostCharacter } from "../layers/RaincoatGhostCharacter";
import { ShadowFaceLayer } from "../layers/ShadowFaceLayer";
import { TrainReflectionLayer } from "../layers/TrainReflectionLayer";
import { WindowCurtainLayer } from "../layers/WindowCurtainLayer";
import { COLORS, FONTS, SAFE_ZONE, SHADOWS } from "../../design/theme";

export type EpisodeThumbnailProps = {
  readonly episode: "ep01" | "ep02" | "ep03" | "ep04" | "ep05";
  readonly badge: string;
  readonly titleLine1: string;
  readonly titleLine2: string;
  readonly teaserLine: string;
};

/**
 * Reusable 1080x1920 Remotion <Still> thumbnail cover optimized for YouTube Shorts high CTR.
 * Clean symmetrical poster framing with unobstructed focal typography & terrifying character focus.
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
          <ShadowFaceLayer initialFaceOpacity={1} showHandwriting={false} />
          <WindowCurtainLayer
            openStartFrame={0}
            openDurationFrames={1}
            initialOpen={0.94}
            targetOpen={0.94}
            glassCondensationOpacity={0.28}
          />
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
      ) : episode === "ep02" ? (
        <>
          <FogOverlay opacity={0.52} speed={0} tintColor="#3B0D0D" />
          <div style={{ position: "absolute", inset: 0, transform: "translate3d(0, 75px, 0) scale(1.06)" }}>
            <TrainReflectionLayer
              initialFaceOpacity={1}
              showTicket1998={false}
              showHandwriting={false}
              crimsonEyes={true}
            />
          </div>
          <GlassWindowForegroundFrame />
          <div style={{ position: "absolute", inset: 0, transform: "translate3d(0, 140px, 0) scale(0.94)" }}>
            <TrainReflectionLayer
              onlyWriting={true}
              showHandwriting={true}
              writeStartFrame={-100}
              writeDurationFrames={10}
            />
          </div>
        </>
      ) : episode === "ep03" ? (
        <>
          <FogOverlay opacity={0.5} speed={0} tintColor="#162336" />
          <div style={{ position: "absolute", inset: 0, transform: "translate3d(-24px, 115px, 0) scale(1.04)" }}>
            <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
              <RaincoatGhostCharacter
                pose="hood-close"
                crimsonEyes={true}
                creepMotion={0}
                holdingKnife={true}
              />
            </svg>
          </div>
          <CctvMonitorBezelFG />
          {/* Crisp Flat CCTV Offline Stamp (zero neon glow) */}
          <div
            style={{
              position: "absolute",
              top: 1120,
              left: 110,
              right: 110,
              textAlign: "center",
              fontFamily: "Consolas, 'Courier New', monospace",
              fontSize: 48,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: COLORS.accentHorror,
              backgroundColor: "rgba(16, 18, 20, 0.92)",
              border: `3px solid ${COLORS.accentHorror}`,
              padding: "16px 24px",
              borderRadius: 10,
            }}
          >
            ✗ CAM 01: OFFLINE
          </div>
        </>
      ) : episode === "ep04" ? (
        <>
          {/* Episode 04: Tactile Paper-Cut Folklore Diorama Cover */}
          <Img
            src={staticFile("images/ep04/scene04_empty_trail.webp")}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%" }}
          />
          <VellumMistLayer opacity={0.48} speed={0} />
          <PaperCutPineFoliageFG intensity={0} />
        </>
      ) : (
        <>
          {/* Episode 05: Semeru Part 2 SAR Search Diorama Cover */}
          <Img
            src={staticFile("images/ep05/bg_sar_search.webp")}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%" }}
          />
          <VellumMistLayer opacity={0.44} speed={0} />
          <PaperCutPineFoliageFG intensity={0} />
        </>
      )}

      <AtmosphereOverlay
        vignetteStrength={0.86}
        grainOpacity={0.07}
        mistOpacity={0.2}
        crimsonPulse={0.32}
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
            fontSize: 90,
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
