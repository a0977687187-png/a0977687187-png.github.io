// 星星魔法師：戴紫色尖帽、披斗篷、拿星星法杖的小女孩（面向右邊）。
import type { JSX } from "react";
import { starPath } from "../../components/GameIcons";
import { INK, SVG_SIZE, heroPoseOf, useSvgId, type AvatarProps } from "../avatarKit";

const ROBE = "#8b6cf2";
const ROBE_DARK = "#4b34a8";
const HAIR = "#8a4f2e";

const HAT_CONE = "M45 37Q55 22 66 1Q78 20 91 37Z";
// 瀏海：頭頂到額頭，下緣是一撮一撮的髮尾（用頭的圓形裁切）
const BANGS = "M28 20H110V54Q103 60 96 53Q90 62 80 55Q73 63 63 55Q55 62 46 53Q39 59 30 54Z";

const POSES = {
  idle: { wand: "translate(100 112) rotate(28)", arm: "M86 102Q94 110 100 112", hand: [100, 112] },
  attack: { wand: "translate(112 98) rotate(78)", arm: "M86 102Q100 100 112 98", hand: [112, 98] },
  win: { wand: "translate(101 70) rotate(8)", arm: "M86 100Q100 92 101 70", hand: [101, 70] },
} as const;

export function HeroStarMage({ mood }: AvatarProps): JSX.Element {
  const skin = useSvgId("sm-skin");
  const robe = useSvgId("sm-robe");
  const headClip = useSvgId("sm-head");
  const coneClip = useSvgId("sm-cone");
  const pose = heroPoseOf(mood);
  const { wand, arm, hand } = POSES[pose];
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="星星魔法師" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={skin} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor="#ffe8cc" />
          <stop offset="1" stopColor="#ffc996" />
        </radialGradient>
        <linearGradient id={robe} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a08af7" />
          <stop offset="1" stopColor="#6f52e0" />
        </linearGradient>
        <clipPath id={headClip}>
          <circle cx="68" cy="61" r="33" />
        </clipPath>
        <clipPath id={coneClip}>
          <path d={HAT_CONE} />
        </clipPath>
      </defs>
      {/* 斗篷（身體後面） */}
      <path
        d="M50 97C40 110 36 126 39 141C52 137 88 137 101 141C104 126 100 110 90 97Z"
        fill={ROBE_DARK}
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* 後面的頭髮（及下巴的妹妹頭） */}
      <path d="M34 60C28 80 32 98 46 103L92 103C106 98 110 80 104 60Z" fill={HAIR} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      {/* 後面的手 */}
      <path d="M52 104q-12 8-13 19" stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M52 104q-12 8-13 19" stroke={ROBE} strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="39" cy="124" r="5.5" fill={`url(#${skin})`} stroke={INK} strokeWidth="3" />
      {/* 白襪與靴子 */}
      <rect x="56" y="122" width="11" height="14" rx="4.5" fill="#fff" stroke={INK} strokeWidth="3" />
      <rect x="73" y="122" width="11" height="14" rx="4.5" fill="#fff" stroke={INK} strokeWidth="3" />
      <ellipse cx="61" cy="139" rx="10" ry="6" fill={ROBE_DARK} stroke={INK} strokeWidth="3" />
      <ellipse cx="81" cy="139" rx="10" ry="6" fill={ROBE_DARK} stroke={INK} strokeWidth="3" />
      {/* 洋裝：A 字裙＋裙襬白邊 */}
      <path d="M50 98q20-7 40 0l9 28q-29 8-58 0z" fill={`url(#${robe})`} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M44 120q26 7 52 0" stroke="#e7defe" strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* 白色圓領＋星星胸針 */}
      <path d="M54 98q16 10 32 0" stroke={INK} strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M54 98q16 10 32 0" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" fill="none" />
      <path d={starPath(70, 106.5, 6.5, 2.9)} fill="#ffd84a" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      {/* 頭與瀏海 */}
      <circle cx="68" cy="61" r="33" fill={`url(#${skin})`} />
      <g clipPath={`url(#${headClip})`}>
        <path d={BANGS} fill={HAIR} />
        <path d="M44 44q8-8 18-10" stroke="#b9774c" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
      <circle cx="68" cy="61" r="33" fill="none" stroke={INK} strokeWidth="3.5" />
      {/* 魔法帽：尖帽、黃色帽帶、星星、帽簷 */}
      <path d={HAT_CONE} fill={ROBE} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <g clipPath={`url(#${coneClip})`}>
        <path d="M40 26Q68 32 96 26" stroke="#ffd84a" strokeWidth="6" fill="none" />
        <path d="M58 10q4-5 8-7" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".55" />
      </g>
      <path d={starPath(69, 17.5, 6.5, 2.9)} fill="#ffd84a" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <ellipse cx="68" cy="38" rx="42" ry="8" fill={ROBE_DARK} stroke={INK} strokeWidth="3.5" />
      <path d="M36 36q10-4 22-5" stroke="#8f78f5" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* 臉 */}
      <ellipse cx="53" cy="82" rx="6" ry="3.8" fill="#ff8a9a" opacity=".55" />
      <ellipse cx="94" cy="82" rx="6" ry="3.8" fill="#ff8a9a" opacity=".55" />
      {pose === "win" ? (
        <path d="M56 72q6-7 12 0M79 72q6-7 12 0" stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      ) : (
        <>
          <ellipse cx="62" cy="71" rx="5.8" ry={pose === "attack" ? 6.5 : 7.5} fill={INK} />
          <ellipse cx="85" cy="71" rx="5.8" ry={pose === "attack" ? 6.5 : 7.5} fill={INK} />
          <circle cx="60.2" cy="68" r="2.2" fill="#fff" />
          <circle cx="83.2" cy="68" r="2.2" fill="#fff" />
          <circle cx="63.6" cy="74" r="1.1" fill="#fff" />
          <circle cx="86.6" cy="74" r="1.1" fill="#fff" />
          {/* 睫毛 */}
          <path d="M56.5 66.5l-4.5-3M90.5 66.5l4.5-3" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}
      {pose === "attack" && <path d="M55 60l11 3M92 60l-11 3" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />}
      {pose === "idle" ? (
        <path d="M68 83q5 4.5 10 0" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
      ) : (
        <path
          d={pose === "win" ? "M66.5 81q6.5 11 13 0z" : "M67.5 82q5.5 8.5 11 0z"}
          fill="#c9333b"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      )}
      {/* 前面的手與星星法杖 */}
      <path d={arm} stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d={arm} stroke={ROBE} strokeWidth="6" strokeLinecap="round" fill="none" />
      <g transform={wand}>
        <rect x="-2.6" y="-34" width="5.2" height="42" rx="2.6" fill="#fff3d6" stroke={INK} strokeWidth="2.5" />
        <path d={starPath(0, -42, 12.5, 5.4)} fill="#ffd84a" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M-4.5 -45.5l2.6-1" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        {pose !== "idle" && (
          <path
            d="M0 -60v-7M13 -54l5-5M-13 -54l-5-5M16 -40h7M-16 -40h-7"
            stroke="#ffd84a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
      </g>
      <circle cx={hand[0]} cy={hand[1]} r="6.5" fill={`url(#${skin})`} stroke={INK} strokeWidth="3" />
    </svg>
  );
}
