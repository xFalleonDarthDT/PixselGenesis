import React, { useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChestPullResult, Rarity } from '../types';
import { RARITY_META, RARITY_ORDER, compareRarity } from '../game/rarity';
import { BG_SUMMON_PORTAL_EPIC, VFX_SPRITE_MAP } from '../assets/sprites';
import { HeroSprite, ItemSprite, PetSprite, PixelStar } from './PixelArt';
import { X } from 'lucide-react';

interface SummonRevealStageProps {
  result: ChestPullResult;
  phase: 'opening' | 'revealed';
  title?: string;
  onSkip: () => void;
  onClose: () => void;
}

const PORTAL_STARS = [
  { left: '8%', top: '16%', delay: '0s', size: 4, color: '#fef08a' },
  { left: '19%', top: '78%', delay: '0.35s', size: 3, color: '#7dd3fc' },
  { left: '31%', top: '11%', delay: '0.8s', size: 5, color: '#f9a8d4' },
  { left: '49%', top: '7%', delay: '0.15s', size: 5, color: '#fde047' },
  { left: '67%', top: '13%', delay: '1.05s', size: 4, color: '#c4b5fd' },
  { left: '79%', top: '76%', delay: '0.55s', size: 4, color: '#67e8f9' },
  { left: '91%', top: '22%', delay: '1.25s', size: 4, color: '#fca5a5' },
  { left: '12%', top: '50%', delay: '0.65s', size: 3, color: '#fde047' },
  { left: '88%', top: '54%', delay: '0.1s', size: 4, color: '#c084fc' },
  { left: '42%', top: '86%', delay: '0.9s', size: 3, color: '#38bdf8' },
  { left: '60%', top: '84%', delay: '0.25s', size: 4, color: '#fbbf24' },
];

const ENERGY_BEAMS = [
  { deg: '0deg', delay: '0s' },
  { deg: '45deg', delay: '0.18s' },
  { deg: '90deg', delay: '0.35s' },
  { deg: '135deg', delay: '0.52s' },
  { deg: '180deg', delay: '0.1s' },
  { deg: '225deg', delay: '0.28s' },
  { deg: '270deg', delay: '0.45s' },
  { deg: '315deg', delay: '0.62s' },
];

export const SummonRevealStage: React.FC<SummonRevealStageProps> = ({
  result,
  phase,
  title = 'ПРИЗЫВ ЗАВЕРШЁН',
  onSkip,
  onClose,
}) => {
  const highestMeta = RARITY_META[result.highestRarity];

  const { rarityCounts, displayPulls, isGrouped } = useMemo(() => {
    const counts: Partial<Record<Rarity, number>> = {};
    for (const item of result.items) {
      counts[item.rarity] = (counts[item.rarity] ?? 0) + 1;
    }

    if (result.items.length <= 15) {
      return {
        rarityCounts: counts,
        displayPulls: result.items.map((it) => ({ ...it, pullCount: 1 })),
        isGrouped: false,
      };
    }

    const groupedMap = new Map<string, ChestPullResult['items'][number] & { pullCount: number }>();
    for (const item of result.items) {
      const existing = groupedMap.get(item.id);
      if (existing) {
        existing.pullCount += 1;
        existing.isNew = existing.isNew || item.isNew;
        existing.shardsGained = (existing.shardsGained ?? 0) + (item.shardsGained ?? 0);
      } else {
        groupedMap.set(item.id, { ...item, pullCount: 1 });
      }
    }

    const sorted = Array.from(groupedMap.values()).sort(
      (a, b) => compareRarity(b.rarity, a.rarity) || b.pullCount - a.pullCount
    );
    return { rarityCounts: counts, displayPulls: sorted, isGrouped: true };
  }, [result]);

  const openingBurstSrc =
    result.highestRarity === 'divine' || result.highestRarity === 'mythic'
      ? VFX_SPRITE_MAP.crimson_ice_scythe_256
      : result.highestRarity === 'legendary'
      ? VFX_SPRITE_MAP.golden_gauntlet_256
      : VFX_SPRITE_MAP.arcane_plasma_beam_256;

  return createPortal(
    <div
      data-testid="summon-fullscreen-stage"
      data-phase={phase}
      className="fixed inset-0 z-[99999] w-screen h-dvh max-h-dvh overflow-hidden select-none bg-[#030510] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Frameless Edge-to-Edge Epic Cosmic Summoning Altar Backdrop */}
      <img
        src={BG_SUMMON_PORTAL_EPIC}
        alt=""
        aria-hidden="true"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none ${
          phase === 'opening' ? 'animate-summon-portal-zoom' : 'scale-105'
        }`}
      />

      {/* Dynamic Rarity Atmospheric Light Wash */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            phase === 'opening'
              ? `radial-gradient(circle at 50% 50%, ${highestMeta.color}77 0%, rgba(4,6,18,0.42) 52%, rgba(2,4,14,0.92) 100%)`
              : `radial-gradient(circle at 50% 42%, ${highestMeta.color}2e 0%, rgba(4,6,18,0.48) 54%, rgba(3,5,14,0.88) 100%)`,
        }}
        aria-hidden="true"
      />

      {/* Rising Stardust Particles across full open viewport */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {PORTAL_STARS.map((st, idx) => (
          <span
            key={idx}
            className="divine-sparkle"
            style={{
              left: st.left,
              top: st.top,
              width: `${st.size}px`,
              height: `${st.size}px`,
              backgroundColor: st.color,
              boxShadow: `0 0 12px ${st.color}`,
              animationDelay: st.delay,
            }}
          />
        ))}
      </div>

      {/* Prominent Top-Right Close Button (Always visible above everything) */}
      <button
        type="button"
        data-testid="summon-close-btn"
        onClick={phase === 'opening' ? onSkip : onClose}
        aria-label={phase === 'opening' ? 'Пропустить анимацию' : 'Закрыть'}
        className="fixed top-3 right-3 sm:top-5 sm:right-5 z-[100000] w-11 h-11 bg-[#0b1022]/95 hover:bg-rose-600 border-2 border-white text-white flex items-center justify-center cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.9)] transition-colors"
      >
        <X className="w-6 h-6 stroke-[2.5]" />
      </button>

      {phase === 'opening' ? (
        /* ---------- PHASE 1: REAL MULTI-BEAT ANIMATED DIMENSIONAL SUMMON RITUAL ---------- */
        <button
          type="button"
          onClick={onSkip}
          className="relative z-10 flex-1 w-full flex flex-col items-center justify-center gap-6 cursor-pointer overflow-hidden"
          aria-label="Нажмите, чтобы пропустить анимацию призыва"
        >
          {/* Central Portal Ritual Arena */}
          <div className="relative flex items-center justify-center w-80 h-80 sm:w-[440px] sm:h-[440px]">
            {/* Converging Arcane Energy Beams */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
              {ENERGY_BEAMS.map((beam, i) => (
                <span
                  key={i}
                  className="animate-summon-beam-converge absolute h-1 w-32 sm:w-44 rounded-full"
                  style={{
                    ['--beam-deg' as string]: beam.deg,
                    animationDelay: beam.delay,
                    background: `linear-gradient(90deg, ${highestMeta.color}, #ffffff, transparent)`,
                    boxShadow: `0 0 14px ${highestMeta.color}`,
                  }}
                />
              ))}
            </div>

            {/* Outer Counter-Rotating Summoning Sigil Ring */}
            <svg
              viewBox="0 0 320 320"
              className="animate-summon-ring-outer absolute inset-0 w-full h-full pointer-events-none"
              style={{ filter: `drop-shadow(0 0 18px ${highestMeta.color})` }}
              aria-hidden="true"
            >
              <circle
                cx="160"
                cy="160"
                r="146"
                fill="none"
                stroke={highestMeta.color}
                strokeWidth="3"
                strokeDasharray="16 10 6 10"
                opacity="0.92"
              />
              <circle
                cx="160"
                cy="160"
                r="130"
                fill="none"
                stroke="#fef08a"
                strokeWidth="2"
                strokeDasharray="32 14"
                opacity="0.85"
              />
              <polygon
                points="160,18 282,230 38,230"
                fill="none"
                stroke={highestMeta.color}
                strokeWidth="2"
                opacity="0.7"
              />
              <polygon
                points="160,302 38,90 282,90"
                fill="none"
                stroke="#fef9c3"
                strokeWidth="1.5"
                opacity="0.65"
              />
            </svg>

            {/* Inner Fast-Spinning Rune Seal */}
            <svg
              viewBox="0 0 240 240"
              className="animate-summon-ring-inner absolute w-[70%] h-[70%] pointer-events-none"
              style={{ filter: 'drop-shadow(0 0 14px #fde047)' }}
              aria-hidden="true"
            >
              <circle
                cx="120"
                cy="120"
                r="102"
                fill="none"
                stroke="#fde047"
                strokeWidth="3"
                strokeDasharray="10 8"
              />
              <circle
                cx="120"
                cy="120"
                r="82"
                fill="none"
                stroke={highestMeta.color}
                strokeWidth="2.5"
                strokeDasharray="24 8 4 8"
              />
            </svg>

            {/* Pulsing Dimensional Singularity Core */}
            <div
              className="animate-summon-core-gather absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full pointer-events-none"
              style={{
                background: `radial-gradient(circle, #ffffff 0%, ${highestMeta.color}cc 38%, transparent 72%)`,
              }}
              aria-hidden="true"
            />

            {/* Photorealistic 256x256 Flame Halo + Elemental Rift VFX */}
            <img
              src={VFX_SPRITE_MAP.realistic_fire_256}
              alt=""
              aria-hidden="true"
              className="absolute w-72 h-72 sm:w-96 sm:h-96 object-contain mix-blend-screen opacity-85 animate-summon-burst-spin pointer-events-none"
            />
            <img
              src={openingBurstSrc}
              alt=""
              aria-hidden="true"
              className="relative w-56 h-56 sm:w-72 sm:h-72 object-contain animate-summon-vfx-pop drop-shadow-[0_0_44px_rgba(254,240,138,0.92)] pointer-events-none"
            />
          </div>

          <div className="relative z-20 text-center px-4">
            <div
              className={`font-heading font-extrabold text-2xl sm:text-4xl tracking-wider uppercase pixel-text-shadow ${highestMeta.textClass}`}
              style={{ textShadow: `0 2px 10px #000, 0 0 24px ${highestMeta.color}` }}
            >
              {highestMeta.label}
            </div>
            <div className="text-xs sm:text-sm font-pixel text-amber-100/95 mt-2 animate-pulse">
              Открытие портала... (нажмите для пропуска)
            </div>
          </div>

          {/* Singularity Supernova Flash before unit reveal */}
          <div
            className="animate-summon-supernova fixed inset-0 pointer-events-none z-30"
            style={{
              background: `radial-gradient(circle at 50% 50%, #ffffff 0%, ${highestMeta.color}cc 44%, transparent 82%)`,
            }}
            aria-hidden="true"
          />
        </button>
      ) : (
        /* ---------- PHASE 2: FULLSCREEN HERO / ITEM MATERIALIZATION OVER COSMIC ALTAR ---------- */
        <div className="relative z-10 flex-1 min-h-0 w-full flex flex-col justify-between px-3 sm:px-10 py-3 sm:py-6 overflow-hidden">
          {/* Brief Burst Flash as Portal Opens */}
          <div
            className="animate-summon-reveal-flash fixed inset-0 pointer-events-none z-40"
            style={{
              background: `radial-gradient(circle at 50% 45%, rgba(255,255,255,0.85) 0%, ${highestMeta.color}55 48%, transparent 85%)`,
            }}
            aria-hidden="true"
          />

          {/* Floating Header directly over cosmic sky (generous right padding for close X) */}
          <div className="text-center shrink-0 pt-1 px-14">
            <h2
              className={`font-heading font-extrabold text-xl sm:text-5xl tracking-wide uppercase pixel-text-shadow ${highestMeta.textClass}`}
              style={{ textShadow: `0 2px 10px #000, 0 0 28px ${highestMeta.color}` }}
            >
              {title}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-bold text-slate-100 tabular-nums">
              <span style={{ textShadow: '0 1px 4px #000' }}>
                Всего: {result.items.length}
                {isGrouped ? ` (${displayPulls.length} уник.)` : ''}
              </span>
              {[...RARITY_ORDER].reverse().map((r) => {
                const cnt = rarityCounts[r] ?? 0;
                if (cnt <= 0) return null;
                const rm = RARITY_META[r];
                return (
                  <span
                    key={r}
                    className={rm.textClass}
                    style={{ textShadow: '0 1px 4px #000' }}
                  >
                    · {rm.shortLabel}: {cnt}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Floating Heroes / Pets / Relics emerging on Light Pillars & Floor Runes */}
          <div className="flex-1 min-h-0 overflow-y-auto flex items-center justify-center py-4 sm:py-6">
            <div
              className={`w-full max-w-6xl mx-auto grid gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-8 items-end justify-items-center ${
                displayPulls.length === 1
                  ? 'grid-cols-1'
                  : displayPulls.length <= 5
                  ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'
                  : 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6'
              }`}
            >
              {displayPulls.map((entry, idx) => {
                const rm = RARITY_META[entry.rarity];
                const isSingle = displayPulls.length === 1;
                const isTop =
                  entry.rarity === 'mythic' || entry.rarity === 'divine' || entry.rarity === 'legendary';
                const spriteSize = isSingle ? 220 : displayPulls.length <= 5 ? 128 : 96;
                const staggerDelay = `${Math.min(idx, 14) * 65}ms`;

                return (
                  <div
                    key={`${entry.id}_${idx}`}
                    className="relative flex flex-col items-center text-center animate-summon-hero-emerge max-w-[260px]"
                    style={{ animationDelay: staggerDelay }}
                  >
                    {/* Feathered Dimensional Light Pillar Halo behind Hero/Item (no rectangular borders) */}
                    <div
                      className="animate-summon-pillar-rise absolute -inset-x-6 -top-12 bottom-6 pointer-events-none"
                      style={{
                        animationDelay: staggerDelay,
                        background: `radial-gradient(ellipse 46% 66% at 50% 56%, ${rm.color}70 0%, ${rm.color}28 45%, transparent 74%)`,
                      }}
                      aria-hidden="true"
                    />

                    {/* Glowing Ground Summoning Rune Sigil beneath feet */}
                    <div
                      className="absolute bottom-9 w-24 sm:w-32 h-6 rounded-full pointer-events-none"
                      style={{
                        background: `radial-gradient(ellipse at center, ${rm.color}bb 0%, ${rm.color}33 58%, transparent 78%)`,
                        boxShadow: `0 0 18px ${rm.color}`,
                      }}
                      aria-hidden="true"
                    />

                    {/* 256px Energy Flare behind Top Rarity pulls */}
                    {isTop && (
                      <img
                        src={
                          entry.rarity === 'divine'
                            ? VFX_SPRITE_MAP.arcane_plasma_beam_256
                            : entry.rarity === 'mythic'
                            ? VFX_SPRITE_MAP.crimson_ice_scythe_256
                            : VFX_SPRITE_MAP.realistic_fire_256
                        }
                        alt=""
                        aria-hidden="true"
                        className="absolute -inset-6 w-[140%] h-[110%] object-contain mix-blend-screen opacity-60 pointer-events-none"
                      />
                    )}

                    {/* Pure Sprite Floating in Open Space */}
                    <div
                      className={`relative z-10 flex items-center justify-center ${
                        isTop ? 'animate-idle-hover' : 'animate-idle-bob'
                      }`}
                      style={{
                        filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.88))',
                      }}
                    >
                      {entry.heroSpriteKey && (
                        <HeroSprite
                          spriteKey={entry.heroSpriteKey}
                          name={entry.name}
                          size={spriteSize}
                          className={
                            isSingle ? '!w-[200px] !h-[200px] sm:!w-[256px] sm:!h-[256px]' : undefined
                          }
                        />
                      )}
                      {entry.petSpriteKey && (
                        <PetSprite
                          spriteKey={entry.petSpriteKey}
                          name={entry.name}
                          size={isSingle ? 200 : spriteSize}
                        />
                      )}
                      {entry.itemSpriteKey && (
                        <ItemSprite
                          spriteKey={entry.itemSpriteKey}
                          name={entry.name}
                          size={isSingle ? 180 : Math.round(spriteSize * 0.85)}
                        />
                      )}
                    </div>

                    {/* Clean Unboxed Typography Label directly underneath */}
                    <div className="relative z-20 mt-1 flex flex-col items-center leading-tight">
                      <span
                        className={`font-pixel text-[8px] sm:text-[9px] uppercase tracking-wider ${rm.textClass}`}
                        style={{ textShadow: '0 1px 4px #000, 0 0 10px rgba(0,0,0,0.95)' }}
                      >
                        {rm.label}
                        {entry.pullCount > 1 ? ` · x${entry.pullCount}` : ''}
                      </span>
                      <span
                        className={`font-heading font-extrabold text-white mt-0.5 ${
                          isSingle ? 'text-xl sm:text-3xl' : 'text-xs sm:text-sm'
                        }`}
                        style={{ textShadow: '0 2px 6px #000, 0 0 14px rgba(0,0,0,0.98)' }}
                      >
                        {entry.name}
                      </span>
                      <div className="flex items-center justify-center gap-0.5 mt-0.5">
                        {Array.from({ length: Math.min(6, rm.order) }).map((_, s) => (
                          <PixelStar key={s} size={isSingle ? 12 : 9} filled />
                        ))}
                      </div>
                      {entry.isNew ? (
                        <span
                          className="font-pixel text-[8px] sm:text-[9px] text-emerald-300 mt-0.5"
                          style={{ textShadow: '0 1px 4px #000' }}
                        >
                          НОВОЕ!
                        </span>
                      ) : entry.shardsGained ? (
                        <span
                          className="font-pixel text-[8px] sm:text-[9px] text-cyan-200 mt-0.5 tabular-nums"
                          style={{ textShadow: '0 1px 4px #000' }}
                        >
                          +{entry.shardsGained} ОСК.
                        </span>
                      ) : entry.subtitle ? (
                        <span
                          className="text-[10px] text-sky-200/90 mt-0.5"
                          style={{ textShadow: '0 1px 4px #000' }}
                        >
                          {entry.subtitle}
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Floating Bottom Claim CTA (Completely unobstructed by any bottom dock) */}
          <div className="shrink-0 flex items-center justify-center pb-2">
            <button
              type="button"
              onClick={onClose}
              className="frost-btn px-10 sm:px-14 py-2.5 sm:py-3 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-[#140b02] font-heading font-extrabold text-base sm:text-xl tracking-wide uppercase shadow-[0_0_28px_rgba(251,191,36,0.65)] cursor-pointer hover:brightness-110 transition-all"
            >
              Забрать награду
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};
