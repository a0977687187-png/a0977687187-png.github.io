// 貓咪超人喵俠：披著紅色小披風、戴藍色英雄眼罩的橘色虎斑貓，胸前是肉球徽章，
// 出拳時露出粉紅色的肉球（面向右邊）。
import type { JSX } from "react";
import { INK, SVG_SIZE, heroPoseOf, useSvgId, type AvatarProps } from "../avatarKit";

const FUR = "#ff9f43";
const STRIPE = "#d9631e";
const CAPE = "#ef4a4f";
const PAD = "#ff8fa6";

const POSES = {
  idle: { arm: "M86 102Q96 109 101 112", paw: [102, 113], r: 7.5 },
  attack: { arm: "M86 102Q100 99 111 96", paw: [115, 95], r: 10 },
  win: { arm: "M86 100Q98 88 99 70", paw: [99, 66], r: 8 },
} as const;

export function HeroCatMeowxia({ mood }: AvatarProps): JSX.Element {
  const fur = useSvgId("cm-fur");
  const pose = heroPoseOf(mood);
  const { arm, paw, r } = POSES[pose];
  const [px, py] = paw;
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="貓咪超人喵俠" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={fur} cx=".4" cy=".32" r=".85">
          <stop offset="0" stopColor="#ffc27a" />
          <stop offset=".6" stopColor={FUR} />
          <stop offset="1" stopColor="#f08429" />
        </radialGradient>
      </defs>
      {/* 披風（往後飄） */}
      <path
        d="M52 96C38 100 24 114 17 137C31 132 44 132 57 137L64 100Z"
        fill={CAPE}
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M48 106C40 114 34 124 31 133" stroke="#c9333b" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* 虎斑尾巴 */}
      <path d="M55 124c-12 6-26 2-30-10-2-7 1-13 7-15" stroke={INK} strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M55 124c-12 6-26 2-30-10-2-7 1-13 7-15" stroke={FUR} strokeWidth="6.5" strokeLinecap="round" fill="none" />
      <path d="M37 124.5l1-6M28.5 113.5l5.5-2" stroke={STRIPE} strokeWidth="3" strokeLinecap="round" />
      {/* 後面的手 */}
      <path d="M52 104q-12 8-13 19" stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M52 104q-12 8-13 19" stroke={FUR} strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="39" cy="124" r="5.8" fill="#fff" stroke={INK} strokeWidth="3" />
      {/* 腿與白色腳掌 */}
      <rect x="55" y="119" width="12" height="17" rx="5" fill={FUR} stroke={INK} strokeWidth="3" />
      <rect x="73" y="119" width="12" height="17" rx="5" fill={FUR} stroke={INK} strokeWidth="3" />
      <ellipse cx="61" cy="139" rx="10" ry="6" fill="#fff" stroke={INK} strokeWidth="3" />
      <ellipse cx="81" cy="139" rx="10" ry="6" fill="#fff" stroke={INK} strokeWidth="3" />
      {/* 身體、白肚子、肉球徽章 */}
      <path d="M48 99q22-8 44 0l4 25q-26 7-52 0z" fill={`url(#${fur})`} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <ellipse cx="70" cy="115" rx="14" ry="9.5" fill="#fff4e4" />
      <circle cx="70" cy="113" r="8.5" fill="#ffd84a" stroke={INK} strokeWidth="2.5" />
      <g fill={CAPE}>
        <ellipse cx="70" cy="115.2" rx="3.4" ry="2.8" />
        <circle cx="66" cy="110.8" r="1.6" />
        <circle cx="70" cy="109.4" r="1.6" />
        <circle cx="74" cy="110.8" r="1.6" />
      </g>
      {/* 披風的領結 */}
      <path d="M51 98q19 9 38 0" stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M51 98q19 9 38 0" stroke={CAPE} strokeWidth="6.5" strokeLinecap="round" fill="none" />
      <circle cx="70" cy="102.5" r="3.6" fill="#ffd84a" stroke={INK} strokeWidth="2.2" />
      {/* 耳朵 */}
      <path d="M38 46L36 14L64 32Z" fill={FUR} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M74 31L100 13L100 46Z" fill={FUR} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M41.5 40L40.5 22L55.5 32Z" fill="#ffb3c1" />
      <path d="M80 31.5L96 21L96.5 40Z" fill="#ffb3c1" />
      {/* 頭與額頭的虎斑紋 */}
      <circle cx="68" cy="61" r="33" fill={`url(#${fur})`} stroke={INK} strokeWidth="3.5" />
      <path d="M60 31l2 8M68 29.5v9M76 31l-2 8" stroke={STRIPE} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M36.5 58h7M37.5 66h6" stroke={STRIPE} strokeWidth="3" strokeLinecap="round" />
      {/* 白色嘴邊 */}
      <ellipse cx="77" cy="80" rx="15" ry="10" fill="#fff7ec" />
      {/* 英雄眼罩 */}
      <path
        d="M44 64C44 56 54 54 62 58C68 61 72 61 78 58C86 54 98 56 98 64C98 72 90 76 82 72C76 69 72 69 66 72C58 76 44 72 44 64Z"
        fill="#3d7fe0"
        stroke={INK}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <ellipse cx="60" cy="65" rx="7" ry="6.4" fill="#fff" />
      <ellipse cx="84" cy="64" rx="7" ry="6.4" fill="#fff" />
      {pose === "win" ? (
        <path d="M55 67q5-6 10 0M79 66q5-6 10 0" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
      ) : (
        <>
          <ellipse cx="61.5" cy="65" rx="4" ry={pose === "attack" ? 4 : 5} fill={INK} />
          <ellipse cx="85.5" cy="64" rx="4" ry={pose === "attack" ? 4 : 5} fill={INK} />
          <circle cx="60.2" cy="63" r="1.5" fill="#fff" />
          <circle cx="84.2" cy="62" r="1.5" fill="#fff" />
        </>
      )}
      {pose === "attack" && <path d="M49 53l12 4M95 52l-12 4" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />}
      {/* 鼻子、嘴巴、鬍鬚 */}
      <path d="M74 76h6.5l-3.25 3.4z" fill={PAD} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      {pose === "idle" ? (
        <path d="M71.5 81.5q2.9 3.2 5.8 0q2.9 3.2 5.8 0" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      ) : (
        <path
          d={pose === "win" ? "M70.5 81q6.8 10.5 13.6 0z" : "M71.5 81.5q5.8 8 11.6 0z"}
          fill="#c9333b"
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      <path d="M61 80l-11-1M61 84l-10 3M93 78l11-2M93 82l10 2" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      {/* 前面的手與肉球拳 */}
      <path d={arm} stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d={arm} stroke={FUR} strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx={px} cy={py} r={r} fill="#fff" stroke={INK} strokeWidth="3" />
      {pose === "attack" ? (
        <g fill={PAD}>
          <ellipse cx={px} cy={py + 3} rx="4.4" ry="3.6" />
          <circle cx={px - 4.6} cy={py - 3.4} r="2" />
          <circle cx={px} cy={py - 5.4} r="2" />
          <circle cx={px + 4.6} cy={py - 3.4} r="2" />
        </g>
      ) : (
        <ellipse cx={px + 1} cy={py + 1.5} rx="2.8" ry="2.2" fill={PAD} />
      )}
    </svg>
  );
}
