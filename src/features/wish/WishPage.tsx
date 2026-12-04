// 孩子端「許願池」（規劃書＋2026-12-01 定案）：許願瓶（最多 3 個等待中的願望）、爸媽的回信（信封）、
// 等待中的願望（可以收回）、夢想牆、我的願望紀錄。
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import {
  listMonsters,
  listPrizes,
  listRewardCoupons,
  listWishes,
  markWishSeen,
  setDreamOnWall,
  withdrawWish,
} from "../../db/repository";
import type { Monster, Prize, RewardCoupon, Wish } from "../../types";
import { MAX_PENDING_WISHES, wishCard } from "../../content/wishCards";
import { Modal } from "../../components/Modal";
import { BackIcon, StarIcon } from "../../components/GameIcons";
import { sfx } from "../battle/sfx";
import { WishBottle, EnvelopeArt } from "./WishArt";
import { WishCardView } from "./WishCardView";
import { WishReveal } from "./WishReveal";
import { daysUntilWeekday, redemptionWeekdayOf, wishTitle } from "./wishLogic";

const STATUS_STAMP: Record<Wish["status"], string> = {
  等待中: "等回信",
  獎品: "變成獎品",
  怪獸獎勵: "怪獸獎勵",
  約定: "約定卡",
  鼓勵: "夢想",
  婉拒: "這次先不行",
};

export function WishPage() {
  const { selectedChild, settings } = useAppData();
  const navigate = useNavigate();
  const childId = selectedChild?.id ?? null;
  const [wishes, setWishes] = useState<Wish[] | null>(null);
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [coupons, setCoupons] = useState<RewardCoupon[]>([]);
  const [opening, setOpening] = useState<Wish | null>(null);
  const [withdrawing, setWithdrawing] = useState<Wish | null>(null);
  const [unpinning, setUnpinning] = useState<Wish | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!childId) return;
    const [w, p, m, c] = await Promise.all([
      listWishes(childId),
      listPrizes(childId),
      listMonsters(childId),
      listRewardCoupons(childId),
    ]);
    setWishes(w);
    setPrizes(p);
    setMonsters(m);
    setCoupons(c);
  }, [childId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!selectedChild) {
    return (
      <div className="child-page">
        <p className="empty-note">還沒有孩子的資料，請爸爸媽媽先完成設定。</p>
      </div>
    );
  }

  const list = wishes ?? [];
  const pending = list.filter((w) => w.status === "等待中").sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const unseen = list
    .filter((w) => w.status !== "等待中" && !w.seenAt)
    .sort((a, b) => (a.respondedAt ?? "").localeCompare(b.respondedAt ?? ""));
  const dreams = list
    .filter((w) => w.status === "鼓勵" && w.seenAt && w.onWall !== false)
    .sort((a, b) => (b.respondedAt ?? "").localeCompare(a.respondedAt ?? ""));
  const history = list
    .filter((w) => w.status !== "等待中" && w.seenAt && !(w.status === "鼓勵" && w.onWall !== false))
    .sort((a, b) => (b.respondedAt ?? "").localeCompare(a.respondedAt ?? ""));
  const left = Math.max(0, MAX_PENDING_WISHES - pending.length);
  const weekday = redemptionWeekdayOf(selectedChild, settings);
  const countdown =
    weekday === null
      ? "爸爸媽媽會看你的願望，再回信給你。"
      : daysUntilWeekday(weekday) === 0
        ? "今天是兌獎日！爸爸媽媽會看你的願望。"
        : `爸爸媽媽會在兌獎日看你的願望，還有 ${daysUntilWeekday(weekday)} 天。`;

  async function openEnvelope(wish: Wish) {
    setOpening(wish);
    if (wish.status === "獎品" || wish.status === "怪獸獎勵" || wish.status === "約定") {
      sfx.setEnabled(settings?.soundEnabled ?? true);
      sfx.unlock();
      sfx.fanfare();
    }
    try {
      await markWishSeen(wish.id);
    } catch {
      // 沒記到「拆過」也沒關係，下次信封還會在
    }
  }

  async function closeEnvelope() {
    setOpening(null);
    await refresh();
  }

  async function confirmWithdraw() {
    if (!withdrawing) return;
    setError(null);
    try {
      await withdrawWish(withdrawing.id);
      setWithdrawing(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "收回失敗，請再試一次");
      setWithdrawing(null);
      await refresh();
    }
  }

  async function confirmUnpin() {
    if (!unpinning) return;
    await setDreamOnWall(unpinning.id, false);
    setUnpinning(null);
    await refresh();
  }

  return (
    <div className="child-page">
      <header className="page-header">
        <button className="round-btn" onClick={() => navigate("/")} aria-label="返回首頁">
          <BackIcon />
        </button>
        <h1 className="page-title">許願池</h1>
      </header>

      <div className="page-body wish-page">
        {wishes === null ? (
          <div className="splash-loading" aria-label="載入中">
            <span />
            <span />
            <span />
          </div>
        ) : (
          <>
            <section className="bottle-card" aria-label="許願瓶">
              <span className="bottle-art">
                <WishBottle count={pending.length} />
              </span>
              <div className="bottle-info">
                <span className="bottle-title">我的許願瓶</span>
                <span className="bottle-dots" aria-label={`還可以許 ${left} 個願`}>
                  {Array.from({ length: MAX_PENDING_WISHES }, (_, i) => (
                    <span key={i} className={`bottle-dot${i < pending.length ? " is-full" : ""}`} aria-hidden="true" />
                  ))}
                  <span className="bottle-left">{left > 0 ? `還可以許 ${left} 個願` : "許願瓶滿了"}</span>
                </span>
                <span className="bottle-countdown">{countdown}</span>
              </div>
              <button className="primary-btn bottle-cta" onClick={() => navigate("/child/wishes/new")} disabled={left === 0}>
                <StarIcon />
                {left > 0 ? "許一個願" : "等爸爸媽媽回信，或先收回一個"}
              </button>
            </section>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            {unseen.length > 0 && (
              <section className="wish-section" aria-label="爸爸媽媽的回信">
                <span className="section-tag">爸爸媽媽回信了！</span>
                <div className="envelope-list">
                  {unseen.map((w) => (
                    <button key={w.id} className="envelope-btn" onClick={() => void openEnvelope(w)}>
                      <span className="envelope-art" aria-hidden="true">
                        <EnvelopeArt />
                      </span>
                      <span className="envelope-text">
                        <span className="envelope-title">{wishTitle(w)}</span>
                        <span className="envelope-hint">點我打開</span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section className="wish-section" aria-label="等爸爸媽媽回信的願望">
              <span className="section-tag">等爸爸媽媽回信</span>
              {pending.length === 0 ? (
                <p className="records-hint">許願瓶裡還沒有願望。按「許一個願」，告訴爸爸媽媽你想要什麼！</p>
              ) : (
                <div className="wish-list">
                  {pending.map((w) => (
                    <WishCardView
                      key={w.id}
                      wish={w}
                      footer={
                        <button className="wish-withdraw" onClick={() => setWithdrawing(w)}>
                          收回這個願望
                        </button>
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            {dreams.length > 0 && (
              <section className="wish-section dream-wall" aria-label="我的夢想牆">
                <span className="section-tag">我的夢想牆</span>
                <div className="dream-grid">
                  {dreams.map((w) => {
                    const card = wishCard(w.cardId);
                    return (
                    <article key={w.id} className="dream-card">
                      <span className="dream-star" aria-hidden="true">
                        <StarIcon />
                      </span>
                      <span className="dream-title">{card ? `長大想當${card.label}` : `我的夢想：${wishTitle(w)}`}</span>
                      {card && w.text?.trim() && <span className="dream-sub">{w.text}</span>}
                      <span className="dream-reply">爸爸媽媽說：「{w.reply}」</span>
                      <button className="dream-unpin" onClick={() => setUnpinning(w)}>
                        拿下來
                      </button>
                    </article>
                    );
                  })}
                </div>
              </section>
            )}

            {history.length > 0 && (
              <section className="wish-section" aria-label="我的願望紀錄">
                <button className="redeemed-toggle" aria-expanded={showHistory} onClick={() => setShowHistory((v) => !v)}>
                  <span className="section-tag">我的願望紀錄（{history.length}）</span>
                  <span className="redeemed-toggle-hint">{showHistory ? "收起來" : "點我看看"}</span>
                </button>
                {showHistory && (
                  <div className="wish-list">
                    {history.map((w) => (
                      <WishCardView
                        key={w.id}
                        wish={w}
                        footer={<span className={`wish-stamp is-${w.status}`}>{STATUS_STAMP[w.status]}</span>}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            <p className="garden-note">許的願望，爸爸媽媽都會看到喔。</p>
          </>
        )}
      </div>

      {opening && (
        <WishReveal
          wish={opening}
          prize={prizes.find((p) => p.id === opening.prizeId)}
          monster={monsters.find((m) => m.id === opening.monsterId)}
          coupon={coupons.find((c) => c.id === opening.couponId)}
          onClose={() => void closeEnvelope()}
        />
      )}

      <Modal open={withdrawing !== null} onClose={() => setWithdrawing(null)} className="kid-modal">
        {withdrawing && (
          <div className="kid-sheet" role="dialog" aria-labelledby="withdraw-title">
            <h3 className="kid-sheet-title" id="withdraw-title">
              要收回這個願望嗎？
            </h3>
            <p className="kid-sheet-text">「{wishTitle(withdrawing)}」會從許願瓶拿出來，爸爸媽媽就看不到了。</p>
            <div className="btn-row">
              <button className="secondary-btn kid-sheet-btn" onClick={() => setWithdrawing(null)}>
                不要
              </button>
              <button className="primary-btn kid-sheet-btn" onClick={() => void confirmWithdraw()}>
                收回
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={unpinning !== null} onClose={() => setUnpinning(null)} className="kid-modal">
        {unpinning && (
          <div className="kid-sheet" role="dialog" aria-labelledby="unpin-title">
            <h3 className="kid-sheet-title" id="unpin-title">
              把這個夢想拿下來嗎？
            </h3>
            <p className="kid-sheet-text">「{wishTitle(unpinning)}」會收進「我的願望紀錄」，之後也可以再許新的夢想。</p>
            <div className="btn-row">
              <button className="secondary-btn kid-sheet-btn" onClick={() => setUnpinning(null)}>
                留著
              </button>
              <button className="primary-btn kid-sheet-btn" onClick={() => void confirmUnpin()}>
                拿下來
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
