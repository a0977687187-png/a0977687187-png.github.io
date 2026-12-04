// 孩子許願的流程（2026-12-01 定案：先選種類，再說內容）：
// 1. 從 4 種願望選一種 2. 挑一張那一類的圖卡，想說清楚可以再畫畫或打字（三種可以一起用）
// 3. 確認畫面寫「爸爸媽媽會看到這個願望喔」，按下去願望飛進許願瓶。
import { useEffect, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import { createWish, listWishes } from "../../db/repository";
import type { Wish, WishKind } from "../../types";
import { MAX_PENDING_WISHES, WISH_CARDS, WISH_KINDS, WISH_TEXT_MAX } from "../../content/wishCards";
import { BackIcon, HeartIcon } from "../../components/GameIcons";
import { sfx } from "../battle/sfx";
import { WishBottle, WishCardArt, WishKindArt } from "./WishArt";
import { WishCardView } from "./WishCardView";
import { DrawingPad } from "./DrawingPad";
import { daysUntilWeekday, redemptionWeekdayOf } from "./wishLogic";

type Step = "kind" | "say" | "confirm" | "done";

const PROMPTS: Record<WishKind, string> = {
  想要的東西: "你想要什麼？",
  想做的事: "你想做什麼？",
  想跟爸媽一起: "想跟爸爸媽媽一起做什麼？",
  長大的夢想: "長大想當什麼？",
};

export function MakeWishPage() {
  const { selectedChild, settings } = useAppData();
  const navigate = useNavigate();
  const childId = selectedChild?.id ?? null;
  const [step, setStep] = useState<Step>("kind");
  const [kind, setKind] = useState<WishKind | null>(null);
  const [cardId, setCardId] = useState<string | undefined>(undefined);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [drawing, setDrawing] = useState<string | undefined>(undefined);
  const [drawingOpen, setDrawingOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!childId) return;
    let alive = true;
    listWishes(childId)
      .then((list) => alive && setPendingCount(list.filter((w) => w.status === "等待中").length))
      .catch(() => alive && setPendingCount(0));
    return () => {
      alive = false;
    };
  }, [childId]);

  if (!selectedChild) {
    return (
      <div className="child-page">
        <p className="empty-note">還沒有孩子的資料，請爸爸媽媽先完成設定。</p>
      </div>
    );
  }

  const full = pendingCount !== null && pendingCount >= MAX_PENDING_WISHES && step !== "done";
  const hasContent = !!cardId || text.trim().length > 0 || !!drawing;
  const weekday = redemptionWeekdayOf(selectedChild, settings);

  function back() {
    setError(null);
    if (drawingOpen) setDrawingOpen(false);
    else if (step === "say") setStep("kind");
    else if (step === "confirm") setStep("say");
    else navigate("/child/wishes");
  }

  function pickKind(k: WishKind) {
    if (k !== kind) setCardId(undefined);
    setKind(k);
    setStep("say");
  }

  async function submit() {
    if (!kind || busy) return;
    setBusy(true);
    setError(null);
    sfx.setEnabled(settings?.soundEnabled ?? true);
    sfx.unlock();
    try {
      await createWish(selectedChild!.id, { kind, cardId, text, drawing });
      sfx.bloom();
      setPendingCount((n) => (n ?? 0) + 1);
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "願望沒有放進去，請再試一次");
    } finally {
      setBusy(false);
    }
  }

  const preview: Wish | null = kind
    ? { id: "preview", childId: selectedChild.id, kind, cardId, text: text.trim() || undefined, drawing, status: "等待中", createdAt: "" }
    : null;

  return (
    <div className="child-page">
      <header className="page-header">
        {step !== "done" && (
          <button className="round-btn" onClick={back} aria-label="上一步">
            <BackIcon />
          </button>
        )}
        <h1 className="page-title">許一個願</h1>
      </header>

      <div className="page-body make-wish">
        {full ? (
          <div className="records-empty">
            <span className="bottle-art big" aria-hidden="true">
              <WishBottle count={MAX_PENDING_WISHES} />
            </span>
            <p>許願瓶滿了！等爸爸媽媽回信，或先收回一個願望，就能再許新的願。</p>
            <button className="primary-btn records-cta" onClick={() => navigate("/child/wishes")}>
              回到許願池
            </button>
          </div>
        ) : step === "kind" ? (
          <>
            <h2 className="section-title">想許哪一種願望？</h2>
            <div className="wish-kind-grid">
              {WISH_KINDS.map((k) => (
                <button
                  key={k.kind}
                  className={`wish-kind-btn${kind === k.kind ? " is-on" : ""}`}
                  style={{ "--kind": k.tone } as CSSProperties}
                  onClick={() => pickKind(k.kind)}
                >
                  <span className="badge-circle" style={{ "--tone": k.tone } as CSSProperties} aria-hidden="true">
                    <WishKindArt kind={k.kind} />
                  </span>
                  <span className="wish-kind-name">{k.kind}</span>
                  <span className="wish-kind-hint">{k.hint}</span>
                </button>
              ))}
            </div>
          </>
        ) : step === "say" && kind ? (
          drawingOpen ? (
            <>
              <h2 className="section-title">畫出你的願望</h2>
              <DrawingPad
                initial={drawing}
                onCancel={() => setDrawingOpen(false)}
                onDone={(url) => {
                  setDrawing(url ?? undefined);
                  setDrawingOpen(false);
                }}
              />
            </>
          ) : (
            <>
              <h2 className="section-title">{PROMPTS[kind]}</h2>
              <p className="records-hint">挑一張卡片，也可以畫畫或打字說得更清楚。</p>
              <div className="wish-card-grid" role="group" aria-label="願望圖卡">
                {WISH_CARDS.filter((c) => c.kind === kind).map((c) => (
                  <button
                    key={c.id}
                    className={`wish-pick${cardId === c.id ? " is-on" : ""}`}
                    onClick={() => setCardId(cardId === c.id ? undefined : c.id)}
                    aria-pressed={cardId === c.id}
                  >
                    <span className="wish-pick-art" aria-hidden="true">
                      <WishCardArt id={c.id} />
                    </span>
                    <span className="wish-pick-name">{c.label}</span>
                  </button>
                ))}
              </div>

              <div className="wish-extra">
                <button className="wish-extra-btn" onClick={() => setDrawingOpen(true)}>
                  {drawing ? "改一下我的畫" : "畫畫"}
                </button>
                <button className={`wish-extra-btn${typing ? " is-on" : ""}`} onClick={() => setTyping((v) => !v)} aria-expanded={typing}>
                  打字
                </button>
              </div>

              {drawing && (
                <div className="wish-drawing-preview">
                  <img src={drawing} alt="我畫的願望" />
                  <button className="wish-withdraw" onClick={() => setDrawing(undefined)}>
                    不要這張畫
                  </button>
                </div>
              )}

              {typing && (
                <label className="wish-type">
                  <span className="sr-only">打字說說你的願望</span>
                  <textarea
                    value={text}
                    maxLength={WISH_TEXT_MAX}
                    rows={2}
                    placeholder="例如：想要恐龍樂高"
                    onChange={(e) => setText(e.target.value)}
                  />
                  <span className="wish-type-count">
                    {text.length}/{WISH_TEXT_MAX}
                  </span>
                </label>
              )}

              <button className="primary-btn wish-next" onClick={() => setStep("confirm")} disabled={!hasContent}>
                下一步
              </button>
              {!hasContent && <p className="records-hint wish-next-hint">選一張卡片、畫畫或打字，至少一樣就可以。</p>}
            </>
          )
        ) : step === "confirm" && preview ? (
          <>
            <h2 className="section-title">這是你的願望</h2>
            <WishCardView wish={preview} />
            <p className="wish-notice">
              <span className="wish-notice-icon" aria-hidden="true">
                <HeartIcon />
              </span>
              爸爸媽媽會看到這個願望喔
            </p>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="btn-row">
              <button className="secondary-btn" onClick={() => setStep("say")} disabled={busy}>
                改一下
              </button>
              <button className="primary-btn" onClick={() => void submit()} disabled={busy}>
                放進許願瓶
              </button>
            </div>
          </>
        ) : step === "done" ? (
          <div className="wish-done">
            <span className="bottle-art big wish-done-bottle" aria-hidden="true">
              <WishBottle count={Math.min(MAX_PENDING_WISHES, pendingCount ?? 1)} />
              <span className="wish-done-star" />
            </span>
            <h2 className="game-title sm">願望放進許願瓶了！</h2>
            <p className="records-hint">
              {weekday === null
                ? "爸爸媽媽看到後會回信給你。"
                : daysUntilWeekday(weekday) === 0
                  ? "今天是兌獎日，爸爸媽媽會看你的願望。"
                  : `爸爸媽媽會在兌獎日看你的願望，還有 ${daysUntilWeekday(weekday)} 天。`}
            </p>
            <button className="primary-btn records-cta" onClick={() => navigate("/child/wishes")}>
              好！
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
