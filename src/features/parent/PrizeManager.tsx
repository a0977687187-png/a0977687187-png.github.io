// 家長「獎品」（兌獎 → 獎品；說明書 3.6，家裡版 2026-07 做的，合併後改成新畫面）：
// 每個孩子各自的獎品清單：價格、庫存、隨時可換、上下架。
import { useCallback, useEffect, useRef, useState } from "react";
import { useAppData } from "../../state/AppDataContext";
import { createPrize, deletePrize, listPrizes, updatePrize } from "../../db/repository";
import type { Prize } from "../../types";
import { Modal } from "../../components/Modal";
import { CoinIcon, GiftIcon } from "../../components/GameIcons";
import { ChildChips } from "./ChildChips";

const WEEKDAYS = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
const emptyForm = { name: "", cost: "20", stock: "", immediateRedeem: false };

export function PrizeManager() {
  const { selectedChild, settings } = useAppData();
  const childId = selectedChild?.id ?? null;
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [editing, setEditing] = useState<Prize | "new" | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const refresh = useCallback(async () => {
    if (!childId) return;
    setPrizes((await listPrizes(childId)).sort((a, b) => a.cost - b.cost));
  }, [childId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  if (!selectedChild || !childId) {
    return <p className="empty-hint">請先在「孩子管理」新增孩子。</p>;
  }

  function showToast(text: string) {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }

  function openNew() {
    setEditing("new");
    setForm(emptyForm);
  }

  function openEdit(p: Prize) {
    setEditing(p);
    setForm({ name: p.name, cost: String(p.cost), stock: p.stock === undefined ? "" : String(p.stock), immediateRedeem: !!p.immediateRedeem });
  }

  async function submit() {
    if (!childId || !form.name.trim() || editing === null) return;
    const data = {
      name: form.name.trim(),
      cost: Math.max(1, Math.round(Number(form.cost)) || 1), // 不會存成 0 點或 NaN
      stock: form.stock.trim() === "" ? undefined : Math.max(0, Math.round(Number(form.stock)) || 0),
      immediateRedeem: form.immediateRedeem,
    };
    if (editing === "new") {
      await createPrize({ ...data, childId, active: true });
      showToast(`已新增「${data.name}」，孩子的獎品頁看得到了`);
    } else {
      await updatePrize(editing.id, data); // 上下架狀態不變
      showToast(`已更新「${data.name}」`);
    }
    setEditing(null);
    await refresh();
  }

  async function toggleActive(p: Prize) {
    await updatePrize(p.id, { active: !p.active });
    await refresh();
    showToast(p.active ? `「${p.name}」已下架` : `「${p.name}」重新上架了`);
  }

  async function remove(p: Prize) {
    if (!confirm(`確定要刪除獎品「${p.name}」嗎？`)) return;
    await deletePrize(p.id);
    await refresh();
    showToast(`已刪除「${p.name}」`);
  }

  const redemptionWeekday = selectedChild.redemptionWeekday ?? settings?.redemptionWeekday ?? null;

  return (
    <div className="stack">
      <ChildChips />
      <div className="section-head">
        <h2 className="section-head-title">{selectedChild.name} 的獎品</h2>
        <button className="primary-btn sm" onClick={openNew}>
          新增獎品
        </button>
      </div>
      <p className="p-note">
        建議分三個價位：小獎 10～30 點、中獎 50～100 點、大獎 150 點以上。
        {redemptionWeekday !== null
          ? `固定兌獎日是${WEEKDAYS[redemptionWeekday]}，其他天只能換勾了「隨時可換」的獎品。`
          : "還沒設定固定兌獎日（在「設定」調整），目前所有獎品隨時都能換。"}
      </p>

      {prizes.length === 0 ? (
        <p className="empty-hint">還沒有獎品，按「新增獎品」放第一個吧！</p>
      ) : (
        prizes.map((p) => (
          <div key={p.id} className={`card prize-row${p.active ? "" : " is-off"}`}>
            <span className="p-card-icon" aria-hidden="true">
              <GiftIcon />
            </span>
            <div className="prize-row-text">
              <div className="prize-row-name">
                {p.name}
                {p.wishId && <span className="mm-step wish">孩子的願望</span>}
                {p.immediateRedeem && <span className="mm-step custom">隨時可換</span>}
                {!p.active && <span className="mm-step off">已下架</span>}
              </div>
              <div className="prize-row-meta">
                <CoinIcon />
                {p.cost} 點{p.stock !== undefined && `・剩 ${p.stock} 個`}
              </div>
            </div>
            <div className="prize-row-actions">
              <button className="secondary-btn sm" onClick={() => openEdit(p)}>
                編輯
              </button>
              <button className="secondary-btn sm" onClick={() => toggleActive(p)}>
                {p.active ? "下架" : "上架"}
              </button>
              <button className="danger-btn sm" onClick={() => remove(p)}>
                刪除
              </button>
            </div>
          </div>
        ))
      )}

      {toast && (
        <div className="parent-toast" role="status">
          <GiftIcon />
          {toast}
        </div>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)}>
        <div className="stack">
          <h3>{editing === "new" ? "新增獎品" : "編輯獎品"}</h3>
          <label className="field">
            <span className="field-label">獎品名稱</span>
            <input value={form.name} maxLength={20} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="field">
            <span className="field-label">需要幾點</span>
            <input inputMode="numeric" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value.replace(/\D/g, "") })} />
          </label>
          <label className="field">
            <span className="field-label">庫存（留空＝不限數量）</span>
            <input inputMode="numeric" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value.replace(/\D/g, "") })} />
          </label>
          <label className="check-row">
            <input
              type="checkbox"
              checked={form.immediateRedeem}
              onChange={(e) => setForm({ ...form, immediateRedeem: e.target.checked })}
            />
            隨時可換，不用等兌獎日（適合點心、小貼紙這類小獎）
          </label>
          <div className="btn-row">
            <button className="secondary-btn" onClick={() => setEditing(null)}>
              取消
            </button>
            <button className="primary-btn" onClick={submit} disabled={!form.name.trim()}>
              儲存
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
