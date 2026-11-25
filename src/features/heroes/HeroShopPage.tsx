// 孩子端「英雄商店」（說明書 3.4）：
// - 出戰設定：選一位擁有的英雄出戰、選這位英雄要用的招式；沒學會的招式用點數解鎖，解鎖播「習得新招式！」。
// - 英雄收藏：擁有的英雄正常顯示；還沒有的顯示剪影＋價格，點數夠才能買（確認框二次確認），買到播「新英雄登場！」。
// 買英雄、解鎖招式和打怪用同一個點數池，畫面上直接顯示「還差幾點」，讓孩子練習存點數。
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import {
  buyHero,
  deployHero,
  equipSkill,
  getHeroShop,
  isHeroOnSale,
  isSkillAvailable,
  skillsOfHero,
  unlockSkill,
  type HeroShopData,
} from "../../db/repository";
import type { Hero, Skill } from "../../types";
import { ANIMATION_LABELS } from "../../content/skillPreviews";
import { HeroArt } from "../../components/HeroArt";
import { Modal } from "../../components/Modal";
import { PointsDisplay } from "../../components/PointsDisplay";
import { SkillParticle } from "../../components/SkillParticle";
import { BackIcon, CoinIcon, LockIcon, ScrollIcon, ShieldIcon, SwordsIcon } from "../../components/GameIcons";
import { sfx, vibrate } from "../battle/sfx";
import { HeroUnboxOverlay } from "./HeroUnboxOverlay";
import { SkillLearnedOverlay } from "./SkillLearnedOverlay";

/** 確認框打開後，確定鍵要等一下才能按：連點兩下時第二下不會直接按到「確定購買」 */
const ARM_DELAY_MS = 600;

interface SpendPop {
  key: number;
  amount: number;
}

type SkillTarget = { hero: Hero; skill: Skill };

function ArmedButton({
  className,
  onClick,
  disabled,
  children,
}: {
  className: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setArmed(true), ARM_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <button className={`${className}${armed ? "" : " is-arming"}`} onClick={onClick} disabled={disabled || !armed}>
      {children}
    </button>
  );
}

/** 「價格／你有／買完剩」三格算式 */
function PriceMath({ price, points, verb }: { price: number; points: number; verb: string }) {
  const short = Math.max(0, price - points);
  return (
    <div className="price-math">
      <span className="price-cell">
        <small>{verb}</small>
        <b className="num">{price}</b>點
      </span>
      <span className="price-cell">
        <small>你有</small>
        <b className={`num${short > 0 ? " short" : ""}`}>{points}</b>點
      </span>
      <span className="price-cell">
        <small>{short > 0 ? "還差" : "用完剩"}</small>
        <b className={`num${short > 0 ? " short" : " left"}`}>{short > 0 ? short : points - price}</b>點
      </span>
    </div>
  );
}

function NeedMore({ short, onTasks }: { short: number; onTasks: () => void }) {
  return (
    <div className="need-more" role="status">
      <span>
        還差 <b className="num">{short}</b> 點，去完成任務存點數吧！
      </span>
      <button className="need-more-btn" onClick={onTasks}>
        <ScrollIcon />
        看我的任務
      </button>
    </div>
  );
}

export function HeroShopPage() {
  const { selectedChild, settings, refreshChildren } = useAppData();
  const navigate = useNavigate();
  const childId = selectedChild?.id ?? null;
  const [shop, setShop] = useState<HeroShopData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [buying, setBuying] = useState<Hero | null>(null);
  const [unlocking, setUnlocking] = useState<SkillTarget | null>(null);
  const [unboxed, setUnboxed] = useState<Hero | null>(null);
  const [learned, setLearned] = useState<SkillTarget | null>(null);
  const [spend, setSpend] = useState<SpendPop | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const deployRef = useRef<HTMLElement>(null);

  useEffect(() => {
    sfx.setEnabled(settings?.soundEnabled ?? true);
  }, [settings?.soundEnabled]);

  const reload = useCallback(async () => {
    if (!childId) return;
    const next = await getHeroShop(childId);
    setShop(next);
  }, [childId]);

  useEffect(() => {
    if (!childId) return;
    let alive = true;
    (async () => {
      try {
        const next = await getHeroShop(childId);
        if (alive) setShop(next);
      } catch (err) {
        console.error("讀取英雄商店失敗", err);
        if (alive) setLoadError("讀取英雄資料失敗，請回首頁再試一次");
      }
    })();
    return () => {
      alive = false;
    };
  }, [childId]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function showToast(message: string) {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }

  /** 執行一個會改資料的動作；成功後重新讀取商店。回傳是否成功。 */
  async function run(action: () => Promise<void>): Promise<boolean> {
    if (busy) return false;
    setBusy(true);
    setActionError(null);
    try {
      await action();
      await reload();
      return true;
    } catch (err) {
      sfx.denied();
      setActionError(err instanceof Error ? err.message : "操作失敗，請再試一次");
      await reload().catch(() => undefined);
      return false;
    } finally {
      setBusy(false);
    }
  }

  const points = shop?.child.pointsCache ?? selectedChild?.pointsCache ?? 0;

  const header = (
    <header className="page-header">
      <button className="round-btn" onClick={() => navigate("/")} aria-label="返回首頁">
        <BackIcon />
      </button>
      <h1 className="page-title">英雄商店</h1>
      <span className="spacer" />
      {selectedChild && (
        <div className="hud-pill hud-coins battle-coins" aria-label={`目前有 ${points} 點`}>
          <PointsDisplay points={points} variant="hud" />
          {spend && (
            <span key={spend.key} className="spend-pop" aria-hidden="true">
              -{spend.amount}
            </span>
          )}
        </div>
      )}
    </header>
  );

  if (!selectedChild || !childId) {
    return (
      <div className="child-page">
        {header}
        <div className="coming-soon">
          <p>尚未建立孩子資料，請進入家長模式完成初始設定。</p>
          <button className="primary-btn" onClick={() => navigate("/parent")}>
            進入家長模式
          </button>
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="child-page">
        {header}
        <div className="coming-soon">
          {loadError ? (
            <p>{loadError}</p>
          ) : (
            <div className="splash-loading" aria-label="載入中">
              <span />
              <span />
              <span />
            </div>
          )}
        </div>
      </div>
    );
  }

  const ownedIds = new Set(shop.owned.map((o) => o.heroId));
  const unlocked = new Set(shop.unlockedSkillIds);
  const { hero: deployed, skill: activeSkill } = shop.loadout;
  const heroSkills = skillsOfHero(deployed, shop.skills);
  const visible = shop.heroes.filter((h) => ownedIds.has(h.id) || isHeroOnSale(h, shop.packs));
  const ownedHeroes = visible.filter((h) => ownedIds.has(h.id));
  const forSale = visible.filter((h) => !ownedHeroes.includes(h));
  const signatureOf = (hero: Hero) => shop.skills.find((s) => s.id === hero.defaultSkillId);

  // ---------- 英雄卡 ----------
  function onHeroCard(hero: Hero) {
    sfx.unlock();
    setActionError(null);
    if (!ownedIds.has(hero.id)) {
      setBuying(hero);
      return;
    }
    if (hero.id === deployed.id) {
      showToast(`【${hero.name}】已經在出戰了！`);
      deployRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    void (async () => {
      const ok = await run(() => deployHero(childId!, hero.id));
      if (!ok) return;
      sfx.hit();
      vibrate(30);
      showToast(`派【${hero.name}】出戰！`);
      deployRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    })();
  }

  async function confirmBuy() {
    const hero = buying;
    if (!hero) return;
    await run(async () => {
      const { hero: bought } = await buyHero(childId!, hero.id);
      const price = Math.max(0, Math.round(bought.price));
      if (price > 0) setSpend({ key: Date.now(), amount: price });
      setBuying(null);
      setUnboxed(bought);
      void refreshChildren();
    });
  }

  async function deployUnboxed() {
    const hero = unboxed;
    if (!hero) return;
    const ok = await run(() => deployHero(childId!, hero.id));
    if (!ok) return;
    setUnboxed(null);
    showToast(`派【${hero.name}】出戰！`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- 招式 ----------
  function onSkillRow(skill: Skill) {
    sfx.unlock();
    setActionError(null);
    if (skill.id === activeSkill.id) {
      showToast(`現在就是用【${skill.name}】`);
      return;
    }
    if (!isSkillAvailable(deployed, skill, unlocked)) {
      setUnlocking({ hero: deployed, skill });
      return;
    }
    void (async () => {
      const ok = await run(() => equipSkill(childId!, deployed.id, skill.id));
      if (!ok) return;
      sfx.magic();
      showToast(`換上【${skill.name}】了`);
    })();
  }

  async function confirmUnlock() {
    const target = unlocking;
    if (!target) return;
    await run(async () => {
      const { hero, skill } = await unlockSkill(childId!, target.hero.id, target.skill.id);
      const cost = Math.max(0, Math.round(skill.unlockCost));
      if (cost > 0) setSpend({ key: Date.now(), amount: cost });
      setUnlocking(null);
      setLearned({ hero, skill });
      void refreshChildren();
    });
  }

  async function equipLearned() {
    const target = learned;
    if (!target) return;
    const ok = await run(() => equipSkill(childId!, target.hero.id, target.skill.id));
    if (!ok) return;
    setLearned(null);
    showToast(`換上【${target.skill.name}】了`);
  }

  function closeModals() {
    if (busy) return;
    setBuying(null);
    setUnlocking(null);
    setActionError(null);
  }

  const goTasks = () => navigate("/child/tasks");

  return (
    <div className="child-page hero-shop">
      {header}

      <div className="page-body">
        {/* ---------- 出戰設定 ---------- */}
        <section className="deploy-card" ref={deployRef} aria-labelledby="deploy-title">
          <span className="section-tag">出戰設定</span>
          <div className="deploy-head">
            <div className="deploy-stage" aria-hidden="true">
              <div className="deploy-hero" key={deployed.id}>
                <HeroArt avatar={deployed.avatar} />
              </div>
            </div>
            <div className="deploy-info">
              <span className="deploy-flag">出戰中</span>
              <h2 className="deploy-name" id="deploy-title">
                {deployed.name}
              </h2>
              {deployed.intro && <p className="deploy-intro">{deployed.intro}</p>}
            </div>
          </div>

          <div className="skill-pick" role="group" aria-label={`${deployed.name}的招式`}>
            <span className="skill-pick-title">選一招帶去打怪獸</span>
            {heroSkills.map((skill) => {
              const equipped = skill.id === activeSkill.id;
              const available = isSkillAvailable(deployed, skill, unlocked);
              const cost = Math.max(0, Math.round(skill.unlockCost));
              const state = equipped ? "is-equipped" : available ? "is-ready" : "is-locked";
              return (
                <button
                  key={skill.id}
                  className={`skill-row ${state}`}
                  style={{ "--skill": skill.effectColor } as CSSProperties}
                  onClick={() => onSkillRow(skill)}
                  disabled={busy}
                  aria-pressed={equipped}
                  aria-label={
                    equipped
                      ? `${skill.name}，使用中`
                      : available
                        ? `${skill.name}，點一下換上這招`
                        : `${skill.name}，要 ${cost} 點解鎖`
                  }
                >
                  <span className="skill-row-icon" aria-hidden="true">
                    {available ? <SkillParticle shape={skill.particleShape} color={skill.effectColor} /> : <LockIcon />}
                  </span>
                  <span className="skill-row-text">
                    <span className="skill-row-name">{skill.name}</span>
                    <span className="skill-row-type">{ANIMATION_LABELS[skill.animationType]}</span>
                  </span>
                  <span className="skill-row-state" aria-hidden="true">
                    {equipped ? (
                      "使用中"
                    ) : available ? (
                      "換這招"
                    ) : (
                      <>
                        <CoinIcon />
                        {cost}
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <button className="primary-btn shop-cta" onClick={() => navigate("/child/battle")}>
            <SwordsIcon />
            出發打怪獸！
          </button>
        </section>

        {actionError && !buying && !unlocking && (
          <p className="shop-error" role="alert">
            {actionError}
          </p>
        )}

        {/* ---------- 英雄收藏 ---------- */}
        <section className="hero-collection" aria-labelledby="owned-title">
          <span className="section-tag" id="owned-title">
            我的英雄（{ownedHeroes.length}）
          </span>
          <div className="hero-grid">
            {ownedHeroes.map((hero) => {
              const isDeployed = hero.id === deployed.id;
              return (
                <button
                  key={hero.id}
                  className={`hero-card is-owned${isDeployed ? " is-deployed" : ""}`}
                  onClick={() => onHeroCard(hero)}
                  disabled={busy}
                  aria-label={isDeployed ? `${hero.name}，出戰中` : `${hero.name}，點一下派出戰`}
                >
                  <span className="hero-card-art" aria-hidden="true">
                    <HeroArt avatar={hero.avatar} />
                  </span>
                  <span className="hero-card-name">{hero.name}</span>
                  <span className="hero-card-hint">{isDeployed ? "出戰中" : "點我出戰"}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="hero-collection" aria-labelledby="sale-title">
          <span className="section-tag" id="sale-title">
            等你來收服（{forSale.length}）
          </span>
          {forSale.length === 0 ? (
            <p className="records-hint">商店裡的英雄全都收服了，好厲害！</p>
          ) : (
            <>
              <p className="records-hint">存夠點數，就能請新英雄加入！</p>
              <div className="hero-grid">
                {forSale.map((hero) => {
                  const price = Math.max(0, Math.round(hero.price));
                  const short = Math.max(0, price - points);
                  const pct = price > 0 ? Math.min(100, Math.round((points / price) * 100)) : 100;
                  return (
                    <button
                      key={hero.id}
                      className={`hero-card is-locked${short === 0 ? " can-buy" : ""}`}
                      onClick={() => onHeroCard(hero)}
                      disabled={busy}
                      aria-label={`神秘英雄${hero.name}，${price} 點${short > 0 ? `，還差 ${short} 點` : "，可以買了"}`}
                    >
                      <span className="hero-card-art is-silhouette" aria-hidden="true">
                        <HeroArt avatar={hero.avatar} />
                        <span className="hero-card-q">?</span>
                      </span>
                      <span className="hero-card-name">{hero.name}</span>
                      <span className="hero-price" aria-hidden="true">
                        <CoinIcon />
                        {price}
                      </span>
                      <span className="hero-save" aria-hidden="true">
                        <span className="hero-save-fill" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="hero-card-hint" aria-hidden="true">
                        {short > 0 ? `還差 ${short} 點` : "可以買了！"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </div>

      {/* ---------- 購買確認（二次確認） ---------- */}
      <Modal open={buying !== null} onClose={closeModals} className="kid-modal">
        {buying &&
          (() => {
            const price = Math.max(0, Math.round(buying.price));
            const short = Math.max(0, price - points);
            const skills = skillsOfHero(buying, shop.skills);
            return (
              <div className="kid-sheet" role="dialog" aria-labelledby="buy-title">
                <div className="kid-sheet-art is-silhouette" aria-hidden="true">
                  <HeroArt avatar={buying.avatar} />
                  <span className="hero-card-q">?</span>
                </div>
                <h3 className="kid-sheet-title" id="buy-title">
                  {short > 0 ? `想要【${buying.name}】嗎？` : `要請【${buying.name}】加入嗎？`}
                </h3>
                {buying.intro && <p className="kid-sheet-text">{buying.intro}</p>}
                {skills.length > 0 && (
                  <ul className="kid-skill-list" aria-label="會的招式">
                    {skills.map((s) => (
                      <li key={s.id} style={{ "--skill": s.effectColor } as CSSProperties}>
                        <span className="skill-swatch" aria-hidden="true" />
                        <span className="kid-skill-name">{s.name}</span>
                        <span className="kid-skill-tag">
                          {s.id === buying.defaultSkillId || s.unlockCost <= 0 ? "附贈" : `${Math.round(s.unlockCost)} 點解鎖`}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <PriceMath price={price} points={points} verb="價格" />
                {actionError && (
                  <p className="form-error" role="alert">
                    {actionError}
                  </p>
                )}
                {short > 0 ? (
                  <>
                    <NeedMore short={short} onTasks={goTasks} />
                    <button className="secondary-btn kid-sheet-btn" onClick={closeModals}>
                      知道了
                    </button>
                  </>
                ) : (
                  <div className="btn-row">
                    <button className="secondary-btn kid-sheet-btn" onClick={closeModals} disabled={busy}>
                      再想想
                    </button>
                    <ArmedButton className="primary-btn kid-sheet-btn" onClick={confirmBuy} disabled={busy}>
                      {busy ? "購買中…" : "確定購買"}
                    </ArmedButton>
                  </div>
                )}
              </div>
            );
          })()}
      </Modal>

      {/* ---------- 招式解鎖確認 ---------- */}
      <Modal open={unlocking !== null} onClose={closeModals} className="kid-modal">
        {unlocking &&
          (() => {
            const { hero, skill } = unlocking;
            const cost = Math.max(0, Math.round(skill.unlockCost));
            const short = Math.max(0, cost - points);
            return (
              <div className="kid-sheet" role="dialog" aria-labelledby="unlock-title">
                <div className="kid-sheet-skill" style={{ "--skill": skill.effectColor } as CSSProperties} aria-hidden="true">
                  <SkillParticle shape={skill.particleShape} color={skill.effectColor} />
                </div>
                <h3 className="kid-sheet-title" id="unlock-title">
                  要學會【{skill.name}】嗎？
                </h3>
                <p className="kid-sheet-text">
                  {hero.name}的新招式・動作：{ANIMATION_LABELS[skill.animationType]}
                </p>
                <PriceMath price={cost} points={points} verb="解鎖" />
                {actionError && (
                  <p className="form-error" role="alert">
                    {actionError}
                  </p>
                )}
                {short > 0 ? (
                  <>
                    <NeedMore short={short} onTasks={goTasks} />
                    <button className="secondary-btn kid-sheet-btn" onClick={closeModals}>
                      知道了
                    </button>
                  </>
                ) : (
                  <div className="btn-row">
                    <button className="secondary-btn kid-sheet-btn" onClick={closeModals} disabled={busy}>
                      再想想
                    </button>
                    <ArmedButton className="primary-btn kid-sheet-btn" onClick={confirmUnlock} disabled={busy}>
                      {busy ? "學習中…" : "確定解鎖"}
                    </ArmedButton>
                  </div>
                )}
              </div>
            );
          })()}
      </Modal>

      {unboxed && (
        <HeroUnboxOverlay
          hero={unboxed}
          skill={signatureOf(unboxed)}
          busy={busy}
          onDeploy={deployUnboxed}
          onClose={() => setUnboxed(null)}
        />
      )}

      {learned && (
        <SkillLearnedOverlay
          hero={learned.hero}
          skill={learned.skill}
          busy={busy}
          onEquip={equipLearned}
          onClose={() => setLearned(null)}
        />
      )}

      {toast && (
        <div className="parent-toast kid-toast" role="status">
          <ShieldIcon />
          {toast}
        </div>
      )}
    </div>
  );
}
