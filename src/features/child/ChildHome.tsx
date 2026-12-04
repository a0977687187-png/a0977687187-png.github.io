import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import {
  getStudyStatus,
  getTodayMood,
  listMonsters,
  listLedger,
  listMoodEntries,
  listRewardCoupons,
  listWishes,
  type StudyStatus,
} from "../../db/repository";
import { MAX_PENDING_WISHES } from "../../content/wishCards";
import { WishBottle } from "../wish/WishArt";
import type { Monster, MoodEntry } from "../../types";
import { localDateKey } from "../../utils/dates";
import { MoodCheckinCard } from "../mood/MoodCheckinCard";
import { MoodChangeDialog } from "../mood/MoodChangeDialog";
import { MoodFlower } from "../mood/MoodFlower";
import { introSeen } from "../mood/moodPrefs";
import { ChildAvatar } from "../../components/ChildAvatar";
import { PointsDisplay } from "../../components/PointsDisplay";
import { BigButton } from "../../components/BigButton";
import { SkyScene } from "../../components/SkyScene";
import {
  BookIcon,
  CalendarIcon,
  ChestIcon,
  CoinIcon,
  GearIcon,
  GiftIcon,
  HeartIcon,
  HourglassIcon,
  ScrollIcon,
  ShieldIcon,
  SwordsIcon,
  TicketIcon,
} from "../../components/GameIcons";
import { MonsterArt } from "../../components/MonsterArt";
import { PointsCelebration } from "./PointsCelebration";

interface MoodState {
  childId: string;
  date: string;
  today: MoodEntry | null;
  hasHistory: boolean;
}

function daysUntilWeekday(target: number): number {
  const now = new Date();
  const current = now.getDay();
  let diff = target - current;
  if (diff < 0) diff += 7;
  return diff;
}

export function ChildHome() {
  const { children, selectedChild, setSelectedChildId, settings } = useAppData();
  const navigate = useNavigate();
  const [monster, setMonster] = useState<Monster | null>(null);
  const [lastDefeated, setLastDefeated] = useState<Monster | null>(null);
  const [pendingCoupons, setPendingCoupons] = useState(0);
  const [todayPoints, setTodayPoints] = useState(0);
  const [study, setStudy] = useState<StudyStatus | null>(null);
  const [mood, setMood] = useState<MoodState | null>(null);
  const [wishInfo, setWishInfo] = useState<{ pending: number; replies: number } | null>(null);
  const [changingMood, setChangingMood] = useState(false);
  const childId = selectedChild?.id;

  // 每日心情：首頁只讀今天那一筆；還沒打卡、這支手機也沒看過說明時，才去看以前有沒有打過卡
  const loadMood = useCallback(async () => {
    if (!childId) return;
    const date = localDateKey();
    try {
      const today = await getTodayMood(childId);
      const hasHistory = today !== null || introSeen(childId) || (await listMoodEntries(childId)).length > 0;
      setMood({ childId, date, today, hasHistory });
    } catch {
      // 讀不到心情就先不顯示心情卡，不影響首頁其他功能
    }
  }, [childId]);

  useEffect(() => {
    void loadMood();
  }, [loadMood]);

  // App 放在背景過夜，隔天早上打開時換成新的一天
  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible" && mood && mood.date !== localDateKey()) void loadMood();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [mood, loadMood]);

  const onMoodSaved = useCallback(
    (entry: MoodEntry) => {
      setMood((prev) =>
        prev && prev.childId === entry.childId ? { ...prev, today: entry, hasHistory: true } : prev
      );
    },
    []
  );

  useEffect(() => {
    (async () => {
      if (!selectedChild) return;
      const [monsters, ledger, coupons, studyStatus, wishes] = await Promise.all([
        listMonsters(selectedChild.id),
        listLedger(selectedChild.id),
        listRewardCoupons(selectedChild.id),
        getStudyStatus(selectedChild.id),
        listWishes(selectedChild.id).catch(() => []),
      ]);
      setStudy(studyStatus);
      setWishInfo({
        pending: wishes.filter((w) => w.status === "等待中").length,
        replies: wishes.filter((w) => w.status !== "等待中" && !w.seenAt).length,
      });
      setMonster(monsters.find((m) => m.status === "挑戰中") ?? null);
      const defeated = monsters
        .filter((m) => m.status === "已擊倒")
        .sort((a, b) => (b.defeatedAt ?? "").localeCompare(a.defeatedAt ?? ""));
      setLastDefeated(defeated[0] ?? null);
      setPendingCoupons(coupons.filter((c) => !c.redeemed).length);

      const todayStr = new Date().toDateString();
      const total = ledger
        .filter((e) => new Date(e.timestamp).toDateString() === todayStr && e.delta > 0)
        .reduce((sum, e) => sum + e.delta, 0);
      setTodayPoints(total);
    })();
  }, [selectedChild]);

  if (!selectedChild) {
    return (
      <div className="child-page">
        <div className="coming-soon">
          <p>尚未建立孩子資料，請進入家長模式完成初始設定。</p>
          <button className="primary-btn" onClick={() => navigate("/parent")}>
            進入家長模式
          </button>
        </div>
      </div>
    );
  }

  const redemptionWeekday = selectedChild.redemptionWeekday ?? settings?.redemptionWeekday ?? null;
  const countdown = redemptionWeekday !== null ? daysUntilWeekday(redemptionWeekday) : null;
  const hpPercent = monster ? Math.round((monster.currentHp / monster.maxHp) * 100) : 0;
  // 剛打倒怪獸、家長還沒派出下一隻：舞台上留著倒地的怪獸
  const knockedOut = !monster ? lastDefeated : null;
  const recordsPath = pendingCoupons > 0 ? "/child/records?tab=coupons" : "/child/records";
  const moodReady = mood !== null && mood.childId === selectedChild.id;
  const soundEnabled = settings?.soundEnabled ?? true;

  return (
    <div className="child-world">
      <section className="world-hero">
        <SkyScene />

        <header className="hud">
          <div className="hud-pill hud-player">
            <span className="hud-avatar">
              <ChildAvatar avatar={selectedChild.avatar} size={36} />
              {moodReady && mood.today && (
                <button
                  className="mood-badge"
                  onClick={() => setChangingMood(true)}
                  aria-label={`今天的心情：${mood.today.mood}。點一下可以換`}
                >
                  <MoodFlower mood={mood.today.mood} />
                </button>
              )}
            </span>
            {children.length > 1 ? (
              <select
                className="hud-select"
                aria-label="切換孩子"
                value={selectedChild.id}
                onChange={(e) => setSelectedChildId(e.target.value)}
              >
                {children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : (
              <span className="hud-name">{selectedChild.name}</span>
            )}
          </div>
          <span className="spacer" />
          <div className="hud-pill hud-coins" aria-label={`目前有 ${selectedChild.pointsCache} 點`}>
            <PointsDisplay points={selectedChild.pointsCache} variant="hud" />
          </div>
          <button className="hud-gear" onClick={() => navigate("/parent")} aria-label="家長模式">
            <GearIcon />
          </button>
        </header>

        {moodReady && (
          <MoodCheckinCard
            key={`${mood.childId}-${mood.date}`}
            child={selectedChild}
            date={mood.date}
            today={mood.today}
            hasHistory={mood.hasHistory}
            soundEnabled={soundEnabled}
            onSaved={onMoodSaved}
          />
        )}

        <div className="boss-stage">
          <span className="stage-chip">{monster ? "今天的挑戰" : knockedOut ? "勝利！" : "冒險準備中"}</span>
          <h1 className="game-title">
            {monster ? `打倒${monster.name}！` : knockedOut ? `打倒${knockedOut.name}了！` : "怪獸還沒出現"}
          </h1>
          <div className={`boss-figure${knockedOut ? " is-ko" : ""}`}>
            {monster ? (
              <MonsterArt avatar={monster.avatar} mood={hpPercent < 30 ? "sad" : "idle"} />
            ) : knockedOut ? (
              <MonsterArt avatar={knockedOut.avatar} mood="ko" />
            ) : (
              <div className="boss-mystery">?</div>
            )}
          </div>
          <div className="boss-shadow" />
        </div>
      </section>

      <section className="boss-panel" aria-label="怪獸資訊">
        {monster ? (
          <>
            <div className="boss-head">
              <div>
                <div className="boss-kicker">BOSS</div>
                <div className="boss-name">{monster.name}</div>
              </div>
              <div className="hp-text" aria-label={`血量 ${monster.currentHp} / ${monster.maxHp}`}>
                {monster.currentHp}
                <small> / {monster.maxHp}</small>
              </div>
            </div>
            <div className="hp-row">
              <span className="hp-heart">
                <HeartIcon />
              </span>
              <div className="hp-bar-track">
                <div className="hp-bar-fill" style={{ width: `${hpPercent}%` }} />
              </div>
            </div>
            <div className="attack-cost">
              <CoinIcon />
              每次攻擊花 {monster.costPerAttack} 點
            </div>
            <div className="reward-row">
              <span className="reward-icon">
                <ChestIcon />
              </span>
              <div>
                <div className="reward-label">
                  擊倒獎勵
                  {monster.wishId && <span className="wish-tag">我的願望</span>}
                </div>
                <div className="reward-text">{monster.reward}</div>
              </div>
            </div>
            <button className="primary-btn battle-cta" onClick={() => navigate("/child/battle")}>
              <SwordsIcon />
              去戰鬥！
            </button>
          </>
        ) : (
          <>
            <p className="boss-empty-text">
              {knockedOut ? "請爸爸媽媽派出下一隻怪獸，冒險繼續！" : "請爸爸媽媽新增一隻怪獸，冒險就能開始！"}
            </p>
            {pendingCoupons > 0 && (
              <button className="primary-btn battle-cta" onClick={() => navigate("/child/records?tab=coupons")}>
                <TicketIcon />
                看我的獎勵券
              </button>
            )}
          </>
        )}
      </section>

      <section className="menu-zone">
        <span className="section-tag">冒險選單</span>
        <h2 className="section-title">今天想做什麼？</h2>
        <div className="big-button-grid">
          <BigButton
            icon={<SwordsIcon />}
            tone="#ff6b5b"
            label="打怪獸"
            caption="用點數攻擊怪獸"
            onClick={() => navigate("/child/battle")}
          />
          <BigButton
            icon={<BookIcon />}
            tone="#7c6cf2"
            label="每日測驗"
            caption="答對題目拿點數"
            onClick={() => navigate("/child/quiz")}
          />
          <BigButton
            icon={<ShieldIcon />}
            tone="#33c08f"
            label="英雄商店"
            caption="收集英雄和招式"
            onClick={() => navigate("/child/heroes")}
          />
          <BigButton
            icon={<GiftIcon />}
            tone="#ffb72b"
            label="獎品兌換"
            caption="用點數換獎品"
            onClick={() => navigate("/child/prizes")}
          />
        </div>
        <button className="record-banner study-banner" onClick={() => navigate("/child/study")}>
          <span className="badge-circle" style={{ "--tone": "#33c08f" } as CSSProperties} aria-hidden="true">
            <HourglassIcon />
          </span>
          <span className="record-banner-text">
            <span className="record-banner-label">讀書時間</span>
            <span className="record-banner-caption">
              {study ? `專心 ${study.minutes} 分鐘拿 ${study.points} 點` : "專心讀書拿點數"}
            </span>
          </span>
          {study && (
            <span className={`count-pill${study.canStudy ? "" : " is-done"}`}>
              今天 {Math.min(study.completedToday, study.dailyLimit)}/{study.dailyLimit}
            </span>
          )}
        </button>
        <button className="record-banner" onClick={() => navigate(recordsPath)}>
          <span className="badge-circle" style={{ "--tone": "#ff8a5b" } as CSSProperties} aria-hidden="true">
            <TicketIcon />
          </span>
          <span className="record-banner-text">
            <span className="record-banner-label">我的紀錄</span>
            <span className="record-banner-caption">獎勵券、怪獸圖鑑、點數、心情花園</span>
          </span>
          {pendingCoupons > 0 && <span className="count-pill">{pendingCoupons} 張券</span>}
        </button>

        {/* 我的小天地（規劃書）：先放許願池，我的心事做好再加進來 */}
        <span className="section-tag my-corner-tag">我的小天地</span>
        <button className="record-banner wish-banner" onClick={() => navigate("/child/wishes")}>
          <span className="wish-banner-bottle" aria-hidden="true">
            <WishBottle count={wishInfo?.pending ?? 0} />
          </span>
          <span className="record-banner-text">
            <span className="record-banner-label">許願池</span>
            <span className="record-banner-caption">
              {wishInfo && wishInfo.replies > 0
                ? "爸爸媽媽回信了！"
                : wishInfo && wishInfo.pending >= MAX_PENDING_WISHES
                  ? "許願瓶滿了，等爸爸媽媽回信"
                  : `還可以許 ${MAX_PENDING_WISHES - (wishInfo?.pending ?? 0)} 個願`}
            </span>
          </span>
          {wishInfo && wishInfo.replies > 0 && <span className="count-pill">{wishInfo.replies} 封信</span>}
        </button>
      </section>

      <footer className="world-footer">
        <div className="footer-chip">
          <CoinIcon />
          今日 <span className="num">+{todayPoints}</span>
        </div>
        {countdown !== null && (
          <div className="footer-chip">
            <CalendarIcon />
            {countdown === 0 ? (
              "今天兌獎！"
            ) : (
              <>
                兌獎 <span className="num">{countdown}</span> 天
              </>
            )}
          </div>
        )}
        <button className="footer-chip action" onClick={() => navigate("/child/tasks")}>
          <ScrollIcon />
          我的任務
        </button>
      </footer>

      <PointsCelebration />

      {changingMood && moodReady && (
        <MoodChangeDialog
          child={selectedChild}
          today={mood.today}
          hasHistory={mood.hasHistory}
          soundEnabled={soundEnabled}
          onClose={() => setChangingMood(false)}
          onSaved={onMoodSaved}
        />
      )}
    </div>
  );
}
