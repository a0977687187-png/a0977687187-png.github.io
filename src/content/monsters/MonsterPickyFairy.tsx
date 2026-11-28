// 挑食妖精（挑食）：粉紅色的圓滾滾小妖精，頭上兩根觸角頂著綠豆，
// 一手用叉子把花椰菜舉得遠遠的，待機時撇過頭、吐舌頭「噁～」。
import type { JSX } from "react";
import { SVG_SIZE, useSvgId, type AvatarProps } from "../avatarKit";
import { MonsterFace, type FaceSpec } from "./MonsterFace";

const LINE = "#6b2450";
const WING = "#d8fff3";
const PEA = "#7bd36b";

const FACE: FaceSpec = {
  line: LINE,
  eyes: [68, 74, 92, 74],
  eyeR: 9,
  pupil: "#3d1230",
  mouth: [80, 94],
  mouthFill: "#5a1a40",
  tongue: "#ff7f9f",
};

function IdleFace(): JSX.Element {
  return (
    <>
      {/* 撇過頭不想看花椰菜：眼珠往左、眼皮半垂 */}
      <circle cx="68" cy="74" r="9" fill="#fff" stroke={LINE} strokeWidth="3" />
      <circle cx="92" cy="74" r="9" fill="#fff" stroke={LINE} strokeWidth="3" />
      <circle cx="64.5" cy="76" r="4.6" fill="#3d1230" />
      <circle cx="88.5" cy="76" r="4.6" fill="#3d1230" />
      <path d="M59 74a9 9 0 0 1 18 0q-9 3-18 0z" fill="#f29ac8" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M83 74a9 9 0 0 1 18 0q-9 3-18 0z" fill="#f29ac8" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M57 61l11 3M103 61l-11 3" stroke={LINE} strokeWidth="3.4" strokeLinecap="round" />
      {/* 吐舌頭「噁～」 */}
      <path d="M71 91q9 5 18 0" stroke={LINE} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <path d="M77 93q0 9 5.5 9t4.5-8" fill="#ff7f9f" stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
    </>
  );
}

export function MonsterPickyFairy({ mood }: AvatarProps): JSX.Element {
  const body = useSvgId("fairy-body");
  return (
    <svg viewBox="0 0 160 140" role="img" aria-label="挑食妖精" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={body} cx=".4" cy=".32" r=".85">
          <stop offset="0" stopColor="#ffe0f2" />
          <stop offset="1" stopColor="#f08cc4" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="130" rx="34" ry="6" fill={LINE} opacity=".22" />
      {/* 翅膀（在身體後面） */}
      <g fill={WING} stroke={LINE} strokeWidth="2.6" strokeLinejoin="round" opacity=".95">
        <path d="M50 70c-26-20-44-8-40 10 3 14 22 18 40 4z" />
        <path d="M52 86c-18 2-28 14-22 24 8 8 22 0 26-12z" />
        <path d="M110 70c26-20 44-8 40 10-3 14-22 18-40 4z" />
        <path d="M108 86c18 2 28 14 22 24-8 8-22 0-26-12z" />
      </g>
      <path d="M44 74c-10-6-20-8-26-4M116 74c10-6 20-8 26-4" stroke="#8fdcc4" strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* 觸角頂著綠豆 */}
      <path d="M70 40c-4-12-12-18-20-18M90 40c4-12 12-18 20-18" stroke={LINE} strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="50" cy="22" r="5.5" fill={PEA} stroke={LINE} strokeWidth="2.5" />
      <circle cx="110" cy="22" r="5.5" fill={PEA} stroke={LINE} strokeWidth="2.5" />
      {/* 小腳 */}
      <ellipse cx="68" cy="121" rx="8" ry="5" fill="#e06fae" stroke={LINE} strokeWidth="2.8" />
      <ellipse cx="92" cy="121" rx="8" ry="5" fill="#e06fae" stroke={LINE} strokeWidth="2.8" />
      {/* 身體 */}
      <path d="M80 36c24 0 38 20 38 44 0 26-16 42-38 42S42 106 42 80c0-24 14-44 38-44z" fill={`url(#${body})`} stroke={LINE} strokeWidth="3.5" />
      <path d="M54 62c4-11 13-18 24-20" stroke="#fff3fa" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".85" />
      <ellipse cx="55" cy="88" rx="6.5" ry="4" fill="#ff6fa3" opacity=".45" />
      <ellipse cx="105" cy="88" rx="6.5" ry="4" fill="#ff6fa3" opacity=".45" />
      {/* 舉得遠遠的叉子和花椰菜 */}
      <path d="M115 90q10-3 15-12" stroke={LINE} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M115 90q10-3 15-12" stroke="#f6a8d2" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M130 78L139 57" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
      <path d="M130 78L139 57" stroke="#dfe6ef" strokeWidth="2.4" strokeLinecap="round" />
      <g fill="#5cb84a" stroke="#2a6b22" strokeWidth="2.4">
        <circle cx="137" cy="50" r="6.5" />
        <circle cx="146" cy="48" r="6" />
        <circle cx="141" cy="41" r="6.5" />
      </g>
      <circle cx="130.5" cy="77.5" r="4.6" fill="#ffd6ec" stroke={LINE} strokeWidth="2.6" />
      {/* 另一隻手插腰 */}
      <path d="M45 92q-9 2-10 10" stroke={LINE} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M45 92q-9 2-10 10" stroke="#f6a8d2" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      {/* 妖精粉 */}
      <path d="M24 48l1.5-4 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5zM132 104l1.2-3 1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2z" fill="#fff6a8" stroke={LINE} strokeWidth="1.2" />
      <MonsterFace mood={mood} spec={FACE} idle={<IdleFace />} />
    </svg>
  );
}
