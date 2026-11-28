// 英雄插畫共用零件：和「小勇者阿光」同一套比例（viewBox 0 0 140 150、面向右邊）。
// 2026-11 合併時新增的 5 位英雄（小夜、胖達、愛麗絲、阿秋、凱爾）都用這裡的手腳、臉和姿勢位置，
// 各自只畫服裝、髮型和武器，畫風才會跟原本 6 位一致。
import type { JSX } from "react";
import { INK, type HeroPoseName } from "../avatarKit";

/** 前手與武器在三種姿勢的位置（和阿光相同）：武器把手在原點、刀身朝 -y */
export const HERO_POSE: Record<HeroPoseName, { arm: string; hand: [number, number]; weapon: string }> = {
  idle: { arm: "M86 102Q94 110 100 110", hand: [100, 110], weapon: "translate(100 110) rotate(30)" },
  attack: { arm: "M86 102Q100 100 112 98", hand: [112, 98], weapon: "translate(112 98) rotate(96)" },
  win: { arm: "M86 100Q100 90 101 68", hand: [101, 68], weapon: "translate(101 68) rotate(10)" },
};

/** 手臂：深藍粗線包著衣服顏色 */
export function Limb({ d, color }: { d: string; color: string }): JSX.Element {
  return (
    <>
      <path d={d} stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d={d} stroke={color} strokeWidth="6" strokeLinecap="round" fill="none" />
    </>
  );
}

/** 後面那隻手（在身體後方） */
export function BackArm({ sleeve, skin }: { sleeve: string; skin: string }): JSX.Element {
  return (
    <>
      <Limb d="M52 104q-12 8-13 19" color={sleeve} />
      <circle cx="39" cy="124" r="5.5" fill={skin} stroke={INK} strokeWidth="3" />
    </>
  );
}

/** 兩條腿和鞋子 */
export function Legs({ pants, shoes }: { pants: string; shoes: string }): JSX.Element {
  return (
    <>
      <rect x="55" y="120" width="12" height="16" rx="5" fill={pants} stroke={INK} strokeWidth="3" />
      <rect x="73" y="120" width="12" height="16" rx="5" fill={pants} stroke={INK} strokeWidth="3" />
      <ellipse cx="61" cy="139" rx="10.5" ry="6" fill={shoes} stroke={INK} strokeWidth="3" />
      <ellipse cx="81" cy="139" rx="10.5" ry="6" fill={shoes} stroke={INK} strokeWidth="3" />
    </>
  );
}

/**
 * 人形英雄的臉（眼睛在 62／85、嘴巴在 73 附近）：待機微笑、攻擊皺眉張嘴、勝利瞇眼大笑。
 * hideMouth：戴面罩的角色（小夜）只畫眼睛。
 */
export function KidFace({ pose, hideMouth = false, blush = "#ff8a6a" }: { pose: HeroPoseName; hideMouth?: boolean; blush?: string }): JSX.Element {
  return (
    <>
      <ellipse cx="54" cy="81" rx="6" ry="3.8" fill={blush} opacity=".55" />
      <ellipse cx="94" cy="81" rx="6" ry="3.8" fill={blush} opacity=".55" />
      {pose === "win" ? (
        <>
          <path d="M56 71q6-8 12 0M79 71q6-8 12 0" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {!hideMouth && <path d="M63 79q11 14 22 0z" fill="#c9333b" stroke={INK} strokeWidth="3" strokeLinejoin="round" />}
        </>
      ) : (
        <>
          <ellipse cx="62" cy="70" rx="5.5" ry={pose === "attack" ? 6 : 7} fill={INK} />
          <ellipse cx="85" cy="70" rx="5.5" ry={pose === "attack" ? 6 : 7} fill={INK} />
          <circle cx="60.3" cy="67.5" r="2" fill="#fff" />
          <circle cx="83.3" cy="67.5" r="2" fill="#fff" />
          {pose === "attack" && <path d="M55 59l12 4M92 59l-12 4" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />}
          {!hideMouth &&
            (pose === "attack" ? (
              <path d="M65 79q8 11 16 0z" fill="#c9333b" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            ) : (
              <path d="M67 81q6 5.5 12 0" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
            ))}
        </>
      )}
    </>
  );
}

/** 皮膚漸層的兩個色票（每個檔案用 useSvgId 建自己的 id） */
export const SKIN_STOPS = ["#ffe8cc", "#ffc996"] as const;
