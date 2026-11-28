// 怪獸共用的受擊／快哭／倒地表情（2026-11 合併時補畫的 7 隻怪獸共用，畫法跟懶惰泥怪一致）。
// 每隻怪獸只要提供眼睛、嘴巴的位置和自己的「待機」表情（個性都在待機表情裡）。
import type { JSX } from "react";
import type { AvatarMood } from "../avatarKit";

export interface FaceSpec {
  /** 這隻怪獸的輪廓線顏色（身體色的深色版） */
  line: string;
  /** 左眼 x, y、右眼 x, y */
  eyes: [number, number, number, number];
  /** 眼睛半徑 */
  eyeR: number;
  /** 眼珠顏色 */
  pupil: string;
  /** 嘴巴中心 */
  mouth: [number, number];
  /** 張開的嘴巴裡面的深色 */
  mouthFill: string;
  /** 舌頭顏色 */
  tongue: string;
  /** 有鳥嘴的怪獸（鸚鵡）不畫嘴巴，鳥嘴本身就在臉上 */
  beak?: boolean;
}

const TEAR = "#7cc8f5";

export function MonsterFace({ mood, spec, idle }: { mood: AvatarMood; spec: FaceSpec; idle: JSX.Element }): JSX.Element {
  const { line, eyeR: r, pupil, mouthFill, tongue, beak } = spec;
  const [lx, ly, rx, ry] = spec.eyes;
  const [mx, my] = spec.mouth;

  if (mood === "hurt") {
    // 被打到：眼睛擠成 > <、嘴巴張大、噴汗
    const w = r * 1.05;
    const h = r * 0.62;
    return (
      <>
        <path
          d={`M${lx - w / 2} ${ly - h}l${w} ${h}-${w} ${h}M${rx + w / 2} ${ry - h}l-${w} ${h} ${w} ${h}`}
          fill="none"
          stroke={line}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {!beak && (
          <>
            <ellipse cx={mx} cy={my + 1} rx={r * 0.85} ry={r * 0.78} fill={mouthFill} stroke={line} strokeWidth="3" />
            <path d={`M${mx - r * 0.55} ${my + r * 0.35}q${r * 0.55}-${r * 0.42} ${r * 1.1} 0-${r * 0.2} ${r * 0.42}-${r * 0.55} ${r * 0.42}t-${r * 0.55}-${r * 0.42}z`} fill={tongue} />
          </>
        )}
        <path
          d={`M${rx + r + 14} ${ry - r - 12}c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z`}
          fill="#8fd3ff"
          stroke={line}
          strokeWidth="2.5"
        />
        <path d={`M${lx - r - 6} ${ly - 4}l-9-6M${lx - r - 1} ${ly - r - 2}l-5-9`} stroke={line} strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }

  if (mood === "sad") {
    // 血量剩不到 30%：八字眉、水汪汪的大眼睛、眼淚、波浪嘴
    const R = r * 1.08;
    return (
      <>
        <path
          d={`M${lx - R - 2} ${ly - R - 3}L${lx + R * 0.55} ${ly - R - 9}M${rx + R + 2} ${ry - R - 3}L${rx - R * 0.55} ${ry - R - 9}`}
          stroke={line}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx={lx} cy={ly} r={R} fill="#fff" stroke={line} strokeWidth="3.5" />
        <circle cx={rx} cy={ry} r={R} fill="#fff" stroke={line} strokeWidth="3.5" />
        <circle cx={lx + 1} cy={ly - 1} r={R * 0.6} fill={pupil} />
        <circle cx={rx - 1} cy={ry - 1} r={R * 0.6} fill={pupil} />
        <circle cx={lx - R * 0.22} cy={ly - R * 0.32} r={R * 0.22} fill="#fff" />
        <circle cx={rx - R * 0.22} cy={ry - R * 0.32} r={R * 0.22} fill="#fff" />
        <path
          d={`M${lx - R} ${ly + R * 0.75}q${R} ${R * 0.5} ${R * 2} 0M${rx - R} ${ry + R * 0.75}q${R} ${R * 0.5} ${R * 2} 0`}
          stroke={TEAR}
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M${lx - R * 0.8} ${ly + R}q-3 ${R * 0.7} 1 ${R * 1.4}M${rx + R * 0.8} ${ry + R}q3 ${R * 0.7}-1 ${R * 1.4}`}
          stroke={TEAR}
          strokeWidth="4.5"
          fill="none"
          strokeLinecap="round"
          opacity=".9"
        />
        {!beak && (
          <path
            d={`M${mx - 14} ${my + 2}q3.5-5 7 0t7 0 7 0 7 0`}
            fill="none"
            stroke={line}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </>
    );
  }

  if (mood === "ko") {
    // 倒地：X 眼、吐舌頭
    const s = r * 0.75;
    return (
      <>
        <path
          d={`M${lx - s} ${ly - s}l${s * 2} ${s * 2}M${lx + s} ${ly - s}l-${s * 2} ${s * 2}M${rx - s} ${ry - s}l${s * 2} ${s * 2}M${rx + s} ${ry - s}l-${s * 2} ${s * 2}`}
          stroke={line}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {!beak && (
          <>
            <path d={`M${mx - 12} ${my}q12 7 24 0`} fill="none" stroke={line} strokeWidth="3.5" strokeLinecap="round" />
            <path d={`M${mx} ${my + 3}q0 10 6.5 10t5-9`} fill={tongue} stroke={line} strokeWidth="2.5" strokeLinejoin="round" />
          </>
        )}
      </>
    );
  }

  return idle;
}
