import React, { useEffect, useRef, useState } from 'react';
import { Hero, Enemy, FloatingText, Projectile } from '../types';
import { soundManager } from '../utils/audio';
import { calculateAttackDamage } from '../game/combat';
import { BATTLE_BG_SHRINE } from '../assets/sprites';
import {
  HeroSprite,
  EnemySprite,
  PixelStar,
  PixelElementIcon,
  PixelGiftBox,
  PixelSummonOrb,
  PixelBannerUsers,
  PixelBolt,
  PixelSword,
  PixelShield,
} from './PixelArt';
import { Play, Pause, FastForward } from 'lucide-react';

interface BattleArenaProps {
  heroes: Hero[];
  enemies: Enemy[];
  wave: number;
  onVictory: () => void;
  onOpenShop: () => void;
  onOpenEvent: () => void;
}

const HERO_POSITIONS = [
  { x: 34, bottom: 13 }, // Captain front-top on wooden floor
  { x: 26, bottom: 4 },  // Knight front-bottom on wooden floor
  { x: 20, bottom: 15 }, // Alchemist back-top on wooden floor
  { x: 13, bottom: 5 },  // Sniper back-bottom on wooden floor
  { x: 41, bottom: 9 },  // Kunoichi vanguard
];

const ENEMY_POSITIONS = [
  { x: 63, bottom: 6 },
  { x: 71, bottom: 15 },
  { x: 78, bottom: 5 },
];

export const BattleArena: React.FC<BattleArenaProps> = ({
  heroes,
  enemies,
  wave,
  onVictory,
  onOpenShop,
  onOpenEvent,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [isAuto, setIsAuto] = useState(true);

  const [heroHps, setHeroHps] = useState<Record<string, number>>({});
  const [heroEnergies, setHeroEnergies] = useState<Record<string, number>>({});
  const [enemyHps, setEnemyHps] = useState<Record<string, number>>({});
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [attackingHeroes, setAttackingHeroes] = useState<Record<string, number>>({});
  const [hitEnemies, setHitEnemies] = useState<Record<string, number>>({});
  const [bannerText, setBannerText] = useState<string | null>(null);

  const waveClearedRef = useRef(false);

  // Sync HPs when wave or heroes change
  useEffect(() => {
    waveClearedRef.current = false;
    const nextHeroHps: Record<string, number> = {};
    const nextHeroEnergies: Record<string, number> = {};
    heroes.forEach((h) => {
      nextHeroHps[h.id] = h.maxHp;
      nextHeroEnergies[h.id] = h.energy;
    });
    setHeroHps(nextHeroHps);
    setHeroEnergies(nextHeroEnergies);

    const nextEnemyHps: Record<string, number> = {};
    enemies.forEach((e) => {
      nextEnemyHps[e.id] = e.hp;
    });
    setEnemyHps(nextEnemyHps);
  }, [enemies, wave]);

  const spawnFloatingText = (text: string, x: number, y: number, color: string, isCrit?: boolean) => {
    const id = `${Date.now()}_${Math.random()}`;
    setFloatingTexts((prev) => [...prev.slice(-12), { id, text, x, y, color, isCrit }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
    }, 800);
  };

  const spawnProjectile = (fromX: number, fromY: number, toX: number, toY: number, kind: Projectile['kind']) => {
    const id = `${Date.now()}_${Math.random()}`;
    setProjectiles((prev) => [...prev.slice(-8), { id, fromX, fromY, toX, toY, kind }]);
    setTimeout(() => {
      setProjectiles((prev) => prev.filter((p) => p.id !== id));
    }, 420);
  };

  const triggerUltimate = (hero: Hero) => {
    const currentEnergy = heroEnergies[hero.id] ?? 0;
    if (currentEnergy < 100) return;

    soundManager.playSummon();
    setHeroEnergies((prev) => ({ ...prev, [hero.id]: 0 }));
    setAttackingHeroes((prev) => ({ ...prev, [hero.id]: Date.now() }));
    setBannerText(`${hero.name}: ${hero.skillName}!`);
    setTimeout(() => setBannerText(null), 1100);

    setEnemyHps((prev) => {
      const next = { ...prev };
      enemies.forEach((enemy, idx) => {
        const hp = next[enemy.id] ?? enemy.hp;
        if (hp <= 0) return;
        const dmg = Math.round(hero.atk * 2.8);
        next[enemy.id] = Math.max(0, hp - dmg);
        const pos = ENEMY_POSITIONS[idx % ENEMY_POSITIONS.length];
        spawnFloatingText(`${dmg}!`, pos.x, 100 - pos.bottom - 18, '#fde047', true);
        spawnProjectile(26, 66, pos.x, 100 - pos.bottom - 8, 'ult');
        setHitEnemies((p) => ({ ...p, [enemy.id]: Date.now() }));
      });
      return next;
    });
  };

  // Combat loop
  useEffect(() => {
    if (isPaused) return;
    const intervalMs = Math.max(260, Math.round(980 / speed));

    const timer = setInterval(() => {
      const liveEnemies = enemies.filter((e) => (enemyHps[e.id] ?? e.hp) > 0);
      if (liveEnemies.length === 0) {
        if (!waveClearedRef.current) {
          waveClearedRef.current = true;
          soundManager.playVictory();
          setBannerText(`ВОЛНА ${wave} ПРОЙДЕНА!`);
          setTimeout(() => {
            setBannerText(null);
            onVictory();
          }, 650);
        }
        return;
      }

      const liveHeroes = heroes.filter((h) => (heroHps[h.id] ?? h.maxHp) > 0);
      if (liveHeroes.length === 0) {
        // Recover squad gently on wipe so idle play never deadlocks
        const restored: Record<string, number> = {};
        heroes.forEach((h) => (restored[h.id] = h.maxHp));
        setHeroHps(restored);
        return;
      }

      // Pick 1–2 hero attackers per tick for snappy visual cadence
      const attackerIdx = Math.floor(Math.random() * liveHeroes.length);
      const attacker = liveHeroes[attackerIdx];
      const heroSlotIdx = heroes.findIndex((h) => h.id === attacker.id);
      const hPos = HERO_POSITIONS[heroSlotIdx % HERO_POSITIONS.length];

      const target = liveEnemies[Math.floor(Math.random() * liveEnemies.length)];
      const eSlotIdx = enemies.findIndex((e) => e.id === target.id);
      const ePos = ENEMY_POSITIONS[eSlotIdx % ENEMY_POSITIONS.length];

      // Auto-cast ultimate when ready
      if (isAuto && (heroEnergies[attacker.id] ?? 0) >= 100) {
        triggerUltimate(attacker);
        return;
      }

      const { damage, isCrit } = calculateAttackDamage(
        attacker.atk,
        15,
        0.28,
        Math.random(),
        Math.random()
      );

      setAttackingHeroes((prev) => ({ ...prev, [attacker.id]: Date.now() }));
      setHitEnemies((prev) => ({ ...prev, [target.id]: Date.now() }));
      soundManager.playSlash();

      if (attacker.role === 'sniper') {
        // Signature multi-beam golden volley like reference screenshot
        for (let b = 0; b < 3; b++) {
          setTimeout(() => {
            spawnProjectile(
              hPos.x + 6,
              100 - hPos.bottom - 10 + (b - 1) * 3.5,
              ePos.x - 2,
              100 - ePos.bottom - 9 + (b - 1) * 3,
              'beam'
            );
          }, b * 45);
        }
      } else if (attacker.role === 'mage') {
        spawnProjectile(hPos.x + 4, 100 - hPos.bottom - 10, ePos.x - 2, 100 - ePos.bottom - 8, 'bomb');
      } else {
        spawnProjectile(hPos.x + 8, 100 - hPos.bottom - 10, ePos.x - 2, 100 - ePos.bottom - 8, 'slash');
      }

      setEnemyHps((prev) => ({
        ...prev,
        [target.id]: Math.max(0, (prev[target.id] ?? target.hp) - damage),
      }));

      setHeroEnergies((prev) => ({
        ...prev,
        [attacker.id]: Math.min(100, (prev[attacker.id] ?? 0) + 18),
      }));

      spawnFloatingText(
        isCrit ? `${damage}!` : `${damage}`,
        ePos.x + (Math.random() * 4 - 2),
        100 - ePos.bottom - 16 - Math.random() * 5,
        isCrit ? '#fde047' : '#ffffff',
        isCrit
      );

      // Enemy counter attack
      const enemyAttacker = liveEnemies[Math.floor(Math.random() * liveEnemies.length)];
      const heroTarget = liveHeroes[Math.floor(Math.random() * liveHeroes.length)];
      if (Math.random() < 0.6) {
        const { damage: eDmg } = calculateAttackDamage(
          enemyAttacker.atk,
          heroTarget.def,
          0.1,
          Math.random(),
          Math.random()
        );
        const htIdx = heroes.findIndex((h) => h.id === heroTarget.id);
        const htPos = HERO_POSITIONS[htIdx % HERO_POSITIONS.length];
        setHeroHps((prev) => ({
          ...prev,
          [heroTarget.id]: Math.max(0, (prev[heroTarget.id] ?? heroTarget.maxHp) - eDmg),
        }));
        spawnFloatingText(
          `-${eDmg}`,
          htPos.x + (Math.random() * 4 - 2),
          100 - htPos.bottom - 15,
          '#fb7185',
          false
        );
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPaused, speed, isAuto, heroes, enemies, heroHps, enemyHps, heroEnergies, wave]);

  const squadCards = heroes.slice(0, 4);

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden bg-[#12091c]">
      {/* Main Full-Bleed Shrine Battle Stage */}
      <div className="relative flex-1 overflow-hidden">
        {/* Generated Pixel-Art Night Shrine Courtyard Background */}
        <img
          src={BATTLE_BG_SHRINE}
          alt="Ночной храм"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-bottom pixelated select-none pointer-events-none"
        />
        {/* Subtle warm lantern shimmer + bottom readability gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#130722]/45 via-transparent to-[#0b0514]/45 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,190,92,0.08),transparent_55%)] animate-lantern pointer-events-none" />

        {/* Top Battle Controls Bar (centered like reference) */}
        <div className="relative z-20 flex items-center justify-center gap-2 pt-3 px-4">
          <button
            onClick={() => {
              soundManager.playClick();
              setIsPaused((p) => !p);
            }}
            className={`pixel-btn px-5 py-1.5 font-pixel text-[11px] flex items-center gap-2 cursor-pointer ${
              isPaused
                ? 'bg-gradient-to-b from-[#eab308] to-[#b45309] text-[#0b0514]'
                : 'bg-gradient-to-b from-[#7c52b8] to-[#4e2d7f] text-white pixel-text-shadow'
            }`}
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? 'ИГРАТЬ' : 'ПАУЗА'}</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1));
            }}
            className="pixel-btn bg-gradient-to-b from-[#2f80c4] to-[#1d4e7a] px-5 py-1.5 font-pixel text-[11px] text-white pixel-text-shadow flex items-center gap-1.5 cursor-pointer tabular-nums"
            aria-label={`Скорость ${speed}x`}
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>{speed}x</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setIsAuto((prev) => !prev);
            }}
            className={`pixel-btn px-4 py-1.5 font-heading font-bold text-sm tracking-wide cursor-pointer ${
              isAuto
                ? 'bg-gradient-to-b from-[#2ca85c] to-[#196b38] text-white pixel-text-shadow'
                : 'bg-gradient-to-b from-[#475569] to-[#334155] text-slate-200'
            }`}
          >
            {isAuto ? 'Автоматический' : 'Ручной'}
          </button>
        </div>

        {/* Right Floating Players Widget */}
        <div className="hidden md:flex absolute top-3 right-3 z-20 pixel-panel-purple bg-[#26163e]/95 px-3 py-1.5 items-center gap-2.5">
          <PixelBannerUsers size={22} />
          <div className="flex flex-col leading-none">
            <span className="font-heading font-bold text-xs text-white tracking-wide">ИГРОКИ</span>
            <span className="text-[9px] text-purple-200">+0% Бонус друзей</span>
          </div>
          <div className="bg-[#3d2463] border-2 border-[#d4a644] px-2 py-0.5 font-pixel text-xs text-amber-200 tabular-nums">
            14
          </div>
        </div>

        {/* Event Banner Callout (Ultimate / Wave Clear) */}
        {bannerText && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <div className="pixel-panel bg-[#1e1033]/95 px-6 py-2 font-pixel text-xs md:text-sm text-[#ffd84d] pixel-text-shadow whitespace-nowrap">
              {bannerText}
            </div>
          </div>
        )}

        {/* Heroes On Stage (Real Transparent Pixel Sprites!) */}
        {heroes.map((hero, idx) => {
          const pos = HERO_POSITIONS[idx % HERO_POSITIONS.length];
          const currentHp = heroHps[hero.id] ?? hero.maxHp;
          const hpPct = Math.max(0, Math.min(100, (currentHp / hero.maxHp) * 100));
          const isAttacking = attackingHeroes[hero.id] && Date.now() - attackingHeroes[hero.id] < 320;
          const isDead = currentHp <= 0;

          return (
            <div
              key={hero.id}
              className={`absolute -translate-x-1/2 transition-opacity duration-300 ${
                isDead ? 'opacity-30 grayscale' : 'opacity-100'
              }`}
              style={{
                left: `${pos.x}%`,
                bottom: `${pos.bottom}%`,
                zIndex: Math.round(100 - pos.bottom),
              }}
            >
              {/* HP Bar + Element Icon */}
              <div className="flex items-center justify-center gap-1 mb-0.5">
                <PixelElementIcon element={hero.element} size={13} />
                <div className="relative w-16 h-3 bg-[#0b0514] border border-[#0b0514] p-[1px]">
                  <div
                    className="h-full bg-gradient-to-b from-[#4ade80] to-[#16a34a] transition-all duration-200"
                    style={{ width: `${hpPct}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center font-pixel text-[7px] text-white pixel-text-shadow tabular-nums leading-none">
                    {currentHp}
                  </span>
                </div>
              </div>

              {/* Character Sprite */}
              <div className={isAttacking ? 'animate-hero-lunge' : 'animate-idle-bob'}>
                <HeroSprite
                  spriteKey={hero.spriteKey}
                  name={hero.name}
                  size={hero.spriteKey === 'knight' ? 124 : 128}
                />
              </div>

              {/* Ground Contact Shadow */}
              <div className="w-16 h-2.5 bg-[#0b0514]/55 rounded-full mx-auto -mt-2 blur-[1px]" />
            </div>
          );
        })}

        {/* Enemies On Stage */}
        {enemies.map((enemy, idx) => {
          const pos = ENEMY_POSITIONS[idx % ENEMY_POSITIONS.length];
          const currentHp = enemyHps[enemy.id] ?? enemy.hp;
          const hpPct = Math.max(0, Math.min(100, (currentHp / enemy.maxHp) * 100));
          const isHit = hitEnemies[enemy.id] && Date.now() - hitEnemies[enemy.id] < 260;
          const isDead = currentHp <= 0;

          return (
            <div
              key={enemy.id}
              className={`absolute -translate-x-1/2 transition-all duration-300 ${
                isDead ? 'opacity-0 scale-75 pointer-events-none' : 'opacity-100'
              }`}
              style={{
                left: `${pos.x}%`,
                bottom: `${pos.bottom}%`,
                zIndex: Math.round(100 - pos.bottom),
              }}
            >
              {/* Enemy HP Bar */}
              <div className="flex items-center justify-center gap-1 mb-0.5">
                <div className="relative w-20 h-3 bg-[#0b0514] border border-[#0b0514] p-[1px]">
                  <div
                    className={`h-full transition-all duration-200 ${
                      enemy.isBoss
                        ? 'bg-gradient-to-b from-[#f43f5e] to-[#9f1239]'
                        : 'bg-gradient-to-b from-[#ef4444] to-[#991b1b]'
                    }`}
                    style={{ width: `${hpPct}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center font-pixel text-[7px] text-white pixel-text-shadow tabular-nums leading-none">
                    {currentHp}
                  </span>
                </div>
              </div>

              <div className={isHit ? 'animate-enemy-hit' : 'animate-idle-bob'}>
                <EnemySprite
                  spriteKey={enemy.spriteKey}
                  name={enemy.name}
                  size={enemy.isBoss ? 164 : 132}
                />
              </div>

              <div className="w-18 h-2.5 bg-[#0b0514]/55 rounded-full mx-auto -mt-2 blur-[1px]" />
            </div>
          );
        })}

        {/* Active Pixel Projectiles (Signature Golden Beams, Bombs, Slashes) */}
        {projectiles.map((proj) => {
          if (proj.kind === 'beam' || proj.kind === 'ult') {
            const widthPct = Math.max(12, proj.toX - proj.fromX);
            return (
              <div
                key={proj.id}
                className="absolute pointer-events-none animate-beam-shoot z-30"
                style={{
                  left: `${proj.fromX}%`,
                  top: `${proj.fromY}%`,
                  width: `${widthPct}%`,
                  height: proj.kind === 'ult' ? '14px' : '8px',
                }}
              >
                <div
                  className={`w-full h-full border-y-2 border-[#0b0514] ${
                    proj.kind === 'ult'
                      ? 'bg-gradient-to-r from-amber-300 via-yellow-100 to-orange-400 shadow-[0_0_16px_rgba(250,204,21,0.95)]'
                      : 'bg-gradient-to-r from-[#f59e0b] via-[#fde047] to-[#fef9c3] shadow-[0_0_10px_rgba(250,204,21,0.8)]'
                  }`}
                />
              </div>
            );
          }
          if (proj.kind === 'bomb') {
            return (
              <div
                key={proj.id}
                className="absolute w-4 h-4 bg-amber-400 border-2 border-[#0b0514] pointer-events-none animate-bomb-arc z-30"
                style={{ left: `${proj.fromX}%`, top: `${proj.fromY}%` }}
              />
            );
          }
          return (
            <div
              key={proj.id}
              className="absolute pointer-events-none animate-slash-flash z-30"
              style={{ left: `${proj.toX - 3}%`, top: `${proj.toY - 4}%` }}
            >
              <div className="w-16 h-2.5 bg-gradient-to-r from-transparent via-yellow-200 to-amber-400 border border-[#0b0514]" />
            </div>
          );
        })}

        {/* Floating Pixel Damage Numbers */}
        {floatingTexts.map((ft) => (
          <div
            key={ft.id}
            className={`absolute pointer-events-none z-40 font-pixel animate-float-up pixel-text-shadow tabular-nums ${
              ft.isCrit ? 'text-base md:text-lg' : 'text-xs md:text-sm'
            }`}
            style={{
              left: `${ft.x}%`,
              top: `${ft.y}%`,
              color: ft.color,
            }}
          >
            {ft.text}
          </div>
        ))}

        {/* Right Bottom Floating Event Banner (Пиксельмас) matching screenshot */}
        <button
          onClick={() => {
            soundManager.playClick();
            onOpenEvent();
          }}
          className="absolute right-3 bottom-3 z-20 pixel-btn bg-gradient-to-b from-[#38bdf8] to-[#0369a1] px-3 py-2 flex flex-col items-center gap-0.5 min-w-[116px] cursor-pointer"
          aria-label="Событие Пиксельмас"
        >
          <span className="text-[9px] font-bold text-yellow-200 leading-none">Осталось 4 дня</span>
          <PixelGiftBox size={38} />
          <span className="font-heading font-bold text-sm text-white pixel-text-shadow leading-none mt-0.5">
            Пиксельмас
          </span>
          <span className="text-[9px] font-bold text-rose-200 bg-[#0b0514]/50 px-1.5 py-0.5 mt-0.5">
            Ограничено!
          </span>
        </button>
      </div>

      {/* Bottom 4-Hero Squad Bar + Summon Button (Matches Reference Screenshot!) */}
      <div className="bg-[#12081f] border-t-4 border-[#0b0514] px-2.5 py-2 flex items-stretch gap-2 shrink-0 z-20 overflow-x-auto">
        <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-2 min-w-[520px]">
          {squadCards.map((hero) => {
            const currentHp = heroHps[hero.id] ?? hero.maxHp;
            const currentEnergy = heroEnergies[hero.id] ?? hero.energy;
            const hpPct = Math.max(0, Math.min(100, (currentHp / hero.maxHp) * 100));
            const canUlt = currentEnergy >= 100 && currentHp > 0;

            return (
              <button
                key={hero.id}
                onClick={() => {
                  if (canUlt) triggerUltimate(hero);
                  else soundManager.playClick();
                }}
                className={`flex items-center gap-2 p-1.5 text-left transition-transform cursor-pointer ${
                  canUlt
                    ? 'pixel-panel bg-gradient-to-b from-[#3d2266] to-[#23123d] ring-2 ring-yellow-300'
                    : 'pixel-panel-purple bg-gradient-to-b from-[#2b1a46] to-[#1a0f2e]'
                }`}
                aria-label={`${hero.name}, здоровье ${currentHp} из ${hero.maxHp}`}
              >
                {/* Pixel Portrait Frame */}
                <div className="w-[58px] h-[58px] bg-[#160c26] border-2 border-[#0b0514] flex items-center justify-center shrink-0 overflow-hidden">
                  <HeroSprite spriteKey={hero.spriteKey} name={hero.name} size={56} />
                </div>

                {/* Info Column */}
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-heading font-bold text-xs text-white truncate">
                      {hero.name}
                    </span>
                    <span className="text-[9px] font-pixel text-amber-200 shrink-0 tabular-nums">
                      Ур.{hero.level}
                    </span>
                  </div>

                  {/* Role + Element + Stars */}
                  <div className="flex items-center gap-1">
                    {hero.role === 'tank' ? (
                      <PixelShield size={12} />
                    ) : (
                      <PixelSword size={12} />
                    )}
                    <PixelElementIcon element={hero.element} size={12} />
                    <div className="flex items-center gap-[1px] ml-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <PixelStar key={i} size={10} filled={i < hero.stars} />
                      ))}
                    </div>
                  </div>

                  {/* HP Bar */}
                  <div className="relative w-full h-4 bg-[#0b0514] border border-[#0b0514] p-[1px]">
                    <div
                      className="h-full bg-gradient-to-r from-[#22c55e] to-[#4ade80] transition-all duration-200"
                      style={{ width: `${hpPct}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center font-pixel text-[8px] leading-none text-white pixel-text-shadow tabular-nums">
                      {currentHp} / {hero.maxHp}
                    </span>
                  </div>

                  {/* Energy / Ult Bar */}
                  <div className="relative w-full h-3 bg-[#0b0514] border border-[#0b0514] p-[1px]">
                    <div
                      className={`h-full transition-all duration-200 ${
                        canUlt
                          ? 'bg-gradient-to-r from-[#facc15] to-[#f97316]'
                          : 'bg-gradient-to-r from-[#0284c7] to-[#38bdf8]'
                      }`}
                      style={{ width: `${Math.min(100, currentEnergy)}%` }}
                    />
                    {canUlt && (
                      <span className="absolute inset-0 flex items-center justify-center gap-0.5 font-pixel text-[7px] leading-none text-[#0b0514] font-bold">
                        <PixelBolt size={9} />
                        УЛЬТА
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom-Right Summon Button */}
        <button
          onClick={() => {
            soundManager.playClick();
            onOpenShop();
          }}
          className="pixel-btn bg-gradient-to-b from-[#facc15] to-[#d97706] px-4 py-1.5 min-w-[118px] flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer"
          aria-label="Призвать героев"
        >
          <PixelSummonOrb size={36} />
          <span className="font-heading font-bold text-sm text-[#1e1033] leading-none">
            Призвать
          </span>
        </button>
      </div>
    </div>
  );
};
