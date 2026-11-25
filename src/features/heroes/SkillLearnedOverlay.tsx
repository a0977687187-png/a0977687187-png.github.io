// 「習得新招式！」動畫（說明書 3.4）：英雄擺出攻擊姿勢，招式字卡砰地蓋下來，四周噴出這招的粒子。
import { useEffect, useRef, type CSSProperties } from "react";
import type { Hero, Skill } from "../../types";
import { ANIMATION_LABELS } from "../../content/skillPreviews";
import { HeroArt } from "../../components/HeroArt";
import { SkillParticle } from "../../components/SkillParticle";
import { SwordsIcon } from "../../components/GameIcons";
import { sfx, vibrate } from "../battle/sfx";

// 粒子往外噴的方向（固定位置，每次畫面一樣）
const PARTICLES = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
  const dist = i % 2 === 0 ? 112 : 84;
  return {
    dx: `${Math.round(Math.cos(angle) * dist)}px`,
    dy: `${Math.round(Math.sin(angle) * dist * 0.75)}px`,
    delay: `${(i % 5) * 0.12}s`,
  };
});

interface SkillLearnedOverlayProps {
  hero: Hero;
  skill: Skill;
  busy: boolean;
  onEquip: () => void;
  onClose: () => void;
}

export function SkillLearnedOverlay({ hero, skill, busy, onEquip, onClose }: SkillLearnedOverlayProps) {
  const equipRef = useRef<HTMLButtonElement>(null);
  const skillStyle = { "--skill": skill.effectColor } as CSSProperties;

  useEffect(() => {
    sfx.magic();
    const fanfare = window.setTimeout(() => sfx.fanfare(), 260);
    vibrate([30, 30, 70]);
    equipRef.current?.focus();
    return () => window.clearTimeout(fanfare);
  }, []);

  return (
    <div className="unbox-overlay learn-overlay" role="dialog" aria-modal="true" aria-label={`習得新招式！${skill.name}`}>
      <div className="celebration-rays" aria-hidden="true" />
      <div className="unbox-card">
        <div className="victory-ribbon unbox-ribbon">習得新招式！</div>
        <div className="learn-stage" style={skillStyle} aria-hidden="true">
          <div className="learn-glow" />
          {PARTICLES.map((p, i) => (
            <span
              key={i}
              className="learn-particle"
              style={{ "--dx": p.dx, "--dy": p.dy, animationDelay: p.delay } as CSSProperties}
            >
              <SkillParticle shape={skill.particleShape} color={skill.effectColor} />
            </span>
          ))}
          <div className="learn-hero">
            <HeroArt avatar={hero.avatar} mood="attack" />
          </div>
        </div>
        <div className="learn-card" style={skillStyle}>
          <span className="learn-card-kicker">招式</span>
          <span className="learn-card-name">{skill.name}</span>
        </div>
        <p className="learn-text">
          {hero.name}學會了新招式！
          <br />
          動作：{ANIMATION_LABELS[skill.animationType]}
        </p>
        <button ref={equipRef} className="primary-btn unbox-btn" onClick={onEquip} disabled={busy}>
          <SwordsIcon />
          {busy ? "換招中…" : "馬上換上這招！"}
        </button>
        <button className="victory-link" onClick={onClose} disabled={busy}>
          先不要
        </button>
      </div>
    </div>
  );
}
