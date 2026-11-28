import React from "react";
import { noise2D } from "@remotion/noise";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { SHADOWS } from "../../design/theme";

export type CashierPose =
  | "counter-front"
  | "counter-ots"
  | "walk-back"
  | "monitor-foreground";

export type CashierGirlCharacterProps = {
  readonly pose: CashierPose;
  /** Enable subtle walking stride & ponytail swing (for walk-back pose) */
  readonly walking?: boolean;
  /** Subtle anxious breathing/shivering */
  readonly nervous?: boolean;
  readonly opacity?: number;
  readonly transform?: string;
};

/**
 * Canonical, Anatomically Smooth Female Minimarket Cashier Rig ("Aku"):
 * - Long dark hair tied in an animated ponytail (kuncir kuda) with soft temple wisps
 * - White-gray collared work shirt under a signature Indonesian minimarket navy vest
 *   with muted crimson & amber trim stripes and chest name badge
 * - Consistent across all camera angles (front at counter, OTS, 3rd-person walk back, monitor reflection)
 */
export const CashierGirlCharacter: React.FC<CashierGirlCharacterProps> = ({
  pose,
  walking = false,
  nervous = false,
  opacity = 1,
  transform,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const breathY = Math.sin(t * (nervous ? 3.2 : 1.7)) * (nervous ? 3.5 : 2.5);
  const walkBob = walking ? Math.abs(Math.sin(t * 5.2)) * 14 : 0;
  const walkSwayX = walking ? Math.sin(t * 2.6) * 8 : 0;
  const ponytailSwing = walking
    ? Math.sin(t * 5.2) * 11
    : noise2D("cashier-pony", t * 0.6, 0.3) * 4.5;

  // -------------------------------------------------------------------------
  // POSE 1: THIRD-PERSON WALKING FROM BEHIND (Shot 11 & Shot 15 — walking into Aisle 3)
  // -------------------------------------------------------------------------
  if (pose === "walk-back") {
    const legSwing = walking ? Math.sin(t * 5.2) * 18 : 0;
    return (
      <g
        opacity={opacity}
        transform={
          transform ??
          `translate(${walkSwayX.toFixed(1)}, ${(-walkBob).toFixed(1)})`
        }
        style={{ filter: SHADOWS.paperCut }}
      >
        <defs>
          <linearGradient id="vestNavyBack" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1E3A5F" />
            <stop offset="70%" stopColor="#142642" />
            <stop offset="100%" stopColor="#0D192B" />
          </linearGradient>
        </defs>

        {/* Dark Trousers & Walking Sneakers */}
        <path
          d={`M 455 1290 L 442 ${(1595 + legSwing).toFixed(1)} L 512 ${(1595 + legSwing).toFixed(1)} L 528 1310 Z`}
          fill="#0B0F17"
        />
        <path
          d={`M 625 1290 L 638 ${(1595 - legSwing).toFixed(1)} L 568 ${(1595 - legSwing).toFixed(1)} L 552 1310 Z`}
          fill="#0F141F"
        />

        {/* Shirt Sleeves (Left & Right Arms Swinging Cautiously) */}
        <path
          d="M 412 925 C 378 1030, 368 1125, 382 1225 L 424 1218 C 424 1130, 434 1045, 452 965 Z"
          fill="#94A3B8"
          opacity="0.82"
        />
        <path
          d="M 668 925 C 702 1030, 712 1125, 698 1225 L 656 1218 C 656 1130, 646 1045, 628 965 Z"
          fill="#94A3B8"
          opacity="0.82"
        />

        {/* Minimarket Navy Work Vest (Seen From Behind) */}
        <path
          d="M 414 912 C 455 882, 625 882, 666 912 L 642 1315 C 585 1332, 495 1332, 438 1315 Z"
          fill="url(#vestNavyBack)"
          stroke="#0A1220"
          strokeWidth="4"
        />
        {/* Signature Minimarket Horizontal Accent Stripes Across Upper Back */}
        <path d="M 426 1005 H 654 L 650 1026 H 430 Z" fill="#B91C1C" opacity="0.88" />
        <path d="M 431 1034 H 649 L 647 1048 H 433 Z" fill="#D97706" opacity="0.82" />
        {/* Crisp White Shirt Collar Peeking at Back of Neck */}
        <path d="M 484 878 Q 540 908 596 878 L 584 854 Q 540 874 496 854 Z" fill="#CBD5E1" opacity="0.88" />

        {/* Back of Head & Iconic Animated Ponytail */}
        <g transform={`translate(0, ${(breathY * 0.5).toFixed(1)})`}>
          {/* Slender Neck */}
          <rect x="514" y="810" width="52" height="58" rx="18" fill="#B6C0CE" opacity="0.72" />
          {/* Smooth Rounded Back of Head Hair */}
          <path
            d="M 446 730 C 446 635, 490 598, 540 598 C 590 598, 634 635, 634 730 C 632 795, 594 832, 540 834 C 486 832, 448 795, 446 730 Z"
            fill="#0A0D14"
          />
          {/* Hair Tie Scrunchie (Muted Crimson) */}
          <ellipse cx="540" cy="738" rx="22" ry="14" fill="#991B1B" stroke="#06070A" strokeWidth="3" />
          {/* Flowing Animated Ponytail (Kuncir Kuda) Swinging With Every Step */}
          <g transform={`translate(540, 742) rotate(${ponytailSwing.toFixed(2)}) translate(-540, -742)`}>
            <path
              d="M 520 742 C 492 820, 488 925, 514 1028 C 534 1008, 548 1020, 566 1038 C 596 935, 590 822, 560 742 Z"
              fill="#07090E"
            />
            {/* Soft Hair Sheen Strands */}
            <path
              d="M 532 762 C 520 845, 522 925, 532 995 M 552 762 C 562 840, 564 920, 554 992"
              fill="none"
              stroke="#242E42"
              strokeWidth="3"
              opacity="0.55"
            />
          </g>
        </g>
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 2: FRONT AT CASHIER COUNTER (Shot 08 — standing behind POS & cigarette rack)
  // -------------------------------------------------------------------------
  if (pose === "counter-front") {
    return (
      <g
        opacity={opacity}
        transform={transform ?? `translate(0, ${breathY.toFixed(1)})`}
        style={{ filter: SHADOWS.paperCut }}
      >
        <defs>
          <linearGradient id="vestNavyFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1E3A5F" />
            <stop offset="100%" stopColor="#0E1C30" />
          </linearGradient>
        </defs>

        {/* Flowing Ponytail Draping Behind Right Shoulder */}
        <g transform={`translate(585, 725) rotate(${(ponytailSwing * 0.6).toFixed(2)}) translate(-585, -725)`}>
          <path
            d="M 575 720 C 642 752, 668 855, 648 975 C 625 945, 608 955, 590 968 C 598 860, 588 785, 565 735 Z"
            fill="#07090E"
          />
        </g>

        {/* White-Gray Collared Minimarket Shirt Sleeves & Shoulders */}
        <path
          d="M 392 940 C 425 892, 655 892, 688 940 L 718 1280 L 362 1280 Z"
          fill="#94A3B8"
          opacity="0.88"
        />

        {/* Navy Minimarket Work Vest with V-Neck + Red/Gold Trim + Name Tag */}
        <path
          d="M 432 908 L 540 1035 L 648 908 L 668 1280 L 412 1280 Z"
          fill="url(#vestNavyFront)"
          stroke="#0A1220"
          strokeWidth="4"
        />
        {/* Red & Gold Trim Strips on Vest */}
        <rect x="424" y="1125" width="232" height="18" fill="#B91C1C" opacity="0.88" />
        <rect x="422" y="1149" width="236" height="10" fill="#D97706" opacity="0.82" />
        {/* White Shirt Collar & Name Badge */}
        <path d="M 480 896 L 540 990 L 600 896 L 575 882 L 540 936 L 505 882 Z" fill="#E2E8F0" opacity="0.92" />
        <rect x="572" y="1028" width="52" height="22" rx="4" fill="#E2E8F0" opacity="0.88" />
        <rect x="578" y="1036" width="38" height="6" rx="2" fill="#1E3A5F" />

        {/* Neck & Smooth Feminine Head/Face Looking Concerned at CCTV Monitor */}
        <rect x="514" y="832" width="52" height="68" rx="18" fill="#C4CEDB" opacity="0.85" />
        {/* Hair Volume Behind Ears */}
        <path
          d="M 452 720 C 452 618, 492 586, 540 586 C 588 586, 628 618, 628 720 C 626 785, 594 824, 540 828 C 486 824, 454 785, 452 720 Z"
          fill="#0A0D14"
        />
        {/* Smooth Face Silhouette */}
        <path
          d="M 540 620 C 594 620, 616 668, 612 732 C 608 790, 574 842, 540 846 C 506 842, 472 790, 468 732 C 464 668, 486 620, 540 620 Z"
          fill="#CBD5E1"
          opacity="0.88"
        />
        {/* Soft Swept Bangs Framing Forehead With Natural Side Part */}
        <path
          d="M 464 718 C 464 622, 500 588, 540 588 C 584 588, 616 624, 616 718 C 600 666, 578 638, 550 634 C 522 652, 488 672, 464 718 Z"
          fill="#0A0D14"
        />
        {/* Visible Crimson Hair Tie Peeking on Right Side Behind Ear */}
        <ellipse cx="622" cy="744" rx="14" ry="18" fill="#991B1B" transform="rotate(14 622 744)" />
        {/* Concerned Furrowed Eyebrows, Wide Expressive Eyes & Soft Nose */}
        <path d="M 488 702 Q 508 692 526 704 M 554 704 Q 572 692 592 702" fill="none" stroke="#0F172A" strokeWidth="4.2" strokeLinecap="round" />
        <ellipse cx="509" cy="726" rx="13" ry="10" fill="#0B0F17" />
        <ellipse cx="571" cy="726" rx="13" ry="10" fill="#0B0F17" />
        <circle cx="512" cy="724" r="3.5" fill="#F8FAFC" />
        <circle cx="574" cy="724" r="3.5" fill="#F8FAFC" />
        <path d="M 540 738 L 536 762 L 545 764" fill="none" stroke="#64748B" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        {/* Tense Slight Frown */}
        <path d="M 520 794 Q 540 786 560 794" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 3: COUNTER OVER-THE-SHOULDER (Shots 20 & 21 — seated/frozen facing forward)
  // -------------------------------------------------------------------------
  if (pose === "counter-ots") {
    return (
      <g opacity={opacity} transform={transform} style={{ filter: SHADOWS.paperCut }}>
        {/* Back of Navy Minimarket Vest & Red/Gold Stripe */}
        <path
          d="M 380 1480 C 398 1235, 448 1135, 540 1135 C 632 1135, 682 1235, 700 1480 Z"
          fill="#152946"
          stroke="#0A1220"
          strokeWidth="5"
        />
        <path d="M 412 1250 H 668 L 674 1272 H 406 Z" fill="#B91C1C" opacity="0.85" />
        <path d="M 405 1280 H 675 L 678 1294 H 402 Z" fill="#D97706" opacity="0.8" />
        {/* White Shirt Collar */}
        <path d="M 488 1135 Q 540 1168 592 1135 L 580 1110 Q 540 1132 500 1110 Z" fill="#CBD5E1" opacity="0.85" />
        {/* Head & Iconic Ponytail */}
        <ellipse cx="540" cy="1040" rx="72" ry="82" fill="#0A0D14" />
        <ellipse cx="540" cy="1076" rx="20" ry="12" fill="#991B1B" />
        <path
          d="M 522 1082 C 502 1148, 502 1225, 520 1295 C 538 1280, 548 1290, 562 1300 C 580 1228, 578 1148, 558 1082 Z"
          fill="#07090E"
        />
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 4: MONITOR FOREGROUND REFLECTION (Shot 24 — terrified cashier girl reflected in dark monitor glass)
  // -------------------------------------------------------------------------
  return (
    <g opacity={opacity} transform={transform} style={{ filter: SHADOWS.paperCut }}>
      {/* Flowing Ponytail Draping Behind Left Shoulder */}
      <ellipse cx="272" cy="1032" rx="18" ry="22" fill="#991B1B" opacity="0.88" />
      <path
        d="M 268 1020 C 192 1072, 178 1192, 206 1322 C 238 1296, 258 1306, 280 1320 C 272 1200, 276 1105, 298 1038 Z"
        fill="#06080D"
      />
      {/* White Shirt Sleeves & Navy Minimarket Vest Shoulders */}
      <path
        d="M 92 1630 C 138 1280, 240 1168, 385 1168 C 520 1168, 592 1288, 636 1630 Z"
        fill="#64748B"
        opacity="0.72"
      />
      <path
        d="M 145 1630 C 185 1315, 255 1175, 385 1175 C 505 1175, 565 1315, 600 1630 Z"
        fill="#162B4A"
        stroke="#0A1220"
        strokeWidth="4"
      />
      <path d="M 178 1365 H 572 L 580 1392 H 170 Z" fill="#B91C1C" opacity="0.88" />
      <path d="M 168 1404 H 584 L 588 1418 H 164 Z" fill="#D97706" opacity="0.82" />
      <path d="M 312 1172 L 385 1272 L 458 1172 L 430 1156 L 385 1218 L 340 1156 Z" fill="#CBD5E1" opacity="0.88" />
      {/* Name Badge */}
      <rect x="422" y="1282" width="54" height="22" rx="4" fill="#CBD5E1" opacity="0.76" />

      {/* Neck & Reflected Terrified Female Face (Consistent With Counter-Front Pose!) */}
      <rect x="352" y="1105" width="66" height="72" rx="22" fill="#8B98AA" opacity="0.72" />
      {/* Hair Crown Silhouette */}
      <path
        d="M 272 1018 C 272 895, 322 858, 385 858 C 448 858, 498 895, 498 1018 C 494 1098, 452 1148, 385 1152 C 318 1148, 276 1098, 272 1018 Z"
        fill="#080B12"
      />
      {/* Dimly Reflected Pale Skin Tone in Dark Monitor Glass */}
      <path
        d="M 385 896 C 452 896, 480 956, 474 1034 C 468 1106, 428 1166, 385 1170 C 342 1166, 302 1106, 296 1034 C 290 956, 318 896, 385 896 Z"
        fill="#94A3B8"
        opacity="0.72"
      />
      {/* Natural Side-Swept Bangs */}
      <path
        d="M 290 1008 C 292 900, 336 864, 385 864 C 438 864, 478 902, 480 1008 C 462 948, 434 918, 400 914 C 364 934, 322 958, 290 1008 Z"
        fill="#080B12"
      />
      {/* Shocked Raised Eyebrows, Wide Frozen Eyes & Parted Fearful Lips */}
      <path d="M 322 992 Q 348 978 370 994 M 400 994 Q 422 978 448 992" fill="none" stroke="#0B0F17" strokeWidth="4.5" strokeLinecap="round" />
      <ellipse cx="348" cy="1024" rx="16" ry="12" fill="#E2E8F0" opacity="0.82" />
      <ellipse cx="422" cy="1024" rx="16" ry="12" fill="#E2E8F0" opacity="0.82" />
      <circle cx="348" cy="1024" r="6.5" fill="#050608" />
      <circle cx="422" cy="1024" r="6.5" fill="#050608" />
      <ellipse cx="385" cy="1104" rx="16" ry="11" fill="#0B0F17" opacity="0.82" />
    </g>
  );
};
