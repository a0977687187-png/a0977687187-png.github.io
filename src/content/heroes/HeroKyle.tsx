// 星海龍騎士凱爾：戴著有龍角和龍鰭的銀色頭盔、披著星星披風的小騎士，
// 揮的是紫色星光大劍（招式「星海狂龍破」）。面向右邊。
import type { JSX } from "react";
import { INK, SVG_SIZE, heroPoseOf, useSvgId, type AvatarProps } from "../avatarKit";
import { HERO_POSE, KidFace, Legs, Limb, SKIN_STOPS } from "./heroKit";

const TUNIC = "#6a4fd8";
const GOLD = "#ffc93a";
const STAR = "M0-3.6L1-1 3.6 0 1 1 0 3.6-1 1-3.6 0-1-1z";

export function HeroKyle({ mood }: AvatarProps): JSX.Element {
  const skin = useSvgId("ky-skin");
  const armor = useSvgId("ky-armor");
  const cape = useSvgId("ky-cape");
  const horn = useSvgId("ky-horn");
  const blade = useSvgId("ky-blade");
  const pose = heroPoseOf(mood);
  const { arm, weapon } = HERO_POSE[pose];
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="星海龍騎士凱爾" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={skin} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor={SKIN_STOPS[0]} />
          <stop offset="1" stopColor={SKIN_STOPS[1]} />
        </radialGradient>
        <linearGradient id={armor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef2f8" />
          <stop offset="1" stopColor="#97a5b8" />
        </linearGradient>
        <linearGradient id={cape} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4b3fa8" />
          <stop offset="1" stopColor="#2c2470" />
        </linearGradient>
        <linearGradient id={horn} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c7a2ff" />
          <stop offset="1" stopColor="#6d3fd1" />
        </linearGradient>
        <linearGradient id={blade} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f3eaff" />
          <stop offset="1" stopColor="#9b5dff" />
        </linearGradient>
      </defs>

      {/* 星星披風 */}
      <path d="M49 96C40 110 34 122 31 134q35 8 70 0C98 122 96 110 91 96z" fill={`url(#${cape})`} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <g fill="#ffd66b">
        <path d={STAR} transform="translate(40 125)" />
        <path d={STAR} transform="translate(51 113) scale(.8)" />
        <path d={STAR} transform="translate(90 126)" />
        <path d={STAR} transform="translate(72 131) scale(.7)" />
      </g>

      {/* 後面的手（銀色護手） */}
      <Limb d="M52 104q-12 8-13 19" color={TUNIC} />
      <circle cx="39" cy="124" r="6" fill={`url(#${armor})`} stroke={INK} strokeWidth="3" />

      <Legs pants="#4a4a7a" shoes="#8a98ab" />

      {/* 胸甲、紫腰帶、龍之徽章、肩甲 */}
      <path d="M48 99q22-8 44 0l4 25q-26 7-52 0z" fill={`url(#${armor})`} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M47 115q23 6 46 0" stroke={TUNIC} strokeWidth="5" fill="none" />
      <path d="M70 101l5 6-5 6-5-6z" fill={`url(#${horn})`} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="50" cy="101" r="7" fill={`url(#${armor})`} stroke={INK} strokeWidth="3" />

      {/* 遠邊的龍角（在頭盔後面） */}
      <path d="M96 40c8-8 16-10 22-6-6 2-10 7-12 13z" fill={`url(#${horn})`} stroke={INK} strokeWidth="3" strokeLinejoin="round" />

      {/* 頭與頭盔 */}
      <circle cx="68" cy="61" r="33" fill={`url(#${skin})`} stroke={INK} strokeWidth="3.5" />
      <path d="M56 25c2-6 6-10 10-11 0 4 1 7 3 9 2-5 6-8 10-8-1 4 0 8 2 10" fill={`url(#${horn})`} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M32 58C32 35 48 22 68 22s36 13 36 36z" fill={`url(#${armor})`} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="29" y="54" width="78" height="8" rx="4" fill="#8a98ab" stroke={INK} strokeWidth="3" />
      <path d="M68 24v30" stroke="#b7c3d3" strokeWidth="2.5" />
      <path d="M46 34q10-7 22-7" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".75" />
      {/* 近邊的龍角 */}
      <path d="M38 44c-10-6-14-18-10-28 2 8 8 14 16 17z" fill={`url(#${horn})`} stroke={INK} strokeWidth="3" strokeLinejoin="round" />

      <KidFace pose={pose} />

      {/* 前面的手與星光大劍 */}
      <Limb d={arm} color={TUNIC} />
      <g transform={weapon}>
        <path d="M-5.5 -10V-52L0 -60 5.5 -52V-10z" fill={`url(#${blade})`} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M0 -14V-50" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".85" />
        <path d={STAR} transform="translate(9 -45) scale(.9)" fill="#ffd66b" stroke={INK} strokeWidth="1" />
        <path d={STAR} transform="translate(-8 -30) scale(.7)" fill="#ffd66b" stroke={INK} strokeWidth="1" />
        <rect x="-13" y="-11" width="26" height="6.5" rx="3.2" fill={GOLD} stroke={INK} strokeWidth="3" />
        <rect x="-3.5" y="-5" width="7" height="13" rx="2" fill={TUNIC} stroke={INK} strokeWidth="2.5" />
        <circle cx="0" cy="0" r="7" fill={`url(#${armor})`} stroke={INK} strokeWidth="3" />
      </g>
    </svg>
  );
}
