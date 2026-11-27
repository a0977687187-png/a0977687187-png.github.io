// 孩子端「每日測驗」（說明書 3.5，家裡版 2026-07 做的，合併後改成遊戲風畫面）：
// 依年齡層與家長勾選的科目每回合抽 5 題，當天不重複；答完依家長設定的規則給點。
import { useEffect, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import {
  getQuizStatus,
  logQuizAttempt,
  startQuizRound,
  submitQuizResult,
  type QuizStatus,
} from "../../db/repository";
import type { Question } from "../../types";
import { randomEncouragement, randomNoPointPraise } from "../../content/encouragements";
import { BackIcon, BookIcon, CoinIcon, StarIcon } from "../../components/GameIcons";
import { sfx } from "../battle/sfx";
import { PointsCelebration } from "./PointsCelebration";

type Stage = "loading" | "intro" | "playing" | "result" | "empty";

export function QuizPage() {
  const { selectedChild, settings, pushCelebration, refreshChildren } = useAppData();
  const navigate = useNavigate();
  const childId = selectedChild?.id ?? null;
  const [status, setStatus] = useState<QuizStatus | null>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [awardedPoints, setAwardedPoints] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    sfx.setEnabled(settings?.soundEnabled ?? true);
  }, [settings?.soundEnabled]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!childId) return;
      const s = await getQuizStatus(childId);
      if (cancelled) return;
      setStatus(s);
      setStage("intro");
    })();
    return () => {
      cancelled = true;
    };
  }, [childId]);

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

  async function startRound() {
    if (!childId) return;
    sfx.unlock();
    setBusy(true);
    setError(null);
    try {
      const round = await startQuizRound(childId);
      if (round.length === 0) {
        setStage("empty");
        return;
      }
      setQuestions(round);
      setIndex(0);
      setSelected(null);
      setCorrectCount(0);
      setStage("playing");
    } catch {
      setError("題目載入失敗，請確認網路後再試一次。");
    } finally {
      setBusy(false);
    }
  }

  function choose(optionIndex: number) {
    if (selected !== null || !childId) return;
    setSelected(optionIndex);
    const q = questions[index];
    const isCorrect = optionIndex === q.answerIndex;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      sfx.magic();
    }
    logQuizAttempt(childId, q.subject, isCorrect).catch(() => {}); // 統計用，失敗不影響作答
  }

  async function next() {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelected(null);
      return;
    }
    if (!childId) return;
    setBusy(true);
    setError(null);
    try {
      const result = await submitQuizResult(
        childId,
        questions.map((q) => q.id),
        correctCount,
      );
      setAwardedPoints(result.awardedPoints);
      setStatus(await getQuizStatus(childId));
      setStage("result");
      refreshChildren();
      pushCelebration({
        childId,
        title: `每日測驗答對 ${correctCount} 題`,
        points: result.awardedPoints,
        encouragement: result.awardedPoints > 0 ? randomEncouragement() : randomNoPointPraise(),
      });
      if (result.awardedPoints > 0) sfx.fanfare();
    } catch {
      setError("交卷失敗，請確認網路後再按一次。");
    } finally {
      setBusy(false);
    }
  }

  const q = stage === "playing" ? questions[index] : null;

  return (
    <div className="child-page">
      <header className="page-header">
        <button className="round-btn" onClick={() => navigate("/")} aria-label="返回首頁">
          <BackIcon />
        </button>
        <h1 className="page-title">每日測驗</h1>
      </header>

      <div className="page-body">
        {error && (
          <p className="form-error on-dark" role="alert">
            {error}
          </p>
        )}

        {stage === "loading" && <p className="empty-note">載入中…</p>}

        {stage === "intro" && status && (
          <section className="kid-panel">
            <span className="badge-circle xl" style={{ "--tone": "#7c6cf2" } as CSSProperties} aria-hidden="true">
              <BookIcon />
            </span>
            <h2 className="study-title">每回合 5 題，答對拿點數！</h2>
            <p className="study-hint">今天已經玩了 {status.roundsUsedToday} / {status.roundsAllowed} 回合</p>
            {status.canPlay ? (
              <button className="primary-btn study-start" onClick={startRound} disabled={busy}>
                {busy ? "準備題目中…" : "開始測驗"}
              </button>
            ) : (
              <>
                <p className="study-hint">今天的測驗都玩完了，明天再來挑戰吧！</p>
                <button className="secondary-btn" onClick={() => navigate("/")}>
                  回到冒險首頁
                </button>
              </>
            )}
          </section>
        )}

        {stage === "empty" && (
          <section className="kid-panel">
            <h2 className="study-title">今天的題目都答過了！</h2>
            <p className="study-hint">題庫裡適合你的題目今天都出過了，明天會有新的一輪。</p>
            <button className="secondary-btn" onClick={() => navigate("/")}>
              回到冒險首頁
            </button>
          </section>
        )}

        {q && (
          <>
            <div className="quiz-progress" aria-label={`第 ${index + 1} 題，共 ${questions.length} 題`}>
              {questions.map((item, i) => (
                <span key={item.id} className={i < index ? "done" : i === index ? "current" : ""} aria-hidden="true" />
              ))}
              <span className="stage-chip quiz-subject">{q.subject}</span>
            </div>

            <section className="kid-panel quiz-question">
              <span className="quiz-no">第 {index + 1} 題</span>
              <p className="quiz-text">{q.question}</p>
            </section>

            <div className="quiz-options" role="group" aria-label="選項">
              {q.options.map((opt, i) => {
                const state =
                  selected === null ? "" : i === q.answerIndex ? " is-correct" : i === selected ? " is-wrong" : " is-dim";
                return (
                  <button key={i} className={`quiz-option${state}`} onClick={() => choose(i)} disabled={selected !== null}>
                    <span className="quiz-letter" aria-hidden="true">
                      {"ABCD"[i]}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <section className={`kid-panel quiz-feedback${selected === q.answerIndex ? " good" : ""}`} role="status">
                <h3 className="study-title">{selected === q.answerIndex ? "答對了！" : "差一點點！"}</h3>
                {selected !== q.answerIndex && <p className="quiz-answer">正確答案是「{q.options[q.answerIndex]}」</p>}
                <p className="study-hint">{q.explanation}</p>
                <button className="primary-btn study-start" onClick={next} disabled={busy}>
                  {index + 1 < questions.length ? "下一題" : busy ? "交卷中…" : "看結果"}
                </button>
              </section>
            )}
          </>
        )}

        {stage === "result" && (
          <section className="kid-panel">
            <span className="badge-circle xl" style={{ "--tone": "#ffb72b" } as CSSProperties} aria-hidden="true">
              {awardedPoints > 0 ? <CoinIcon /> : <StarIcon />}
            </span>
            <h2 className="study-title">
              {correctCount === questions.length ? "全部答對！太厲害了！" : `答對 ${correctCount} / ${questions.length} 題`}
            </h2>
            {awardedPoints > 0 ? (
              <div className="study-reward">
                <CoinIcon />
                獲得 <span className="num">{awardedPoints}</span> 點
              </div>
            ) : (
              <p className="study-hint">這次沒有拿到點數，多練習就會越來越厲害！</p>
            )}
            {status?.canPlay && (
              <button className="secondary-btn" onClick={startRound} disabled={busy}>
                再玩一回合（今天還有 {status.roundsAllowed - status.roundsUsedToday} 次）
              </button>
            )}
            <button className="primary-btn study-start" onClick={() => navigate("/")}>
              回到冒險首頁
            </button>
          </section>
        )}
      </div>

      <PointsCelebration />
    </div>
  );
}
