import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, EASINGS, FONTS, SAFE_ZONE, SHADOWS } from "../../design/theme";

export type ChatMessage = {
  readonly text: string;
  readonly time: string;
  readonly appearFrame: number;
  readonly isUrgent?: boolean;
};

export type PhoneChatLayerProps = {
  readonly senderName?: string;
  readonly headerTime?: string;
  readonly messages: readonly ChatMessage[];
  readonly enterFrame?: number;
};

/**
 * Dark Paper Cut smartphone screen glowing softly in a dark bedroom,
 * rendering animated incoming horror chat bubbles strictly inside the Shorts Safe-Zone
 * (zero backdrop-filter blur).
 */
export const PhoneChatLayer: React.FC<PhoneChatLayerProps> = ({
  senderName = "Kamar 402 (Sebelah)",
  headerTime = "02:09",
  messages,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();

  const phoneRise = interpolate(frame, [enterFrame, enterFrame + 24], [85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.cinematic,
  });

  const phoneOpacity = interpolate(frame, [enterFrame, enterFrame + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (phoneOpacity <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: SAFE_ZONE.top + 44,
        paddingLeft: SAFE_ZONE.left,
        paddingRight: SAFE_ZONE.right,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: 680,
          borderRadius: 42,
          backgroundColor: "#0B0E14",
          border: `4px solid ${COLORS.layerBg}`,
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.92), 0 0 80px rgba(36, 43, 56, 0.45)",
          overflow: "hidden",
          opacity: phoneOpacity,
          transform: `translate3d(0, ${phoneRise.toFixed(2)}px, 0)`,
          filter: SHADOWS.paperCutDeep,
        }}
      >
        {/* Top Phone Status Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "18px 30px 12px",
            backgroundColor: "#0F131C",
            fontFamily: FONTS.subtitle,
            fontSize: 22,
            fontWeight: 700,
            color: COLORS.textMuted,
          }}
        >
          <span>{headerTime}</span>
          <div
            style={{
              width: 110,
              height: 16,
              borderRadius: 10,
              backgroundColor: "#06070A",
            }}
          />
          <span style={{ color: COLORS.accentHorror }}>14%</span>
        </div>

        {/* Contact Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "16px 28px 20px",
            backgroundColor: "#141923",
            borderBottom: "2px solid #242B38",
          }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 27,
              backgroundColor: "#242B38",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONTS.subtitle,
              fontSize: 24,
              fontWeight: 800,
              color: COLORS.textPrimary,
            }}
          >
            402
          </div>
          <div>
            <div
              style={{
                fontFamily: FONTS.subtitle,
                fontSize: 28,
                fontWeight: 800,
                color: COLORS.textPrimary,
              }}
            >
              {senderName}
            </div>
            <div
              style={{
                fontFamily: FONTS.subtitle,
                fontSize: 20,
                fontWeight: 700,
                color: "#22C55E",
              }}
            >
              online
            </div>
          </div>
        </div>

        {/* Chat Messages Body */}
        <div
          style={{
            padding: "28px 26px 36px",
            minHeight: 420,
            display: "flex",
            flexDirection: "column",
            gap: 20,
            backgroundColor: "#090B10",
          }}
        >
          {messages.map((msg, idx) => {
            const local = frame - msg.appearFrame;
            if (local < 0) return null;

            const msgOpacity = interpolate(local, [0, 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const msgY = interpolate(local, [0, 12], [22, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.sudden,
            });
            const msgScale = interpolate(local, [0, 12], [0.94, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.sudden,
            });

            return (
              <div
                key={`chat-${idx}`}
                style={{
                  alignSelf: "flex-start",
                  maxWidth: "90%",
                  backgroundColor: msg.isUrgent ? "#2A1215" : "#151A22",
                  border: `2px solid ${msg.isUrgent ? COLORS.accentHorror : "#242B38"}`,
                  borderRadius: "22px 22px 22px 6px",
                  padding: "18px 24px",
                  opacity: msgOpacity,
                  transform: `translate3d(0, ${msgY.toFixed(2)}px, 0) scale(${msgScale.toFixed(4)})`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONTS.subtitle,
                    fontSize: 31,
                    fontWeight: 700,
                    lineHeight: 1.32,
                    color: msg.isUrgent ? "#FCA5A5" : COLORS.textPrimary,
                  }}
                >
                  {msg.text}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    textAlign: "right",
                    fontFamily: FONTS.subtitle,
                    fontSize: 18,
                    fontWeight: 700,
                    color: COLORS.textMuted,
                  }}
                >
                  {msg.time}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
