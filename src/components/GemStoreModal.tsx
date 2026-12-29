import React, { useEffect, useState } from 'react';
import {
  FREE_GEM_COOLDOWN_MS,
  GEM_PACKS,
  GOLD_PACKS,
  SPEED_UNLOCK_COSTS,
} from '../game/rarity';
import { soundManager } from '../utils/audio';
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
  onClaimGemPack: (packId: string) => boolean;
  onBuyGoldPack: (packId: string) => boolean;
  onBuySpeedUnlock: (tier: '2x' | '4x') => boolean;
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
  onClaimGemPack,
  onBuyGoldPack,
  onBuySpeedUnlock,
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
    <ScreenBackdrop theme="armory" className="p-2.5 lg:p-4 overflow-y-auto gap-3 lg:gap-4 relative">
      {/* Header Summary Strip */}
      <div className="store-glass px-3 lg:px-4 py-2 lg:py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div>
          <h2 className="font-heading font-bold text-lg lg:text-2xl text-white tracking-wide flex items-center gap-2 leading-tight">
            <Sparkles className="w-4 h-4 lg:w-5 lg:h-5 text-cyan-300" />
            <span>Магазин кристаллов, скорости и золота</span>
          </h2>
          <p className="hidden lg:block text-[11px] text-sky-200/85">
            Всё в одном месте без вкладок: наборы кристаллов, ускорение боя x2 / x4 и полные сундуки золота.
          </p>
        </div>

        <div className="flex items-center gap-2 tabular-nums">
          <div className="bg-[#081326]/85 border border-rose-400/50 px-2.5 py-1 flex items-center gap-1.5 text-[10px] lg:text-xs font-pixel text-rose-100">
            <PixelRuby size={13} />
            <span>{rubies.toLocaleString()}</span>
          </div>
          <div className="bg-[#081326]/85 border border-cyan-400/50 px-2.5 py-1 flex items-center gap-1.5 text-[10px] lg:text-xs font-pixel text-cyan-100">
            <PixelDiamond size={13} />
            <span>{diamonds.toLocaleString()}</span>
          </div>
          <div className="bg-[#081326]/85 border border-amber-400/50 px-2.5 py-1 flex items-center gap-1.5 text-[10px] lg:text-xs font-pixel text-amber-200">
            <PixelCoin size={14} />
            <span>{gold.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {notice && (
        <div className="bg-[#0b2945]/95 border border-cyan-300/70 px-3 py-1.5 text-xs font-bold text-cyan-100 shrink-0">
          {notice}
        </div>
      )}

      {/* ---------------- SECTION 1: BATTLE SPEED BOOSTS (x2 & x4) ---------------- */}
      <section className="flex flex-col gap-2">
        <div className="inline-flex self-start items-center gap-2 bg-[#071326]/82 border border-amber-400/35 px-2.5 py-1">
          <Zap className="w-4 h-4 text-amber-300" />
          <h3 className="font-heading font-bold text-base lg:text-lg text-amber-200 tracking-wide">
            Ускорение боя навсегда
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-3.5">
          {/* Speed x2 */}
          <div
            className={`store-card p-3 lg:p-4 flex items-center justify-between gap-3 ${
              speed2xUnlocked
                ? 'border-emerald-400/80'
                : 'border-sky-400/70 shadow-[0_0_20px_rgba(56,189,248,0.2)]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <SpeedBoostArt tier="2x" className="w-16 h-16 lg:w-20 lg:h-20 shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="font-heading font-bold text-base lg:text-xl text-white leading-tight">
                    Скорость боя x2
                  </h4>
                  <span className="bg-sky-500/90 border border-sky-200 text-white text-[8px] font-pixel px-1.5 py-0.5">
                    НАВСЕГДА
                  </span>
                </div>
                <p className="text-[10px] lg:text-xs text-sky-100/85 mt-0.5">
                  Реально ускоряет все атаки, снаряды, анимации и смену волн в 2 раза.
                </p>
              </div>
            </div>

            {speed2xUnlocked ? (
              <div className="shrink-0 flex items-center gap-1.5 bg-emerald-950/80 border border-emerald-400 px-3 py-2 text-xs font-bold text-emerald-300">
                <Check className="w-4 h-4" />
                <span>Куплено</span>
              </div>
            ) : (
              <button
                type="button"
                disabled={diamonds < SPEED_UNLOCK_COSTS.speed2x}
                onClick={(e) => {
                  if (onBuySpeedUnlock('2x')) {
                    soundManager.playCoinBurst();
                    spawnBurst(e, ['#38bdf8', '#7dd3fc', '#fde047']);
                    setNotice('Скорость боя x2 разблокирована навсегда!');
                  } else {
                    setNotice(`Нужно ${SPEED_UNLOCK_COSTS.speed2x.toLocaleString()} кристаллов.`);
                  }
                }}
                className="store-btn-3d store-btn-blue shrink-0 px-3.5 lg:px-5 py-2 lg:py-2.5 text-xs lg:text-sm font-bold flex items-center gap-1.5 tabular-nums cursor-pointer"
              >
                <PixelDiamond size={14} />
                <span>{SPEED_UNLOCK_COSTS.speed2x.toLocaleString()}</span>
              </button>
            )}
          </div>

          {/* Speed x4 Hyper */}
          <div
            className={`store-card store-card-featured p-3 lg:p-4 flex items-center justify-between gap-3 relative overflow-hidden ${
              speed4xUnlocked ? 'border-emerald-400/80' : ''
            }`}
          >
            {!speed4xUnlocked && <div className="store-sheen" />}
            <span className="absolute top-1.5 right-1.5 bg-rose-600 border border-amber-200 text-white text-[8px] font-pixel px-1.5 py-0.5 z-10">
              ХИТ
            </span>

            <div className="relative z-10 flex items-center gap-3 min-w-0">
              <SpeedBoostArt tier="4x" className="w-16 h-16 lg:w-20 lg:h-20 shrink-0" />
              <div className="min-w-0">
                <h4 className="font-heading font-bold text-base lg:text-xl text-amber-200 leading-tight">
                  Гипер-скорость x4
                </h4>
                <p className="text-[10px] lg:text-xs text-rose-100/90 mt-0.5">
                  Максимальный турбо-фарм волн, мгновенные способности и x4 темп боя.
                </p>
              </div>
            </div>

            {speed4xUnlocked ? (
              <div className="relative z-10 shrink-0 flex items-center gap-1.5 bg-emerald-950/80 border border-emerald-400 px-3 py-2 text-xs font-bold text-emerald-300">
                <Check className="w-4 h-4" />
                <span>Куплено</span>
              </div>
            ) : (
              <button
                type="button"
                disabled={diamonds < SPEED_UNLOCK_COSTS.speed4x}
                onClick={(e) => {
                  if (onBuySpeedUnlock('4x')) {
                    soundManager.playCoinBurst();
                    spawnBurst(e, ['#fbbf24', '#f43f5e', '#fde047', '#ffffff']);
                    setNotice('Гипер-скорость боя x4 разблокирована навсегда!');
                  } else {
                    setNotice(`Нужно ${SPEED_UNLOCK_COSTS.speed4x.toLocaleString()} кристаллов.`);
                  }
                }}
                className="store-btn-3d store-btn-gold relative z-10 shrink-0 px-3.5 lg:px-5 py-2 lg:py-2.5 text-xs lg:text-sm font-bold flex items-center gap-1.5 tabular-nums cursor-pointer"
              >
                <PixelDiamond size={14} />
                <span>{SPEED_UNLOCK_COSTS.speed4x.toLocaleString()}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ---------------- SECTION 2: 3D CRYSTAL PACKS ---------------- */}
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 bg-[#071326]/82 border border-cyan-400/35 px-2.5 py-1">
            <PixelDiamond size={16} />
            <h3 className="font-heading font-bold text-base lg:text-lg text-cyan-200 tracking-wide">
              Наборы кристаллов
            </h3>
          </div>
          <span className="text-[10px] font-bold text-sky-100 bg-[#071326]/80 border border-white/15 px-2 py-0.5">
            Бесплатная горсть каждые {Math.round(FREE_GEM_COOLDOWN_MS / 60000)} мин
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:gap-3.5">
          {GEM_PACKS.map((pack) => {
            const isFree = pack.rubyCost === 0;
            const onCooldown = isFree && freeCooldownMs > 0;
            const canBuy = isFree ? !onCooldown : rubies >= pack.rubyCost;

            return (
              <div
                key={pack.id}
                className={`store-card relative overflow-hidden p-2.5 lg:p-3.5 flex flex-col items-center justify-between gap-2 text-center ${
                  pack.featured
                    ? 'store-card-featured'
                    : 'border-cyan-400/55 shadow-[0_0_16px_rgba(56,189,248,0.16)]'
                }`}
              >
                {pack.featured && <div className="store-sheen" />}

                {pack.badge && (
                  <span
                    className={`absolute top-1.5 right-1.5 z-10 text-[8px] font-pixel px-1.5 py-0.5 border ${
                      pack.featured
                        ? 'bg-amber-400 text-[#0b1320] border-white'
                        : isFree
                        ? 'bg-emerald-500 text-white border-emerald-200'
                        : 'bg-rose-600 text-white border-rose-200'
                    }`}
                  >
                    {pack.badge}
                  </span>
                )}

                <GemPackArt variant={pack.visual} className="w-full h-20 lg:h-24 relative z-10" />

                <div className="relative z-10">
                  <div className="font-heading font-bold text-sm lg:text-base text-white leading-tight">
                    {pack.label}
                  </div>
                  <div className="font-pixel text-[11px] lg:text-sm text-cyan-200 mt-0.5 tabular-nums flex items-center justify-center gap-1">
                    <PixelDiamond size={12} />
                    <span>+{pack.gemsAmount.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={(e) => {
                    if (onClaimGemPack(pack.id)) {
                      soundManager.playCoinBurst();
                      spawnBurst(e, ['#38bdf8', '#7dd3fc', '#e0f2fe', '#a855f7']);
                      setNotice(`Получено: +${pack.gemsAmount.toLocaleString()} кристаллов!`);
                    } else if (onCooldown) {
                      setNotice(`Бесплатный набор откроется через ${formatCooldown(freeCooldownMs)}.`);
                    } else {
                      setNotice(`Недостаточно рубинов (нужно ${pack.rubyCost}).`);
                    }
                  }}
                  className={`store-btn-3d relative z-10 w-full py-1.5 lg:py-2 text-xs font-bold flex items-center justify-center gap-1.5 tabular-nums cursor-pointer ${
                    pack.featured
                      ? 'store-btn-gold'
                      : isFree
                      ? 'store-btn-emerald'
                      : 'store-btn-blue'
                  }`}
                >
                  {onCooldown ? (
                    <>
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatCooldown(freeCooldownMs)}</span>
                    </>
                  ) : isFree ? (
                    <span>Забрать</span>
                  ) : (
                    <>
                      <PixelRuby size={13} />
                      <span>{pack.rubyCost}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------- SECTION 3: 3D GOLD COIN PACKS (MOVED FROM SUMMON) ---------------- */}
      <section className="flex flex-col gap-2 pb-2">
        <div className="inline-flex self-start items-center gap-2 bg-[#071326]/82 border border-amber-400/35 px-2.5 py-1">
          <PixelCoin size={16} />
          <h3 className="font-heading font-bold text-base lg:text-lg text-amber-200 tracking-wide">
            Золото (увеличенные наборы)
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 lg:gap-3">
          {GOLD_PACKS.map((pack) => {
            const affordable = diamonds >= pack.diamondsCost;
            return (
              <div
                key={pack.id}
                className={`store-card relative overflow-hidden p-2.5 lg:p-3 flex flex-col items-center justify-between gap-2 text-center ${
                  pack.featured
                    ? 'store-card-featured'
                    : 'border-amber-400/50 shadow-[0_0_16px_rgba(250,204,21,0.12)]'
                }`}
              >
                {pack.featured && <div className="store-sheen" />}

                {pack.bonusTag && (
                  <span
                    className={`absolute top-1.5 right-1.5 z-10 text-[7px] lg:text-[8px] font-pixel px-1.5 py-0.5 border ${
                      pack.featured
                        ? 'bg-amber-400 text-[#0b1320] border-white'
                        : pack.bonusTag === 'ХИТ'
                        ? 'bg-rose-600 text-white border-rose-200'
                        : 'bg-emerald-500 text-white border-emerald-200'
                    }`}
                  >
                    {pack.bonusTag}
                  </span>
                )}

                <GoldPackArt variant={pack.visual} className="w-full h-20 lg:h-24 relative z-10" />

                <div className="relative z-10">
                  <div className="font-heading font-bold text-xs lg:text-sm text-white leading-tight">
                    {pack.label}
                  </div>
                  <div className="font-pixel text-[10px] lg:text-xs text-amber-300 mt-0.5 tabular-nums">
                    +{pack.goldAmount.toLocaleString()}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!affordable}
                  onClick={(e) => {
                    if (onBuyGoldPack(pack.id)) {
                      soundManager.playCoinBurst();
                      spawnBurst(e, ['#fde047', '#f59e0b', '#fef9c3', '#38bdf8']);
                      setNotice(`Куплено «${pack.label}»: +${pack.goldAmount.toLocaleString()} золота!`);
                    } else {
                      setNotice('Недостаточно кристаллов для покупки этого набора.');
                    }
                  }}
                  className={`store-btn-3d relative z-10 w-full py-1.5 lg:py-2 text-xs font-bold flex items-center justify-center gap-1 tabular-nums cursor-pointer ${
                    pack.featured ? 'store-btn-gold' : 'store-btn-emerald'
                  }`}
                >
                  <PixelDiamond size={12} />
                  <span>{pack.diamondsCost.toLocaleString()}</span>
                </button>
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
