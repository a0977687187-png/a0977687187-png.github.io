// 心情卡的共用零件：6 朵花的選單、種好花的回應、第一次的說明。
import { useEffect, type CSSProperties } from "react";
import type { MoodKind } from "../../types";
import { MOODS, MOOD_INTRO, moodInfo } from "../../content/moods";
import { SpeakerIcon } from "../../components/GameIcons";
import { MoodFlower } from "./MoodFlower";
import { speak, stopSpeaking } from "./speech";

export function MoodPicker({
  onPick,
  current,
  disabled = false,
}: {
  onPick: (mood: MoodKind) => void;
  current?: MoodKind;
  disabled?: boolean;
}) {
  return (
    <div className="mood-grid" role="group" aria-label="選一朵花">
      {MOODS.map((m) => (
        <button
          key={m.kind}
          className={`mood-choice${current === m.kind ? " is-current" : ""}`}
          style={{ "--mood": m.color } as CSSProperties}
          onClick={() => onPick(m.kind)}
          disabled={disabled}
          aria-pressed={current === m.kind}
        >
          <span className="mood-choice-art">
            <MoodFlower mood={m.kind} />
          </span>
          <span className="mood-choice-name">{m.kind}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * 種好花之後：花從土裡長出來，旁邊是那句話。
 * 至少停 3.5 秒；有在唸的話等唸完再停一下才收起來（最多 12 秒）。點一下可以提早收起來。
 */
export function MoodResponse({
  mood,
  speech,
  onDone,
  variant,
}: {
  mood: MoodKind;
  speech: Promise<void>;
  onDone: () => void;
  variant: "card" | "sheet";
}) {
  const info = moodInfo(mood);

  useEffect(() => {
    let cancelled = false;
    const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
    const spoken = Promise.race([speech.then(() => wait(700)), wait(12_000)]);
    void Promise.all([wait(3500), spoken]).then(() => {
      if (!cancelled) onDone();
    });
    return () => {
      cancelled = true;
    };
  }, [speech, onDone]);

  function close() {
    stopSpeaking();
    onDone();
  }

  return (
    <button
      className={`mood-response ${variant === "card" ? "mood-card" : "is-sheet"}`}
      style={{ "--mood": info.color } as CSSProperties}
      onClick={close}
      aria-label={`${mood}的花種好了。${info.say}（點一下關閉）`}
    >
      <span className="mood-plant" aria-hidden="true">
        <span className="mood-plant-glow" />
        <MoodFlower mood={mood} stem className="mood-plant-flower" />
        <span className="mood-plant-soil" />
      </span>
      <span className="mood-say" aria-hidden="true">
        <span className="mood-say-name">{mood}</span>
        <span className="mood-say-text">{info.say}</span>
      </span>
    </button>
  );
}

/** 每個孩子第一次打卡前的說明（2026-11-30 定案）：不會被罵、不會扣點，爸爸媽媽也看得到。 */
export function MoodIntro({ soundEnabled, onDone }: { soundEnabled: boolean; onDone: () => void }) {
  function readAloud() {
    void speak(`${MOOD_INTRO.title}。${MOOD_INTRO.lines.join("")}`);
  }

  return (
    <div className="mood-intro">
      <div className="mood-intro-flowers" aria-hidden="true">
        {(["開心", "平靜", "難過"] as const).map((m) => (
          <span key={m} className="mood-intro-flower">
            <MoodFlower mood={m} stem />
          </span>
        ))}
      </div>
      <h2 className="mood-card-title">{MOOD_INTRO.title}</h2>
      {MOOD_INTRO.lines.map((line) => (
        <p key={line} className="mood-intro-text">
          {line}
        </p>
      ))}
      <div className="mood-intro-actions">
        {soundEnabled && (
          <button className="mood-speak" onClick={readAloud} aria-label="唸給我聽">
            <SpeakerIcon />
          </button>
        )}
        <button
          className="primary-btn mood-intro-ok"
          onClick={() => {
            stopSpeaking();
            onDone();
          }}
        >
          知道了
        </button>
      </div>
    </div>
  );
}
