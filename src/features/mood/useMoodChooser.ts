// 孩子點一朵花之後的流程（首頁心情卡、換心情的對話框、花園共用）：
// 1. 在點擊當下就播「花開了」鈴聲、開始唸（iOS 規定要在點擊裡發聲）。
// 2. 畫面馬上顯示種好的花和那句話，不等雲端存完（同步版網路慢也不會卡）。
// 3. 存檔失敗就收回畫面、停止唸，請孩子再點一次。
import { useCallback, useState } from "react";
import { saveTodayMood } from "../../db/repository";
import { moodInfo } from "../../content/moods";
import type { MoodEntry, MoodKind } from "../../types";
import { sfx } from "../battle/sfx";
import { speak, stopSpeaking } from "./speech";
import { markIntroSeen } from "./moodPrefs";
import { forgetMoodEntries } from "./moodData";

export interface MoodResponseState {
  mood: MoodKind;
  /** 唸完（或不唸）時 resolve，畫面等它唸完才收起來 */
  speech: Promise<void>;
}

export function useMoodChooser(childId: string | undefined, soundEnabled: boolean, onSaved: (entry: MoodEntry) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<MoodResponseState | null>(null);

  const choose = useCallback(
    async (mood: MoodKind) => {
      if (!childId || busy) return;
      setBusy(true);
      setError(null);
      let speech: Promise<void> = Promise.resolve();
      sfx.setEnabled(soundEnabled);
      if (soundEnabled) {
        sfx.unlock();
        sfx.bloom();
        speech = speak(`${mood}。${moodInfo(mood).say}`);
      }
      setResponse({ mood, speech });
      try {
        const entry = await saveTodayMood(childId, mood);
        forgetMoodEntries();
        markIntroSeen(childId);
        onSaved(entry);
      } catch {
        stopSpeaking();
        setResponse(null);
        setError("花沒有種好，請再點一次");
      } finally {
        setBusy(false);
      }
    },
    [childId, busy, soundEnabled, onSaved]
  );

  const clearResponse = useCallback(() => setResponse(null), []);

  return { busy, error, response, choose, clearResponse };
}
