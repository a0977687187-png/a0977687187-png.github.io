// 戰鬥舞台：左邊英雄、右邊怪獸、怪獸上方的血條。
// 動畫由 battleFx 直接操作這裡的 DOM（ref），React 只負責角色表情與血量數字。
import { useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from "react";
import type { AvatarMood } from "../../content/avatarRegistry";
import { MonsterArt } from "../../components/MonsterArt";
import { HeroArt } from "../../components/HeroArt";
import type { BattleTheme } from "../../content/battleThemes";
import { HeartIcon } from "../../components/GameIcons";
import { BattleBackdrop } from "./BattleBackdrop";
import { resetStage, runAttack, type AttackPlan, type HeroPose, type MonsterOverride, type StageEls } from "./battleFx";

export interface AttackRequest {
  skill: AttackPlan["skill"];
  damage: number;
  finalBlow: boolean;
  /** 命中瞬間呼叫，用來同步扣血 */
  onImpact: () => void;
}

export interface BattleStageHandle {
  attack: (request: AttackRequest) => Promise<void>;
  reset: () => void;
}

interface BattleStageProps {
  ref?: Ref<BattleStageHandle>;
  heroAvatar: string;
  monsterAvatar: string;
  monsterName: string;
  hp: number;
  maxHp: number;
  theme: BattleTheme;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

export function BattleStage({ ref, heroAvatar, monsterAvatar, monsterName, hp, maxHp, theme }: BattleStageProps) {
  const cameraRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const skillCardRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const heroWrapRef = useRef<HTMLDivElement>(null);
  const heroBodyRef = useRef<HTMLDivElement>(null);
  const monsterWrapRef = useRef<HTMLDivElement>(null);
  const monsterBodyRef = useRef<HTMLDivElement>(null);
  const [heroPose, setHeroPose] = useState<HeroPose>("idle");
  const [override, setOverride] = useState<MonsterOverride>(null);

  useImperativeHandle(
    ref,
    () => {
      const getEls = (): StageEls | null => {
        const camera = cameraRef.current;
        const fx = fxRef.current;
        const flash = flashRef.current;
        const skillCard = skillCardRef.current;
        const hud = hudRef.current;
        const heroWrap = heroWrapRef.current;
        const heroBody = heroBodyRef.current;
        const monsterWrap = monsterWrapRef.current;
        const monsterBody = monsterBodyRef.current;
        if (!camera || !fx || !flash || !skillCard || !hud || !heroWrap || !heroBody || !monsterWrap || !monsterBody) {
          return null;
        }
        return { camera, fx, flash, skillCard, hud, heroWrap, heroBody, monsterWrap, monsterBody };
      };
      return {
        async attack(request) {
          const els = getEls();
          if (!els) {
            request.onImpact();
            return;
          }
          await runAttack(els, { ...request, setHeroPose, setMonsterMood: setOverride }, prefersReducedMotion());
        },
        reset() {
          const els = getEls();
          if (els) resetStage(els);
          setHeroPose("idle");
          setOverride(null);
        },
      };
    },
    [],
  );

  const pct = maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0;
  const low = hp > 0 && pct < 30;
  const monsterMood: AvatarMood = override ?? (hp <= 0 ? "ko" : low ? "sad" : "idle");
  const barStyle = { width: `${pct}%` } as CSSProperties;

  return (
    <div className={`battle-stage theme-${theme}`}>
      <div className="battle-camera" ref={cameraRef}>
        <BattleBackdrop theme={theme} />
        <div className="fighter hero" ref={heroWrapRef}>
          <div className="fighter-shadow" />
          <div className="fighter-body" ref={heroBodyRef}>
            <div className="fighter-idle">
              <HeroArt avatar={heroAvatar} mood={heroPose} />
            </div>
          </div>
        </div>
        <div className={`fighter monster${low && !override ? " is-sad" : ""}`} ref={monsterWrapRef}>
          <div className="fighter-shadow" />
          <div className="fighter-body" ref={monsterBodyRef}>
            <div className="fighter-idle">
              {/* 家長上傳的照片沒有表情變化，靠閃白、震動與倒地動畫表現 */}
              <MonsterArt avatar={monsterAvatar} mood={monsterMood} />
            </div>
          </div>
        </div>
        <div className="fx-layer" ref={fxRef} aria-hidden="true" />
      </div>

      <div className="mhud" ref={hudRef}>
        <div className="mhud-head">
          <span className="mhud-kicker">BOSS</span>
          <span className="mhud-name">{monsterName}</span>
          <span className="mhud-hp" key={hp} aria-live="polite" aria-label={`血量 ${hp} / ${maxHp}`}>
            {hp}
            <small> / {maxHp}</small>
          </span>
        </div>
        <div className="mhud-bar">
          <span className="mhud-heart">
            <HeartIcon />
          </span>
          <div className={`mhud-track${low ? " low" : ""}`}>
            <div className="mhud-ghost" style={barStyle} />
            <div className="mhud-fill" style={barStyle} />
          </div>
        </div>
      </div>

      <div className="skill-card" ref={skillCardRef} aria-hidden="true">
        <span className="skill-kicker">招式</span>
        <span className="skill-name" data-skill-name="" />
      </div>
      <div className="screen-flash" ref={flashRef} />
    </div>
  );
}
