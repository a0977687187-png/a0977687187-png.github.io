// 熊貓拳聖胖達：綁竹葉頭巾、穿紅色功夫裝的熊貓，背上斜背一根竹棍，武器是自己的拳頭。面向右邊。
import type { JSX } from "react";
import { INK, SVG_SIZE, heroPoseOf, useSvgId, type AvatarProps } from "../avatarKit";
import { HERO_POSE, Limb } from "./heroKit";

const BLACK = "#2d2b38";
const RED = "#e0443c";
const GOLD = "#ffc93a";
const BAMBOO = "#7cc463";
const BAMBOO_DARK = "#4f9a3e";

export function HeroPanda({ mood }: AvatarProps): JSX.Element {
  const fur = useSvgId("pd-fur");
  const pose = heroPoseOf(mood);
  const { arm, hand } = HERO_POSE[pose];
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="熊貓拳聖胖達" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={fur} cx=".4" cy=".35" r=".85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e7e3ee" />
        </radialGradient>
      </defs>

      {/* 背上的竹棍（斜斜的，從身體後面穿出來） */}
      <path d="M30 134L112 26" stroke={INK} strokeWidth="10" strokeLinecap="round" />
      <path d="M30 134L112 26" stroke={BAMBOO} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M33 122l7 5M102 32l7 5" stroke={BAMBOO_DARK} strokeWidth="2.5" strokeLinecap="round" />

      {/* 耳朵（在頭後面） */}
      <circle cx="42" cy="35" r="11" fill={BLACK} stroke={INK} strokeWidth="3" />
      <circle cx="95" cy="33" r="11" fill={BLACK} stroke={INK} strokeWidth="3" />

      {/* 後面的手 */}
      <Limb d="M52 104q-12 8-13 19" color={BLACK} />
      <circle cx="39" cy="124" r="6" fill={BLACK} stroke={INK} strokeWidth="3" />

      {/* 腿與腳掌 */}
      <rect x="54" y="119" width="13" height="16" rx="6" fill={BLACK} stroke={INK} strokeWidth="3" />
      <rect x="73" y="119" width="13" height="16" rx="6" fill={BLACK} stroke={INK} strokeWidth="3" />
      <ellipse cx="60" cy="139" rx="11" ry="6" fill="#1e1c27" stroke={INK} strokeWidth="3" />
      <ellipse cx="80" cy="139" rx="11" ry="6" fill="#1e1c27" stroke={INK} strokeWidth="3" />

      {/* 紅色功夫裝、金色盤扣、黑腰帶 */}
      <path d="M45 98q25-10 50 0l5 26q-30 8-60 0z" fill={RED} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M70 97v20" stroke="#b8302a" strokeWidth="2.5" />
      <path d="M63 105h14M63 111h14" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
      <path d="M44 117q26 7 52 0" stroke={BLACK} strokeWidth="5.5" fill="none" />

      {/* 頭 */}
      <circle cx="68" cy="62" r="34" fill={`url(#${fur})`} stroke={INK} strokeWidth="3.5" />
      <path d="M46 40q10-8 24-9" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".8" />

      {/* 竹葉頭巾：綁帶在左邊飄 */}
      <path d="M36 50q32-14 64 0" stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M36 50q32-14 64 0" stroke={BAMBOO} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M38 49c-8-3-17 0-22 6 7 1 14-1 20-3z" fill={BAMBOO} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M39 53c-7 2-11 8-12 15 5-2 9-6 11-11z" fill={BAMBOO_DARK} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />

      {/* 眼圈（熊貓的黑眼圈裡是白眼睛） */}
      <ellipse cx="57" cy="71" rx="10" ry="12" fill={BLACK} transform="rotate(-22 57 71)" />
      <ellipse cx="87" cy="71" rx="10" ry="12" fill={BLACK} transform="rotate(22 87 71)" />
      {pose === "win" ? (
        <path d="M52 72q5-6 10 0M82 72q5-6 10 0" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
      ) : (
        <>
          <ellipse cx="58" cy="70" rx="4.8" ry={pose === "attack" ? 3.4 : 4.8} fill="#fff" />
          <ellipse cx="86" cy="70" rx="4.8" ry={pose === "attack" ? 3.4 : 4.8} fill="#fff" />
          <circle cx="59" cy="70.5" r="2.6" fill={INK} />
          <circle cx="87" cy="70.5" r="2.6" fill={INK} />
          {pose === "attack" && <path d="M46 56l12 5M98 56l-12 5" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />}
        </>
      )}
      <ellipse cx="48" cy="85" rx="5.5" ry="3.4" fill="#ff9db0" opacity=".6" />
      <ellipse cx="96" cy="85" rx="5.5" ry="3.4" fill="#ff9db0" opacity=".6" />
      <ellipse cx="72" cy="80" rx="4.6" ry="3.3" fill={BLACK} />
      {pose === "idle" ? (
        <path d="M66 85q3 3.4 6 0q3 3.4 6 0" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      ) : (
        <path
          d={pose === "win" ? "M64 85q8 11 16 0z" : "M66 85.5q6 8 12 0z"}
          fill="#c9333b"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      )}

      {/* 前面的手：拳頭（攻擊時拳頭旁有速度線） */}
      <Limb d={arm} color={RED} />
      {pose === "attack" && (
        <path d="M124 90h11M126 98h13M124 106h11" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      )}
      <g transform={`translate(${hand[0]} ${hand[1]})`}>
        <circle r="8.5" fill={BLACK} stroke={INK} strokeWidth="3" />
        <path d="M-4 -2.5q2-2 4 0M0.5 -2.5q2-2 4 0" stroke="#5c5a6a" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}
