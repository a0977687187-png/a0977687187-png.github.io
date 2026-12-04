// 家長「兌獎 → 許願池」（規劃書＋2026-12-01 定案）：孩子的願望一律給爸媽看，兌獎日一起回應。
// 想要的東西／想做的事：變成獎品（只能換一次）、變成怪獸獎勵（排隊中的怪獸或新增一隻）、這次先不行
// 想跟爸媽一起：約定時間（約定卡）、這次先不行；長大的夢想：回一句鼓勵（貼到夢想牆）
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useAppData } from "../../state/AppDataContext";
import {
  changeWishKind,
  compareQueue,
  estimateDailyPoints,
  listMonsters,
  listWishes,
  respondWishDecline,
  respondWishDream,
  respondWishNewMonster,
  respondWishPrize,
  respondWishPromise,
  respondWishQueuedMonster,
  type MonsterDraft,
} from "../../db/repository";
import type { Child, Monster, Wish, WishKind } from "../../types";
import { DECLINE_PHRASES, DREAM_PHRASES, WISH_KINDS, wishCard } from "../../content/wishCards";
import { Modal } from "../../components/Modal";
import { ChildAvatar } from "../../components/ChildAvatar";
import { MonsterArt } from "../../components/MonsterArt";
import { StarIcon } from "../../components/GameIcons";
import { formatDate, formatKeyShort, localDateKey } from "../../utils/dates";
import { WishCardView } from "../wish/WishCardView";
import { WishKindArt } from "../wish/WishArt";
import { isWishDue, nextSaturdayKey, redemptionWeekdayOf, wishTitle } from "../wish/wishLogic";
import { MonsterForm } from "./MonsterManager";
import { useParentOutlet } from "./parentOutlet";

type Mode = "prize" | "monster" | "promise" | "decline" | "dream";

const OUTCOME: Record<Exclude<Wish["status"], "等待中">, string> = {
  獎品: "變成獎品",
  怪獸獎勵: "怪獸獎勵",
  約定: "約定卡",
  鼓勵: "夢想鼓勵",
  婉拒: "這次先不行",
};

function actionsFor(kind: WishKind): Array<{ mode: Mode; label: string; primary?: boolean }> {
  switch (kind) {
    case "想要的東西":
    case "想做的事":
      return [
        { mode: "prize", label: "變成獎品", primary: true },
        { mode: "monster", label: "變成怪獸獎勵", primary: true },
        { mode: "decline", label: "這次先不行" },
      ];
    case "想跟爸媽一起":
      return [
        { mode: "promise", label: "約定時間", primary: true },
        { mode: "decline", label: "這次先不行" },
      ];
    case "長大的夢想":
      return [{ mode: "dream", label: "回一句鼓勵", primary: true }];
  }
}

export function WishManager() {
  const { children, settings } = useAppData();
  const { refreshBadges } = useParentOutlet();
  const [wishes, setWishes] = useState<Wish[] | null>(null);
  const [responding, setResponding] = useState<{ wish: Wish; mode: Mode } | null>(null);
  const [kindEditing, setKindEditing] = useState<Wish | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const refresh = useCallback(async () => {
    setWishes(await listWishes());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function showToast(message: string) {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3000);
  }

  async function finished(message: string) {
    setResponding(null);
    await refresh();
    refreshBadges();
    showToast(message);
  }

  async function saveKind(kind: WishKind) {
    if (!kindEditing) return;
    setError(null);
    try {
      await changeWishKind(kindEditing.id, kind);
      setKindEditing(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "改種類失敗，請再試一次");
    }
  }

  const childById = new Map(children.map((c) => [c.id, c]));
  const list = (wishes ?? []).filter((w) => childById.has(w.childId));
  const pending = list.filter((w) => w.status === "等待中").sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const done = list
    .filter((w) => w.status !== "等待中")
    .sort((a, b) => (b.respondedAt ?? "").localeCompare(a.respondedAt ?? ""))
    .slice(0, 40);

  return (
    <div className="stack">
      <p className="p-note">
        孩子許的願望都在這裡，兌獎日一起回應。想要的東西、想做的事可以變成獎品或怪獸獎勵；想跟爸媽一起的變成約定卡；夢想回一句鼓勵。做不到的，寫一句理由告訴孩子。
      </p>

      <h3 className="section-tag">等你回應（{pending.length}）</h3>
      {wishes === null ? (
        <div className="splash-loading" aria-label="載入中">
          <span />
          <span />
          <span />
        </div>
      ) : pending.length === 0 ? (
        <p className="empty-hint">目前沒有等待回應的願望。孩子在首頁「我的小天地 → 許願池」許願後會出現在這裡。</p>
      ) : (
        pending.map((w) => {
          const child = childById.get(w.childId)!;
          const due = isWishDue(w, redemptionWeekdayOf(child, settings));
          return (
            <div key={w.id} className="card wish-admin">
              <div className="wish-admin-head">
                <ChildAvatar avatar={child.avatar} size={32} />
                <span className="wish-admin-name">{child.name}</span>
                <span className="wish-admin-date">{formatDate(w.createdAt)} 許願</span>
                {due && <span className="mm-step live">該回應了</span>}
              </div>
              <WishCardView
                wish={w}
                onDrawingClick={w.drawing ? () => setZoom(w.drawing ?? null) : undefined}
                footer={
                  <button className="wish-kind-edit" onClick={() => setKindEditing(w)}>
                    改種類
                  </button>
                }
              />
              <div className="wish-admin-actions">
                {actionsFor(w.kind).map((a) => (
                  <button
                    key={a.mode}
                    className={`${a.primary ? "primary-btn" : "secondary-btn"} sm`}
                    onClick={() => setResponding({ wish: w, mode: a.mode })}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })
      )}

      {done.length > 0 && (
        <>
          <button className="redeemed-toggle" aria-expanded={showDone} onClick={() => setShowDone((v) => !v)}>
            <span className="section-tag">已經回應（{done.length}）</span>
            <span className="redeemed-toggle-hint">{showDone ? "收起來" : "點我看看"}</span>
          </button>
          {showDone &&
            done.map((w) => {
              const child = childById.get(w.childId)!;
              return (
                <div key={w.id} className="card wish-done-row">
                  <ChildAvatar avatar={child.avatar} size={30} />
                  <span className="wish-done-text">
                    <b>
                      {child.name}：{wishTitle(w)}
                    </b>
                    <small>
                      {formatDate(w.respondedAt)} 回應
                      {w.reply ? `・「${w.reply}」` : ""}
                      {!w.seenAt ? "・孩子還沒拆信" : ""}
                    </small>
                  </span>
                  <span className={`mm-step wish-outcome is-${w.status}`}>{OUTCOME[w.status as Exclude<Wish["status"], "等待中">]}</span>
                </div>
              );
            })}
        </>
      )}

      {toast && (
        <div className="parent-toast" role="status">
          <StarIcon />
          {toast}
        </div>
      )}

      {responding && childById.get(responding.wish.childId) && (
        <WishRespondDialog
          wish={responding.wish}
          mode={responding.mode}
          child={childById.get(responding.wish.childId)!}
          onClose={() => setResponding(null)}
          onDone={(message) => void finished(message)}
        />
      )}

      <Modal open={kindEditing !== null} onClose={() => setKindEditing(null)}>
        {kindEditing && (
          <div className="stack">
            <h3>改成哪一種願望？</h3>
            <p className="text-muted" style={{ margin: 0 }}>
              「{wishTitle(kindEditing)}」現在是「{kindEditing.kind}」。改了種類，回應的方式也會跟著變。
            </p>
            <div className="wish-kind-options">
              {WISH_KINDS.map((k) => (
                <button
                  key={k.kind}
                  className={`wish-kind-option${kindEditing.kind === k.kind ? " is-on" : ""}`}
                  style={{ "--kind": k.tone } as CSSProperties}
                  onClick={() => void saveKind(k.kind)}
                >
                  <span className="wish-kind-option-art" aria-hidden="true">
                    <WishKindArt kind={k.kind} />
                  </span>
                  {k.kind}
                </button>
              ))}
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="secondary-btn" onClick={() => setKindEditing(null)}>
              不用改
            </button>
          </div>
        )}
      </Modal>

      <Modal open={zoom !== null} onClose={() => setZoom(null)}>
        {zoom && (
          <div className="stack">
            <h3>孩子畫的願望</h3>
            <img className="wish-zoom" src={zoom} alt="孩子畫的願望" />
            <button className="secondary-btn" onClick={() => setZoom(null)}>
              關閉
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ---------- 回應的表單 ----------

function WishRespondDialog({
  wish,
  mode,
  child,
  onClose,
  onDone,
}: {
  wish: Wish;
  mode: Mode;
  child: Child;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const title = wishTitle(wish);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 獎品
  const [prizeName, setPrizeName] = useState(title);
  const [costText, setCostText] = useState("30");
  const [daily, setDaily] = useState<number | null>(null);
  // 怪獸獎勵
  const [monsters, setMonsters] = useState<Monster[] | null>(null);
  const [reward, setReward] = useState(title);
  const [target, setTarget] = useState<string | "new" | null>(null);
  const [confirmSwap, setConfirmSwap] = useState(false);
  const [showForm, setShowForm] = useState(false);
  // 約定卡
  const [activity, setActivity] = useState(wish.text?.trim() || wishCard(wish.cardId)?.label || "");
  const [date, setDate] = useState(nextSaturdayKey());
  // 婉拒、鼓勵
  const [reason, setReason] = useState("");
  const [alternative, setAlternative] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let alive = true;
    if (mode === "prize" || mode === "monster") {
      estimateDailyPoints(child.id)
        .then((d) => alive && setDaily(d))
        .catch(() => undefined);
    }
    if (mode === "monster") {
      listMonsters(child.id)
        .then((list) => {
          if (!alive) return;
          setMonsters(list);
          const queued = list.filter((m) => m.status === "排隊中");
          setTarget(queued.length > 0 ? queued.sort(compareQueue)[0].id : "new");
        })
        .catch(() => alive && setMonsters([]));
    }
    return () => {
      alive = false;
    };
  }, [mode, child.id]);

  async function run(action: () => Promise<string>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      onDone(await action());
    } catch (err) {
      setError(err instanceof Error ? err.message : "送出失敗，請再試一次");
      setBusy(false);
    }
  }

  const cost = Number.parseInt(costText, 10);
  const costOk = Number.isFinite(cost) && cost >= 1 && cost <= 9999;
  const queued = (monsters ?? []).filter((m) => m.status === "排隊中").sort(compareQueue);
  const active = (monsters ?? []).find((m) => m.status === "挑戰中") ?? null;
  const targetMonster = queued.find((m) => m.id === target);

  const errorLine = error && (
    <p className="form-error" role="alert">
      {error}
    </p>
  );

  // 新增一隻怪獸：直接用怪獸管理的表單，獎勵先填好這個願望
  if (mode === "monster" && showForm) {
    return (
      <Modal open onClose={onClose}>
        <MonsterForm
          monster={null}
          dailyDefault={daily ?? 10}
          willQueue={active !== null}
          initialReward={reward}
          onCancel={() => setShowForm(false)}
          onSave={async (draft: MonsterDraft) => {
            const { monster } = await respondWishNewMonster(wish.id, draft);
            onDone(
              monster.status === "挑戰中"
                ? `【${monster.name}】帶著孩子的願望上場了！`
                : `【${monster.name}】帶著孩子的願望排進關卡了`
            );
          }}
        />
      </Modal>
    );
  }

  return (
    <Modal open onClose={() => !busy && onClose()}>
      <div className="stack wish-respond">
        <div className="wish-respond-head">
          <ChildAvatar avatar={child.avatar} size={30} />
          <span>
            {child.name}的願望：<b>{title}</b>
          </span>
        </div>

        {mode === "prize" && (
          <>
            <h3>變成獎品</h3>
            <p className="text-muted wish-respond-note">只能換一次（庫存 1 個），跟其他獎品一樣在兌獎日換，獎品卡上會標「我的願望」。</p>
            <label className="field">
              <span className="field-label">獎品名稱</span>
              <input value={prizeName} maxLength={30} onChange={(e) => setPrizeName(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">要幾點才能換</span>
              <input inputMode="numeric" value={costText} onChange={(e) => setCostText(e.target.value.replace(/\D/g, ""))} />
            </label>
            {daily !== null && costOk && (
              <p className="estimate-line wish-estimate">
                以{child.name}每天大約拿 {daily} 點估算，大約要存 <b className="estimate-days">{Math.ceil(cost / daily)}</b> 天。
              </p>
            )}
            {errorLine}
            <div className="btn-row">
              <button className="secondary-btn" onClick={onClose} disabled={busy}>
                取消
              </button>
              <button
                className="primary-btn"
                disabled={busy || !costOk || !prizeName.trim()}
                onClick={() =>
                  void run(async () => {
                    const { prize } = await respondWishPrize(wish.id, prizeName, cost);
                    return `「${prize.name}」變成獎品了（${prize.cost} 點）`;
                  })
                }
              >
                變成獎品
              </button>
            </div>
          </>
        )}

        {mode === "monster" && (
          <>
            <h3>變成怪獸獎勵</h3>
            <label className="field">
              <span className="field-label">擊倒獎勵</span>
              <input value={reward} maxLength={30} onChange={(e) => setReward(e.target.value)} />
            </label>
            {monsters === null ? (
              <div className="splash-loading" aria-label="載入中">
                <span />
                <span />
                <span />
              </div>
            ) : confirmSwap && targetMonster ? (
              <>
                <p className="wish-swap">
                  【{targetMonster.name}】原本的獎勵「{targetMonster.reward}」會換成「{reward.trim() || targetMonster.reward}」。
                </p>
                {errorLine}
                <div className="btn-row">
                  <button className="secondary-btn" onClick={() => setConfirmSwap(false)} disabled={busy}>
                    回上一步
                  </button>
                  <button
                    className="primary-btn"
                    disabled={busy}
                    onClick={() =>
                      void run(async () => {
                        const { monster } = await respondWishQueuedMonster(wish.id, targetMonster.id, reward);
                        return `【${monster.name}】的獎勵換成孩子的願望了`;
                      })
                    }
                  >
                    確認換上
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="field-label">放在哪一隻怪獸身上？</span>
                <p className="text-muted wish-respond-note">正在挑戰的那隻不能換，孩子已經在為牠的獎勵努力；排隊中的怪獸孩子還看不到。</p>
                <div className="wish-monster-options" role="radiogroup" aria-label="選怪獸">
                  {queued.map((m) => (
                    <button
                      key={m.id}
                      role="radio"
                      aria-checked={target === m.id}
                      className={`wish-monster-option${target === m.id ? " is-on" : ""}`}
                      onClick={() => setTarget(m.id)}
                    >
                      <span className="wish-monster-art" aria-hidden="true">
                        <MonsterArt avatar={m.avatar} />
                      </span>
                      <span className="wish-monster-text">
                        <b>{m.name}</b>
                        <small>排隊中・原本的獎勵：{m.reward}</small>
                      </span>
                    </button>
                  ))}
                  <button
                    role="radio"
                    aria-checked={target === "new"}
                    className={`wish-monster-option${target === "new" ? " is-on" : ""}`}
                    onClick={() => setTarget("new")}
                  >
                    <span className="wish-monster-art is-new" aria-hidden="true">
                      ＋
                    </span>
                    <span className="wish-monster-text">
                      <b>新增一隻怪獸</b>
                      <small>{active ? "排到關卡最後面" : "場上沒有怪獸，新增後直接上場"}</small>
                    </span>
                  </button>
                </div>
                {queued.length === 0 && <p className="text-muted wish-respond-note">關卡裡沒有排隊中的怪獸，可以新增一隻。</p>}
                {errorLine}
                <div className="btn-row">
                  <button className="secondary-btn" onClick={onClose} disabled={busy}>
                    取消
                  </button>
                  <button
                    className="primary-btn"
                    disabled={busy || !target || !reward.trim()}
                    onClick={() => (target === "new" ? setShowForm(true) : setConfirmSwap(true))}
                  >
                    下一步
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {mode === "promise" && (
          <>
            <h3>約定時間</h3>
            <p className="text-muted wish-respond-note">孩子會拿到一張約定卡（放在獎勵券匣）；過了這天還沒做到，首頁會提醒你。</p>
            <label className="field">
              <span className="field-label">要一起做什麼</span>
              <input value={activity} maxLength={30} onChange={(e) => setActivity(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">約哪一天</span>
              <input type="date" value={date} min={localDateKey()} onChange={(e) => setDate(e.target.value)} />
            </label>
            {date && <p className="text-muted wish-respond-note">約定卡上會寫：跟爸爸媽媽約好 {formatKeyShort(date)}</p>}
            {errorLine}
            <div className="btn-row">
              <button className="secondary-btn" onClick={onClose} disabled={busy}>
                取消
              </button>
              <button
                className="primary-btn"
                disabled={busy || !date || !activity.trim()}
                onClick={() =>
                  void run(async () => {
                    const { coupon } = await respondWishPromise(wish.id, activity, date);
                    return `約定卡送出了：${formatKeyShort(coupon.promiseDate ?? date)}「${coupon.reward}」`;
                  })
                }
              >
                送出約定卡
              </button>
            </div>
          </>
        )}

        {mode === "decline" && (
          <>
            <h3>這次先不行</h3>
            <p className="text-muted wish-respond-note">孩子會看到一封溫和的回信，不會出現「拒絕」兩個字。寫一句理由，孩子才知道為什麼。</p>
            <div className="phrase-row" role="group" aria-label="常用的理由">
              {DECLINE_PHRASES.map((p) => (
                <button key={p} className="chip-btn phrase-chip" onClick={() => setReason(p)}>
                  {p}
                </button>
              ))}
            </div>
            <label className="field">
              <span className="field-label">理由（一定要寫）</span>
              <textarea rows={2} maxLength={60} value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">替代方案（可以不寫）</span>
              <input
                maxLength={40}
                placeholder="例如：但我們可以先去公園玩"
                value={alternative}
                onChange={(e) => setAlternative(e.target.value)}
              />
            </label>
            {errorLine}
            <div className="btn-row">
              <button className="secondary-btn" onClick={onClose} disabled={busy}>
                取消
              </button>
              <button
                className="primary-btn"
                disabled={busy || !reason.trim()}
                onClick={() =>
                  void run(async () => {
                    await respondWishDecline(wish.id, reason, alternative);
                    return "回信送出了，孩子拆信時會看到你的理由";
                  })
                }
              >
                送出回信
              </button>
            </div>
          </>
        )}

        {mode === "dream" && (
          <>
            <h3>回一句鼓勵</h3>
            <p className="text-muted wish-respond-note">這句話會跟夢想一起貼在孩子的夢想牆上。</p>
            <div className="phrase-row" role="group" aria-label="常用的鼓勵">
              {DREAM_PHRASES.map((p) => (
                <button key={p} className="chip-btn phrase-chip" onClick={() => setMessage(p)}>
                  {p}
                </button>
              ))}
            </div>
            <label className="field">
              <span className="field-label">想對孩子說的話</span>
              <textarea rows={2} maxLength={60} value={message} onChange={(e) => setMessage(e.target.value)} />
            </label>
            {errorLine}
            <div className="btn-row">
              <button className="secondary-btn" onClick={onClose} disabled={busy}>
                取消
              </button>
              <button
                className="primary-btn"
                disabled={busy || !message.trim()}
                onClick={() =>
                  void run(async () => {
                    await respondWishDream(wish.id, message);
                    return "鼓勵送出了，會貼在孩子的夢想牆上";
                  })
                }
              >
                貼到夢想牆
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
