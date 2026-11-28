import React from "react";
import { noise2D } from "@remotion/noise";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SHADOWS } from "../../design/theme";

export type RaincoatPose =
  | "hood-close"
  | "cctv-aisle"
  | "cctv-behind-chair"
  | "monitor-reflection";

export type RaincoatGhostCharacterProps = {
  readonly pose: RaincoatPose;
  readonly opacity?: number;
  readonly crimsonEyes?: boolean;
  readonly creepMotion?: number;
  /** Show gloved/pale hand raising a gleaming steel knife (for behind-her climax scenes!) */
  readonly holdingKnife?: boolean;
  readonly transform?: string;
};

/**
 * Reusable Raised Gleaming Steel Knife Held High by a Gaunt Veined Hand (Dark Paper Cut)
 * Raised cleanly beside the hood so the face stays 100% unobstructed while the blade looms high.
 */
const RaisedKnifeElement: React.FC<{ readonly x: number; readonly y: number; readonly scale?: number; readonly rotate?: number }> = ({
  x,
  y,
  scale = 1,
  rotate = 0,
}) => {
  const frame = useCurrentFrame();
  const bladeGlint = 0.48 + 0.46 * Math.abs(Math.sin(frame * 0.16));

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}
      style={{ filter: SHADOWS.paperCut }}
    >
      {/* Raised Raincoat Sleeve Forearm Coming Up From Shoulder */}
      <path
        d="M -25 320 C -8 215, 10 120, 12 48 L 62 62 C 56 145, 42 238, 22 330 Z"
        fill="#0A0E16"
        stroke="#242B38"
        strokeWidth="4"
      />
      {/* Long Sharp Chef Knife Blade Raised High & Poised to Strike */}
      <path
        d="M 10 -24 L -115 -268 C -60 -222, 8 -142, 48 -38 Z"
        fill="#94A3B8"
        stroke="#F1F5F9"
        strokeWidth="3.5"
      />
      {/* Metallic Blade Edge Shine + Crimson Tip Reflection */}
      <path
        d="M 16 -32 L -104 -252 L -56 -192 L 34 -42 Z"
        fill="#FFFFFF"
        opacity={bladeGlint}
      />
      <path
        d="M -115 -268 L -82 -208 L -64 -222 Z"
        fill={COLORS.accentHorror}
        opacity="0.78"
      />
      {/* Dark Riveted Knife Handle */}
      <path
        d="M 10 -28 L 54 -40 L 76 48 L 32 58 Z"
        fill="#0C0F15"
        stroke="#475569"
        strokeWidth="3"
      />
      <circle cx="38" cy="-4" r="4" fill="#94A3B8" />
      <circle cx="48" cy="24" r="4" fill="#94A3B8" />
      {/* Gaunt Pale Clenched Fingers Wrapped Around Handle */}
      <path
        d="M 6 14 C 2 -14, 28 -30, 56 -18 C 78 -6, 86 24, 74 52 C 56 72, 22 68, 8 44 Z"
        fill="#9EA8B8"
        stroke="#1E2533"
        strokeWidth="3.5"
      />
      <path d="M 18 4 L 62 12 M 18 22 L 64 30 M 22 40 L 62 46" stroke="#1E2533" strokeWidth="3" />
    </g>
  );
};

/**
 * Canonical, Anatomically Detailed Dark Paper Cut Ghost Rig
 * ("Pria Paruh Baya Menyeramkan Berjas Hujan Hitam — Shift Malam").
 *
 * Features deeply wrinkled forehead, heavy furrowed brows, sunken dark eye bags,
 * gaunt lined cheeks, rough middle-aged jawline stubble shadow, sinister parted-teeth grin,
 * dripping dark slicker raincoat, and optional raised gleaming steel knife when behind the cashier.
 */
export const RaincoatGhostCharacter: React.FC<RaincoatGhostCharacterProps> = ({
  pose,
  opacity = 1,
  crimsonEyes = false,
  creepMotion = 1,
  holdingKnife = false,
  transform,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const breathY = Math.sin(t * 1.35) * 4.5 * creepMotion;
  const headTilt = noise2D("raincoat-tilt", t * 0.34, 0.5) * 3.0 * creepMotion;
  const knifeJitter = holdingKnife ? Math.sin(t * 4.2) * 2.5 : 0;
  const dripY1 = (frame * 9) % 240;
  const dripY2 = (frame * 11 + 110) % 260;
  const eyePulse = 0.74 + 0.26 * Math.sin(t * 4.8);
  const pupilColor = crimsonEyes ? COLORS.accentHorror : "#E2E8F0";

  // -------------------------------------------------------------------------
  // POSE 1: HOOD CLOSE-UP (Detailed Creepy Middle-Aged Man — Reflection, Cold Open, Thumbnail)
  // -------------------------------------------------------------------------
  if (pose === "hood-close") {
    return (
      <g opacity={opacity} transform={transform} style={{ filter: SHADOWS.paperCut }}>
        <defs>
          <linearGradient id="wetRaincoat" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E2736" />
            <stop offset="48%" stopColor="#10151F" />
            <stop offset="100%" stopColor="#05070A" />
          </linearGradient>
          <radialGradient id="middleAgedFaceSkin" cx="50%" cy="54%" r="56%">
            <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.86" />
            <stop offset="56%" stopColor="#7C8798" stopOpacity="0.56" />
            <stop offset="100%" stopColor="#12161E" stopOpacity="0.18" />
          </radialGradient>
          <linearGradient id="hoodShadowBrim" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#030406" stopOpacity="0.98" />
            <stop offset="68%" stopColor="#06080D" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#06080D" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Broad Tall Dripping Black Slicker Raincoat Shoulders */}
        <g transform={`translate(0, ${breathY.toFixed(2)})`}>
          <path
            d="M 105 1580 C 130 1210, 205 980, 365 908 C 445 874, 635 874, 715 908 C 875 980, 950 1210, 975 1580 Z"
            fill="url(#wetRaincoat)"
          />
          <path
            d="M 240 1012 C 292 952, 362 922, 422 912 C 372 962, 308 1042, 272 1172 Z"
            fill="#475569"
            opacity="0.25"
          />
          <path
            d="M 840 1012 C 788 952, 718 922, 658 912 C 708 962, 772 1042, 808 1172 Z"
            fill="#334155"
            opacity="0.22"
          />
          {/* High Waterproof Snap-Placket Collar */}
          <path
            d="M 378 910 C 425 846, 655 846, 702 910 L 672 1070 C 610 1126, 470 1126, 408 1070 Z"
            fill="#0A0E16"
            stroke="#242E3F"
            strokeWidth="4"
          />
          <line x1="540" y1="1040" x2="540" y2="1580" stroke="#1E2838" strokeWidth="7" />
          <circle cx="516" cy="1160" r="8" fill="#64748B" />
          <circle cx="516" cy="1280" r="8" fill="#64748B" />
          <circle cx="516" cy="1400" r="8" fill="#64748B" />

          {/* Dripping Black Water Droplets */}
          <ellipse cx="268" cy={1120 + dripY1} rx="4" ry="13" fill="#0F172A" opacity="0.78" />
          <ellipse cx="812" cy={1080 + dripY2} rx="4" ry="13" fill="#0F172A" opacity="0.78" />
        </g>

        {/* Deep Hood & Terrifying Middle-Aged Male Face */}
        <g transform={`translate(540, 640) rotate(${headTilt.toFixed(2)}) translate(-540, -640)`}>
          {/* Sculpted Raincoat Hood */}
          <path
            d="M 310 658 C 308 426, 410 310, 540 310 C 670 310, 772 426, 770 658 C 766 798, 722 898, 684 958 L 396 958 C 358 898, 314 798, 310 658 Z"
            fill="#0B0F17"
            stroke="#263143"
            strokeWidth="5"
          />
          <path
            d="M 356 635 C 358 454, 436 352, 540 352 C 644 352, 722 454, 724 635"
            fill="none"
            stroke="#475569"
            strokeWidth="4"
            opacity="0.38"
          />
          {/* Pitch-Black Interior Hood Void */}
          <path
            d="M 364 648 C 366 468, 440 370, 540 370 C 640 370, 714 468, 716 648 C 714 788, 656 896, 540 910 C 424 896, 366 788, 364 648 Z"
            fill="#030406"
          />

          {/* Angular Middle-Aged Male Face Shape (Stronger Jaw, Gaunt Cheekbones, Heavy Chin) */}
          <path
            d="M 540 448 C 624 448, 672 518, 668 616 C 664 676, 654 732, 634 782 C 612 832, 578 866, 540 870 C 502 866, 468 832, 446 782 C 426 732, 416 676, 412 616 C 408 518, 456 448, 540 448 Z"
            fill="url(#middleAgedFaceSkin)"
          />
          {/* Deep Hood Shadow Over Upper Forehead */}
          <path d="M 408 442 H 672 V 565 Q 540 532 408 565 Z" fill="url(#hoodShadowBrim)" />

          {/* Rough Middle-Aged Jawline Stubble Shadow */}
          <path
            d="M 434 726 C 446 798, 488 862, 540 868 C 592 862, 634 798, 646 726 C 626 782, 588 824, 540 828 C 492 824, 454 782, 434 726 Z"
            fill="#141A24"
            opacity="0.62"
          />

          {/* Deep Furrowed Middle-Aged Forehead Wrinkles */}
          <path
            d="M 456 516 Q 540 506 624 516 M 468 536 Q 540 528 612 536 M 526 544 L 530 572 M 554 544 L 550 572"
            fill="none"
            stroke="#10151E"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* Heavy Thick Menacing Furrowed Eyebrows */}
          <path
            d="M 434 568 Q 478 552 522 578 L 516 588 Q 478 568 436 580 Z"
            fill="#0A0D13"
          />
          <path
            d="M 646 568 Q 602 552 558 578 L 564 588 Q 602 568 644 580 Z"
            fill="#0A0D13"
          />

          {/* Deep Sunken Eye Sockets + Heavy Baggy Middle-Aged Under-Eye Creases */}
          <ellipse cx="476" cy="608" rx="44" ry="26" fill="#030406" opacity="0.96" />
          <ellipse cx="604" cy="608" rx="44" ry="26" fill="#030406" opacity="0.96" />
          <path
            d="M 436 628 Q 476 650 516 628 M 564 628 Q 604 650 644 628"
            fill="none"
            stroke="#0D121B"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path
            d="M 446 642 Q 476 658 506 642 M 574 642 Q 604 658 634 642"
            fill="none"
            stroke="#1E2736"
            strokeWidth="3"
            opacity="0.65"
          />
          {/* Staring Bloodshot-Rim Eyes + Pinpoint Pupils */}
          <ellipse cx="478" cy="607" rx="16" ry="8" fill="#94A3B8" opacity="0.32" />
          <ellipse cx="602" cy="607" rx="16" ry="8" fill="#94A3B8" opacity="0.32" />
          <circle cx="478" cy="607" r="6" fill={pupilColor} opacity={eyePulse} />
          <circle cx="602" cy="607" r="6" fill={pupilColor} opacity={eyePulse} />

          {/* Prominent Sharp Middle-Aged Nose + Deep Nasolabial Cheek Folds */}
          <path
            d="M 532 586 L 516 680 C 528 696, 552 696, 564 680 L 548 586 Z"
            fill="#0D121B"
            opacity="0.68"
          />
          <ellipse cx="526" cy="686" rx="7" ry="4" fill="#030406" />
          <ellipse cx="554" cy="686" rx="7" ry="4" fill="#030406" />
          {/* Deep Aging Nasolabial Lines From Nose to Smile Corners */}
          <path
            d="M 504 682 C 468 708, 444 742, 438 784 M 576 682 C 612 708, 636 742, 642 784"
            fill="none"
            stroke="#0A0E15"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.74"
          />

          {/* Sinister Wide Middle-Aged Sneer + Crooked Parted Teeth */}
          <path
            d="M 444 734 C 486 772, 594 772, 636 734 C 616 792, 578 818, 540 820 C 502 818, 464 792, 444 734 Z"
            fill="#020305"
          />
          <path
            d="M 464 748 C 502 770, 578 770, 616 748 C 602 772, 576 782, 540 784 C 504 782, 478 772, 464 748 Z"
            fill="#CBD5E1"
            opacity="0.64"
          />
          <path
            d="M 494 758 L 492 776 M 517 764 L 517 782 M 540 766 L 540 784 M 563 764 L 563 782 M 586 758 L 588 776"
            stroke="#06080C"
            strokeWidth="2.8"
            opacity="0.82"
          />
        </g>

        {/* Optional Raised Gleaming Steel Knife Held High Beside Hood (Face 100% Unobstructed) */}
        {holdingKnife && (
          <RaisedKnifeElement x={858} y={842 + knifeJitter} scale={0.98} rotate={12 + knifeJitter * 0.5} />
        )}
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 2: CCTV AISLE STANDING FIGURE (Shots 06 & 07)
  // -------------------------------------------------------------------------
  if (pose === "cctv-aisle") {
    return (
      <g opacity={opacity} transform={transform} style={{ filter: SHADOWS.paperCut }}>
        <g transform={`translate(0, ${(breathY * 0.7).toFixed(2)})`}>
          <path
            d="M 408 1385 L 426 822 C 446 764, 490 742, 540 742 C 590 742, 634 764, 654 822 L 672 1385 C 615 1405, 465 1405, 408 1385 Z"
            fill="#0A0E16"
            stroke="#242E3F"
            strokeWidth="4"
          />
          <path d="M 428 826 C 398 965, 388 1085, 394 1192 L 432 1188 L 442 915 Z" fill="#07090E" />
          {!holdingKnife && (
            <path d="M 652 826 C 682 965, 692 1085, 686 1192 L 648 1188 L 638 915 Z" fill="#07090E" />
          )}
          <ellipse cx="412" cy="1208" rx="15" ry="26" fill="#94A3B8" opacity="0.65" />
          {!holdingKnife && <ellipse cx="668" cy="1208" rx="15" ry="26" fill="#94A3B8" opacity="0.65" />}
          <ellipse cx="540" cy="1440" rx="118" ry="22" fill="#030406" opacity="0.88" />
          <rect x="476" y="1370" width="46" height="68" rx="10" fill="#050608" />
          <rect x="558" y="1370" width="46" height="68" rx="10" fill="#050608" />
        </g>

        {/* Middle-Aged Creepy Hooded Face Looking Into CCTV Camera */}
        <g transform={`translate(540, 672) rotate(${headTilt.toFixed(2)}) translate(-540, -672)`}>
          <path
            d="M 454 678 C 454 586, 492 548, 540 548 C 588 548, 626 586, 626 678 C 622 742, 590 780, 540 784 C 490 780, 458 742, 454 678 Z"
            fill="#090D14"
            stroke="#2D384B"
            strokeWidth="3.5"
          />
          <ellipse cx="540" cy="672" rx="54" ry="68" fill="#030406" />
          <path
            d="M 540 618 C 578 618, 592 654, 588 698 C 582 734, 562 752, 540 754 C 518 752, 498 734, 492 698 C 488 654, 502 618, 540 618 Z"
            fill="#CBD5E1"
            opacity="0.48"
          />
          {/* Middle-Aged Wrinkles, Furrowed Brows, Sunken Eye Bags & Nose */}
          <path d="M 512 636 Q 540 632 568 636" fill="none" stroke="#1E2533" strokeWidth="2.5" opacity="0.7" />
          <path d="M 498 652 L 530 662 M 582 652 L 550 662" stroke="#050608" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="516" cy="669" rx="14" ry="9" fill="#050608" />
          <ellipse cx="564" cy="669" rx="14" ry="9" fill="#050608" />
          <path d="M 504 680 Q 516 688 528 680 M 552 680 Q 564 688 576 680" fill="none" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="516" cy="669" r="4.8" fill={pupilColor} opacity={eyePulse} />
          <circle cx="564" cy="669" r="4.8" fill={pupilColor} opacity={eyePulse} />
          <path d="M 535 668 L 530 698 L 550 698 L 545 668 Z" fill="#1E2736" opacity="0.72" />
          <path d="M 522 700 Q 505 712 502 728 M 558 700 Q 575 712 578 728" fill="none" stroke="#1E2736" strokeWidth="2.5" />
          {/* Sinister Wide Teeth Grin */}
          <path d="M 506 714 Q 540 742 574 714 Q 540 730 506 714 Z" fill="#030406" />
          <path d="M 512 718 Q 540 732 568 718" fill="none" stroke="#E2E8F0" strokeWidth="3.5" opacity="0.72" />
        </g>

        {/* Raised Knife Held High Beside Shoulder — Unobstructed Face! */}
        {holdingKnife && (
          <RaisedKnifeElement x={735} y={765 + knifeJitter} scale={0.76} rotate={10 + knifeJitter * 0.6} />
        )}
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 3: CCTV BEHIND CHAIR WITH RAISED KNIFE (Shot 20)
  // -------------------------------------------------------------------------
  if (pose === "cctv-behind-chair") {
    return (
      <g opacity={opacity} transform={transform}>
        <g transform="translate(540, 800) scale(1.18) translate(-540, -880)">
          <RaincoatGhostCharacter
            pose="cctv-aisle"
            crimsonEyes={true}
            creepMotion={0.85}
            holdingKnife={true}
          />
        </g>
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 4: MONITOR REFLECTION RIGHT BEHIND HEAD WITH RAISED KNIFE (Shot 24)
  // -------------------------------------------------------------------------
  return (
    <g opacity={opacity} transform={transform}>
      <g transform={`translate(625, 760) scale(0.76) rotate(${(-4 + headTilt).toFixed(2)}) translate(-540, -640)`}>
        <RaincoatGhostCharacter
          pose="hood-close"
          crimsonEyes={true}
          creepMotion={0.95}
          holdingKnife={true}
        />
      </g>
    </g>
  );
};
