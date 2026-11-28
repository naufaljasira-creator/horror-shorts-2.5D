import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadPlusJakartaSans } from "@remotion/google-fonts/PlusJakartaSans";
import { Easing } from "remotion";

const cinzelFont = loadCinzel("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const plusJakartaSansFont = loadPlusJakartaSans("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

export const FONTS = {
  title: cinzelFont.fontFamily,
  subtitle: plusJakartaSansFont.fontFamily,
} as const;

export const VIDEO_CONFIG = {
  fps: 30,
  width: 1080,
  height: 1920,
} as const;

export const COLORS = {
  skyTop: "#08090C",
  skyBottom: "#141923",
  layerBg: "#242B38",
  layerMid: "#151A22",
  layerFg: "#07080B",
  textPrimary: "#E5E7EB",
  textMuted: "#9CA3AF",
  accentHorror: "#DC2626",
  accentGlow: "#991B1B",
  moonLight: "#CBD5E1",
  warmLamp: "#D97706",
  warmLampSoft: "#F59E0B",
} as const;

export const GRADIENTS = {
  sky: `linear-gradient(180deg, ${COLORS.skyTop} 0%, ${COLORS.skyBottom} 100%)`,
} as const;

export const SHADOWS = {
  paperCut: "drop-shadow(0 12px 24px rgba(0,0,0,0.85))",
  paperCutDeep: "drop-shadow(0 18px 32px rgba(0,0,0,0.92))",
  textDark: "0 4px 18px rgba(0, 0, 0, 0.95), 0 2px 6px rgba(0, 0, 0, 0.9)",
  horrorGlow: "0 0 24px rgba(220, 38, 38, 0.65), 0 4px 16px rgba(0, 0, 0, 0.95)",
} as const;

export const SAFE_ZONE = {
  top: 220,
  bottom: 380,
  right: 150,
  left: 60,
  contentWidth: VIDEO_CONFIG.width - 60 - 150,
  contentHeight: VIDEO_CONFIG.height - 220 - 380,
} as const;

export const TYPOGRAPHY = {
  titleSizeMin: 76,
  titleSizeDefault: 84,
  titleSizeMax: 96,
  subtitleSizeMin: 54,
  subtitleSizeDefault: 58,
  subtitleSizeMax: 62,
  subtitleMaxWords: 4,
} as const;

export const PARALLAX = {
  sky: 0.08,
  bg: 0.28,
  mid: 0.62,
  fg: 1.35,
  overlay: 1.0,
} as const;

export const EASINGS = {
  cinematic: Easing.bezier(0.22, 1, 0.36, 1),
  creep: Easing.bezier(0.37, 0, 0.63, 1),
  sudden: Easing.bezier(0.16, 1, 0.3, 1),
  linear: Easing.linear,
} as const;
