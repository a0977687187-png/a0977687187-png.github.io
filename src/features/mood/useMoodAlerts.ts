// 家長端的連續低落提醒：讀心情紀錄、算出每個孩子的提醒、處理「我知道了」。
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppData } from "../../state/AppDataContext";
import type { MoodEntry } from "../../types";
import { acknowledgeAlert, findLowMoodAlerts, isAlertAcknowledged, type LowMoodAlert } from "./moodAlerts";
import { loadAllMoodEntries } from "./moodData";

export function useMoodAlerts(onAcknowledged?: () => void) {
  const { children } = useAppData();
  const [entries, setEntries] = useState<MoodEntry[] | null>(null);
  const [, setAckTick] = useState(0);

  useEffect(() => {
    let alive = true;
    loadAllMoodEntries()
      .then((list) => alive && setEntries(list))
      .catch(() => alive && setEntries([]));
    return () => {
      alive = false;
    };
  }, []);

  const alerts = useMemo(() => (entries ? findLowMoodAlerts(children, entries) : []), [children, entries]);
  // 「我知道了」存在這支手機，每次畫面更新都重新看一次
  const unacknowledged = alerts.filter((a) => !isAlertAcknowledged(a));

  const acknowledge = useCallback(
    (alert: LowMoodAlert) => {
      acknowledgeAlert(alert);
      setAckTick((t) => t + 1);
      onAcknowledged?.();
    },
    [onAcknowledged]
  );

  return { entries, alerts, unacknowledged, acknowledge };
}
