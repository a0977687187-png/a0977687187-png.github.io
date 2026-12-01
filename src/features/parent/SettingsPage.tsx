import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import { updateSettings, STUDY_DEFAULTS } from "../../db/repository";
import { exportAllData, importAllData, isSyncMode, resetAllData } from "../../db/database";
import { ensureCoreContentSeeded } from "../../content/seed";
import { CURRENT_SCHEMA_VERSION } from "../../db/schema";
import { getStoredHouseholdCode, clearStoredHouseholdCode } from "../../db/syncSession";
import {
  AlertIcon,
  CalendarIcon,
  CloudSyncIcon,
  HourglassIcon,
  KeyIcon,
  SaveIcon,
  SpeakerIcon,
  StarIcon,
} from "../../components/GameIcons";

const WEEKDAYS = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

/** 數字欄位存檔前夾在合理範圍；清空或亂打就用預設值（避免 0 分鐘、NaN 點這種髒資料） */
function clampInt(raw: string, fallback: number, min: number, max: number): number {
  const n = Math.round(Number(raw));
  return Number.isFinite(n) && n >= min ? Math.min(n, max) : fallback;
}

export function SettingsPage() {
  const { settings, refreshSettings, refreshChildren } = useAppData();
  const navigate = useNavigate();
  const [newPin, setNewPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState("");
  const [copyMsg, setCopyMsg] = useState("");
  const [studyDraft, setStudyDraft] = useState<{ minutes: string; points: string; dailyLimit: string } | null>(null);
  const [studyMsg, setStudyMsg] = useState("");
  const householdCode = isSyncMode() ? getStoredHouseholdCode() : null;

  if (!settings) return null;

  // 讀書時間表單：還沒動過就顯示目前的設定
  const study = studyDraft ?? {
    minutes: String(settings.studyMinutes ?? STUDY_DEFAULTS.minutes),
    points: String(settings.studyPoints ?? STUDY_DEFAULTS.points),
    dailyLimit: String(settings.studyDailyLimit ?? STUDY_DEFAULTS.dailyLimit),
  };
  const editStudy = (field: keyof typeof study, value: string) => {
    setStudyDraft({ ...study, [field]: value.replace(/\D/g, "") });
    setStudyMsg("");
  };

  async function savePin() {
    if (!/^\d{4}$/.test(newPin)) {
      setPinMsg("請輸入 4 位數字");
      return;
    }
    await updateSettings({ parentPin: newPin });
    await refreshSettings();
    setPinMsg("PIN 已更新");
    setNewPin("");
  }

  async function toggleSound() {
    if (!settings) return;
    await updateSettings({ soundEnabled: !settings.soundEnabled });
    await refreshSettings();
  }

  async function setWeekday(day: number) {
    await updateSettings({ redemptionWeekday: day });
    await refreshSettings();
  }

  async function saveStudy() {
    const studyMinutes = clampInt(study.minutes, STUDY_DEFAULTS.minutes, 1, 180);
    const studyPoints = clampInt(study.points, STUDY_DEFAULTS.points, 1, 100);
    const studyDailyLimit = clampInt(study.dailyLimit, STUDY_DEFAULTS.dailyLimit, 1, 10);
    await updateSettings({ studyMinutes, studyPoints, studyDailyLimit });
    await refreshSettings();
    setStudyDraft(null);
    setStudyMsg(`已儲存：讀 ${studyMinutes} 分鐘得 ${studyPoints} 點，每天最多 ${studyDailyLimit} 次`);
  }

  async function copyHouseholdCode() {
    if (!householdCode) return;
    try {
      await navigator.clipboard.writeText(householdCode);
      setCopyMsg("已複製！傳給另一位家長，在他的手機輸入就能同步。");
    } catch {
      setCopyMsg("沒辦法自動複製，請手動記下上面的代碼。");
    }
  }

  function resetSync() {
    if (!confirm("確定要重新設定同步嗎？這支手機會先看不到資料，直到重新輸入家庭代碼。雲端上的資料不會被刪除。")) return;
    clearStoredHouseholdCode();
    window.location.reload();
  }

  async function handleExport() {
    const data = await exportAllData();
    const payload = { schemaVersion: CURRENT_SCHEMA_VERSION, exportedAt: new Date().toISOString(), data };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `yuzu-quest-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportFile(file: File) {
    const scope = householdCode ? "（同步中的每支手機都會換成備份的內容）" : "";
    if (!confirm(`匯入會把目前的資料整份換成備份檔的內容${scope}，家長 PIN 也會變成備份裡的。確定嗎？`)) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed.data) throw new Error("格式錯誤：缺少 data 欄位");
      await importAllData(parsed.data);
      // 舊版備份轉換完，內建的英雄、招式也要補齊，不用等下次打開
      await ensureCoreContentSeeded();
      await Promise.all([refreshSettings(), refreshChildren()]);
      setImportMsg("匯入成功！");
    } catch (err) {
      setImportMsg("匯入失敗：" + (err as Error).message);
    }
  }

  async function handleReset() {
    const scope = householdCode ? "同步中的每支手機都會一起清空，" : "";
    if (!confirm(`確定要重置所有資料嗎？${scope}孩子、任務、怪獸、英雄和點數紀錄都會刪除，無法復原！`)) return;
    if (!confirm("再確認一次：真的要清空全部資料，重新開始設定嗎？")) return;
    await resetAllData();
    window.location.reload();
  }

  return (
    <div className="stack">
      {householdCode && (
        <div className="card stack">
          <div className="p-card-title">
            <span className="p-card-icon">
              <CloudSyncIcon />
            </span>
            跨裝置同步
          </div>
          <p className="p-card-desc">另一位家長的手機打開 App，選「加入這個家庭」，輸入這組代碼就能看到一樣的資料。</p>
          <p className="household-code" aria-label={`家庭代碼 ${householdCode.split("").join(" ")}`}>
            {householdCode}
          </p>
          <p className="p-card-desc">家庭代碼就像鑰匙，只給家人，不要貼到公開的地方。</p>
          <div className="btn-row">
            <button className="primary-btn sm" onClick={copyHouseholdCode}>
              複製家庭代碼
            </button>
            <button className="secondary-btn sm" onClick={resetSync}>
              重新設定同步
            </button>
          </div>
          {copyMsg && <p className="form-msg">{copyMsg}</p>}
        </div>
      )}

      <div className="card stack">
        <div className="p-card-title">
          <span className="p-card-icon">
            <KeyIcon />
          </span>
          家長 PIN
        </div>
        <input
          inputMode="numeric"
          maxLength={4}
          placeholder="新的 4 位數 PIN"
          aria-label="新的 4 位數 PIN"
          value={newPin}
          onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
        />
        <button className="primary-btn" onClick={savePin}>
          更新 PIN
        </button>
        {pinMsg && <p className="form-msg">{pinMsg}</p>}
      </div>

      <div className="card stack">
        <div className="p-card-title">
          <span className="p-card-icon">
            <CalendarIcon />
          </span>
          每週固定兌獎日
        </div>
        <div className="chip-row" role="group" aria-label="每週固定兌獎日">
          {WEEKDAYS.map((label, day) => (
            <button
              key={day}
              className={`chip-btn${settings.redemptionWeekday === day ? " active" : ""}`}
              aria-pressed={settings.redemptionWeekday === day}
              onClick={() => setWeekday(day)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="card stack">
        <div className="p-card-title">
          <span className="p-card-icon">
            <HourglassIcon />
          </span>
          讀書時間
        </div>
        <p className="p-card-desc">孩子在首頁按「讀書時間」開始計時，專心讀完就自動得到點數。</p>
        <label className="field">
          <span className="field-label">一次要讀幾分鐘（1～180）</span>
          <input inputMode="numeric" value={study.minutes} onChange={(e) => editStudy("minutes", e.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">讀完得幾點（1～100）</span>
          <input inputMode="numeric" value={study.points} onChange={(e) => editStudy("points", e.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">每天最多幾次（1～10）</span>
          <input inputMode="numeric" value={study.dailyLimit} onChange={(e) => editStudy("dailyLimit", e.target.value)} />
        </label>
        <button className="primary-btn" onClick={saveStudy}>
          儲存讀書時間設定
        </button>
        {studyMsg && <p className="form-msg">{studyMsg}</p>}
      </div>

      <div className="card">
        <div className="p-card-title">
          <span className="p-card-icon">
            <SpeakerIcon muted={!settings.soundEnabled} />
          </span>
          音效
          <span className="spacer" />
          <span className="switch-state">{settings.soundEnabled ? "開啟中" : "已靜音"}</span>
          <button
            className="switch"
            role="switch"
            aria-checked={settings.soundEnabled}
            aria-label="音效"
            onClick={toggleSound}
          />
        </div>
        <p className="p-card-desc">打怪獸、測驗、兌獎的音效，還有心情卡的唸讀（孩子選了花，手機會唸出心情和那句話）。</p>
      </div>

      <div className="card stack">
        <div className="p-card-title">
          <span className="p-card-icon">
            <SaveIcon />
          </span>
          備份與還原
        </div>
        <div className="btn-row">
          <button className="secondary-btn" onClick={handleExport}>
            匯出 JSON 備份
          </button>
          <button className="secondary-btn" onClick={() => fileInputRef.current?.click()}>
            匯入 JSON 備份
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImportFile(file);
            e.target.value = "";
          }}
        />
        {importMsg && <p className="form-msg">{importMsg}</p>}
      </div>

      <div className="card stack danger-zone">
        <div className="p-card-title">
          <span className="p-card-icon">
            <AlertIcon />
          </span>
          危險區域
        </div>
        <p className="p-card-desc">
          清空所有資料（孩子、任務、怪獸、英雄、點數紀錄……）並回到初始設定。無法復原，通常只在測試時使用。
        </p>
        <button className="danger-btn" onClick={handleReset}>
          重置所有資料
        </button>
      </div>

      <button className="secondary-btn about-link" onClick={() => navigate("/parent/settings/about")}>
        <span className="p-card-icon" aria-hidden="true">
          <StarIcon />
        </span>
        關於柚子集點大冒險
      </button>
    </div>
  );
}
