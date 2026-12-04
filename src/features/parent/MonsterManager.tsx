// 家長「怪獸管理」（說明書 3.3.1、3.3.3）：新增／編輯怪獸並即時試算要打幾天、關卡排隊、
// 怪獸被打倒後派出下一隻。已擊倒的怪獸留作紀錄（孩子端的怪獸圖鑑）。
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useAppData } from "../../state/AppDataContext";
import {
  addMonster,
  compareQueue,
  deleteMonster,
  editMonster,
  estimateDailyPoints,
  listMonsters,
  moveQueuedMonster,
  startMonster,
  type MonsterDraft,
} from "../../db/repository";
import type { Monster } from "../../types";
import { MONSTER_DESIGNS, type MonsterDesign } from "../../content/monsterDesigns";
import { MonsterArt } from "../../components/MonsterArt";
import { Modal } from "../../components/Modal";
import { AlertIcon, BackIcon, CameraIcon, ChestIcon, MonsterIcon } from "../../components/GameIcons";
import { resizeImageToDataUrl } from "../../utils/image";
import { formatDate } from "../../utils/dates";
import { ChildChips } from "./ChildChips";
import { useParentOutlet } from "./parentOutlet";

/** 說明書 3.3.3：試算超過 21 天就提醒家長門檻可能太高 */
const TOO_LONG_DAYS = 21;
const MAX_HP = 999;
const MAX_COST = 99;

function daysToDefeat(hp: number, cost: number, daily: number): number {
  if (hp <= 0 || cost <= 0 || daily <= 0) return 0;
  return Math.ceil((hp * cost) / daily);
}

function toInt(text: string): number {
  const n = Number.parseInt(text, 10);
  return Number.isFinite(n) ? n : 0;
}

function isPhoto(avatar: string): boolean {
  return avatar.startsWith("data:image");
}

/** 初版建立的怪獸沒有 designId：用名字或專屬插畫找回原本的造型 */
function inferDesignId(monster: Monster): string | undefined {
  if (monster.designId) return monster.designId;
  if (isPhoto(monster.avatar)) return undefined;
  return (
    MONSTER_DESIGNS.find((d) => d.name === monster.name)?.designId ??
    MONSTER_DESIGNS.find((d) => d.avatar === monster.avatar && d.avatar !== "monster-placeholder")?.designId
  );
}

function HpBar({ hp, max }: { hp: number; max: number }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (hp / max) * 100)) : 0;
  return (
    <div className="mm-hp" aria-label={`血量 ${hp} / ${max}`}>
      <div className="mm-hp-track">
        <div className={`mm-hp-fill${pct < 30 ? " low" : ""}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="mm-hp-num">
        {hp}
        <small>/{max}</small>
      </span>
    </div>
  );
}

// ---------- 新增／編輯表單 ----------
interface MonsterFormProps {
  monster: Monster | null; // null＝新增
  dailyDefault: number;
  willQueue: boolean; // 新增時場上已經有怪獸 → 排進關卡
  onCancel: () => void;
  onSave: (draft: MonsterDraft) => Promise<void>;
  /** 新增時預先填好的擊倒獎勵（許願池：把願望變成怪獸獎勵） */
  initialReward?: string;
}

/** 新增／編輯怪獸的表單（怪獸管理、許願池「新增一隻怪獸」共用） */
export function MonsterForm({ monster, dailyDefault, willQueue, onCancel, onSave, initialReward }: MonsterFormProps) {
  const first = MONSTER_DESIGNS[0];
  const [avatar, setAvatar] = useState(monster?.avatar ?? first.avatar);
  const [designId, setDesignId] = useState<string | undefined>(monster ? inferDesignId(monster) : first.designId);
  const [photo, setPhoto] = useState<string | null>(monster && isPhoto(monster.avatar) ? monster.avatar : null);
  const [name, setName] = useState(monster?.name ?? first.name);
  const [nameTouched, setNameTouched] = useState(monster !== null);
  const [hpText, setHpText] = useState(String(monster?.maxHp ?? 20));
  const [costText, setCostText] = useState(String(monster?.costPerAttack ?? 5));
  const [reward, setReward] = useState(monster?.reward ?? initialReward ?? "");
  const [dailyText, setDailyText] = useState(String(dailyDefault));
  const [photoBusy, setPhotoBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const photoSelected = isPhoto(avatar);
  const design = photoSelected ? undefined : MONSTER_DESIGNS.find((d) => d.designId === designId);
  const maxHp = toInt(hpText);
  const cost = toInt(costText);
  const daily = toInt(dailyText);
  // 編輯打到一半的怪獸：已經打掉的血量保留，試算只算剩下的
  const damageTaken = monster ? Math.max(0, monster.maxHp - monster.currentHp) : 0;
  const remainingHp = maxHp > 0 ? Math.max(1, maxHp - damageTaken) : 0;
  const days = daysToDefeat(remainingHp, cost, daily);
  const hpOk = maxHp >= 1 && maxHp <= MAX_HP;
  const costOk = cost >= 1 && cost <= MAX_COST;
  const valid = hpOk && costOk && name.trim().length > 0 && !photoBusy;

  function pickDesign(d: MonsterDesign) {
    setAvatar(d.avatar);
    setDesignId(d.designId);
    if (!nameTouched) setName(d.name);
  }

  function pickPhotoTile() {
    if (photo && !photoSelected) {
      setAvatar(photo);
      setDesignId(undefined);
      return;
    }
    fileRef.current?.click();
  }

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // 同一張圖再選一次也要觸發
    if (!file) return;
    setPhotoBusy(true);
    setFormError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setPhoto(dataUrl);
      setAvatar(dataUrl);
      setDesignId(undefined);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "照片處理失敗，換一張試試看");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function save() {
    if (!valid || saving) return;
    setSaving(true);
    setFormError(null);
    try {
      await onSave({ name, avatar, designId, maxHp, costPerAttack: cost, reward });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "儲存失敗，請再試一次");
      setSaving(false);
    }
  }

  return (
    <div className="stack monster-form">
      <h3>{monster ? "編輯怪獸" : "新增怪獸"}</h3>

      <div className="field">
        <span className="field-label" id="design-label">
          選一個造型
        </span>
        <div className="design-grid" role="radiogroup" aria-labelledby="design-label">
          {MONSTER_DESIGNS.map((d) => {
            const selected = !photoSelected && designId === d.designId;
            return (
              <button
                key={d.designId}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`design-tile${selected ? " selected" : ""}`}
                onClick={() => pickDesign(d)}
              >
                <span className="design-art" aria-hidden="true">
                  <MonsterArt avatar={d.avatar} />
                </span>
                <span className="design-name">{d.name}</span>
              </button>
            );
          })}
          <button
            type="button"
            role="radio"
            aria-checked={photoSelected}
            className={`design-tile photo${photoSelected ? " selected" : ""}`}
            onClick={pickPhotoTile}
            disabled={photoBusy}
          >
            <span className="design-art" aria-hidden="true">
              {photo ? <img className="monster-photo" src={photo} alt="" /> : <CameraIcon />}
            </span>
            <span className="design-name">{photoBusy ? "處理中…" : photoSelected ? "換一張" : photo ? "我的照片" : "上傳照片"}</span>
          </button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        {design && <span className="design-hint">代表：{design.symbolizes}</span>}
        {photoSelected && <span className="design-hint">用孩子畫的怪獸或照片也可以！</span>}
      </div>

      <label className="field">
        <span className="field-label">怪獸名字</span>
        <input
          value={name}
          maxLength={12}
          onChange={(e) => {
            setName(e.target.value);
            setNameTouched(true);
          }}
        />
      </label>

      <div className="field-pair">
        <label className="field">
          <span className="field-label">血量（越高越難打）</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_HP}
            value={hpText}
            aria-invalid={!hpOk}
            onChange={(e) => setHpText(e.target.value)}
          />
        </label>
        <label className="field">
          <span className="field-label">每次攻擊花幾點</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_COST}
            value={costText}
            aria-invalid={!costOk}
            onChange={(e) => setCostText(e.target.value)}
          />
        </label>
      </div>
      {!hpOk && <span className="form-error">血量請填 1～{MAX_HP}</span>}
      {!costOk && <span className="form-error">攻擊點數請填 1～{MAX_COST}</span>}
      {damageTaken > 0 && hpOk && (
        <span className="design-hint">
          孩子已經打掉 {damageTaken} 滴血，改完後剩 {remainingHp} 滴。
        </span>
      )}

      <label className="field">
        <span className="field-label">擊倒獎勵（孩子會拿到一張兌換券）</span>
        <input
          placeholder="例如：去動物園玩一天"
          maxLength={30}
          value={reward}
          onChange={(e) => setReward(e.target.value)}
        />
      </label>

      <div className="estimate-box">
        <p className="estimate-line">
          若孩子每天約得
          <input
            className="inline-num"
            type="number"
            inputMode="numeric"
            min={1}
            value={dailyText}
            aria-label="孩子每天大約得到的點數"
            onChange={(e) => setDailyText(e.target.value)}
          />
          點，{damageTaken > 0 ? "打倒剩下的血量" : "打倒這隻怪獸"}約需{" "}
          <b className="estimate-days">{days > 0 ? days : "—"}</b> 天。
        </p>
        <p className="estimate-sub">
          {hpOk && costOk
            ? `總共要花 ${remainingHp} × ${cost} ＝ ${remainingHp * cost} 點（每次攻擊打掉 1 滴血）。`
            : "填好血量和攻擊點數就能試算。"}
          每天點數預設是孩子最近 14 天的平均，可以自己改。
        </p>
      </div>
      {days > TOO_LONG_DAYS && (
        <div className="warning-banner with-icon" role="status">
          <AlertIcon />
          <span>門檻可能太高，孩子容易放棄。建議降低血量或攻擊點數，讓孩子 3 週內打得倒。</span>
        </div>
      )}

      {!monster && (
        <p className="form-msg">
          {willQueue
            ? "場上已經有怪獸了，這隻會排進關卡，等現在這隻被打倒後再派出。"
            : "場上現在沒有怪獸，這隻新增後會直接上場。"}
        </p>
      )}
      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}

      <div className="btn-row">
        <button className="secondary-btn" onClick={onCancel}>
          取消
        </button>
        <button className="primary-btn" onClick={save} disabled={!valid || saving}>
          {saving ? "儲存中…" : monster ? "儲存" : willQueue ? "排進關卡" : "新增並上場"}
        </button>
      </div>
    </div>
  );
}

// ---------- 主畫面 ----------
type PendingAction = { kind: "delete"; monster: Monster } | { kind: "swap"; monster: Monster; current: Monster };

export function MonsterManager() {
  const { selectedChild } = useAppData();
  const { refreshBadges } = useParentOutlet();
  const childId = selectedChild?.id ?? null;
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [daily, setDaily] = useState(10);
  const [form, setForm] = useState<{ monster: Monster | null } | null>(null);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const refresh = useCallback(async () => {
    if (!childId) return;
    const [list, avg] = await Promise.all([listMonsters(childId), estimateDailyPoints(childId)]);
    setMonsters(list);
    setDaily(avg);
  }, [childId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function showToast(message: string) {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }

  async function run(action: () => Promise<string | null>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const message = await action();
      await refresh();
      refreshBadges();
      if (message) showToast(message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "操作失敗，請再試一次");
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  const active = monsters.find((m) => m.status === "挑戰中") ?? null;
  const queue = monsters.filter((m) => m.status === "排隊中").sort(compareQueue);
  const defeated = monsters
    .filter((m) => m.status === "已擊倒")
    .sort((a, b) => (b.defeatedAt ?? "").localeCompare(a.defeatedAt ?? ""));

  async function saveForm(draft: MonsterDraft) {
    if (!childId) return;
    const editing = form?.monster ?? null;
    let message: string;
    if (editing) {
      const saved = await editMonster(editing.id, draft);
      message = `已更新【${saved.name}】`;
    } else {
      const created = await addMonster(childId, draft);
      message =
        created.status === "挑戰中"
          ? `【${created.name}】上場了！孩子現在就能開打`
          : `【${created.name}】排進關卡第 ${queue.length + 1} 關`;
    }
    setForm(null);
    await refresh();
    refreshBadges();
    showToast(message);
  }

  function requestStart(monster: Monster) {
    if (!childId) return;
    if (active) {
      setPending({ kind: "swap", monster, current: active });
      return;
    }
    void run(async () => {
      const { started } = await startMonster(childId, monster.id);
      return `【${started.name}】上場了！孩子現在就能開打`;
    });
  }

  function confirmPending() {
    if (!pending || !childId) return;
    const action = pending;
    setPending(null);
    if (action.kind === "delete") {
      void run(async () => {
        await deleteMonster(action.monster.id);
        return `已刪除【${action.monster.name}】`;
      });
    } else {
      void run(async () => {
        const { started } = await startMonster(childId, action.monster.id);
        return `【${started.name}】上場了！【${action.current.name}】回到關卡第 1 關`;
      });
    }
  }

  function move(monster: Monster, direction: -1 | 1) {
    if (!childId) return;
    void run(async () => {
      await moveQueuedMonster(childId, monster.id, direction);
      return null;
    });
  }

  if (!selectedChild) {
    return <p className="empty-hint">請先在「孩子管理」新增孩子。</p>;
  }

  return (
    <div className="stack">
      <ChildChips />
      <div className="section-head">
        <h2 className="section-head-title">{selectedChild.name} 的怪獸關卡</h2>
        <button className="primary-btn sm" onClick={() => setForm({ monster: null })}>
          + 新增怪獸
        </button>
      </div>

      {!active && queue.length > 0 && (
        <div className="notice-card is-static">
          <span className="notice-icon" aria-hidden="true">
            <AlertIcon />
          </span>
          <div className="notice-text">
            <b>場上沒有怪獸</b>
            <small>孩子現在沒有怪獸可以打，派出關卡裡的下一隻吧！</small>
          </div>
          <button className="primary-btn sm" disabled={busy} onClick={() => requestStart(queue[0])}>
            派出下一隻
          </button>
        </div>
      )}

      {error && (
        <p className="form-error on-dark" role="alert">
          {error}
        </p>
      )}

      <h3 className="section-tag">挑戰中</h3>
      {active ? (
        <div className="card mm-card is-active">
          <div className="mm-head">
            <div className="mm-art" aria-hidden="true">
              <MonsterArt avatar={active.avatar} mood={active.currentHp / active.maxHp < 0.3 ? "sad" : "idle"} />
            </div>
            <div className="mm-info">
              <span className="mm-step live">對戰中</span>
              <div className="mm-name">{active.name}</div>
              <HpBar hp={active.currentHp} max={active.maxHp} />
            </div>
          </div>
          <div className="meta-chips">
            <span className="meta-chip">每次攻擊 {active.costPerAttack} 點</span>
            <span className="meta-chip">還要 {active.currentHp * active.costPerAttack} 點</span>
            <span className="meta-chip">約 {daysToDefeat(active.currentHp, active.costPerAttack, daily)} 天打倒</span>
          </div>
          <div className="mm-reward">
            <span className="mm-reward-icon" aria-hidden="true">
              <ChestIcon />
            </span>
            <span>{active.reward}</span>
          </div>
          <div className="btn-row">
            <button className="secondary-btn sm" disabled={busy} onClick={() => setForm({ monster: active })}>
              編輯
            </button>
            <button className="danger-btn sm" disabled={busy} onClick={() => setPending({ kind: "delete", monster: active })}>
              刪除
            </button>
          </div>
        </div>
      ) : (
        <p className="empty-hint">
          {queue.length > 0 ? "按上面的「派出下一隻」，或在關卡裡挑一隻派出。" : "場上沒有怪獸。按「+ 新增怪獸」，新怪獸會直接上場。"}
        </p>
      )}

      <h3 className="section-tag">關卡排隊（{queue.length}）</h3>
      {queue.length === 0 ? (
        <p className="empty-hint">可以先排好下一隻，孩子打倒現在這隻後，就能馬上派出。</p>
      ) : (
        queue.map((m, i) => {
          const damaged = m.currentHp < m.maxHp;
          return (
            <div key={m.id} className="card mm-card">
              <div className="mm-head">
                <div className="mm-art sm" aria-hidden="true">
                  <MonsterArt avatar={m.avatar} />
                </div>
                <div className="mm-info">
                  <span className="mm-step">第 {i + 1} 關</span>
                  <div className="mm-name">{m.name}</div>
                  <div className="mm-sub">
                    <span>血量 {damaged ? `${m.currentHp}/${m.maxHp}` : m.maxHp}</span>・
                    <span>{m.costPerAttack} 點/次</span>・
                    <span>約 {daysToDefeat(m.currentHp, m.costPerAttack, daily)} 天</span>
                  </div>
                </div>
                <div className="mm-move">
                  <button
                    className="move-btn up"
                    aria-label={`把【${m.name}】往前移`}
                    disabled={i === 0 || busy}
                    onClick={() => move(m, -1)}
                  >
                    <BackIcon />
                  </button>
                  <button
                    className="move-btn down"
                    aria-label={`把【${m.name}】往後移`}
                    disabled={i === queue.length - 1 || busy}
                    onClick={() => move(m, 1)}
                  >
                    <BackIcon />
                  </button>
                </div>
              </div>
              <div className="mm-reward">
                <span className="mm-reward-icon" aria-hidden="true">
                  <ChestIcon />
                </span>
                <span>{m.reward}</span>
              </div>
              <div className="btn-row">
                <button className="secondary-btn sm" disabled={busy} onClick={() => setForm({ monster: m })}>
                  編輯
                </button>
                <button className="danger-btn sm" disabled={busy} onClick={() => setPending({ kind: "delete", monster: m })}>
                  刪除
                </button>
                <button className="primary-btn sm" disabled={busy} onClick={() => requestStart(m)}>
                  {active ? "換牠上場" : "派出挑戰"}
                </button>
              </div>
            </div>
          );
        })
      )}

      <h3 className="section-tag">已擊倒（{defeated.length}）</h3>
      {defeated.length === 0 ? (
        <p className="empty-hint">還沒有擊倒的怪獸。孩子打倒的怪獸會收進這裡，也會出現在孩子的怪獸圖鑑。</p>
      ) : (
        <div className="card defeated-list">
          {defeated.map((m) => (
            <div key={m.id} className="defeated-row">
              <div className="defeated-art" aria-hidden="true">
                <MonsterArt avatar={m.avatar} mood="ko" />
              </div>
              <div className="defeated-info">
                <div className="defeated-name">{m.name}</div>
                <div className="defeated-meta">
                  {formatDate(m.defeatedAt)} 擊倒・獎勵：{m.reward}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {toast && (
        <div className="parent-toast" role="status">
          <MonsterIcon />
          {toast}
        </div>
      )}

      <Modal open={form !== null} onClose={() => setForm(null)}>
        {form && (
          <MonsterForm
            key={form.monster?.id ?? "new"}
            monster={form.monster}
            dailyDefault={daily}
            willQueue={active !== null}
            onCancel={() => setForm(null)}
            onSave={saveForm}
          />
        )}
      </Modal>

      <Modal open={pending !== null} onClose={() => setPending(null)}>
        {pending?.kind === "delete" && (
          <div className="stack">
            <h3>刪除【{pending.monster.name}】？</h3>
            <p style={{ margin: 0 }}>
              {pending.monster.status === "挑戰中"
                ? "孩子已經打掉的血量也會一起消失，刪除後無法復原。"
                : "會從關卡裡移除，刪除後無法復原。"}
            </p>
            <div className="btn-row">
              <button className="secondary-btn" onClick={() => setPending(null)}>
                取消
              </button>
              <button className="danger-btn" onClick={confirmPending}>
                確認刪除
              </button>
            </div>
          </div>
        )}
        {pending?.kind === "swap" && (
          <div className="stack">
            <h3>讓【{pending.monster.name}】上場？</h3>
            <p style={{ margin: 0 }}>
              現在的【{pending.current.name}】會回到關卡第 1 關，已經打掉的血量會保留，下次上場接著打。
            </p>
            <div className="btn-row">
              <button className="secondary-btn" onClick={() => setPending(null)}>
                取消
              </button>
              <button className="primary-btn" onClick={confirmPending}>
                換牠上場
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
