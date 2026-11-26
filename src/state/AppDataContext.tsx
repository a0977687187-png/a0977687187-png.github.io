import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Child, Settings } from "../types";
import { listChildren, getSettings } from "../db/repository";
import { initDatabase } from "../db/database";
import { ensureCoreContentSeeded } from "../content/seed";

export interface CelebrationPayload {
  childId: string;
  title: string; // 行為名稱
  points: number; // 0 表示間歇未給點的社會性讚美
  encouragement: string;
}

interface AppDataContextValue {
  children: Child[];
  settings: Settings | null;
  selectedChildId: string | null;
  selectedChild: Child | null;
  loading: boolean;
  /** 啟動時資料載入失敗（同步版通常是網路問題）的說明文字 */
  loadError: string | null;
  setSelectedChildId: (id: string) => void;
  refreshChildren: () => Promise<void>;
  refreshSettings: () => Promise<void>;
  celebration: CelebrationPayload | null;
  pushCelebration: (payload: CelebrationPayload) => void;
  clearCelebration: () => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const SELECTED_CHILD_KEY = "yuzu-selected-child-id";

export function AppDataProvider({ children: reactChildren }: { children: ReactNode }) {
  const [childList, setChildList] = useState<Child[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [selectedChildId, setSelectedChildIdState] = useState<string | null>(
    () => localStorage.getItem(SELECTED_CHILD_KEY)
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<CelebrationPayload | null>(null);

  const refreshChildren = useCallback(async () => {
    const list = await listChildren();
    setChildList(list);
  }, []);

  const refreshSettings = useCallback(async () => {
    const s = await getSettings();
    setSettings(s);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // 先把舊版資料轉成新格式（同時確保 settings 存在），再補內建內容，最後才讀資料
        await initDatabase();
        try {
          await ensureCoreContentSeeded();
        } catch (err) {
          console.error("內容包種子資料初始化失敗", err);
        }
        await Promise.all([refreshChildren(), refreshSettings()]);
      } catch (err) {
        console.error("資料載入失敗", err);
        if (!cancelled) setLoadError("資料載入失敗，請確認網路連線後重新整理頁面。");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshChildren, refreshSettings]);

  const setSelectedChildId = useCallback((id: string) => {
    setSelectedChildIdState(id);
    localStorage.setItem(SELECTED_CHILD_KEY, id);
  }, []);

  // 還沒選過孩子，或記住的孩子已經不存在（重置資料、換了家庭代碼）時，改選第一個孩子
  useEffect(() => {
    if (childList.length > 0 && !childList.some((c) => c.id === selectedChildId)) {
      setSelectedChildId(childList[0].id);
    }
  }, [childList, selectedChildId, setSelectedChildId]);

  const selectedChild = useMemo(
    () => childList.find((c) => c.id === selectedChildId) ?? null,
    [childList, selectedChildId]
  );

  const pushCelebration = useCallback((payload: CelebrationPayload) => {
    setCelebration(payload);
  }, []);
  const clearCelebration = useCallback(() => setCelebration(null), []);

  const value: AppDataContextValue = {
    children: childList,
    settings,
    selectedChildId,
    selectedChild,
    loading,
    loadError,
    setSelectedChildId,
    refreshChildren,
    refreshSettings,
    celebration,
    pushCelebration,
    clearCelebration,
  };

  return <AppDataContext.Provider value={value}>{reactChildren}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}
