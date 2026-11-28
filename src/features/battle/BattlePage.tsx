// 孩子端「打怪獸」頁（說明書 3.3）：按「攻擊！」→ 扣點 → 播放招式動畫 → 怪獸扣血；
// 血量歸零 → 倒地＋勝利畫面＋獎勵券。點數不夠時按鈕反灰並引導去看任務。
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../state/AppDataContext";
import { attackMonster, getBattleLoadout, listMonsters, type BattleLoadout } from "../../db/repository";
import type { Monster } from "../../types";
import { themeForMonster } from "../../content/battleThemes";
import { HeroArt } from "../../components/HeroArt";
import { PointsDisplay } from "../../components/PointsDisplay";
import { Confetti } from "../../components/Confetti";
import { BackIcon, ChestIcon, CoinIcon, ScrollIcon, SwordsIcon, TicketIcon } from "../../components/GameIcons";
import { BattleStage, type BattleStageHandle } from "./BattleStage";
import { MonsterArt } from "../../components/MonsterArt";
import { sfx, vibrate } from "./sfx";

interface SpendPop {
  key: number;
  amount: number;
}

interface VictoryOverlayProps {
  monster: Monster;
  heroAvatar: string;
  onClose: () => void;
  onCoupons: () => void;
}

function VictoryOverlay({ monster, heroAvatar, onClose, onCoupons }: VictoryOverlayProps) {
  return (
    <div className="victory-overlay" role="dialog" aria-modal="true" aria-labelledby="victory-title">
      <div className="celebration-rays" aria-hidden="true" />
      <Confetti />
      <div className="victory-card">
        <div className="victory-ribbon" id="victory-title">
          勝利！
        </div>
        <div className="victory-art" aria-hidden="true">
          <div className="victory-monster">
            <MonsterArt avatar={monster.avatar} mood="ko" />
          </div>
          <div className="victory-hero">
            <HeroArt avatar={heroAvatar} mood="win" />
          </div>
        </div>
        <p className="victory-text">恭喜擊倒【{monster.name}】！</p>
        <div className="victory-reward">
          <span className="victory-chest">
            <ChestIcon />
          </span>
          <div>
            <div className="reward-label">獲得獎勵</div>
            <div className="victory-reward-text">{monster.reward}</div>
          </div>
        </div>
        <p className="victory-note">獎勵券已經收進券匣，記得告訴爸爸媽媽！</p>
        <button className="primary-btn victory-btn" onClick={onClose} autoFocus>
          太棒了！回到首頁
        </button>
        <button className="victory-link" onClick={onCoupons}>
          <TicketIcon />
          看我的獎勵券匣
        </button>
      </div>
    </div>
  );
}

export function BattlePage() {
  const { selectedChild, settings, refreshChildren } = useAppData();
  const navigate = useNavigate();
  const childId = selectedChild?.id ?? null;
  const stageRef = useRef<BattleStageHandle>(null);
  const needRef = useRef<HTMLDivElement>(null);
  const [monster, setMonster] = useState<Monster | null>(null);
  const [lastDefeated, setLastDefeated] = useState<Monster | null>(null);
  const [loadout, setLoadout] = useState<BattleLoadout | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [hp, setHp] = useState(0);
  const [busy, setBusy] = useState(false);
  const [victory, setVictory] = useState<Monster | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [spend, setSpend] = useState<SpendPop | null>(null);

  useEffect(() => {
    sfx.setEnabled(settings?.soundEnabled ?? true);
  }, [settings?.soundEnabled]);

  // 只在換孩子時重新讀取；攻擊後點數更新不能重抓，否則血條會在命中前就先掉
  useEffect(() => {
    if (!childId) return;
    let alive = true;
    (async () => {
      try {
        const [monsters, nextLoadout] = await Promise.all([listMonsters(childId), getBattleLoadout(childId)]);
        if (!alive) return;
        const current = monsters.find((m) => m.status === "挑戰中") ?? null;
        const defeated = monsters
          .filter((m) => m.status === "已擊倒")
          .sort((a, b) => (b.defeatedAt ?? "").localeCompare(a.defeatedAt ?? ""));
        setMonster(current);
        setLastDefeated(defeated[0] ?? null);
        setHp(current?.currentHp ?? 0);
        setLoadout(nextLoadout);
      } catch (err) {
        console.error("讀取戰鬥資料失敗", err);
        if (alive) setError("讀取怪獸資料失敗，請回首頁再試一次");
      } finally {
        if (alive) setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [childId]);

  const points = selectedChild?.pointsCache ?? 0;
  const cost = monster?.costPerAttack ?? 0;
  const fighting = monster !== null && (monster.status === "挑戰中" || victory !== null);
  const shortBy = monster && monster.status === "挑戰中" ? Math.max(0, cost - points) : 0;
  const canAttack = monster !== null && monster.status === "挑戰中" && shortBy === 0 && !busy;

  async function handleAttack() {
    if (!monster || !loadout || !childId || busy || monster.status !== "挑戰中") return;
    sfx.unlock();
    if (points < cost) {
      sfx.denied();
      vibrate(30);
      needRef.current?.animate(
        [
          { transform: "translateX(0px)" },
          { transform: "translateX(-10px)" },
          { transform: "translateX(9px)" },
          { transform: "translateX(-6px)" },
          { transform: "translateX(3px)" },
          { transform: "translateX(0px)" },
        ],
        { duration: 420, easing: "ease-out" },
      );
      return;
    }

    setBusy(true);
    setError(null);
    // 每次攻擊固定扣 1 滴血，畫面先照這個結果播動畫。同步模式存到雲端要一點時間，
    // 兩件事同時進行，孩子按下去馬上就有反應；萬一沒存成功，再把畫面還原。
    const predictedHp = Math.max(0, monster.currentHp - 1);
    const predictedKo = predictedHp === 0;
    const saving = attackMonster(childId, monster.id).then(
      (result) => ({ ok: true as const, result }),
      (err: unknown) => ({ ok: false as const, err }),
    );
    void saving.then(() => refreshChildren());
    setSpend({ key: Date.now(), amount: cost });
    try {
      await stageRef.current?.attack({
        skill: loadout.skill,
        damage: monster.currentHp - predictedHp,
        finalBlow: predictedKo,
        onImpact: () => setHp(predictedHp),
      });
      const outcome = await saving;
      if (!outcome.ok) throw outcome.err;
      const { result } = outcome;
      // 另一台裝置剛好也動過這隻怪獸時，以真正存進去的結果為準
      if (predictedKo && !result.defeated) stageRef.current?.reset();
      setHp(result.monster.currentHp);
      if (result.defeated) {
        sfx.fanfare();
        vibrate([60, 40, 60, 40, 120]);
        setVictory(result.monster);
      }
      setMonster(result.monster);
    } catch (err) {
      stageRef.current?.reset();
      setHp(monster.currentHp);
      setError(err instanceof Error ? err.message : "攻擊失敗，請再試一次");
    } finally {
      setBusy(false);
    }
  }

  const header = (
    <header className="page-header battle-topbar">
      <button className="round-btn" onClick={() => navigate("/")} aria-label="返回首頁">
        <BackIcon />
      </button>
      <h1 className="page-title">打怪獸</h1>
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

  if (!selectedChild) {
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

  if (!loaded || !loadout) {
    return (
      <div className="child-page">
        {header}
        <div className="coming-soon">
          {error ? <p>{error}</p> : <div className="splash-loading" aria-label="載入中"><span /><span /><span /></div>}
        </div>
      </div>
    );
  }

  if (!fighting || !monster) {
    return (
      <div className="child-page">
        {header}
        <div className="coming-soon battle-empty">
          {lastDefeated ? (
            <>
              <div className="battle-empty-art" aria-hidden="true">
                <MonsterArt avatar={lastDefeated.avatar} mood="ko" />
              </div>
              <h2 className="game-title sm">打倒【{lastDefeated.name}】了！</h2>
              <p>請爸爸媽媽派出下一隻怪獸，冒險繼續！</p>
            </>
          ) : (
            <>
              <div className="boss-mystery" aria-hidden="true">
                ?
              </div>
              <h2 className="game-title sm">怪獸還沒出現</h2>
              <p>請爸爸媽媽在家長模式新增一隻怪獸，就能開打了！</p>
            </>
          )}
          <button className="primary-btn" onClick={() => navigate("/")}>
            回到冒險首頁
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="child-page battle-page">
      {header}
      <BattleStage
        ref={stageRef}
        heroAvatar={loadout.hero.avatar}
        monsterAvatar={monster.avatar}
        monsterName={monster.name}
        hp={hp}
        maxHp={monster.maxHp}
        theme={themeForMonster(monster)}
      />

      <section className="battle-panel" aria-label="攻擊">
        <div className="loadout">
          <div className="loadout-avatar" aria-hidden="true">
            <HeroArt avatar={loadout.hero.avatar} />
          </div>
          <div className="loadout-info">
            <div className="loadout-label">出戰英雄</div>
            <div className="loadout-name">{loadout.hero.name}</div>
          </div>
          <div className="loadout-skill" style={{ "--skill": loadout.skill.effectColor } as CSSProperties}>
            <span className="skill-swatch" aria-hidden="true" />
            {loadout.skill.name}
          </div>
        </div>

        <div className="cost-row">
          <div className="cost-chip">
            <CoinIcon />
            攻擊一次需要 <b className="num">{cost}</b> 點
          </div>
          <div className={`cost-chip mine${shortBy > 0 ? " short" : ""}`}>
            你有 <b className="num">{points}</b> 點
          </div>
        </div>

        <button
          className={`attack-btn${canAttack ? "" : " is-off"}${busy ? " is-busy" : ""}`}
          aria-disabled={!canAttack}
          onClick={handleAttack}
        >
          <SwordsIcon />
          {busy ? "攻擊中…" : "攻擊！"}
        </button>

        {shortBy > 0 && !busy && (
          <div className="need-more" ref={needRef} role="status">
            <span>
              還差 <b className="num">{shortBy}</b> 點，去完成任務吧！
            </span>
            <button className="need-more-btn" onClick={() => navigate("/child/tasks")}>
              <ScrollIcon />
              看我的任務
            </button>
          </div>
        )}

        {error && (
          <p className="battle-error" role="alert">
            {error}
          </p>
        )}

        <div className="reward-row">
          <span className="reward-icon">
            <ChestIcon />
          </span>
          <div>
            <div className="reward-label">擊倒獎勵</div>
            <div className="reward-text">{monster.reward}</div>
          </div>
        </div>
      </section>

      {victory && (
        <VictoryOverlay
          monster={victory}
          heroAvatar={loadout.hero.avatar}
          onClose={() => navigate("/")}
          onCoupons={() => navigate("/child/records?tab=coupons")}
        />
      )}
    </div>
  );
}
