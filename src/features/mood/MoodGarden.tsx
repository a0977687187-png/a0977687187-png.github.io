// 我的紀錄 → 心情小花園（2026-11-30 定案：月曆花圃）：
// 一個月一片花圃、一天一格；打卡的日子長出那天的花，沒打卡的日子是一小塊空土（不打叉）。
// 可以往前翻月份；點今天那一格可以種花或換花，以前的日子只能看。
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { Child, MoodEntry } from "../../types";
import { listMoodEntries } from "../../db/repository";
import { MOODS, moodInfo } from "../../content/moods";
import { dateFromKey, formatKeyShort, localDateKey, WEEKDAY_SHORT } from "../../utils/dates";
import { BackIcon } from "../../components/GameIcons";
import { MoodFlower, MoodSprout } from "./MoodFlower";
import { MoodChangeDialog } from "./MoodChangeDialog";

function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function MoodGarden({ child, soundEnabled }: { child: Child; soundEnabled: boolean }) {
  const today = localDateKey();
  const thisMonth = today.slice(0, 7);
  const [entries, setEntries] = useState<MoodEntry[] | null>(null);
  const [month, setMonth] = useState(thisMonth);
  const [selected, setSelected] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    let alive = true;
    listMoodEntries(child.id)
      .then((list) => alive && setEntries(list.filter((e) => e.source === "checkin")))
      .catch(() => alive && setEntries([]));
    return () => {
      alive = false;
    };
  }, [child.id]);

  const byDate = useMemo(() => new Map((entries ?? []).map((e) => [e.date, e])), [entries]);
  const firstMonth = useMemo(
    () => (entries ?? []).reduce((min, e) => (e.date.slice(0, 7) < min ? e.date.slice(0, 7) : min), thisMonth),
    [entries, thisMonth]
  );

  if (!entries) {
    return (
      <div className="splash-loading" aria-label="載入中">
        <span />
        <span />
        <span />
      </div>
    );
  }

  const [year, monthNum] = month.split("-").map(Number);
  const daysInMonth = new Date(year, monthNum, 0).getDate();
  const lead = new Date(year, monthNum - 1, 1).getDay();
  const dayKeys = Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
  const planted = dayKeys.filter((k) => byDate.has(k)).length;
  const todayEntry = byDate.get(today) ?? null;

  function onCell(key: string) {
    if (key === today) {
      setSelected(null);
      setChanging(true);
    } else {
      setSelected(key);
    }
  }

  function onSaved(entry: MoodEntry) {
    setEntries((list) => [...(list ?? []).filter((e) => e.id !== entry.id), entry]);
  }

  const selectedEntry = selected ? byDate.get(selected) : undefined;

  return (
    <>
      <section className="garden-card" aria-label="心情小花園">
        <div className="garden-head">
          <button
            className="garden-nav"
            onClick={() => {
              setMonth(shiftMonth(month, -1));
              setSelected(null);
            }}
            disabled={month <= firstMonth}
            aria-label="上個月"
          >
            <BackIcon />
          </button>
          <h2 className="garden-month">
            <span className="num">{year}</span> 年 <span className="num">{monthNum}</span> 月
          </h2>
          <button
            className="garden-nav is-next"
            onClick={() => {
              setMonth(shiftMonth(month, 1));
              setSelected(null);
            }}
            disabled={month >= thisMonth}
            aria-label="下個月"
          >
            <BackIcon />
          </button>
        </div>
        <p className="garden-count">
          {planted > 0 ? (
            <>
              這個月種了 <b className="num">{planted}</b> 朵花
            </>
          ) : month === thisMonth ? (
            "這個月的花圃還空空的，今天種第一朵花吧！"
          ) : (
            "這個月沒有種花"
          )}
        </p>

        <div className="garden-weekdays" aria-hidden="true">
          {WEEKDAY_SHORT.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <div className="garden-grid">
          {Array.from({ length: lead }, (_, i) => (
            <span key={`lead-${i}`} className="garden-cell is-blank" aria-hidden="true" />
          ))}
          {dayKeys.map((key) => {
            const entry = byDate.get(key);
            const isToday = key === today;
            const isFuture = key > today;
            const day = dateFromKey(key).getDate();
            const label = `${monthNum}月${day}日${isToday ? "（今天）" : ""}：${entry ? entry.mood : isToday ? "還沒種花，點一下種一朵" : "沒有種花"}`;
            return (
              <button
                key={key}
                className={`garden-cell${entry ? " has-flower" : ""}${isToday ? " is-today" : ""}${selected === key ? " is-selected" : ""}`}
                onClick={() => onCell(key)}
                disabled={isFuture}
                aria-label={isFuture ? `${monthNum}月${day}日` : label}
              >
                <span className="garden-date num">{day}</span>
                {entry ? (
                  <span className="garden-flower">
                    <MoodFlower mood={entry.mood} stem />
                  </span>
                ) : (
                  isToday && (
                    <span className="garden-sprout">
                      <MoodSprout />
                    </span>
                  )
                )}
                <span className="garden-soil" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <p className="garden-detail" aria-live="polite">
          {selected ? (
            selectedEntry ? (
              <>
                <span className="garden-detail-flower" aria-hidden="true">
                  <MoodFlower mood={selectedEntry.mood} />
                </span>
                {formatKeyShort(selected)}：{selectedEntry.mood}
              </>
            ) : (
              `${formatKeyShort(selected)}沒有種花`
            )
          ) : month === thisMonth ? (
            todayEntry ? "點今天那一格，可以換今天的花" : "點今天那一格，種下今天的花"
          ) : (
            "點一格，看看那天開的花"
          )}
        </p>
      </section>

      <div className="garden-legend" aria-label="花和心情">
        {MOODS.map((m) => (
          <span key={m.kind} className="garden-legend-item" style={{ "--mood": moodInfo(m.kind).color } as CSSProperties}>
            <span className="garden-legend-flower" aria-hidden="true">
              <MoodFlower mood={m.kind} />
            </span>
            {m.kind}
          </span>
        ))}
      </div>
      <p className="garden-note">每一種心情都可以開成一朵花。爸爸媽媽也看得到這片花園。</p>

      {changing && (
        <MoodChangeDialog
          child={child}
          today={todayEntry}
          hasHistory={entries.length > 0}
          soundEnabled={soundEnabled}
          onClose={() => setChanging(false)}
          onSaved={onSaved}
        />
      )}
    </>
  );
}
