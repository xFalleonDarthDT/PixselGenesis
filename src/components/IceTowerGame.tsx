import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Snowflake, Swords, Gift, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { IceTowerState, HeroSpriteKey } from '../types';
import { BG_ICE_TOWER, TOWER_BARRIER_SPRITE, TOWER_BONFIRE_SPRITE, UI_CREST_MAP } from '../assets/sprites';
import {
  ICE_TOWER_MAX_FLOORS,
  ICE_TOWER_MILESTONE_FLOORS,
  getBonfireCost,
  getFrostResonancePct,
  getFrostbiteSlowPct,
  getIceTowerFloorEnemy,
  getIceTowerFloorReward,
  getThermalBarrierBonusPct,
  getThermalBarrierCost,
} from '../game/combat';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import {
  EnemySprite,
  HeroSprite,
  PixelDiamond,
  PixelIceCrystal,
  PixelSnowflake,
} from './PixelArt';

interface IceTowerGameProps {
  ice: number;
  squadPower: number;
  icePctBonus: number;
  featuredHeroKey: HeroSpriteKey;
  towerState: IceTowerState;
  onUpgradeBonfire: () => boolean;
  onUpgradeThermalBarrier: () => boolean;
  onSelectFloor: (floor: number) => void;
  onFloorCleared: (floor: number) => {
    ice: number;
    chestIce: number;
    snowflakes: number;
    diamonds: number;
    isChestFloor: boolean;
    isGrandChest: boolean;
  };
}

interface FloatingHit {
  id: number;
  text: string;
  color: string;
  x: number;
}

export const IceTowerGame: React.FC<IceTowerGameProps> = ({
  ice,
  squadPower,
  icePctBonus,
  featuredHeroKey,
  towerState,
  onUpgradeBonfire,
  onUpgradeThermalBarrier,
  onSelectFloor,
  onFloorCleared,
}) => {
  const floor = Math.max(1, Math.min(ICE_TOWER_MAX_FLOORS, towerState.currentFloor));
  const enemy = useMemo(() => getIceTowerFloorEnemy(floor), [floor]);
  const slowPct = getFrostbiteSlowPct(floor, towerState.bonfireLevel);
  const barrierBonusPct = getThermalBarrierBonusPct(towerState.thermalBarrierLevel);
  const bonfireCost = getBonfireCost(towerState.bonfireLevel);
  const barrierCost = getThermalBarrierCost(towerState.thermalBarrierLevel);
  const chestAlreadyClaimed = towerState.claimedChests.includes(floor);
  const previewReward = getIceTowerFloorReward(floor, icePctBonus, chestAlreadyClaimed);

  const [enemyHp, setEnemyHp] = useState(enemy.maxHp);
  const [autoBattle, setAutoBattle] = useState(true);
  const [enemyShake, setEnemyShake] = useState(false);
  const [heroAttacking, setHeroAttacking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [hits, setHits] = useState<FloatingHit[]>([]);
  const hitIdRef = useRef(0);
  const floorClearedLockRef = useRef(false);
  const enemyHpRef = useRef(enemy.maxHp);
  const advanceTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
    };
  }, []);

  // Reset enemy HP whenever floor changes
  useEffect(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    enemyHpRef.current = enemy.maxHp;
    setEnemyHp(enemy.maxHp);
    floorClearedLockRef.current = false;
  }, [enemy.id, enemy.maxHp]);

  // Event-only DPS scales smoothly with player's squadPower + Thermal Barrier upgrade
  const heroHitDamage = useMemo(() => {
    const baseFromSquad = Math.max(22, Math.round(Math.pow(Math.max(50, squadPower), 0.72) * 1.4));
    const withBarrier = baseFromSquad * (1 + barrierBonusPct / 100);
    return Math.max(12, Math.round(withBarrier));
  }, [squadPower, barrierBonusPct]);

  // Frostbite cold slows attack interval on higher floors unless warmed by Bonfire
  const attackIntervalMs = useMemo(() => {
    const baseMs = 680;
    return Math.round(baseMs / Math.max(0.28, 1 - slowPct / 100));
  }, [slowPct]);

  const spawnHit = useCallback((text: string, color: string) => {
    const id = ++hitIdRef.current;
    const x = 44 + Math.random() * 14;
    setHits((prev) => [...prev.slice(-6), { id, text, color, x }]);
    window.setTimeout(() => {
      if (mountedRef.current) {
        setHits((prev) => prev.filter((h) => h.id !== id));
      }
    }, 680);
  }, []);

  const performStrike = useCallback(
    (isManual: boolean) => {
      if (floorClearedLockRef.current) return;
      const dmg = Math.round(heroHitDamage * (isManual ? 1.15 : 1) * (0.9 + Math.random() * 0.22));
      setHeroAttacking(true);
      setEnemyShake(true);
      window.setTimeout(() => mountedRef.current && setHeroAttacking(false), 160);
      window.setTimeout(() => mountedRef.current && setEnemyShake(false), 150);
      spawnHit(`-${formatCompactNumber(dmg)}`, isManual ? '#fde047' : '#bae6fd');

      const nextHp = Math.max(0, enemyHpRef.current - dmg);
      enemyHpRef.current = nextHp;
      setEnemyHp(nextHp);

      if (nextHp === 0 && !floorClearedLockRef.current) {
        floorClearedLockRef.current = true;
        const reward = onFloorCleared(floor);
        if (reward.isChestFloor && reward.chestIce > 0) {
          soundManager.playVictory();
          setNotice(
            `${reward.isGrandChest ? 'ВЕЛИКИЙ СУНДУК' : 'СУНДУК МИНИ-БОССА'} (${floor} эт.): +${formatCompactNumber(
              reward.ice + reward.chestIce
            )} Льда, +${reward.snowflakes} снеж.${reward.diamonds > 0 ? `, +${reward.diamonds} алм.` : ''}!`
          );
        } else {
          soundManager.playCoinBurst();
          spawnHit(`+${reward.ice} Льда`, '#7dd3fc');
        }
        if (advanceTimerRef.current !== null) {
          window.clearTimeout(advanceTimerRef.current);
        }
        advanceTimerRef.current = window.setTimeout(() => {
          advanceTimerRef.current = null;
          if (!mountedRef.current) return;
          if (floor < ICE_TOWER_MAX_FLOORS) {
            onSelectFloor(floor + 1);
          } else {
            enemyHpRef.current = enemy.maxHp;
            setEnemyHp(enemy.maxHp);
            floorClearedLockRef.current = false;
          }
        }, 520);
      }
    },
    [heroHitDamage, spawnHit, onFloorCleared, floor, onSelectFloor, enemy.maxHp]
  );

  // Auto-attack loop slowed by Frostbite
  useEffect(() => {
    if (!autoBattle) return;
    const id = window.setInterval(() => {
      performStrike(false);
    }, attackIntervalMs);
    return () => window.clearInterval(id);
  }, [autoBattle, attackIntervalMs, performStrike]);

  const hpPct = Math.max(0, Math.min(100, (enemyHp / enemy.maxHp) * 100));
  const isBoss = enemy.isBoss;
  const maxSelectableFloor = Math.min(ICE_TOWER_MAX_FLOORS, Math.max(1, towerState.bestFloor));
  const resonancePct = getFrostResonancePct(towerState.bestFloor);

  return (
    <div className="flex flex-col gap-2 lg:gap-3 w-full">
      {/* Tower Resonance + 500-Floor Milestones Strip */}
      <div className="pixel-rpg-window p-2 lg:p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="pixel-rpg-box p-1 shrink-0 bg-[#0c1d34]">
            <img
              src={UI_CREST_MAP.iceTower}
              alt="Герб Ледяной Башни"
              className="w-10 h-10 lg:w-14 lg:h-14 object-contain pixelated"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-heading font-bold text-xs lg:text-base text-sky-100">
                Морозный резонанс: +{resonancePct}% к АТК отряда
              </span>
              <span className="pixel-rpg-box px-1.5 py-0.5 font-pixel text-[8px] lg:text-[9px] text-cyan-200 tabular-nums">
                +4% / 25 эт.
              </span>
            </div>
            <div className="text-[10px] lg:text-xs text-slate-300 mt-0.5">
              Рекорд: {towerState.bestFloor}/{ICE_TOWER_MAX_FLOORS} эт. · Каждый 50-й этаж — Архивладыка и Великий сундук
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 lg:gap-1.5">
          {ICE_TOWER_MILESTONE_FLOORS.map((m) => {
            const reached = towerState.bestFloor >= m;
            return (
              <button
                key={m}
                type="button"
                disabled={!reached}
                onClick={() => reached && onSelectFloor(m)}
                className={`px-1.5 lg:px-2 py-0.5 border text-[8px] lg:text-[10px] font-pixel tabular-nums transition-colors ${
                  reached
                    ? 'bg-cyan-700/90 border-cyan-300 text-white cursor-pointer hover:bg-cyan-600'
                    : 'bg-[#0b1322] border-slate-700 text-slate-500 cursor-default'
                }`}
              >
                {m} эт.
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Ice Tower Stage */}
      <div className="frost-panel border-sky-300/85 relative overflow-hidden bg-[#0a1830] min-h-[210px] lg:min-h-[290px] flex flex-col justify-between">
        <img
          src={BG_ICE_TOWER}
          alt="Ледяная башня"
          className="absolute inset-0 w-full h-full object-cover pixelated opacity-90 select-none pointer-events-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              slowPct > 25
                ? 'linear-gradient(180deg, rgba(14,116,144,0.34) 0%, rgba(8,24,48,0.22) 50%, rgba(6,16,36,0.82) 100%)'
                : 'linear-gradient(180deg, rgba(12,38,72,0.25) 0%, rgba(8,24,48,0.16) 50%, rgba(6,16,36,0.78) 100%)',
          }}
        />

        {/* Top HUD: Floor Selector + Frostbite Status + Auto toggle */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-1.5 px-2.5 lg:px-4 pt-2 lg:pt-3">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              disabled={floor <= 1}
              onClick={() => onSelectFloor(Math.max(1, floor - 10))}
              className="frost-btn bg-[#0f294a]/90 px-1.5 py-1 text-[9px] lg:text-[10px] font-pixel text-sky-100 disabled:opacity-40 cursor-pointer"
              aria-label="На 10 этажей назад"
            >
              -10
            </button>
            <button
              type="button"
              disabled={floor <= 1}
              onClick={() => onSelectFloor(floor - 1)}
              className="frost-btn bg-[#0f294a]/90 p-1 text-sky-100 disabled:opacity-40 cursor-pointer"
              aria-label="Предыдущий этаж"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <div className="bg-[#0b1f3a]/92 border-2 border-sky-300/80 px-2.5 py-0.5 flex items-center gap-1.5">
              <span className="font-pixel text-[9px] lg:text-xs text-sky-100 tabular-nums">
                ЭТАЖ {floor}/{ICE_TOWER_MAX_FLOORS}
              </span>
              {previewReward.isChestFloor && !chestAlreadyClaimed && (
                <Gift className="w-3.5 h-3.5 text-amber-300 animate-bounce" />
              )}
            </div>
            <button
              type="button"
              disabled={floor >= maxSelectableFloor}
              onClick={() => onSelectFloor(floor + 1)}
              className="frost-btn bg-[#0f294a]/90 p-1 text-sky-100 disabled:opacity-40 cursor-pointer"
              aria-label="Следующий этаж"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={floor >= maxSelectableFloor}
              onClick={() => onSelectFloor(Math.min(maxSelectableFloor, floor + 10))}
              className="frost-btn bg-[#0f294a]/90 px-1.5 py-1 text-[9px] lg:text-[10px] font-pixel text-sky-100 disabled:opacity-40 cursor-pointer"
              aria-label="На 10 этажей вперёд"
            >
              +10
            </button>
            <button
              type="button"
              disabled={floor >= maxSelectableFloor}
              onClick={() => onSelectFloor(maxSelectableFloor)}
              className="frost-btn bg-[#133a68]/95 px-1.5 py-1 text-[9px] lg:text-[10px] font-bold text-cyan-200 disabled:opacity-40 cursor-pointer"
              aria-label="Максимальный открытый этаж"
            >
              Макс
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Frostbite Indicator */}
            <div
              className={`px-2 py-0.5 border text-[9px] lg:text-xs font-bold flex items-center gap-1 tabular-nums ${
                slowPct > 0
                  ? 'bg-[#0c3a5c]/92 border-cyan-300 text-cyan-100'
                  : 'bg-[#1f3b22]/92 border-emerald-300 text-emerald-100'
              }`}
              title="Обморожение замедляет скорость атаки. Прокачивайте Костёр, чтобы согреться!"
            >
              <Snowflake className="w-3 h-3 text-cyan-300 shrink-0" />
              <span>{slowPct > 0 ? `Обморожение -${slowPct}% ск.` : 'Согрет! 0%'}</span>
            </div>

            <button
              type="button"
              onClick={() => setAutoBattle((v) => !v)}
              className={`frost-btn px-2 lg:px-2.5 py-0.5 text-[9px] lg:text-xs font-bold flex items-center gap-1 cursor-pointer ${
                autoBattle ? 'bg-emerald-600 text-white' : 'bg-[#252b3b] text-slate-200'
              }`}
            >
              {autoBattle ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{autoBattle ? 'Авто' : 'Пауза'}</span>
            </button>
          </div>
        </div>

        {/* Center Combat Stage */}
        <div className="relative z-10 flex items-end justify-around px-4 lg:px-14 py-2 lg:py-4 flex-1">
          {/* Hero + Active Campfire & Thermal Barrier Aura */}
          <div className="relative flex flex-col items-center">
            {towerState.bonfireLevel > 0 && (
              <img
                src={TOWER_BONFIRE_SPRITE}
                alt=""
                aria-hidden="true"
                className="absolute -left-9 lg:-left-14 bottom-4 w-10 h-10 lg:w-14 lg:h-14 object-contain pixelated drop-shadow-[0_0_12px_rgba(251,146,60,0.8)] pointer-events-none select-none"
              />
            )}
            {towerState.thermalBarrierLevel > 0 && (
              <img
                src={TOWER_BARRIER_SPRITE}
                alt=""
                aria-hidden="true"
                className="absolute -right-8 lg:-right-12 bottom-6 w-9 h-9 lg:w-12 lg:h-12 object-contain pixelated opacity-90 drop-shadow-[0_0_12px_rgba(56,189,248,0.8)] pointer-events-none select-none"
              />
            )}
            <div className={`transition-transform duration-150 ${heroAttacking ? 'translate-x-5 scale-105' : 'animate-idle-bob'}`}>
              <HeroSprite
                spriteKey={featuredHeroKey}
                name="Боец башни"
                size={128}
                className="!w-[82px] !h-[82px] lg:!w-[128px] lg:!h-[128px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
              />
            </div>
            <div className="mt-1 bg-[#0b1f3a]/88 border border-amber-300/75 px-2 py-0.5 text-[8px] lg:text-[10px] font-bold text-amber-200 flex items-center gap-1 tabular-nums">
              <Swords className="w-3 h-3" />
              <span>{formatCompactNumber(heroHitDamage)}/уд.</span>
            </div>
          </div>

          {/* Clickable Enemy / Boss */}
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              performStrike(true);
            }}
            className="relative flex flex-col items-center cursor-pointer group focus:outline-none"
            aria-label={`Атаковать ${enemy.name}`}
          >
            {/* Floating hits */}
            {hits.map((h) => (
              <span
                key={h.id}
                className="absolute -top-3 font-pixel text-[10px] lg:text-xs font-bold pixel-text-shadow pointer-events-none animate-bounce"
                style={{ left: `${h.x}%`, color: h.color }}
              >
                {h.text}
              </span>
            ))}

            <div className="w-28 lg:w-44 mb-1">
              <div className="flex items-center justify-between text-[8px] lg:text-[10px] font-bold text-white pixel-text-shadow mb-0.5">
                <span className="truncate max-w-[85px] lg:max-w-[130px]">{enemy.name}</span>
                {isBoss && (
                  <span className="bg-rose-600 text-white px-1 text-[7px] font-pixel">
                    {floor % 10 === 0 ? 'БОСС' : 'МИНИ'}
                  </span>
                )}
              </div>
              <div className="w-full h-2.5 lg:h-3 bg-[#09111e] border border-sky-200/80 p-[1px]">
                <div
                  className={`h-full transition-all duration-150 ${
                    isBoss ? 'bg-gradient-to-r from-rose-600 to-amber-400' : 'bg-gradient-to-r from-sky-400 to-cyan-200'
                  }`}
                  style={{ width: `${hpPct}%` }}
                />
              </div>
              <div className="text-center font-pixel text-[7.5px] lg:text-[9px] text-sky-100 mt-0.5 tabular-nums">
                {formatCompactNumber(enemyHp)} / {formatCompactNumber(enemy.maxHp)}
              </div>
            </div>

            <div className={`transition-transform duration-100 ${enemyShake ? '-translate-x-2 brightness-150' : 'group-hover:scale-105'}`}>
              <EnemySprite
                spriteKey={enemy.spriteKey}
                name={enemy.name}
                size={isBoss ? 148 : 118}
                className={
                  isBoss
                    ? '!w-[96px] !h-[96px] lg:!w-[148px] lg:!h-[148px] drop-shadow-[0_0_16px_rgba(56,189,248,0.65)]'
                    : '!w-[82px] !h-[82px] lg:!w-[118px] lg:!h-[118px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]'
                }
              />
            </div>
            <span className="text-[8px] lg:text-[10px] font-bold text-amber-200/95 pixel-text-shadow">
              Нажмите для удара (+15%)
            </span>
          </button>
        </div>

        {/* Bottom Reward Strip */}
        <div className="relative z-10 bg-[#08162c]/92 border-t border-sky-300/40 px-2.5 lg:px-4 py-1 lg:py-1.5 flex flex-wrap items-center justify-between gap-2 text-[9px] lg:text-xs tabular-nums">
          <div className="flex items-center gap-2.5 text-sky-100">
            <span className="flex items-center gap-1 font-bold">
              <PixelIceCrystal size={12} /> +{formatCompactNumber(previewReward.ice)} за победу
            </span>
            {previewReward.isChestFloor && !chestAlreadyClaimed ? (
              <span className="flex items-center gap-1 font-bold text-amber-200">
                <Gift className="w-3.5 h-3.5 text-amber-300" />
                Сундук: +{formatCompactNumber(previewReward.chestIce)} Льда
                {previewReward.diamonds > 0 && (
                  <span className="flex items-center gap-0.5 text-cyan-200 ml-1">
                    <PixelDiamond size={10} />+{previewReward.diamonds}
                  </span>
                )}
              </span>
            ) : (
              <span className="text-amber-200/90 font-bold">
                Сундук через {5 - ((floor - 1) % 5)} эт.
              </span>
            )}
          </div>
          <span className="flex items-center gap-1 text-cyan-200 font-bold">
            <PixelSnowflake size={11} /> Рекорд: {towerState.bestFloor} эт.
          </span>
        </div>
      </div>

      {notice && (
        <div className="bg-[#122b44] border-2 border-amber-300 px-3 py-1.5 text-[11px] lg:text-xs font-bold text-amber-100">
          {notice}
        </div>
      )}

      {/* Event-Only Warmth & Barrier Upgrades (for collected Ice!) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 lg:gap-3">
        {/* Bonfire Upgrade */}
        <div className="frost-panel border-amber-400/75 p-2.5 lg:p-3.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={TOWER_BONFIRE_SPRITE}
              alt="Костёр"
              className="w-12 h-12 lg:w-16 lg:h-16 object-contain pixelated shrink-0 drop-shadow-[0_0_12px_rgba(251,146,60,0.6)]"
            />
            <div className="min-w-0">
              <div className="font-heading font-bold text-sm lg:text-base text-amber-200 truncate">
                Костёр · Ур.{towerState.bonfireLevel}
              </div>
              <div className="text-[10px] lg:text-xs text-slate-200 leading-snug">
                Снимает обморожение (-6% замедления за ур. на время события)
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={ice < bonfireCost}
            onClick={() => {
              if (onUpgradeBonfire()) {
                soundManager.playBell();
                setNotice(`Костёр улучшен до ур.${towerState.bonfireLevel + 1}! Холод ослаб.`);
              } else {
                setNotice(`Нужно ${bonfireCost} Льда для улучшения Костра.`);
              }
            }}
            className={`frost-btn px-3 py-1.5 text-[10px] lg:text-xs font-bold flex items-center gap-1 shrink-0 tabular-nums cursor-pointer ${
              ice >= bonfireCost ? 'bg-amber-500 text-[#120b02]' : 'bg-[#2a2422] text-slate-400 cursor-not-allowed'
            }`}
          >
            <PixelIceCrystal size={12} />
            <span>{formatCompactNumber(bonfireCost)}</span>
          </button>
        </div>

        {/* Thermal Barrier Upgrade */}
        <div className="frost-panel border-cyan-400/75 p-2.5 lg:p-3.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={TOWER_BARRIER_SPRITE}
              alt="Тепловой барьер"
              className="w-12 h-12 lg:w-16 lg:h-16 object-contain pixelated shrink-0 drop-shadow-[0_0_12px_rgba(56,189,248,0.6)]"
            />
            <div className="min-w-0">
              <div className="font-heading font-bold text-sm lg:text-base text-cyan-200 truncate">
                Тепловой барьер · Ур.{towerState.thermalBarrierLevel}
              </div>
              <div className="text-[10px] lg:text-xs text-slate-200 leading-snug">
                +{barrierBonusPct}% урона в башне (+18% за ур. на время события)
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={ice < barrierCost}
            onClick={() => {
              if (onUpgradeThermalBarrier()) {
                soundManager.playBell();
                setNotice(`Тепловой барьер улучшен до ур.${towerState.thermalBarrierLevel + 1}!`);
              } else {
                setNotice(`Нужно ${barrierCost} Льда для улучшения Барьера.`);
              }
            }}
            className={`frost-btn px-3 py-1.5 text-[10px] lg:text-xs font-bold flex items-center gap-1 shrink-0 tabular-nums cursor-pointer ${
              ice >= barrierCost ? 'bg-cyan-500 text-[#071829]' : 'bg-[#1c2633] text-slate-400 cursor-not-allowed'
            }`}
          >
            <PixelIceCrystal size={12} />
            <span>{formatCompactNumber(barrierCost)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
