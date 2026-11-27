// 孩子端「讀書時間」（家裡版 2026-07 的功能，合併後改成遊戲風畫面）：
// 按開始後倒數，時間到自動入點並播放慶祝，稱讚孩子的自律。
// 計時記的是「開始的時間點」（存在這支手機），鎖螢幕、切到別的 App、甚至關掉重開，回來都用真實時間接著算。
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import { completeStudySession, getStudyStatus, type StudyStatus } from "../../db/repository";
import { BackIcon, CoinIcon, HourglassIcon, StarIcon } from "../../components/GameIcons";
import { Confetti } from "../../components/Confetti";
import { sfx, vibrate } from "../battle/sfx";

const STORAGE_PREFIX = "yuzu-study-session-";

interface StoredSession {
  startedAt: number; // Date.now()
  targetMinutes: number;
}

function loadSession(childId: string): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + childId);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    return parsed.startedAt && parsed.targetMinutes ? parsed : null;
  } catch {
    return null;
  }
}

function clearSession(childId: string) {
  try {
    localStorage.removeItem(STORAGE_PREFIX + childId);
  } catch {
    // 無痕模式等情況存不了，沒關係
  }
}

const PRAISES = [
  "你靠自己的力量專心讀完了，這就是自律的超能力！",
  "說到做到、坐得住！你比昨天的自己更厲害了！",
  "專注的你在發光，連英雄們都在為你鼓掌！",
  "堅持到最後一秒，你是自己的小隊長！",
  "了不起！能管好自己時間的人，未來什麼都做得到！",
];

type Stage = "loading" | "idle" | "running" | "limit";

const RING_R = 92;
const RING_C = 2 * Math.PI * RING_R;

export function StudyTimerPage() {
  const { selectedChild, settings, refreshChildren } = useAppData();
  const navigate = useNavigate();
  // 依賴用 id 字串：達成後 refreshChildren() 會換掉孩子物件，用物件當依賴會讓載入重跑、蓋掉慶祝畫面
  const childId = selectedChild?.id ?? null;
  const [status, setStatus] = useState<StudyStatus | null>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const [session, setSession] = useState<StoredSession | null>(null);
  const [now, setNow] = useState(Date.now());
  const [finishing, setFinishing] = useState(false);
  const [reward, setReward] = useState<{ points: number; praise: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    sfx.setEnabled(settings?.soundEnabled ?? true);
  }, [settings?.soundEnabled]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!childId) return;
      const s = await getStudyStatus(childId);
      if (cancelled) return;
      setStatus(s);
      const existing = loadSession(childId);
      if (existing) {
        setSession(existing);
        setStage("running");
      } else {
        setStage(s.canStudy ? "idle" : "limit");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [childId]);

  // 每半秒更新一次畫面；用時間戳算剩餘時間，切到背景回來也正確
  useEffect(() => {
    if (stage !== "running") return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [stage]);

  const remaining = useMemo(() => {
    if (!session) return 0;
    const elapsed = Math.floor((now - session.startedAt) / 1000);
    return Math.max(0, session.targetMinutes * 60 - elapsed);
  }, [session, now]);

  // 倒數歸零 → 入點 → 慶祝
  useEffect(() => {
    if (stage !== "running" || !session || !childId || finishing || remaining > 0) return;
    setFinishing(true);
    (async () => {
      try {
        const result = await completeStudySession(childId, session.targetMinutes);
        clearSession(childId);
        setSession(null);
        const next = await getStudyStatus(childId);
        setStatus(next);
        setStage(next.canStudy ? "idle" : "limit");
        setReward({ points: result.awardedPoints, praise: PRAISES[Math.floor(Math.random() * PRAISES.length)] });
        sfx.fanfare();
        vibrate([90, 40, 140]);
        refreshChildren();
      } catch {
        setError("網路不穩，點數還沒加上去。請確認網路後重新整理頁面，時間不會不見。");
      } finally {
        setFinishing(false);
      }
    })();
  }, [stage, session, childId, remaining, finishing, refreshChildren]);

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

  function start() {
    if (!status || !childId) return;
    sfx.unlock(); // iOS 要在點擊當下先打開音效，時間到才播得出來
    const s: StoredSession = { startedAt: Date.now(), targetMinutes: status.minutes };
    try {
      localStorage.setItem(STORAGE_PREFIX + childId, JSON.stringify(s));
    } catch {
      // 存不了也照樣計時，只是關掉重開會歸零
    }
    setSession(s);
    setNow(Date.now());
    setStage("running");
  }

  function giveUp() {
    if (!childId) return;
    if (!confirm("要放棄這次讀書計時嗎？讀過的時間不會保留喔。")) return;
    clearSession(childId);
    setSession(null);
    setStage(status?.canStudy ? "idle" : "limit");
  }

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const progress = session ? 1 - remaining / (session.targetMinutes * 60) : 0;

  return (
    <div className="child-page">
      <header className="page-header">
        <button className="round-btn" onClick={() => navigate("/")} aria-label="返回首頁">
          <BackIcon />
        </button>
        <h1 className="page-title">讀書時間</h1>
      </header>

      <div className="page-body">
        {error && (
          <p className="form-error on-dark" role="alert">
            {error}
          </p>
        )}

        {stage === "loading" && <p className="empty-note">載入中…</p>}

        {stage === "idle" && status && (
          <section className="kid-panel">
            <span className="badge-circle xl" style={{ "--tone": "#33c08f" } as CSSProperties} aria-hidden="true">
              <HourglassIcon />
            </span>
            <h2 className="study-title">專心讀書 {status.minutes} 分鐘</h2>
            <div className="study-reward">
              <CoinIcon />
              讀完可以得 <span className="num">{status.points}</span> 點
            </div>
            <StudyDots done={status.completedToday} total={status.dailyLimit} />
            <button className="primary-btn study-start" onClick={start}>
              開始讀書！
            </button>
            <p className="study-hint">按下開始就去讀書吧！鎖螢幕、切到別的畫面都沒關係，時間會繼續算。</p>
          </section>
        )}

        {stage === "running" && session && (
          <section className="kid-panel">
            <span className="stage-chip">專心讀書中</span>
            <div className="study-ring" role="timer" aria-label={`還剩 ${mm} 分 ${ss} 秒`}>
              <svg viewBox="0 0 220 220" aria-hidden="true">
                <circle cx="110" cy="110" r={RING_R} className="study-ring-track" />
                <circle
                  cx="110"
                  cy="110"
                  r={RING_R}
                  className="study-ring-fill"
                  strokeDasharray={RING_C}
                  strokeDashoffset={RING_C * (1 - progress)}
                />
              </svg>
              <span className="study-time">
                {mm}:{ss}
              </span>
            </div>
            <p className="study-hint">目標 {session.targetMinutes} 分鐘，加油！時間到會有驚喜喔。</p>
            <button className="link-btn study-giveup" onClick={giveUp}>
              放棄這次計時
            </button>
          </section>
        )}

        {stage === "limit" && status && (
          <section className="kid-panel">
            <span className="badge-circle xl" style={{ "--tone": "#7c6cf2" } as CSSProperties} aria-hidden="true">
              <StarIcon />
            </span>
            <h2 className="study-title">今天的讀書時間都完成囉！</h2>
            <StudyDots done={status.completedToday} total={status.dailyLimit} />
            <p className="study-hint">好好休息，明天再來挑戰吧！</p>
            <button className="primary-btn" onClick={() => navigate("/")}>
              回到冒險首頁
            </button>
          </section>
        )}
      </div>

      {reward && (
        <div className="celebration-overlay study-celebration" role="status">
          <div className="celebration-rays" aria-hidden="true" />
          <Confetti />
          <div className="celebration-card">
            <div className="celebration-icon">
              <HourglassIcon />
            </div>
            <div className="celebration-title">讀書時間達成！</div>
            {reward.points > 0 ? (
              <div className="celebration-points">
                獲得 <span className="num">+{reward.points}</span> 點！
              </div>
            ) : (
              <div className="celebration-points">太棒了！</div>
            )}
            <div className="celebration-quote">{reward.praise}</div>
            <div className="celebration-actions">
              {stage === "idle" && (
                <button className="secondary-btn" onClick={() => setReward(null)}>
                  再讀一輪
                </button>
              )}
              <button className="primary-btn" onClick={() => navigate("/")}>
                回到冒險首頁
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** 今天完成了幾次：●●○ */
function StudyDots({ done, total }: { done: number; total: number }) {
  return (
    <div className="study-dots" aria-label={`今天完成 ${done} 次，最多 ${total} 次`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < done ? "done" : ""} aria-hidden="true" />
      ))}
      <span className="study-dots-text">
        今天 {Math.min(done, total)} / {total} 次
      </span>
    </div>
  );
}
