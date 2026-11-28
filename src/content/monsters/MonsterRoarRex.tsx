// 大吼霸王龍（亂發脾氣、大吼大叫）：圓滾滾的小暴龍，背上一排黃色尖刺，
// 待機時皺眉張大嘴巴怒吼，頭兩側冒出生氣的白煙。
import type { JSX } from "react";
import { SVG_SIZE, useSvgId, type AvatarProps } from "../avatarKit";
import { MonsterFace, type FaceSpec } from "./MonsterFace";

const LINE = "#5c1d12";

const FACE: FaceSpec = {
  line: LINE,
  eyes: [66, 60, 94, 60],
  eyeR: 9,
  pupil: "#3a120b",
  mouth: [80, 82],
  mouthFill: "#7a1f14",
  tongue: "#ff8d8d",
};

function IdleFace(): JSX.Element {
  return (
    <>
      <path d="M53 47l15 6M107 47l-15 6" stroke={LINE} strokeWidth="4.2" strokeLinecap="round" />
      <ellipse cx="66" cy="61" rx="8.5" ry="7.5" fill="#fff" stroke={LINE} strokeWidth="3" />
      <ellipse cx="94" cy="61" rx="8.5" ry="7.5" fill="#fff" stroke={LINE} strokeWidth="3" />
      <circle cx="67" cy="62" r="4.6" fill="#3a120b" />
      <circle cx="93" cy="62" r="4.6" fill="#3a120b" />
      <circle cx="65.5" cy="60" r="1.6" fill="#fff" />
      <circle cx="91.5" cy="60" r="1.6" fill="#fff" />
      {/* 張大嘴巴怒吼 */}
      <path d="M59 72q21 30 42 0z" fill="#7a1f14" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M63 74l3 5 3-5.4M71 75l3 5 3-5.2M83 75l3 5 3-5.2M91 74l3 5 3-5.4" fill="#fff" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M71 89q9-6 18 0-2 5-9 5t-9-5z" fill="#ff8d8d" />
      {/* 生氣冒煙 */}
      <g fill="#fff" stroke={LINE} strokeWidth="2.4">
        <circle cx="33" cy="40" r="5" />
        <circle cx="26" cy="33" r="3.8" />
        <circle cx="127" cy="40" r="5" />
        <circle cx="134" cy="33" r="3.8" />
      </g>
    </>
  );
}

export function MonsterRoarRex({ mood }: AvatarProps): JSX.Element {
  const body = useSvgId("rex-body");
  return (
    <svg viewBox="0 0 160 140" role="img" aria-label="大吼霸王龍" overflow="visible" {...SVG_SIZE}>
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffa266" />
          <stop offset="1" stopColor="#e2483a" />
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="129" rx="50" ry="7" fill={LINE} opacity=".25" />
      {/* 尾巴（在身體後面） */}
      <path d="M44 106c-16 2-27 10-31 20 10-1 22-4 33-10" fill={`url(#${body})`} stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      {/* 背上的尖刺 */}
      <path d="M50 42l6-15 8 12 8-16 8 16 8-16 8 16 8-12 6 15z" fill="#ffd04d" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      {/* 腳與小爪子 */}
      <ellipse cx="62" cy="123" rx="13" ry="7" fill="#d43f2f" stroke={LINE} strokeWidth="3" />
      <ellipse cx="98" cy="123" rx="13" ry="7" fill="#d43f2f" stroke={LINE} strokeWidth="3" />
      <path d="M53 121l2-4 2 4M59 120l2-4 2 4M95 120l2-4 2 4M101 121l2-4 2 4" fill="#fff" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
      {/* 身體 */}
      <path d="M80 30c30 0 46 22 46 48 0 30-16 46-46 46S34 108 34 78c0-26 16-48 46-48z" fill={`url(#${body})`} stroke={LINE} strokeWidth="3.5" />
      <path d="M48 62c5-14 16-23 30-26" stroke="#ffd2ad" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".75" />
      {/* 肚子 */}
      <ellipse cx="80" cy="102" rx="26" ry="18" fill="#ffe3b8" />
      <path d="M67 96h26M64 103h32M68 110h24" stroke="#f3c48b" strokeWidth="2.5" strokeLinecap="round" />
      {/* 小短手 */}
      <path d="M44 92c-8 2-11 8-7 12 3 2 7 0 9-3" fill={`url(#${body})`} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M116 92c8 2 11 8 7 12-3 2-7 0-9-3" fill={`url(#${body})`} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="51" cy="76" rx="6.5" ry="4" fill="#ff8a6a" opacity=".55" />
      <ellipse cx="109" cy="76" rx="6.5" ry="4" fill="#ff8a6a" opacity=".55" />
      <MonsterFace mood={mood} spec={FACE} idle={<IdleFace />} />
    </svg>
  );
}
