// 家長「獎勵券」（說明書 3.3.1）：孩子打倒怪獸拿到的兌換券，兌現後在這裡標記「已兌現」。
import { useCallback, useEffect, useRef, useState } from "react";
import { useAppData } from "../../state/AppDataContext";
import { listMonsters, listRewardCoupons, redeemCoupon, updatePromiseDate } from "../../db/repository";
import type { RewardCoupon } from "../../types";
import { CouponTicket } from "../../components/CouponTicket";
import { Modal } from "../../components/Modal";
import { HeartIcon, TicketIcon } from "../../components/GameIcons";
import { localDateKey } from "../../utils/dates";
import { isPromiseOverdue } from "../wish/wishLogic";
import { ChildChips } from "./ChildChips";
import { useParentOutlet } from "./parentOutlet";

export function CouponManager() {
  const { selectedChild } = useAppData();
  const { refreshBadges } = useParentOutlet();
  const childId = selectedChild?.id ?? null;
  const [coupons, setCoupons] = useState<RewardCoupon[]>([]);
  const [avatars, setAvatars] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState<RewardCoupon | null>(null);
  const [rescheduling, setRescheduling] = useState<{ coupon: RewardCoupon; date: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const refresh = useCallback(async () => {
    if (!childId) return;
    const [list, monsters] = await Promise.all([listRewardCoupons(childId), listMonsters(childId)]);
    setCoupons(list);
    setAvatars(Object.fromEntries(monsters.map((m) => [m.id, m.avatar])));
  }, [childId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  async function confirmRedeem() {
    if (!confirm || busy) return;
    const coupon = confirm;
    setBusy(true);
    setError(null);
    try {
      await redeemCoupon(coupon.id);
      setConfirm(null);
      await refresh();
      refreshBadges();
      showToast(
        coupon.kind === "promise"
          ? `約定「${coupon.reward}」做到了，孩子的約定卡蓋上章了！`
          : `已兌現「${coupon.reward}」，記得跟孩子說聲恭喜！`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "標記失敗，請再試一次");
    } finally {
      setBusy(false);
    }
  }

  function showToast(message: string) {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }

  async function saveReschedule() {
    if (!rescheduling || busy) return;
    setBusy(true);
    setError(null);
    try {
      await updatePromiseDate(rescheduling.coupon.id, rescheduling.date);
      setRescheduling(null);
      await refresh();
      showToast("改好日期了，孩子的約定卡會顯示新的日子");
    } catch (err) {
      setError(err instanceof Error ? err.message : "改日期失敗，請再試一次");
    } finally {
      setBusy(false);
    }
  }

  if (!selectedChild) {
    return <p className="empty-hint">請先在「孩子管理」新增孩子。</p>;
  }

  const pending = coupons.filter((c) => !c.redeemed).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const redeemed = coupons
    .filter((c) => c.redeemed)
    .sort((a, b) => (b.redeemedAt ?? b.createdAt).localeCompare(a.redeemedAt ?? a.createdAt));
  const avatarOf = (c: RewardCoupon) => avatars[c.monsterId] ?? "monster-placeholder";

  return (
    <div className="stack">
      <ChildChips />
      <div className="section-head">
        <h2 className="section-head-title">{selectedChild.name} 的獎勵券</h2>
      </div>
      <p className="p-note">
        孩子打倒怪獸就會拿到一張兌換券。給完獎勵後按「標記已兌現」，孩子的券匣會蓋上「已兌現」章。許願池的約定卡也在這裡，一起做完按「做到了」。
      </p>

      <h3 className="section-tag">待兌現（{pending.length}）</h3>
      {pending.length === 0 ? (
        <p className="empty-hint">目前沒有待兌現的獎勵券。</p>
      ) : (
        <div className="ticket-list">
          {pending.map((c) =>
            c.kind === "promise" ? (
              <CouponTicket
                key={c.id}
                coupon={c}
                avatar=""
                note={isPromiseOverdue(c) ? "約好的日子過了，做到了嗎？臨時不行可以改日期。" : undefined}
                action={
                  <span className="ticket-actions">
                    <button
                      className="secondary-btn sm ticket-action"
                      disabled={busy}
                      onClick={() => setRescheduling({ coupon: c, date: c.promiseDate ?? localDateKey() })}
                    >
                      改日期
                    </button>
                    <button className="primary-btn sm ticket-action" disabled={busy} onClick={() => setConfirm(c)}>
                      做到了
                    </button>
                  </span>
                }
              />
            ) : (
              <CouponTicket
                key={c.id}
                coupon={c}
                avatar={avatarOf(c)}
                action={
                  <button className="primary-btn sm ticket-action" disabled={busy} onClick={() => setConfirm(c)}>
                    標記已兌現
                  </button>
                }
              />
            )
          )}
        </div>
      )}

      <h3 className="section-tag">已兌現（{redeemed.length}）</h3>
      {redeemed.length === 0 ? (
        <p className="empty-hint">兌現過的券會留在這裡當紀錄。</p>
      ) : (
        <div className="ticket-list">
          {redeemed.map((c) => (
            <CouponTicket key={c.id} coupon={c} avatar={avatarOf(c)} />
          ))}
        </div>
      )}

      {toast && (
        <div className="parent-toast" role="status">
          <TicketIcon />
          {toast}
        </div>
      )}

      <Modal open={rescheduling !== null} onClose={() => setRescheduling(null)}>
        {rescheduling && (
          <div className="stack">
            <h3>改約定的日期</h3>
            <p className="text-muted" style={{ margin: 0 }}>
              「{rescheduling.coupon.reward}」改到哪一天？孩子的約定卡會顯示新的日子。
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
              <button className="primary-btn" onClick={() => void saveReschedule()} disabled={busy || !rescheduling.date}>
                改好了
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={confirm !== null} onClose={() => setConfirm(null)}>
        {confirm && (
          <div className="stack">
            <h3>{confirm.kind === "promise" ? "這個約定做到了嗎？" : "已經兌現這張券了嗎？"}</h3>
            <div className="redeem-preview">
              <span className="redeem-preview-icon" aria-hidden="true">
                <TicketIcon />
              </span>
              <div>
                <div className="redeem-preview-reward">{confirm.reward}</div>
                <div className="text-muted">
                  {confirm.kind === "promise" ? "跟孩子的約定卡（許願池）" : `打倒【${confirm.monsterName}】拿到的獎勵`}
                </div>
              </div>
            </div>
            <p className="text-muted row" style={{ margin: 0 }}>
              <span style={{ width: 20, height: 20, flex: "none" }}>
                <HeartIcon />
              </span>
              {confirm.kind === "promise"
                ? "說到做到，孩子會更相信爸爸媽媽的約定"
                : "兌現時跟孩子一起回顧：打倒這隻怪獸靠的是哪些好習慣"}
            </p>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="btn-row">
              <button className="secondary-btn" onClick={() => setConfirm(null)}>
                取消
              </button>
              <button className="primary-btn" onClick={confirmRedeem} disabled={busy}>
                {confirm.kind === "promise" ? "做到了" : "確認兌現"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
