// 許願池的共用小工具：願望的標題、兌獎日倒數、哪些願望已經到了該回應的時候。
import type { Child, RewardCoupon, Settings, Wish } from "../../types";
import { wishCard } from "../../content/wishCards";
import { addDaysToKey, dateFromKey, localDateKey } from "../../utils/dates";

/** 願望的一句話：打的字 → 圖卡名稱 → 「我畫的願望」 */
export function wishTitle(wish: Pick<Wish, "text" | "cardId">): string {
  return wish.text?.trim() || wishCard(wish.cardId)?.label || "我畫的願望";
}

/** 這個孩子的兌獎日（孩子自己的設定優先，沒有就用全家的預設；都沒有＝null） */
export function redemptionWeekdayOf(child: Child | undefined, settings: Settings | null | undefined): number | null {
  return child?.redemptionWeekday ?? settings?.redemptionWeekday ?? null;
}

/** 離兌獎日還有幾天（今天就是＝0） */
export function daysUntilWeekday(weekday: number, today = localDateKey()): number {
  return (weekday - dateFromKey(today).getDay() + 7) % 7;
}

/** 最近一次（含今天）的兌獎日 */
function lastRedemptionDay(weekday: number, today: string): string {
  const back = (dateFromKey(today).getDay() - weekday + 7) % 7;
  return addDaysToKey(today, -back);
}

/**
 * 等待中的願望是不是已經到了該回應的時候（2026-12-01 定案：兌獎日當天開始提醒，回應完才收起來）。
 * 願望許下之後，只要經過了一次兌獎日（含許願當天就是兌獎日）就算到期；沒有設定兌獎日就馬上算到期。
 */
export function isWishDue(wish: Wish, weekday: number | null, today = localDateKey()): boolean {
  if (wish.status !== "等待中") return false;
  if (weekday === null) return true;
  return localDateKey(new Date(wish.createdAt)) <= lastRedemptionDay(weekday, today);
}

/** 約定卡預設的日期：最近的週六（今天就是週六就選今天） */
export function nextSaturdayKey(today = localDateKey()): string {
  return addDaysToKey(today, (6 - dateFromKey(today).getDay() + 7) % 7);
}

export function isPromise(coupon: RewardCoupon): boolean {
  return coupon.kind === "promise";
}

/** 約定卡過了約好的日子還沒做到 */
export function isPromiseOverdue(coupon: RewardCoupon, today = localDateKey()): boolean {
  return isPromise(coupon) && !coupon.redeemed && !!coupon.promiseDate && coupon.promiseDate < today;
}

/** 約好的日子到了（含今天）還沒做到：孩子的約定卡提醒「記得提醒爸爸媽媽」 */
export function isPromiseDue(coupon: RewardCoupon, today = localDateKey()): boolean {
  return isPromise(coupon) && !coupon.redeemed && !!coupon.promiseDate && coupon.promiseDate <= today;
}
