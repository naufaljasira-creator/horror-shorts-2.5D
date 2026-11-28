import React from "react";
import { noise2D } from "@remotion/noise";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SHADOWS } from "../../design/theme";

export type GhostPose =
  | "front-close"
  | "back-ots"
  | "side-profile"
  | "reflection-distant"
  | "phone-beside"
  | "macro-shoulder";

export type RedCoatGhostCharacterProps = {
  readonly pose: GhostPose;
  readonly opacity?: number;
  /** Crimson glowing pinpoint pupils (intensified during climax / twist) */
  readonly crimsonEyes?: boolean;
  /** Subtle eerie head tilt multiplier (0 = still, 1 = standard creep) */
  readonly creepMotion?: number;
  /** Optional SVG transform placement */
  readonly transform?: string;
};

/**
 * Canonical, Anatomically Smooth & Consistently Designed Dark Paper Cut Ghost Rig
 * ("Wanita Berjaket Merah — Gerbong 08").
 *
 * Keeps identical facial structure, tangled dark hair flow, crimson trench-coat collar/lapels,
 * sunken shadowed sockets, hollow cheekbones, and sinister grin across ALL camera angles and poses.
 */
export const RedCoatGhostCharacter: React.FC<RedCoatGhostCharacterProps> = ({
  pose,
  opacity = 1,
  crimsonEyes = false,
  creepMotion = 1,
  transform,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Smooth organic eerie breathing & subtle unnatural head tilt
  const breathY = Math.sin(t * 1.45) * 4.5 * creepMotion;
  const headTilt = noise2D("ghost-head-tilt", t * 0.35, 0.4) * 3.2 * creepMotion;
  const hairSway = noise2D("ghost-hair-sway", 0.8, t * 0.55) * 7 * creepMotion;
  const eyePulse = 0.72 + 0.28 * Math.sin(t * 5.2);
  const pupilColor = crimsonEyes ? COLORS.accentHorror : "#E2E8F0";

  // -------------------------------------------------------------------------
  // POSE 1: FRONT CLOSE-UP (Terrifying detailed front portrait — Shots 18, 20, Cold Open, Thumbnail)
  // -------------------------------------------------------------------------
  if (pose === "front-close") {
    return (
      <g opacity={opacity} transform={transform} style={{ filter: SHADOWS.paperCut }}>
        <defs>
          <radialGradient id="ghostPaleSkin" cx="50%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#DCE3EC" stopOpacity="0.88" />
            <stop offset="52%" stopColor="#8E9BAE" stopOpacity="0.62" />
            <stop offset="86%" stopColor="#3B4554" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#12161E" stopOpacity="0.2" />
          </radialGradient>
          <linearGradient id="ghostCrimsonCoat" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#991B1B" />
            <stop offset="52%" stopColor="#6D1217" />
            <stop offset="100%" stopColor="#38080B" />
          </linearGradient>
          <radialGradient id="ghostSocketShade" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#020304" stopOpacity="0.98" />
            <stop offset="68%" stopColor="#0E121A" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#0E121A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Draped Crimson Trench Coat Shoulders & Upright Collar (Smooth Organic Curves) */}
        <g transform={`translate(0, ${breathY.toFixed(2)})`}>
          {/* Coat Back Shadow Mass */}
          <path
            d="M 190 1440 C 215 1140, 295 975, 425 918 C 480 895, 600 895, 655 918 C 785 975, 865 1140, 890 1440 Z"
            fill="url(#ghostCrimsonCoat)"
          />
          {/* Tailored High Coat Collar Framing Gaunt Neck */}
          <path
            d="M 412 918 C 435 840, 485 832, 540 860 C 595 832, 645 840, 668 918 C 635 985, 585 1038, 540 1068 C 495 1038, 445 985, 412 918 Z"
            fill="#470A0D"
          />
          {/* Left & Right Draped Trench Lapels */}
          <path
            d="M 416 916 C 446 1015, 492 1090, 534 1165 L 456 1225 C 398 1120, 368 1020, 382 938 Z"
            fill="#881318"
          />
          <path
            d="M 664 916 C 634 1015, 588 1090, 546 1165 L 624 1225 C 682 1120, 712 1020, 698 938 Z"
            fill="#7A1116"
          />
          {/* Subtle Dark Coat Crease Lines & Buttons */}
          <path
            d="M 325 1010 C 310 1135, 312 1260, 295 1410 M 755 1010 C 770 1135, 768 1260, 785 1410"
            fill="none"
            stroke="#2B0608"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle cx="496" cy="1235" r="8" fill="#1F0507" />
          <circle cx="584" cy="1235" r="8" fill="#1F0507" />
          <circle cx="496" cy="1325" r="8" fill="#1F0507" />
          <circle cx="584" cy="1325" r="8" fill="#1F0507" />

          {/* Gaunt Shadowed Neck & Collarbone Hollows */}
          <path
            d="M 484 812 C 488 875, 480 925, 464 965 C 505 1012, 575 1012, 616 965 C 600 925, 592 875, 596 812 Z"
            fill="#5E6B7D"
            opacity="0.72"
          />
          <path
            d="M 498 855 C 508 905, 514 940, 505 975 M 582 855 C 572 905, 566 940, 575 975"
            fill="none"
            stroke="#1B212C"
            strokeWidth="5"
            opacity="0.65"
          />
        </g>

        {/* Head, Flowing Tangled Hair & Detailed Horrifying Face */}
        <g transform={`translate(540, 640) rotate(${headTilt.toFixed(2)}) translate(-540, -640)`}>
          {/* Back Volume of Flowing Dark Hair */}
          <path
            d={`M 358 585 C 362 405, 442 342, 540 342 C 638 342, 718 405, 722 585 C 736 745, ${(765 + hairSway).toFixed(1)} 945, ${(742 + hairSway).toFixed(1)} 1140 C 690 1075, 668 965, 662 840 L 418 840 C 412 965, 390 1075, ${(338 + hairSway).toFixed(1)} 1140 C ${(315 + hairSway).toFixed(1)} 945, 344 745, 358 585 Z`}
            fill="#06070A"
          />

          {/* Smooth Sculpted Gaunt Head & Hollowed Jawline */}
          <path
            d="M 540 402 C 626 402, 682 478, 676 588 C 672 652, 650 692, 636 736 C 618 794, 576 854, 540 860 C 504 854, 462 794, 444 736 C 430 692, 408 652, 404 588 C 398 478, 454 402, 540 402 Z"
            fill="#151B24"
          />
          <path
            d="M 540 412 C 618 412, 668 484, 663 586 C 659 645, 638 686, 626 728 C 610 784, 572 840, 540 846 C 508 840, 470 784, 454 728 C 442 686, 421 645, 417 586 C 412 484, 462 412, 540 412 Z"
            fill="url(#ghostPaleSkin)"
          />

          {/* Gaunt Hollowed Cheekbone Shadows & Forehead Veins */}
          <path
            d="M 424 635 C 442 678, 456 726, 480 762 C 454 745, 434 696, 424 635 Z"
            fill="#0D1118"
            opacity="0.62"
          />
          <path
            d="M 656 635 C 638 678, 624 726, 600 762 C 626 745, 646 696, 656 635 Z"
            fill="#0D1118"
            opacity="0.62"
          />
          {/* Subtle Dark Veins Near Temples & Under Eyes */}
          <path
            d="M 432 520 Q 446 538 440 562 M 446 538 Q 460 546 464 560 M 648 522 Q 634 542 640 565 M 634 542 Q 620 550 615 562"
            fill="none"
            stroke="#1E293B"
            strokeWidth="2.4"
            opacity="0.58"
          />

          {/* Deep Sunken Eye Sockets + Dark Bruised Under-Eye Rings */}
          <ellipse cx="476" cy="594" rx="46" ry="34" fill="url(#ghostSocketShade)" />
          <ellipse cx="604" cy="594" rx="46" ry="34" fill="url(#ghostSocketShade)" />
          {/* Heavy Shadowed Eyelids & Staring Pale Sclera */}
          <path
            d="M 438 590 C 456 568, 496 568, 514 592 C 494 610, 456 610, 438 590 Z"
            fill="#040507"
          />
          <path
            d="M 566 592 C 584 568, 624 568, 642 590 C 624 610, 586 610, 566 592 Z"
            fill="#040507"
          />
          {/* Faint Ghostly Sclera Rim + Hypnotic Staring Pupils */}
          <ellipse cx="477" cy="590" rx="17" ry="9" fill="#94A3B8" opacity="0.28" />
          <ellipse cx="603" cy="590" rx="17" ry="9" fill="#94A3B8" opacity="0.28" />
          <circle cx="477" cy="590" r="6" fill={pupilColor} opacity={eyePulse} />
          <circle cx="603" cy="590" r="6" fill={pupilColor} opacity={eyePulse} />
          {/* Dark Under-Eye Crease Lines */}
          <path
            d="M 442 612 Q 476 626 510 610 M 570 610 Q 604 626 638 612"
            fill="none"
            stroke="#0A0D13"
            strokeWidth="3.5"
            opacity="0.72"
          />

          {/* Sculpted Narrow Nose Bridge & Shadowed Nostrils */}
          <path
            d="M 538 592 C 534 628, 528 656, 524 670 C 534 678, 546 678, 556 670 C 552 656, 546 628, 542 592 Z"
            fill="#0C1017"
            opacity="0.58"
          />
          <ellipse cx="530" cy="672" rx="6" ry="3.5" fill="#040507" opacity="0.88" />
          <ellipse cx="550" cy="672" rx="6" ry="3.5" fill="#040507" opacity="0.88" />

          {/* Unnaturally Stretched Sinister Smile + Subtle Parted Teeth + Cheek Creases */}
          <g>
            {/* Deep Laugh/Cheek Creases Stretching Upward */}
            <path
              d="M 442 700 C 430 726, 434 755, 452 776 M 638 700 C 650 726, 646 755, 628 776"
              fill="none"
              stroke="#0B0E14"
              strokeWidth="4"
              opacity="0.65"
            />
            {/* Dark Open Grin Cavity */}
            <path
              d="M 444 718 C 482 758, 598 758, 636 718 C 618 776, 578 802, 540 804 C 502 802, 462 776, 444 718 Z"
              fill="#030406"
            />
            {/* Eerie Row of Faint Pale Upper Teeth */}
            <path
              d="M 464 734 C 502 758, 578 758, 616 734 C 604 758, 576 768, 540 770 C 504 768, 476 758, 464 734 Z"
              fill="#CBD5E1"
              opacity="0.62"
            />
            {/* Individual Subtle Tooth Separations */}
            <path
              d="M 494 745 L 492 762 M 516 751 L 516 768 M 540 753 L 540 770 M 564 751 L 564 768 M 586 745 L 588 762"
              stroke="#090B10"
              strokeWidth="2.4"
              opacity="0.72"
            />
            {/* Lower Lip Shadow */}
            <path
              d="M 488 808 Q 540 822 592 808"
              fill="none"
              stroke="#0A0D12"
              strokeWidth="4"
              opacity="0.55"
            />
          </g>

          {/* Foreground Flowing Wispy Hair Strands Partially Veiling Face & Shoulders */}
          <g transform={`translate(${(hairSway * 0.45).toFixed(2)}, 0)`}>
            {/* Left Draped Hair Lock */}
            <path
              d="M 442 406 C 392 485, 376 625, 396 815 C 402 895, 380 995, 352 1085 C 378 1005, 422 905, 424 795 C 424 645, 422 515, 468 418 Z"
              fill="#050608"
            />
            {/* Right Draped Hair Lock */}
            <path
              d="M 638 406 C 688 485, 704 625, 684 815 C 678 895, 700 995, 728 1085 C 702 1005, 658 905, 656 795 C 656 645, 658 515, 612 418 Z"
              fill="#050608"
            />
            {/* Thin Creepy Stray Wisps Crossing Forehead & Left Cheek */}
            <path
              d="M 496 392 C 472 478, 456 545, 464 635 M 586 396 C 618 470, 628 560, 614 662 M 462 412 C 436 510, 434 610, 448 708"
              fill="none"
              stroke="#050608"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M 520 398 C 504 452, 496 495, 492 548 M 566 396 C 584 446, 594 498, 590 546"
              fill="none"
              stroke="#080A0E"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
        </g>
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 2: BACK OVER-THE-SHOULDER (Shot 05 — same crimson trench coat & flowing hair from behind)
  // -------------------------------------------------------------------------
  if (pose === "back-ots") {
    return (
      <g opacity={opacity} transform={transform} style={{ filter: SHADOWS.paperCut }}>
        <defs>
          <linearGradient id="otsCoatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#881318" />
            <stop offset="55%" stopColor="#651015" />
            <stop offset="100%" stopColor="#35080B" />
          </linearGradient>
        </defs>
        <g transform={`translate(0, ${breathY.toFixed(2)})`}>
          {/* Smooth Natural Draped Crimson Coat Shoulders & Sleeves */}
          <path
            d="M 165 1920 C 185 1420, 215 1085, 295 965 C 375 880, 465 855, 540 855 C 615 855, 705 880, 785 965 C 865 1085, 895 1420, 915 1920 Z"
            fill="url(#otsCoatGrad)"
          />
          {/* High Upturned Collar & Back Yoke Seam */}
          <path
            d="M 388 898 C 435 812, 645 812, 692 898 C 640 945, 440 945, 388 898 Z"
            fill="#470A0E"
          />
          <path
            d="M 278 1065 C 420 1125, 660 1125, 802 1065"
            fill="none"
            stroke="#3B080B"
            strokeWidth="7"
            opacity="0.7"
          />
          {/* Draped Vertical Coat Folds */}
          <path
            d="M 355 1130 C 335 1380, 320 1650, 305 1920 M 725 1130 C 745 1380, 760 1650, 775 1920"
            fill="none"
            stroke="#2B0608"
            strokeWidth="8"
            opacity="0.65"
          />
        </g>

        {/* Slightly Tilted Head & Long Flowing Tangled Hair Cascade */}
        <g transform={`translate(540, 680) rotate(${(headTilt * 0.7).toFixed(2)}) translate(-540, -680)`}>
          {/* Subtle Pale Edge of Jaw/Cheek Peeking on Right as She Slightly Turns */}
          <path
            d="M 642 645 C 674 685, 670 742, 636 778 C 625 740, 628 688, 642 645 Z"
            fill="#CBD5E1"
            opacity="0.45"
          />
          {/* Smooth Crown & Long Flowing Strands */}
          <path
            d={`M 392 675 C 394 510, 462 458, 540 458 C 618 458, 686 510, 688 675 C 696 865, ${(738 + hairSway).toFixed(1)} 1120, ${(712 + hairSway).toFixed(1)} 1375 C 642 1300, 595 1365, 540 1320 C 485 1365, 438 1300, ${(368 + hairSway).toFixed(1)} 1375 C ${(342 + hairSway).toFixed(1)} 1120, 384 865, 392 675 Z`}
            fill="#06070A"
          />
          {/* Subtle Hair Sheen Strands */}
          <path
            d="M 468 515 C 455 720, 440 960, 422 1245 M 542 495 C 540 740, 544 980, 536 1275 M 614 515 C 628 720, 642 960, 658 1245"
            fill="none"
            stroke="#1C2230"
            strokeWidth="4"
            opacity="0.55"
          />
        </g>
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 3: SMOOTH SEATED SIDE PROFILE (Shot 08 — fluid silhouette, same coat & flowing hair)
  // -------------------------------------------------------------------------
  if (pose === "side-profile") {
    return (
      <g opacity={opacity} transform={transform} style={{ filter: SHADOWS.paperCut }}>
        <defs>
          <linearGradient id="sideCoatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#991B1B" />
            <stop offset="55%" stopColor="#6D1217" />
            <stop offset="100%" stopColor="#3B080B" />
          </linearGradient>
        </defs>

        <g transform={`translate(0, ${(breathY * 0.7).toFixed(2)})`}>
          {/* Seated Legs & Dark Pleated Skirt */}
          <path
            d="M 435 1135 C 510 1125, 625 1132, 705 1168 C 735 1185, 742 1230, 738 1285 L 728 1580 L 650 1580 L 642 1282 L 420 1265 Z"
            fill="#080A0F"
          />
          {/* Smooth Draped Crimson Trench Coat Torso */}
          <path
            d="M 426 772 C 468 742, 548 748, 592 790 C 618 885, 632 1030, 634 1175 L 408 1175 C 402 1035, 405 885, 426 772 Z"
            fill="url(#sideCoatGrad)"
          />
          {/* Upturned Collar */}
          <path
            d="M 442 762 C 475 722, 545 724, 578 766 C 542 795, 480 795, 442 762 Z"
            fill="#4A0A0E"
          />
          {/* Fluid Draped Sleeve + Slender Pale Hand Resting Motionless on Empty Lap */}
          <path
            d="M 492 818 C 538 820, 566 855, 588 945 C 606 1020, 620 1078, 638 1128 L 580 1142 C 548 1065, 515 975, 484 875 Z"
            fill="#881318"
          />
          {/* Slender Bony Pale Hand & Fingers */}
          <path
            d="M 618 1124 C 655 1118, 692 1124, 718 1142 C 702 1154, 672 1158, 620 1152 Z"
            fill="#CBD5E1"
            opacity="0.78"
          />
        </g>

        {/* Sculpted Side Profile Face & Flowing Hair */}
        <g transform={`translate(515, 635) rotate(${(headTilt * 0.45).toFixed(2)}) translate(-515, -635)`}>
          {/* Smooth Pale Forehead, Delicate Nose, Lips & Chin Facing Right */}
          <path
            d="M 556 565 C 584 576, 594 606, 592 632 L 610 662 C 608 672, 596 675, 588 678 C 594 692, 594 705, 586 715 C 584 734, 568 746, 542 746 L 515 740 L 515 572 Z"
            fill="#CBD5E1"
            opacity="0.72"
          />
          {/* Sunken Side-Profile Eye & Subtle Creepy Upward Smile Corner */}
          <ellipse cx="576" cy="634" rx="13" ry="7" fill="#050608" />
          <circle cx="582" cy="634" r="3" fill={pupilColor} />
          <path d="M 564 706 Q 580 714 590 700" fill="none" stroke="#080A0F" strokeWidth="3.5" strokeLinecap="round" />

          {/* Flowing Dark Hair Cascading Smoothly Over Back & Shoulder */}
          <path
            d={`M 432 638 C 434 535, 502 508, 566 534 C 582 544, 586 562, 578 574 C 542 574, 526 608, 528 660 C 532 758, ${(536 + hairSway * 0.5).toFixed(1)} 885, ${(514 + hairSway * 0.5).toFixed(1)} 1015 C 468 972, 434 995, ${(404 + hairSway * 0.5).toFixed(1)} 1025 C 396 885, 424 755, 432 638 Z`}
            fill="#06070A"
          />
        </g>
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 4: DISTANT GLASS REFLECTION (Shot 07 — ghostly faint mirror of the exact same face/coat)
  // -------------------------------------------------------------------------
  if (pose === "reflection-distant") {
    return (
      <g opacity={opacity} transform={transform}>
        <g transform={`translate(620, 740) scale(0.72) rotate(${headTilt.toFixed(2)}) translate(-540, -640)`}>
          {/* Same Crimson Coat Silhouette */}
          <path
            d="M 270 1320 C 295 1070, 365 940, 445 900 C 500 878, 580 878, 635 900 C 715 940, 785 1070, 810 1320 Z"
            fill="#7F1D1D"
            opacity="0.55"
          />
          {/* Same Flowing Hair */}
          <path
            d="M 374 585 C 380 415, 452 356, 540 356 C 628 356, 700 415, 706 585 L 728 1060 L 352 1060 Z"
            fill="#07080B"
            opacity="0.72"
          />
          {/* Same Gaunt Pale Face */}
          <path
            d="M 540 416 C 618 416, 666 488, 660 586 C 650 710, 588 836, 540 844 C 492 836, 430 710, 420 586 C 414 488, 462 416, 540 416 Z"
            fill="#CBD5E1"
            opacity="0.28"
          />
          {/* Sunken Eyes + Unblinking Pinpoints */}
          <ellipse cx="478" cy="592" rx="34" ry="18" fill="#040507" opacity="0.88" />
          <ellipse cx="602" cy="592" rx="34" ry="18" fill="#040507" opacity="0.88" />
          <circle cx="478" cy="592" r="6" fill={pupilColor} opacity={eyePulse} />
          <circle cx="602" cy="592" r="6" fill={pupilColor} opacity={eyePulse} />
          {/* Faint Wide Sinister Grin */}
          <path
            d="M 454 722 C 494 770, 586 770, 626 722 C 588 790, 492 790, 454 722 Z"
            fill="#040507"
            opacity="0.85"
          />
        </g>
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 5: PHONE MIRROR BESIDE SHOULDER (Shot 23 — leaning toward narrator's ear!)
  // -------------------------------------------------------------------------
  if (pose === "phone-beside") {
    return (
      <g opacity={opacity} transform={transform}>
        <g transform={`translate(710, 820) scale(0.68) rotate(${(-7 + headTilt).toFixed(2)}) translate(-540, -640)`}>
          <RedCoatGhostCharacter pose="front-close" crimsonEyes={true} creepMotion={0.7} />
        </g>
      </g>
    );
  }

  // -------------------------------------------------------------------------
  // POSE 6: MACRO SHOULDER (Shot 09 — bone-dry crimson trench lapel + silky dry hair strands)
  // -------------------------------------------------------------------------
  return (
    <g opacity={opacity} transform={transform} style={{ filter: SHADOWS.paperCut }}>
      <defs>
        <linearGradient id="macroCoatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#991B1B" />
          <stop offset="55%" stopColor="#6D1217" />
          <stop offset="100%" stopColor="#3B080B" />
        </linearGradient>
      </defs>
      {/* Smooth Draped Crimson Trench Coat Shoulder & Lapel */}
      <path
        d="M 546 790 C 685 675, 895 660, 1080 745 L 1080 1920 L 546 1920 Z"
        fill="url(#macroCoatGrad)"
      />
      {/* Tailored Coat Collar & Crisp Lapel Fold */}
      <path
        d="M 546 845 C 680 760, 815 805, 920 915 L 840 1920 L 546 1920 Z"
        fill="#881318"
      />
      <path
        d="M 575 930 C 705 885, 805 940, 865 1045"
        fill="none"
        stroke="#470A0E"
        strokeWidth="8"
        strokeDasharray="12 10"
        opacity="0.72"
      />
      {/* Crisp Bone-Dry Layered Hair Strands Resting Smoothly on Shoulder */}
      <path
        d={`M 735 300 C 712 580, 682 860, ${(646 + hairSway * 0.4).toFixed(1)} 1140 C 708 1110, 748 1135, ${(785 + hairSway * 0.4).toFixed(1)} 1095 C 805 820, 825 560, 848 300 Z`}
        fill="#050608"
      />
      <path
        d={`M 848 300 C 836 600, 814 910, ${(795 + hairSway * 0.5).toFixed(1)} 1220 C 858 1180, 902 1205, ${(935 + hairSway * 0.5).toFixed(1)} 1155 C 948 860, 962 570, 976 300 Z`}
        fill="#080A0F"
      />
      <path
        d="M 785 320 C 765 620, 742 880, 718 1110 M 895 320 C 882 620, 865 920, 855 1175"
        fill="none"
        stroke="#1E2533"
        strokeWidth="3.5"
        opacity="0.55"
      />
    </g>
  );
};
