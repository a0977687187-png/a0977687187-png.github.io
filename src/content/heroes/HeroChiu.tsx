// 爆彈科學家阿秋：穿白色實驗袍、額頭戴橘色護目鏡、頭髮被炸得亂翹還在冒煙的小科學家，
// 手上拿著裝綠色柚子藥水的燒瓶（招式「柚子極限轟炸」）。面向右邊。
import type { JSX } from "react";
import { INK, SVG_SIZE, heroPoseOf, useSvgId, type AvatarProps } from "../avatarKit";
import { BackArm, HERO_POSE, KidFace, Legs, Limb, SKIN_STOPS } from "./heroKit";

const COAT = "#f4f7fb";
const COAT_SHADE = "#d6dee8";
const SHIRT = "#39b54a";
const HAIR = "#5a3a24";
const STRAP = "#2f3542";
const POTION = "#39d353";

export function HeroChiu({ mood }: AvatarProps): JSX.Element {
  const skin = useSvgId("cq-skin");
  const lens = useSvgId("cq-lens");
  const flaskClip = useSvgId("cq-flask");
  const pose = heroPoseOf(mood);
  const { arm, weapon } = HERO_POSE[pose];
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="爆彈科學家阿秋" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={skin} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor={SKIN_STOPS[0]} />
          <stop offset="1" stopColor={SKIN_STOPS[1]} />
        </radialGradient>
        <radialGradient id={lens} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#f08a1c" />
        </radialGradient>
        <clipPath id={flaskClip}>
          <circle cx="0" cy="-17" r="11.5" />
        </clipPath>
      </defs>

      {/* 實驗袍下襬（在腿後面） */}
      <path d="M47 112l-8 22q10 5 19 2l1-20zM93 112l8 22q-10 5-19 2l-1-20z" fill={COAT} stroke={INK} strokeWidth="3" strokeLinejoin="round" />

      <BackArm sleeve={COAT} skin={`url(#${skin})`} />
      <Legs pants="#3b4a6b" shoes="#e05a3a" />

      {/* 實驗袍：綠襯衫、翻領、口袋插著兩支筆 */}
      <path d="M48 99q22-8 44 0l4 25q-26 7-52 0z" fill={COAT} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M60 98l10 13 10-13" fill={SHIRT} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M58 99l7 19M82 99l-7 19" stroke={COAT_SHADE} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M81 106v-6M85.5 106v-5" stroke="#ef4a4f" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M85.5 106v-5" stroke="#3a95dc" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="78" y="105" width="11" height="9" rx="2" fill={COAT_SHADE} stroke={INK} strokeWidth="2.2" />

      {/* 耳朵、頭、炸開的頭髮 */}
      <ellipse cx="36" cy="68" rx="6" ry="8" fill={`url(#${skin})`} stroke={INK} strokeWidth="3" />
      <circle cx="68" cy="61" r="33" fill={`url(#${skin})`} stroke={INK} strokeWidth="3.5" />
      <path
        d="M34 58c-3-15 3-27 14-33l-3-10 11 6 4-11 8 9 7-9 3 11 11-5-2 11c9 6 13 16 12 27-8-8-21-12-34-12-13 0-24 5-31 16z"
        fill={HAIR}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M60 22q6-4 12-2" stroke="#8a6a4f" strokeWidth="2.6" strokeLinecap="round" fill="none" />

      {/* 額頭上的護目鏡 */}
      <path d="M33 53q35-11 70 0" stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M33 53q35-11 70 0" stroke={STRAP} strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="57" cy="47" r="9.5" fill={`url(#${lens})`} stroke={INK} strokeWidth="3" />
      <circle cx="81" cy="46" r="9.5" fill={`url(#${lens})`} stroke={INK} strokeWidth="3" />
      <path d="M52 44q3-4 7-4M76 43q3-4 7-4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity=".85" />

      {/* 頭上還在冒的煙 */}
      <g fill="#e3e8ee" stroke={INK} strokeWidth="2.5">
        <circle cx="27" cy="20" r="6" />
        <circle cx="37" cy="11" r="8" />
        <circle cx="49" cy="13" r="6" />
      </g>

      <KidFace pose={pose} />

      {/* 前面的手與柚子藥水燒瓶 */}
      <Limb d={arm} color={COAT} />
      <g transform={weapon}>
        <rect x="-4" y="-37" width="8" height="10" fill="#e9fbff" stroke={INK} strokeWidth="2.6" />
        <rect x="-5.5" y="-42" width="11" height="6" rx="2" fill="#b8733a" stroke={INK} strokeWidth="2.4" />
        <circle cx="0" cy="-17" r="12" fill="#e9fbff" />
        <g clipPath={`url(#${flaskClip})`}>
          <rect x="-12" y="-16" width="24" height="14" fill={POTION} />
          <circle cx="-4" cy="-10" r="2" fill="#fff" opacity=".8" />
          <circle cx="3.5" cy="-7" r="1.5" fill="#fff" opacity=".8" />
        </g>
        <circle cx="0" cy="-17" r="12" fill="none" stroke={INK} strokeWidth="2.8" />
        <path d="M-7 -23q2-4 6-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".9" />
        <circle cx="5" cy="-47" r="2.2" fill="#b9f5c2" stroke={INK} strokeWidth="1.5" />
        <circle cx="-2" cy="-52" r="1.6" fill="#b9f5c2" stroke={INK} strokeWidth="1.4" />
        <circle cx="0" cy="0" r="7" fill={`url(#${skin})`} stroke={INK} strokeWidth="3" />
      </g>
    </svg>
  );
}
