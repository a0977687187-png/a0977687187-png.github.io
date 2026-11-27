// 家長「題庫」（冒險 → 題庫；說明書 3.5，家裡版 2026-07 做的，合併後改成新畫面）：
// 測驗規則（每天幾回合、怎麼給點）＋ 題目瀏覽、停用、新增自訂題。
import { useEffect, useMemo, useRef, useState } from "react";
import { useAppData } from "../../state/AppDataContext";
import { createQuestion, deleteQuestion, listQuestions, updateQuestion, updateSettings } from "../../db/repository";
import type { AgeGroup, Question, QuizSubject } from "../../types";
import { Modal } from "../../components/Modal";
import { BookIcon, StarIcon } from "../../components/GameIcons";

const AGE_GROUPS: AgeGroup[] = ["幼稚園", "小一小二", "小三小四", "小五小六"];
const SUBJECTS: QuizSubject[] = ["國語", "英語", "數學", "安全宣導", "禮貌品格"];

/** 內建題目的 id 都是 q-core-N；內建題只能停用不能刪，不然內容包升級時又會被補回來 */
const isCoreQuestion = (q: Question) => q.id.startsWith("q-core-");

const emptyForm = {
  ageGroup: "小一小二" as AgeGroup,
  subject: "國語" as QuizSubject,
  question: "",
  options: ["", "", ""],
  answerIndex: 0,
  explanation: "",
};

function clampInt(raw: string, fallback: number, min: number, max: number): number {
  const n = Math.round(Number(raw));
  return Number.isFinite(n) && raw.trim() !== "" ? Math.min(max, Math.max(min, n)) : fallback;
}

export function QuizManager() {
  const { settings, refreshSettings } = useAppData();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [age, setAge] = useState<AgeGroup>("小一小二");
  const [subject, setSubject] = useState<QuizSubject>("國語");
  const [rulesDraft, setRulesDraft] = useState<{ rounds: string; full: string; per: string; fullOnly: boolean } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  async function refresh() {
    setQuestions(await listQuestions());
  }

  useEffect(() => {
    void refresh();
    return () => window.clearTimeout(toastTimer.current);
  }, []);

  const filtered = useMemo(
    () => (questions ?? []).filter((q) => q.ageGroup === age && q.subject === subject),
    [questions, age, subject],
  );

  if (!settings) return null;

  const rules = rulesDraft ?? {
    rounds: String(settings.quizRoundsPerDay ?? 1),
    full: String(settings.quizFullScorePoints ?? 5),
    per: String(settings.quizPerCorrectPoints ?? 1),
    fullOnly: settings.quizFullScoreOnly ?? false,
  };

  function showToast(text: string) {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }

  async function saveRules() {
    // 回合數清空會變成 0 → 測驗永遠鎖住，所以一律夾在 1～3
    const quizRoundsPerDay = clampInt(rules.rounds, 1, 1, 3);
    const quizFullScorePoints = clampInt(rules.full, 5, 0, 100);
    const quizPerCorrectPoints = clampInt(rules.per, 1, 0, 50);
    await updateSettings({ quizRoundsPerDay, quizFullScorePoints, quizPerCorrectPoints, quizFullScoreOnly: rules.fullOnly });
    await refreshSettings();
    setRulesDraft(null);
    showToast("測驗規則已儲存");
  }

  async function toggleActive(q: Question) {
    await updateQuestion(q.id, { active: !q.active });
    await refresh();
  }

  async function removeQuestion(q: Question) {
    if (!confirm(`確定要刪除這題「${q.question}」嗎？`)) return;
    await deleteQuestion(q.id);
    await refresh();
    showToast("已刪除這題");
  }

  async function submitForm() {
    if (!form.question.trim()) return setFormError("請輸入題目");
    if (form.options.some((o) => !o.trim())) return setFormError("三個選項都要填");
    await createQuestion({
      ageGroup: form.ageGroup,
      subject: form.subject,
      question: form.question.trim(),
      options: form.options.map((o) => o.trim()),
      answerIndex: form.answerIndex,
      explanation: form.explanation.trim() || `答案是「${form.options[form.answerIndex].trim()}」。`,
      active: true,
    });
    setAge(form.ageGroup);
    setSubject(form.subject);
    setForm(emptyForm);
    setShowForm(false);
    await refresh();
    showToast("已新增題目，孩子之後的測驗就會抽到");
  }

  const activeCount = filtered.filter((q) => q.active).length;

  return (
    <div className="stack">
      <div className="card stack">
        <div className="p-card-title">
          <span className="p-card-icon">
            <StarIcon />
          </span>
          測驗規則
        </div>
        <p className="p-card-desc">孩子每回合答 5 題。全對拿「全對獎勵」；答對 3～4 題時每題拿「每題點數」。</p>
        <label className="field">
          <span className="field-label">每天可以玩幾回合（1～3）</span>
          <input
            inputMode="numeric"
            value={rules.rounds}
            onChange={(e) => setRulesDraft({ ...rules, rounds: e.target.value.replace(/\D/g, "") })}
          />
        </label>
        <label className="field">
          <span className="field-label">5 題全對的獎勵點數</span>
          <input
            inputMode="numeric"
            value={rules.full}
            onChange={(e) => setRulesDraft({ ...rules, full: e.target.value.replace(/\D/g, "") })}
          />
        </label>
        <label className="field">
          <span className="field-label">答對 3～4 題時，每題幾點</span>
          <input
            inputMode="numeric"
            value={rules.per}
            onChange={(e) => setRulesDraft({ ...rules, per: e.target.value.replace(/\D/g, "") })}
          />
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={rules.fullOnly}
            onChange={(e) => setRulesDraft({ ...rules, fullOnly: e.target.checked })}
          />
          只有 5 題全對才給點
        </label>
        <button className="primary-btn" onClick={saveRules} disabled={rulesDraft === null}>
          儲存測驗規則
        </button>
      </div>

      <div className="section-head">
        <h2 className="section-head-title">題庫</h2>
        <button className="primary-btn sm" onClick={() => setShowForm(true)}>
          新增題目
        </button>
      </div>
      <p className="p-note">內建 1500 題，依孩子的年齡層出題。不想出的題目可以停用；家長自己加的題目也可以刪除。</p>

      <div className="chip-row" role="group" aria-label="年齡層">
        {AGE_GROUPS.map((g) => (
          <button key={g} className={`chip-btn${age === g ? " active" : ""}`} aria-pressed={age === g} onClick={() => setAge(g)}>
            {g}
          </button>
        ))}
      </div>
      <div className="chip-row" role="group" aria-label="科目">
        {SUBJECTS.map((s) => (
          <button
            key={s}
            className={`chip-btn${subject === s ? " active" : ""}`}
            aria-pressed={subject === s}
            onClick={() => setSubject(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {questions === null ? (
        <p className="p-note">載入題庫中…</p>
      ) : (
        <>
          <p className="p-note">
            {age}・{subject}：共 {filtered.length} 題，出題中 {activeCount} 題
          </p>
          <div className="stack">
            {filtered.map((q) => (
              <div key={q.id} className={`card question-card${q.active ? "" : " is-off"}`}>
                <div className="question-text">{q.question}</div>
                <div className="question-answer">答案：{q.options[q.answerIndex]}</div>
                <div className="btn-row">
                  <button className="secondary-btn sm" onClick={() => toggleActive(q)}>
                    {q.active ? "停用" : "重新出題"}
                  </button>
                  {!isCoreQuestion(q) && (
                    <button className="danger-btn sm" onClick={() => removeQuestion(q)}>
                      刪除
                    </button>
                  )}
                </div>
              </div>
            ))}
            {filtered.length === 0 && <p className="empty-hint">這個分類還沒有題目。</p>}
          </div>
        </>
      )}

      {toast && (
        <div className="parent-toast" role="status">
          <BookIcon />
          {toast}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)}>
        <div className="stack">
          <h3>新增自訂題目</h3>
          <label className="field">
            <span className="field-label">年齡層</span>
            <select value={form.ageGroup} onChange={(e) => setForm({ ...form, ageGroup: e.target.value as AgeGroup })}>
              {AGE_GROUPS.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">科目</span>
            <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value as QuizSubject })}>
              {SUBJECTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">題目</span>
            <input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
          </label>
          <span className="field-label">三個選項（點左邊圓圈選正確答案）</span>
          {form.options.map((opt, i) => (
            <div key={i} className="option-row">
              <input
                type="radio"
                name="answer"
                aria-label={`選項 ${i + 1} 是正確答案`}
                checked={form.answerIndex === i}
                onChange={() => setForm({ ...form, answerIndex: i })}
              />
              <input
                placeholder={`選項 ${i + 1}`}
                value={opt}
                onChange={(e) => {
                  const options = [...form.options];
                  options[i] = e.target.value;
                  setForm({ ...form, options });
                }}
              />
            </div>
          ))}
          <label className="field">
            <span className="field-label">解說（孩子答完會看到，可以不填）</span>
            <input value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} />
          </label>
          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}
          <div className="btn-row">
            <button className="secondary-btn" onClick={() => setShowForm(false)}>
              取消
            </button>
            <button className="primary-btn" onClick={submitForm}>
              儲存題目
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
