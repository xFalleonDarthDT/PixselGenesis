import React, { useState } from 'react';
import { Hero, Rarity } from '../types';
import { calculateSquadPower, getAscendShardCost, getHeroUpgradeCost } from '../game/combat';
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
  PixelBolt,
} from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';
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
  const [selectedId, setSelectedId] = useState<string>(heroes[0]?.id ?? '');

  const squadCount = heroes.filter((h) => h.unlocked && h.inSquad).length;
  const unlockedCount = heroes.filter((h) => h.unlocked).length;

  const filteredHeroes = heroes
    .filter((h) => filter === 'all' || h.rarity === filter)
    .sort((a, b) => {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      if (a.inSquad !== b.inSquad) return a.inSquad ? -1 : 1;
      return RARITY_META[b.rarity].order - RARITY_META[a.rarity].order;
    });

  const selectedHero =
    filteredHeroes.find((h) => h.id === selectedId) ?? filteredHeroes[0] ?? heroes[0];
  const selMeta = selectedHero ? RARITY_META[selectedHero.rarity] : RARITY_META.common;
  const selUpgradeCost = selectedHero
    ? getHeroUpgradeCost(selectedHero.level, selectedHero.rarity, selectedHero.upgradeMultiplier)
    : 0;
  const selCanAfford = Boolean(selectedHero && selectedHero.unlocked && gold >= selUpgradeCost);
  const selAscendCost = selectedHero ? getAscendShardCost(selectedHero.stars) : 20;
  const selCanAscend = Boolean(
    selectedHero && selectedHero.unlocked && selectedHero.stars < 6 && selectedHero.shards >= selAscendCost
  );
  const selPower = selectedHero ? calculateSquadPower([{ ...selectedHero, unlocked: true, inSquad: true }]) : 0;

  return (
    <ScreenBackdrop theme="citadel" className="p-3 sm:p-4 md:p-6 overflow-y-auto md:overflow-hidden gap-3 sm:gap-4">
      {/* Header */}
      <div className="frost-panel bg-[#173660]/88 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <PixelBannerUsers size={32} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Герои и отряд ({unlockedCount}/{heroes.length})
            </h2>
            <p className="text-xs text-sky-100">
              Нажмите на любого героя, чтобы посмотреть характеристики, пробуждение и прокачку справа. В отряде: {squadCount}/4.
            </p>
          </div>
        </div>
        <div className="frost-panel bg-[#1c4070] px-3 py-1.5 flex items-center gap-2 text-xs font-pixel text-amber-200 tabular-nums">
          <PixelCoin size={16} />
          <span>{gold.toLocaleString()}</span>
        </div>
      </div>

      {/* Rarity filter tabs */}
      <div className="flex flex-wrap gap-2 shrink-0">
        <button
          onClick={() => setFilter('all')}
          className={`frost-btn px-3 py-1 text-xs font-bold cursor-pointer ${
            filter === 'all' ? 'bg-sky-500 text-white' : 'bg-[#1a3a66]/92 text-sky-50'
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
                filter === r ? m.badgeClass : 'bg-[#17345e]/92 ' + m.textClass
              }`}
            >
              {m.label} ({cnt})
            </button>
          );
        })}
      </div>

      {/* Master-Detail Split Layout */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 md:overflow-hidden md:min-h-0">
        {/* Left: Scrollable Roster Cards */}
        <div className="flex-1 md:overflow-y-auto pr-1 min-h-[260px] md:min-h-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-3 pb-2">
            {filteredHeroes.map((hero) => {
              const meta = RARITY_META[hero.rarity];
              const isSelected = selectedHero?.id === hero.id;
              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedId(hero.id);
                  }}
                  className={`${meta.bgCardClass} border-2 ${
                    isSelected ? 'border-white ring-2 ring-sky-300/65' : meta.borderClass
                  } p-3.5 flex items-center gap-3 text-left cursor-pointer transition-all hover:brightness-110`}
                  style={hero.inSquad ? { boxShadow: meta.glowShadow } : undefined}
                >
                  <div
                    className={`w-20 h-20 bg-[#0f2442] border-2 ${meta.borderClass} flex items-center justify-center shrink-0 relative overflow-hidden`}
                  >
                    <HeroSprite
                      spriteKey={hero.spriteKey}
                      name={hero.name}
                      size={74}
                      className={hero.unlocked ? '' : 'brightness-90'}
                    />
                    {!hero.unlocked && (
                      <div className="absolute top-1 right-1 bg-[#0a192e]/90 border border-white/30 p-1">
                        <Lock className="w-3 h-3 text-slate-100" />
                      </div>
                    )}
                    {hero.inSquad && (
                      <div className="absolute bottom-0 inset-x-0 bg-emerald-500/95 text-[8px] font-pixel text-white text-center py-0.5">
                        В ОТРЯДЕ
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[9px] font-bold border px-1.5 py-0.5 ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                      <PixelElementIcon element={hero.element} size={14} />
                    </div>
                    <h3 className="font-heading font-bold text-base text-white truncate mt-1">
                      {hero.name}
                    </h3>
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <PixelStar key={i} size={10} filled={i < hero.stars} />
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-1.5 text-[11px] tabular-nums">
                      <span className="font-bold text-sky-200/85">{ROLE_LABELS[hero.role]}</span>
                      <span className="font-pixel text-[9px] text-amber-300">Ур.{hero.level}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Custom Alpine Frost-RPG Hero Detail Drawer */}
        {selectedHero && (
          <aside className="w-full md:w-[315px] lg:w-[350px] shrink-0 frost-panel bg-[#183763]/94 p-3.5 md:p-4 flex flex-col gap-3 md:overflow-y-auto">
            {/* Inspector Top Header */}
            <div className="flex items-start justify-between gap-2 border-b border-[#3c6ca1] pb-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-bold border px-1.5 py-0.5 ${selMeta.badgeClass}`}>
                    {selMeta.label}
                  </span>
                  <span className="text-[11px] font-bold text-sky-100">
                    {ROLE_LABELS[selectedHero.role]}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-2xl text-white leading-tight mt-1 truncate">
                  {selectedHero.name}
                </h3>
                <p className="text-xs text-sky-200">{selectedHero.title}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <PixelElementIcon element={selectedHero.element} size={18} />
                <span className="font-pixel text-[10px] text-emerald-300 tabular-nums">
                  Ур.{selectedHero.level}/{selectedHero.maxLevel}
                </span>
              </div>
            </div>

            {/* Animated Hero Showcase + Stats Side-by-Side */}
            <div className="grid grid-cols-12 gap-3 items-stretch">
              <div
                className={`col-span-5 bg-[#10294d] border-2 ${selMeta.borderClass} flex flex-col items-center justify-center p-2 relative overflow-hidden`}
                style={selectedHero.unlocked ? { boxShadow: selMeta.glowShadow } : undefined}
              >
                <div className="animate-idle-bob">
                  <HeroSprite
                    spriteKey={selectedHero.spriteKey}
                    name={selectedHero.name}
                    size={98}
                    className={selectedHero.unlocked ? '' : 'brightness-90'}
                  />
                </div>
                <div className="flex items-center gap-0.5 mt-1">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <PixelStar key={i} size={10} filled={i < selectedHero.stars} />
                  ))}
                </div>
              </div>

              <div className="col-span-7 flex flex-col gap-1.5 tabular-nums text-xs">
                <div className="bg-[#122b52] border border-[#4476ab] px-2.5 py-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sky-100">
                    <PixelHeart size={13} /> ОЗ
                  </span>
                  <span className="font-pixel text-[11px] text-emerald-300">{selectedHero.maxHp.toLocaleString()}</span>
                </div>
                <div className="bg-[#122b52] border border-[#4476ab] px-2.5 py-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sky-100">
                    <PixelSword size={13} /> АТК
                  </span>
                  <span className="font-pixel text-[11px] text-amber-300">{selectedHero.atk.toLocaleString()}</span>
                </div>
                <div className="bg-[#122b52] border border-[#4476ab] px-2.5 py-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sky-100">
                    <PixelShield size={13} /> ЗАЩ
                  </span>
                  <span className="font-pixel text-[11px] text-sky-300">{selectedHero.def.toLocaleString()}</span>
                </div>
                <div className="bg-[#122b52] border border-[#4476ab] px-2.5 py-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sky-100">
                    <PixelBolt size={13} /> МОЩЬ
                  </span>
                  <span className="font-pixel text-[11px] text-yellow-300">{selPower.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Skill & Combat Style Box */}
            <div className="bg-[#122b52] border border-[#4679b0] p-3 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className={`font-heading font-bold text-sm ${selMeta.textClass}`}>
                  Навык: {selectedHero.skillName}
                </span>
                <span className="text-[10px] font-bold text-sky-100">
                  {STYLE_LABELS[selectedHero.attackStyle]}
                </span>
              </div>
              <p className="text-xs text-sky-50/90 leading-relaxed">
                {selectedHero.skillDescription}
              </p>
            </div>

            {/* Awakening / Ascension Box */}
            <div className="bg-[#1b2957] border border-purple-400/60 p-3 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-heading font-bold text-purple-200">Пробуждение звёзд</span>
                <span className="font-pixel text-[9px] text-cyan-200 tabular-nums">
                  {selectedHero.stars < 6
                    ? `ОСК: ${selectedHero.shards}/${selAscendCost}`
                    : 'МАКС. ЗВЁЗД'}
                </span>
              </div>
              <div className="w-full h-2 bg-[#0c1d38] border border-[#3a5d8c]">
                <div
                  className="h-full bg-gradient-to-r from-purple-400 to-cyan-300 transition-all"
                  style={{
                    width: `${
                      selectedHero.stars >= 6
                        ? 100
                        : Math.min(100, Math.round((selectedHero.shards / selAscendCost) * 100))
                    }%`,
                  }}
                />
              </div>
              <span className="text-[11px] text-purple-100/90">
                Бонус вознесения: +25% ОЗ и +26% АТК за каждую звезду
              </span>
            </div>

            {/* Primary Actions */}
            {selectedHero.unlocked ? (
              <div className="flex flex-col gap-2 mt-auto pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      onToggleSquad(selectedHero.id);
                    }}
                    disabled={!selectedHero.inSquad && squadCount >= 4}
                    className={`frost-btn py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      selectedHero.inSquad
                        ? 'bg-[#16a34a] text-white'
                        : squadCount >= 4
                        ? 'bg-[#284770] text-slate-300 cursor-not-allowed'
                        : 'bg-[#0284c7] text-white'
                    }`}
                  >
                    {selectedHero.inSquad && <Check className="w-3.5 h-3.5" />}
                    <span>{selectedHero.inSquad ? 'В отряде' : 'В отряд'}</span>
                  </button>

                  <button
                    disabled={!selCanAfford}
                    onClick={() => {
                      if (onUpgradeHero(selectedHero.id)) soundManager.playSummon();
                    }}
                    className={`frost-btn py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer tabular-nums ${
                      selCanAfford
                        ? 'bg-[#e5a93c] text-[#09111e]'
                        : 'bg-[#284770] text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    <span>+{selUpgradeCost.toLocaleString()}</span>
                  </button>
                </div>

                {selCanAscend && (
                  <button
                    onClick={() => {
                      if (onAscendHero(selectedHero.id)) soundManager.playVictory();
                    }}
                    className="frost-btn w-full py-2 bg-purple-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Вознести ({selectedHero.stars} → {selectedHero.stars + 1} зв.)</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-auto bg-[#122b52] border border-[#4476ab] py-2.5 px-3 text-center text-xs text-sky-100">
                Выпадает при призыве героев в Магазине
              </div>
            )}
          </aside>
        )}
      </div>
    </ScreenBackdrop>
  );
};
