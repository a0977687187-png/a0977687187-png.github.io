// 恐龍寶貝噴噴：背著黃色書包的綠色小暴龍。橘色背刺、短短的小手，會噴泡泡（面向右邊）。
import type { JSX } from "react";
import { INK, SVG_SIZE, heroPoseOf, useSvgId, type AvatarProps } from "../avatarKit";

const SCALE = "#4cbf6a";
const SCALE_DARK = "#3a9d55";
const SPIKE = "#ff9f43";

const POSES = {
  idle: { arm: "M90 103q8 2 10 9", claw: [100, 113] },
  attack: { arm: "M90 101q9-1 13 3", claw: [104, 105] },
  win: { arm: "M90 99q7-7 7-15", claw: [97, 82] },
} as const;

function Bubble({ x, y, r }: { x: number; y: number; r: number }): JSX.Element {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#c9f4ff" fillOpacity=".75" stroke={INK} strokeWidth="2" />
      <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#fff" />
    </g>
  );
}

export function HeroDinoPenpen({ mood }: AvatarProps): JSX.Element {
  const skin = useSvgId("dp-skin");
  const pose = heroPoseOf(mood);
  const { arm, claw } = POSES[pose];
  return (
    <svg viewBox="0 0 140 150" role="img" aria-label="恐龍寶貝噴噴" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={skin} cx=".38" cy=".3" r=".85">
          <stop offset="0" stopColor="#8fe08f" />
          <stop offset=".6" stopColor={SCALE} />
          <stop offset="1" stopColor={SCALE_DARK} />
        </radialGradient>
      </defs>
      {/* 尾巴與尾巴上的小刺 */}
      <path d="M26 117l-6-9 11 2z" fill={SPIKE} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M38 111l-2-10 9 5z" fill={SPIKE} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M54 110C38 107 22 117 13 136C28 139 44 133 57 126Z" fill={`url(#${skin})`} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      {/* 書包（背在背上） */}
      <rect x="29" y="87" width="26" height="37" rx="8" fill="#ffc93a" stroke={INK} strokeWidth="3.5" />
      <path d="M29 99v-4a8 8 0 0 1 8-8h10a8 8 0 0 1 8 8v4z" fill="#ef4a4f" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <rect x="38.5" y="97" width="7" height="6.5" rx="1.6" fill="#fff" stroke={INK} strokeWidth="2" />
      {/* 腿與白色小爪子 */}
      <rect x="54" y="117" width="15" height="19" rx="6.5" fill={SCALE} stroke={INK} strokeWidth="3" />
      <rect x="74" y="117" width="15" height="19" rx="6.5" fill={SCALE} stroke={INK} strokeWidth="3" />
      <ellipse cx="62" cy="139" rx="11.5" ry="6.5" fill={SCALE_DARK} stroke={INK} strokeWidth="3" />
      <ellipse cx="82" cy="139" rx="11.5" ry="6.5" fill={SCALE_DARK} stroke={INK} strokeWidth="3" />
      <path d="M68 137.5l3 1.5-3 1.5M88 137.5l3 1.5-3 1.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* 身體、肚子條紋、書包背帶 */}
      <path
        d="M46 102C46 93 56 89 70 89C86 89 96 95 97 105L98 120C98 130 86 134 70 134C54 134 44 128 44 118Z"
        fill={`url(#${skin})`}
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M59 101C63 96 81 96 87 102L87 122C83 128 63 128 59 122Z" fill="#f2f0b6" stroke={INK} strokeWidth="2.5" />
      <path d="M60 108h26M59.5 115h27M61 121.5h24" stroke="#d6d184" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M55 92q-5 14 1 30" stroke={INK} strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M55 92q-5 14 1 30" stroke="#3d7fe0" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* 頭後面的背刺 */}
      <path d="M38 56l-12-3 8-9z" fill={SPIKE} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M43 42l-8-11 13 2z" fill={SPIKE} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M54 32l-1-13 10 8z" fill={SPIKE} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      {/* 頭（鼻子往右邊凸出去） */}
      <path
        d="M36 64C36 42 52 26 72 26C92 26 106 38 110 54C114 70 108 84 92 88L58 90C44 88 36 78 36 64Z"
        fill={`url(#${skin})`}
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M48 44q8-10 20-12" stroke="#c4f5b8" strokeWidth="4.5" strokeLinecap="round" fill="none" opacity=".75" />
      <g fill={SCALE_DARK} opacity=".55">
        <circle cx="50" cy="74" r="2.4" />
        <circle cx="45" cy="66" r="1.8" />
      </g>
      {/* 臉 */}
      <ellipse cx="58" cy="70" rx="5.5" ry="3.5" fill="#ff8a8a" opacity=".5" />
      <ellipse cx="100" cy="73" rx="4.5" ry="3" fill="#ff8a8a" opacity=".5" />
      {pose === "win" ? (
        <path d="M56 56q6-7 12 0M77 54q6-7 12 0" stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      ) : (
        <>
          <ellipse cx="62" cy="55" rx="5.5" ry={pose === "attack" ? 6 : 7} fill={INK} />
          <ellipse cx="83" cy="53" rx="5.5" ry={pose === "attack" ? 6 : 7} fill={INK} />
          <circle cx="60.2" cy="52.4" r="2" fill="#fff" />
          <circle cx="81.2" cy="50.4" r="2" fill="#fff" />
        </>
      )}
      {pose === "attack" && <path d="M55 45l11 4M90 43l-11 4" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />}
      <ellipse cx="103" cy="58" rx="1.6" ry="2.2" fill={INK} />
      <ellipse cx="108" cy="61" rx="1.6" ry="2.2" fill={INK} />
      {pose === "idle" ? (
        <>
          <path d="M78 73q14 8 29-4" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M86 76.5l2.6 4.2 2.6-4.5" fill="#fff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <path
            d={pose === "win" ? "M78 70q14 17 30-3z" : "M77 68q16 19 33-4z"}
            fill="#c9333b"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M87 72l2.6 4 2.6-4.6" fill="#fff" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        </>
      )}
      {pose === "attack" && (
        <>
          <Bubble x={117} y={70} r={5.5} />
          <Bubble x={126} y={61} r={3.8} />
          <Bubble x={124} y={80} r={3} />
        </>
      )}
      {/* 短短的小手 */}
      <path d={arm} stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d={arm} stroke={SCALE} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <circle cx={claw[0]} cy={claw[1]} r="3.6" fill={SCALE} stroke={INK} strokeWidth="2.4" />
    </svg>
  );
}
