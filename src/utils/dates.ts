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
