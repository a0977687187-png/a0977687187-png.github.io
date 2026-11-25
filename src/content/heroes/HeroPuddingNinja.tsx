// 布丁忍者：戴著布丁造型頭巾（焦糖色頂、卡士達黃身）的白色忍者貓，武器是焦糖手裡劍（面向右邊）。
import type { JSX } from "react";
import { INK, SVG_SIZE, heroPoseOf, useSvgId, type AvatarProps } from "../avatarKit";

const SUIT = "#3a4a86";
const CARAMEL = "#c8782e";
const CARAMEL_DARK = "#a8571f";
const FUR = "#fffaf2";

// 頭巾外形：兩個貓耳的凸起＋圓圓的布丁身，下緣包住下巴
const HOOD =
  "M31 94C27 72 29 52 37 40L42 20L57 31C63 29.5 73 29.5 79 31L95 19L100 40C108 52 110 72 106 94C94 104 43 104 31 94Z";

// 焦糖：蓋住頭巾上半部，下緣有四滴往下流的焦糖（用頭巾外形裁切）
const CARAMEL_TOP =
  "M10 0H130V40H104c0 6-2 10-5 10s-5-4-5-10H84c0 5-2 8-4.5 8s-4.5-3-4.5-8H64c0 7-2.5 11-6 11s-6-4-6-11H44c0 5-2 8-4.5 8s-4.5-3-4.5-8H10Z";

const SHURIKEN = "M0-11L3-3 11 0 3 3 0 11-3 3-11 0-3-3z";

const POSES = {
  idle: { arm: "M86 102Q96 110 101 114", paw: [101, 114], star: "translate(108 106) rotate(20)" },
  attack: { arm: "M86 102Q100 99 113 96", paw: [113, 96], star: null },
  win: { arm: "M86 100Q99 89 100 70", paw: [100, 70], star: "translate(101 56) rotate(8)" },
} as const;

export function HeroPuddingNinja({ mood }: AvatarProps): JSX.Element {
  const fur = useSvgId("pn-fur");
  const custard = useSvgId("pn-custard");
  const hoodClip = useSvgId("pn-hood");
  const pose = heroPoseOf(mood);
  const { arm, paw, star } = POSES[pose];
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="布丁忍者" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={fur} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f1e6d8" />
        </radialGradient>
        <linearGradient id={custard} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe896" />
          <stop offset="1" stopColor="#f5b83c" />
        </linearGradient>
        <clipPath id={hoodClip}>
          <path d={HOOD} />
        </clipPath>
      </defs>
      {/* 尾巴（尾巴尖是焦糖色） */}
      <path d="M50 121c-14 4-27-2-29-14-1-7 3-12 9-12" stroke={INK} strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M50 121c-14 4-27-2-29-14-1-7 3-12 9-12" stroke={FUR} strokeWidth="6.5" strokeLinecap="round" fill="none" />
      <path d="M21.3 104c0-5 3.5-9 8.7-9" stroke={CARAMEL} strokeWidth="6.5" strokeLinecap="round" fill="none" />
      {/* 頭巾綁帶，飄在頭後面 */}
      <path d="M36 60c-9-7-21-7-28-1 8 3 18 5 28 4z" fill={CARAMEL} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M36 66c-7 3-13 10-14 18 7-2 12-8 15-14z" fill={CARAMEL_DARK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {/* 後面的手 */}
      <path d="M52 104q-12 8-13 19" stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M52 104q-12 8-13 19" stroke={SUIT} strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="39" cy="124" r="5.5" fill={`url(#${fur})`} stroke={INK} strokeWidth="3" />
      {/* 腿與忍者足袋 */}
      <rect x="55" y="120" width="12" height="16" rx="5" fill="#2b3769" stroke={INK} strokeWidth="3" />
      <rect x="73" y="120" width="12" height="16" rx="5" fill="#2b3769" stroke={INK} strokeWidth="3" />
      <ellipse cx="61" cy="139" rx="10" ry="6" fill="#1f2a55" stroke={INK} strokeWidth="3" />
      <ellipse cx="81" cy="139" rx="10" ry="6" fill="#1f2a55" stroke={INK} strokeWidth="3" />
      {/* 忍者服：交領＋焦糖腰帶 */}
      <path d="M48 99q22-8 44 0l4 25q-26 7-52 0z" fill={SUIT} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M59 98l11 13 11-13" fill="none" stroke="#dfe6ff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M47 115q23 6 46 0" stroke={CARAMEL} strokeWidth="6" fill="none" />
      <path d="M90 116l9 7-10 1z" fill={CARAMEL} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      {/* 布丁頭巾 */}
      <path d={HOOD} fill={`url(#${custard})`} />
      <g clipPath={`url(#${hoodClip})`}>
        <path d={CARAMEL_TOP} fill={CARAMEL} />
        <path d="M46 34q9-5 20-5" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".45" />
        <path d="M36 66q0-9 6-15" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".55" />
      </g>
      <path d={HOOD} fill="none" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      {/* 臉 */}
      <ellipse cx="72" cy="72" rx="25" ry="19" fill={`url(#${fur})`} stroke={INK} strokeWidth="3" />
      <ellipse cx="55" cy="80" rx="5" ry="3.2" fill="#ff9db0" opacity=".6" />
      <ellipse cx="91" cy="80" rx="5" ry="3.2" fill="#ff9db0" opacity=".6" />
      <path d="M51 76l-9-1.5M51 80l-8 2M93 76l9-1.5M93 80l8 2" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      {pose === "win" ? (
        <path d="M58 72q6-7 12 0M78 72q6-7 12 0" stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      ) : (
        <>
          <ellipse cx="64" cy="70" rx="5" ry={pose === "attack" ? 5.5 : 6.5} fill={INK} />
          <ellipse cx="84" cy="70" rx="5" ry={pose === "attack" ? 5.5 : 6.5} fill={INK} />
          <circle cx="62.3" cy="67.5" r="1.9" fill="#fff" />
          <circle cx="82.3" cy="67.5" r="1.9" fill="#fff" />
        </>
      )}
      {pose === "attack" && <path d="M57 60l11 4M91 60l-11 4" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />}
      <path d="M71 77h6.4l-3.2 3.4z" fill="#ff8fa6" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      {pose === "idle" ? (
        <path d="M68.6 81.5q2.8 3.2 5.6 0q2.8 3.2 5.6 0" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      ) : (
        <path
          d={pose === "win" ? "M67.5 81q6.7 10 13.4 0z" : "M69 81.5q5.2 8 10.4 0z"}
          fill="#c9333b"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {/* 前面的手與焦糖手裡劍（攻擊時手裡劍已經丟出去了） */}
      <path d={arm} stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d={arm} stroke={SUIT} strokeWidth="6" strokeLinecap="round" fill="none" />
      {star && (
        <g transform={star}>
          <path d={SHURIKEN} fill="#d9822b" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <circle r="2.6" fill="#fff3d6" stroke={INK} strokeWidth="1.8" />
        </g>
      )}
      <circle cx={paw[0]} cy={paw[1]} r="6" fill={`url(#${fur})`} stroke={INK} strokeWidth="3" />
    </svg>
  );
}
