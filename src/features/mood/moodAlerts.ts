// 連續低落提醒（規劃書＋2026-11-30 定案）：
// - 只看有打卡的日子（沒打卡的日子跳過不看，孩子低落時常常什麼都不想說）。
// - 最近連續 3 次打卡都是難過／生氣／害怕／擔心，而且這 3 次都在最近 7 天裡，就提醒。
// - 一天換過心情的，用最後選的那朵算。
// - 家長按「我知道了」收起來；爸爸、媽媽的手機各自記（存在這支手機），兩個人都會看到。
// - 收起來之後，孩子還是一直低落，再多 3 次低落打卡會再提醒一次；中間選了開心或平靜，就重新算。
import type { Child, MoodEntry, MoodKind } from "../../types";
import { LOW_MOODS } from "../../content/moods";
import { addDaysToKey, localDateKey } from "../../utils/dates";

export interface LowMoodAlert {
  childId: string;
  /** 這一串低落打卡的第一天（用來分辨是不是同一串） */
  runStart: string;
  /** 連續幾次低落打卡 */
  runLength: number;
  /** 最近幾次低落打卡（由舊到新，最多 7 次），提醒卡上排出這幾天的花 */
  days: Array<{ date: string; mood: MoodKind }>;
}

export const LOW_MOOD_RUN = 3;
const WINDOW_DAYS = 7;

/** 算出某個孩子現在有沒有連續低落提醒（不管家長按過「我知道了」沒有） */
export function findLowMoodAlert(childId: string, entries: MoodEntry[], today = localDateKey()): LowMoodAlert | null {
  const checkins = entries
    .filter((e) => e.childId === childId && e.source === "checkin" && e.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  let run = 0;
  for (let i = checkins.length - 1; i >= 0 && LOW_MOODS.has(checkins[i].mood); i--) run++;
  if (run < LOW_MOOD_RUN) return null;
  // 最近 3 次都要在 7 天內（今天算第 1 天）
  const third = checkins[checkins.length - LOW_MOOD_RUN];
  if (third.date < addDaysToKey(today, -(WINDOW_DAYS - 1))) return null;
  const runDays = checkins.slice(checkins.length - run);
  return {
    childId,
    runStart: runDays[0].date,
    runLength: run,
    days: runDays.slice(-WINDOW_DAYS).map((e) => ({ date: e.date, mood: e.mood })),
  };
}

export function findLowMoodAlerts(children: Child[], entries: MoodEntry[], today = localDateKey()): LowMoodAlert[] {
  return children
    .map((c) => findLowMoodAlert(c.id, entries, today))
    .filter((a): a is LowMoodAlert => a !== null);
}

// ---------- 「我知道了」：存在這支手機 ----------

const ACK_KEY = "yuzu-mood-alert-ack";

type AckMap = Record<string, { start: string; run: number }>;

function readAcks(): AckMap {
  try {
    const raw = localStorage.getItem(ACK_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" ? (parsed as AckMap) : {};
  } catch {
    return {};
  }
}

export function isAlertAcknowledged(alert: LowMoodAlert): boolean {
  const ack = readAcks()[alert.childId];
  return !!ack && ack.start === alert.runStart && alert.runLength < ack.run + LOW_MOOD_RUN;
}

export function acknowledgeAlert(alert: LowMoodAlert): void {
  try {
    const acks = readAcks();
    acks[alert.childId] = { start: alert.runStart, run: alert.runLength };
    localStorage.setItem(ACK_KEY, JSON.stringify(acks));
  } catch {
    // 私密瀏覽等情況存不了，提醒下次還會出現，不影響其他功能
  }
}
