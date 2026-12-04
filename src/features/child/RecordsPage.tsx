// 孩子端「我的紀錄」（說明書 3.7、第 4 節）：獎勵券匣、怪獸圖鑑、點數紀錄，讓孩子看見自己的進步。
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import { useParentAuth } from "../../state/ParentAuthContext";
import { listLedger, listMonsters, listRewardCoupons, redeemCoupon } from "../../db/repository";
import type { LedgerRefType, Monster, PointLedgerEntry, RewardCoupon } from "../../types";
import { CouponTicket } from "../../components/CouponTicket";
import { Modal } from "../../components/Modal";
import { PinPad } from "../../components/PinPad";
import { sfx } from "../battle/sfx";
import { MonsterArt } from "../../components/MonsterArt";
import {
  AlertIcon,
  BackIcon,
  BookIcon,
  ChestIcon,
  CoinIcon,
  GiftIcon,
  HourglassIcon,
  MonsterIcon,
  ScrollIcon,
  ShieldIcon,
  StarIcon,
  SwordsIcon,
  TicketIcon,
} from "../../components/GameIcons";
import { dayKey, formatDate, formatDayLabel, formatTime } from "../../utils/dates";
import { isPromiseDue } from "../wish/wishLogic";
import { MoodGarden } from "../mood/MoodGarden";
import { MoodFlower } from "../mood/MoodFlower";

type RecordTab = "coupons" | "gallery" | "points" | "garden";

const TABS: Array<{ id: RecordTab; label: string; icon: ReactNode }> = [
  { id: "coupons", label: "獎勵券", icon: <TicketIcon /> },
  { id: "gallery", label: "怪獸圖鑑", icon: <MonsterIcon /> },
  { id: "points", label: "點數紀錄", icon: <CoinIcon /> },
  { id: "garden", label: "心情花園", icon: <MoodFlower mood="開心" /> },
];

const LEDGER_ICONS: Record<LedgerRefType, ReactNode> = {
  task: <ScrollIcon />,
  attack: <SwordsIcon />,
  quiz: <BookIcon />,
  purchase: <ShieldIcon />,
  redeem: <GiftIcon />,
  adjust: <StarIcon />,
  deduction: <AlertIcon />,
  study: <HourglassIcon />,
};

/** 點數紀錄只列最近這幾筆，避免清單無限變長 */
const LEDGER_LIMIT = 80;
const DAY = 86_400_000;

function isTab(value: string | null): value is RecordTab {
  return value === "coupons" || value === "gallery" || value === "points" || value === "garden";
}

export function RecordsPage() {
  const { selectedChild, settings } = useAppData();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab");
  const tab: RecordTab = isTab(tabParam) ? tabParam : "coupons";
  const childId = selectedChild?.id ?? null;
  const [loaded, setLoaded] = useState(false);
  const [coupons, setCoupons] = useState<RewardCoupon[]>([]);
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [ledger, setLedger] = useState<PointLedgerEntry[]>([]);

  useEffect(() => {
    if (!childId) return;
    let alive = true;
    (async () => {
      const [c, m, l] = await Promise.all([listRewardCoupons(childId), listMonsters(childId), listLedger(childId)]);
      if (!alive) return;
      setCoupons(c);
      setMonsters(m);
      setLedger(l);
      setLoaded(true);
    })();
    return () => {
      alive = false;
    };
  }, [childId]);

  function selectTab(id: RecordTab) {
    setParams({ tab: id }, { replace: true });
  }

  const pendingCount = coupons.filter((c) => !c.redeemed).length;

  return (
    <div className="child-page">
      <header className="page-header">
        <button className="round-btn" onClick={() => navigate("/")} aria-label="返回首頁">
          <BackIcon />
        </button>
        <h1 className="page-title">我的紀錄</h1>
      </header>

      <div className="page-body">
        <div className="record-tabs" role="tablist" aria-label="紀錄種類">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`record-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="record-panel"
              className={`record-tab${tab === t.id ? " active" : ""}`}
              onClick={() => selectTab(t.id)}
            >
              <span className="record-tab-icon" aria-hidden="true">
                {t.icon}
              </span>
              {t.label}
              {t.id === "coupons" && pendingCount > 0 && (
                <>
                  <span className="record-tab-count" aria-hidden="true">
                    {pendingCount}
                  </span>
                  <span className="sr-only">（{pendingCount} 張還沒兌換）</span>
                </>
              )}
            </button>
          ))}
        </div>

        <div id="record-panel" role="tabpanel" aria-labelledby={`record-tab-${tab}`} className="record-panel">
          {!selectedChild ? (
            <p className="empty-note">還沒有孩子的資料，請爸爸媽媽先完成設定。</p>
          ) : tab === "garden" ? (
            <MoodGarden key={selectedChild.id} child={selectedChild} soundEnabled={settings?.soundEnabled ?? true} />
          ) : !loaded ? (
            <div className="splash-loading" aria-label="載入中">
              <span />
              <span />
              <span />
            </div>
          ) : tab === "coupons" ? (
            <CouponsPanel
              coupons={coupons}
              monsters={monsters}
              onBattle={() => navigate("/child/battle")}
              onRedeemed={(next) => setCoupons((list) => list.map((c) => (c.id === next.id ? next : c)))}
            />
          ) : tab === "gallery" ? (
            <GalleryPanel monsters={monsters} onBattle={() => navigate("/child/battle")} />
          ) : (
            <PointsPanel ledger={ledger} />
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ icon, tone, text, action }: { icon: ReactNode; tone: string; text: string; action?: ReactNode }) {
  return (
    <div className="records-empty">
      <span className="badge-circle xl" style={{ "--tone": tone } as CSSProperties} aria-hidden="true">
        {icon}
      </span>
      <p>{text}</p>
      {action}
    </div>
  );
}

function CouponsPanel({
  coupons,
  monsters,
  onBattle,
  onRedeemed,
}: {
  coupons: RewardCoupon[];
  monsters: Monster[];
  onBattle: () => void;
  onRedeemed: (coupon: RewardCoupon) => void;
}) {
  const { verifyPin, lockedUntil } = useParentAuth();
  const [picked, setPicked] = useState<RewardCoupon | null>(null);
  const [done, setDone] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // 已兌換的券預設收起來，點開才看得到，畫面不會越來越長
  const [showRedeemed, setShowRedeemed] = useState(false);

  function open(coupon: RewardCoupon) {
    setPicked(coupon);
    setDone(false);
    setPin("");
    setPinError(null);
  }

  function close() {
    if (!busy) setPicked(null);
  }

  async function onPinComplete(value: string) {
    if (!picked) return;
    // verifyPin 只確認 PIN、不會打開家長模式
    if (!verifyPin(value)) {
      setPin("");
      setPinError(lockedUntil && Date.now() < lockedUntil ? "PIN 錯太多次了，請等一分鐘再試" : "PIN 不對喔，請爸爸媽媽再輸入一次");
      return;
    }
    setBusy(true);
    try {
      onRedeemed(await redeemCoupon(picked.id));
      setDone(true);
      sfx.fanfare();
    } catch (err) {
      setPin("");
      setPinError((err as Error).message || "兌換失敗，請再試一次");
    } finally {
      setBusy(false);
    }
  }

  if (coupons.length === 0) {
    return (
      <EmptyState
        icon={<TicketIcon />}
        tone="#ff8a5b"
        text="還沒有獎勵券。打倒怪獸，就能拿到一張！"
        action={
          <button className="primary-btn records-cta" onClick={onBattle}>
            <SwordsIcon />
            去打怪獸
          </button>
        }
      />
    );
  }
  const avatarOf = (c: RewardCoupon) => monsters.find((m) => m.id === c.monsterId)?.avatar ?? "monster-placeholder";
  const pending = coupons.filter((c) => !c.redeemed).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const redeemed = coupons
    .filter((c) => c.redeemed)
    .sort((a, b) => (b.redeemedAt ?? b.createdAt).localeCompare(a.redeemedAt ?? a.createdAt));
  return (
    <>
      {pending.length > 0 && (
        <>
          <span className="section-tag">還沒兌換的券</span>
          <p className="records-hint">按「兌換」，請爸爸媽媽輸入 PIN，就能兌換獎勵！約定卡做到了，也請爸爸媽媽按 PIN 蓋章。</p>
          <div className="ticket-list">
            {pending.map((c) => (
              <CouponTicket
                key={c.id}
                coupon={c}
                avatar={avatarOf(c)}
                note={isPromiseDue(c) ? "約好的日子到了，記得提醒爸爸媽媽喔" : undefined}
                action={
                  <button className="primary-btn sm ticket-action" onClick={() => open(c)}>
                    {c.kind === "promise" ? "做到了" : "兌換"}
                  </button>
                }
              />
            ))}
          </div>
        </>
      )}
      {redeemed.length > 0 && (
        <>
          <button
            className="redeemed-toggle"
            aria-expanded={showRedeemed}
            onClick={() => setShowRedeemed((v) => !v)}
          >
            <span className="section-tag">已經兌換的券（{redeemed.length}）</span>
            <span className="redeemed-toggle-hint">{showRedeemed ? "收起來" : "點我看看"}</span>
          </button>
          {showRedeemed && (
            <div className="ticket-list">
              {redeemed.map((c) => (
                <CouponTicket key={c.id} coupon={c} avatar={avatarOf(c)} />
              ))}
            </div>
          )}
        </>
      )}

      <Modal open={picked !== null} onClose={close} className="kid-modal">
        {picked && (
          <div className="kid-sheet" role="dialog" aria-labelledby="coupon-title">
            <span className="badge-circle xl" style={{ "--tone": "#ff8a5b" } as CSSProperties} aria-hidden="true">
              <TicketIcon />
            </span>
            {done ? (
              <>
                <h3 className="kid-sheet-title" id="coupon-title">
                  {picked.kind === "promise" ? "約定完成！" : "兌換成功！"}
                </h3>
                <p className="kid-sheet-text">
                  {picked.kind === "promise"
                    ? `跟爸爸媽媽一起完成了【${picked.reward}】，好棒！`
                    : `記得跟爸爸媽媽拿【${picked.reward}】喔！`}
                </p>
                <button className="primary-btn kid-sheet-btn" onClick={close}>
                  太好了！
                </button>
              </>
            ) : (
              <>
                <h3 className="kid-sheet-title" id="coupon-title">
                  請爸爸媽媽輸入 PIN
                </h3>
                <p className="kid-sheet-text">
                  {picked.kind === "promise" ? `約定卡【${picked.reward}】做到了` : `兌換獎勵【${picked.reward}】`}
                </p>
                <PinPad value={pin} onChange={setPin} onComplete={onPinComplete} />
                {pinError && (
                  <p className="form-error" role="alert">
                    {pinError}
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
    </>
  );
}

function GalleryPanel({ monsters, onBattle }: { monsters: Monster[]; onBattle: () => void }) {
  // 依擊倒先後編號：No.1 是第一隻被打倒的怪獸
  const defeated = monsters
    .filter((m) => m.status === "已擊倒")
    .sort((a, b) => (a.defeatedAt ?? "").localeCompare(b.defeatedAt ?? ""));
  const current = monsters.find((m) => m.status === "挑戰中") ?? null;

  if (defeated.length === 0 && !current) {
    return <EmptyState icon={<MonsterIcon />} tone="#8b6cf2" text="圖鑑還是空的。打倒怪獸就會收進這裡！" />;
  }

  return (
    <>
      <p className="records-hint">
        {defeated.length > 0 ? (
          <>
            已經打倒 <b className="num">{defeated.length}</b> 隻怪獸，好厲害！
          </>
        ) : (
          "打倒第一隻怪獸，就能收進圖鑑！"
        )}
      </p>
      <div className="gallery-grid">
        {[...defeated].reverse().map((m) => (
          <article key={m.id} className="gallery-card">
            <span className="gallery-no">No.{defeated.indexOf(m) + 1}</span>
            <div className="gallery-art" aria-hidden="true">
              <MonsterArt avatar={m.avatar} />
            </div>
            <span className="gallery-name">{m.name}</span>
            <span className="gallery-date">{formatDate(m.defeatedAt)} 打倒</span>
            <span className="gallery-reward">
              <ChestIcon />
              {m.reward}
            </span>
          </article>
        ))}
        {current && (
          <button className="gallery-card is-current" onClick={onBattle}>
            <span className="gallery-no">No.{defeated.length + 1}</span>
            <div className="gallery-art" aria-hidden="true">
              <MonsterArt avatar={current.avatar} />
            </div>
            <span className="gallery-name">{current.name}</span>
            <span className="gallery-date">挑戰中…</span>
            <span className="gallery-reward go">
              <SwordsIcon />
              打倒牠就能收服
            </span>
          </button>
        )}
      </div>
    </>
  );
}

function PointsPanel({ ledger }: { ledger: PointLedgerEntry[] }) {
  const entries = ledger.filter((e) => e.delta !== 0).slice(0, LEDGER_LIMIT);
  if (entries.length === 0) {
    return <EmptyState icon={<CoinIcon />} tone="#ffb72b" text="還沒有點數紀錄。完成任務就能拿到點數！" />;
  }
  const weekAgo = Date.now() - 7 * DAY;
  const weekEarned = ledger
    .filter((e) => e.delta > 0 && new Date(e.timestamp).getTime() >= weekAgo)
    .reduce((sum, e) => sum + e.delta, 0);

  const groups: Array<{ key: string; label: string; items: PointLedgerEntry[] }> = [];
  for (const e of entries) {
    const key = dayKey(e.timestamp);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(e);
    else groups.push({ key, label: formatDayLabel(e.timestamp), items: [e] });
  }

  return (
    <>
      <div className="week-card">
        <span className="week-coin" aria-hidden="true">
          <CoinIcon />
        </span>
        <span className="week-text">
          這 7 天拿到
          <b className="num">+{weekEarned}</b>點
        </span>
      </div>
      {groups.map((g) => (
        <section key={g.key} className="ledger-day" aria-label={g.label}>
          <span className="section-tag">{g.label}</span>
          <div className="ledger-list">
            {g.items.map((e) => (
              <div key={e.id} className="ledger-row">
                <span className="ledger-icon" aria-hidden="true">
                  {LEDGER_ICONS[e.refType] ?? <StarIcon />}
                </span>
                <span className="ledger-reason">{e.reason}</span>
                <span className="ledger-time">{formatTime(e.timestamp)}</span>
                <span className={`ledger-delta ${e.delta > 0 ? "plus" : "minus"}`}>
                  {e.delta > 0 ? `+${e.delta}` : e.delta}
                </span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
