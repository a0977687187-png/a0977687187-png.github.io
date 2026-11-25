import { useEffect, useState, type ReactNode } from "react";
import { useAppData } from "../../state/AppDataContext";
import { listTasks, createTask, updateTask, deleteTask, listLedger } from "../../db/repository";
import type { Task, TaskType, ReinforceMode } from "../../types";
import { TASK_TEMPLATES } from "../../content/taskTemplates";
import { Modal } from "../../components/Modal";
import { BookIcon, CoinIcon, HeartIcon, ShieldIcon, StarIcon } from "../../components/GameIcons";
import { ChildChips } from "./ChildChips";

const TASK_TYPES: TaskType[] = ["改掉壞習慣", "培養好習慣", "學習愛好", "家事協助"];

// 任務類型圖示：改壞習慣＝盾牌、好習慣＝星星、學習愛好＝書本、家事協助＝愛心
const TYPE_ICONS: Record<TaskType, ReactNode> = {
  改掉壞習慣: <ShieldIcon />,
  培養好習慣: <StarIcon />,
  學習愛好: <BookIcon />,
  家事協助: <HeartIcon />,
};

const emptyForm = {
  title: "",
  type: "培養好習慣" as TaskType,
  points: 3,
  reinforceMode: "連續" as ReinforceMode,
  intermittentRate: 0.6,
  dailyLimit: 1,
};

export function TaskManager() {
  const { selectedChildId, selectedChild } = useAppData();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showTemplates, setShowTemplates] = useState(false);
  const [achievementRates, setAchievementRates] = useState<Record<string, number>>({});

  async function refresh() {
    if (!selectedChildId) return;
    const list = await listTasks(selectedChildId);
    setTasks(list);

    const ledger = await listLedger(selectedChildId);
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const rates: Record<string, number> = {};
    for (const t of list) {
      const entries = ledger.filter(
        (e) => e.refType === "task" && e.refId === t.id && new Date(e.timestamp).getTime() >= thirtyDaysAgo
      );
      rates[t.id] = entries.length;
    }
    setAchievementRates(rates);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChildId]);

  function openNewForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEditForm(task: Task) {
    setForm({
      title: task.title,
      type: task.type,
      points: task.points,
      reinforceMode: task.reinforceMode,
      intermittentRate: task.intermittentRate,
      dailyLimit: task.dailyLimit,
    });
    setEditingId(task.id);
    setShowForm(true);
  }

  async function submitForm() {
    if (!selectedChildId || !form.title.trim()) return;
    if (editingId) {
      await updateTask(editingId, form);
    } else {
      await createTask({ ...form, childId: selectedChildId, active: true });
    }
    setShowForm(false);
    await refresh();
  }

  async function toggleActive(task: Task) {
    await updateTask(task.id, { active: !task.active });
    await refresh();
  }

  async function removeTask(task: Task) {
    if (!confirm(`確定要刪除任務「${task.title}」嗎？`)) return;
    await deleteTask(task.id);
    await refresh();
  }

  async function applyTemplate(title: string, type: TaskType, points: number) {
    if (!selectedChildId) return;
    await createTask({
      childId: selectedChildId,
      title,
      type,
      points,
      reinforceMode: "連續",
      intermittentRate: 0.6,
      dailyLimit: 1,
      active: true,
    });
    await refresh();
  }

  if (!selectedChild) {
    return <p className="empty-hint">請先在「孩子管理」新增孩子。</p>;
  }

  return (
    <div className="stack">
      <ChildChips />
      <div className="section-head">
        <h2 className="section-head-title">{selectedChild.name} 的任務</h2>
        <button className="secondary-btn sm" onClick={() => setShowTemplates(true)}>
          範本庫
        </button>
        <button className="primary-btn sm" onClick={openNewForm}>
          + 新增
        </button>
      </div>

      {tasks.length === 0 && <p className="empty-hint">還沒有任務。按「+ 新增」自己寫，或從「範本庫」挑幾個。</p>}

      {tasks.map((t) => (
        <div key={t.id} className={`card task-item${t.active ? "" : " is-off"}`}>
          <div className="task-item-head">
            <span className="task-type-icon" aria-hidden="true">
              {TYPE_ICONS[t.type]}
            </span>
            <span className="task-item-title">{t.title}</span>
            <span className="coin-badge">
              <CoinIcon />+{t.points}
            </span>
          </div>
          <div className="meta-chips">
            <span className="meta-chip">{t.type}</span>
            <span className="meta-chip">
              {t.reinforceMode === "間歇" ? `間歇給點 ${Math.round(t.intermittentRate * 100)}%` : "每次都給點"}
            </span>
            <span className="meta-chip">近 30 天達成 {achievementRates[t.id] ?? 0} 次</span>
            {!t.active && <span className="meta-chip off">已停用</span>}
          </div>
          {achievementRates[t.id] >= 12 && t.reinforceMode === "連續" && (
            <div className="warning-banner">這個習慣快養成了！建議改為間歇給點或調降點數。</div>
          )}
          <div className="btn-row">
            <button className="secondary-btn sm" onClick={() => openEditForm(t)}>
              編輯
            </button>
            <button className="secondary-btn sm" onClick={() => toggleActive(t)}>
              {t.active ? "停用" : "啟用"}
            </button>
            <button className="danger-btn sm" onClick={() => removeTask(t)}>
              刪除
            </button>
          </div>
        </div>
      ))}

      <Modal open={showForm} onClose={() => setShowForm(false)}>
        <div className="stack">
          <h3>{editingId ? "編輯任務" : "新增任務"}</h3>
          <label className="field">
            <span className="field-label">具體行為（例如「自己整理書包」，避免「當個乖寶寶」這種籠統說法）</span>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label className="field">
            <span className="field-label">類型</span>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as TaskType })}>
              {TASK_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">點數（1~20，越難改越建議給高點）</span>
            <input
              type="number"
              min={1}
              max={20}
              value={form.points}
              onChange={(e) => setForm({ ...form, points: Number(e.target.value) })}
            />
          </label>
          <label className="field">
            <span className="field-label">增強模式</span>
            <select
              value={form.reinforceMode}
              onChange={(e) => setForm({ ...form, reinforceMode: e.target.value as ReinforceMode })}
            >
              <option value="連續">連續（每次都給點）</option>
              <option value="間歇">間歇（依機率給點）</option>
            </select>
          </label>
          {form.reinforceMode === "間歇" && (
            <label className="field">
              <span className="field-label">給點機率（%）</span>
              <input
                type="number"
                min={1}
                max={100}
                value={Math.round(form.intermittentRate * 100)}
                onChange={(e) => setForm({ ...form, intermittentRate: Number(e.target.value) / 100 })}
              />
            </label>
          )}
          <label className="field">
            <span className="field-label">每日最多可得次數</span>
            <input
              type="number"
              min={1}
              value={form.dailyLimit}
              onChange={(e) => setForm({ ...form, dailyLimit: Number(e.target.value) })}
            />
          </label>
          <div className="btn-row">
            <button className="secondary-btn" onClick={() => setShowForm(false)}>
              取消
            </button>
            <button className="primary-btn" onClick={submitForm} disabled={!form.title.trim()}>
              儲存
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={showTemplates} onClose={() => setShowTemplates(false)}>
        <div className="stack">
          <h3>任務範本庫（{selectedChild.ageGroup}）</h3>
          {TASK_TEMPLATES[selectedChild.ageGroup].map((t) => (
            <div key={t.title} className="row task-card" style={{ cursor: "default" }}>
              <span className="task-card-title">{t.title}</span>
              <span className="coin-badge">
                <CoinIcon />
                {t.points}
              </span>
              <button className="secondary-btn sm" onClick={() => applyTemplate(t.title, t.type, t.points)}>
                套用
              </button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
