// 搗蛋菌菌怪（不洗手、不刷牙）：一顆綠色細菌，身上長滿小圓頭觸角，
// 待機時眼睛斜斜偷看、挑一邊眉毛壞笑，露出一顆小尖牙。
import type { JSX } from "react";
import { SVG_SIZE, useSvgId, type AvatarProps } from "../avatarKit";
import { MonsterFace, type FaceSpec } from "./MonsterFace";

const LINE = "#1f5a1c";

// 觸角：[根部 x, y, 末端 x, y, 圓球 x, y]，以身體中心 (80, 80) 往外放射
const KNOBS: Array<[number, number, number, number, number, number]> = [
  [42.8, 72.1, 27.2, 68.8, 23.3, 67.9],
  [56.6, 50.1, 46.7, 37.4, 44.3, 34.3],
  [80, 42, 80, 26, 80, 22],
  [103.4, 50.1, 113.3, 37.4, 115.7, 34.3],
  [117.2, 72.1, 132.8, 68.8, 136.7, 67.9],
  [117.2, 87.9, 132.8, 91.2, 136.7, 92.1],
  [42.8, 87.9, 27.2, 91.2, 23.3, 92.1],
];

const FACE: FaceSpec = {
  line: LINE,
  eyes: [65, 78, 95, 78],
  eyeR: 11,
  pupil: "#173d14",
  mouth: [80, 99],
  mouthFill: "#173d14",
  tongue: "#ff8d8d",
};

function IdleFace(): JSX.Element {
  return (
    <>
      <circle cx="65" cy="78" r="11" fill="#fff" stroke={LINE} strokeWidth="3" />
      <circle cx="95" cy="78" r="11" fill="#fff" stroke={LINE} strokeWidth="3" />
      <circle cx="68.5" cy="80" r="5.6" fill="#173d14" />
      <circle cx="98.5" cy="80" r="5.6" fill="#173d14" />
      <circle cx="66.5" cy="77.5" r="1.9" fill="#fff" />
      <circle cx="96.5" cy="77.5" r="1.9" fill="#fff" />
      {/* 一邊挑眉、一邊壓低：準備搗蛋的表情 */}
      <path d="M54 63q8-7 19-3" stroke={LINE} strokeWidth="3.6" strokeLinecap="round" fill="none" />
      <path d="M87 66q9-1 17 3" stroke={LINE} strokeWidth="3.6" strokeLinecap="round" fill="none" />
      <path d="M64 95q16 13 33-2" stroke={LINE} strokeWidth="3.6" strokeLinecap="round" fill="none" />
      <path d="M86 99.5l3 6.5 3-7.2" fill="#fff" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
    </>
  );
}

export function MonsterGermTrouble({ mood }: AvatarProps): JSX.Element {
  const body = useSvgId("germ-body");
  return (
    <svg viewBox="0 0 160 140" role="img" aria-label="搗蛋菌菌怪" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={body} cx=".4" cy=".32" r=".8">
          <stop offset="0" stopColor="#c8f78e" />
          <stop offset="1" stopColor="#5cbf3c" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="129" rx="48" ry="7" fill={LINE} opacity=".25" />
      {/* 觸角（在身體後面） */}
      {KNOBS.map(([x1, y1, x2, y2, bx, by], i) => (
        <g key={i}>
          <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={LINE} strokeWidth="9" strokeLinecap="round" />
          <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="#7fd35a" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx={bx} cy={by} r="6.2" fill="#e2ffa8" stroke={LINE} strokeWidth="3" />
        </g>
      ))}
      {/* 小腳 */}
      <ellipse cx="64" cy="122" rx="12" ry="6.5" fill="#4aa332" stroke={LINE} strokeWidth="3" />
      <ellipse cx="96" cy="122" rx="12" ry="6.5" fill="#4aa332" stroke={LINE} strokeWidth="3" />
      {/* 身體 */}
      <circle cx="80" cy="80" r="42" fill={`url(#${body})`} stroke={LINE} strokeWidth="3.5" />
      <path d="M52 64c4-12 14-20 26-22" stroke="#eaffc0" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".8" />
      <g fill="#3f9a2b" opacity=".45">
        <circle cx="111" cy="69" r="5" />
        <circle cx="105" cy="105" r="4" />
        <circle cx="52" cy="102" r="3.5" />
        <circle cx="117" cy="88" r="2.6" />
      </g>
      <ellipse cx="51" cy="93" rx="7" ry="4.5" fill="#ff9d86" opacity=".5" />
      <ellipse cx="109" cy="93" rx="7" ry="4.5" fill="#ff9d86" opacity=".5" />
      <MonsterFace mood={mood} spec={FACE} idle={<IdleFace />} />
    </svg>
  );
}
