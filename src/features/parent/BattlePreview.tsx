// 家長模式「招式預覽」：試播招式動畫與擊倒演出。不扣點、不寫入任何資料。
// 預設是 6 種動作模板；也可以選一位英雄，看他自己的招式（含家長自訂英雄）。
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useAppData } from "../../state/AppDataContext";
import { listHeroes, listSkills, skillsOfHero, sortHeroes } from "../../db/repository";
import type { Hero, Skill } from "../../types";
import type { BattleTheme } from "../../content/battleThemes";
import { ANIMATION_LABELS, PREVIEW_SKILLS } from "../../content/skillPreviews";
import { PlayIcon, SwordsIcon } from "../../components/GameIcons";
import { BattleStage, type BattleStageHandle } from "../battle/BattleStage";
import { sfx } from "../battle/sfx";

const PREVIEW_HP = 10;

const THEMES: Array<{ id: BattleTheme; label: string }> = [
  { id: "meadow", label: "草原" },
  { id: "city", label: "城市" },
  { id: "volcano", label: "火山" },
];

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

export function BattlePreview() {
  const { settings } = useAppData();
  const stageRef = useRef<BattleStageHandle>(null);
  const [hp, setHp] = useState(PREVIEW_HP);
  const [theme, setTheme] = useState<BattleTheme>("meadow");
  const [busy, setBusy] = useState(false);
  const [knockedOut, setKnockedOut] = useState(false);
  const [lastSkill, setLastSkill] = useState<Skill>(PREVIEW_SKILLS[0]);
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [heroId, setHeroId] = useState<string>(""); // "" = 6 種動作模板

  useEffect(() => {
    sfx.setEnabled(settings?.soundEnabled ?? true);
  }, [settings?.soundEnabled]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [h, s] = await Promise.all([listHeroes(), listSkills()]);
      if (!alive) return;
      setHeroes(sortHeroes(h));
      setAllSkills(s);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const hero = heroes.find((h) => h.id === heroId) ?? null;
  const skillList = hero ? skillsOfHero(hero, allSkills) : PREVIEW_SKILLS;

  function pickHero(id: string) {
    setHeroId(id);
    const picked = heroes.find((h) => h.id === id);
    setLastSkill((picked && skillsOfHero(picked, allSkills)[0]) || PREVIEW_SKILLS[0]);
    reset();
  }

  function reset() {
    stageRef.current?.reset();
    setHp(PREVIEW_HP);
    setKnockedOut(false);
  }

  async function play(skill: Skill, finalBlow = false) {
    if (busy) return;
    sfx.unlock();
    setBusy(true);
    setLastSkill(skill);
    try {
      let current = hp;
      if (knockedOut) {
        reset();
        current = PREVIEW_HP;
        await nextFrame();
      }
      // 一般試播最少留 1 滴血，才不會不小心看到擊倒；血量低於 30% 時可以看到怪獸快哭的表情
      const nextHp = finalBlow ? 0 : Math.max(1, current - 1);
      await stageRef.current?.attack({
        skill,
        damage: Math.max(1, current - nextHp),
        finalBlow,
        onImpact: () => setHp(nextHp),
      });
      if (finalBlow) {
        sfx.fanfare();
        setKnockedOut(true);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      <div className="p-card">
        <div className="p-card-title">
          <span className="p-card-icon">
            <SwordsIcon />
          </span>
          招式預覽
        </div>
        <p className="p-card-desc">試播孩子打怪獸時看到的招式動畫。這裡不會扣點，也不會改變任何資料。</p>
        <label className="field preview-hero-pick">
          <span className="field-label">預覽哪位英雄</span>
          <select value={heroId} onChange={(e) => pickHero(e.target.value)} disabled={busy}>
            <option value="">6 種招式動作（阿光示範）</option>
            {heroes.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
                {h.active === false ? "（已下架）" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="preview-stage">
        <BattleStage
          ref={stageRef}
          heroAvatar={hero?.avatar ?? "hero-aguang"}
          monsterAvatar="monster-mud-lazy"
          monsterName="懶惰泥怪"
          hp={hp}
          maxHp={PREVIEW_HP}
          theme={theme}
        />
      </div>

      <div className="chip-row" role="group" aria-label="戰鬥場景">
        {THEMES.map((t) => (
          <button
            key={t.id}
            className={`chip-btn${theme === t.id ? " active" : ""}`}
            aria-pressed={theme === t.id}
            onClick={() => setTheme(t.id)}
            disabled={busy}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="skill-grid">
        {skillList.map((skill) => (
          <button
            key={skill.id}
            className="skill-tile"
            style={{ "--skill": skill.effectColor } as CSSProperties}
            onClick={() => play(skill)}
            disabled={busy}
          >
            <span className="skill-tile-play" aria-hidden="true">
              <PlayIcon />
            </span>
            <span className="skill-tile-type">{ANIMATION_LABELS[skill.animationType]}</span>
            <span className="skill-tile-name">{skill.name}</span>
          </button>
        ))}
      </div>

      <div className="row">
        <button className="danger-btn" style={{ flex: 2 }} onClick={() => play(lastSkill, true)} disabled={busy}>
          播放擊倒動畫
        </button>
        <button className="secondary-btn" style={{ flex: 1 }} onClick={reset} disabled={busy}>
          重置
        </button>
      </div>
    </div>
  );
}
