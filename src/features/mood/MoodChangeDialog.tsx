// 換今天的心情（點首頁頭像上的小花、或花園裡今天那一格）。以前的日子不能改，只有今天可以。
import { useState } from "react";
import type { Child, MoodEntry } from "../../types";
import { Modal } from "../../components/Modal";
import { MoodPicker, MoodIntro, MoodResponse } from "./MoodParts";
import { useMoodChooser } from "./useMoodChooser";
import { introSeen, markIntroSeen } from "./moodPrefs";

interface Props {
  child: Child;
  today: MoodEntry | null;
  /** 這個孩子以前打過卡；沒打過、這支手機也沒看過說明，就先出現說明 */
  hasHistory: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onSaved: (entry: MoodEntry) => void;
}

/** 打開時才掛上（{open && <MoodChangeDialog …/>}），每次打開都是新的狀態 */
export function MoodChangeDialog({ child, today, hasHistory, soundEnabled, onClose, onSaved }: Props) {
  const [showIntro, setShowIntro] = useState(() => !today && !hasHistory && !introSeen(child.id));
  const { busy, error, response, choose } = useMoodChooser(child.id, soundEnabled, onSaved);

  return (
    <Modal open onClose={() => !busy && onClose()} className="kid-modal mood-modal">
      {response ? (
        <MoodResponse variant="sheet" mood={response.mood} speech={response.speech} onDone={onClose} />
      ) : showIntro ? (
        <MoodIntro
          soundEnabled={soundEnabled}
          onDone={() => {
            markIntroSeen(child.id);
            setShowIntro(false);
          }}
        />
      ) : (
        <div className="kid-sheet" role="dialog" aria-labelledby="mood-change-title">
          <h3 className="kid-sheet-title" id="mood-change-title">
            {today ? "想換成哪一朵？" : "今天心情怎麼樣？"}
          </h3>
          {today && <p className="kid-sheet-text">今天種的是「{today.mood}」的花，可以換成別朵。</p>}
          <MoodPicker onPick={(m) => void choose(m)} current={today?.mood} disabled={busy} />
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="secondary-btn kid-sheet-btn" onClick={onClose} disabled={busy}>
            {today ? "不用換了" : "等一下再種"}
          </button>
        </div>
      )}
    </Modal>
  );
}
