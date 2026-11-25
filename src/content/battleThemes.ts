// 戰鬥場景依怪獸屬性變換（說明書 3.3.2）。場景跟著怪獸設計資料走，新增怪獸時只要在
// monsterDesigns.ts 填 battleTheme，不需要改戰鬥畫面。
import { MONSTER_DESIGNS } from "./monsterDesigns";

export type BattleTheme = "meadow" | "city" | "volcano";

export function themeForMonster(monster: { name: string; avatar: string; designId?: string }): BattleTheme {
  const byDesign = monster.designId ? MONSTER_DESIGNS.find((d) => d.designId === monster.designId) : undefined;
  if (byDesign) return byDesign.battleTheme;
  // 初版建立的怪獸沒有 designId，用名字或專屬插畫比對
  const byName = MONSTER_DESIGNS.find((d) => d.name === monster.name);
  if (byName) return byName.battleTheme;
  const byAvatar = MONSTER_DESIGNS.find((d) => d.avatar === monster.avatar && d.avatar !== "monster-placeholder");
  return byAvatar?.battleTheme ?? "meadow";
}
