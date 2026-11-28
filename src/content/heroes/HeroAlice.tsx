// 皇家琴劍士愛麗絲：金色長髮、戴小皇冠、穿粉紅洋裝的劍士，細劍的護手是一把金色豎琴的形狀，
// 揮劍時會奏出音符（招式「音波聖劍破」）。面向右邊。
import type { JSX } from "react";
import { INK, SVG_SIZE, heroPoseOf, useSvgId, type AvatarProps } from "../avatarKit";
import { BackArm, HERO_POSE, KidFace, Legs, Limb, SKIN_STOPS } from "./heroKit";

const DRESS = "#ff8fb8";
const DRESS_DARK = "#e9649c";
const GOLD = "#ffc93a";
const GEM = "#ff5d9e";

export function HeroAlice({ mood }: AvatarProps): JSX.Element {
  const skin = useSvgId("al-skin");
  const hair = useSvgId("al-hair");
  const dress = useSvgId("al-dress");
  const blade = useSvgId("al-blade");
  const pose = heroPoseOf(mood);
  const { arm, weapon } = HERO_POSE[pose];
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="皇家琴劍士愛麗絲" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={skin} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor={SKIN_STOPS[0]} />
          <stop offset="1" stopColor={SKIN_STOPS[1]} />
        </radialGradient>
        <linearGradient id={hair} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe28c" />
          <stop offset="1" stopColor="#f2b53a" />
        </linearGradient>
        <linearGradient id={dress} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={DRESS} />
          <stop offset="1" stopColor={DRESS_DARK} />
        </linearGradient>
        <linearGradient id={blade} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#b9c6d6" />
        </linearGradient>
      </defs>

      {/* 背後的長髮 */}
      <path d="M36 48c-9 18-11 44-3 64 4 10 14 13 22 8l2-38-6-30z" fill={`url(#${hair})`} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M98 52c7 14 7 32 1 46-4 6-10 6-14 2l2-34z" fill={`url(#${hair})`} stroke={INK} strokeWidth="3" strokeLinejoin="round" />

      <BackArm sleeve={DRESS} skin={`url(#${skin})`} />
      <Legs pants="#f6f0ff" shoes="#d94f8a" />

      {/* 洋裝：蓬裙、金色裙襬、白領子、胸前蝴蝶結 */}
      <path d="M50 97q20-8 40 0l13 31q-33 9-66 0z" fill={`url(#${dress})`} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M40 124q30 8 60 0" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M56 96q14 9 28 0l-3 8q-11 6-22 0z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M70 106l-8-5v10zM70 106l8-5v10z" fill={GEM} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="70" cy="106" r="2.6" fill={GOLD} stroke={INK} strokeWidth="1.8" />

      {/* 頭、瀏海、側邊髮束、小皇冠 */}
      <circle cx="68" cy="61" r="33" fill={`url(#${skin})`} stroke={INK} strokeWidth="3.5" />
      <path
        d="M35 60c0-22 15-37 34-37s34 14 34 35c-7-7-15-10-23-10-5 6-12 9-19 8 1-4 1-8-1-11-8 3-17 8-25 15z"
        fill={`url(#${hair})`}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M99 55c5 8 6 20 1 31-3-6-5-14-5-23z" fill={`url(#${hair})`} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M48 36q10-8 22-9" stroke="#fff6cf" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".8" />
      <path d="M50 32l5-9 7 7 6-11 6 11 7-7 5 9z" fill={GOLD} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="68" cy="24" r="3" fill={GEM} stroke={INK} strokeWidth="1.8" />

      <KidFace pose={pose} blush="#ff7fa8" />

      {/* 前面的手與豎琴細劍 */}
      <Limb d={arm} color={DRESS} />
      <g transform={weapon}>
        <path d="M-3 -12V-56L0 -62 3 -56V-12z" fill={`url(#${blade})`} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M-11 -10c-5-8-3-16 3-19M11 -10c5-8 3-16-3-19" stroke={INK} strokeWidth="5.5" strokeLinecap="round" fill="none" />
        <path d="M-11 -10c-5-8-3-16 3-19M11 -10c5-8 3-16-3-19" stroke={GOLD} strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M-6 -12V-24M-2 -12V-27M2 -12V-27M6 -12V-24" stroke="#fff6cf" strokeWidth="1.2" />
        <rect x="-12" y="-13" width="24" height="5" rx="2.5" fill={GOLD} stroke={INK} strokeWidth="2.4" />
        <path d="M2 -9c8 2 12 8 10 14-4-3-7-5-10-6" fill={GEM} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <rect x="-3" y="-8" width="6" height="12" rx="2" fill="#a8466e" stroke={INK} strokeWidth="2.3" />
        <circle cx="0" cy="0" r="7" fill={`url(#${skin})`} stroke={INK} strokeWidth="3" />
      </g>
    </svg>
  );
}
