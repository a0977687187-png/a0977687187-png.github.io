// 孩子首頁最上方的心情卡（規劃書＋2026-11-30 定案）：
// - 今天還沒打卡：「今天心情怎麼樣？」加 6 朵花，可以先跳過。
// - 跳過：縮成一行小提示，點一下再打開；打過卡當天才收起來。
// - 第一次打卡前先出現說明（不會被罵、不會扣點，爸爸媽媽也看得到）。
// - 點一朵花：花長出來、說一句話（聲音開著會唸），停一下就收起來。
import { useState } from "react";
import type { Child, MoodEntry } from "../../types";
import { MoodPicker, MoodIntro, MoodResponse } from "./MoodParts";
import { MoodSprout } from "./MoodFlower";
import { useMoodChooser } from "./useMoodChooser";
import { clearSkipped, introSeen, markIntroSeen, markSkipped, skippedOn } from "./moodPrefs";

interface Props {
  child: Child;
  date: string;
  today: MoodEntry | null;
  /** 這個孩子以前打過卡（在哪支手機都算）；打過就不再出現第一次的說明 */
  hasHistory: boolean;
  soundEnabled: boolean;
  onSaved: (entry: MoodEntry) => void;
}

export function MoodCheckinCard({ child, date, today, hasHistory, soundEnabled, onSaved }: Props) {
  const [skipped, setSkipped] = useState(() => skippedOn(child.id) === date);
  const [showIntro, setShowIntro] = useState(() => !hasHistory && !introSeen(child.id));
  const { busy, error, response, choose, clearResponse } = useMoodChooser(child.id, soundEnabled, onSaved);

  if (response) {
    return <MoodResponse variant="card" mood={response.mood} speech={response.speech} onDone={clearResponse} />;
  }
  if (today) return null;

  if (skipped) {
    return (
      <button
        className="mood-hint"
        onClick={() => {
          clearSkipped(child.id);
          setSkipped(false);
        }}
      >
        <span className="mood-hint-sprout" aria-hidden="true">
          <MoodSprout />
        </span>
        <span className="mood-hint-text">今天的心情還沒種喔，點我種一朵花</span>
      </button>
    );
  }

  if (showIntro) {
    return (
      <section className="mood-card" aria-label="心情小花園說明">
        <MoodIntro
          soundEnabled={soundEnabled}
          onDone={() => {
            markIntroSeen(child.id);
            setShowIntro(false);
          }}
        />
      </section>
    );
  }

  return (
    <section className="mood-card" aria-labelledby="mood-card-title">
      <div className="mood-card-head">
        <h2 className="mood-card-title" id="mood-card-title">
          今天心情怎麼樣？
        </h2>
        <button
          className="mood-skip"
          onClick={() => {
            markSkipped(child.id, date);
            setSkipped(true);
          }}
        >
          先跳過
        </button>
      </div>
      <MoodPicker onPick={(m) => void choose(m)} disabled={busy} />
      {error && (
        <p className="mood-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
