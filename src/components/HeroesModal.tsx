import React, { useState } from 'react';
import { Hero, Rarity } from '../types';
import { getAscendShardCost, getHeroUpgradeCost } from '../game/combat';
import { BASE_RARITY_ORDER, RARITY_META } from '../game/rarity';
import { soundManager } from '../utils/audio';
import {
  HeroSprite,
  PixelStar,
  PixelElementIcon,
  PixelCoin,
  PixelShield,
  PixelSword,
  PixelHeart,
  PixelBannerUsers,
} from './PixelArt';
import { Lock, ArrowUpCircle, Check, Sparkles } from 'lucide-react';

interface HeroesModalProps {
  heroes: Hero[];
  gold: number;
  onUpgradeHero: (heroId: string) => boolean;
  onAscendHero: (heroId: string) => boolean;
  onToggleSquad: (heroId: string) => void;
}

const ROLE_LABELS: Record<Hero['role'], string> = {
  warrior: 'Воин',
  mage: 'Маг',
  sniper: 'Стрелок',
  support: 'Поддержка',
  tank: 'Защитник',
};

const STYLE_LABELS: Record<Hero['attackStyle'], string> = {
  frost_slash: 'Морозный разрез',
  frost_beam: 'Луч сияния',
  gauntlet: 'Огненный кулак',
  bullet_volley: 'Залп пуль',
  slash: 'Пламенный клинок',
  shield_bash: 'Щит и лечение',
  bomb: 'Взрывные бомбы',
  shadow_dash: 'Теневой рывок',
  sakura_heal: 'Лепестки и хил',
  wind_arrow: 'Ветряные стрелы',
  lightning: 'Удар молнии',
  scythe_sweep: 'Алая коса',
  fireball: 'Огненный шар',
};

export const HeroesModal: React.FC<HeroesModalProps> = ({
  heroes,
  gold,
  onUpgradeHero,
  onAscendHero,
  onToggleSquad,
}) => {
  const [filter, setFilter] = useState<'all' | Rarity>('all');
  const squadCount = heroes.filter((h) => h.unlocked && h.inSquad).length;
  const unlockedCount = heroes.filter((h) => h.unlocked).length;

  const filteredHeroes = heroes
    .filter((h) => filter === 'all' || h.rarity === filter)
    .sort((a, b) => {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      if (a.inSquad !== b.inSquad) return a.inSquad ? -1 : 1;
      return RARITY_META[b.rarity].order - RARITY_META[a.rarity].order;
    });

  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#2a4365] pb-3">
        <div className="flex items-center gap-3">
          <PixelBannerUsers size={30} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Герои и отряд ({unlockedCount}/{heroes.length})
            </h2>
            <p className="text-xs text-sky-200/85">
              Цвет рамки показывает редкость. У каждого героя своя цена прокачки. В отряде: {squadCount}/4.
            </p>
          </div>
        </div>
        <div className="frost-panel bg-[#132236] px-3 py-1.5 flex items-center gap-2 text-xs font-pixel text-amber-200 tabular-nums">
          <PixelCoin size={16} />
          <span>{gold.toLocaleString()}</span>
        </div>
      </div>

      {/* Rarity filter pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`frost-btn px-3 py-1 text-xs font-bold cursor-pointer ${
            filter === 'all' ? 'bg-sky-600 text-white' : 'bg-[#172940] text-sky-100'
          }`}
        >
          Все ({heroes.length})
        </button>
        {BASE_RARITY_ORDER.map((r) => {
          const m = RARITY_META[r];
          const cnt = heroes.filter((h) => h.rarity === r).length;
          return (
            <button
              key={r}
              onClick={() => setFilter(r)}
              className={`border-2 ${m.borderClass} px-3 py-1 text-xs font-bold cursor-pointer transition-colors ${
                filter === r ? m.badgeClass : 'bg-[#111e30] ' + m.textClass
              }`}
            >
              {m.label} ({cnt})
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredHeroes.map((hero) => {
          const meta = RARITY_META[hero.rarity];
          const upgradeCost = getHeroUpgradeCost(hero.level, hero.rarity, hero.upgradeMultiplier);
          const canAfford = hero.unlocked && gold >= upgradeCost;
          const ascendCost = getAscendShardCost(hero.stars);
          const canAscend = hero.unlocked && hero.stars < 6 && hero.shards >= ascendCost;

          return (
            <div
              key={hero.id}
              className={`${meta.bgCardClass} border-2 ${meta.borderClass} p-4 flex flex-col gap-3`}
              style={hero.inSquad ? { boxShadow: meta.glowShadow } : undefined}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-20 h-20 bg-[#08101c] border-2 ${meta.borderClass} flex items-center justify-center shrink-0 relative overflow-hidden`}
                >
                  <HeroSprite
                    spriteKey={hero.spriteKey}
                    name={hero.name}
                    size={76}
                    className={hero.unlocked ? '' : 'brightness-90'}
                  />
                  {!hero.unlocked && (
                    <div className="absolute top-1 right-1 bg-[#060c18]/90 border border-white/25 p-1">
                      <Lock className="w-3.5 h-3.5 text-slate-200" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[9px] font-bold border px-1.5 py-0.5 ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                    <PixelElementIcon element={hero.element} size={15} />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-white truncate mt-1">
                    {hero.name}
                  </h3>
                  <div className="flex items-center gap-0.5 mt-0.5">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <PixelStar key={i} size={11} filled={i < hero.stars} />
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <span className="bg-[#0b1524] border border-white/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-100">
                      {ROLE_LABELS[hero.role]}
                    </span>
                    <span className={`bg-[#0b1524] border border-white/15 px-1.5 py-0.5 text-[10px] font-bold ${meta.textClass}`}>
                      {STYLE_LABELS[hero.attackStyle]}
                    </span>
                    <span className="font-pixel text-[9px] text-emerald-300 tabular-nums">
                      Ур.{hero.level}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 bg-[#08101c]/80 border border-white/10 p-2 text-xs tabular-nums">
                <div className="flex items-center gap-1.5">
                  <PixelHeart size={13} />
                  <span className="font-bold text-emerald-300">{hero.maxHp}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <PixelSword size={13} />
                  <span className="font-bold text-amber-300">{hero.atk}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <PixelShield size={13} />
                  <span className="font-bold text-sky-300">{hero.def}</span>
                </div>
              </div>

              {/* Ability & Shards */}
              <div className="bg-[#08101c]/65 border border-white/10 p-2.5 text-xs flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-heading font-bold ${meta.textClass}`}>{hero.skillName}</span>
                  {hero.unlocked && hero.stars < 6 && (
                    <span className="font-pixel text-[8px] text-cyan-200 tabular-nums">
                      ОСК: {hero.shards}/{ascendCost}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-sky-100/80 leading-snug">{hero.skillDescription}</p>
              </div>

              {/* Actions */}
              {hero.unlocked ? (
                <div className="flex flex-col gap-2 mt-auto">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        soundManager.playClick();
                        onToggleSquad(hero.id);
                      }}
                      disabled={!hero.inSquad && squadCount >= 4}
                      className={`frost-btn px-3 py-2 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                        hero.inSquad
                          ? 'bg-[#15803d] text-white'
                          : squadCount >= 4
                          ? 'bg-[#1d2c40] text-slate-400 cursor-not-allowed'
                          : 'bg-[#0284c7] text-white'
                      }`}
                    >
                      {hero.inSquad && <Check className="w-3.5 h-3.5" />}
                      <span>{hero.inSquad ? 'В отряде' : 'В отряд'}</span>
                    </button>

                    <button
                      disabled={!canAfford}
                      onClick={() => {
                        if (onUpgradeHero(hero.id)) soundManager.playSummon();
                      }}
                      className={`frost-btn flex-1 px-2.5 py-2 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer tabular-nums ${
                        canAfford
                          ? 'bg-[#e5a93c] text-[#09111e]'
                          : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <ArrowUpCircle className="w-3.5 h-3.5" />
                      <span>+{upgradeCost.toLocaleString()}</span>
                    </button>
                  </div>

                  {canAscend && (
                    <button
                      onClick={() => {
                        if (onAscendHero(hero.id)) soundManager.playVictory();
                      }}
                      className="frost-btn w-full py-1.5 bg-purple-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Вознести ({hero.stars} → {hero.stars + 1} зв.)</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-auto bg-[#08101c]/70 border border-white/15 py-2 px-3 text-center text-xs text-sky-200/80">
                  Выпадает из Сундука Героев в Магазине
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
