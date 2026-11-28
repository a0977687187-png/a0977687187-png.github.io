// 夜貓蝙蝠（不肯睡覺）：紫色的圓蝙蝠，張開翅膀、周圍有星星，
// 待機時眼睛睜得又圓又亮、咧嘴露出兩顆小尖牙，一點都不想睡。
import type { JSX } from "react";
import { SVG_SIZE, useSvgId, type AvatarProps } from "../avatarKit";
import { MonsterFace, type FaceSpec } from "./MonsterFace";

const LINE = "#1e1745";
const WING = "#4b3a8f";
const STAR = "M0-4L1.2-1.2 4 0 1.2 1.2 0 4-1.2 1.2-4 0-1.2-1.2z";

const FACE: FaceSpec = {
  line: LINE,
  eyes: [66, 70, 94, 70],
  eyeR: 11,
  pupil: "#1e1745",
  mouth: [80, 93],
  mouthFill: "#3b1d55",
  tongue: "#ff8daa",
};

function IdleFace(): JSX.Element {
  return (
    <>
      {/* 睜得圓滾滾、一點都不睏的大眼睛 */}
      <circle cx="66" cy="70" r="12" fill="#fff" stroke={LINE} strokeWidth="3" />
      <circle cx="94" cy="70" r="12" fill="#fff" stroke={LINE} strokeWidth="3" />
      <circle cx="66" cy="70" r="4.2" fill="#1e1745" />
      <circle cx="94" cy="70" r="4.2" fill="#1e1745" />
      <circle cx="64.6" cy="68.6" r="1.6" fill="#fff" />
      <circle cx="92.6" cy="68.6" r="1.6" fill="#fff" />
      <path d="M54 54l10 2M106 54l-10 2" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
      {/* 咧嘴笑和小尖牙 */}
      <path d="M65 89q15 17 30 0z" fill="#3b1d55" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M69 90l2.5 5 2.5-5.4M86 90.6l2.5 5 2.5-5" fill="#fff" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    </>
  );
}

export function MonsterNightBat({ mood }: AvatarProps): JSX.Element {
  const body = useSvgId("bat-body");
  return (
    <svg viewBox="0 0 160 140" role="img" aria-label="夜貓蝙蝠" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={body} cx=".4" cy=".3" r=".85">
          <stop offset="0" stopColor="#b9a6f6" />
          <stop offset="1" stopColor="#5a45ad" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="130" rx="44" ry="7" fill={LINE} opacity=".25" />
      {/* 夜空的小星星 */}
      <g fill="#ffe28c" stroke={LINE} strokeWidth="1">
        <path d={STAR} transform="translate(22 30)" />
        <path d={STAR} transform="translate(140 24) scale(.8)" />
        <path d={STAR} transform="translate(148 60) scale(.6)" />
      </g>
      {/* 翅膀（在身體後面） */}
      <path d="M48 78C30 60 12 62 4 76c8 0 12 4 14 10 6-4 12-2 14 4 6-4 12-2 16 4z" fill={WING} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M112 78c18-18 36-16 44-2-8 0-12 4-14 10-6-4-12-2-14 4-6-4-12-2-16 4z" fill={WING} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M44 80L18 72M44 84L26 86M116 80l26-8M116 84l18 2" stroke="#7a68c4" strokeWidth="2" strokeLinecap="round" />
      {/* 耳朵 */}
      <path d="M56 44l-8-26 22 14z" fill={`url(#${body})`} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M57 40l-5-14 11 8z" fill="#ff9fc4" />
      <path d="M104 44l8-26-22 14z" fill={`url(#${body})`} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M103 40l5-14-11 8z" fill="#ff9fc4" />
      {/* 小腳爪 */}
      <path d="M66 123l3 5 3-5 3 5 3-5M82 123l3 5 3-5 3 5 3-5" stroke={LINE} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" fill="none" />
      {/* 身體 */}
      <path d="M80 32c26 0 40 20 40 46 0 26-16 44-40 44S40 104 40 78c0-26 14-46 40-46z" fill={`url(#${body})`} stroke={LINE} strokeWidth="3.5" />
      <path d="M54 58c4-12 13-19 25-21" stroke="#e2d9ff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".75" />
      <ellipse cx="80" cy="102" rx="20" ry="15" fill="#cdbdfc" opacity=".8" />
      <ellipse cx="52" cy="86" rx="6.5" ry="4" fill="#ff8daa" opacity=".5" />
      <ellipse cx="108" cy="86" rx="6.5" ry="4" fill="#ff8daa" opacity=".5" />
      <MonsterFace mood={mood} spec={FACE} idle={<IdleFace />} />
    </svg>
  );
}
