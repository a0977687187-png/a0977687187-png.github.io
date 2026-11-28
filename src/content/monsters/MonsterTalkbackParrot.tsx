// 頂嘴鸚鵡王（頂嘴、不禮貌）：圓滾滾的綠鸚鵡，頭上三根彩色羽冠、兩隻翅膀插腰，
// 待機時半瞇著眼、張著大鳥嘴頂嘴，旁邊冒出「哼！」的對話框。
import type { JSX } from "react";
import { SVG_SIZE, useSvgId, type AvatarProps } from "../avatarKit";
import { MonsterFace, type FaceSpec } from "./MonsterFace";

const LINE = "#1d4d24";

const FACE: FaceSpec = {
  line: LINE,
  eyes: [66, 64, 94, 64],
  eyeR: 8,
  pupil: "#14361a",
  mouth: [80, 88],
  mouthFill: "#14361a",
  tongue: "#ff8d8d",
  beak: true, // 有鳥嘴，不另外畫嘴巴
};

function IdleFace(): JSX.Element {
  return (
    <>
      {/* 半瞇眼、一邊挑眉：很不服氣 */}
      <circle cx="66" cy="64" r="8" fill="#fff" stroke={LINE} strokeWidth="2.8" />
      <circle cx="94" cy="64" r="8" fill="#fff" stroke={LINE} strokeWidth="2.8" />
      <circle cx="67" cy="66" r="4" fill="#14361a" />
      <circle cx="93" cy="66" r="4" fill="#14361a" />
      <path d="M58 63a8 8 0 0 1 16 0zM86 63a8 8 0 0 1 16 0z" fill="#3fae4c" stroke={LINE} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M86 50q8-5 16 0" stroke={LINE} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      {/* 張開的下鳥嘴（正在頂嘴） */}
      <path d="M72 86q8 10 16 0q-2 7-8 8q-6-1-8-8z" fill="#ff8a1f" stroke={LINE} strokeWidth="2.6" strokeLinejoin="round" />
      {/* 「哼！」對話框 */}
      <path d="M114 4h32a10 10 0 0 1 10 10v6a10 10 0 0 1-10 10h-22l-10 8 2-8a10 10 0 0 1-12-10v-6a10 10 0 0 1 10-10z" fill="#fff" stroke={LINE} strokeWidth="2.4" strokeLinejoin="round" />
      <text x="130" y="23" textAnchor="middle" fontSize="13" fill={LINE} fontFamily="Huninn, 'PingFang TC', sans-serif">
        哼！
      </text>
    </>
  );
}

export function MonsterTalkbackParrot({ mood }: AvatarProps): JSX.Element {
  const body = useSvgId("parrot-body");
  return (
    <svg viewBox="0 0 160 140" role="img" aria-label="頂嘴鸚鵡王" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={body} cx=".4" cy=".3" r=".85">
          <stop offset="0" stopColor="#b2f08a" />
          <stop offset="1" stopColor="#3fae4c" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="130" rx="46" ry="7" fill={LINE} opacity=".25" />
      {/* 尾羽（在身體後面） */}
      <path d="M50 110c-14 8-22 16-24 25 10-2 20-8 28-16" fill="#3a95dc" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M57 115c-8 10-10 18-8 24 6-4 10-12 12-20" fill="#ef4a4f" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      {/* 羽冠 */}
      <path d="M66 32c-10-8-14-18-10-24 4 8 8 14 14 20z" fill="#3a95dc" stroke={LINE} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M74 30c-6-14-2-24 6-28 0 10 2 18 4 26z" fill="#ef4a4f" stroke={LINE} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M84 30c2-14 10-22 18-22-4 8-8 16-12 24z" fill="#ffc93a" stroke={LINE} strokeWidth="2.6" strokeLinejoin="round" />
      {/* 爪子 */}
      <path d="M58 126h16M62 126l-2 5M66 126v5M70 126l2 5M86 126h16M90 126l-2 5M94 126v5M98 126l2 5" stroke="#ff8a1f" strokeWidth="3" strokeLinecap="round" />
      {/* 身體 */}
      <path d="M80 30c28 0 42 22 42 48 0 28-16 46-42 46S38 106 38 78c0-26 14-48 42-48z" fill={`url(#${body})`} stroke={LINE} strokeWidth="3.5" />
      <path d="M52 56c5-12 14-19 26-21" stroke="#e6ffd6" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".8" />
      <ellipse cx="80" cy="102" rx="22" ry="17" fill="#fff3a0" />
      {/* 插腰的翅膀 */}
      <path d="M42 78c-10 8-12 24-4 34 6-2 10-8 12-14" fill="#2f9a3e" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M118 78c10 8 12 24 4 34-6-2-10-8-12-14" fill="#2f9a3e" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      {/* 眼睛周圍的白色斑 */}
      <ellipse cx="66" cy="64" rx="13" ry="12" fill="#fff" />
      <ellipse cx="94" cy="64" rx="13" ry="12" fill="#fff" />
      <ellipse cx="52" cy="80" rx="5.5" ry="3.5" fill="#ff8d8d" opacity=".5" />
      <ellipse cx="108" cy="80" rx="5.5" ry="3.5" fill="#ff8d8d" opacity=".5" />
      {/* 上鳥嘴 */}
      <path d="M70 75q10-10 20 0q-2 10-10 14q-8-4-10-14z" fill="#ffb02e" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <MonsterFace mood={mood} spec={FACE} idle={<IdleFace />} />
    </svg>
  );
}
