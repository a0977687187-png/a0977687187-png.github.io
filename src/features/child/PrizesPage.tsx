// 孩子端「獎品兌換」（說明書 3.6，家裡版 2026-07 做的，合併後改成遊戲風畫面）：
// 一般獎品只能在每週兌獎日換；家長標「隨時可換」的不受限制。
// 兌換時要家長在旁邊輸入 PIN 確認（verifyPin：只確認、不會打開家長模式）。
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import { useParentAuth } from "../../state/ParentAuthContext";
import { listPrizes, listRewardCoupons, redeemPrize } from "../../db/repository";
import type { Prize } from "../../types";
import { Modal } from "../../components/Modal";
import { PinPad } from "../../components/PinPad";
import { ArmedButton, NeedMore, PriceMath } from "../../components/KidConfirm";
import { BackIcon, CalendarIcon, CoinIcon, GiftIcon, TicketIcon } from "../../components/GameIcons";
import { sfx, vibrate } from "../battle/sfx";

const WEEKDAY_NAMES = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

function daysUntilWeekday(target: number): number {
  let diff = target - new Date().getDay();
  if (diff < 0) diff += 7;
  return diff;
}

type Step = "confirm" | "pin" | "done";

export function PrizesPage() {
  const { selectedChild, settings, refreshChildren } = useAppData();
  const { verifyPin, lockedUntil } = useParentAuth();
  const navigate = useNavigate();
  const childId = selectedChild?.id ?? null;
  const [prizes, setPrizes] = useState<Prize[] | null>(null);
  const [pendingCoupons, setPendingCoupons] = useState(0);
  const [picked, setPicked] = useState<Prize | null>(null);
  const [step, setStep] = useState<Step>("confirm");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    sfx.setEnabled(settings?.soundEnabled ?? true);
  }, [settings?.soundEnabled]);

  const reload = useCallback(async () => {
    if (!childId) return;
    const [list, coupons] = await Promise.all([listPrizes(childId), listRewardCoupons(childId)]);
    setPrizes(list.filter((p) => p.active).sort((a, b) => a.cost - b.cost));
    setPendingCoupons(coupons.filter((c) => !c.redeemed).length);
  }, [childId]);

  useEffect(() => {
    reload();
  }, [reload]);

  if (!selectedChild || !childId) {
    return (
      <div className="child-page">
        <div className="coming-soon">
          <p>尚未建立孩子資料。</p>
          <button className="primary-btn" onClick={() => navigate("/")}>
            回到冒險首頁
          </button>
        </div>
      </div>
    );
  }

  const points = selectedChild.pointsCache;
  const redemptionWeekday = selectedChild.redemptionWeekday ?? settings?.redemptionWeekday ?? null;
  const isRedemptionDay = redemptionWeekday === null || new Date().getDay() === redemptionWeekday;
  const canRedeemToday = (p: Prize) => isRedemptionDay || !!p.immediateRedeem;
  const outOfStock = (p: Prize) => p.stock !== undefined && p.stock <= 0;

  function open(prize: Prize) {
    sfx.unlock();
    setPicked(prize);
    setStep("confirm");
    setPin("");
    setError(null);
  }

  function close() {
    if (busy) return;
    setPicked(null);
  }

  async function onPinComplete(value: string) {
    if (!picked || !childId) return;
    if (!verifyPin(value)) {
      setPin("");
      setError(lockedUntil && Date.now() < lockedUntil ? "PIN 錯太多次了，請等一分鐘再試" : "PIN 不對喔，請爸爸媽媽再輸入一次");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await redeemPrize(childId, picked.id);
      await Promise.all([refreshChildren(), reload()]);
      setStep("done");
      sfx.fanfare();
      vibrate([90, 40, 140]);
    } catch (err) {
      setPin("");
      setError((err as Error).message || "兌換失敗，請再試一次");
    } finally {
      setBusy(false);
    }
  }

  const pickedCost = picked ? Math.max(0, Math.round(picked.cost)) : 0;
  const pickedShort = Math.max(0, pickedCost - points);

  return (
    <div className="child-page">
      <header className="page-header">
        <button className="round-btn" onClick={() => navigate("/")} aria-label="返回首頁">
          <BackIcon />
        </button>
        <h1 className="page-title">獎品兌換</h1>
      </header>

      <div className="page-body">
        {redemptionWeekday !== null && (
          <div className={`prize-day${isRedemptionDay ? " is-today" : ""}`}>
            <CalendarIcon />
            {isRedemptionDay
              ? "今天是兌獎日，所有獎品都可以換！"
              : `每週${WEEKDAY_NAMES[redemptionWeekday]}是兌獎日，還有 ${daysUntilWeekday(redemptionWeekday)} 天。標「隨時可換」的獎品今天就能換。`}
          </div>
        )}

        {pendingCoupons > 0 && (
          <button className="record-banner" onClick={() => navigate("/child/records?tab=coupons")}>
            <span className="badge-circle" style={{ "--tone": "#ff8a5b" } as CSSProperties} aria-hidden="true">
              <TicketIcon />
            </span>
            <span className="record-banner-text">
              <span className="record-banner-label">怪獸獎勵券</span>
              <span className="record-banner-caption">打倒怪獸拿到的券，在「我的紀錄」兌換</span>
            </span>
            <span className="count-pill">{pendingCoupons} 張券</span>
          </button>
        )}

        <span className="section-tag">用點數換獎品</span>
        {prizes === null ? (
          <p className="empty-note">載入中…</p>
        ) : prizes.length === 0 ? (
          <p className="empty-note">爸爸媽媽還沒有放獎品，可以跟他們說你想要什麼喔！</p>
        ) : (
          <div className="hero-grid">
            {prizes.map((p) => {
              const cost = Math.max(0, Math.round(p.cost));
              const short = Math.max(0, cost - points);
              const pct = cost > 0 ? Math.min(100, Math.round((points / cost) * 100)) : 100;
              const soldOut = outOfStock(p);
              const waiting = !canRedeemToday(p);
              const hint = soldOut
                ? "換完了"
                : short > 0
                  ? `還差 ${short} 點`
                  : waiting
                    ? `${WEEKDAY_NAMES[redemptionWeekday!]}才能換`
                    : "可以換了！";
              return (
                <button
                  key={p.id}
                  className={`hero-card prize-card${short === 0 && !waiting && !soldOut ? " can-buy" : ""}${soldOut ? " is-sold-out" : ""}`}
                  onClick={() => open(p)}
                  disabled={soldOut}
                  aria-label={`${p.name}，${cost} 點，${hint}`}
                >
                  {p.immediateRedeem && <span className="prize-tag">隨時可換</span>}
                  {p.wishId && <span className="prize-tag is-wish">我的願望</span>}
                  <span className="badge-circle prize-art" style={{ "--tone": "#ffb72b" } as CSSProperties} aria-hidden="true">
                    <GiftIcon />
                  </span>
                  <span className="hero-card-name">{p.name}</span>
                  <span className="hero-price" aria-hidden="true">
                    <CoinIcon />
                    {cost}
                  </span>
                  <span className="hero-save" aria-hidden="true">
                    <span className="hero-save-fill" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="hero-card-hint" aria-hidden="true">
                    {hint}
                    {p.stock !== undefined && !soldOut ? `・剩 ${p.stock} 個` : ""}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={picked !== null} onClose={close} className="kid-modal">
        {picked && (
          <div className="kid-sheet" role="dialog" aria-labelledby="prize-title">
            <span className="badge-circle xl" style={{ "--tone": "#ffb72b" } as CSSProperties} aria-hidden="true">
              <GiftIcon />
            </span>

            {step === "done" ? (
              <>
                <h3 className="kid-sheet-title" id="prize-title">
                  兌換成功！
                </h3>
                <p className="kid-sheet-text">記得跟爸爸媽媽拿【{picked.name}】喔！</p>
                <button className="primary-btn kid-sheet-btn" onClick={close}>
                  太好了！
                </button>
              </>
            ) : !canRedeemToday(picked) ? (
              <>
                <h3 className="kid-sheet-title" id="prize-title">
                  【{picked.name}】要等兌獎日喔
                </h3>
                <p className="kid-sheet-text">
                  每週{WEEKDAY_NAMES[redemptionWeekday!]}才能換，還有 {daysUntilWeekday(redemptionWeekday!)} 天。先把點數存好吧！
                </p>
                <PriceMath price={pickedCost} points={points} verb="價格" />
                <button className="secondary-btn kid-sheet-btn" onClick={close}>
                  知道了
                </button>
              </>
            ) : pickedShort > 0 ? (
              <>
                <h3 className="kid-sheet-title" id="prize-title">
                  想要【{picked.name}】嗎？
                </h3>
                <PriceMath price={pickedCost} points={points} verb="價格" />
                <NeedMore short={pickedShort} onTasks={() => navigate("/child/tasks")} />
                <button className="secondary-btn kid-sheet-btn" onClick={close}>
                  知道了
                </button>
              </>
            ) : step === "confirm" ? (
              <>
                <h3 className="kid-sheet-title" id="prize-title">
                  要換【{picked.name}】嗎？
                </h3>
                <PriceMath price={pickedCost} points={points} verb="價格" />
                <p className="kid-sheet-text">換的時候要請爸爸媽媽在旁邊輸入 PIN 喔。</p>
                <div className="btn-row">
                  <button className="secondary-btn kid-sheet-btn" onClick={close}>
                    再想想
                  </button>
                  <ArmedButton className="primary-btn kid-sheet-btn" onClick={() => setStep("pin")}>
                    要換！
                  </ArmedButton>
                </div>
              </>
            ) : (
              <>
                <h3 className="kid-sheet-title" id="prize-title">
                  請爸爸媽媽輸入 PIN
                </h3>
                <p className="kid-sheet-text">
                  兌換【{picked.name}】，扣 {pickedCost} 點
                </p>
                <PinPad value={pin} onChange={setPin} onComplete={onPinComplete} />
                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                <button className="secondary-btn kid-sheet-btn" onClick={close} disabled={busy}>
                  取消
                </button>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
