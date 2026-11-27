import { useState } from "react";
import { useAppData } from "../../state/AppDataContext";
import { createChild, updateChild } from "../../db/repository";
import type { AgeGroup, Child, QuizSubject } from "../../types";
import { Modal } from "../../components/Modal";
import { ChildAvatar } from "../../components/ChildAvatar";
import { CoinIcon } from "../../components/GameIcons";

const AVATAR_OPTIONS = ["🦁", "🐯", "🐰", "🐻", "🐼", "🐨", "🦊", "🐶", "🐱", "🦄", "🐸", "🐵"];
const AGE_GROUPS: AgeGroup[] = ["幼稚園", "小一小二", "小三小四", "小五小六"];
const QUIZ_SUBJECTS: QuizSubject[] = ["國語", "英語", "數學", "安全宣導", "禮貌品格"];

export function ChildManager() {
  const { children, refreshChildren, setSelectedChildId, selectedChildId } = useAppData();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Child | null>(null);
  const [name, setName] = useState("");
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("小一小二");
  const [avatar, setAvatar] = useState(AVATAR_OPTIONS[0]);
  const [quizSubjects, setQuizSubjects] = useState<QuizSubject[]>(QUIZ_SUBJECTS);

  function openNew() {
    setEditing(null);
    setName("");
    setAgeGroup("小一小二");
    setAvatar(AVATAR_OPTIONS[0]);
    setQuizSubjects(QUIZ_SUBJECTS);
    setShowForm(true);
  }

  function openEdit(child: Child) {
    setEditing(child);
    setName(child.name);
    setAgeGroup(child.ageGroup);
    setAvatar(child.avatar);
    setQuizSubjects(child.quizSubjects?.length ? child.quizSubjects : QUIZ_SUBJECTS);
    setShowForm(true);
  }

  /** 每日測驗要出的科目，至少要留一科 */
  function toggleSubject(s: QuizSubject) {
    setQuizSubjects((list) =>
      list.includes(s) ? (list.length > 1 ? list.filter((x) => x !== s) : list) : QUIZ_SUBJECTS.filter((x) => x === s || list.includes(x)),
    );
  }

  async function submit() {
    if (!name.trim()) return;
    if (editing) {
      await updateChild(editing.id, { name: name.trim(), ageGroup, avatar, quizSubjects });
    } else {
      const child = await createChild({ name: name.trim(), ageGroup, avatar, redemptionWeekday: 0, quizSubjects });
      setSelectedChildId(child.id);
    }
    await refreshChildren();
    setShowForm(false);
  }

  return (
    <div className="stack">
      <div className="section-head">
        <h2 className="section-head-title">孩子管理</h2>
        <button className="primary-btn sm" onClick={openNew}>
          + 新增孩子
        </button>
      </div>
      {children.map((c) => (
        <div key={c.id} className="card child-row">
          <ChildAvatar avatar={c.avatar} size={52} />
          <div className="child-row-info">
            <div className="child-row-name">
              {c.name}
              {c.id === selectedChildId && <span className="current-chip">目前選擇</span>}
            </div>
            <div className="child-row-meta">
              {c.ageGroup} ·
              <CoinIcon />
              {c.pointsCache} 點
            </div>
          </div>
          {c.id !== selectedChildId && (
            <button className="secondary-btn sm" onClick={() => setSelectedChildId(c.id)}>
              選擇
            </button>
          )}
          <button className="secondary-btn sm" onClick={() => openEdit(c)}>
            編輯
          </button>
        </div>
      ))}

      <Modal open={showForm} onClose={() => setShowForm(false)}>
        <div className="stack">
          <h3>{editing ? "編輯孩子" : "新增孩子"}</h3>
          <label className="field">
            <span className="field-label">名字</span>
            <input placeholder="孩子的名字" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">年齡層</span>
            <select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}>
              {AGE_GROUPS.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <div className="field">
            <span className="field-label">頭像</span>
            <div className="avatar-choice" role="radiogroup" aria-label="頭像">
              {AVATAR_OPTIONS.map((a) => (
                <button
                  key={a}
                  type="button"
                  role="radio"
                  aria-checked={a === avatar}
                  className={a === avatar ? "selected" : undefined}
                  onClick={() => setAvatar(a)}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <span className="field-label">每日測驗要出哪些科目（至少一科）</span>
            <div className="chip-row" role="group" aria-label="測驗科目">
              {QUIZ_SUBJECTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`chip-btn${quizSubjects.includes(s) ? " active" : ""}`}
                  aria-pressed={quizSubjects.includes(s)}
                  onClick={() => toggleSubject(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="btn-row">
            <button className="secondary-btn" onClick={() => setShowForm(false)}>
              取消
            </button>
            <button className="primary-btn" onClick={submit} disabled={!name.trim()}>
              儲存
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
