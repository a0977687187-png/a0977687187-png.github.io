// 3C 章魚（3C 成癮）：藍紫色的章魚，一隻觸手黏著發光的手機不放，
// 待機時眼睛被螢幕照成漩渦、嘴巴張成小 o，臉上映著螢幕的藍光。
import type { JSX } from "react";
import { SVG_SIZE, useSvgId, type AvatarProps } from "../avatarKit";
import { MonsterFace, type FaceSpec } from "./MonsterFace";

const LINE = "#23256b";
const BODY_MID = "#7d86f2";
const GLOW = "#8ff0ff";

// 底下五隻捲捲的觸手
const TENTACLES = [
  "M52 98c-10 8-14 18-8 26 4 4 10 2 10-3",
  "M64 106c-4 10-4 18 2 22 4 2 8-1 7-5",
  "M78 108c0 10 2 16 8 18 4 1 7-3 5-6",
  "M94 106c4 9 8 14 14 14 4 0 6-4 3-7",
  "M106 98c10 6 16 14 14 22-1 4-6 5-8 1",
];

const FACE: FaceSpec = {
  line: LINE,
  eyes: [66, 68, 94, 68],
  eyeR: 10,
  pupil: "#1b1d55",
  mouth: [80, 88],
  mouthFill: "#1b1d55",
  tongue: "#ff8daa",
};

function IdleFace(): JSX.Element {
  // 漩渦眼：用三段半圓接成的螺旋
  const spiral = (cx: number, cy: number) =>
    `M${cx} ${cy}m-1.2 0a1.2 1.2 0 1 1 2.4 0a3.6 3.6 0 1 1-7.2 0a6 6 0 1 1 12 0`;
  return (
    <>
      <ellipse cx="90" cy="72" rx="28" ry="22" fill={GLOW} opacity=".2" />
      <circle cx="66" cy="68" r="10" fill="#fff" stroke={LINE} strokeWidth="3" />
      <circle cx="94" cy="68" r="10" fill="#fff" stroke={LINE} strokeWidth="3" />
      <path d={spiral(66, 68)} stroke={LINE} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d={spiral(94, 68)} stroke={LINE} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <ellipse cx="80" cy="88" rx="4" ry="5" fill="#1b1d55" stroke={LINE} strokeWidth="2" />
    </>
  );
}

export function Monster3cOctopus({ mood }: AvatarProps): JSX.Element {
  const body = useSvgId("octo-body");
  const screen = useSvgId("octo-screen");
  return (
    <svg viewBox="0 0 160 140" role="img" aria-label="3C 章魚" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={body} cx=".4" cy=".3" r=".85">
          <stop offset="0" stopColor="#b9c2ff" />
          <stop offset="1" stopColor="#5d63e6" />
        </radialGradient>
        <linearGradient id={screen} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d4fdff" />
          <stop offset="1" stopColor="#5ad1ff" />
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="130" rx="52" ry="7" fill={LINE} opacity=".25" />
      {/* 觸手（在頭後面） */}
      {TENTACLES.map((d) => (
        <g key={d}>
          <path d={d} stroke={LINE} strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d={d} stroke={BODY_MID} strokeWidth="7.5" strokeLinecap="round" fill="none" />
        </g>
      ))}
      <g fill="#e0e5ff">
        <circle cx="47" cy="112" r="1.8" />
        <circle cx="63" cy="118" r="1.8" />
        <circle cx="81" cy="119" r="1.8" />
        <circle cx="99" cy="116" r="1.8" />
        <circle cx="116" cy="110" r="1.8" />
      </g>
      {/* 頭 */}
      <path d="M80 24c30 0 44 22 44 48 0 22-16 38-44 38S36 94 36 72c0-26 14-48 44-48z" fill={`url(#${body})`} stroke={LINE} strokeWidth="3.5" />
      <path d="M52 52c4-12 14-20 26-22" stroke="#e3e7ff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".8" />
      <g fill="#c9d2ff" opacity=".7">
        <circle cx="104" cy="44" r="5" />
        <circle cx="94" cy="32" r="3" />
        <circle cx="58" cy="40" r="3.4" />
      </g>
      <ellipse cx="52" cy="84" rx="6.5" ry="4" fill="#ff8daa" opacity=".45" />
      <ellipse cx="108" cy="84" rx="6.5" ry="4" fill="#ff8daa" opacity=".45" />
      {/* 黏著手機的觸手與發光的手機 */}
      <path d="M116 64 L98 72 L98 76 L118 74z" fill={GLOW} opacity=".25" />
      <g transform="translate(132 50) rotate(-12)">
        <rect x="-11" y="-18" width="22" height="36" rx="4.5" fill="#2b2f4a" stroke={LINE} strokeWidth="3" />
        <rect x="-8" y="-14" width="16" height="25" rx="2.5" fill={`url(#${screen})`} />
        <rect x="-5" y="-10" width="4" height="4" rx="1" fill="#ff8daa" />
        <rect x="1" y="-10" width="4" height="4" rx="1" fill="#ffd66b" />
        <rect x="-5" y="-4" width="4" height="4" rx="1" fill="#7ee08a" />
        <rect x="1" y="-4" width="4" height="4" rx="1" fill="#b39dff" />
        <circle cx="0" cy="14.5" r="1.6" fill="#5c6386" />
      </g>
      <path d="M112 86c10-2 18-8 22-18" stroke={LINE} strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M112 86c10-2 18-8 22-18" stroke={BODY_MID} strokeWidth="7.5" strokeLinecap="round" fill="none" />
      <MonsterFace mood={mood} spec={FACE} idle={<IdleFace />} />
    </svg>
  );
}
