import React, { useEffect, useState } from 'react';
import {
  FREE_GEM_COOLDOWN_MS,
  GEM_PACKS,
  GOLD_PACKS,
  SPECIAL_STORE_OFFERS,
  SPEED_ORIGINAL_COSTS,
  SPEED_UNLOCK_COSTS,
  SpecialStoreOffer,
} from '../game/rarity';
import { RELIC_ICON_MAP } from '../assets/sprites';
import { StoreBuffs } from '../types';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import { PixelDiamond, PixelCoin, PixelRuby } from './PixelArt';
import { GemPackArt, GoldPackArt, SpeedBoostArt } from './StoreArtwork';
import { ScreenBackdrop } from './ScreenBackdrop';
import { Check, Clock, Sparkles, Zap } from 'lucide-react';

interface GemStoreModalProps {
  diamonds: number;
  rubies: number;
  gold: number;
  speed2xUnlocked: boolean;
  speed4xUnlocked: boolean;
  freeGemNextAt: number;
  storeBuffs: StoreBuffs;
  onClaimGemPack: (packId: string) => boolean;
  onBuyGoldPack: (packId: string) => boolean;
  onBuySpeedUnlock: (tier: '2x' | '4x') => boolean;
  onBuySpecialOffer: (offerId: SpecialStoreOffer['id']) => boolean;
}

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  color: string;
  dx: number;
  dy: number;
  rot: number;
}

function formatCooldown(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const GemStoreModal: React.FC<GemStoreModalProps> = ({
  diamonds,
  rubies,
  gold,
  speed2xUnlocked,
  speed4xUnlocked,
  freeGemNextAt,
  storeBuffs,
  onClaimGemPack,
  onBuyGoldPack,
  onBuySpeedUnlock,
  onBuySpecialOffer,
}) => {
  const [now, setNow] = useState(Date.now());
  const [notice, setNotice] = useState<string | null>(null);
  const [particles, setParticles] = useState<BurstParticle[]>([]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const spawnBurst = (e: React.MouseEvent<HTMLButtonElement>, colors: string[]) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const base = Date.now() + Math.random() * 1000;
    const created: BurstParticle[] = Array.from({ length: 16 }).map((_, i) => {
      const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
      const dist = 55 + Math.random() * 75;
      return {
        id: base + i,
        x: cx,
        y: cy,
        color: colors[i % colors.length],
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 28,
        rot: Math.round(Math.random() * 360),
      };
    });
    setParticles((prev) => [...prev.slice(-32), ...created]);
    window.setTimeout(() => {
      const ids = new Set(created.map((p) => p.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 680);
  };

  const freeCooldownMs = Math.max(0, freeGemNextAt - now);

  return (
    <ScreenBackdrop theme="store" className="p-1.5 lg:p-4 overflow-y-auto gap-2 lg:gap-4 relative">
      {/* Bright sunlit Header Summary Strip */}
      <div className="store-glass px-2.5 lg:px-4 py-1.5 lg:py-2.5 flex flex-wrap items-center justify-between gap-1.5 lg:gap-2 shrink-0">
        <div>
          <h2 className="font-heading font-bold text-sm lg:text-2xl text-white pixel-text-shadow tracking-wide flex items-center gap-1.5 lg:gap-2 leading-tight">
            <Sparkles className="w-3.5 h-3.5 lg:w-5 lg:h-5 text-amber-300" />
            <span>Королевский магазин</span>
          </h2>
          <p className="hidden lg:block text-[11px] text-sky-100/95">
            Пиксельные наборы кристаллов, ускорение боя x2 / x4 и сундуки золота со скидками до 50%.
          </p>
        </div>

        <div className="flex items-center gap-1.5 lg:gap-2 tabular-nums">
          <div className="bg-[#12151f]/90 border-2 border-rose-300/80 px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1 lg:gap-1.5 text-[9px] lg:text-xs font-pixel text-rose-100">
            <PixelRuby size={11} />
            <span>{formatCompactNumber(rubies)}</span>
          </div>
          <div className="bg-[#12151f]/90 border-2 border-cyan-300/80 px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1 lg:gap-1.5 text-[9px] lg:text-xs font-pixel text-cyan-100">
            <PixelDiamond size={11} />
            <span>{formatCompactNumber(diamonds)}</span>
          </div>
          <div className="bg-[#12151f]/90 border-2 border-amber-300/85 px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1 lg:gap-1.5 text-[9px] lg:text-xs font-pixel text-amber-200">
            <PixelCoin size={12} />
            <span>{formatCompactNumber(gold)}</span>
          </div>
        </div>
      </div>

      {notice && (
        <div className="bg-[#141822]/94 border-2 border-amber-300 px-2.5 lg:px-3 py-1 lg:py-1.5 text-[10px] lg:text-xs font-bold text-white shrink-0">
          {notice}
        </div>
      )}

      {/* ---------------- SECTION 1: BATTLE SPEED BOOSTS (x2 & x4) ---------------- */}
      <section className="flex flex-col gap-1.5 lg:gap-2">
        <div className="inline-flex self-start items-center gap-1.5 lg:gap-2 bg-[#141822]/90 border-2 border-amber-300/80 px-2.5 lg:px-3 py-0.5 lg:py-1 shadow-[0_4px_10px_rgba(8,10,16,0.35)]">
          <Zap className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-amber-300" />
          <h3 className="font-heading font-bold text-xs lg:text-lg text-amber-200 tracking-wide">
            Ускорение боя навсегда
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2 lg:gap-3.5">
          {/* Speed x2 */}
          <div
            className={`store-card store-card-speed-blue relative overflow-hidden p-2 lg:p-4 flex items-center justify-between gap-2 lg:gap-3 ${
              speed2xUnlocked ? 'border-emerald-300' : ''
            }`}
          >
            <div className="flex items-center gap-2 lg:gap-3 min-w-0">
              <SpeedBoostArt tier="2x" className="w-11 h-11 lg:w-[74px] lg:h-[74px] shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1 lg:gap-1.5 flex-wrap">
                  <h4 className="font-heading font-bold text-xs lg:text-xl text-white leading-tight pixel-text-shadow">
                    Скорость боя x2
                  </h4>
                  <span className="bg-sky-400 border border-white text-[#07203d] text-[7px] lg:text-[8px] font-pixel px-1 lg:px-1.5 py-0.5">
                    -50%
                  </span>
                </div>
                <p className="hidden lg:block text-xs text-sky-50/90 mt-0.5">
                  Реально ускоряет атаки, снаряды, анимации и волны в 2 раза навсегда.
                </p>
                <p className="lg:hidden text-[9px] text-sky-50/90 mt-0.5 leading-tight">
                  Ускоряет бои и волны в 2 раза навсегда.
                </p>
              </div>
            </div>

            {speed2xUnlocked ? (
              <div className="shrink-0 flex items-center gap-1 bg-emerald-900/90 border-2 border-emerald-300 px-2 lg:px-3 py-1 lg:py-2 text-[10px] lg:text-xs font-bold text-emerald-200">
                <Check className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                <span>Куплено</span>
              </div>
            ) : (
              <div className="shrink-0 flex flex-col items-end gap-0.5 tabular-nums">
                <span className="store-old-price text-[9px] lg:text-[10px] font-pixel">
                  {formatCompactNumber(SPEED_ORIGINAL_COSTS.speed2x)}
                </span>
                <button
                  type="button"
                  disabled={diamonds < SPEED_UNLOCK_COSTS.speed2x}
                  onClick={(e) => {
                    if (onBuySpeedUnlock('2x')) {
                      soundManager.playCoinBurst();
                      spawnBurst(e, ['#38bdf8', '#7dd3fc', '#fde047']);
                      setNotice('Скорость боя x2 разблокирована навсегда!');
                    } else {
                      setNotice(`Нужно ${formatCompactNumber(SPEED_UNLOCK_COSTS.speed2x)} кристаллов.`);
                    }
                  }}
                  className="store-btn-3d store-btn-blue px-2.5 lg:px-5 py-1 lg:py-2 text-[11px] lg:text-sm font-bold flex items-center gap-1 lg:gap-1.5 cursor-pointer"
                >
                  <PixelDiamond size={12} />
                  <span>{formatCompactNumber(SPEED_UNLOCK_COSTS.speed2x)}</span>
                </button>
              </div>
            )}
          </div>

          {/* Speed x4 Hyper */}
          <div
            className={`store-card store-card-featured p-2 lg:p-4 flex items-center justify-between gap-2 lg:gap-3 relative overflow-hidden ${
              speed4xUnlocked ? 'border-emerald-300' : ''
            }`}
          >
            {!speed4xUnlocked && <div className="store-sheen" />}
            <span className="absolute top-1 right-1 lg:top-1.5 lg:right-1.5 bg-rose-600 border border-amber-200 text-white text-[7px] lg:text-[8px] font-pixel px-1 lg:px-1.5 py-0.5 z-10">
              АКЦИЯ -50%
            </span>

            <div className="relative z-10 flex items-center gap-2 lg:gap-3 min-w-0">
              <SpeedBoostArt tier="4x" className="w-11 h-11 lg:w-[74px] lg:h-[74px] shrink-0" />
              <div className="min-w-0">
                <h4 className="font-heading font-bold text-xs lg:text-xl text-amber-200 leading-tight pixel-text-shadow">
                  Гипер-скорость x4
                </h4>
                <p className="hidden lg:block text-xs text-amber-50/90 mt-0.5">
                  Максимальный турбо-фарм волн, молниеносные ульты и x4 темп боя.
                </p>
                <p className="lg:hidden text-[9px] text-amber-50/90 mt-0.5 leading-tight">
                  Турбо-фарм волн и x4 темп боя.
                </p>
              </div>
            </div>

            {speed4xUnlocked ? (
              <div className="relative z-10 shrink-0 flex items-center gap-1 bg-emerald-900/90 border-2 border-emerald-300 px-2 lg:px-3 py-1 lg:py-2 text-[10px] lg:text-xs font-bold text-emerald-200">
                <Check className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                <span>Куплено</span>
              </div>
            ) : (
              <div className="relative z-10 shrink-0 flex flex-col items-end gap-0.5 mt-3 lg:mt-4 tabular-nums">
                <span className="store-old-price text-[9px] lg:text-[10px] font-pixel bg-[#320a14]/75 px-1">
                  {formatCompactNumber(SPEED_ORIGINAL_COSTS.speed4x)}
                </span>
                <button
                  type="button"
                  disabled={diamonds < SPEED_UNLOCK_COSTS.speed4x}
                  onClick={(e) => {
                    if (onBuySpeedUnlock('4x')) {
                      soundManager.playCoinBurst();
                      spawnBurst(e, ['#fbbf24', '#f43f5e', '#fde047', '#ffffff']);
                      setNotice('Гипер-скорость боя x4 разблокирована навсегда!');
                    } else {
                      setNotice(`Нужно ${formatCompactNumber(SPEED_UNLOCK_COSTS.speed4x)} кристаллов.`);
                    }
                  }}
                  className="store-btn-3d store-btn-gold px-2.5 lg:px-5 py-1 lg:py-2 text-[11px] lg:text-sm font-bold flex items-center gap-1 lg:gap-1.5 cursor-pointer"
                >
                  <PixelDiamond size={12} />
                  <span>{formatCompactNumber(SPEED_UNLOCK_COSTS.speed4x)}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------------- SECTION 1B: PERMANENT RELIC BUFFS & ROYAL BUNDLES ---------------- */}
      <section className="flex flex-col gap-1.5 lg:gap-2">
        <div className="inline-flex self-start items-center gap-1.5 lg:gap-2 bg-[#23132c]/92 border-2 border-fuchsia-300/80 px-2.5 lg:px-3 py-0.5 lg:py-1 shadow-[0_4px_10px_rgba(8,10,16,0.35)]">
          <Sparkles className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-fuchsia-300" />
          <h3 className="font-heading font-bold text-xs lg:text-lg text-fuchsia-200 tracking-wide">
            Реликвии и наборы Императора
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 lg:gap-3">
          {SPECIAL_STORE_OFFERS.map((offer) => {
            const owned = offer.permanentBuffKey ? storeBuffs[offer.permanentBuffKey] : false;
            const affordable = diamonds >= offer.diamondsCost;
            const iconSrc = RELIC_ICON_MAP[offer.id];
            const icon = (
              <div className="relative w-14 h-14 lg:w-20 lg:h-20 flex items-center justify-center rounded-sm bg-[#09080f]/85 border border-white/15 shadow-inner overflow-hidden">
                <img
                  src={iconSrc}
                  alt={offer.label}
                  className="w-full h-full object-contain pixelated mix-blend-lighten scale-105"
                />
              </div>
            );

            return (
              <div
                key={offer.id}
                className={`store-card relative overflow-hidden p-2 lg:p-3 flex flex-col items-center justify-between gap-1.5 text-center ${
                  owned
                    ? 'border-emerald-300 bg-[#0f2620]/90'
                    : offer.id === 'bundle_emperor'
                    ? 'store-card-featured'
                    : 'bg-gradient-to-b from-[#231636]/92 to-[#130d21]/92 border-fuchsia-400/75'
                }`}
              >
                {offer.badge && !owned && (
                  <span className="absolute top-1 right-1 z-10 text-[6.5px] lg:text-[7.5px] font-pixel px-1 py-0.5 bg-fuchsia-600 text-white border border-fuchsia-200">
                    {offer.badge}
                  </span>
                )}
                <div className="h-14 lg:h-20 flex items-center justify-center">{icon}</div>
                <div>
                  <div className="font-heading font-bold text-[11px] lg:text-sm text-white leading-tight pixel-text-shadow">
                    {offer.label}
                  </div>
                  <p className="text-[8.5px] lg:text-[10px] text-slate-200/90 mt-0.5 leading-snug">
                    {offer.description}
                  </p>
                </div>

                {owned ? (
                  <div className="w-full py-1 text-[10px] lg:text-xs font-bold text-emerald-200 bg-emerald-950/90 border border-emerald-400 flex items-center justify-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Активно</span>
                  </div>
                ) : (
                  <div className="w-full flex flex-col items-center gap-0.5">
                    {offer.originalDiamondsCost && (
                      <span className="store-old-price text-[8px] font-pixel tabular-nums">
                        {formatCompactNumber(offer.originalDiamondsCost)}
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={!affordable}
                      onClick={(e) => {
                        if (onBuySpecialOffer(offer.id)) {
                          soundManager.playCoinBurst();
                          spawnBurst(e, ['#e879f9', '#fbbf24', '#38bdf8']);
                          setNotice(`Приобретено: «${offer.label}»!`);
                        } else {
                          setNotice(`Нужно ${formatCompactNumber(offer.diamondsCost)} кристаллов.`);
                        }
                      }}
                      className={`store-btn-3d w-full py-1 lg:py-1.5 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 tabular-nums cursor-pointer ${
                        offer.id === 'bundle_emperor' ? 'store-btn-gold' : 'store-btn-blue'
                      }`}
                    >
                      <PixelDiamond size={10} />
                      <span>{formatCompactNumber(offer.diamondsCost)}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------- SECTION 2: 64x64 PIXEL CRYSTAL PACKS ---------------- */}
      <section className="flex flex-col gap-1.5 lg:gap-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5 lg:gap-2">
          <div className="inline-flex items-center gap-1.5 lg:gap-2 bg-[#141822]/90 border-2 border-cyan-300/80 px-2.5 lg:px-3 py-0.5 lg:py-1 shadow-[0_4px_10px_rgba(8,10,16,0.35)]">
            <PixelDiamond size={14} />
            <h3 className="font-heading font-bold text-xs lg:text-lg text-cyan-200 tracking-wide">
              Наборы кристаллов
            </h3>
          </div>
          <span className="text-[9px] lg:text-[10px] font-bold text-white bg-[#141822]/90 border border-[#475569] px-2 lg:px-2.5 py-0.5">
            Бесплатная горсть каждые {Math.round(FREE_GEM_COOLDOWN_MS / 60000)} мин
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 lg:gap-3.5">
          {GEM_PACKS.map((pack) => {
            const isFree = pack.rubyCost === 0;
            const onCooldown = isFree && freeCooldownMs > 0;
            const canBuy = isFree ? !onCooldown : rubies >= pack.rubyCost;

            return (
              <div
                key={pack.id}
                className={`store-card relative overflow-hidden p-1.5 lg:p-3.5 flex flex-col items-center justify-between gap-1 lg:gap-2 text-center ${
                  pack.featured ? 'store-card-featured' : 'store-card-gem'
                }`}
              >
                {pack.featured && <div className="store-sheen" />}

                {pack.badge && (
                  <span
                    className={`absolute top-1 right-1 lg:top-1.5 lg:right-1.5 z-10 text-[6px] lg:text-[8px] font-pixel px-1 lg:px-1.5 py-0.5 border ${
                      pack.featured
                        ? 'bg-amber-300 text-[#231002] border-white'
                        : isFree
                        ? 'bg-emerald-500 text-white border-emerald-100'
                        : 'bg-rose-600 text-white border-rose-100'
                    }`}
                  >
                    {pack.badge}
                  </span>
                )}

                <GemPackArt variant={pack.visual} className="w-full h-12 lg:h-24 relative z-10" />

                <div className="relative z-10">
                  <div className="font-heading font-bold text-[11px] lg:text-base text-white leading-tight pixel-text-shadow">
                    {pack.label}
                  </div>
                  <div className="font-pixel text-[9px] lg:text-sm text-cyan-200 mt-0.5 tabular-nums flex items-center justify-center gap-1">
                    <PixelDiamond size={10} />
                    <span>+{formatCompactNumber(pack.gemsAmount)}</span>
                  </div>
                </div>

                <div className="relative z-10 w-full flex flex-col items-center gap-0.5">
                  {pack.originalRubyCost && (
                    <span className="store-old-price text-[8px] lg:text-[9px] font-pixel bg-[#320a14]/75 px-1 lg:px-1.5 py-[1px] inline-flex items-center gap-0.5">
                      <PixelRuby size={8} />
                      <span>{pack.originalRubyCost}</span>
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={(e) => {
                      if (onClaimGemPack(pack.id)) {
                        soundManager.playCoinBurst();
                        spawnBurst(e, ['#38bdf8', '#7dd3fc', '#e0f2fe', '#a855f7']);
                        setNotice(`Получено: +${formatCompactNumber(pack.gemsAmount)} кристаллов!`);
                      } else if (onCooldown) {
                        setNotice(`Бесплатный набор откроется через ${formatCooldown(freeCooldownMs)}.`);
                      } else {
                        setNotice(`Недостаточно рубинов (нужно ${pack.rubyCost}).`);
                      }
                    }}
                    className={`store-btn-3d w-full py-1 lg:py-2 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 lg:gap-1.5 tabular-nums cursor-pointer ${
                      pack.featured
                        ? 'store-btn-gold'
                        : isFree
                        ? 'store-btn-emerald'
                        : 'store-btn-blue'
                    }`}
                  >
                    {onCooldown ? (
                      <>
                        <Clock className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                        <span>{formatCooldown(freeCooldownMs)}</span>
                      </>
                    ) : isFree ? (
                      <span>Забрать</span>
                    ) : (
                      <>
                        <PixelRuby size={11} />
                        <span>{pack.rubyCost}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------- SECTION 3: 64x64 PIXEL GOLD COIN PACKS ---------------- */}
      <section className="flex flex-col gap-1.5 lg:gap-2 pb-1 lg:pb-2">
        <div className="inline-flex self-start items-center gap-1.5 lg:gap-2 bg-[#4f2f0d]/92 border-2 border-amber-300/85 px-2.5 lg:px-3 py-0.5 lg:py-1 shadow-[0_4px_10px_rgba(24,14,2,0.3)]">
          <PixelCoin size={14} />
          <h3 className="font-heading font-bold text-xs lg:text-lg text-amber-200 tracking-wide">
            Золото (акции до -50%)
          </h3>
        </div>

        <div className="grid grid-cols-5 gap-1.5 lg:gap-3">
          {GOLD_PACKS.map((pack) => {
            const affordable = diamonds >= pack.diamondsCost;
            return (
              <div
                key={pack.id}
                className={`store-card relative overflow-hidden p-1.5 lg:p-3 flex flex-col items-center justify-between gap-1 lg:gap-2 text-center ${
                  pack.featured ? 'store-card-featured' : 'store-card-gold'
                }`}
              >
                {pack.featured && <div className="store-sheen" />}

                {pack.bonusTag && (
                  <span
                    className={`absolute top-1 right-1 lg:top-1.5 lg:right-1.5 z-10 text-[6px] lg:text-[8px] font-pixel px-1 lg:px-1.5 py-0.5 border ${
                      pack.featured
                        ? 'bg-amber-300 text-[#231002] border-white'
                        : pack.bonusTag.includes('ХИТ')
                        ? 'bg-rose-600 text-white border-rose-100'
                        : 'bg-emerald-500 text-white border-emerald-100'
                    }`}
                  >
                    {pack.bonusTag}
                  </span>
                )}

                <GoldPackArt variant={pack.visual} className="w-full h-12 lg:h-24 relative z-10" />

                <div className="relative z-10">
                  <div className="font-heading font-bold text-[10px] lg:text-sm text-white leading-tight pixel-text-shadow">
                    {pack.label}
                  </div>
                  <div className="font-pixel text-[8px] lg:text-xs text-amber-200 mt-0.5 tabular-nums">
                    +{formatCompactNumber(pack.goldAmount)}
                  </div>
                </div>

                <div className="relative z-10 w-full flex flex-col items-center gap-0.5">
                  {pack.originalDiamondsCost && (
                    <span className="store-old-price text-[8px] lg:text-[9px] font-pixel bg-[#320a14]/75 px-1 lg:px-1.5 py-[1px] tabular-nums">
                      {formatCompactNumber(pack.originalDiamondsCost)}
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={(e) => {
                      if (onBuyGoldPack(pack.id)) {
                        soundManager.playCoinBurst();
                        spawnBurst(e, ['#fde047', '#f59e0b', '#fef9c3', '#38bdf8']);
                        setNotice(`Куплено «${pack.label}»: +${formatCompactNumber(pack.goldAmount)} золота!`);
                      } else {
                        setNotice('Недостаточно кристаллов для покупки этого набора.');
                      }
                    }}
                    className={`store-btn-3d w-full py-1 lg:py-2 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 tabular-nums cursor-pointer ${
                      pack.featured ? 'store-btn-gold' : 'store-btn-emerald'
                    }`}
                  >
                    <PixelDiamond size={10} />
                    <span>{formatCompactNumber(pack.diamondsCost)}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Flying Crystal / Gold Burst Particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="fixed w-3 h-3 pointer-events-none z-[120] store-burst-particle"
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            backgroundColor: p.color,
            boxShadow: `0 0 10px ${p.color}`,
            transform: `rotate(${p.rot}deg)`,
            ['--bx' as string]: `${p.dx}px`,
            ['--by' as string]: `${p.dy}px`,
          }}
        />
      ))}
    </ScreenBackdrop>
  );
};
