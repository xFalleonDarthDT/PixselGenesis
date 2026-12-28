import React, { useEffect, useRef, useState } from 'react';
import { ArenaTheme, AttackStyle, Enemy, FloatingText, Hero, Projectile, SnowDensity } from '../types';
import { BG_WINTER_FESTIVAL, BATTLE_BG_SHRINE } from '../assets/sprites';
import { calculateAttackDamage } from '../game/combat';
import { soundManager } from '../utils/audio';
import { SnowOverlay } from './SnowOverlay';
import {
  HeroSprite,
  EnemySprite,
  PixelStar,
  PixelElementIcon,
  PixelGiftBox,
  PixelSummonOrb,
  PixelChristmasTree,
  PixelSnowman,
  PixelSnowflake,
  PixelOrnament,
} from './PixelArt';
import { Pause, Play, FastForward, Sparkles } from 'lucide-react';

interface BattleArenaProps {
  heroes: Hero[];
  enemies: Enemy[];
  wave: number;
  arenaTheme: ArenaTheme;
  snowDensity: SnowDensity;
  screenShake: boolean;
  onVictory: () => void;
  onOpenShop: () => void;
  onOpenEvent: () => void;
  onTreeClick: () => void;
}

const HERO_POSITIONS = [
  { left: 26, bottom: 13 }, // top-front warrior (ronin)
  { left: 16, bottom: 15 }, // back mage (frost mage)
  { left: 21, bottom: 5 },  // front tank (brawler)
  { left: 9, bottom: 6 },   // back sniper
];

const ENEMY_POSITIONS = [
  { right: 23, bottom: 14 }, // frost golem back-center
  { right: 12, bottom: 5 },  // samurai right-front (clear of event button)
  { right: 33, bottom: 5 },  // oni left-front
];

const BOSS_POSITIONS = [
  { right: 21, bottom: 6 },  // towering blizzard lord
  { right: 34, bottom: 13 }, // frost golem guard
];

function getIdleClass(style: AttackStyle): string {
  if (style === 'frost_beam' || style === 'bomb') return 'animate-idle-hover';
  if (style === 'gauntlet' || style === 'shield_bash') return 'animate-idle-heavy';
  return 'animate-idle-bob';
}

function getAttackAnimClass(style: AttackStyle): string {
  switch (style) {
    case 'frost_slash':
    case 'slash':
    case 'shield_bash':
      return 'animate-lunge-slash';
    case 'frost_beam':
    case 'bomb':
      return 'animate-cast-float';
    case 'gauntlet':
      return 'animate-punch-dash';
    case 'bullet_volley':
      return 'animate-recoil-shot';
    case 'shadow_dash':
      return 'animate-shadow-blink';
    default:
      return 'animate-lunge-slash';
  }
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  heroes,
  enemies,
  wave,
  arenaTheme,
  snowDensity,
  screenShake,
  onVictory,
  onOpenShop,
  onOpenEvent,
  onTreeClick,
}) => {
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [autoMode, setAutoMode] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const [heroStates, setHeroStates] = useState<Hero[]>(heroes);
  const [enemyStates, setEnemyStates] = useState<Enemy[]>(enemies);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [activeAttackHero, setActiveAttackHero] = useState<string | null>(null);
  const [activeAttackStyle, setActiveAttackStyle] = useState<AttackStyle>('slash');
  const [hitEnemyId, setHitEnemyId] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [treeBounce, setTreeBounce] = useState(false);

  const victoryTriggeredRef = useRef(false);
  const turnRef = useRef(0);
  const timeoutIdsRef = useRef<number[]>([]);

  const squadKey = heroes.map((h) => `${h.id}:${h.level}`).join('|');

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutIdsRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      timeoutIdsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutIdsRef.current = [];
    };
  }, []);

  // Reset enemies when wave changes
  useEffect(() => {
    victoryTriggeredRef.current = false;
    setEnemyStates(enemies);
    setHeroStates(heroes.map((h) => ({ ...h, hp: h.maxHp })));
    setProjectiles([]);
    setHitEnemyId(null);
    setActiveAttackHero(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wave, enemies]);

  // Sync upgraded hero stats / squad swaps smoothly
  useEffect(() => {
    setHeroStates((prev) =>
      heroes.map((h) => {
        const existing = prev.find((p) => p.id === h.id);
        return existing ? { ...h, hp: Math.min(h.maxHp, existing.hp), energy: existing.energy } : h;
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [squadKey]);

  const addFloat = (text: string, x: number, y: number, color: string, isCrit = false) => {
    const id = `${Date.now()}_${Math.random()}`;
    setFloatingTexts((prev) => [...prev.slice(-10), { id, text, x, y, color, isCrit }]);
    schedule(() => setFloatingTexts((prev) => prev.filter((t) => t.id !== id)), 820);
  };

  const addProjectile = (p: Omit<Projectile, 'id'>) => {
    const id = `${Date.now()}_${Math.random()}`;
    setProjectiles((prev) => [...prev.slice(-10), { ...p, id }]);
    schedule(() => setProjectiles((prev) => prev.filter((x) => x.id !== id)), 420);
  };

  const triggerShake = () => {
    if (!screenShake) return;
    setShaking(true);
    schedule(() => setShaking(false), 300);
  };

  const performHeroAttack = (heroIndex: number, isUlt = false) => {
    if (victoryTriggeredRef.current) return;
    const hero = heroStates[heroIndex];
    if (!hero || hero.hp <= 0) return;

    const livingEnemies = enemyStates.filter((e) => e.hp > 0);
    if (livingEnemies.length === 0) return;

    const target = livingEnemies[Math.floor(Math.random() * livingEnemies.length)];
    const targetPosIdx = Math.max(0, enemyStates.findIndex((e) => e.id === target.id));
    const hPos = HERO_POSITIONS[heroIndex] || HERO_POSITIONS[0];
    const posList = enemies.some((e) => e.isBoss) ? BOSS_POSITIONS : ENEMY_POSITIONS;
    const ePos = posList[targetPosIdx] || posList[0];

    setActiveAttackHero(hero.id);
    setActiveAttackStyle(hero.attackStyle);
    schedule(() => setActiveAttackHero(null), 320);

    const fromX = hPos.left + 6;
    const fromY = 100 - hPos.bottom - 14;
    const toX = 100 - ePos.right - 5;
    const toY = 100 - ePos.bottom - 14;

    // Distinct per-hero VFX and sound
    if (isUlt) {
      soundManager.playSummon();
      triggerShake();
      addProjectile({ fromX, fromY, toX, toY, kind: 'ult' });
    } else if (hero.attackStyle === 'frost_beam') {
      soundManager.playFrost();
      addProjectile({ fromX, fromY, toX, toY, kind: 'frost_beam' });
    } else if (hero.attackStyle === 'frost_slash') {
      soundManager.playFrost();
      addProjectile({ fromX, fromY, toX, toY, kind: 'frost_slash' });
    } else if (hero.attackStyle === 'gauntlet') {
      soundManager.playPunch();
      triggerShake();
      addProjectile({ fromX, fromY, toX, toY, kind: 'gauntlet' });
    } else if (hero.attackStyle === 'bullet_volley') {
      soundManager.playSlash();
      addProjectile({ fromX, fromY: fromY - 2, toX, toY: toY - 3, kind: 'beam' });
      addProjectile({ fromX, fromY: fromY + 1, toX, toY: toY + 1, kind: 'beam' });
      addProjectile({ fromX, fromY: fromY + 4, toX, toY: toY + 4, kind: 'beam' });
    } else if (hero.attackStyle === 'bomb') {
      soundManager.playPunch();
      addProjectile({ fromX, fromY, toX, toY, kind: 'bomb' });
    } else if (hero.attackStyle === 'shadow_dash') {
      soundManager.playSlash();
      addProjectile({ fromX, fromY, toX, toY, kind: 'shadow_dash' });
    } else if (hero.attackStyle === 'shield_bash') {
      soundManager.playBell();
      addProjectile({ fromX, fromY, toX, toY, kind: 'slash' });
      // Knight heals the squad slightly on hit
      const healAmt = Math.round(hero.maxHp * 0.06);
      setHeroStates((prev) =>
        prev.map((h) => (h.hp > 0 ? { ...h, hp: Math.min(h.maxHp, h.hp + healAmt) } : h))
      );
      addFloat(`+${healAmt}`, fromX, fromY - 6, '#86efac', false);
      addProjectile({ fromX: fromX - 4, fromY, toX: fromX + 4, toY: fromY, kind: 'heal' });
    } else {
      soundManager.playSlash();
      addProjectile({ fromX, fromY, toX, toY, kind: 'slash' });
    }

    const baseAtk = isUlt ? hero.atk * 2.55 : hero.atk * 1.12;
    const { damage, isCrit } = calculateAttackDamage(
      baseAtk,
      18,
      isUlt ? 0.52 : 0.25,
      Math.random(),
      Math.random()
    );

    if (isCrit && !isUlt) triggerShake();

    const affectedIds = isUlt ? livingEnemies.map((e) => e.id) : [target.id];

    setHitEnemyId(target.id);
    schedule(() => setHitEnemyId(null), 240);

    setEnemyStates((prev) => {
      const updated = prev.map((e) =>
        affectedIds.includes(e.id) ? { ...e, hp: Math.max(0, e.hp - damage) } : e
      );
      const allDead = updated.every((e) => e.hp <= 0);
      if (allDead && !victoryTriggeredRef.current) {
        victoryTriggeredRef.current = true;
        soundManager.playVictory();
        schedule(() => onVictory(), 460);
      }
      return updated;
    });

    if (isUlt) {
      addFloat(`${hero.skillName}!`, 50, 22, '#bae6fd', true);
      livingEnemies.forEach((e, idx) => {
        const p = posList[idx] || posList[0];
        addFloat(`${damage}!`, 100 - p.right - 4, 100 - p.bottom - 22, '#fef08a', true);
      });
    } else {
      const color =
        isCrit
          ? '#fde047'
          : hero.attackStyle === 'frost_beam' || hero.attackStyle === 'frost_slash'
          ? '#7dd3fc'
          : hero.attackStyle === 'shadow_dash'
          ? '#d8b4fe'
          : '#f8fafc';
      addFloat(isCrit ? `${damage}!` : `${damage}`, toX, toY - 6, color, isCrit);
    }

    setHeroStates((prev) =>
      prev.map((h) =>
        h.id === hero.id
          ? { ...h, energy: isUlt ? 0 : Math.min(h.maxEnergy, h.energy + 25) }
          : h
      )
    );
  };

  // Main combat loop
  useEffect(() => {
    if (isPaused || !autoMode) return;

    const intervalMs = Math.max(320, Math.round(980 / speed));
    const timer = window.setInterval(() => {
      if (victoryTriggeredRef.current) return;
      const aliveHeroes = heroStates.filter((h) => h.hp > 0);
      const aliveEnemies = enemyStates.filter((e) => e.hp > 0);
      if (aliveHeroes.length === 0 || aliveEnemies.length === 0) return;

      const idx = turnRef.current % heroStates.length;
      turnRef.current += 1;

      const actor = heroStates[idx];
      if (actor && actor.hp > 0) {
        performHeroAttack(idx, actor.energy >= actor.maxEnergy);
      }

      // Periodic enemy counterattack
      if (turnRef.current % 3 === 0) {
        const attacker = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
        const victimIdx = Math.floor(Math.random() * heroStates.length);
        const victim = heroStates[victimIdx];
        if (attacker && victim) {
          const { damage } = calculateAttackDamage(
            attacker.atk * 0.55,
            victim.def,
            0.08,
            Math.random(),
            Math.random()
          );
          const pos = HERO_POSITIONS[victimIdx] || HERO_POSITIONS[0];
          setHeroStates((prev) =>
            prev.map((h) =>
              h.id === victim.id ? { ...h, hp: Math.max(Math.round(h.maxHp * 0.14), h.hp - damage) } : h
            )
          );
          addFloat(`-${damage}`, pos.left + 6, 100 - pos.bottom - 20, '#fda4af', false);
        }
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused, autoMode, speed, heroStates, enemyStates]);

  const handleTreeClick = () => {
    soundManager.playBell();
    setTreeBounce(true);
    schedule(() => setTreeBounce(false), 320);
    onTreeClick();
    addFloat('+150', 6, 56, '#fde047', true);
  };

  const bgSrc = arenaTheme === 'winter' ? BG_WINTER_FESTIVAL : BATTLE_BG_SHRINE;
  const posList = enemies.some((e) => e.isBoss) ? BOSS_POSITIONS : ENEMY_POSITIONS;

  return (
    <div
      className={`flex-1 flex flex-col relative overflow-hidden isolate bg-[#0a1322] ${
        shaking ? 'animate-screen-shake' : ''
      }`}
    >
      {/* Battle Stage */}
      <div className="relative flex-1 overflow-hidden">
        {/* Background */}
        <img
          src={bgSrc}
          alt={arenaTheme === 'winter' ? 'Площадь зимнего фестиваля' : 'Ночной храм'}
          className="absolute inset-0 w-full h-full object-cover object-center pixelated select-none pointer-events-none"
        />
        {/* Subtle readability vignette at bottom & top */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              arenaTheme === 'winter'
                ? 'linear-gradient(180deg, rgba(8,18,34,0.45) 0%, rgba(8,18,34,0.06) 45%, rgba(7,14,26,0.52) 100%)'
                : 'linear-gradient(180deg, rgba(20,9,24,0.4) 0%, rgba(20,9,24,0.08) 50%, rgba(14,7,18,0.58) 100%)',
          }}
        />

        {/* Crisp Pixel Snowfall */}
        <SnowOverlay density={snowDensity} />

        {/* Top Battle Controls */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2">
          <button
            onClick={() => {
              soundManager.playClick();
              setIsPaused((p) => !p);
            }}
            className={`frost-btn px-4 py-1.5 flex items-center gap-1.5 font-heading font-bold text-sm cursor-pointer ${
              isPaused ? 'bg-[#e5a93c] text-[#09111e]' : 'bg-[#1a304d] text-white'
            }`}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            <span>{isPaused ? 'ПРОДОЛЖИТЬ' : 'ПАУЗА'}</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1));
            }}
            className="frost-btn bg-[#0284c7] px-4 py-1.5 flex items-center gap-1.5 font-heading font-bold text-sm text-white cursor-pointer tabular-nums"
          >
            <FastForward className="w-4 h-4" />
            <span>{speed}x</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setAutoMode((a) => !a);
            }}
            className={`frost-btn px-4 py-1.5 flex items-center gap-1.5 font-heading font-bold text-sm cursor-pointer ${
              autoMode ? 'bg-[#16a34a] text-white' : 'bg-[#2a3b52] text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{autoMode ? 'Автоматический' : 'Ручной'}</span>
          </button>
        </div>

        {/* Left Interactive New Year Decorations (Winter Arena) */}
        {arenaTheme === 'winter' && (
          <div className="absolute left-2 bottom-[2%] z-20 flex items-end gap-1 pointer-events-none">
            <button
              onClick={handleTreeClick}
              title="Нажми на ёлку за праздничным бонусом"
              aria-label="Новогодняя ёлка — бонус золота"
              className={`pointer-events-auto cursor-pointer transition-transform ${
                treeBounce ? 'scale-110 -translate-y-1' : 'hover:scale-105'
              }`}
            >
              <PixelChristmasTree size={92} />
            </button>
            <div className="hidden md:block -ml-4 mb-1">
              <PixelSnowman size={52} />
            </div>
          </div>
        )}

        {/* Right Event Callout (Festive New Year Button) */}
        <div className="absolute right-3 bottom-4 z-40 flex flex-col items-end gap-2">
          <button
            onClick={() => {
              soundManager.playBell();
              onOpenEvent();
            }}
            className="frost-panel-amber bg-[#11243b]/95 hover:bg-[#193352] px-3 py-2 flex flex-col items-center gap-1 cursor-pointer transition-transform hover:scale-105"
          >
            <div className="flex items-center gap-1">
              <PixelOrnament color="red" size={14} />
              <span className="text-[10px] font-bold text-amber-300 whitespace-nowrap">Новый год</span>
              <PixelOrnament color="gold" size={14} />
            </div>
            <PixelGiftBox size={38} />
            <span className="font-heading font-bold text-sm text-white leading-none">Пикселмас</span>
            <span className="text-[9px] font-pixel text-rose-300">ПОДАРОК!</span>
          </button>
        </div>

        {/* Heroes Formation (Grounded on cobblestone plaza) */}
        {heroStates.map((hero, idx) => {
          const pos = HERO_POSITIONS[idx] || HERO_POSITIONS[0];
          const isAttacking = activeAttackHero === hero.id;
          const hpPct = Math.max(0, Math.min(100, (hero.hp / hero.maxHp) * 100));
          const idleClass = getIdleClass(hero.attackStyle);
          const attackClass = getAttackAnimClass(activeAttackStyle);

          return (
            <div
              key={hero.id}
              onClick={() => {
                if (!autoMode || hero.energy >= hero.maxEnergy) {
                  performHeroAttack(idx, hero.energy >= hero.maxEnergy);
                }
              }}
              style={{
                left: `${pos.left}%`,
                bottom: `${pos.bottom}%`,
                zIndex: 25 - Math.round(pos.bottom),
              }}
              className="absolute flex flex-col items-center cursor-pointer select-none"
            >
              {/* HP Bar */}
              <div className="mb-1 flex items-center gap-1">
                <PixelElementIcon element={hero.element} size={13} />
                <div className="w-16 h-2.5 bg-[#07101d] border border-[#07101d] p-[1px]">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-lime-300 transition-all duration-150"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
              </div>
              <span className="text-[9px] font-pixel text-white pixel-text-shadow tabular-nums mb-0.5 leading-none">
                {hero.hp}
              </span>

              {/* Sprite with unique per-hero idle/attack animation */}
              <div className={isAttacking ? attackClass : idleClass}>
                <HeroSprite spriteKey={hero.spriteKey} name={hero.name} size={118} />
              </div>
              {/* Ground contact shadow */}
              <div className="w-16 h-3 -mt-3 rounded-full bg-[#040a14]/65 blur-[2px] pointer-events-none" />
            </div>
          );
        })}

        {/* Enemies Formation */}
        {enemyStates.map((enemy, idx) => {
          if (enemy.hp <= 0) return null;
          const pos = posList[idx] || posList[0];
          const isHit = hitEnemyId === enemy.id;
          const hpPct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
          const spriteSize = enemy.isBoss ? 170 : 122;

          return (
            <div
              key={enemy.id}
              style={{
                right: `${pos.right}%`,
                bottom: `${pos.bottom}%`,
                zIndex: 25 - Math.round(pos.bottom),
              }}
              className="absolute flex flex-col items-center select-none pointer-events-none"
            >
              <div className="flex items-center gap-1 mb-0.5">
                {enemy.isBoss && <PixelSnowflake size={14} />}
                <span
                  className={`text-[10px] font-heading font-bold pixel-text-shadow whitespace-nowrap ${
                    enemy.isBoss ? 'text-cyan-200 text-sm' : 'text-rose-100'
                  }`}
                >
                  {enemy.name}
                </span>
              </div>
              <div className={`${enemy.isBoss ? 'w-28 h-3' : 'w-16 h-2.5'} bg-[#07101d] border border-[#07101d] p-[1px] mb-1`}>
                <div
                  className={`h-full transition-all duration-150 ${
                    enemy.isBoss
                      ? 'bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500'
                      : 'bg-gradient-to-r from-rose-600 to-orange-400'
                  }`}
                  style={{ width: `${hpPct}%` }}
                />
              </div>

              <div className={isHit ? 'animate-enemy-hit' : enemy.isBoss ? 'animate-idle-heavy' : 'animate-idle-bob'}>
                <EnemySprite spriteKey={enemy.spriteKey} name={enemy.name} size={spriteSize} />
              </div>
              <div
                className={`${
                  enemy.isBoss ? 'w-28 h-4' : 'w-16 h-3'
                } -mt-3 rounded-full bg-[#040a14]/70 blur-[2px]`}
              />
            </div>
          );
        })}

        {/* Combat Projectiles & Unique Skill VFX */}
        {projectiles.map((p) => {
          const dx = p.toX - p.fromX;
          const dist = Math.max(12, Math.abs(dx));

          if (p.kind === 'frost_beam') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.fromX}%`, top: `${p.fromY}%`, width: `${dist}%` }}
                className="absolute h-3 bg-gradient-to-r from-white via-cyan-300 to-sky-500 shadow-[0_0_16px_#67e8f9] animate-beam-shoot pointer-events-none z-30"
              />
            );
          }

          if (p.kind === 'beam') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.fromX}%`, top: `${p.fromY}%`, width: `${dist}%` }}
                className="absolute h-1.5 bg-gradient-to-r from-amber-100 via-yellow-300 to-orange-500 shadow-[0_0_8px_#facc15] animate-beam-shoot pointer-events-none z-30"
              />
            );
          }

          if (p.kind === 'frost_slash') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.toX}%`, top: `${p.toY - 4}%` }}
                className="absolute w-16 h-3 bg-gradient-to-r from-white via-sky-200 to-cyan-500 shadow-[0_0_14px_#38bdf8] animate-slash-flash pointer-events-none z-30"
              />
            );
          }

          if (p.kind === 'slash') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.toX}%`, top: `${p.toY - 3}%` }}
                className="absolute w-14 h-2.5 bg-gradient-to-r from-amber-100 via-orange-400 to-rose-500 shadow-[0_0_10px_#fb923c] animate-slash-flash pointer-events-none z-30"
              />
            );
          }

          if (p.kind === 'gauntlet') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.toX + 2}%`, top: `${p.toY + 2}%` }}
                className="absolute w-20 h-20 rounded-full border-4 border-amber-300 shadow-[0_0_20px_#f59e0b] animate-shock-ring pointer-events-none z-30"
              />
            );
          }

          if (p.kind === 'bomb') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.fromX}%`, top: `${p.fromY}%` }}
                className="absolute w-5 h-5 bg-amber-300 border-2 border-[#09111e] animate-bomb-arc pointer-events-none z-30"
              />
            );
          }

          if (p.kind === 'shadow_dash') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.toX}%`, top: `${p.toY - 6}%` }}
                className="absolute w-20 h-3 bg-gradient-to-r from-fuchsia-200 via-purple-400 to-indigo-700 shadow-[0_0_16px_#c084fc] animate-slash-flash pointer-events-none z-30"
              />
            );
          }

          if (p.kind === 'heal') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.fromX + 3}%`, top: `${p.fromY + 2}%` }}
                className="absolute w-16 h-16 rounded-full border-4 border-emerald-300 animate-shock-ring pointer-events-none z-30"
              />
            );
          }

          // Ultimate skill burst ring
          return (
            <div
              key={p.id}
              style={{ left: `${p.toX}%`, top: `${p.toY}%` }}
              className="absolute w-28 h-28 rounded-full border-[6px] border-cyan-200 bg-sky-400/20 shadow-[0_0_32px_#7dd3fc] animate-shock-ring pointer-events-none z-30"
            />
          );
        })}

        {/* Floating Damage / Bonus Numbers */}
        {floatingTexts.map((ft) => (
          <div
            key={ft.id}
            style={{
              left: `${ft.x}%`,
              top: `${ft.y}%`,
              color: ft.color,
            }}
            className={`absolute font-pixel pointer-events-none z-40 pixel-text-shadow animate-float-up whitespace-nowrap ${
              ft.isCrit ? 'text-sm md:text-base' : 'text-[11px]'
            }`}
          >
            {ft.text}
          </div>
        ))}
      </div>

      {/* Bottom Squad Bar */}
      <div className="bg-[#0b1524]/95 border-t-2 border-[#35547a] px-3 py-2 flex items-center gap-2.5 z-40 shrink-0 overflow-x-auto">
        <div className="flex-1 grid grid-cols-4 gap-2 min-w-[600px]">
          {heroStates.slice(0, 4).map((hero, idx) => {
            const hpPct = Math.max(0, Math.min(100, (hero.hp / hero.maxHp) * 100));
            const enPct = Math.max(0, Math.min(100, (hero.energy / hero.maxEnergy) * 100));
            const readyUlt = hero.energy >= hero.maxEnergy;

            return (
              <button
                key={hero.id}
                onClick={() => performHeroAttack(idx, readyUlt)}
                className={`p-1.5 flex items-center gap-2 text-left cursor-pointer transition-colors ${
                  readyUlt
                    ? 'frost-panel-amber bg-[#1c3350]'
                    : 'frost-panel bg-[#122236] hover:bg-[#192f4a]'
                }`}
              >
                <div className="w-12 h-12 bg-[#08101c] border-2 border-[#3b5e85] flex items-center justify-center shrink-0 overflow-hidden">
                  <HeroSprite spriteKey={hero.spriteKey} name={hero.name} size={46} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-heading font-bold text-xs text-white truncate">
                      {hero.name}
                    </span>
                    <span className="font-pixel text-[8px] text-sky-200 tabular-nums shrink-0">
                      Ур.{hero.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <PixelStar key={i} size={10} filled={i < hero.stars} />
                    ))}
                  </div>
                  <div className="w-full h-2 bg-[#07101d]">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-lime-300 transition-all duration-150"
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                  <div className="w-full h-1.5 bg-[#07101d]">
                    <div
                      className={`h-full transition-all duration-150 ${
                        readyUlt ? 'bg-amber-300' : 'bg-sky-400'
                      }`}
                      style={{ width: `${enPct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Summon CTA */}
        <button
          onClick={() => {
            soundManager.playClick();
            onOpenShop();
          }}
          className="frost-panel-amber frost-btn bg-gradient-to-b from-[#e5a93c] to-[#b45309] px-4 py-1.5 flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer"
        >
          <PixelSummonOrb size={28} />
          <span className="font-heading font-bold text-xs text-[#09111e] leading-none">
            Призвать
          </span>
        </button>
      </div>
    </div>
  );
};
