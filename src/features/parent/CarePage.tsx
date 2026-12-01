// 家長模式「關心」分組（2026-11-25 定案的 3×3）：心情週曆、關心提醒；心事信箱等做心事時再加。
import { useMemo, useState, type CSSProperties } from "react";
import { useAppData } from "../../state/AppDataContext";
import type { MoodEntry } from "../../types";
import { MOODS } from "../../content/moods";
import { ChildAvatar } from "../../components/ChildAvatar";
import { BackIcon, HeartIcon } from "../../components/GameIcons";
import {
  addDaysToKey,
  dateFromKey,
  formatClockWords,
  formatKeyShort,
  localDateKey,
  WEEKDAY_SHORT,
} from "../../utils/dates";
import { MoodFlower } from "../mood/MoodFlower";
import { MoodAlertCard, MoodAlertDays } from "../mood/MoodAlertCard";
import { useMoodAlerts } from "../mood/useMoodAlerts";
import { useParentOutlet } from "./parentOutlet";

/** 週日開頭（跟孩子的花園、兌獎日選單一樣） */
function startOfWeek(key: string): string {
  return addDaysToKey(key, -dateFromKey(key).getDay());
}

function monthDay(key: string): string {
  const d = dateFromKey(key);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function Loading() {
  return (
    <div className="splash-loading" aria-label="載入中">
      <span />
      <span />
      <span />
    </div>
  );
}

// ---------- 心情週曆 ----------

export function MoodCalendarPage() {
  const { children } = useAppData();
  const { refreshBadges } = useParentOutlet();
  const { entries, unacknowledged, acknowledge } = useMoodAlerts(refreshBadges);
  const today = localDateKey();
  const thisWeek = startOfWeek(today);
  const [weekStart, setWeekStart] = useState(thisWeek);
  const [selected, setSelected] = useState<{ childId: string; date: string } | null>(null);

  const checkins = useMemo(() => {
    const map = new Map<string, MoodEntry>();
    for (const e of entries ?? []) if (e.source === "checkin") map.set(`${e.childId}|${e.date}`, e);
    return map;
  }, [entries]);

  const days = Array.from({ length: 7 }, (_, i) => addDaysToKey(weekStart, i));
  const childById = new Map(children.map((c) => [c.id, c]));

  function moveWeek(delta: number) {
    setWeekStart(addDaysToKey(weekStart, delta * 7));
    setSelected(null);
  }

  return (
    <div className="stack">
      {unacknowledged.map((a) => {
        const child = childById.get(a.childId);
        return child ? (
          <MoodAlertCard key={a.childId} alert={a} child={child} onAcknowledge={() => acknowledge(a)} showCalendarLink={false} />
        ) : null;
      })}

      <div className="week-nav">
        <button className="week-nav-btn" onClick={() => moveWeek(-1)} aria-label="上一週">
          <BackIcon />
        </button>
        <div className="week-nav-label">
          <span className="num">
            {monthDay(days[0])} ～ {monthDay(days[6])}
          </span>
          {weekStart === thisWeek && <small>這週</small>}
        </div>
        <button
          className="week-nav-btn is-next"
          onClick={() => moveWeek(1)}
          disabled={weekStart >= thisWeek}
          aria-label="下一週"
        >
          <BackIcon />
        </button>
      </div>

      {entries === null ? (
        <Loading />
      ) : children.length === 0 ? (
        <p className="empty-hint">還沒有孩子的資料。</p>
      ) : (
        children.map((child) => {
          const sel = selected?.childId === child.id ? selected.date : null;
          const selEntry = sel ? checkins.get(`${child.id}|${sel}`) : undefined;
          return (
            <div key={child.id} className="card mood-week-card">
              <div className="mood-week-head">
                <ChildAvatar avatar={child.avatar} size={36} />
                <span className="mood-week-name">{child.name}</span>
              </div>
              <div className="mood-week-row">
                {days.map((date) => {
                  const entry = checkins.get(`${child.id}|${date}`);
                  const changed = (entry?.changes?.length ?? 0) > 1;
                  const isFuture = date > today;
                  const d = dateFromKey(date);
                  return (
                    <button
                      key={date}
                      className={`mood-day${date === today ? " is-today" : ""}${sel === date ? " is-selected" : ""}`}
                      onClick={() => setSelected(sel === date ? null : { childId: child.id, date })}
                      disabled={isFuture}
                      aria-label={`${formatKeyShort(date)}：${entry ? `${entry.mood}${changed ? "，這天換過心情" : ""}` : isFuture ? "還沒到" : "沒有打卡"}`}
                    >
                      <span className="mood-day-wd">{WEEKDAY_SHORT[d.getDay()]}</span>
                      <span className="mood-day-date num">{d.getDate()}</span>
                      <span className="mood-day-flower">
                        {entry ? <MoodFlower mood={entry.mood} /> : <span className="mood-day-empty" />}
                        {changed && (
                          <span className="mood-day-changed" aria-hidden="true">
                            換
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              {sel && (
                <div className="mood-day-detail" aria-live="polite">
                  <span className="mood-day-detail-date">{formatKeyShort(sel)}</span>
                  {selEntry ? (
                    <ol className="mood-change-list">
                      {(selEntry.changes?.length ? selEntry.changes : [{ mood: selEntry.mood, at: selEntry.createdAt }]).map(
                        (c, i, list) => (
                          <li key={`${c.at}-${i}`}>
                            <span className="mood-change-flower" aria-hidden="true">
                              <MoodFlower mood={c.mood} />
                            </span>
                            <span>
                              {formatClockWords(c.at)} {i === 0 ? (list.length > 1 ? `先選${c.mood}` : `選了${c.mood}`) : `換成${c.mood}`}
                            </span>
                          </li>
                        )
                      )}
                    </ol>
                  ) : (
                    <span className="mood-day-detail-none">這天沒有打卡</span>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}

      <div className="mood-legend" aria-label="花和心情">
        {MOODS.map((m) => (
          <span key={m.kind} className="mood-legend-item" style={{ "--mood": m.color } as CSSProperties}>
            <span className="mood-legend-flower" aria-hidden="true">
              <MoodFlower mood={m.kind} />
            </span>
            {m.kind}
          </span>
        ))}
        <span className="mood-legend-item">
          <span className="mood-day-changed is-legend" aria-hidden="true">
            換
          </span>
          這天換過心情
        </span>
      </div>
      <p className="text-muted mood-calendar-note">點一天，看孩子那天幾點選了什麼心情。孩子一天只開一朵花，換過心情的日子以最後選的為準。</p>
    </div>
  );
}

// ---------- 關心提醒 ----------

export function CareAlertsPage() {
  const { children } = useAppData();
  const { refreshBadges } = useParentOutlet();
  const { entries, alerts, unacknowledged, acknowledge } = useMoodAlerts(refreshBadges);
  const childById = new Map(children.map((c) => [c.id, c]));
  const seen = alerts.filter((a) => !unacknowledged.includes(a));

  return (
    <div className="stack">
      {entries === null ? (
        <Loading />
      ) : (
        <>
          {unacknowledged.map((a) => {
            const child = childById.get(a.childId);
            return child ? <MoodAlertCard key={a.childId} alert={a} child={child} onAcknowledge={() => acknowledge(a)} /> : null;
          })}
          {seen.map((a) => {
            const child = childById.get(a.childId);
            return child ? (
              <div key={a.childId} className="care-seen">
                <span className="care-seen-text">
                  <b>已經看過：{child.name}</b>
                  <small>最近 {a.runLength} 次打卡都是低落的心情</small>
                </span>
                <MoodAlertDays alert={a} />
              </div>
            ) : null;
          })}
          {alerts.length === 0 && <p className="empty-hint">目前沒有提醒，孩子最近的心情可以在「心情週曆」看。</p>}
        </>
      )}

      <div className="card stack">
        <div className="p-card-title">
          <span className="p-card-icon">
            <HeartIcon />
          </span>
          提醒怎麼算
        </div>
        <ul className="care-rules">
          <li>孩子最近 3 次打卡都選難過、生氣、害怕或擔心，而且都在 7 天內，這裡和「快速給點」最上面就會出現提醒。沒打卡的日子跳過不算。</li>
          <li>一天換過心情的，用最後選的那朵算。</li>
          <li>按「我知道了」就收起來；爸爸、媽媽的手機各自要按一次，兩個人都會看到。</li>
          <li>收起來之後，孩子如果還是一直低落，再多 3 次會再提醒一次。</li>
          <li>這只是提醒，不是診斷。孩子選了什麼心情，都不要拿來責備或扣點。</li>
        </ul>
      </div>
    </div>
  );
}
