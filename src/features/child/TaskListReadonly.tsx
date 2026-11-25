import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import { listTasks, listDeductionRules } from "../../db/repository";
import type { Task, DeductionRule } from "../../types";
import { AlertIcon, BackIcon, CoinIcon, ScrollIcon } from "../../components/GameIcons";

export function TaskListReadonly() {
  const { selectedChild } = useAppData();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [rules, setRules] = useState<DeductionRule[]>([]);

  useEffect(() => {
    (async () => {
      if (!selectedChild) return;
      setTasks((await listTasks(selectedChild.id)).filter((t) => t.active));
      setRules((await listDeductionRules(selectedChild.id)).filter((r) => r.active));
    })();
  }, [selectedChild]);

  return (
    <div className="child-page">
      <header className="page-header">
        <button className="round-btn" onClick={() => navigate(-1)} aria-label="返回">
          <BackIcon />
        </button>
        <h1 className="page-title">我的任務</h1>
      </header>

      <div className="page-body">
        <span className="section-tag">做到就能得點數</span>
        <div className="quest-list">
          {tasks.map((t) => (
            <div key={t.id} className="quest-card">
              <span className="quest-icon">
                <ScrollIcon />
              </span>
              <span className="quest-title">{t.title}</span>
              <span className="quest-reward">
                <CoinIcon />+{t.points}
              </span>
            </div>
          ))}
          {tasks.length === 0 && <p className="empty-note">目前沒有任務。</p>}
        </div>

        <span className="section-tag danger">要小心的事</span>
        <div className="quest-list">
          {rules.map((r) => (
            <div key={r.id} className="quest-card">
              <span className="quest-icon">
                <AlertIcon />
              </span>
              <span className="quest-title">{r.title}</span>
              <span className="quest-reward minus">-{r.points}</span>
            </div>
          ))}
          {rules.length === 0 && <p className="empty-note">目前沒有扣點規則。</p>}
        </div>
      </div>
    </div>
  );
}
