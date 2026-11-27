// 家長「英雄商店管理」（說明書 3.4）：調整英雄價格與招式解鎖點數、上下架英雄、
// 新增自訂英雄（上傳圖片＋命名＋招式名）。下架只是商店不再販售，已經買到的孩子照常使用。
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import { useAppData } from "../../state/AppDataContext";
import {
  deleteCustomHero,
  estimateDailyPoints,
  getHeroCatalog,
  MAX_SHOP_PRICE,
  saveCustomHero,
  saveHeroPricing,
  setHeroActive,
  skillsOfHero,
  type CustomHeroDraft,
  type HeroCatalog,
} from "../../db/repository";
import type { Hero, Skill } from "../../types";
import {
  CUSTOM_PACK_ID,
  CUSTOM_HERO_NAME_MAX,
  CUSTOM_SKILL_DEFAULT_NAME,
  CUSTOM_SKILL_NAME_MAX,
  STARTER_HERO_ID,
} from "../../content/heroesSeed";
import { ANIMATION_LABELS } from "../../content/skillPreviews";
import { HeroArt } from "../../components/HeroArt";
import { Modal } from "../../components/Modal";
import { SkillParticle } from "../../components/SkillParticle";
import { AlertIcon, CameraIcon, ShieldIcon } from "../../components/GameIcons";
import { resizeImageToDataUrl } from "../../utils/image";
import { ChildChips } from "./ChildChips";
import { useParentOutlet } from "./parentOutlet";

/** 和怪獸試算同一個門檻：要存超過 3 週，孩子容易放棄 */
const TOO_LONG_DAYS = 21;

const EFFECT_COLORS: Array<{ value: string; label: string }> = [
  { value: "#f7c948", label: "陽光黃" },
  { value: "#ff8a2a", label: "橘子橘" },
  { value: "#ef4a4f", label: "草莓紅" },
  { value: "#ff6fb5", label: "櫻花粉" },
  { value: "#8b6cf2", label: "葡萄紫" },
  { value: "#4f9bf0", label: "天空藍" },
  { value: "#2fc4e8", label: "海水青" },
  { value: "#33c08f", label: "薄荷綠" },
];

const ANIMATION_TYPES = Object.keys(ANIMATION_LABELS) as Array<Skill["animationType"]>;

const PARTICLES: Array<{ value: Skill["particleShape"]; label: string }> = [
  { value: "star", label: "星星" },
  { value: "heart", label: "愛心" },
  { value: "bubble", label: "泡泡" },
  { value: "bolt", label: "閃電" },
  { value: "flame", label: "火焰" },
  { value: "leaf", label: "葉子" },
  { value: "note", label: "音符" },
  { value: "boom", label: "爆炸" },
];

function toInt(text: string): number {
  const n = Number.parseInt(text, 10);
  return Number.isFinite(n) ? n : 0;
}

function daysToSave(points: number, daily: number): number {
  if (points <= 0 || daily <= 0) return 0;
  return Math.ceil(points / daily);
}

const inPriceRange = (n: number) => n >= 0 && n <= MAX_SHOP_PRICE;

/** 「若孩子每天約得 X 點，要存 Y 天」試算框 */
function SavingEstimate({
  dailyText,
  onDailyText,
  points,
  what,
  extra,
}: {
  dailyText: string;
  onDailyText: (text: string) => void;
  points: number;
  what: string;
  extra?: string;
}) {
  const days = daysToSave(points, toInt(dailyText));
  return (
    <>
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
            onChange={(e) => onDailyText(e.target.value)}
          />
          點，{what}約要存 <b className="estimate-days">{points <= 0 ? 0 : days > 0 ? days : "—"}</b> 天。
        </p>
        <p className="estimate-sub">
          {extra}
          買英雄、解鎖招式和打怪獸用的是同一個點數池。每天點數預設是孩子最近 14 天的平均，可以自己改。
        </p>
      </div>
      {days > TOO_LONG_DAYS && (
        <div className="warning-banner with-icon" role="status">
          <AlertIcon />
          <span>門檻可能太高，孩子容易放棄。建議把價格調低，讓孩子 3 週內存得到。</span>
        </div>
      )}
    </>
  );
}

// ---------- 調整價格 ----------
interface PricingFormProps {
  hero: Hero;
  skills: Skill[]; // 這位英雄的招式
  dailyDefault: number;
  onCancel: () => void;
  onSave: (price: number, skillCosts: Record<string, number>) => Promise<void>;
}

function PricingForm({ hero, skills, dailyDefault, onCancel, onSave }: PricingFormProps) {
  const isStarter = hero.id === STARTER_HERO_ID;
  const signature = skills.find((s) => s.id === hero.defaultSkillId);
  const extras = skills.filter((s) => s.id !== hero.defaultSkillId);
  const [priceText, setPriceText] = useState(String(hero.price));
  const [costTexts, setCostTexts] = useState<Record<string, string>>(() =>
    Object.fromEntries(extras.map((s) => [s.id, String(s.unlockCost)])),
  );
  const [dailyText, setDailyText] = useState(String(dailyDefault));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const price = isStarter ? 0 : toInt(priceText);
  const costs: Record<string, number> = Object.fromEntries(extras.map((s) => [s.id, toInt(costTexts[s.id] ?? "")]));
  const priceOk = inPriceRange(price);
  const costsOk = extras.every((s) => inPriceRange(costs[s.id]));
  const total = price + extras.reduce((sum, s) => sum + Math.max(0, costs[s.id]), 0);
  const valid = priceOk && costsOk;

  async function save() {
    if (!valid || saving) return;
    setSaving(true);
    setFormError(null);
    try {
      await onSave(price, costs);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "儲存失敗，請再試一次");
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <h3>調整【{hero.name}】的價格</h3>

      <div className="hm-preview">
        <div className="hm-art" aria-hidden="true">
          <HeroArt avatar={hero.avatar} />
        </div>
        <p className="form-msg">
          {isStarter
            ? "初始英雄是每個孩子一開始就有的，固定免費；可以調整它的招式解鎖點數。"
            : "填 0 就是免費送給孩子。改價格不影響已經買到的孩子。"}
        </p>
      </div>

      {!isStarter && (
        <label className="field">
          <span className="field-label">英雄價格（點）</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={MAX_SHOP_PRICE}
            value={priceText}
            aria-invalid={!priceOk}
            onChange={(e) => setPriceText(e.target.value)}
          />
        </label>
      )}

      {signature && (
        <p className="design-hint">
          招牌招式【{signature.name}】隨英雄附贈，不用另外解鎖。
        </p>
      )}

      {extras.map((s) => (
        <label key={s.id} className="field">
          <span className="field-label hm-skill-label" style={{ "--skill": s.effectColor } as CSSProperties}>
            <span className="skill-swatch" aria-hidden="true" />
            解鎖【{s.name}】（點，0＝附贈）
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={MAX_SHOP_PRICE}
            value={costTexts[s.id] ?? ""}
            aria-invalid={!inPriceRange(costs[s.id])}
            onChange={(e) => setCostTexts((prev) => ({ ...prev, [s.id]: e.target.value }))}
          />
        </label>
      ))}
      {(!priceOk || !costsOk) && <span className="form-error">點數請填 0～{MAX_SHOP_PRICE}</span>}
      {extras.length > 0 && <span className="design-hint">孩子已經學會的招式，調高解鎖點數也不會被收回。</span>}

      <SavingEstimate
        dailyText={dailyText}
        onDailyText={setDailyText}
        points={isStarter ? total : price}
        what={isStarter ? "學會全部招式" : "買到這位英雄"}
        extra={!isStarter && extras.length > 0 ? `連同全部招式共 ${total} 點。` : undefined}
      />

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
          {saving ? "儲存中…" : "儲存"}
        </button>
      </div>
    </div>
  );
}

// ---------- 自訂英雄 ----------
interface CustomHeroFormProps {
  hero: Hero | null; // null＝新增
  skill: Skill | undefined; // 編輯時：這位英雄的招式
  dailyDefault: number;
  onCancel: () => void;
  onSave: (draft: CustomHeroDraft) => Promise<void>;
}

function CustomHeroForm({ hero, skill, dailyDefault, onCancel, onSave }: CustomHeroFormProps) {
  const [avatar, setAvatar] = useState(hero?.avatar ?? "");
  const [name, setName] = useState(hero?.name ?? "");
  const [priceText, setPriceText] = useState(String(hero?.price ?? 30));
  const [skillName, setSkillName] = useState(skill?.name ?? "");
  const [animationType, setAnimationType] = useState<Skill["animationType"]>(skill?.animationType ?? "slash");
  const [effectColor, setEffectColor] = useState(skill?.effectColor ?? EFFECT_COLORS[0].value);
  const [particleShape, setParticleShape] = useState<Skill["particleShape"]>(skill?.particleShape ?? "star");
  const [dailyText, setDailyText] = useState(String(dailyDefault));
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const price = toInt(priceText);
  const priceOk = inPriceRange(price);
  const hasPhoto = avatar.startsWith("data:image/");
  // 招式名選填：沒填就用「神秘必殺技！」，不擋存檔（2026-11-25 定案）
  const valid = hasPhoto && name.trim().length > 0 && priceOk && !photoBusy;

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // 同一張圖再選一次也要觸發
    if (!file) return;
    setPhotoBusy(true);
    setFormError(null);
    try {
      setAvatar(await resizeImageToDataUrl(file));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "圖片處理失敗，換一張試試看");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function save() {
    if (!valid || saving) return;
    setSaving(true);
    setFormError(null);
    try {
      await onSave({ name, avatar, price, skillName, effectColor, animationType, particleShape });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "儲存失敗，請再試一次");
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <h3>{hero ? "編輯自訂英雄" : "新增自訂英雄"}</h3>

      <div className="field">
        <span className="field-label">英雄圖片（孩子畫的英雄、照片都可以）</span>
        <button
          type="button"
          className={`hm-photo${hasPhoto ? " has-photo" : ""}`}
          onClick={() => fileRef.current?.click()}
          disabled={photoBusy}
        >
          <span className="hm-photo-art" aria-hidden="true">
            {hasPhoto ? <img className="hero-photo" src={avatar} alt="" /> : <CameraIcon />}
          </span>
          <span>{photoBusy ? "處理中…" : hasPhoto ? "換一張" : "上傳圖片"}</span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        <span className="design-hint">圖片會縮小後存在這台裝置裡，戰鬥時英雄會面向右邊的怪獸。</span>
      </div>

      <label className="field">
        <span className="field-label">英雄名字</span>
        <input
          value={name}
          maxLength={CUSTOM_HERO_NAME_MAX}
          placeholder="例如：香蕉超人"
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <label className="field">
        <span className="field-label">價格（點，0＝免費）</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX_SHOP_PRICE}
          value={priceText}
          aria-invalid={!priceOk}
          onChange={(e) => setPriceText(e.target.value)}
        />
      </label>
      {!priceOk && <span className="form-error">價格請填 0～{MAX_SHOP_PRICE}</span>}

      <label className="field">
        <span className="field-label">
          招式名稱（選填，戰鬥時跳出的字卡，最多 {CUSTOM_SKILL_NAME_MAX} 個字；沒填就叫「{CUSTOM_SKILL_DEFAULT_NAME}」）
        </span>
        <input
          value={skillName}
          maxLength={CUSTOM_SKILL_NAME_MAX}
          placeholder={CUSTOM_SKILL_DEFAULT_NAME}
          onChange={(e) => setSkillName(e.target.value)}
        />
      </label>

      <div className="field">
        <span className="field-label" id="anim-label">
          招式動作
        </span>
        <div className="hm-choices" role="radiogroup" aria-labelledby="anim-label">
          {ANIMATION_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={animationType === t}
              className={`hm-choice${animationType === t ? " selected" : ""}`}
              onClick={() => setAnimationType(t)}
            >
              {ANIMATION_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="field-label" id="color-label">
          特效顏色
        </span>
        <div className="hm-colors" role="radiogroup" aria-labelledby="color-label">
          {EFFECT_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              role="radio"
              aria-checked={effectColor === c.value}
              aria-label={c.label}
              title={c.label}
              className={`hm-color${effectColor === c.value ? " selected" : ""}`}
              style={{ "--swatch": c.value } as CSSProperties}
              onClick={() => setEffectColor(c.value)}
            />
          ))}
        </div>
      </div>

      <div className="field">
        <span className="field-label" id="particle-label">
          粒子形狀
        </span>
        <div className="hm-choices" role="radiogroup" aria-labelledby="particle-label">
          {PARTICLES.map((p) => (
            <button
              key={p.value}
              type="button"
              role="radio"
              aria-checked={particleShape === p.value}
              className={`hm-choice with-icon${particleShape === p.value ? " selected" : ""}`}
              onClick={() => setParticleShape(p.value)}
            >
              <span className="hm-choice-icon" aria-hidden="true">
                <SkillParticle shape={p.value} color={effectColor} />
              </span>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="hm-skill-card" style={{ "--skill": effectColor } as CSSProperties} aria-label="招式字卡預覽">
        <span className="hm-skill-kicker">招式</span>
        <span className="hm-skill-name">{skillName.trim() || CUSTOM_SKILL_DEFAULT_NAME}</span>
      </div>

      <SavingEstimate dailyText={dailyText} onDailyText={setDailyText} points={price} what="買到這位英雄" />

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
          {saving ? "儲存中…" : hero ? "儲存" : "新增並上架"}
        </button>
      </div>
      {!hasPhoto && <span className="design-hint">先上傳圖片，才能新增英雄。</span>}
    </div>
  );
}

// ---------- 主畫面 ----------
type FormState = { kind: "pricing"; hero: Hero } | { kind: "custom"; hero: Hero | null } | { kind: "delete"; hero: Hero };

export function HeroManager() {
  const { selectedChild, children } = useAppData();
  const { refreshBadges } = useParentOutlet();
  const childId = selectedChild?.id ?? null;
  const [catalog, setCatalog] = useState<HeroCatalog | null>(null);
  const [daily, setDaily] = useState(10);
  const [form, setForm] = useState<FormState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const refresh = useCallback(async () => {
    const [next, avg] = await Promise.all([getHeroCatalog(), childId ? estimateDailyPoints(childId) : Promise.resolve(10)]);
    setCatalog(next);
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

  /** 表單儲存：錯誤丟回表單顯示，成功才關閉 */
  async function finishForm(action: () => Promise<string>) {
    const message = await action();
    setForm(null);
    await refresh();
    refreshBadges();
    showToast(message);
  }

  if (!selectedChild) {
    return <p className="empty-hint">請先在「孩子管理」新增孩子。</p>;
  }

  if (!catalog) {
    return (
      <div className="stack">
        <ChildChips />
        <p className="empty-hint">讀取中…</p>
      </div>
    );
  }

  const childName = selectedChild.name;
  /** 擁有這位英雄的孩子（初始英雄每個孩子都有） */
  const ownersOf = (hero: Hero) =>
    hero.id === STARTER_HERO_ID
      ? children
      : children.filter((c) => catalog.ownership.some((o) => o.childId === c.id && o.heroId === hero.id));
  const onSale = catalog.heroes.filter((h) => h.active !== false);
  const offSale = catalog.heroes.filter((h) => h.active === false);
  const editing = form?.kind === "custom" ? form.hero : null;
  const pricing = form?.kind === "pricing" ? form.hero : null;
  const deleting = form?.kind === "delete" ? form.hero : null;
  const deleteBlocked = deleting !== null && ownersOf(deleting).length > 0;

  const toggleActive = (hero: Hero) => {
    const next = hero.active === false;
    void run(async () => {
      const saved = await setHeroActive(hero.id, next);
      return next ? `【${saved.name}】上架了，孩子在商店看得到` : `【${saved.name}】已下架，已經買到的孩子照常使用`;
    });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setForm(null);
    void run(async () => {
      await deleteCustomHero(deleting.id);
      return `已刪除【${deleting.name}】`;
    });
  };

  const renderHero = (hero: Hero) => {
    const skills = skillsOfHero(hero, catalog.skills);
    const isStarter = hero.id === STARTER_HERO_ID;
    const isCustom = hero.packId === CUSTOM_PACK_ID;
    const active = hero.active !== false;
    const owners = ownersOf(hero);
    const childOwns = owners.some((c) => c.id === childId);
    const days = daysToSave(hero.price, daily);
    return (
      <div key={hero.id} className={`card hm-card${active ? "" : " is-off"}`}>
        <div className="hm-head">
          <div className="hm-art" aria-hidden="true">
            <HeroArt avatar={hero.avatar} />
          </div>
          <div className="hm-info">
            <div className="hm-tags">
              {isStarter && <span className="mm-step">初始英雄</span>}
              {isCustom && <span className="mm-step custom">自訂</span>}
              {!active && <span className="mm-step off">已下架</span>}
            </div>
            <div className="mm-name">{hero.name}</div>
            <div className="mm-sub">
              <span>{hero.price > 0 ? `${hero.price} 點` : "免費"}</span>
              {hero.price > 0 && (
                <>
                  ・<span className={days > TOO_LONG_DAYS ? "hm-warn" : undefined}>約存 {days} 天</span>
                </>
              )}
            </div>
          </div>
          <div className="hm-switch">
            <button
              className="switch"
              role="switch"
              aria-checked={active}
              aria-label={`【${hero.name}】上架`}
              disabled={busy || isStarter}
              onClick={() => toggleActive(hero)}
            />
            <span className="switch-state">{active ? "上架中" : "已下架"}</span>
          </div>
        </div>

        <div className="hm-skills">
          {skills.map((s) => (
            <span key={s.id} className="hm-skill" style={{ "--skill": s.effectColor } as CSSProperties}>
              <span className="skill-swatch" aria-hidden="true" />
              {s.name}
              <small>
                {ANIMATION_LABELS[s.animationType]}・
                {s.id === hero.defaultSkillId || s.unlockCost <= 0 ? "附贈" : `${s.unlockCost} 點解鎖`}
              </small>
            </span>
          ))}
        </div>

        <p className="hm-owners">
          {childOwns ? `${childName}已經有這位英雄` : `${childName}還沒有`}
          {children.length > 1 && owners.length > 0 && `（擁有：${owners.map((c) => c.name).join("、")}）`}
        </p>

        <div className="btn-row">
          <button className="secondary-btn sm" disabled={busy} onClick={() => setForm({ kind: "pricing", hero })}>
            調整價格
          </button>
          {isCustom && (
            <button className="secondary-btn sm" disabled={busy} onClick={() => setForm({ kind: "custom", hero })}>
              編輯
            </button>
          )}
          {isCustom && (
            <button className="danger-btn sm" disabled={busy} onClick={() => setForm({ kind: "delete", hero })}>
              刪除
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="stack">
      <ChildChips />
      <div className="section-head">
        <h2 className="section-head-title">英雄商店</h2>
        <button className="primary-btn sm" onClick={() => setForm({ kind: "custom", hero: null })}>
          + 自訂英雄
        </button>
      </div>
      <p className="p-note">
        {childName}現在有 {selectedChild.pointsCache} 點，最近每天約得 {daily} 點。下架的英雄不會出現在商店，已經買到的孩子照常使用。
      </p>

      {error && (
        <p className="form-error on-dark" role="alert">
          {error}
        </p>
      )}

      <h3 className="section-tag">上架中（{onSale.length}）</h3>
      {onSale.map(renderHero)}

      <h3 className="section-tag">已下架（{offSale.length}）</h3>
      {offSale.length === 0 ? <p className="empty-hint">沒有下架的英雄。</p> : offSale.map(renderHero)}

      {toast && (
        <div className="parent-toast" role="status">
          <ShieldIcon />
          {toast}
        </div>
      )}

      <Modal open={form !== null} onClose={() => setForm(null)}>
        {pricing && (
          <PricingForm
            key={pricing.id}
            hero={pricing}
            skills={skillsOfHero(pricing, catalog.skills)}
            dailyDefault={daily}
            onCancel={() => setForm(null)}
            onSave={(price, skillCosts) =>
              finishForm(async () => {
                const saved = await saveHeroPricing(pricing.id, price, skillCosts);
                return `已更新【${saved.name}】的價格`;
              })
            }
          />
        )}
        {form?.kind === "custom" && (
          <CustomHeroForm
            key={editing?.id ?? "new"}
            hero={editing}
            skill={editing ? catalog.skills.find((s) => s.id === editing.defaultSkillId) : undefined}
            dailyDefault={daily}
            onCancel={() => setForm(null)}
            onSave={(draft) =>
              finishForm(async () => {
                const saved = await saveCustomHero(editing?.id ?? null, draft);
                return editing ? `已更新【${saved.name}】` : `【${saved.name}】上架了！孩子在英雄商店就看得到`;
              })
            }
          />
        )}
        {deleting && (
          <div className="stack">
            <h3>刪除【{deleting.name}】？</h3>
            <p style={{ margin: 0 }}>
              {deleteBlocked
                ? "已經有孩子擁有這位英雄，不能刪除。可以改成下架，商店就不會再賣。"
                : "這位自訂英雄和它的招式會一起刪除，無法復原。"}
            </p>
            <div className="btn-row">
              <button className="secondary-btn" onClick={() => setForm(null)}>
                取消
              </button>
              <button className="danger-btn" onClick={confirmDelete} disabled={deleteBlocked}>
                確認刪除
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
