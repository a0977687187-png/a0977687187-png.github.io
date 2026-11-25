// 原創 SVG 角色共用的小工具（avatarRegistry 與 heroes/ 底下的英雄插畫共用）。
import { useId } from "react";

export type AvatarMood = "idle" | "attack" | "win" | "hurt" | "sad" | "ko";

export interface AvatarProps {
  mood: AvatarMood;
}

/** 英雄只有三種姿勢：待機、攻擊、勝利（其他表情一律當待機） */
export type HeroPoseName = "idle" | "attack" | "win";

export function heroPoseOf(mood: AvatarMood): HeroPoseName {
  return mood === "attack" ? "attack" : mood === "win" ? "win" : "idle";
}

// 同一畫面可能同時出現多隻角色，漸層與裁切 id 需唯一。
export function useSvgId(name: string): string {
  return `${useId().replace(/[^a-zA-Z0-9_-]/g, "")}-${name}`;
}

export const SVG_SIZE = { width: "100%", height: "100%" } as const;

/** 角色輪廓線的深藍色 */
export const INK = "#1b2d57";
