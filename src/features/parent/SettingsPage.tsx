import { useRef, useState } from "react";
import { useAppData } from "../../state/AppDataContext";
import { updateSettings } from "../../db/repository";
import { exportAllData, importAllData } from "../../db/database";
import { CURRENT_SCHEMA_VERSION } from "../../db/schema";
import { CalendarIcon, KeyIcon, SaveIcon, SpeakerIcon } from "../../components/GameIcons";

const WEEKDAYS = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

export function SettingsPage() {
  const { settings, refreshSettings } = useAppData();
  const [newPin, setNewPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState("");

  if (!settings) return null;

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
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed.data) throw new Error("格式錯誤：缺少 data 欄位");
      await importAllData(parsed.data);
      await refreshSettings();
      setImportMsg("匯入成功！");
    } catch (err) {
      setImportMsg("匯入失敗：" + (err as Error).message);
    }
  }

  return (
    <div className="stack">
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
          onChange={(e) => setNewPin(e.target.value.replace(/D/g, ""))}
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
            aria-label="戰鬥音效"
            onClick={toggleSound}
          />
        </div>
        <p className="p-card-desc">打怪獸的攻擊、命中與勝利音效。</p>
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
    </div>
  );
}
