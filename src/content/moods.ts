// 每日心情的 6 種情緒：顏色照 docs/UI設計參數.md（花園的花和家長心情週曆用同一組），
// 句子是 2026-11-30 跟家祥定的：先接住孩子的感受，難過、生氣這些再教一個小方法，不說「不要難過」。
import type { MoodKind } from "../types";

export interface MoodInfo {
  kind: MoodKind;
  /** 花瓣顏色 */
  color: string;
  /** 花瓣描邊（同色系深一階） */
  deep: string;
  /** 種好花之後說的話 */
  say: string;
}

export const MOODS: readonly MoodInfo[] = [
  { kind: "開心", color: "#ffb72b", deep: "#a8650a", say: "開心的花開了！有好事記得跟爸爸媽媽分享喔。" },
  { kind: "平靜", color: "#33c08f", deep: "#13704f", say: "平平靜靜，也是很棒的一天。" },
  { kind: "難過", color: "#3a95dc", deep: "#1b5a92", say: "謝謝你告訴我。難過的時候，可以找爸爸媽媽抱一抱。" },
  { kind: "生氣", color: "#ef4a4f", deep: "#8f1f2a", say: "生氣也沒關係，先慢慢深呼吸三次，好嗎？" },
  { kind: "害怕", color: "#7c6cf2", deep: "#4636b0", say: "害怕的時候，可以請爸爸媽媽陪著你。" },
  { kind: "擔心", color: "#ff8a5b", deep: "#b34a22", say: "把擔心說出來，心裡會輕一點喔。" },
];

const BY_KIND = new Map(MOODS.map((m) => [m.kind, m]));

export function moodInfo(kind: MoodKind): MoodInfo {
  return BY_KIND.get(kind) ?? MOODS[0];
}

/** 連續低落提醒看的 4 種心情 */
export const LOW_MOODS: ReadonlySet<MoodKind> = new Set<MoodKind>(["難過", "生氣", "害怕", "擔心"]);

/** 第一次打卡前的說明（2026-11-30 定案的字） */
export const MOOD_INTRO = {
  title: "這是你的心情小花園",
  lines: [
    "每天選一朵花告訴我你的心情，哪一種心情都可以，不會被罵，也不會扣點。",
    "爸爸媽媽也看得到你的花，這樣他們會更懂你。",
  ],
} as const;
