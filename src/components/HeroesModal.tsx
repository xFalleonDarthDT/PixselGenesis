import React, { useState } from 'react';
import { Hero, Rarity } from '../types';
import { calculateSquadPower, getAscendShardCost, getHeroUpgradeCost } from '../game/combat';
import { BASE_RARITY_ORDER, RARITY_META } from '../game/rarity';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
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
import { HeroCardBackdrop } from './HeroCardBackdrop';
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
    <ScreenBackdrop theme="citadel" className="p-2 lg:p-5 overflow-hidden gap-2 lg:gap-3.5">
      {/* Header */}
      <div className="frost-panel bg-[#141722]/90 px-3 lg:px-4 py-2 lg:py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 lg:gap-3">
          <div className="scale-90 lg:scale-100 shrink-0">
            <PixelBannerUsers size={24} />
          </div>
          <div>
            <h2 className="font-heading font-bold text-sm lg:text-xl text-white pixel-text-shadow leading-tight">
              Герои и отряд ({unlockedCount}/{heroes.length})
            </h2>
            <p className="hidden lg:block text-[11px] text-slate-200">
              Нажмите на любого героя, чтобы посмотреть характеристики, пробуждение и прокачку справа. В отряде: {squadCount}/4.
            </p>
          </div>
          <span className="lg:hidden text-[10px] font-bold text-slate-200/90 ml-1">
            Отряд: {squadCount}/4
          </span>
        </div>
        <div className="frost-panel bg-[#1a1e2b] px-2.5 lg:px-3 py-1 lg:py-1.5 flex items-center gap-1.5 text-[11px] lg:text-xs font-pixel text-amber-200 tabular-nums">
          <PixelCoin size={14} />
          <span>{formatCompactNumber(gold)}</span>
        </div>
      </div>

      {/* Rarity filter tabs */}
      <div className="flex flex-wrap gap-1 lg:gap-2 shrink-0">
        <button
          onClick={() => setFilter('all')}
          className={`frost-btn px-2 lg:px-3 py-0.5 lg:py-1 text-[10px] lg:text-xs font-bold cursor-pointer ${
            filter === 'all' ? 'bg-[#d97706] text-white' : 'bg-[#1a1e2b]/92 text-slate-100'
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
              className={`border-2 ${m.borderClass} px-2 lg:px-3 py-0.5 lg:py-1 text-[10px] lg:text-xs font-bold cursor-pointer transition-colors ${
                filter === r ? m.badgeClass : 'bg-[#141722]/92 ' + m.textClass
              }`}
            >
              {m.label} ({cnt})
            </button>
          );
        })}
      </div>

      {/* Master-Detail Split Layout (always horizontal on landscape phones and desktop) */}
      <div className="flex-1 flex flex-row gap-2 lg:gap-4 overflow-hidden min-h-0">
        {/* Left: Scrollable Roster Cards */}
        <div className="flex-1 overflow-y-auto pr-1 min-h-0">
          <div className="grid grid-cols-2 lg:grid-cols-2 2xl:grid-cols-3 gap-1.5 lg:gap-3 pb-2">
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
                  } p-1.5 lg:p-3.5 flex items-center gap-1.5 lg:gap-3 text-left cursor-pointer transition-all hover:brightness-110`}
                  style={hero.inSquad ? { boxShadow: meta.glowShadow } : undefined}
                >
                  <div
                    className={`w-11 h-11 lg:w-20 lg:h-20 border-2 ${meta.borderClass} flex items-center justify-center shrink-0 relative overflow-hidden`}
                  >
                    <HeroCardBackdrop spriteKey={hero.spriteKey} rarity={hero.rarity} compact />
                    <HeroSprite
                      spriteKey={hero.spriteKey}
                      name={hero.name}
                      size={64}
                      className={`relative z-10 !w-10 !h-10 lg:!w-16 lg:!h-16 ${hero.unlocked ? '' : 'brightness-90'}`}
                    />
                    {!hero.unlocked && (
                      <div className="absolute top-0.5 right-0.5 z-20 bg-[#0a192e]/90 border border-white/30 p-0.5">
                        <Lock className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-slate-100" />
                      </div>
                    )}
                    {hero.inSquad && (
                      <div className="absolute bottom-0 inset-x-0 z-20 bg-emerald-500/95 text-[6px] lg:text-[8px] font-pixel text-white text-center py-0.5">
                        В ОТРЯДЕ
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[8px] lg:text-[9px] font-bold border px-1 lg:px-1.5 py-0.5 ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                      <PixelElementIcon element={hero.element} size={12} />
                    </div>
                    <h3 className="font-heading font-bold text-xs lg:text-base text-white truncate mt-0.5 lg:mt-1">
                      {hero.name}
                    </h3>
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <PixelStar key={i} size={9} filled={i < hero.stars} />
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-1 lg:gap-2 mt-1 text-[9px] lg:text-[11px] tabular-nums">
                      <span className="font-bold text-sky-200/85 truncate">{ROLE_LABELS[hero.role]}</span>
                      <span className="font-pixel text-[8px] lg:text-[9px] text-amber-300 shrink-0">Ур.{hero.level}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Custom Alpine Frost-RPG Hero Detail Drawer */}
        {selectedHero && (
          <aside className="w-[235px] lg:w-[350px] shrink-0 frost-panel bg-[#151824]/92 p-2 lg:p-4 flex flex-col gap-1.5 lg:gap-3 overflow-y-auto min-h-0">
            {/* Inspector Top Header */}
            <div className="flex items-start justify-between gap-2 border-b border-[#3d4658] pb-1.5 lg:pb-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`text-[8px] lg:text-[9px] font-bold border px-1.5 py-0.5 ${selMeta.badgeClass}`}>
                    {selMeta.label}
                  </span>
                  <span className="text-[10px] lg:text-[11px] font-bold text-slate-200">
                    {ROLE_LABELS[selectedHero.role]}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-base lg:text-2xl text-white leading-tight mt-0.5 truncate">
                  {selectedHero.name}
                </h3>
                <p className="hidden lg:block text-xs text-slate-300 truncate">{selectedHero.title}</p>
              </div>
              <div className="flex flex-col items-end gap-0.5 lg:gap-1 shrink-0">
                <PixelElementIcon element={selectedHero.element} size={15} />
                <span className="font-pixel text-[8px] lg:text-[10px] text-emerald-300 tabular-nums">
                  Ур.{selectedHero.level}/{selectedHero.maxLevel}
                </span>
              </div>
            </div>

            {/* Animated Hero Showcase with Unique Character Backdrop + Stats Side-by-Side */}
            <div className="grid grid-cols-12 gap-1.5 lg:gap-3 items-stretch">
              <div
                className={`col-span-5 border-2 ${selMeta.borderClass} flex flex-col items-center justify-center p-1 lg:p-2 relative overflow-hidden min-h-[96px] lg:min-h-[142px]`}
                style={selectedHero.unlocked ? { boxShadow: selMeta.glowShadow } : undefined}
              >
                <HeroCardBackdrop spriteKey={selectedHero.spriteKey} rarity={selectedHero.rarity} />
                <div className="relative z-10 animate-idle-bob">
                  <HeroSprite
                    spriteKey={selectedHero.spriteKey}
                    name={selectedHero.name}
                    size={98}
                    className={`max-w-[72px] max-h-[72px] lg:max-w-[104px] lg:max-h-[104px] ${selectedHero.unlocked ? '' : 'brightness-90'}`}
                  />
                </div>
                <div className="relative z-10 flex items-center gap-0.5 mt-0.5 lg:mt-1">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <PixelStar key={i} size={8} filled={i < selectedHero.stars} />
                  ))}
                </div>
              </div>

              <div className="col-span-7 flex flex-col gap-1 lg:gap-1.5 tabular-nums text-[10px] lg:text-xs">
                <div className="bg-[#0e1118] border border-[#3d4658] px-2 lg:px-2.5 py-1 lg:py-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-slate-200">
                    <PixelHeart size={12} /> ХП
                  </span>
                  <span className="font-pixel text-[9px] lg:text-[11px] text-emerald-300">{formatCompactNumber(selectedHero.maxHp)}</span>
                </div>
                <div className="bg-[#0e1118] border border-[#3d4658] px-2 lg:px-2.5 py-1 lg:py-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-slate-200">
                    <PixelSword size={12} /> АТК
                  </span>
                  <span className="font-pixel text-[9px] lg:text-[11px] text-amber-300">{formatCompactNumber(selectedHero.atk)}</span>
                </div>
                <div className="bg-[#0e1118] border border-[#3d4658] px-2 lg:px-2.5 py-1 lg:py-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-slate-200">
                    <PixelShield size={12} /> ЗАЩ
                  </span>
                  <span className="font-pixel text-[9px] lg:text-[11px] text-sky-300">{formatCompactNumber(selectedHero.def)}</span>
                </div>
                <div className="bg-[#0e1118] border border-[#3d4658] px-2 lg:px-2.5 py-1 lg:py-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-slate-200">
                    <PixelBolt size={12} /> МОЩЬ
                  </span>
                  <span className="font-pixel text-[9px] lg:text-[11px] text-yellow-300">{formatCompactNumber(selPower)}</span>
                </div>
              </div>
            </div>

            {/* Skill & Combat Style Box */}
            <div className="bg-[#0e1118] border border-[#3d4658] p-2 lg:p-3 flex flex-col gap-1 lg:gap-1.5">
              <div className="flex items-center justify-between gap-1.5">
                <span className={`font-heading font-bold text-xs lg:text-sm ${selMeta.textClass} truncate`}>
                  Навык: {selectedHero.skillName}
                </span>
                <span className="text-[9px] lg:text-[10px] font-bold text-slate-200 shrink-0">
                  {STYLE_LABELS[selectedHero.attackStyle]}
                </span>
              </div>
              <p className="text-[10px] lg:text-xs text-slate-200/90 leading-snug lg:leading-relaxed">
                {selectedHero.skillDescription}
              </p>
            </div>

            {/* Awakening / Ascension Box */}
            <div className="bg-[#1b2957] border border-purple-400/60 p-2 lg:p-3 flex flex-col gap-1 lg:gap-1.5">
              <div className="flex items-center justify-between text-[10px] lg:text-xs">
                <span className="font-heading font-bold text-purple-200">Пробуждение звёзд</span>
                <span className="font-pixel text-[8px] lg:text-[9px] text-cyan-200 tabular-nums">
                  {selectedHero.stars < 6
                    ? `ОСК: ${selectedHero.shards}/${selAscendCost}`
                    : 'МАКС. ЗВЁЗД'}
                </span>
              </div>
              <div className="w-full h-1.5 lg:h-2 bg-[#0c1d38] border border-[#3a5d8c]">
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
              <span className="text-[9px] lg:text-[11px] text-purple-100/90 leading-tight">
                Бонус вознесения: +25% ХП и +26% АТК за каждую звезду
              </span>
            </div>

            {/* Primary Actions */}
            {selectedHero.unlocked ? (
              <div className="flex flex-col gap-1.5 lg:gap-2 mt-auto pt-0.5 lg:pt-1">
                <div className="grid grid-cols-2 gap-1.5 lg:gap-2">
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      onToggleSquad(selectedHero.id);
                    }}
                    disabled={!selectedHero.inSquad && squadCount >= 4}
                    className={`frost-btn py-1.5 lg:py-2.5 px-2 lg:px-3 text-[11px] lg:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      selectedHero.inSquad
                        ? 'bg-[#16a34a] text-white'
                        : squadCount >= 4
                        ? 'bg-[#262b38] text-slate-300 cursor-not-allowed'
                        : 'bg-[#0284c7] text-white'
                    }`}
                  >
                    {selectedHero.inSquad && <Check className="w-3 h-3 lg:w-3.5 lg:h-3.5" />}
                    <span>{selectedHero.inSquad ? 'В отряде' : 'В отряд'}</span>
                  </button>

                  <button
                    disabled={!selCanAfford}
                    onClick={() => {
                      if (onUpgradeHero(selectedHero.id)) soundManager.playSummon();
                    }}
                    className={`frost-btn py-1.5 lg:py-2.5 px-2 lg:px-3 text-[11px] lg:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer tabular-nums ${
                      selCanAfford
                        ? 'bg-[#e5a93c] text-[#09111e]'
                        : 'bg-[#262b38] text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                    <span>+{formatCompactNumber(selUpgradeCost)}</span>
                  </button>
                </div>

                {selCanAscend && (
                  <button
                    onClick={() => {
                      if (onAscendHero(selectedHero.id)) soundManager.playVictory();
                    }}
                    className="frost-btn w-full py-1.5 lg:py-2 bg-purple-600 text-white text-[11px] lg:text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Вознести ({selectedHero.stars} → {selectedHero.stars + 1} зв.)</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-auto bg-[#0e1118] border border-[#3d4658] py-2 px-3 text-center text-[11px] lg:text-xs text-slate-200">
                {selectedHero.eventOnly === 'xmas'
                  ? 'Выпадает в Новогоднем событии за Лёд'
                  : 'Выпадает при призыве героев в Магазине'}
              </div>
            )}
          </aside>
        )}
      </div>
    </ScreenBackdrop>
  );
};
