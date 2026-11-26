// 孩子端「我的紀錄」（說明書 3.7、第 4 節）：獎勵券匣、怪獸圖鑑、點數紀錄，讓孩子看見自己的進步。
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import { listLedger, listMonsters, listRewardCoupons } from "../../db/repository";
import type { LedgerRefType, Monster, PointLedgerEntry, RewardCoupon } from "../../types";
import { CouponTicket } from "../../components/CouponTicket";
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

type RecordTab = "coupons" | "gallery" | "points";

const TABS: Array<{ id: RecordTab; label: string; icon: ReactNode }> = [
  { id: "coupons", label: "獎勵券", icon: <TicketIcon /> },
  { id: "gallery", label: "怪獸圖鑑", icon: <MonsterIcon /> },
  { id: "points", label: "點數紀錄", icon: <CoinIcon /> },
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
  return value === "coupons" || value === "gallery" || value === "points";
}

export function RecordsPage() {
  const { selectedChild } = useAppData();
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
          ) : !loaded ? (
            <div className="splash-loading" aria-label="載入中">
              <span />
              <span />
              <span />
            </div>
          ) : tab === "coupons" ? (
            <CouponsPanel coupons={coupons} monsters={monsters} onBattle={() => navigate("/child/battle")} />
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
}: {
  coupons: RewardCoupon[];
  monsters: Monster[];
  onBattle: () => void;
}) {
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
          <p className="records-hint">把券拿給爸爸媽媽看，就能兌換獎勵！</p>
          <div className="ticket-list">
            {pending.map((c) => (
              <CouponTicket key={c.id} coupon={c} avatar={avatarOf(c)} />
            ))}
          </div>
        </>
      )}
      {redeemed.length > 0 && (
        <>
          <span className="section-tag">已經兌換的券</span>
          <div className="ticket-list">
            {redeemed.map((c) => (
              <CouponTicket key={c.id} coupon={c} avatar={avatarOf(c)} />
            ))}
          </div>
        </>
      )}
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
