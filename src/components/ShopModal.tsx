import React, { useEffect, useMemo, useState } from 'react';
import { ChestPullResult, HeroSpriteKey, Rarity, ShopCategory } from '../types';
import {
  ACCESSORY_CHEST_RATES,
  BASE_RARITY_ORDER,
  DropTable,
  GOLD_PACKS,
  HERO_CHEST_RATES,
  MYTHIC_CHEST_RATES,
  PET_CHEST_RATES,
  RARITY_META,
  RARITY_ORDER,
  compareRarity,
} from '../game/rarity';
import { getRubySummonCost, getSummonCost } from '../game/combat';
import { BG_MYTHIC_BANNER_SANCTUM } from '../assets/sprites';
import { soundManager } from '../utils/audio';
import {
  HeroSprite,
  ItemSprite,
  PetSprite,
  PixelChest,
  PixelCoin,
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
  onBuyGoldPack: (packId: string) => boolean;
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
  onBuyGoldPack,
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

  const handleBuyGoldPack = (packId: string, label: string, amount: number) => {
    if (!onBuyGoldPack(packId)) {
      setNotice('Недостаточно алмазов для покупки этого пака золота.');
      return;
    }
    soundManager.playBell();
    setNotice(`Куплено «${label}»: +${amount.toLocaleString()} золота зачислено.`);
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
    <ScreenBackdrop theme="armory" className="p-3 sm:p-4 md:p-6 overflow-y-auto gap-3 sm:gap-4">
      {/* Header + Currencies */}
      <div className="frost-panel bg-[#173660]/88 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <PixelShopStall size={32} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Призыв героев и зимний магазин
            </h2>
            <p className="text-xs text-sky-100">
              Все 18 героев, питомцы, аксессуары и золото.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 tabular-nums">
          <div className="frost-panel bg-[#1c4070] px-3 py-1.5 flex items-center gap-1.5 text-xs font-pixel text-rose-100">
            <PixelRuby size={15} />
            <span>{rubies}</span>
          </div>
          <div className="frost-panel bg-[#1c4070] px-3 py-1.5 flex items-center gap-1.5 text-xs font-pixel text-cyan-100">
            <PixelDiamond size={15} />
            <span>{diamonds.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'heroes', label: 'Призыв героев' },
            { id: 'pets', label: 'Питомцы' },
            { id: 'accessories', label: 'Аксессуары' },
            { id: 'gold', label: 'Золото' },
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
              className={`frost-btn px-5 py-2 font-heading font-bold text-base cursor-pointer ${
                active ? 'bg-[#0284c7] text-white' : 'bg-[#1a3a66]/92 text-sky-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="bg-[#153966]/95 border border-sky-300/70 px-4 py-2 text-xs font-bold text-sky-50">
          {notice}
        </div>
      )}

      {/* ---------------- ANIMATED MYTHIC ALL-HERO SUMMON BANNER ---------------- */}
      {category === 'heroes' && (
        <div className="mythic-banner-card">
          <div className="mythic-banner-card-inner p-2.5 sm:p-4 flex flex-col gap-3">
            {/* Cosmic Animated Stage */}
            <div className="relative overflow-hidden border-2 border-rose-500/65 bg-[#12070c] min-h-[270px] sm:min-h-[390px] flex flex-col justify-between p-2.5 sm:p-4">
              {/* Bright, vivid cosmic animated art backdrop */}
              <img
                src={BG_MYTHIC_BANNER_SANCTUM}
                alt="Святилище призыва"
                className="absolute inset-0 w-full h-full object-cover brightness-125 contrast-105 saturate-115 animate-bg-storm-drift pointer-events-none select-none"
              />

              {/* Subtle bottom gradient ONLY for hero nameplates */}
              <div
                className="absolute inset-x-0 bottom-0 h-[42%] pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(12, 4, 8, 0.84) 0%, rgba(12, 4, 8, 0.25) 60%, transparent 100%)',
                }}
              />
              <div className="mythic-shimmer" />

              {/* Rotating crimson-gold magic circle behind center hero */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[230px] h-[230px] sm:w-[340px] sm:h-[340px] pointer-events-none opacity-45">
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
              <div className="relative z-10 flex flex-wrap items-start justify-between gap-2">
                <div className="bg-[#16060b]/85 border border-rose-400/60 px-2.5 sm:px-3 py-1 sm:py-1.5">
                  <div className="font-heading font-extrabold text-lg sm:text-3xl tracking-wide mythic-title-text drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] leading-none">
                    ПРИЗЫВ ГЕРОЕВ
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="bg-[#14060b]/88 border border-rose-400/65 px-2 sm:px-3 py-1 sm:py-1.5 text-right tabular-nums">
                    <div className="font-pixel text-[7px] sm:text-[9px] text-rose-100">
                      ГАРАНТ ЭПИК: <span className="text-white">{pityEpic}/10</span>
                    </div>
                    <div className="font-pixel text-[7px] sm:text-[9px] text-amber-300 mt-0.5 sm:mt-1">
                      ЛЕГЕНДА: <span className="text-white">{pityLegendary}/50</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      setShowRatesDrawer((prev) => !prev);
                    }}
                    className="frost-btn bg-[#420d1a]/95 hover:bg-[#5c1425] border-rose-400/70 px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs font-bold text-rose-100 cursor-pointer"
                  >
                    {showRatesDrawer ? 'Скрыть' : 'Шансы'}
                  </button>
                </div>
              </div>

              {/* Three Huge Live Animated Mythic Heroes on Stage */}
              <div className="relative z-10 grid grid-cols-3 items-end gap-0.5 sm:gap-3 pt-3 sm:pt-4 pb-1">
                {FEATURED_TRIO.map((hero, idx) => (
                  <div
                    key={hero.spriteKey}
                    className={`flex flex-col items-center text-center ${
                      hero.elevated ? '-translate-y-1.5 sm:-translate-y-4' : ''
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
                        size={
                          isMobile
                            ? hero.elevated
                              ? 112
                              : 90
                            : hero.elevated
                            ? 232
                            : 196
                        }
                      />
                    </div>

                    <div className="mt-0.5 bg-[#12050a]/92 border border-rose-500/70 px-1.5 sm:px-2.5 py-0.5 sm:py-1 max-w-full">
                      <div className="text-[7px] sm:text-[9px] font-pixel text-rose-400 leading-none mb-0.5">
                        МИФИК
                      </div>
                      <div
                        className={`font-heading font-extrabold text-[8px] sm:text-sm leading-tight ${
                          hero.elevated ? 'mythic-title-text' : 'text-amber-100'
                        }`}
                      >
                        {hero.name}
                      </div>
                      <div className="flex items-center justify-center gap-0.5 mt-0.5">
                        {Array.from({ length: hero.stars }).map((_, sIdx) => (
                          <PixelStar key={sIdx} size={isMobile ? 7 : 10} filled />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {showRatesDrawer && (
              <div className="bg-[#12070d] border border-rose-500/55 p-3 flex flex-col gap-2">
                <div className="text-[11px] font-bold text-rose-200">
                  Шансы за алмазы (x1 / x10 / x100):
                </div>
                <RateBar table={HERO_CHEST_RATES} />
                <div className="text-[11px] font-bold text-amber-300 mt-1">
                  Шансы за рубины (Алый x1 / Алый x10):
                </div>
                <RateBar table={MYTHIC_CHEST_RATES} />
              </div>
            )}

            {/* Action Purchase Bar: Red-Black Crimson Shockwave Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5">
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
                className="summon-btn-crimson py-2.5 px-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums"
              >
                {waveBurst?.btn === 'd1' && (
                  <span key={waveBurst.key} className="summon-click-ring" />
                )}
                <span className="font-heading font-extrabold text-lg leading-none text-white">x1</span>
                <span className="flex items-center gap-1 text-[11px] sm:text-xs font-pixel mt-1 text-rose-100">
                  <PixelDiamond size={13} />
                  <span>{costX1}</span>
                </span>
              </button>

              <button
                onClick={() =>
                  triggerChest(
                    'hero',
                    () => onOpenHeroChest(10, 'normal'),
                    `Недостаточно алмазов (нужно ${costX10.toLocaleString()}).`,
                    'd10'
                  )
                }
                disabled={diamonds < costX10}
                className="summon-btn-crimson py-2.5 px-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums"
              >
                {waveBurst?.btn === 'd10' && (
                  <span key={waveBurst.key} className="summon-click-ring" />
                )}
                <span className="font-heading font-extrabold text-lg leading-none text-white">x10</span>
                <span className="flex items-center gap-1 text-[11px] sm:text-xs font-pixel mt-1 text-rose-100">
                  <PixelDiamond size={13} />
                  <span>{costX10.toLocaleString()}</span>
                </span>
              </button>

              <button
                onClick={() =>
                  triggerChest(
                    'hero',
                    () => onOpenHeroChest(100, 'normal'),
                    `Недостаточно алмазов (нужно ${costX100.toLocaleString()}).`,
                    'd100'
                  )
                }
                disabled={diamonds < costX100}
                className="summon-btn-crimson summon-btn-crimson-elite py-2.5 px-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums"
              >
                {waveBurst?.btn === 'd100' && (
                  <span key={waveBurst.key} className="summon-click-ring" />
                )}
                <span className="font-heading font-extrabold text-lg leading-none text-amber-200">x100</span>
                <span className="flex items-center gap-1 text-[11px] sm:text-xs font-pixel mt-1 text-amber-100">
                  <PixelDiamond size={13} />
                  <span>{costX100.toLocaleString()}</span>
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
                className="summon-btn-crimson py-2.5 px-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums"
              >
                {waveBurst?.btn === 'r1' && (
                  <span key={waveBurst.key} className="summon-click-ring" />
                )}
                <span className="font-heading font-extrabold text-base leading-none text-rose-200">
                  АЛЫЙ x1
                </span>
                <span className="flex items-center gap-1 text-[11px] sm:text-xs font-pixel mt-1 text-rose-100">
                  <PixelRuby size={13} />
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
                className="summon-btn-crimson summon-btn-crimson-elite py-2.5 px-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer tabular-nums col-span-2 sm:col-span-1"
              >
                {waveBurst?.btn === 'r10' && (
                  <span key={waveBurst.key} className="summon-click-ring" />
                )}
                <span className="font-heading font-extrabold text-base leading-none text-amber-200">
                  АЛЫЙ x10
                </span>
                <span className="flex items-center gap-1 text-[11px] sm:text-xs font-pixel mt-1 text-amber-100">
                  <PixelRuby size={13} />
                  <span>{rubyX10} руб.</span>
                </span>
              </button>
            </div>

            {/* Utility Bottom Row */}
            <div className="flex items-center justify-start pt-1">
              <button
                onClick={() => {
                  soundManager.playClick();
                  setSkipAnimation((prev) => !prev);
                }}
                className={`frost-btn px-4 py-1.5 text-xs font-bold cursor-pointer ${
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

      {/* ---------------- PET CHEST ---------------- */}
      {category === 'pets' && (
        <div className="max-w-2xl frost-panel bg-[#154542]/92 border-emerald-400 p-6 flex flex-col items-center gap-4 text-center">
          <div className="py-2 animate-idle-bob">
            <PixelChest variant="pet" size={120} />
          </div>
          <div>
            <h3 className="font-heading font-bold text-2xl text-emerald-200">Сундук Питомцев</h3>
            <p className="text-xs text-emerald-50/90 mt-1">
              Только верные питомцы — включая божественного Небесного Костяного Дракона (0.4%)!
            </p>
          </div>
          <RateBar table={PET_CHEST_RATES} />
          <div className="grid grid-cols-2 gap-3 w-full pt-1">
            <button
              onClick={() =>
                triggerChest(
                  'pet',
                  () => onOpenPetChest(1),
                  'Недостаточно алмазов (нужно 400).'
                )
              }
              disabled={diamonds < 400}
              className={`frost-btn py-2.5 font-heading font-bold text-base flex items-center justify-center gap-1.5 cursor-pointer ${
                diamonds >= 400 ? 'bg-emerald-500 text-white' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
              }`}
            >
              <PixelDiamond size={15} />
              <span>x1 · 400</span>
            </button>
            <button
              onClick={() =>
                triggerChest(
                  'pet',
                  () => onOpenPetChest(5),
                  'Недостаточно алмазов (нужно 1800).'
                )
              }
              disabled={diamonds < 1800}
              className={`frost-btn py-2.5 font-heading font-bold text-base flex items-center justify-center gap-1.5 cursor-pointer ${
                diamonds >= 1800 ? 'bg-[#e5a93c] text-[#09111e]' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
              }`}
            >
              <PixelDiamond size={15} />
              <span>x5 · 1800</span>
            </button>
          </div>
        </div>
      )}

      {/* ---------------- ACCESSORY CHEST ---------------- */}
      {category === 'accessories' && (
        <div className="max-w-xl frost-panel border-2 border-purple-400 bg-[#2d2154]/92 p-6 flex flex-col items-center gap-4 text-center">
          <div className="py-2 animate-idle-bob">
            <PixelChest variant="accessory" size={120} />
          </div>
          <div>
            <h3 className="font-heading font-bold text-2xl text-purple-200">Сундук Аксессуаров и Оружия</h3>
            <p className="text-xs text-purple-100/90 mt-1">
              Выбитые вещи сразу попадают в «Сумку» — их можно надевать на отряд для реального бонуса урона и брони!
            </p>
          </div>
          <RateBar table={ACCESSORY_CHEST_RATES} />
          <div className="grid grid-cols-2 gap-3 w-full pt-1">
            <button
              onClick={() =>
                triggerChest(
                  'accessory',
                  () => onOpenAccessoryChest(1),
                  'Недостаточно алмазов (нужно 280).'
                )
              }
              disabled={diamonds < 280}
              className={`frost-btn py-2.5 font-heading font-bold text-base flex items-center justify-center gap-1.5 cursor-pointer ${
                diamonds >= 280 ? 'bg-purple-500 text-white' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
              }`}
            >
              <PixelDiamond size={15} />
              <span>x1 · 280</span>
            </button>
            <button
              onClick={() =>
                triggerChest(
                  'accessory',
                  () => onOpenAccessoryChest(5),
                  'Недостаточно алмазов (нужно 1250).'
                )
              }
              disabled={diamonds < 1250}
              className={`frost-btn py-2.5 font-heading font-bold text-base flex items-center justify-center gap-1.5 cursor-pointer ${
                diamonds >= 1250 ? 'bg-[#e5a93c] text-[#09111e]' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
              }`}
            >
              <PixelDiamond size={15} />
              <span>x5 · 1250</span>
            </button>
          </div>
        </div>
      )}

      {/* ---------------- TIERED GOLD PACKS ---------------- */}
      {category === 'gold' && (
        <div className="flex flex-col gap-3">
          <div className="frost-panel bg-[#173660]/88 px-3.5 py-2 text-xs text-sky-100">
            Честный обмен алмазов на золото — от малого мешочка (100) до императорской казны (10 000).
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GOLD_PACKS.map((pack) => {
              const affordable = diamonds >= pack.diamondsCost;
              const isHighTier = pack.diamondsCost >= 4000;
              return (
                <div
                  key={pack.id}
                  className={`p-5 flex flex-col justify-between gap-4 border-2 ${
                    isHighTier
                      ? 'border-amber-300 bg-gradient-to-b from-[#3d3119]/94 to-[#1e3559]/94'
                      : 'frost-panel bg-[#183763]/92'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <PixelCoin size={isHighTier ? 42 : 34} />
                      <div>
                        <h3 className="font-heading font-bold text-lg text-white leading-tight">
                          {pack.label}
                        </h3>
                        <p className="font-pixel text-xs text-amber-300 mt-1 tabular-nums">
                          +{pack.goldAmount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {pack.bonusTag && (
                      <span className="border border-emerald-300 bg-emerald-500 text-white text-[9px] font-pixel px-1.5 py-0.5 shrink-0">
                        {pack.bonusTag}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleBuyGoldPack(pack.id, pack.label, pack.goldAmount)}
                    disabled={!affordable}
                    className={`frost-btn w-full py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 tabular-nums cursor-pointer ${
                      affordable
                        ? isHighTier
                          ? 'bg-[#e5a93c] text-[#09111e]'
                          : 'bg-[#16a34a] text-white'
                        : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    <PixelDiamond size={15} />
                    <span>{pack.diamondsCost.toLocaleString()}</span>
                  </button>
                </div>
              );
            })}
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
