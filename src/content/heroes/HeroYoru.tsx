// 幽靈刺客小夜：戴靛藍兜帽、蒙面巾的小刺客，斗篷下襬像幽靈一樣是波浪狀，
// 肩後跟著一隻小幽靈；武器是發出青光的短刀（招式「影襲割裂斬」的顏色）。面向右邊。
import type { JSX } from "react";
import { INK, SVG_SIZE, heroPoseOf, useSvgId, type AvatarProps } from "../avatarKit";
import { BackArm, HERO_POSE, KidFace, Legs, Limb, SKIN_STOPS } from "./heroKit";

const CLOAK = "#3b3a8c";
const CLOAK_DARK = "#2a2866";
const TRIM = "#1fd1ff";
const HAIR = "#8a6cf2";
const MASK = "#23245a";

// 兜帽：外形減掉臉的開口（evenodd），尖尖的帽尾往後垂
const HOOD =
  "M68 22c22 0 40 16 40 40 0 14-5 25-13 33H41c-8-8-13-19-13-33 0-24 18-40 40-40z M43 70a27 25 0 1 0 54 0a27 25 0 1 0-54 0z";

export function HeroYoru({ mood }: AvatarProps): JSX.Element {
  const skin = useSvgId("yr-skin");
  const cloak = useSvgId("yr-cloak");
  const blade = useSvgId("yr-blade");
  const pose = heroPoseOf(mood);
  const { arm, weapon } = HERO_POSE[pose];
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="幽靈刺客小夜" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={skin} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor={SKIN_STOPS[0]} />
          <stop offset="1" stopColor={SKIN_STOPS[1]} />
        </radialGradient>
        <linearGradient id={cloak} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4c4ab0" />
          <stop offset="1" stopColor={CLOAK_DARK} />
        </linearGradient>
        <linearGradient id={blade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={TRIM} />
        </linearGradient>
      </defs>

      {/* 肩膀旁邊飄著的小幽靈 */}
      <g transform="translate(0 54) scale(.78)">
        <path d="M2 30C2 16 8 8 17 8s15 8 15 22v10l-4-3-4 3-3-3-4 3-3-3-4 3-4-3-3 3z" fill="#f4f6ff" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <ellipse cx="12" cy="24" rx="2.2" ry="3" fill={INK} />
        <ellipse cx="22" cy="24" rx="2.2" ry="3" fill={INK} />
        <ellipse cx="9" cy="30" rx="3" ry="1.8" fill="#ff9db0" opacity=".6" />
        <ellipse cx="25" cy="30" rx="3" ry="1.8" fill="#ff9db0" opacity=".6" />
      </g>

      {/* 斗篷：下襬是幽靈般的波浪 */}
      <path
        d="M49 97C40 108 34 120 31 133q6-4 11 0 5-4 11 0 5-4 11 0 5-4 11 0 5-4 11 0 5-4 11 0 5-4 10 0C102 120 98 108 91 97z"
        fill={`url(#${cloak})`}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />

      <BackArm sleeve={CLOAK} skin={`url(#${skin})`} />
      <Legs pants={MASK} shoes="#1c1b45" />

      {/* 上衣與青色腰帶 */}
      <path d="M48 99q22-8 44 0l4 25q-26 7-52 0z" fill={CLOAK} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M47 115q23 6 46 0" stroke={TRIM} strokeWidth="4.5" fill="none" />
      <path d="M89 116l8 8-10 0z" fill={TRIM} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />

      {/* 頭、紫色瀏海、兜帽 */}
      <circle cx="68" cy="62" r="32" fill={`url(#${skin})`} stroke={INK} strokeWidth="3.5" />
      <path d="M44 56c6-9 15-13 25-13 10 0 19 4 25 12-7-2-13-1-17 2-4-3-10-4-15-2-6-1-12-1-18 1z" fill={HAIR} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M36 40C28 30 16 29 8 35c8 1 14 5 18 12z" fill={CLOAK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d={HOOD} fill={`url(#${cloak})`} fillRule="evenodd" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <ellipse cx="70" cy="70" rx="27" ry="25" fill="none" stroke={TRIM} strokeWidth="2.2" opacity=".85" />
      <path d="M50 34q12-8 26-8" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".35" />

      {/* 臉：蒙面巾蓋住嘴巴，只看得到眼睛 */}
      <KidFace pose={pose} hideMouth />
      <path d="M44 77c8 6 17 9 26 9s18-3 26-9c1 4 1 8 0 12-8 6-17 9-26 9s-18-3-26-9c-1-4-1-8 0-12z" fill={MASK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M47 87c-9 4-16 11-18 20 6-2 11-7 15-13" fill={MASK} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />

      {/* 前面的手與青光短刀 */}
      <Limb d={arm} color={CLOAK} />
      <g transform={weapon}>
        <path d="M-4 -8L0 -38 4 -8z" fill="none" stroke={TRIM} strokeWidth="7" strokeLinejoin="round" opacity=".35" />
        <path d="M-4 -8L0 -38 4 -8z" fill={`url(#${blade})`} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <rect x="-9" y="-11" width="18" height="5" rx="2.5" fill={TRIM} stroke={INK} strokeWidth="2.5" />
        <rect x="-3" y="-6" width="6" height="12" rx="2" fill={MASK} stroke={INK} strokeWidth="2.3" />
        <circle cx="0" cy="0" r="7" fill={`url(#${skin})`} stroke={INK} strokeWidth="3" />
      </g>
    </svg>
  );
}
