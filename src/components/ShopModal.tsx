import React, { useEffect, useMemo, useState } from 'react';
import { ChestPullResult, HeroSpriteKey, Rarity, ShopCategory } from '../types';
import {
  ACCESSORY_CHEST_RATES,
  BASE_RARITY_ORDER,
  DropTable,
  HERO_CHEST_RATES,
  MYTHIC_CHEST_RATES,
  PET_CHEST_RATES,
  RARITY_META,
  RARITY_ORDER,
  compareRarity,
} from '../game/rarity';
import { getRubySummonCost, getSummonCost } from '../game/combat';
import { BG_CRIMSON_APOCALYPSE, BG_PET_SANCTUM, BG_RELIC_FORGE } from '../assets/sprites';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import {
  HeroSprite,
  ItemSprite,
  PetSprite,
  PixelChest,
  PixelDiamond,
  PixelRuby,
  PixelShopStall,
  PixelStar,
} from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';

interface ShopModalProps {
  diamonds: number;
  rubies: number;
  pityEpic: number;
  pityLegendary: number;
  onOpenHeroChest: (count: 1 | 10 | 100, kind: 'normal' | 'mythic') => ChestPullResult | null;
  onOpenPetChest: (count: 1 | 5) => ChestPullResult | null;
  onOpenAccessoryChest: (count: 1 | 5) => ChestPullResult | null;
}

interface ShowcaseHeroMeta {
  spriteKey: HeroSpriteKey;
  name: string;
  auraColor: string;
  stars: number;
  elevated?: boolean;
}

const FEATURED_TRIO: ShowcaseHeroMeta[] = [
  {
    spriteKey: 'archon_blades',
    name: 'АРХОНТ СИЯНИЯ',
    auraColor: 'rgba(248, 113, 113, 0.58)',
    stars: 6,
  },
  {
    spriteKey: 'ember_empress',
    name: 'ИМПЕРАТРИЦА ПЛАМЕНИ',
    auraColor: 'rgba(239, 68, 68, 0.8)',
    stars: 6,
    elevated: true,
  },
  {
    spriteKey: 'celestial_seraph',
    name: 'СЕРАФИМ НЕБЕС',
    auraColor: 'rgba(245, 158, 11, 0.62)',
    stars: 6,
  },
];

const BANNER_SPARKLES = [
  { left: '8%', top: '18%', delay: '0s', size: 6, color: '#fca5a5' },
  { left: '22%', top: '70%', delay: '0.6s', size: 5, color: '#fbbf24' },
  { left: '49%', top: '12%', delay: '0.3s', size: 7, color: '#fb7185' },
  { left: '66%', top: '74%', delay: '1.1s', size: 5, color: '#fdba74' },
  { left: '84%', top: '24%', delay: '0.8s', size: 6, color: '#fde047' },
  { left: '92%', top: '65%', delay: '1.5s', size: 4, color: '#f87171' },
];

const RED_RAIN_STREAKS = Array.from({ length: 22 }, (_, i) => ({
  left: `${3 + ((i * 4.3) % 94)}%`,
  height: `${18 + (i % 4) * 7}px`,
  duration: `${0.62 + (i % 5) * 0.11}s`,
  delay: `${(i % 7) * 0.16}s`,
  opacity: 0.48 + (i % 3) * 0.18,
}));

const RateBar: React.FC<{ table: DropTable }> = ({ table }) => {
  const showDivine = table.divine > 0;
  const order = showDivine ? RARITY_ORDER : BASE_RARITY_ORDER;
  return (
    <div
      className={`grid ${
        showDivine ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-5'
      } gap-1.5 w-full text-center tabular-nums`}
    >
      {order.map((r) => {
        const m = RARITY_META[r];
        const isDivine = r === 'divine';
        return (
          <div
            key={r}
            className={`border ${m.borderClass} ${
              isDivine
                ? 'bg-gradient-to-b from-[#132f57] to-[#1a1842] shadow-[0_0_12px_rgba(56,189,248,0.55)]'
                : 'bg-[#091220]'
            } px-1.5 py-1 flex flex-col items-center`}
          >
            <span className={`text-[9px] font-bold ${isDivine ? 'text-amber-200' : m.textClass}`}>
              {m.shortLabel}
            </span>
            <span className={`font-pixel text-[9px] mt-0.5 ${isDivine ? 'text-cyan-200' : 'text-white'}`}>
              {table[r]}%
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const ShopModal: React.FC<ShopModalProps> = ({
  diamonds,
  rubies,
  pityEpic,
  pityLegendary,
  onOpenHeroChest,
  onOpenPetChest,
  onOpenAccessoryChest,
}) => {
  const [category, setCategory] = useState<ShopCategory>('heroes');
  const [skipAnimation, setSkipAnimation] = useState(false);
  const [showRatesDrawer, setShowRatesDrawer] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [chestResult, setChestResult] = useState<ChestPullResult | null>(null);
  const [chestVariant, setChestVariant] = useState<'hero' | 'mythic' | 'pet' | 'accessory'>('hero');
  const [openingPhase, setOpeningPhase] = useState<'closed' | 'revealed'>('closed');
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [waveBurst, setWaveBurst] = useState<{ btn: string; key: number } | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!chestResult) return;
    if (skipAnimation) {
      setOpeningPhase('revealed');
      soundManager.playSummon();
      return;
    }
    setOpeningPhase('closed');
    const id = window.setTimeout(() => {
      setOpeningPhase('revealed');
      soundManager.playSummon();
    }, 620);
    return () => window.clearTimeout(id);
  }, [chestResult, skipAnimation]);

  const triggerChest = (
    variant: 'hero' | 'mythic' | 'pet' | 'accessory',
    fn: () => ChestPullResult | null,
    errText: string,
    btnId?: string
  ) => {
    if (btnId) {
      setWaveBurst({ btn: btnId, key: Date.now() });
      window.setTimeout(() => setWaveBurst(null), 540);
    }
    const res = fn();
    if (!res) {
      setNotice(errText);
      return;
    }
    setNotice(null);
    setChestVariant(variant);
    soundManager.playBell();
    setChestResult(res);
  };

  const highestMeta = chestResult ? RARITY_META[chestResult.highestRarity] : null;

  // Summarize & aggregate multi-pulls cleanly (especially crisp for x100 summons)
  const { rarityCounts, displayPulls, isGrouped } = useMemo(() => {
    if (!chestResult) {
      return {
        rarityCounts: {} as Partial<Record<Rarity, number>>,
        displayPulls: [] as Array<ChestPullResult['items'][number] & { pullCount: number }>,
        isGrouped: false,
      };
    }

    const counts: Partial<Record<Rarity, number>> = {};
    for (const item of chestResult.items) {
      counts[item.rarity] = (counts[item.rarity] ?? 0) + 1;
    }

    if (chestResult.items.length <= 15) {
      return {
        rarityCounts: counts,
        displayPulls: chestResult.items.map((it) => ({ ...it, pullCount: 1 })),
        isGrouped: false,
      };
    }

    const groupedMap = new Map<
      string,
      ChestPullResult['items'][number] & { pullCount: number }
    >();
    for (const item of chestResult.items) {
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
  }, [chestResult]);

  const costX1 = getSummonCost(1);
  const costX10 = getSummonCost(10);
  const costX100 = getSummonCost(100);
  const rubyX1 = getRubySummonCost(1);
  const rubyX10 = getRubySummonCost(10);

  return (
    <ScreenBackdrop theme="armory" className="p-1.5 lg:p-4 overflow-y-auto gap-1.5 lg:gap-3">
      {/* Header + Currencies */}
      <div className="frost-panel bg-[#141722]/86 px-2.5 lg:px-3 py-1 lg:py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PixelShopStall size={22} />
          <div>
            <h2 className="font-heading font-bold text-sm lg:text-xl text-white pixel-text-shadow leading-tight">
              Призыв героев и сундуки
            </h2>
            <p className="hidden lg:block text-[11px] text-slate-200">
              Все 18 героев, питомцы и аксессуары. Золото и скорость теперь в разделе «Магазин».
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 tabular-nums">
          <div className="frost-panel bg-[#1a1e2b] px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1 text-[10px] lg:text-[11px] font-pixel text-rose-100">
            <PixelRuby size={12} />
            <span>{formatCompactNumber(rubies)}</span>
          </div>
          <div className="frost-panel bg-[#1a1e2b] px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1 text-[10px] lg:text-[11px] font-pixel text-cyan-100">
            <PixelDiamond size={12} />
            <span>{formatCompactNumber(diamonds)}</span>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5 lg:gap-2">
        {(
          [
            { id: 'heroes', label: 'Призыв героев' },
            { id: 'pets', label: 'Питомцы' },
            { id: 'accessories', label: 'Аксессуары' },
          ] as Array<{ id: ShopCategory; label: string }>
        ).map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                soundManager.playClick();
                setCategory(tab.id);
                setNotice(null);
              }}
              className={`frost-btn px-2.5 lg:px-4 py-1 lg:py-1.5 font-heading font-bold text-xs lg:text-base cursor-pointer ${
                active ? 'bg-[#d97706] text-white' : 'bg-[#1a1e2b]/92 text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="bg-[#141822]/94 border border-amber-300/70 px-2.5 py-1 text-[11px] lg:text-xs font-bold text-amber-50">
          {notice}
        </div>
      )}

      {/* ---------------- ANIMATED MYTHIC ALL-HERO SUMMON BANNER ---------------- */}
      {category === 'heroes' && (
        <div className="mythic-banner-card">
          <div className="mythic-banner-card-inner p-1.5 lg:p-3 flex flex-col gap-1.5 lg:gap-2">
            {/* Crimson Cataclysm Animated Stage */}
            <div className="relative overflow-hidden border-2 border-rose-500/75 bg-[#1b0509] min-h-[168px] lg:min-h-[296px] flex flex-col justify-between p-1.5 lg:p-3">
              {/* Apocalyptic red storm sky with distant monsters & lightning */}
              <img
                src={BG_CRIMSON_APOCALYPSE}
                alt="Алый катаклизм призыва"
                className="absolute inset-0 w-full h-full object-cover brightness-110 contrast-115 saturate-125 animate-bg-storm-drift pointer-events-none select-none"
              />

              {/* Periodic crimson lightning flash */}
              <div className="absolute inset-0 apocalypse-lightning-overlay pointer-events-none" />

              {/* Animated falling red rain */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {RED_RAIN_STREAKS.map((drop, i) => (
                  <span
                    key={i}
                    className="red-rain-streak"
                    style={{
                      left: drop.left,
                      height: drop.height,
                      animationDuration: drop.duration,
                      animationDelay: drop.delay,
                      opacity: drop.opacity,
                    }}
                  />
                ))}
              </div>

              {/* Subtle bottom gradient ONLY for hero nameplates */}
              <div
                className="absolute inset-x-0 bottom-0 h-[36%] pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(16, 4, 8, 0.78) 0%, rgba(16, 4, 8, 0.18) 60%, transparent 100%)',
                }}
              />
              <div className="mythic-shimmer" />

              {/* Rotating crimson-gold magic circle behind center hero */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[180px] h-[180px] lg:w-[340px] lg:h-[340px] pointer-events-none opacity-45">
                <div className="w-full h-full mythic-aura rounded-full" />
              </div>

              {/* Shimmering particle sparks */}
              {BANNER_SPARKLES.map((sp, i) => (
                <span
                  key={i}
                  className="divine-sparkle z-10"
                  style={{
                    left: sp.left,
                    top: sp.top,
                    width: `${sp.size}px`,
                    height: `${sp.size}px`,
                    backgroundColor: sp.color,
                    boxShadow: `0 0 10px ${sp.color}`,
                    animationDelay: sp.delay,
                  }}
                />
              ))}

              {/* Top HUD inside Banner Stage */}
              <div className="relative z-10 flex flex-wrap items-start justify-between gap-1.5">
                <div className="bg-[#16060b]/85 border border-rose-400/60 px-2 lg:px-3 py-0.5 lg:py-1.5">
                  <div className="font-heading font-extrabold text-sm lg:text-3xl tracking-wide mythic-title-text drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] leading-none">
                    ПРИЗЫВ ГЕРОЕВ
                  </div>
                </div>

                <div className="flex items-center gap-1 lg:gap-2">
                  <div className="bg-[#14060b]/88 border border-rose-400/65 px-2 lg:px-3 py-0.5 lg:py-1.5 text-right tabular-nums">
                    <div className="font-pixel text-[7px] lg:text-[9px] text-rose-100">
                      ГАРАНТ ЭПИК: <span className="text-white">{pityEpic}/10</span>
                    </div>
                    <div className="font-pixel text-[7px] lg:text-[9px] text-amber-300 mt-0.5">
                      ЛЕГЕНДА: <span className="text-white">{pityLegendary}/80</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      setShowRatesDrawer((prev) => !prev);
                    }}
                    className="frost-btn bg-[#420d1a]/95 hover:bg-[#5c1425] border-rose-400/70 px-2 lg:px-3 py-1 lg:py-2 text-[10px] lg:text-xs font-bold text-rose-100 cursor-pointer"
                  >
                    {showRatesDrawer ? 'Скрыть' : 'Шансы'}
                  </button>
                </div>
              </div>

              {/* Three Huge Live Animated Mythic Heroes on Stage */}
              <div className="relative z-10 grid grid-cols-3 items-end gap-0.5 lg:gap-3 pt-2 lg:pt-4 pb-0.5">
                {FEATURED_TRIO.map((hero, idx) => (
                  <div
                    key={hero.spriteKey}
                    className={`flex flex-col items-center text-center ${
                      hero.elevated ? '-translate-y-1 lg:-translate-y-4' : ''
                    }`}
                  >
                    <div
                      className={`relative flex items-center justify-center ${
                        hero.elevated ? 'animate-idle-hover' : 'animate-idle-bob'
                      }`}
                      style={{
                        animationDelay: `${idx * 0.28}s`,
                        filter: `drop-shadow(0 0 18px ${hero.auraColor}) drop-shadow(0 8px 10px rgba(0,0,0,0.88))`,
                      }}
                    >
                      <HeroSprite
                        spriteKey={hero.spriteKey}
                        name={hero.name}
                        size={hero.elevated ? 216 : 178}
                        className={
                          hero.elevated
                            ? '!w-[104px] !h-[104px] lg:!w-[216px] lg:!h-[216px]'
                            : '!w-[88px] !h-[88px] lg:!w-[178px] lg:!h-[178px]'
                        }
                      />
                    </div>

                    <div className="mt-0.5 bg-[#12050a]/92 border border-rose-500/70 px-1.5 lg:px-2.5 py-0.5 lg:py-1 max-w-full">
                      <div className="text-[6.5px] lg:text-[9px] font-pixel text-rose-400 leading-none mb-0.5">
                        МИФИК
                      </div>
                      <div
                        className={`font-heading font-extrabold text-[8.5px] lg:text-sm leading-tight truncate ${
                          hero.elevated ? 'mythic-title-text' : 'text-amber-100'
                        }`}
                      >
                        {hero.name}
                      </div>
                      <div className="flex items-center justify-center gap-0.5 mt-0.5">
                        {Array.from({ length: hero.stars }).map((_, sIdx) => (
                          <PixelStar key={sIdx} size={isMobile ? 7 : 9} filled />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {showRatesDrawer && (
              <div className="bg-[#12070d] border border-rose-500/55 p-2 lg:p-3 flex flex-col gap-1.5 lg:gap-2">
                <div className="text-[10px] lg:text-[11px] font-bold text-rose-200">
                  Шансы за алмазы (x1 / x10 / x100):
                </div>
                <RateBar table={HERO_CHEST_RATES} />
                <div className="text-[10px] lg:text-[11px] font-bold text-amber-300 mt-0.5 lg:mt-1">
                  Шансы за рубины (Алый x1 / Алый x10):
                </div>
                <RateBar table={MYTHIC_CHEST_RATES} />
              </div>
            )}

            {/* Action Purchase Bar: All 5 Crimson Shockwave Buttons in 1 tidy row on landscape phone & PC */}
            <div className="grid grid-cols-5 gap-1.5 lg:gap-2.5">
              <button
                onClick={() =>
                  triggerChest(
                    'hero',
                    () => onOpenHeroChest(1, 'normal'),
                    `Недостаточно алмазов (нужно ${costX1}).`,
                    'd1'
                  )
                }
                disabled={diamonds < costX1}
                className="summon-btn-crimson py-1.5 lg:py-2.5 px-1.5 lg:px-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums"
              >
                {waveBurst?.btn === 'd1' && (
                  <span key={waveBurst.key} className="summon-click-ring" />
                )}
                <span className="font-heading font-extrabold text-sm lg:text-lg leading-none text-white">x1</span>
                <span className="flex items-center gap-1 text-[9px] lg:text-xs font-pixel mt-0.5 text-rose-100">
                  <PixelDiamond size={11} />
                  <span>{costX1}</span>
                </span>
              </button>

              <button
                onClick={() =>
                  triggerChest(
                    'hero',
                    () => onOpenHeroChest(10, 'normal'),
                    `Недостаточно алмазов (нужно ${formatCompactNumber(costX10)}).`,
                    'd10'
                  )
                }
                disabled={diamonds < costX10}
                className="summon-btn-crimson py-1.5 lg:py-2.5 px-1.5 lg:px-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums"
              >
                {waveBurst?.btn === 'd10' && (
                  <span key={waveBurst.key} className="summon-click-ring" />
                )}
                <span className="font-heading font-extrabold text-sm lg:text-lg leading-none text-white">x10</span>
                <span className="flex items-center gap-1 text-[9px] lg:text-xs font-pixel mt-0.5 text-rose-100">
                  <PixelDiamond size={11} />
                  <span>{formatCompactNumber(costX10)}</span>
                </span>
              </button>

              <button
                onClick={() =>
                  triggerChest(
                    'hero',
                    () => onOpenHeroChest(100, 'normal'),
                    `Недостаточно алмазов (нужно ${formatCompactNumber(costX100)}).`,
                    'd100'
                  )
                }
                disabled={diamonds < costX100}
                className="summon-btn-crimson summon-btn-crimson-elite py-1.5 lg:py-2.5 px-1.5 lg:px-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums"
              >
                {waveBurst?.btn === 'd100' && (
                  <span key={waveBurst.key} className="summon-click-ring" />
                )}
                <span className="font-heading font-extrabold text-sm lg:text-lg leading-none text-amber-200">x100</span>
                <span className="flex items-center gap-1 text-[9px] lg:text-xs font-pixel mt-0.5 text-amber-100">
                  <PixelDiamond size={11} />
                  <span>{formatCompactNumber(costX100)}</span>
                </span>
              </button>

              <button
                onClick={() =>
                  triggerChest(
                    'mythic',
                    () => onOpenHeroChest(1, 'mythic'),
                    `Недостаточно рубинов (нужно ${rubyX1}).`,
                    'r1'
                  )
                }
                disabled={rubies < rubyX1}
                className="summon-btn-crimson py-1.5 lg:py-2.5 px-1.5 lg:px-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums"
              >
                {waveBurst?.btn === 'r1' && (
                  <span key={waveBurst.key} className="summon-click-ring" />
                )}
                <span className="font-heading font-extrabold text-xs lg:text-base leading-none text-rose-200">
                  АЛЫЙ x1
                </span>
                <span className="flex items-center gap-1 text-[9px] lg:text-xs font-pixel mt-0.5 text-rose-100">
                  <PixelRuby size={11} />
                  <span>{rubyX1} руб.</span>
                </span>
              </button>

              <button
                onClick={() =>
                  triggerChest(
                    'mythic',
                    () => onOpenHeroChest(10, 'mythic'),
                    `Недостаточно рубинов (нужно ${rubyX10}).`,
                    'r10'
                  )
                }
                disabled={rubies < rubyX10}
                className="summon-btn-crimson summon-btn-crimson-elite py-1.5 lg:py-2.5 px-1.5 lg:px-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums"
              >
                {waveBurst?.btn === 'r10' && (
                  <span key={waveBurst.key} className="summon-click-ring" />
                )}
                <span className="font-heading font-extrabold text-xs lg:text-base leading-none text-amber-200">
                  АЛЫЙ x10
                </span>
                <span className="flex items-center gap-1 text-[9px] lg:text-xs font-pixel mt-0.5 text-amber-100">
                  <PixelRuby size={11} />
                  <span>{rubyX10} руб.</span>
                </span>
              </button>
            </div>

            {/* Utility Bottom Row */}
            <div className="flex items-center justify-start pt-0.5">
              <button
                onClick={() => {
                  soundManager.playClick();
                  setSkipAnimation((prev) => !prev);
                }}
                className={`frost-btn px-3 lg:px-4 py-1 lg:py-1.5 text-[10px] lg:text-xs font-bold cursor-pointer ${
                  skipAnimation
                    ? 'bg-[#16a34a] text-white'
                    : 'bg-[#210b12] text-rose-100/90 border-rose-500/50'
                }`}
              >
                Пропустить анимацию: {skipAnimation ? 'ВКЛ' : 'ВЫКЛ'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- ANIMATED PET SANCTUM SUMMON CARD ---------------- */}
      {category === 'pets' && (
        <div className="pet-sanctum-card">
          <div className="relative overflow-hidden bg-gradient-to-b from-[#072924] via-[#071f2b] to-[#05111a] p-2 lg:p-4 flex flex-col gap-2.5 lg:gap-3.5">
            {/* Astral Pet Stage */}
            <div className="relative overflow-hidden border-2 border-emerald-400/75 bg-[#061822] min-h-[168px] lg:min-h-[268px] p-2 lg:p-3.5 flex flex-col justify-between">
              <img
                src={BG_PET_SANCTUM}
                alt="Святилище питомцев"
                className="absolute inset-0 w-full h-full object-cover object-center pixelated animate-bg-storm-drift brightness-115 contrast-110 pointer-events-none select-none"
              />
              <div
                className="absolute inset-x-0 bottom-0 h-[42%] pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(4, 14, 22, 0.8) 0%, rgba(4, 14, 22, 0.25) 60%, transparent 100%)',
                }}
              />
              <div className="divine-prism-shimmer opacity-55" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[170px] h-[170px] lg:w-[290px] lg:h-[290px] pointer-events-none opacity-45">
                <div className="w-full h-full divine-aura rounded-full" />
              </div>

              {BANNER_SPARKLES.map((sp, i) => (
                <span
                  key={i}
                  className="divine-sparkle z-10"
                  style={{
                    left: sp.left,
                    top: sp.top,
                    width: `${sp.size}px`,
                    height: `${sp.size}px`,
                    backgroundColor: i % 2 === 0 ? '#6ee7b7' : '#67e8f9',
                    boxShadow: '0 0 10px #34d399',
                    animationDelay: sp.delay,
                  }}
                />
              ))}

              <div className="relative z-10 flex flex-wrap items-start justify-between gap-2">
                <div className="bg-[#051e1b]/88 border border-emerald-300/75 px-2.5 lg:px-3.5 py-1 iridescent-sweep">
                  <div className="font-heading font-extrabold text-sm lg:text-2xl text-emerald-200 pixel-text-shadow leading-none">
                    СВЯТИЛИЩЕ ПИТОМЦЕВ
                  </div>
                  <div className="text-[9px] lg:text-xs text-cyan-100/90 mt-0.5">
                    Верные звери отряда · Шанс Божественного Дракона 0.1%
                  </div>
                </div>
                <span className="bg-[#06241f]/90 border border-cyan-300/70 px-2 py-0.5 font-pixel text-[8px] lg:text-[9px] text-cyan-200">
                  7 СПУТНИКОВ
                </span>
              </div>

              {/* 3 Featured Showcase Pets */}
              <div className="relative z-10 grid grid-cols-3 items-end gap-1.5 lg:gap-4 pt-2">
                <div className="flex flex-col items-center text-center">
                  <div className="animate-idle-bob" style={{ filter: 'drop-shadow(0 0 12px rgba(244,63,94,0.65))' }}>
                    <PetSprite spriteKey="celestial_wolf" name="Алый Волк" size={isMobile ? 64 : 112} />
                  </div>
                  <div className="mt-1 bg-[#06181c]/92 border border-rose-400/70 px-1.5 lg:px-2.5 py-0.5 max-w-full">
                    <div className="font-pixel text-[6.5px] lg:text-[8px] text-rose-300">МИФИК</div>
                    <div className="font-heading font-bold text-[9px] lg:text-xs text-white truncate">Алый Волк Авроры</div>
                  </div>
                </div>

                <div className="flex flex-col items-center text-center -translate-y-1 lg:-translate-y-3">
                  <div className="animate-dragon-soar">
                    <PetSprite spriteKey="divine_dragon" name="Костяной Дракон" size={isMobile ? 84 : 140} />
                  </div>
                  <div className="mt-1 bg-[#050d1d]/95 border border-cyan-300/80 px-2 lg:px-3 py-0.5 max-w-full">
                    <div className="font-pixel text-[6.5px] lg:text-[8px] rgb-rainbow-text">БОЖЕСТВЕННЫЙ</div>
                    <div className="font-heading font-extrabold text-[9.5px] lg:text-sm text-amber-200 truncate">
                      Небесный Костяной Дракон
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center text-center">
                  <div className="animate-idle-bob" style={{ animationDelay: '0.35s', filter: 'drop-shadow(0 0 12px rgba(251,191,36,0.55))' }}>
                    <PetSprite spriteKey="dragon" name="Снежный Дракончик" size={isMobile ? 64 : 112} />
                  </div>
                  <div className="mt-1 bg-[#06181c]/92 border border-amber-300/70 px-1.5 lg:px-2.5 py-0.5 max-w-full">
                    <div className="font-pixel text-[6.5px] lg:text-[8px] text-amber-300">ЛЕГЕНДА</div>
                    <div className="font-heading font-bold text-[9px] lg:text-xs text-white truncate">Снежный Дракончик</div>
                  </div>
                </div>
              </div>
            </div>

            <RateBar table={PET_CHEST_RATES} />

            <div className="grid grid-cols-2 gap-2.5 lg:gap-4">
              <button
                onClick={() =>
                  triggerChest(
                    'pet',
                    () => onOpenPetChest(1),
                    'Недостаточно алмазов (нужно 400).',
                    'pet1'
                  )
                }
                disabled={diamonds < 400}
                className="store-btn-3d store-btn-emerald py-2 lg:py-3 px-3 flex items-center justify-center gap-2 font-heading font-extrabold text-sm lg:text-lg cursor-pointer tabular-nums"
              >
                <PixelDiamond size={16} />
                <span>ПРИЗВАТЬ x1 · 400</span>
              </button>
              <button
                onClick={() =>
                  triggerChest(
                    'pet',
                    () => onOpenPetChest(5),
                    'Недостаточно алмазов (нужно 1800).',
                    'pet5'
                  )
                }
                disabled={diamonds < 1800}
                className="store-btn-3d store-btn-gold py-2 lg:py-3 px-3 flex items-center justify-center gap-2 font-heading font-extrabold text-sm lg:text-lg cursor-pointer tabular-nums"
              >
                <PixelDiamond size={16} />
                <span>ПРИЗВАТЬ x5 · 1.8K</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- ANIMATED ACCESSORY FORGE VAULT CARD ---------------- */}
      {category === 'accessories' && (
        <div className="accessory-vault-card">
          <div className="relative overflow-hidden bg-gradient-to-b from-[#23103d] via-[#170b2b] to-[#0d051a] p-2 lg:p-4 flex flex-col gap-2.5 lg:gap-3.5">
            {/* Arcane Relic Stage */}
            <div className="relative overflow-hidden border-2 border-purple-400/75 bg-[#120724] min-h-[168px] lg:min-h-[268px] p-2 lg:p-3.5 flex flex-col justify-between">
              <img
                src={BG_RELIC_FORGE}
                alt="Кузница реликвий"
                className="absolute inset-0 w-full h-full object-cover object-center pixelated animate-bg-storm-drift brightness-115 contrast-110 pointer-events-none select-none"
              />
              <div
                className="absolute inset-x-0 bottom-0 h-[42%] pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(14, 4, 24, 0.82) 0%, rgba(14, 4, 24, 0.25) 60%, transparent 100%)',
                }}
              />
              <div className="mythic-shimmer opacity-80" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[170px] h-[170px] lg:w-[290px] lg:h-[290px] pointer-events-none opacity-45">
                <div
                  className="w-full h-full rounded-full animate-rune-spin"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(168,85,247,0.55), rgba(244,63,94,0.45), rgba(251,191,36,0.5), rgba(168,85,247,0.55))',
                    filter: 'blur(20px)',
                  }}
                />
              </div>

              {BANNER_SPARKLES.map((sp, i) => (
                <span
                  key={i}
                  className="divine-sparkle z-10"
                  style={{
                    left: sp.left,
                    top: sp.top,
                    width: `${sp.size}px`,
                    height: `${sp.size}px`,
                    backgroundColor: i % 2 === 0 ? '#d8b4fe' : '#fde047',
                    boxShadow: '0 0 10px #c084fc',
                    animationDelay: sp.delay,
                  }}
                />
              ))}

              <div className="relative z-10 flex flex-wrap items-start justify-between gap-2">
                <div className="bg-[#1b082e]/88 border border-purple-300/75 px-2.5 lg:px-3.5 py-1 iridescent-sweep">
                  <div className="font-heading font-extrabold text-sm lg:text-2xl text-purple-100 pixel-text-shadow leading-none">
                    КУЗНИЦА РЕЛИКВИЙ
                  </div>
                  <div className="text-[9px] lg:text-xs text-amber-100/90 mt-0.5">
                    Боевое снаряжение отряда · Бонусы атаки, крита и брони в «Сумке»
                  </div>
                </div>
                <span className="bg-[#230b3b]/90 border border-amber-300/70 px-2 py-0.5 font-pixel text-[8px] lg:text-[9px] text-amber-200">
                  9 АРТЕФАКТОВ
                </span>
              </div>

              {/* 3 Featured Relics */}
              <div className="relative z-10 grid grid-cols-3 items-end gap-1.5 lg:gap-4 pt-2">
                <div className="flex flex-col items-center text-center">
                  <div className="animate-idle-bob" style={{ filter: 'drop-shadow(0 0 12px rgba(251,191,36,0.6))' }}>
                    <ItemSprite spriteKey="aurora_crown" name="Корона Сияния" size={isMobile ? 56 : 96} />
                  </div>
                  <div className="mt-1 bg-[#140724]/92 border border-amber-300/70 px-1.5 lg:px-2.5 py-0.5 max-w-full">
                    <div className="font-pixel text-[6.5px] lg:text-[8px] text-amber-300">ЛЕГЕНДА</div>
                    <div className="font-heading font-bold text-[9px] lg:text-xs text-white truncate">Корона Сияния</div>
                  </div>
                </div>

                <div className="flex flex-col items-center text-center -translate-y-1 lg:-translate-y-3">
                  <div className="animate-idle-hover" style={{ filter: 'drop-shadow(0 0 18px rgba(244,63,94,0.85))' }}>
                    <ItemSprite spriteKey="ruby_ring" name="Перстень Затмения" size={isMobile ? 72 : 118} />
                  </div>
                  <div className="mt-1 bg-[#1a0515]/95 border border-rose-400/85 px-2 lg:px-3 py-0.5 max-w-full">
                    <div className="font-pixel text-[6.5px] lg:text-[8px] text-rose-300">МИФИК</div>
                    <div className="font-heading font-extrabold text-[9.5px] lg:text-sm text-amber-200 truncate">
                      Перстень Затмения
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center text-center">
                  <div className="animate-idle-bob" style={{ animationDelay: '0.35s', filter: 'drop-shadow(0 0 12px rgba(56,189,248,0.65))' }}>
                    <ItemSprite spriteKey="frost_blade" name="Меч Абсолютного Нуля" size={isMobile ? 56 : 96} />
                  </div>
                  <div className="mt-1 bg-[#140724]/92 border border-sky-300/70 px-1.5 lg:px-2.5 py-0.5 max-w-full">
                    <div className="font-pixel text-[6.5px] lg:text-[8px] text-amber-300">ЛЕГЕНДА</div>
                    <div className="font-heading font-bold text-[9px] lg:text-xs text-white truncate">Меч Абс. Нуля</div>
                  </div>
                </div>
              </div>
            </div>

            <RateBar table={ACCESSORY_CHEST_RATES} />

            <div className="grid grid-cols-2 gap-2.5 lg:gap-4">
              <button
                onClick={() =>
                  triggerChest(
                    'accessory',
                    () => onOpenAccessoryChest(1),
                    'Недостаточно алмазов (нужно 280).',
                    'acc1'
                  )
                }
                disabled={diamonds < 280}
                className="store-btn-3d store-btn-blue py-2 lg:py-3 px-3 flex items-center justify-center gap-2 font-heading font-extrabold text-sm lg:text-lg cursor-pointer tabular-nums"
              >
                <PixelDiamond size={16} />
                <span>КОВАТЬ x1 · 280</span>
              </button>
              <button
                onClick={() =>
                  triggerChest(
                    'accessory',
                    () => onOpenAccessoryChest(5),
                    'Недостаточно алмазов (нужно 1250).',
                    'acc5'
                  )
                }
                disabled={diamonds < 1250}
                className="store-btn-3d store-btn-gold py-2 lg:py-3 px-3 flex items-center justify-center gap-2 font-heading font-extrabold text-sm lg:text-lg cursor-pointer tabular-nums"
              >
                <PixelDiamond size={16} />
                <span>КОВАТЬ x5 · 1.25K</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- ANIMATED SUMMON / CHEST OPENING MODAL (z-[200]) ---------------- */}
      {chestResult && highestMeta && (
        <div
          className="fixed inset-0 z-[200] bg-[#060c18]/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Результат призыва"
        >
          <div
            className={`bg-[#101c2d] border-2 ${highestMeta.borderClass} max-w-4xl w-full p-5 sm:p-6 flex flex-col items-center gap-4 max-h-[92vh] overflow-y-auto`}
            style={{ boxShadow: highestMeta.glowShadow }}
          >
            {openingPhase === 'closed' ? (
              <div className="py-10 flex flex-col items-center gap-4">
                <div className="animate-chest-shake">
                  <PixelChest variant={chestVariant} open={false} size={152} />
                </div>
                <span className={`font-heading font-bold text-2xl ${highestMeta.textClass}`}>
                  Открываем призыв ({chestResult.items.length}x)...
                </span>
                <button
                  onClick={() => setOpeningPhase('revealed')}
                  className="frost-btn bg-[#243854] px-4 py-1 text-xs font-bold text-sky-100 cursor-pointer"
                >
                  Пропустить
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <PixelChest variant={chestVariant} open size={58} />
                  <div>
                    <h3 className={`font-heading font-bold text-2xl ${highestMeta.textClass} pixel-text-shadow`}>
                      Призыв завершён! ({highestMeta.label})
                    </h3>
                    <p className="text-xs text-sky-200/80 tabular-nums">
                      Всего получено слотов: {chestResult.items.length}
                      {isGrouped ? ` (сгруппировано: ${displayPulls.length} уник.)` : ''}
                    </p>
                  </div>
                </div>

                {/* Summary Strip by Rarity */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {[...RARITY_ORDER].reverse().map((r) => {
                    const cnt = rarityCounts[r] ?? 0;
                    if (cnt <= 0) return null;
                    const rm = RARITY_META[r];
                    return (
                      <div
                        key={r}
                        className={`border ${rm.borderClass} bg-[#091220] px-2.5 py-1 text-[11px] font-bold ${rm.textClass} tabular-nums`}
                      >
                        {rm.label}: {cnt}
                      </div>
                    );
                  })}
                </div>

                <div
                  className={`grid gap-2.5 w-full ${
                    displayPulls.length === 1
                      ? 'grid-cols-1 max-w-[220px]'
                      : displayPulls.length <= 5
                      ? 'grid-cols-2 sm:grid-cols-5'
                      : 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5'
                  }`}
                >
                  {displayPulls.map((entry, idx) => {
                    const rm = RARITY_META[entry.rarity];
                    const isDivine = entry.rarity === 'divine';
                    const cardContent = (
                      <>
                        {isDivine && <div className="divine-shine" />}
                        <div className="relative z-10 w-full flex items-center justify-between gap-1">
                          <span className={`text-[9px] font-bold border px-1.5 py-0.5 ${rm.badgeClass}`}>
                            {rm.shortLabel}
                          </span>
                          {entry.pullCount > 1 && (
                            <span className="font-pixel text-[9px] bg-[#070d1d] border border-amber-300/70 text-amber-200 px-1.5 py-0.5 tabular-nums">
                              x{entry.pullCount}
                            </span>
                          )}
                        </div>
                        <div className="relative z-10 w-16 h-16 flex items-center justify-center">
                          {entry.heroSpriteKey && (
                            <HeroSprite spriteKey={entry.heroSpriteKey} name={entry.name} size={62} />
                          )}
                          {entry.petSpriteKey && (
                            <PetSprite spriteKey={entry.petSpriteKey} name={entry.name} size={isDivine ? 60 : 52} />
                          )}
                          {entry.itemSpriteKey && (
                            <ItemSprite spriteKey={entry.itemSpriteKey} name={entry.name} size={48} />
                          )}
                        </div>
                        <span className="relative z-10 font-heading font-bold text-xs text-white leading-tight">
                          {entry.name}
                        </span>
                        {entry.isNew && (
                          <span className="relative z-10 text-[9px] font-pixel text-amber-300">НОВОЕ!</span>
                        )}
                        {entry.shardsGained ? (
                          <span className="relative z-10 text-[9px] font-pixel text-cyan-200 tabular-nums">
                            +{entry.shardsGained} ОСК.
                          </span>
                        ) : entry.subtitle ? (
                          <span className="relative z-10 text-[10px] text-sky-200/80">{entry.subtitle}</span>
                        ) : null}
                      </>
                    );

                    if (isDivine) {
                      return (
                        <div
                          key={`${entry.id}_${idx}`}
                          className="divine-card animate-card-pop"
                          style={{ animationDelay: `${Math.min(idx, 12) * 35}ms` }}
                        >
                          <div className="divine-card-inner p-2.5 flex flex-col items-center gap-1.5 text-center h-full">
                            {cardContent}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={`${entry.id}_${idx}`}
                        className={`${rm.bgCardClass} border-2 ${rm.borderClass} p-2.5 flex flex-col items-center gap-1.5 text-center animate-card-pop`}
                        style={{
                          boxShadow: rm.glowShadow,
                          animationDelay: `${Math.min(idx, 12) * 35}ms`,
                        }}
                      >
                        {cardContent}
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => setChestResult(null)}
                  className="frost-btn bg-[#e5a93c] text-[#09111e] font-heading font-bold text-lg px-10 py-2 cursor-pointer"
                >
                  Забрать награду
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </ScreenBackdrop>
  );
};
