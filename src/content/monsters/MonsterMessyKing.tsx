// 亂丟大王（不收玩具、房間亂）：灰藍色的圓胖國王，戴著歪一邊的皇冠、披紅披風，
// 坐在亂丟的玩具堆上（積木、球、襪子），待機時翹著小鬍子、一臉得意。
import type { JSX } from "react";
import { SVG_SIZE, useSvgId, type AvatarProps } from "../avatarKit";
import { MonsterFace, type FaceSpec } from "./MonsterFace";

const LINE = "#2a3452";
const CROWN = "#ffcf3a";

const FACE: FaceSpec = {
  line: LINE,
  eyes: [66, 76, 94, 76],
  eyeR: 9,
  pupil: "#1a2240",
  mouth: [80, 97],
  mouthFill: "#1a2240",
  tongue: "#ff8d8d",
};

function IdleFace(): JSX.Element {
  return (
    <>
      {/* 得意的半瞇眼 */}
      <circle cx="66" cy="76" r="9" fill="#fff" stroke={LINE} strokeWidth="3" />
      <circle cx="94" cy="76" r="9" fill="#fff" stroke={LINE} strokeWidth="3" />
      <circle cx="66" cy="78" r="4.6" fill="#1a2240" />
      <circle cx="94" cy="78" r="4.6" fill="#1a2240" />
      <path d="M57 76a9 9 0 0 1 18 0zM85 76a9 9 0 0 1 18 0z" fill="#9aa9c6" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M86 62q8-5 16 1" stroke={LINE} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      {/* 國王的小翹鬍子與壞笑 */}
      <path d="M80 91c-3 4-9 5-13 1-2 4 5 7 13 2 8 5 15 2 13-2-4 4-10 3-13-1z" fill="#5c4a3a" stroke={LINE} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M72 99q8 5 16-1" stroke={LINE} strokeWidth="3.2" strokeLinecap="round" fill="none" />
    </>
  );
}

export function MonsterMessyKing({ mood }: AvatarProps): JSX.Element {
  const body = useSvgId("king-body");
  return (
    <svg viewBox="0 0 160 140" role="img" aria-label="亂丟大王" overflow="visible" {...SVG_SIZE}>
      <defs>
        <radialGradient id={body} cx=".4" cy=".3" r=".85">
          <stop offset="0" stopColor="#dfe6f2" />
          <stop offset="1" stopColor="#8496b8" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="130" rx="58" ry="7" fill={LINE} opacity=".25" />
      {/* 紅披風（在身體後面） */}
      <path d="M44 70c-10 20-14 42-10 58q46 8 92 0c4-16 0-38-10-58z" fill="#d64545" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      {/* 身體 */}
      <path d="M80 34c26 0 42 20 42 46 0 26-16 44-42 44S38 106 38 80c0-26 16-46 42-46z" fill={`url(#${body})`} stroke={LINE} strokeWidth="3.5" />
      <path d="M52 60c5-12 14-19 26-21" stroke="#f4f7fb" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".8" />
      {/* 白毛領 */}
      <path d="M46 63q34 16 68 0l-2 9q-32 14-64 0z" fill="#fff" stroke={LINE} strokeWidth="2.6" strokeLinejoin="round" />
      <g fill={LINE}>
        <circle cx="58" cy="71" r="1.6" />
        <circle cx="72" cy="74" r="1.6" />
        <circle cx="88" cy="74" r="1.6" />
        <circle cx="102" cy="71" r="1.6" />
      </g>
      <ellipse cx="53" cy="90" rx="6.5" ry="4" fill="#ff8d8d" opacity=".45" />
      <ellipse cx="107" cy="90" rx="6.5" ry="4" fill="#ff8d8d" opacity=".45" />
      {/* 歪一邊的皇冠 */}
      <g transform="translate(84 33) rotate(12)">
        <path d="M-22 6l4-20 10 10 8-14 8 14 10-10 4 20z" fill={CROWN} stroke={LINE} strokeWidth="2.8" strokeLinejoin="round" />
        <circle cx="-8" cy="1" r="2.6" fill="#ef4a4f" stroke={LINE} strokeWidth="1.6" />
        <circle cx="8" cy="1" r="2.6" fill="#3a95dc" stroke={LINE} strokeWidth="1.6" />
      </g>
      {/* 指指點點的手 */}
      <path d="M42 86c-10-2-17-8-19-16" stroke={LINE} strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M42 86c-10-2-17-8-19-16" stroke="#a9b7d0" strokeWidth="5.5" strokeLinecap="round" fill="none" />
      <path d="M118 90c6 4 8 10 6 16" stroke={LINE} strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M118 90c6 4 8 10 6 16" stroke="#a9b7d0" strokeWidth="5.5" strokeLinecap="round" fill="none" />
      {/* 玩具堆（在前面） */}
      <g transform="translate(36 116) rotate(-12)">
        <rect x="-10" y="-10" width="20" height="20" rx="3" fill="#ef4a4f" stroke={LINE} strokeWidth="2.8" />
        <path d="M-4 5l4-10 4 10M-2.4 1h4.8" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(120 118) rotate(14)">
        <rect x="-9" y="-9" width="18" height="18" rx="3" fill="#3a95dc" stroke={LINE} strokeWidth="2.8" />
        <circle r="3.4" fill="#fff" />
      </g>
      <circle cx="64" cy="124" r="9" fill="#ffd66b" stroke={LINE} strokeWidth="2.8" />
      <path d="M56 121q8 5 16 0" stroke="#ef4a4f" strokeWidth="3" fill="none" />
      <path d="M90 116h8v8q0 5 5 5h4v5h-8q-9 0-9-9z" fill="#7ee08a" stroke={LINE} strokeWidth="2.6" strokeLinejoin="round" />
      <MonsterFace mood={mood} spec={FACE} idle={<IdleFace />} />
    </svg>
  );
}
