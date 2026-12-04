// 家長首頁（快速給點）最上面的許願池提醒（2026-12-01 定案）：
// - 兌獎日當天開始：「今天是兌獎日，有 N 個願望等你回應」，願望都回應完才收起來（沒設定兌獎日就有願望就提醒）。
// - 約定卡過了約好的日子還沒做到：「跟小明約好 12/6『一起做點心』，做到了嗎？」→ 做到了／改日期。
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import { listRewardCoupons, listWishes, redeemCoupon, updatePromiseDate } from "../../db/repository";
import type { RewardCoupon, Wish } from "../../types";
import { Modal } from "../../components/Modal";
import { BackIcon, StarIcon, TicketIcon } from "../../components/GameIcons";
import { formatKeyShort, localDateKey } from "../../utils/dates";
import { daysUntilWeekday, isPromiseOverdue, isWishDue, redemptionWeekdayOf } from "./wishLogic";

export function WishNotices({ onChanged }: { onChanged: () => void }) {
  const { children, settings } = useAppData();
  const navigate = useNavigate();
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [coupons, setCoupons] = useState<RewardCoupon[]>([]);
  const [rescheduling, setRescheduling] = useState<{ coupon: RewardCoupon; date: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const [w, c] = await Promise.all([listWishes().catch(() => []), listRewardCoupons().catch(() => [])]);
    setWishes(w);
    setCoupons(c);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const childById = new Map(children.map((c) => [c.id, c]));
  const weekdayOf = (childId: string) => redemptionWeekdayOf(childById.get(childId), settings);
  const due = wishes.filter((w) => childById.has(w.childId) && isWishDue(w, weekdayOf(w.childId)));
  const overdue = coupons
    .filter((c) => childById.has(c.childId) && isPromiseOverdue(c))
    .sort((a, b) => (a.promiseDate ?? "").localeCompare(b.promiseDate ?? ""));

  let dueTitle = "";
  if (due.length > 0) {
    const days = due.map((w) => weekdayOf(w.childId));
    dueTitle = days.some((d) => d !== null && daysUntilWeekday(d) === 0)
      ? `今天是兌獎日，有 ${due.length} 個願望等你回應`
      : days.some((d) => d === null)
        ? `有 ${due.length} 個願望等你回應`
        : `兌獎日過了，還有 ${due.length} 個願望還沒回應`;
  }

  async function markDone(coupon: RewardCoupon) {
    if (busy) return;
    setBusy(true);
    try {
      await redeemCoupon(coupon.id);
      await refresh();
      onChanged();
    } finally {
      setBusy(false);
    }
  }

  async function saveReschedule() {
    if (!rescheduling || busy) return;
    setBusy(true);
    setError(null);
    try {
      await updatePromiseDate(rescheduling.coupon.id, rescheduling.date);
      setRescheduling(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "改日期失敗，請再試一次");
    } finally {
      setBusy(false);
    }
  }

  if (due.length === 0 && overdue.length === 0) return null;

  return (
    <>
      {due.length > 0 && (
        <button className="notice-card wish-notice-card" onClick={() => navigate("/parent/rewards/wishes")}>
          <span className="notice-icon" aria-hidden="true">
            <StarIcon />
          </span>
          <span className="notice-text">
            <b>{dueTitle}</b>
            <small>一起看孩子的願望：變成獎品、怪獸獎勵、約定卡，或寫一句理由</small>
          </span>
          <span className="notice-go" aria-hidden="true">
            <BackIcon />
          </span>
        </button>
      )}

      {overdue.map((c) => {
        const child = childById.get(c.childId);
        return (
          <div key={c.id} className="notice-card is-static wish-notice-card">
            <span className="notice-icon" aria-hidden="true">
              <TicketIcon />
            </span>
            <span className="notice-text">
              <b>
                跟{child?.name}約好 {c.promiseDate ? formatKeyShort(c.promiseDate) : ""}「{c.reward}」，做到了嗎？
              </b>
              <small>約定卡（許願池）。臨時不行可以改日期，孩子那邊會看到新的日子。</small>
            </span>
            <div className="btn-row wish-notice-actions">
              <button
                className="secondary-btn sm"
                disabled={busy}
                onClick={() => setRescheduling({ coupon: c, date: localDateKey() })}
              >
                改日期
              </button>
              <button className="primary-btn sm" disabled={busy} onClick={() => void markDone(c)}>
                做到了
              </button>
            </div>
          </div>
        );
      })}

      <Modal open={rescheduling !== null} onClose={() => setRescheduling(null)}>
        {rescheduling && (
          <div className="stack">
            <h3>改約定的日期</h3>
            <p className="text-muted" style={{ margin: 0 }}>
              「{rescheduling.coupon.reward}」改到哪一天？
            </p>
            <label className="field">
              <span className="field-label">新的日期</span>
              <input
                type="date"
                value={rescheduling.date}
                min={localDateKey()}
                onChange={(e) => setRescheduling({ ...rescheduling, date: e.target.value })}
              />
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="btn-row">
              <button className="secondary-btn" onClick={() => setRescheduling(null)}>
                取消
              </button>
              <button className="primary-btn" disabled={busy || !rescheduling.date} onClick={() => void saveReschedule()}>
                改好了
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
