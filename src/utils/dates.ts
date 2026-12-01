// 日期顯示（台灣習慣：2026/11/24、11月22日 週日、18:05）
const DAY = 86_400_000;

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** 2026/11/24 */
export function formatDate(iso: string | undefined): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("zh-TW", { year: "numeric", month: "numeric", day: "numeric" });
}

/** 今天、昨天，或「11月22日 週日」 */
export function formatDayLabel(iso: string, now = new Date()): string {
  const diff = Math.round((startOfDay(now) - startOfDay(new Date(iso))) / DAY);
  if (diff === 0) return "今天";
  if (diff === 1) return "昨天";
  return new Date(iso).toLocaleDateString("zh-TW", { month: "long", day: "numeric", weekday: "short" });
}

/** 18:05 */
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** 同一天的紀錄放在一起用 */
export function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

// ---------- 心情打卡用的日期（一天一筆，用手機上的當地日期） ----------

const pad2 = (n: number) => String(n).padStart(2, "0");

/** 2026-11-05（補零，可以直接用字串比大小、排序） */
export function localDateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function dateFromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDaysToKey(key: string, days: number): string {
  const d = dateFromKey(key);
  d.setDate(d.getDate() + days);
  return localDateKey(d);
}

export const WEEKDAY_SHORT = ["日", "一", "二", "三", "四", "五", "六"];

/** 11/5（三） */
export function formatKeyShort(key: string): string {
  const d = dateFromKey(key);
  return `${d.getMonth() + 1}/${d.getDate()}（${WEEKDAY_SHORT[d.getDay()]}）`;
}

/** 早上 7:50、晚上 8:10（心情週曆看換心情的時間） */
export function formatClockWords(iso: string): string {
  const d = new Date(iso);
  const h = d.getHours();
  const period = h < 5 ? "凌晨" : h < 11 ? "早上" : h < 13 ? "中午" : h < 18 ? "下午" : "晚上";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${h12}:${pad2(d.getMinutes())}`;
}
