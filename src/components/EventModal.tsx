import React, { useEffect, useState } from 'react';
import { WINTER_CALENDAR } from '../data/heroesData';
import { BG_XMAS_EVENT_BANNER } from '../assets/sprites';
import { getIceSummonCost } from '../game/combat';
import { BASE_RARITY_ORDER, RARITY_META, XMAS_CHEST_RATES } from '../game/rarity';
import { ChestPullResult } from '../types';
import { soundManager } from '../utils/audio';
import {
  HeroSprite,
  PixelChristmasTree,
  PixelSnowman,
  PixelOrnament,
  PixelGiftBox,
  PixelDiamond,
  PixelCoin,
  PixelRuby,
  PixelSnowflake,
  PixelIceCrystal,
  PixelStar,
} from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';
import { HeroCardBackdrop } from './HeroCardBackdrop';
import { IceCatchGame } from './IceCatchGame';
import { CheckCircle2, Clock, Lock, Sparkles, Gamepad2, Calendar, Store, Info, X } from 'lucide-react';

interface EventModalProps {
  claimedDay: number;
  nextClaimAt: number;
  snowflakes: number;
  ice: number;
  onClaimDailyGift: () => boolean;
  onBuySnowflakeOffer: (offerId: 'gold' | 'diamonds' | 'ruby' | 'ice') => boolean;
  onOpenXmasChest: (count: 1 | 10) => ChestPullResult | null;
  onAddIceReward: (ice: number, snowflakes: number, diamonds: number) => void;
}

type EventSubTab = 'summon' | 'minigame' | 'calendar' | 'shop';

const DAY_MS = 24 * 60 * 60 * 1000;

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export const EventModal: React.FC<EventModalProps> = ({
  claimedDay,
  nextClaimAt,
  snowflakes,
  ice,
  onClaimDailyGift,
  onBuySnowflakeOffer,
  onOpenXmasChest,
  onAddIceReward,
}) => {
  const [subTab, setSubTab] = useState<EventSubTab>('summon');
  const [now, setNow] = useState(Date.now());
  const [notice, setNotice] = useState<string | null>(null);
  const [showOdds, setShowOdds] = useState(false);
  const [skipAnim, setSkipAnim] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [pullResult, setPullResult] = useState<ChestPullResult | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const currentDayNum = claimedDay >= WINTER_CALENDAR.length ? WINTER_CALENDAR.length : claimedDay + 1;
  const remainingMs = Math.max(0, nextClaimAt - now);
  const canClaimToday = claimedDay < WINTER_CALENDAR.length && remainingMs === 0;

  const cost1 = getIceSummonCost(1);
  const cost10 = getIceSummonCost(10);

  const handleClaim = () => {
    if (!onClaimDailyGift()) {
      setNotice('Следующий подарок откроется позже.');
      return;
    }
    soundManager.playVictory();
    setNotice(`Подарок за день ${currentDayNum} получен! Следующий — через 24 часа.`);
  };

  const handleSnowOffer = (id: 'gold' | 'diamonds' | 'ruby' | 'ice', label: string) => {
    if (!onBuySnowflakeOffer(id)) {
      setNotice('Недостаточно снежинок. Играйте в мини-игру, проходите волны и нажимайте на ёлку!');
      return;
    }
    soundManager.playBell();
    setNotice(`Обмен выполнен: ${label}.`);
  };

  const handleIceSummon = (count: 1 | 10) => {
    const needed = getIceSummonCost(count);
    if (ice < needed) {
      setNotice(`Нужно ${needed} Льда. Сыграйте в «Охоту за льдом» или обменяйте снежинки!`);
      return;
    }
    const res = onOpenXmasChest(count);
    if (!res) return;
    setNotice(null);
    if (skipAnim) {
      soundManager.playVictory();
      setPullResult(res);
      return;
    }
    soundManager.playSummon();
    setRevealing(true);
    window.setTimeout(() => {
      setRevealing(false);
      soundManager.playVictory();
      setPullResult(res);
    }, 620);
  };

  const subTabs: Array<{ id: EventSubTab; label: string; icon: React.ReactNode }> = [
    { id: 'summon', label: 'Призыв за Лёд', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'minigame', label: 'Мини-игра', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
    { id: 'calendar', label: 'Календарь', icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'shop', label: 'Лавка', icon: <Store className="w-3.5 h-3.5" /> },
  ];

  return (
    <ScreenBackdrop theme="winter" className="p-2 lg:p-5 overflow-y-auto gap-1.5 lg:gap-4">
      {/* Header */}
      <div className="frost-panel bg-[#173660]/90 px-2.5 lg:px-4 py-1 lg:py-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <PixelChristmasTree size={24} className="lg:w-8 lg:h-8" />
          <div>
            <h2 className="font-heading font-bold text-base lg:text-2xl text-white pixel-text-shadow leading-tight">
              Новогоднее событие: Ледяной Фестиваль
            </h2>
            <p className="hidden lg:block text-xs text-sky-100">
              Ловите кристаллы льда, призывайте 8 рождественских героев и забирайте подарки каждый день.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 lg:gap-2 tabular-nums">
          <div className="frost-panel bg-[#123663] px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1">
            <PixelIceCrystal size={14} />
            <span className="font-pixel text-[9px] lg:text-xs text-sky-200">{ice}</span>
            <span className="hidden lg:inline text-[10px] text-sky-100/90">льда</span>
          </div>
          <div className="frost-panel bg-[#1c4070] px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1">
            <PixelSnowflake size={14} />
            <span className="font-pixel text-[9px] lg:text-xs text-cyan-100">{snowflakes}</span>
            <span className="hidden lg:inline text-[10px] text-sky-100/90">снеж.</span>
          </div>
        </div>
      </div>

      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 lg:gap-2 shrink-0">
        {subTabs.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundManager.playClick();
                setSubTab(t.id);
              }}
              className={`frost-btn px-2.5 lg:px-4 py-1 lg:py-1.5 text-[11px] lg:text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                active
                  ? t.id === 'summon'
                    ? 'bg-gradient-to-b from-rose-500 to-rose-700 text-white'
                    : 'bg-sky-500 text-white'
                  : 'bg-[#1a3a66]/92 text-sky-50'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.id === 'calendar' && canClaimToday && (
                <span className="w-2 h-2 bg-amber-300 border border-[#09111e] rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="bg-[#153966]/95 border border-sky-300/70 px-3 py-1.5 text-xs font-bold text-sky-50 shrink-0">
          {notice}
        </div>
      )}

      {/* ---------------- TAB 1: CHRISTMAS HERO SUMMON BANNER (NO CHEST BOX) ---------------- */}
      {subTab === 'summon' && (
        <div className="xmas-banner-card w-full">
          <div className="relative overflow-hidden bg-[#0a1c38] flex flex-col">
            {/* Animated Winter Palace Aurora Backdrop */}
            <img
              src={BG_XMAS_EVENT_BANNER}
              alt="Новогодний дворец с северным сиянием"
              className="absolute inset-0 w-full h-full object-cover object-center pixelated opacity-80 select-none pointer-events-none"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,18,40,0.48) 0%, rgba(10,28,58,0.12) 48%, rgba(7,16,34,0.88) 100%)',
              }}
            />

            {/* Top Banner Strip */}
            <div className="relative z-10 px-3 lg:px-5 pt-1.5 lg:pt-3 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 lg:gap-2">
                <PixelOrnament color="red" size={16} />
                <span className="font-heading font-bold text-base lg:text-3xl text-amber-200 pixel-text-shadow leading-none">
                  Рождественский призыв (8 героев)
                </span>
                <PixelOrnament color="gold" size={16} />
              </div>

              <div className="flex items-center gap-1.5 lg:gap-2">
                <button
                  type="button"
                  onClick={() => setSkipAnim((v) => !v)}
                  className="frost-btn bg-[#13325b]/90 text-sky-100 text-[10px] lg:text-xs font-bold px-2 lg:px-2.5 py-0.5 lg:py-1 cursor-pointer"
                >
                  {skipAnim ? 'Без анимации' : 'Анимация: вкл'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowOdds((v) => !v)}
                  className="frost-btn bg-[#0e3f6b]/90 text-sky-100 text-[10px] lg:text-xs font-bold px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1 cursor-pointer"
                >
                  <Info className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                  <span>Шансы</span>
                </button>
              </div>
            </div>

            {showOdds && (
              <div className="relative z-20 mx-3 lg:mx-5 mt-2 bg-[#0d2240]/95 border-2 border-sky-300/70 p-2.5 flex flex-wrap gap-3 text-[11px] font-bold">
                {BASE_RARITY_ORDER.map((r) => (
                  <span key={r} className={RARITY_META[r].textClass}>
                    {RARITY_META[r].label}: {XMAS_CHEST_RATES[r]}%
                  </span>
                ))}
              </div>
            )}

            {/* Featured Festive Trio Showcase (Mythic Crimson Snow Maiden center!) */}
            <div className="relative z-10 grid grid-cols-3 items-end gap-1 lg:gap-4 px-2 lg:px-10 pt-1 lg:pt-2 pb-1 min-h-[126px] lg:min-h-[245px]">
              {/* Left: Legendary General Santa */}
              <div className="flex flex-col items-center">
                <div className="relative flex items-center justify-center">
                  <div
                    className="absolute w-20 h-20 lg:w-36 lg:h-36 rounded-full opacity-45"
                    style={{
                      background: 'radial-gradient(circle, rgba(251,191,36,0.55) 0%, transparent 72%)',
                    }}
                  />
                  <div className="animate-idle-bob">
                    <HeroSprite
                      spriteKey="xmas_santa"
                      name="Генерал Санта"
                      size={112}
                      className="max-w-[68px] max-h-[68px] lg:max-w-[132px] lg:max-h-[132px]"
                    />
                  </div>
                </div>
                <span className="mt-0.5 px-1.5 py-0.5 text-[7px] lg:text-[10px] font-bold border bg-yellow-400 text-[#0b1320] border-yellow-100 leading-none">
                  ЛЕГЕНДАРНЫЙ
                </span>
                <span className="font-heading font-bold text-[11px] lg:text-base text-white pixel-text-shadow truncate max-w-full">
                  Генерал Санта
                </span>
              </div>

              {/* Center Elevated: MYTHIC Алая Снегурочка */}
              <div className="flex flex-col items-center -mb-0.5">
                <div className="relative flex items-center justify-center">
                  <div
                    className="absolute w-24 h-24 lg:w-48 lg:h-48 rounded-full hero-bg-ring opacity-75"
                    style={{
                      background: 'radial-gradient(circle, rgba(244,63,94,0.55) 0%, rgba(250,204,21,0.3) 46%, transparent 74%)',
                    }}
                  />
                  <div className="animate-idle-hover relative z-10">
                    <HeroSprite
                      spriteKey="xmas_snow_vixen"
                      name="Алая Снегурочка"
                      size={168}
                      className="max-w-[92px] max-h-[92px] lg:max-w-[186px] lg:max-h-[186px] drop-shadow-[0_0_16px_rgba(244,63,94,0.75)]"
                    />
                  </div>
                </div>
                <span className="mt-0.5 px-2 py-0.5 text-[8px] lg:text-[10px] font-bold border bg-rose-600 text-white border-amber-200 shadow-[0_0_12px_rgba(244,63,94,0.75)] leading-none">
                  МИФИК
                </span>
                <span className="font-heading font-bold text-xs lg:text-xl text-amber-200 pixel-text-shadow truncate max-w-full">
                  Алая Снегурочка
                </span>
              </div>

              {/* Right: Epic Snow Princess */}
              <div className="flex flex-col items-center">
                <div className="relative flex items-center justify-center">
                  <div
                    className="absolute w-20 h-20 lg:w-36 lg:h-36 rounded-full opacity-45"
                    style={{
                      background: 'radial-gradient(circle, rgba(56,189,248,0.55) 0%, transparent 72%)',
                    }}
                  />
                  <div className="animate-idle-bob" style={{ animationDelay: '300ms' }}>
                    <HeroSprite
                      spriteKey="xmas_frost_queen"
                      name="Снежная Принцесса"
                      size={112}
                      className="max-w-[68px] max-h-[68px] lg:max-w-[132px] lg:max-h-[132px]"
                    />
                  </div>
                </div>
                <span className="mt-0.5 px-1.5 py-0.5 text-[7px] lg:text-[10px] font-bold border bg-purple-500 text-white border-purple-200 leading-none">
                  ЭПИЧЕСКИЙ
                </span>
                <span className="font-heading font-bold text-[11px] lg:text-base text-white pixel-text-shadow truncate max-w-full">
                  Снежная Принцесса
                </span>
              </div>
            </div>

            {/* Festive Summon Action Strip (for Ice Currency) */}
            <div className="relative z-10 bg-[#0b1b36]/90 border-t-2 border-sky-400/50 px-3 lg:px-6 py-1.5 lg:py-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-[10px] lg:text-xs text-sky-100 leading-snug">
                В баннере только <span className="text-amber-200 font-bold">8 новогодних героев</span> (включая мифика <span className="text-rose-300 font-bold">Алую Снегурочку</span>).
              </div>

              <div className="flex items-center gap-2 lg:gap-2.5">
                <button
                  type="button"
                  disabled={revealing || ice < cost1}
                  onClick={() => handleIceSummon(1)}
                  className="xmas-btn-ice px-3 lg:px-6 py-1.5 lg:py-2.5 font-heading font-bold text-xs lg:text-base flex items-center gap-1.5 lg:gap-2 cursor-pointer tabular-nums"
                >
                  <span>Призвать x1</span>
                  <span className="flex items-center gap-1 font-pixel text-[9px] lg:text-[10px] text-sky-100">
                    <PixelIceCrystal size={13} /> {cost1}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={revealing || ice < cost10}
                  onClick={() => handleIceSummon(10)}
                  className="xmas-btn-festive px-3 lg:px-7 py-1.5 lg:py-2.5 font-heading font-bold text-xs lg:text-base flex items-center gap-1.5 lg:gap-2 cursor-pointer tabular-nums"
                >
                  <Sparkles className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-amber-300" />
                  <span>Призвать x10</span>
                  <span className="flex items-center gap-1 font-pixel text-[9px] lg:text-[10px] text-amber-100">
                    <PixelIceCrystal size={13} /> {cost10}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- TAB 2: WINTER MINI-GAME ---------------- */}
      {subTab === 'minigame' && (
        <IceCatchGame onClaimReward={onAddIceReward} />
      )}

      {/* ---------------- TAB 3: 7-DAY ADVENT CALENDAR ---------------- */}
      {subTab === 'calendar' && (
        <div className="frost-panel-amber bg-[#183763]/92 p-3.5 lg:p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <PixelGiftBox size={28} />
              <div>
                <h3 className="font-heading font-bold text-lg lg:text-xl text-amber-300">
                  Ежедневный новогодний календарь (7 дней)
                </h3>
                <p className="text-[11px] lg:text-xs text-sky-100/90">
                  Заходи раз в сутки, чтобы забирать подарки.
                </p>
              </div>
            </div>

            {claimedDay >= WINTER_CALENDAR.length ? (
              <div className="inline-flex items-center gap-2 bg-[#10382a] border border-emerald-400 px-3 py-1.5 text-emerald-200 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Весь календарь собран!</span>
              </div>
            ) : canClaimToday ? (
              <button
                onClick={handleClaim}
                className="frost-btn bg-[#e5a93c] text-[#09111e] font-heading font-bold text-sm lg:text-base px-4 py-1.5 flex items-center gap-2 cursor-pointer"
              >
                <PixelGiftBox size={20} />
                <span>Забрать день {currentDayNum}</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 bg-[#122b4f] border-2 border-[#4e7fb8] px-3 py-1.5 text-sky-100 text-[10px] font-pixel tabular-nums">
                <Clock className="w-3.5 h-3.5 text-amber-300" />
                <span>{formatRemaining(remainingMs)}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-4 lg:grid-cols-7 gap-2">
            {WINTER_CALENDAR.map((gift) => {
              const isClaimed = gift.day <= claimedDay;
              const isToday = gift.day === currentDayNum && canClaimToday;
              const isLocked = !isClaimed && !isToday;

              return (
                <div
                  key={gift.day}
                  className={`p-2 lg:p-3 border-2 flex flex-col items-center gap-1.5 text-center ${
                    isClaimed
                      ? 'bg-[#123b30] border-emerald-400/85'
                      : isToday
                      ? 'bg-[#3d3417] border-amber-300 shadow-[0_0_16px_rgba(250,204,21,0.38)]'
                      : 'bg-[#132f57] border-[#4270a6]'
                  }`}
                >
                  <span className="font-pixel text-[8px] lg:text-[9px] text-sky-100">ДЕНЬ {gift.day}</span>
                  <PixelOrnament
                    color={gift.day === 7 ? 'gold' : gift.day % 2 === 0 ? 'blue' : 'red'}
                    size={20}
                  />
                  <div className="flex flex-col gap-0.5 text-[9px] lg:text-[10px] font-bold tabular-nums">
                    <span className="flex items-center justify-center gap-1 text-cyan-200">
                      <PixelDiamond size={11} /> +{gift.diamonds.toLocaleString()}
                    </span>
                    <span className="flex items-center justify-center gap-1 text-amber-200">
                      <PixelCoin size={11} /> +{gift.gold.toLocaleString()}
                    </span>
                    {gift.ice > 0 && (
                      <span className="flex items-center justify-center gap-1 text-sky-200">
                        <PixelIceCrystal size={11} /> +{gift.ice}
                      </span>
                    )}
                    {gift.rubies > 0 && (
                      <span className="flex items-center justify-center gap-1 text-rose-200">
                        <PixelRuby size={11} /> +{gift.rubies}
                      </span>
                    )}
                  </div>
                  <div className="mt-auto">
                    {isClaimed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                    ) : isToday ? (
                      <span className="text-[8px] font-pixel text-amber-300">ГОТОВО</span>
                    ) : isLocked ? (
                      <Lock className="w-3 h-3 text-sky-200/75" />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------- TAB 4: SNOWMAN SHOP ---------------- */}
      {subTab === 'shop' && (
        <div className="frost-panel bg-[#173660]/92 p-3.5 lg:p-5 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <PixelSnowman size={42} />
            <div>
              <h3 className="font-heading font-bold text-lg lg:text-xl text-white">Лавка Снеговика</h3>
              <p className="text-[11px] lg:text-xs text-sky-100/90">
                Обменивайте снежинки с волн (+3), боссов (+12), мини-игры и ёлки (+1).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="bg-[#122b52] border-2 border-sky-300/85 p-3 flex flex-col items-center gap-2 text-center">
              <PixelIceCrystal size={28} />
              <div className="font-heading font-bold text-base lg:text-lg text-sky-200">12 Льда</div>
              <button
                onClick={() => handleSnowOffer('ice', '+12 Льда')}
                disabled={snowflakes < 20}
                className={`frost-btn w-full py-1.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  snowflakes >= 20 ? 'bg-sky-500 text-white' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
                }`}
              >
                <PixelSnowflake size={13} />
                <span>20 снеж.</span>
              </button>
            </div>

            <div className="bg-[#122b52] border-2 border-[#4d82ba] p-3 flex flex-col items-center gap-2 text-center">
              <PixelCoin size={26} />
              <div className="font-heading font-bold text-base lg:text-lg text-amber-200">1 500 золота</div>
              <button
                onClick={() => handleSnowOffer('gold', '+1 500 золота')}
                disabled={snowflakes < 20}
                className={`frost-btn w-full py-1.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  snowflakes >= 20 ? 'bg-[#0284c7] text-white' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
                }`}
              >
                <PixelSnowflake size={13} />
                <span>20 снеж.</span>
              </button>
            </div>

            <div className="bg-[#122b52] border-2 border-cyan-400/80 p-3 flex flex-col items-center gap-2 text-center">
              <PixelDiamond size={26} />
              <div className="font-heading font-bold text-base lg:text-lg text-cyan-200">25 алмазов</div>
              <button
                onClick={() => handleSnowOffer('diamonds', '+25 алмазов')}
                disabled={snowflakes < 35}
                className={`frost-btn w-full py-1.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  snowflakes >= 35 ? 'bg-cyan-600 text-white' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
                }`}
              >
                <PixelSnowflake size={13} />
                <span>35 снеж.</span>
              </button>
            </div>

            <div className="bg-[#122b52] border-2 border-rose-400/80 p-3 flex flex-col items-center gap-2 text-center">
              <PixelRuby size={26} />
              <div className="font-heading font-bold text-base lg:text-lg text-rose-200">1 рубин</div>
              <button
                onClick={() => handleSnowOffer('ruby', '+1 рубин')}
                disabled={snowflakes < 90}
                className={`frost-btn w-full py-1.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  snowflakes >= 90 ? 'bg-rose-600 text-white' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
                }`}
              >
                <PixelSnowflake size={13} />
                <span>90 снеж.</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Summon Reveal Loading Overlay */}
      {revealing && (
        <div className="fixed inset-0 z-50 bg-[#050d1c]/85 flex flex-col items-center justify-center gap-4">
          <div className="animate-bounce">
            <PixelIceCrystal size={64} />
          </div>
          <span className="font-heading font-bold text-2xl text-sky-200 pixel-text-shadow">
            Рождественский призыв...
          </span>
        </div>
      )}

      {/* Summon Pull Results Modal */}
      {pullResult && (
        <div className="fixed inset-0 z-50 bg-[#050d1c]/88 flex items-center justify-center p-3">
          <div className="frost-panel bg-[#132c52] max-w-4xl w-full max-h-[90dvh] flex flex-col p-3 lg:p-5 gap-3">
            <div className="flex items-center justify-between gap-2 border-b border-sky-400/40 pb-2">
              <div>
                <h3 className="font-heading font-bold text-xl lg:text-2xl text-amber-300 pixel-text-shadow">
                  Награды рождественского призыва ({pullResult.items.length})
                </h3>
                <span className={`text-xs font-bold ${RARITY_META[pullResult.highestRarity].textClass}`}>
                  Лучшая редкость: {RARITY_META[pullResult.highestRarity].label}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPullResult(null)}
                className="frost-btn bg-rose-600 text-white p-1.5 cursor-pointer"
                aria-label="Закрыть"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 overflow-y-auto pr-1">
              {pullResult.items.map((item, idx) => {
                const rm = RARITY_META[item.rarity];
                return (
                  <div
                    key={`${item.id}_${idx}`}
                    style={{ animationDelay: `${idx * 45}ms`, boxShadow: rm.glowShadow }}
                    className={`animate-card-pop border-2 ${rm.borderClass} bg-[#0e213f] p-2 flex flex-col items-center gap-1 text-center relative overflow-hidden`}
                  >
                    <div className={`w-full aspect-square max-h-[104px] border ${rm.borderClass} relative overflow-hidden flex items-center justify-center`}>
                      {item.heroSpriteKey && (
                        <>
                          <HeroCardBackdrop spriteKey={item.heroSpriteKey} rarity={item.rarity} compact />
                          <HeroSprite
                            spriteKey={item.heroSpriteKey}
                            name={item.name}
                            size={82}
                            className="relative z-10 max-w-full max-h-full"
                          />
                        </>
                      )}
                      {item.isNew ? (
                        <span className="absolute top-0.5 left-0.5 z-20 bg-emerald-500 text-white text-[8px] font-pixel px-1 py-0.5">
                          НОВ!
                        </span>
                      ) : (
                        <span className="absolute top-0.5 left-0.5 z-20 bg-purple-600 text-white text-[8px] font-pixel px-1 py-0.5">
                          +{item.shardsGained ?? 0}
                        </span>
                      )}
                    </div>
                    <span className={`text-[8px] font-bold border px-1 py-0.5 ${rm.badgeClass}`}>
                      {rm.shortLabel}
                    </span>
                    <span className="font-heading font-bold text-xs text-white truncate w-full">
                      {item.name}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: rm.order }).map((_, s) => (
                        <PixelStar key={s} size={8} filled />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPullResult(null)}
                className="xmas-btn-ice px-5 py-2 font-heading font-bold text-sm cursor-pointer"
              >
                Отлично!
              </button>
            </div>
          </div>
        </div>
      )}
    </ScreenBackdrop>
  );
};

export { DAY_MS };
