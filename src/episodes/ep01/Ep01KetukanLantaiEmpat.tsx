import React from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AtmosphereOverlay } from "../../components/core/AtmosphereOverlay";
import { KineticSubtitle, type SubtitleChunk } from "../../components/core/KineticSubtitle";
import { PaperCutStage } from "../../components/core/PaperCutStage";
import { BuildingLayer } from "../../components/layers/BuildingLayer";
import { ClockRainLayer } from "../../components/layers/ClockRainLayer";
import { FogOverlay } from "../../components/layers/FogOverlay";
import { HallwayDoorLayer } from "../../components/layers/HallwayDoorLayer";
import { NightSkyLayer } from "../../components/layers/NightSkyLayer";
import { PhoneChatLayer } from "../../components/layers/PhoneChatLayer";
import { ShadowFaceLayer } from "../../components/layers/ShadowFaceLayer";
import { TreeBranchFG } from "../../components/layers/TreeBranchFG";
import { WindowCurtainLayer } from "../../components/layers/WindowCurtainLayer";
import { COLORS, EASINGS, FONTS, SAFE_ZONE, SHADOWS, TYPOGRAPHY } from "../../design/theme";
import story from "./story.json";
import timings from "./timings.json";

type SceneTiming = (typeof timings.scenes)[number];
type SceneStory = (typeof story.scenes)[number];

const getSceneData = (id: string): { story: SceneStory; timing: SceneTiming } => {
  const s = story.scenes.find((item) => item.id === id);
  const t = timings.scenes.find((item) => item.id === id);
  if (!s || !t) {
    throw new Error(`Missing scene data for "${id}"`);
  }
  return { story: s, timing: t };
};

/**
 * Convert an exact timestamp in seconds (relative to scene audio start) to local frame.
 */
const atSec = (timing: SceneTiming, seconds: number, fps: number): number =>
  timing.deadSilenceFrames + Math.round(seconds * fps);

const EpisodeTitleBadge: React.FC<{
  readonly title: string;
  readonly subtitle?: string;
  readonly fadeOutFrame?: number;
}> = ({ title, subtitle, fadeOutFrame = 105 }) => {
  const frame = useCurrentFrame();

  const opacityIn = interpolate(frame, [6, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });

  const opacityOut =
    fadeOutFrame > 0
      ? interpolate(frame, [fadeOutFrame - 20, fadeOutFrame], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const translateY = interpolate(frame, [6, 28], [22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });

  const opacity = Math.min(opacityIn, opacityOut);
  if (opacity <= 0.001) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.top + 16,
        left: SAFE_ZONE.left,
        right: SAFE_ZONE.right,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        opacity,
        transform: `translate3d(0, ${translateY.toFixed(2)}px, 0)`,
        pointerEvents: "none",
      }}
    >
      {subtitle && (
        <div
          style={{
            fontFamily: FONTS.subtitle,
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: "0.26em",
            textTransform: "uppercase",
            color: COLORS.accentHorror,
            textShadow: SHADOWS.horrorGlow,
            marginBottom: 14,
          }}
        >
          {subtitle}
        </div>
      )}
      <h1
        style={{
          margin: 0,
          fontFamily: FONTS.title,
          fontSize: TYPOGRAPHY.titleSizeDefault,
          fontWeight: 700,
          lineHeight: 1.08,
          letterSpacing: "0.06em",
          color: COLORS.textPrimary,
          textShadow: SHADOWS.textDark,
        }}
      >
        {title}
      </h1>
    </div>
  );
};

const KosRuleCardOverlay: React.FC<{
  readonly startFrame: number;
  readonly endFrame: number;
}> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();

  const opacityIn = interpolate(frame, [startFrame, startFrame + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });
  const opacityOut = interpolate(frame, [endFrame - 18, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(opacityIn, opacityOut);
  if (opacity <= 0.01) return null;

  const riseY = interpolate(frame, [startFrame, startFrame + 20], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.top + 36,
        left: SAFE_ZONE.left + 20,
        right: SAFE_ZONE.right + 20,
        opacity,
        transform: `translate3d(0, ${riseY.toFixed(2)}px, 0)`,
        backgroundColor: "rgba(11, 14, 20, 0.92)",
        border: `2px solid ${COLORS.accentHorror}`,
        borderRadius: 16,
        padding: "28px 32px",
        boxShadow: "0 18px 36px rgba(0,0,0,0.9)",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONTS.title,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "0.18em",
          color: COLORS.accentHorror,
          marginBottom: 14,
          textAlign: "center",
        }}
      >
        ATURAN KOS LANTAI 4
      </div>
      <div
        style={{
          fontFamily: FONTS.subtitle,
          fontSize: 30,
          fontWeight: 700,
          lineHeight: 1.4,
          color: COLORS.textPrimary,
          textAlign: "center",
        }}
      >
        1. Jangan buka tirai lewat jam 02:00.
        <br />
        2. Pastikan lampu tetap menyala.
      </div>
    </div>
  );
};

const SceneAudioTracks: React.FC<{
  readonly sceneStory: SceneStory;
  readonly sceneTiming: SceneTiming;
  readonly fadeOutFrames?: number;
}> = ({ sceneStory, sceneTiming, fadeOutFrames = 15 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const tailFade =
    fadeOutFrames > 0
      ? interpolate(
          frame,
          [Math.max(0, durationInFrames - fadeOutFrames), durationInFrames],
          [1, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }
        )
      : 1;

  return (
    <>
      <Audio
        src={staticFile(sceneTiming.audioFile)}
        from={sceneTiming.deadSilenceFrames}
        volume={1}
      />
      {sceneStory.sfx.map((sfx, idx) => {
        const delayFrames = atSec(sceneTiming, sfx.delaySec, fps);
        return (
          <Audio
            key={`${sceneStory.id}-sfx-${idx}`}
            src={staticFile(`audio/sfx/${sfx.file}`)}
            from={delayFrames}
            loop={sfx.loop}
            volume={sfx.volume * tailFade}
          />
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------------------
// SCENE 1 (HOOK): 02:07 AM drizzle, 4-story boarding house, 3 soft knocks
// ---------------------------------------------------------------------------
const Scene01Hook: React.FC = () => {
  const { fps } = useVideoConfig();
  const { story: s, timing: t } = getSceneData("scene-01-hook");
  const firstKnock = atSec(t, 14.8, fps);

  return (
    <AbsoluteFill>
      <PaperCutStage
        seed="ep01-s01"
        cameraMode="slow-zoom-in"
        zoomAmount={0.16}
        panY={-24}
        swayIntensity={11}
        sky={<NightSkyLayer moonX={775} moonY={380} moonScale={1} cloudSpeed={0.85} />}
        bg={<FogOverlay opacity={0.32} speed={0.75} />}
        mid={
          <BuildingLayer
            litWindowOpacity={1}
            knockFrames={[firstKnock, firstKnock + 17, firstKnock + 33]}
          />
        }
        fg={
          <>
            <TreeBranchFG windStrength={1.0} />
            <ClockRainLayer
              showRain={true}
              rainOpacity={0.55}
              showClock={true}
              clockX={210}
              clockY={520}
              clockScale={0.95}
            />
          </>
        }
        overlay={
          <>
            <AtmosphereOverlay vignetteStrength={0.82} grainOpacity={0.07} mistOpacity={0.25} />
            <EpisodeTitleBadge
              title={story.title}
              subtitle={story.category}
              fadeOutFrame={atSec(t, 6.8, fps)}
            />
            <KineticSubtitle
              chunks={s.subtitles as readonly SubtitleChunk[]}
              startFrame={t.deadSilenceFrames}
              durationInFrames={t.audioDurationFrames}
            />
          </>
        }
      />
      <SceneAudioTracks sceneStory={s} sceneTiming={t} fadeOutFrames={15} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 2 (RULES): Flashback — eerie boarding house hallway & Ibu Kos warning
// ---------------------------------------------------------------------------
const Scene02Rules: React.FC = () => {
  const { fps } = useVideoConfig();
  const { story: s, timing: t } = getSceneData("scene-02-rules");

  return (
    <AbsoluteFill>
      <PaperCutStage
        seed="ep01-s02"
        cameraMode="slow-zoom-in"
        zoomAmount={0.14}
        swayIntensity={10}
        sky={<AbsoluteFill style={{ backgroundColor: COLORS.skyTop }} />}
        mid={
          <HallwayDoorLayer
            mode="hallway-ajar"
            actionFrame={atSec(t, 12.0, fps)}
            roomNumber="403"
            bulbFlicker={0.9}
          />
        }
        fg={<FogOverlay opacity={0.36} speed={0.7} />}
        overlay={
          <>
            <AtmosphereOverlay vignetteStrength={0.86} grainOpacity={0.08} mistOpacity={0.22} />
            <KosRuleCardOverlay
              startFrame={atSec(t, 7.6, fps)}
              endFrame={atSec(t, 16.8, fps)}
            />
            <KineticSubtitle
              chunks={s.subtitles as readonly SubtitleChunk[]}
              startFrame={t.deadSilenceFrames}
              durationInFrames={t.audioDurationFrames}
            />
          </>
        }
      />
      <SceneAudioTracks sceneStory={s} sceneTiming={t} fadeOutFrames={15} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 3 (KNOCK + PHONE): Louder 2nd knock, no balcony, phone lights up
// ---------------------------------------------------------------------------
const Scene03KnockPhone: React.FC = () => {
  const { fps } = useVideoConfig();
  const { story: s, timing: t } = getSceneData("scene-03-knock-phone");
  const knockStart = atSec(t, 1.8, fps);
  const phoneBuzzFrame = atSec(t, 16.1, fps);

  return (
    <AbsoluteFill>
      <PaperCutStage
        seed="ep01-s03"
        cameraMode="slow-zoom-in"
        zoomAmount={0.18}
        panY={-36}
        swayIntensity={13}
        cameraShake={{
          startFrame: knockStart,
          durationFrames: 38,
          intensity: 10,
        }}
        sky={<NightSkyLayer moonX={740} moonY={350} moonScale={1.08} cloudSpeed={1.0} />}
        bg={<FogOverlay opacity={0.38} speed={0.9} />}
        mid={
          <BuildingLayer
            litWindowOpacity={0.92}
            knockFrames={[knockStart, knockStart + 17, knockStart + 33]}
          />
        }
        fg={
          <>
            <TreeBranchFG windStrength={1.2} />
            <ClockRainLayer showRain={true} rainOpacity={0.48} showClock={false} />
          </>
        }
        overlay={
          <>
            <AtmosphereOverlay
              vignetteStrength={0.84}
              grainOpacity={0.08}
              mistOpacity={0.24}
              flashAtFrame={phoneBuzzFrame}
              flashDuration={12}
              flashColor="#CBD5E1"
              flashMaxOpacity={0.38}
            />
            <KineticSubtitle
              chunks={s.subtitles as readonly SubtitleChunk[]}
              startFrame={t.deadSilenceFrames}
              durationInFrames={t.audioDurationFrames}
            />
          </>
        }
      />
      <SceneAudioTracks sceneStory={s} sceneTiming={t} fadeOutFrames={15} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 4 (CHAT + LOCKED DOOR): Neighbor's warning chat -> cut to locked bolt
// ---------------------------------------------------------------------------
const Scene04ChatDoor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { story: s, timing: t } = getSceneData("scene-04-chat-door");

  // Exact moment she says "Aku langsung menoleh ke pintu." (local 9.40s)
  const switchToDoorFrame = atSec(t, 9.4, fps);
  const doorBlend = interpolate(
    frame,
    [switchToDoorFrame - 8, switchToDoorFrame + 10],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill>
      <PaperCutStage
        seed="ep01-s04"
        cameraMode="slow-zoom-in"
        zoomAmount={0.14}
        swayIntensity={12}
        sky={<AbsoluteFill style={{ backgroundColor: COLORS.skyTop }} />}
        bg={
          <AbsoluteFill style={{ opacity: 1 - doorBlend }}>
            <HallwayDoorLayer
              mode="hallway-ajar"
              actionFrame={atSec(t, 6.8, fps)}
              roomNumber="403"
              bulbFlicker={0.82}
            />
          </AbsoluteFill>
        }
        mid={
          <>
            {doorBlend < 0.99 && (
              <AbsoluteFill style={{ opacity: 1 - doorBlend }}>
                <PhoneChatLayer
                  enterFrame={4}
                  senderName="Kamar 402 (Sebelah)"
                  headerTime="02:09"
                  messages={[
                    {
                      text: "Mas, jangan keluar kamar.",
                      time: "02:09",
                      appearFrame: atSec(t, 3.05, fps),
                    },
                    {
                      text: "Barusan aku ke lorong...",
                      time: "02:09",
                      appearFrame: atSec(t, 5.5, fps),
                    },
                    {
                      text: "Pintu kamarmu terbuka sedikit.",
                      time: "02:09",
                      appearFrame: atSec(t, 7.1, fps),
                      isUrgent: true,
                    },
                  ]}
                />
              </AbsoluteFill>
            )}
            {doorBlend > 0.01 && (
              <AbsoluteFill style={{ opacity: doorBlend }}>
                <HallwayDoorLayer
                  mode="interior-locked"
                  actionFrame={atSec(t, 11.4, fps)}
                  bulbFlicker={0.85}
                />
              </AbsoluteFill>
            )}
          </>
        }
        overlay={
          <>
            <AtmosphereOverlay
              vignetteStrength={0.86}
              grainOpacity={0.08}
              mistOpacity={0.2}
              crimsonPulse={0.14}
            />
            <KineticSubtitle
              chunks={s.subtitles as readonly SubtitleChunk[]}
              startFrame={t.deadSilenceFrames}
              durationInFrames={t.audioDurationFrames}
            />
          </>
        }
      />
      <SceneAudioTracks sceneStory={s} sceneTiming={t} fadeOutFrames={15} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 5 (LIGHTS OUT): Turning off the bedroom light & parting the curtains
// ---------------------------------------------------------------------------
const Scene05LightsOut: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { story: s, timing: t } = getSceneData("scene-05-lights-out");

  // Exact timestamps: "aku menekan sakelar sampai kamar gelap gulita" (~12.4s), "menyibak tirai" (~14.3s)
  const lampOffFrame = atSec(t, 12.4, fps);
  const curtainOpenStart = atSec(t, 14.1, fps);
  const curtainOpenDur = Math.round(2.5 * fps);

  const roomDarkness = interpolate(
    frame,
    [lampOffFrame - 4, lampOffFrame + 3, lampOffFrame + 34],
    [0, 0.62, 0.24],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill>
      <PaperCutStage
        seed="ep01-s05"
        cameraMode="slow-zoom-in"
        zoomAmount={0.15}
        swayIntensity={13}
        sky={<NightSkyLayer moonX={640} moonY={460} moonScale={1.18} cloudSpeed={1.05} />}
        bg={
          <>
            <FogOverlay opacity={0.4} speed={0.85} />
            <ClockRainLayer showRain={true} rainOpacity={0.42} showClock={false} />
          </>
        }
        mid={
          <WindowCurtainLayer
            openStartFrame={curtainOpenStart}
            openDurationFrames={curtainOpenDur}
            initialOpen={0.05}
            targetOpen={0.88}
            lampOffFrame={lampOffFrame}
            glassCondensationOpacity={0.32}
          />
        }
        overlay={
          <>
            <AtmosphereOverlay
              vignetteStrength={0.86}
              grainOpacity={0.08}
              mistOpacity={0.22}
              darknessOpacity={roomDarkness}
            />
            <KineticSubtitle
              chunks={s.subtitles as readonly SubtitleChunk[]}
              startFrame={t.deadSilenceFrames}
              durationInFrames={t.audioDurationFrames}
            />
          </>
        }
      />
      <SceneAudioTracks sceneStory={s} sceneTiming={t} fadeOutFrames={15} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 6 (ESCALATION): Pale smiling face behind foggy window, slow push-in
// ---------------------------------------------------------------------------
const Scene06ShadowFace: React.FC = () => {
  const { fps } = useVideoConfig();
  const { story: s, timing: t } = getSceneData("scene-06-shadow-face");

  // Face emerges right on "Sedetik kemudian, muncul siluet wajah pucat..." (5.7s -> 9.8s)
  const faceStart = atSec(t, 5.7, fps);
  const faceDur = Math.round(3.8 * fps);

  return (
    <AbsoluteFill>
      <PaperCutStage
        seed="ep01-s06"
        cameraMode="slow-zoom-in"
        zoomAmount={0.24}
        panY={20}
        swayIntensity={15}
        sky={<NightSkyLayer moonX={540} moonY={490} moonScale={1.32} cloudSpeed={1.2} />}
        bg={
          <>
            <FogOverlay opacity={0.56} speed={1.15} />
            <ClockRainLayer showRain={true} rainOpacity={0.35} showClock={false} />
          </>
        }
        mid={
          <ShadowFaceLayer
            faceRevealStartFrame={faceStart}
            faceRevealDuration={faceDur}
            initialFaceOpacity={0.04}
            showHandwriting={false}
          />
        }
        fg={
          <WindowCurtainLayer
            openStartFrame={0}
            openDurationFrames={1}
            initialOpen={0.9}
            targetOpen={0.95}
            glassCondensationOpacity={0.44}
          />
        }
        overlay={
          <>
            <AtmosphereOverlay
              vignetteStrength={0.88}
              grainOpacity={0.09}
              mistOpacity={0.34}
              crimsonPulse={0.22}
            />
            <KineticSubtitle
              chunks={s.subtitles as readonly SubtitleChunk[]}
              startFrame={t.deadSilenceFrames}
              durationInFrames={t.audioDurationFrames}
            />
          </>
        }
      />
      <SceneAudioTracks sceneStory={s} sceneTiming={t} fadeOutFrames={4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 7 (CLIMAX / TWIST): 15-frame dead silence -> "Tulisannya berbunyi:"
// -> exact hit on "JANGAN MENOLEH" (horror boom, flash, cameraShake, red paths!)
// ---------------------------------------------------------------------------
const Scene07Climax: React.FC = () => {
  const { fps } = useVideoConfig();
  const { story: s, timing: t } = getSceneData("scene-07-climax");
  const silenceFrames = t.deadSilenceFrames; // 15 frames = 0.5s dead silence
  // Exact beat when she says "Jangan menoleh." (local 2.30s after dead silence)
  const climaxHitFrame = atSec(t, 2.3, fps);

  return (
    <AbsoluteFill>
      <PaperCutStage
        seed="ep01-s07"
        cameraMode="climax-shake"
        zoomAmount={0.2}
        swayIntensity={18}
        deadSilenceFrames={silenceFrames}
        deadSilenceBlackout={true}
        cameraShake={{
          startFrame: climaxHitFrame,
          durationFrames: 34,
          intensity: 30,
        }}
        sky={
          <NightSkyLayer
            moonX={540}
            moonY={460}
            moonScale={1.42}
            cloudSpeed={1.4}
            redTint={true}
          />
        }
        bg={<FogOverlay opacity={0.58} speed={1.3} tintColor="#3B0D0D" />}
        mid={
          <ShadowFaceLayer
            initialFaceOpacity={1}
            showHandwriting={true}
            writeStartFrame={atSec(t, 1.85, fps)}
            writeDurationFrames={Math.round(2.4 * fps)}
            handwritingColor={COLORS.accentHorror}
            horrorWritingGlow={true}
          />
        }
        fg={
          <WindowCurtainLayer
            openStartFrame={0}
            openDurationFrames={1}
            initialOpen={0.94}
            targetOpen={0.96}
            glassCondensationOpacity={0.38}
          />
        }
        overlay={
          <>
            <AtmosphereOverlay
              vignetteStrength={0.9}
              grainOpacity={0.1}
              mistOpacity={0.28}
              flashAtFrame={climaxHitFrame}
              flashDuration={11}
              flashColor="#FEE2E2"
              flashMaxOpacity={0.84}
              crimsonPulse={0.44}
            />
            <KineticSubtitle
              chunks={s.subtitles as readonly SubtitleChunk[]}
              startFrame={silenceFrames}
              durationInFrames={t.audioDurationFrames}
            />
          </>
        }
      />
      <SceneAudioTracks sceneStory={s} sceneTiming={t} fadeOutFrames={18} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 8 (CTA / RIDDLE): Cold breath in the dark, calm zoom-out kinetic CTA
// ---------------------------------------------------------------------------
const Scene08Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { story: s, timing: t } = getSceneData("scene-08-cta");

  const outroFade = interpolate(
    frame,
    [Math.max(0, durationInFrames - 28), durationInFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill>
      <PaperCutStage
        seed="ep01-s08"
        cameraMode="slow-zoom-out"
        zoomAmount={0.14}
        swayIntensity={7}
        sky={
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at 50% 42%, #141923 0%, ${COLORS.skyTop} 72%)`,
            }}
          />
        }
        bg={<FogOverlay opacity={0.68} speed={0.65} />}
        overlay={
          <>
            <AtmosphereOverlay
              vignetteStrength={0.9}
              grainOpacity={0.07}
              mistOpacity={0.3}
              darknessOpacity={outroFade}
            />
            <EpisodeTitleBadge
              title="PAHAM KEJANGGALANNYA?"
              subtitle="RIDDLE HORROR • EP. 01"
              fadeOutFrame={0}
            />
            <KineticSubtitle
              chunks={s.subtitles as readonly SubtitleChunk[]}
              startFrame={t.deadSilenceFrames}
              durationInFrames={t.audioDurationFrames}
              position="center"
              fontSize={58}
            />
          </>
        }
      />
      <SceneAudioTracks sceneStory={s} sceneTiming={t} fadeOutFrames={30} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// ROOT EPISODE COMPOSITION WITH @remotion/transitions (8 SCENES, 90-180s)
// ---------------------------------------------------------------------------
export const Ep01KetukanLantaiEmpat: React.FC = () => {
  const s1 = getSceneData("scene-01-hook").timing;
  const s2 = getSceneData("scene-02-rules").timing;
  const s3 = getSceneData("scene-03-knock-phone").timing;
  const s4 = getSceneData("scene-04-chat-door").timing;
  const s5 = getSceneData("scene-05-lights-out").timing;
  const s6 = getSceneData("scene-06-shadow-face").timing;
  const s7 = getSceneData("scene-07-climax").timing;
  const s8 = getSceneData("scene-08-cta").timing;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.skyTop }}>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Scene 1 — Hook (02:07)" durationInFrames={s1.durationInFrames}>
          <Scene01Hook />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: s1.transitionAfterFrames })}
        />

        <TransitionSeries.Sequence name="Scene 2 — Aturan Kos" durationInFrames={s2.durationInFrames}>
          <Scene02Rules />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: s2.transitionAfterFrames })}
        />

        <TransitionSeries.Sequence name="Scene 3 — Ketukan Kedua" durationInFrames={s3.durationInFrames}>
          <Scene03KnockPhone />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: s3.transitionAfterFrames })}
        />

        <TransitionSeries.Sequence name="Scene 4 — Chat & Pintu" durationInFrames={s4.durationInFrames}>
          <Scene04ChatDoor />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: s4.transitionAfterFrames })}
        />

        <TransitionSeries.Sequence name="Scene 5 — Lampu Padam" durationInFrames={s5.durationInFrames}>
          <Scene05LightsOut />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: s5.transitionAfterFrames })}
        />

        <TransitionSeries.Sequence name="Scene 6 — Wajah di Kaca" durationInFrames={s6.durationInFrames}>
          <Scene06ShadowFace />
        </TransitionSeries.Sequence>

        {/* Hard cut into Scene 7 for 0.5s (15 frames) Dead Silence before horror boom */}
        <TransitionSeries.Sequence name="Scene 7 — Klimaks (Twist)" durationInFrames={s7.durationInFrames}>
          <Scene07Climax />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: s7.transitionAfterFrames })}
        />

        <TransitionSeries.Sequence name="Scene 8 — Penutup & CTA" durationInFrames={s8.durationInFrames}>
          <Scene08Cta />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
