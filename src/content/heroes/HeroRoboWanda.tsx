// 機器狗汪答：圓滾滾的藍色機器狗。垂垂的金屬耳朵、天線、顯示螢幕眼睛、往前凸的狗鼻子，
// 拳頭是會噴火的火箭拳（面向右邊）。
import type { JSX } from "react";
import { INK, SVG_SIZE, heroPoseOf, useSvgId, type AvatarProps } from "../avatarKit";

const METAL = "#3f86e6";
const METAL_DARK = "#2c63b8";
const LED = "#7ff0ff";

const POSES = {
  idle: { arm: "M88 103Q98 110 102 114", fist: [103, 115], r: 8 },
  attack: { arm: "M88 102Q101 100 111 98", fist: [114, 97], r: 9.5 },
  win: { arm: "M88 100Q100 92 101 74", fist: [101, 70], r: 8 },
} as const;

export function HeroRoboWanda({ mood }: AvatarProps): JSX.Element {
  const shell = useSvgId("rw-shell");
  const pose = heroPoseOf(mood);
  const { arm, fist, r } = POSES[pose];
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="機器狗汪答" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={shell} cx=".38" cy=".3" r=".85">
          <stop offset="0" stopColor="#8cc4ff" />
          <stop offset=".55" stopColor="#4f9bf0" />
          <stop offset="1" stopColor="#3477d6" />
        </radialGradient>
      </defs>
      {/* 天線尾巴 */}
      <path d="M50 118q-14-2-18-16" stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M50 118q-14-2-18-16" stroke={METAL_DARK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <circle cx="31" cy="100" r="6" fill="#ffc93a" stroke={INK} strokeWidth="3" />
      {/* 後面的手 */}
      <path d="M50 104q-10 8-11 18" stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M50 104q-10 8-11 18" stroke={METAL} strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="39" cy="123" r="6.5" fill={METAL_DARK} stroke={INK} strokeWidth="3" />
      {/* 短短的腿 */}
      <rect x="54" y="121" width="14" height="15" rx="5" fill={METAL} stroke={INK} strokeWidth="3" />
      <rect x="73" y="121" width="14" height="15" rx="5" fill={METAL} stroke={INK} strokeWidth="3" />
      <ellipse cx="61" cy="139" rx="11" ry="6" fill={METAL_DARK} stroke={INK} strokeWidth="3" />
      <ellipse cx="81" cy="139" rx="11" ry="6" fill={METAL_DARK} stroke={INK} strokeWidth="3" />
      {/* 圓滾滾的身體、骨頭面板、螺絲 */}
      <path d="M45 101q25-11 50 0l3 22q-28 9-56 0z" fill={`url(#${shell})`} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="58" y="107" width="26" height="16" rx="6" fill="#fff6d8" stroke={INK} strokeWidth="2.5" />
      <g fill="#ffc93a" stroke={INK} strokeWidth="1.6">
        <circle cx="64.5" cy="112.6" r="2.6" />
        <circle cx="64.5" cy="117.4" r="2.6" />
        <circle cx="77.5" cy="112.6" r="2.6" />
        <circle cx="77.5" cy="117.4" r="2.6" />
      </g>
      <rect x="64" y="112.6" width="14" height="4.8" fill="#ffc93a" />
      <circle cx="51" cy="110" r="1.8" fill={METAL_DARK} />
      <circle cx="91" cy="110" r="1.8" fill={METAL_DARK} />
      {/* 項圈 */}
      <path d="M50 100q20 8 40 0" stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M50 100q20 8 40 0" stroke="#ffc93a" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      {/* 天線（勝利時燈號變黃） */}
      <path d="M68 30V17" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="68" cy="13" r="5" fill={pose === "win" ? "#ffd84a" : "#ff6b5b"} stroke={INK} strokeWidth="2.6" />
      {/* 頭 */}
      <path
        d="M34 66C34 42 48 28 68 28C88 28 102 42 102 66C102 84 90 94 68 94C46 94 34 84 34 66Z"
        fill={`url(#${shell})`}
        stroke={INK}
        strokeWidth="3.5"
      />
      <path d="M44 46q8-10 20-12" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".6" />
      {/* 垂垂的金屬耳朵＋螺絲 */}
      <path d="M42 38C30 38 24 52 27 66C29 74 37 74 40 66C42 58 43 48 46 42Z" fill={METAL_DARK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M94 38C106 38 112 52 109 66C107 74 99 74 96 66C94 58 93 48 90 42Z" fill={METAL_DARK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="44" cy="42" r="2.6" fill="#ffc93a" stroke={INK} strokeWidth="1.5" />
      <circle cx="92" cy="42" r="2.6" fill="#ffc93a" stroke={INK} strokeWidth="1.5" />
      {/* 螢幕眼睛 */}
      <rect x="44" y="50" width="54" height="22" rx="11" fill={INK} />
      <path d="M51 54h12" stroke="#5c7bb5" strokeWidth="2.4" strokeLinecap="round" />
      {pose === "win" ? (
        <path d="M56 65q6-8 12 0M76 65q6-8 12 0" stroke={LED} strokeWidth="4" strokeLinecap="round" fill="none" />
      ) : pose === "attack" ? (
        <>
          <path d="M55 56l11 4M89 56l-11 4" stroke="#ff6b5b" strokeWidth="3.4" strokeLinecap="round" />
          <ellipse cx="62" cy="64" rx="5" ry="3.4" fill={LED} />
          <ellipse cx="82" cy="64" rx="5" ry="3.4" fill={LED} />
        </>
      ) : (
        <>
          <rect x="57.5" y="55.5" width="9" height="11" rx="4.5" fill={LED} />
          <rect x="77.5" y="55.5" width="9" height="11" rx="4.5" fill={LED} />
          <circle cx="60" cy="58.5" r="1.6" fill="#fff" />
          <circle cx="80" cy="58.5" r="1.6" fill="#fff" />
        </>
      )}
      {/* 臉頰燈與狗鼻子 */}
      <circle cx="47" cy="80" r="3.8" fill="#ff8fb0" opacity=".75" />
      <ellipse cx="84" cy="82" rx="15" ry="9.5" fill="#e3f1ff" stroke={INK} strokeWidth="3" />
      <ellipse cx="95" cy="78.5" rx="4.6" ry="3.6" fill={INK} />
      <circle cx="93.6" cy="77.4" r="1.2" fill="#fff" />
      {pose === "idle" ? (
        <path d="M83 85q5 4 10 0" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      ) : (
        <path
          d={pose === "win" ? "M81 84q6.5 9 13 0z" : "M82.5 84.5q5 7 10 0z"}
          fill="#c9333b"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {/* 前面的手與火箭拳 */}
      <path d={arm} stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d={arm} stroke={METAL} strokeWidth="6" strokeLinecap="round" fill="none" />
      {pose === "attack" && (
        <g>
          <path d="M104 96c-7-6-16-6-22-1 6 1 9 3 9 5-5 0-8 2-10 5 9 2 17-1 23-6z" fill="#ff9f1c" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M103 97c-4-3-9-3-13 0 4 1 6 2 6 3-3 0-5 1-6 3 5 1 10-1 13-3z" fill="#ffe066" />
        </g>
      )}
      <circle cx={fist[0]} cy={fist[1]} r={r} fill={METAL_DARK} stroke={INK} strokeWidth="3" />
      <path
        d={`M${fist[0] - r * 0.45} ${fist[1] - r * 0.35}h${r * 0.9}`}
        stroke="#8cc4ff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <ellipse cx={fist[0] - r * 0.85} cy={fist[1]} rx="2.4" ry={r * 0.7} fill="#ffc93a" stroke={INK} strokeWidth="2" />
    </svg>
  );
}
