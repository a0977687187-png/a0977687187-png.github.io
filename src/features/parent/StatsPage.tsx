// 家長「統計報表」（家裡版 2026-07 做的，合併後改成新畫面）：
// 期間（近 7／30 天）→ 三個數字 → 每日得點與扣點 → 任務達成排行 → 測驗各科答對率。
// 配色經過 dataviz 驗證（白底）：得點 = 天空藍 --sky-top、扣點 = 莓紅 --berry，色盲也分得出來。
// 「花點數」（打怪、買英雄、解鎖招式、換獎品）不是行為表現，不算在得點／扣點裡。
import { useEffect, useMemo, useState } from "react";
import { useAppData } from "../../state/AppDataContext";
import { listLedger, listQuizAttempts, listTasks } from "../../db/repository";
import type { PointLedgerEntry, QuizAttempt, Task } from "../../types";
import { dayKey } from "../../utils/dates";
import { ChildChips } from "./ChildChips";

const RANGES = [7, 30] as const;
type Range = (typeof RANGES)[number];

const EARN_TYPES = new Set(["task", "quiz", "study", "adjust"]);
const DEDUCT_TYPES = new Set(["deduction", "adjust"]);

interface DayStat {
  key: string;
  label: string; // 11/27
  earned: number;
  deducted: number;
}

export function StatsPage() {
  const { selectedChild } = useAppData();
  const childId = selectedChild?.id ?? null;
  const [range, setRange] = useState<Range>(7);
  const [ledger, setLedger] = useState<PointLedgerEntry[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!childId) return;
    let alive = true;
    setLoading(true);
    (async () => {
      const [l, t, q] = await Promise.all([listLedger(childId), listTasks(childId), listQuizAttempts(childId)]);
      if (!alive) return;
      setLedger(l);
      setTasks(t);
      setAttempts(q);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [childId]);

  const stats = useMemo(() => {
    const days: DayStat[] = [];
    const now = new Date();
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      days.push({ key: dayKey(d.toISOString()), label: `${d.getMonth() + 1}/${d.getDate()}`, earned: 0, deducted: 0 });
    }
    const byKey = new Map(days.map((d) => [d.key, d]));
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (range - 1)).getTime();
    const taskCounts = new Map<string, number>();
    for (const e of ledger) {
      const day = byKey.get(dayKey(e.timestamp));
      if (!day) continue;
      if (e.delta > 0 && EARN_TYPES.has(e.refType)) day.earned += e.delta;
      if (e.delta < 0 && DEDUCT_TYPES.has(e.refType)) day.deducted += -e.delta;
      if (e.refType === "task" && e.refId && e.delta > 0) taskCounts.set(e.refId, (taskCounts.get(e.refId) ?? 0) + 1);
    }
    const ranking = tasks
      .map((t) => ({ id: t.id, title: t.title, count: taskCounts.get(t.id) ?? 0 }))
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
    const subjects = new Map<string, { correct: number; total: number }>();
    for (const a of attempts) {
      if (new Date(a.timestamp).getTime() < start) continue;
      const s = subjects.get(a.subject) ?? { correct: 0, total: 0 };
      s.total += 1;
      if (a.correct) s.correct += 1;
      subjects.set(a.subject, s);
    }
    return {
      days,
      earned: days.reduce((s, d) => s + d.earned, 0),
      deducted: days.reduce((s, d) => s + d.deducted, 0),
      taskTotal: ranking.reduce((s, r) => s + r.count, 0),
      ranking,
      subjects: [...subjects.entries()].map(([subject, s]) => ({ subject, ...s, rate: Math.round((s.correct / s.total) * 100) })),
    };
  }, [ledger, tasks, attempts, range]);

  if (!selectedChild) {
    return <p className="empty-hint">請先在「孩子管理」新增孩子。</p>;
  }

  const maxCount = Math.max(1, ...stats.ranking.map((r) => r.count));

  return (
    <div className={`stack stats-page${loading ? " is-loading" : ""}`}>
      <ChildChips />
      <div className="section-head">
        <h2 className="section-head-title">{selectedChild.name} 的統計報表</h2>
      </div>

      <div className="chip-row" role="group" aria-label="統計期間">
        {RANGES.map((r) => (
          <button key={r} className={`chip-btn${range === r ? " active" : ""}`} aria-pressed={range === r} onClick={() => setRange(r)}>
            近 {r} 天
          </button>
        ))}
      </div>

      <div className="stat-tiles">
        <StatTile label="得點" value={`+${stats.earned}`} unit="點" swatch="earn" />
        <StatTile label="扣點" value={stats.deducted > 0 ? `−${stats.deducted}` : "0"} unit="點" swatch="deduct" />
        <StatTile label="任務達成" value={String(stats.taskTotal)} unit="次" />
      </div>

      <div className="card stack">
        <div className="p-card-title">每日得點與扣點</div>
        <div className="chart-legend" aria-hidden="true">
          <span>
            <i className="swatch earn" />
            得點
          </span>
          <span>
            <i className="swatch deduct" />
            扣點
          </span>
        </div>
        <DailyChart days={stats.days} />
        <p className="p-card-desc">花點數（打怪、買英雄、換獎品）不算在內，只看孩子的表現。</p>
        <details className="chart-table">
          <summary>看表格</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">日期</th>
                <th scope="col">得點</th>
                <th scope="col">扣點</th>
              </tr>
            </thead>
            <tbody>
              {[...stats.days].reverse().map((d) => (
                <tr key={d.key}>
                  <th scope="row">{d.label}</th>
                  <td>{d.earned}</td>
                  <td>{d.deducted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>

      <div className="card stack">
        <div className="p-card-title">任務達成排行</div>
        {stats.ranking.length === 0 ? (
          <p className="p-card-desc">這段期間還沒有任務達成紀錄。</p>
        ) : (
          <ol className="meter-list">
            {stats.ranking.map((r) => (
              <li key={r.id}>
                <span className="meter-name">{r.title}</span>
                <span className="meter-track" aria-hidden="true">
                  <span className="meter-fill earn" style={{ width: `${(r.count / maxCount) * 100}%` }} />
                </span>
                <span className="meter-value">{r.count} 次</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="card stack">
        <div className="p-card-title">測驗各科答對率</div>
        {stats.subjects.length === 0 ? (
          <p className="p-card-desc">這段期間還沒有測驗紀錄。</p>
        ) : (
          <ul className="meter-list">
            {stats.subjects.map((s) => (
              <li key={s.subject}>
                <span className="meter-name">{s.subject}</span>
                <span className="meter-track quiz" aria-hidden="true">
                  <span className="meter-fill quiz" style={{ width: `${s.rate}%` }} />
                </span>
                <span className="meter-value">
                  {s.rate}%<small>（{s.correct}/{s.total}）</small>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatTile({ label, value, unit, swatch }: { label: string; value: string; unit: string; swatch?: "earn" | "deduct" }) {
  return (
    <div className="stat-tile">
      <span className="stat-label">
        {swatch && <i className={`swatch ${swatch}`} aria-hidden="true" />}
        {label}
      </span>
      <span className="stat-value">
        {value}
        <small>{unit}</small>
      </span>
    </div>
  );
}

// 每日直條：得點往上、扣點往下，共用一條零線；柱子最寬 24px，遠端 4px 圓角、零線那端是直角。
const W = 320;
const PLOT_TOP = 18;
const PLOT_H = 130;
const AXIS_H = 22;

function roundedBar(x: number, y: number, w: number, h: number, up: boolean): string {
  if (h <= 0) return "";
  const r = Math.min(4, h, w / 2);
  return up
    ? `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`
    : `M${x},${y}V${y + h - r}Q${x},${y + h} ${x + r},${y + h}H${x + w - r}Q${x + w},${y + h} ${x + w},${y + h - r}V${y}Z`;
}

function DailyChart({ days }: { days: DayStat[] }) {
  const [active, setActive] = useState<number | null>(null);
  const maxEarn = Math.max(0, ...days.map((d) => d.earned));
  const maxDeduct = Math.max(0, ...days.map((d) => d.deducted));
  const total = Math.max(1, maxEarn + maxDeduct);
  // 零線位置依兩邊最大值的比例分配；完全沒有扣點時零線貼底
  const zeroY = PLOT_TOP + PLOT_H * (maxDeduct === 0 ? 1 : maxEarn === 0 ? 0 : maxEarn / total);
  const scale = PLOT_H / total;
  const slot = W / days.length;
  const barW = Math.min(24, Math.max(4, slot - 4));
  const peak = maxEarn > 0 ? days.findIndex((d) => d.earned === maxEarn) : -1;
  const tip = active !== null ? days[active] : null;
  const labelEvery = days.length > 10 ? 7 : 1;

  if (maxEarn === 0 && maxDeduct === 0) {
    return <p className="p-card-desc">這段期間還沒有得點或扣點。</p>;
  }

  return (
    <div className="daily-chart" onPointerLeave={() => setActive(null)}>
      <svg viewBox={`0 0 ${W} ${PLOT_TOP + PLOT_H + AXIS_H}`} role="img" aria-label="每日得點與扣點直條圖，數字在下方表格">
        <line x1="0" x2={W} y1={zeroY} y2={zeroY} className="chart-zero" />
        {days.map((d, i) => {
          const x = i * slot + (slot - barW) / 2;
          const upH = d.earned * scale;
          const downH = d.deducted * scale;
          return (
            <g
              key={d.key}
              className={`chart-col${active === i ? " is-active" : ""}`}
              tabIndex={0}
              aria-label={`${d.label}：得 ${d.earned} 點，扣 ${d.deducted} 點`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              {/* 透明的大命中區：整個欄位都能點，不用剛好點到細柱子 */}
              <rect x={i * slot} y={0} width={slot} height={PLOT_TOP + PLOT_H + AXIS_H} className="chart-hit" />
              {upH > 0 && <path d={roundedBar(x, zeroY - upH, barW, upH, true)} className="bar earn" />}
              {downH > 0 && <path d={roundedBar(x, zeroY, barW, downH, false)} className="bar deduct" />}
              {i === peak && (
                <text x={x + barW / 2} y={zeroY - upH - 5} className="chart-peak">
                  {d.earned}
                </text>
              )}
              {(i % labelEvery === 0 || i === days.length - 1) && (
                <text x={i * slot + slot / 2} y={PLOT_TOP + PLOT_H + 16} className="chart-axis">
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {tip && (
        <div
          className="chart-tip"
          role="status"
          style={{ left: `${(((active ?? 0) + 0.5) / days.length) * 100}%` }}
        >
          <b>{tip.label}</b>
          <span>
            <i className="tip-key earn" />得 <strong>{tip.earned}</strong> 點
          </span>
          <span>
            <i className="tip-key deduct" />扣 <strong>{tip.deducted}</strong> 點
          </span>
        </div>
      )}
    </div>
  );
}
