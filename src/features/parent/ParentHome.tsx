import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import {
  listTasks,
  listDeductionRules,
  givePointsForTask,
  applyDeduction,
  createDeductionRule,
  listMonsters,
  listRewardCoupons,
} from "../../db/repository";
import type { Task, DeductionRule } from "../../types";
import { randomEncouragement, randomNoPointPraise } from "../../content/encouragements";
import { Modal } from "../../components/Modal";
import { ChildAvatar } from "../../components/ChildAvatar";
import { AlertIcon, BackIcon, CoinIcon, HeartIcon, MonsterIcon, ScrollIcon, TicketIcon } from "../../components/GameIcons";
import { ChildChips } from "./ChildChips";
import { useParentOutlet } from "./parentOutlet";
import { useMoodAlerts } from "../mood/useMoodAlerts";
import { MoodAlertCard } from "../mood/MoodAlertCard";
import { WishNotices } from "../wish/WishNotices";

/** 怪獸狀態：場上有怪獸／場上沒有但關卡有排隊／一隻都沒有 */
type MonsterStatus = "active" | "queued" | "empty";

export function ParentHome() {
  const { children, selectedChildId, refreshChildren, pushCelebration } = useAppData();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [rules, setRules] = useState<DeductionRule[]>([]);
  const [confirmTask, setConfirmTask] = useState<Task | null>(null);
  const [multiplier, setMultiplier] = useState(1);
  const [bonusReason, setBonusReason] = useState("");
  const [confirmRule, setConfirmRule] = useState<DeductionRule | null>(null);
  const [newRuleTitle, setNewRuleTitle] = useState("");
  const [newRulePoints, setNewRulePoints] = useState(2);
  const [toast, setToast] = useState<string | null>(null);
  const [pendingCoupons, setPendingCoupons] = useState(0);
  const [monsterStatus, setMonsterStatus] = useState<MonsterStatus>("active");
  const { refreshBadges } = useParentOutlet();
  // 連續低落提醒：一進家長模式最上面就看得到（所有孩子都看，不只目前選的這個）
  const moodAlerts = useMoodAlerts(refreshBadges);

  useEffect(() => {
    (async () => {
      if (!selectedChildId) return;
      const [taskList, ruleList, monsters, coupons] = await Promise.all([
        listTasks(selectedChildId),
        listDeductionRules(selectedChildId),
        listMonsters(selectedChildId),
        listRewardCoupons(selectedChildId),
      ]);
      setTasks(taskList);
      setRules(ruleList);
      // 約定卡（許願池）有自己的提醒（過了日子才出現），這裡只算打倒怪獸的獎勵券
      setPendingCoupons(coupons.filter((c) => !c.redeemed && c.kind !== "promise").length);
      setMonsterStatus(
        monsters.some((m) => m.status === "挑戰中")
          ? "active"
          : monsters.some((m) => m.status === "排隊中")
            ? "queued"
            : "empty"
      );
    })();
  }, [selectedChildId]);

  async function confirmGivePoints() {
    if (!confirmTask || !selectedChildId) return;
    const isBonus = multiplier !== 1;
    const result = await givePointsForTask(
      selectedChildId,
      confirmTask,
      multiplier,
      isBonus ? `${confirmTask.title}（${bonusReason || "額外表現加點"}）` : undefined
    );
    await refreshChildren();
    if (result.limitReached) {
      // 今天已經達到這個任務的每日上限：不給點、不播慶祝，只提醒家長
      setToast(`「${confirmTask.title}」今天已經給滿 ${confirmTask.dailyLimit} 次了，明天再加油！`);
    } else {
      pushCelebration({
        childId: selectedChildId,
        title: confirmTask.title,
        points: result.awarded ? result.entry.delta : 0,
        encouragement: result.awarded ? randomEncouragement() : randomNoPointPraise(),
      });
      setToast(result.awarded ? `已給予 ${result.entry.delta} 點！` : "本次為間歇模式，這次沒有給點（但已鼓勵孩子）");
    }
    setConfirmTask(null);
    setMultiplier(1);
    setBonusReason("");
    setTimeout(() => setToast(null), 2500);
  }

  async function confirmApplyDeduction() {
    if (!confirmRule || !selectedChildId) return;
    await applyDeduction(selectedChildId, confirmRule);
    await refreshChildren();
    setToast(`已扣除 ${confirmRule.points} 點`);
    setConfirmRule(null);
    setTimeout(() => setToast(null), 2500);
  }

  async function addRule() {
    if (!selectedChildId || !newRuleTitle.trim()) return;
    await createDeductionRule({
      childId: selectedChildId,
      title: newRuleTitle.trim(),
      points: newRulePoints,
      active: true,
    });
    setRules(await listDeductionRules(selectedChildId));
    setNewRuleTitle("");
    setNewRulePoints(2);
  }

  const selectedChild = children.find((c) => c.id === selectedChildId);
  const activeTasks = tasks.filter((t) => t.active);
  const activeRules = rules.filter((r) => r.active);

  return (
    <div className="stack">
      {moodAlerts.unacknowledged.map((alert) => {
        const child = children.find((c) => c.id === alert.childId);
        return child ? (
          <MoodAlertCard
            key={alert.childId}
            alert={alert}
            child={child}
            onAcknowledge={() => moodAlerts.acknowledge(alert)}
          />
        ) : null;
      })}

      <WishNotices onChanged={refreshBadges} />

      <ChildChips />

      {selectedChild && (
        <div className="player-card">
          <ChildAvatar avatar={selectedChild.avatar} size={52} />
          <div className="player-info">
            <div className="player-label">目前孩子</div>
            <div className="player-name">{selectedChild.name}</div>
          </div>
          <div className="player-points" aria-label={`目前 ${selectedChild.pointsCache} 點`}>
            <span className="coin">
              <CoinIcon />
            </span>
            <span className="num">{selectedChild.pointsCache}</span>
            <small>點</small>
          </div>
        </div>
      )}

      {pendingCoupons > 0 && (
        <button className="notice-card" onClick={() => navigate("/parent/rewards/coupons")}>
          <span className="notice-icon" aria-hidden="true">
            <TicketIcon />
          </span>
          <span className="notice-text">
            <b>{pendingCoupons} 張獎勵券等著兌現</b>
            <small>孩子打倒怪獸拿到的獎勵，給完記得標記</small>
          </span>
          <span className="notice-go" aria-hidden="true">
            <BackIcon />
          </span>
        </button>
      )}

      {selectedChild && monsterStatus !== "active" && (
        <button className="notice-card" onClick={() => navigate("/parent/adventure/monsters")}>
          <span className="notice-icon" aria-hidden="true">
            <MonsterIcon />
          </span>
          <span className="notice-text">
            <b>{monsterStatus === "queued" ? "派出下一隻怪獸吧！" : "場上沒有怪獸"}</b>
            <small>
              {monsterStatus === "queued"
                ? "上一隻被打倒了，關卡裡還有怪獸在排隊"
                : "新增一隻怪獸，孩子的點數才有地方用"}
            </small>
          </span>
          <span className="notice-go" aria-hidden="true">
            <BackIcon />
          </span>
        </button>
      )}

      <div className="card stack">
        <div className="p-card-title">
          <span className="p-card-icon">
            <ScrollIcon />
          </span>
          給點（選任務）
        </div>
        {activeTasks.length === 0 && <p className="text-muted">尚無任務，請先到「任務管理」新增。</p>}
        {activeTasks.map((t) => (
          <button key={t.id} className="task-card" onClick={() => setConfirmTask(t)}>
            <span className="task-card-title">{t.title}</span>
            <span className="badge">
              <CoinIcon />+{t.points}
            </span>
          </button>
        ))}
      </div>

      <div className="card stack">
        <div className="p-card-title">
          <span className="p-card-icon">
            <AlertIcon />
          </span>
          扣點（選規則）
        </div>
        {activeRules.length === 0 && <p className="text-muted">尚無扣點規則，可以在下方新增。</p>}
        {activeRules.map((r) => (
          <button key={r.id} className="task-card" onClick={() => setConfirmRule(r)}>
            <span className="task-card-title">{r.title}</span>
            <span className="badge minus">-{r.points}</span>
          </button>
        ))}
        <div className="add-row">
          <input
            placeholder="新規則名稱，如：頂嘴"
            aria-label="新扣點規則名稱"
            value={newRuleTitle}
            onChange={(e) => setNewRuleTitle(e.target.value)}
          />
          <input
            className="num-input"
            type="number"
            min={1}
            max={20}
            aria-label="扣除點數"
            value={newRulePoints}
            onChange={(e) => setNewRulePoints(Number(e.target.value))}
          />
          <button className="secondary-btn sm" onClick={addRule} disabled={!newRuleTitle.trim()}>
            新增
          </button>
        </div>
      </div>

      {toast && (
        <div className="parent-toast" role="status">
          <CoinIcon />
          {toast}
        </div>
      )}

      <Modal open={!!confirmTask} onClose={() => setConfirmTask(null)}>
        {confirmTask && (
          <div className="stack">
            <h3>確認給點</h3>
            <p style={{ margin: 0 }}>
              因為 <strong>{confirmTask.title}</strong>，給予{" "}
              <span className="coin-badge">
                <CoinIcon />
                {Math.round(confirmTask.points * multiplier)}
              </span>{" "}
              點
            </p>
            <label className="field">
              <span className="field-label">額外表現加點（今天特別認真？）</span>
              <select value={multiplier} onChange={(e) => setMultiplier(Number(e.target.value))}>
                <option value={1}>一般（1 倍）</option>
                <option value={1.5}>加倍努力（1.5 倍）</option>
                <option value={2}>非常認真（2 倍）</option>
                <option value={3}>超乎預期（3 倍）</option>
              </select>
            </label>
            {multiplier !== 1 && (
              <input
                placeholder="加點原因，例如：今天特別認真"
                aria-label="加點原因"
                value={bonusReason}
                onChange={(e) => setBonusReason(e.target.value)}
              />
            )}
            <p className="text-muted row" style={{ margin: 0 }}>
              <span style={{ width: 20, height: 20, flex: "none" }}>
                <HeartIcon />
              </span>
              記得給孩子一個擁抱或口頭讚美
            </p>
            <div className="btn-row">
              <button className="secondary-btn" onClick={() => setConfirmTask(null)}>
                取消
              </button>
              <button className="primary-btn" onClick={confirmGivePoints}>
                確認送出
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!confirmRule} onClose={() => setConfirmRule(null)}>
        {confirmRule && (
          <div className="stack">
            <h3>確認扣點</h3>
            <p style={{ margin: 0 }}>
              因為 <strong>{confirmRule.title}</strong>，扣除 <span className="coin-badge minus">-{confirmRule.points}</span> 點
            </p>
            <div className="btn-row">
              <button className="secondary-btn" onClick={() => setConfirmRule(null)}>
                取消
              </button>
              <button className="danger-btn" onClick={confirmApplyDeduction}>
                確認扣點
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
