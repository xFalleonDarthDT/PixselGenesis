import React, { useState } from 'react';
import { createPortal } from 'react-dom';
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
import { VFX_SPRITE_MAP } from '../assets/sprites';
import { Lock, ArrowUpCircle, Check, Sparkles, X, Heart, Sword, Shield, Zap } from 'lucide-react';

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
  const [showLilyDossier, setShowLilyDossier] = useState(false);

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
                  <div className="w-12 h-12 lg:w-20 lg:h-20 flex items-center justify-center shrink-0 relative overflow-hidden">
                    <HeroCardBackdrop spriteKey={hero.spriteKey} rarity={hero.rarity} compact />
                    <HeroSprite
                      spriteKey={hero.spriteKey}
                      name={hero.name}
                      size={68}
                      className={`relative z-10 !w-11 !h-11 lg:!w-[68px] lg:!h-[68px] drop-shadow-[0_4px_8px_rgba(0,0,0,0.75)] ${hero.unlocked ? '' : 'brightness-90'}`}
                    />
                    {!hero.unlocked && (
                      <div className="absolute top-0.5 right-0.5 z-20 bg-[#0a192e]/90 p-0.5">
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
              <div className="col-span-5 flex flex-col items-center justify-center p-1 lg:p-2 relative overflow-hidden min-h-[96px] lg:min-h-[142px]">
                <HeroCardBackdrop spriteKey={selectedHero.spriteKey} rarity={selectedHero.rarity} />
                <div className="relative z-10 animate-idle-bob">
                  <HeroSprite
                    spriteKey={selectedHero.spriteKey}
                    name={selectedHero.name}
                    size={104}
                    className={`max-w-[76px] max-h-[76px] lg:max-w-[108px] lg:max-h-[108px] drop-shadow-[0_6px_12px_rgba(0,0,0,0.8)] ${selectedHero.unlocked ? '' : 'brightness-90'}`}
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

            {selectedHero.id === 'hero_xmas_crimson_valkyrie' && (
              <button
                type="button"
                onClick={() => {
                  soundManager.playBell();
                  setShowLilyDossier(true);
                }}
                className="frost-btn w-full py-1.5 px-2 bg-gradient-to-r from-rose-600 via-amber-600 to-rose-700 text-white font-bold text-[10px] lg:text-xs flex items-center justify-center gap-1.5 border-2 border-amber-300 animate-pulse cursor-pointer shadow-[0_0_12px_rgba(244,63,94,0.6)]"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                <span>Характеристики и навыки</span>
              </button>
            )}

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
                {selectedHero.shopExclusive
                  ? 'Доступна в Лавке Новогоднего события (500K Льда + 100K Снежинок)'
                  : selectedHero.eventOnly === 'xmas'
                  ? 'Выпадает в Новогоднем событии за Лёд'
                  : 'Выпадает при призыве героев в Магазине'}
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Full Dossier & Mechanics Modal for Лилия Багрового Льда */}
      {showLilyDossier &&
        createPortal(
          <div
            className="fixed inset-0 z-[99995] bg-black/90 flex items-center justify-center p-2 sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-label="Досье героини Лилия Багрового Льда"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              soundManager.playClick();
              setShowLilyDossier(false);
            }
          }}
        >
          <div className="pixel-rpg-window relative w-full max-w-2xl max-h-[88dvh] flex flex-col bg-[#0b1226] text-white border-2 border-rose-400 overflow-hidden">
            {/* Header */}
            <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-2.5 border-b-2 border-rose-500/70 bg-gradient-to-r from-[#2a0b18] via-[#1a1738] to-[#0c152a] shrink-0">
              <div className="flex items-center gap-2.5">
                <HeroSprite
                  spriteKey="xmas_crimson_valkyrie"
                  name="Лилия Багрового Льда"
                  size={44}
                  className="!w-10 !h-10 object-contain pixelated shrink-0 drop-shadow-[0_0_10px_rgba(244,63,94,0.7)]"
                />
                <div>
                  <h3 className="font-heading font-extrabold text-base sm:text-xl text-rose-100 pixel-text-shadow">
                    ЛИЛИЯ БАГРОВОГО ЛЬДА
                  </h3>
                  <p className="text-[10px] sm:text-xs text-cyan-200/90 font-semibold">
                    Мифик · Валькирия Ледяного Затмения · Стихия Воды · Воин
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setShowLilyDossier(false);
                }}
                className="frost-btn w-8 h-8 bg-rose-950 hover:bg-rose-900 border-2 border-rose-400 flex items-center justify-center text-rose-200 hover:text-white cursor-pointer"
                aria-label="Закрыть"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Body */}
            <div className="relative z-10 flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-5 flex flex-col gap-3.5 text-xs">
              {/* Top Showcase: Animated Portrait + Stats */}
              <div className="grid grid-cols-12 gap-3 items-stretch bg-[#080d1e] border-2 border-rose-500/40 p-3">
                <div className="col-span-12 sm:col-span-4 relative overflow-hidden flex flex-col items-center justify-center min-h-[164px] lily-shimmer-sweep">
                  <HeroCardBackdrop spriteKey="xmas_crimson_valkyrie" rarity="mythic" />
                  <div className="absolute inset-2 rounded-full border border-dashed border-cyan-300/60 animate-spin pointer-events-none" style={{ animationDuration: '12s' }} aria-hidden="true" />
                  <span className="lily-frost-shard absolute bottom-2 left-4 w-1.5 h-1.5 rotate-45 bg-cyan-200 shadow-[0_0_7px_#38bdf8] pointer-events-none" style={{ ['--shard-x' as string]: '10px', animationDelay: '0s' }} />
                  <span className="lily-frost-shard absolute bottom-3 right-4 w-1.5 h-1.5 rotate-45 bg-rose-400 shadow-[0_0_7px_#f43f5e] pointer-events-none" style={{ ['--shard-x' as string]: '-10px', animationDelay: '0.9s' }} />
                  <div className="relative z-10 lily-float-grace">
                    <HeroSprite
                      spriteKey="xmas_crimson_valkyrie"
                      name="Лилия Багрового Льда"
                      size={152}
                      className="!w-28 !h-28 lg:!w-36 lg:!h-36 drop-shadow-[0_0_16px_rgba(244,63,94,0.92)]"
                    />
                  </div>
                  <span className="relative z-10 mt-1 px-2 py-0.5 text-[8px] font-pixel bg-gradient-to-r from-rose-600 to-amber-500 text-white border border-amber-200">
                    МИФИК · ВОДА
                  </span>
                </div>

                <div className="col-span-12 sm:col-span-8 flex flex-col justify-between gap-2">
                  <div className="grid grid-cols-2 gap-2 text-xs font-bold tabular-nums">
                    <div className="pixel-rpg-box bg-[#0f1733] p-2 flex items-center justify-between border-emerald-400/60 text-emerald-300">
                      <span className="flex items-center gap-1.5"><Heart className="w-4 h-4 text-emerald-400" /> HP:</span>
                      <span className="font-pixel text-sm text-emerald-200">68.0K</span>
                    </div>
                    <div className="pixel-rpg-box bg-[#0f1733] p-2 flex items-center justify-between border-amber-400/60 text-amber-300">
                      <span className="flex items-center gap-1.5"><Sword className="w-4 h-4 text-amber-400" /> АТК:</span>
                      <span className="font-pixel text-sm text-amber-200">16.5K</span>
                    </div>
                    <div className="pixel-rpg-box bg-[#0f1733] p-2 flex items-center justify-between border-sky-400/60 text-sky-300">
                      <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-sky-400" /> ЗАЩ:</span>
                      <span className="font-pixel text-sm text-sky-200">4.2K</span>
                    </div>
                    <div className="pixel-rpg-box bg-[#0f1733] p-2 flex items-center justify-between border-cyan-400/60 text-cyan-300">
                      <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-cyan-300" /> СКР:</span>
                      <span className="font-pixel text-sm text-cyan-200">205</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-relaxed bg-[#0c1228] border border-[#3b4b7a] p-2">
                    Древняя воительница Затмения, чей клинок выкован из вечной мерзлоты и закалён в багровом огне разлома. Она манипулирует пространством льда и перехватывает инициативу любого сражения.
                  </p>
                </div>
              </div>

              {/* Skill 1: Ледяной Приговор: Раскол Реальности */}
              <div className="pixel-rpg-box bg-[#0c142b] border-2 border-cyan-400/70 p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 border-b border-cyan-500/40 pb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={VFX_SPRITE_MAP.lily_frost_rift_256}
                      alt="Ледяной Разлом"
                      className="w-14 h-14 object-contain pixelated shrink-0 bg-[#070b18] border border-cyan-400/60 p-0.5"
                    />
                    <span className="font-heading font-bold text-sm text-cyan-200 leading-tight">
                      Навык «Ледяной Приговор: Раскол Реальности»
                    </span>
                  </div>
                  <span className="text-[9px] font-pixel px-2 py-0.5 bg-cyan-900 border border-cyan-300 text-cyan-100 shrink-0">
                    АКТИВНЫЙ
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 text-[11px] text-slate-200 leading-snug">
                  <p>• <strong className="text-cyan-300">Ледяной Разлом (8 секунд):</strong> Она не просто бьёт — она ставит на поле ледяную арену разлома.</p>
                  <p>• <strong className="text-cyan-300">Блокировка шага:</strong> Внутри разлома враги не могут двигаться (прикованы льдом, но не оглушены — просто не проходят к строю).</p>
                  <p>• <strong className="text-cyan-300">Цепной рикошет:</strong> Все удары Лилии внутри разлома отскакивают к соседним врагам как «рикошет» (цепной осколок).</p>
                  <p>• <strong className="text-cyan-300">Водная синхрония:</strong> Разлом меняет стихию поля на Воду — все союзные герои стихии Воды внутри него получают двойной ход (атакуют дважды за ход).</p>
                </div>
              </div>

              {/* Skill 2: Багровый Резонанс */}
              <div className="pixel-rpg-box bg-[#150a18] border-2 border-rose-500/70 p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 border-b border-rose-500/40 pb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={VFX_SPRITE_MAP.lily_crimson_shatter_256}
                      alt="Багровый Резонанс"
                      className="w-14 h-14 object-contain pixelated shrink-0 bg-[#100612] border border-rose-400/60 p-0.5"
                    />
                    <span className="font-heading font-bold text-sm text-rose-200 leading-tight">
                      Уникальная механика: «Багровый Резонанс»
                    </span>
                  </div>
                  <span className="text-[9px] font-pixel px-2 py-0.5 bg-rose-900 border border-rose-300 text-rose-100 shrink-0">
                    КРИСТАЛЛЫ ЛЬДА
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 text-[11px] text-slate-200 leading-snug">
                  <p>• Лилия не лечится сама от урона. Вместо этого она кристаллизует полученный урон в <strong className="text-rose-300">«Багровые Льдинки»</strong> (до 10 шт.).</p>
                  <p>• Каждая льдинка — это заряд. В любой момент она может разбить все льдинки одним ударом: это создаёт сокрушительную волну, которая отбрасывает врагов назад и накладывает на них <strong className="text-amber-300">«Хрупкость»</strong> (любой удар союзника становится критическим).</p>
                  <p>• <strong className="text-yellow-300">При 10 льдинках:</strong> Замораживает время на 1 ход (все враги пропускают ход, отряд действует беспрепятственно).</p>
                </div>
              </div>

              {/* Skill 3: Тишина Мороза */}
              <div className="pixel-rpg-box bg-[#0c142b] border-2 border-indigo-400/70 p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 border-b border-indigo-500/40 pb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={VFX_SPRITE_MAP.lily_frost_silence_256}
                      alt="Тишина Мороза"
                      className="w-14 h-14 object-contain pixelated shrink-0 bg-[#070b18] border border-indigo-400/60 p-0.5"
                    />
                    <span className="font-heading font-bold text-sm text-indigo-200 leading-tight">
                      Пассивка «Тишина Мороза»
                    </span>
                  </div>
                  <span className="text-[9px] font-pixel px-2 py-0.5 bg-indigo-900 border border-indigo-300 text-indigo-100 shrink-0">
                    ПАССИВНЫЙ
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 text-[11px] text-slate-200 leading-snug">
                  <p>• <strong className="text-indigo-300">Снятие стихии:</strong> Враги, атаковавшие Лилию, теряют свою стихийную принадлежность на 2 хода (перестают получать стихийные бонусы и становятся нейтральными).</p>
                  <p>• <strong className="text-indigo-300">Пробитие барьеров:</strong> Лилия полностью игнорирует любые эффекты «щита» и «барьера» врагов — её секира проходит сквозь любую магическую защиту.</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t-2 border-[#3b4b7a] bg-[#080d1e] flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setShowLilyDossier(false);
                }}
                className="frost-btn px-5 py-2 bg-rose-600 hover:bg-rose-500 font-heading font-bold text-xs text-white cursor-pointer"
              >
                Понятно
              </button>
            </div>
          </div>
        </div>,
          document.body
        )}
    </ScreenBackdrop>
  );
};
