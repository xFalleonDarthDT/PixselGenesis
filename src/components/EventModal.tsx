import React, { useEffect, useState } from 'react';
import { WINTER_CALENDAR } from '../data/heroesData';
import { BG_XMAS_EVENT_BANNER } from '../assets/sprites';
import { getIceSummonCost } from '../game/combat';
import { BASE_RARITY_ORDER, RARITY_META, XMAS_CHEST_RATES } from '../game/rarity';
import { ChestPullResult, HeroSpriteKey, IceTowerState } from '../types';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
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
import { IceTowerGame } from './IceTowerGame';
import { CheckCircle2, Clock, Lock, Sparkles, Castle, Calendar, Store, Info, X } from 'lucide-react';

interface EventModalProps {
  claimedDay: number;
  nextClaimAt: number;
  snowflakes: number;
  ice: number;
  squadPower: number;
  icePctBonus: number;
  featuredHeroKey: HeroSpriteKey;
  towerState: IceTowerState;
  onClaimDailyGift: () => boolean;
  onBuySnowflakeOffer: (offerId: 'gold' | 'diamonds' | 'ruby' | 'ice') => boolean;
  onOpenXmasChest: (count: 1 | 10) => ChestPullResult | null;
  onUpgradeBonfire: () => boolean;
  onUpgradeThermalBarrier: () => boolean;
  onSelectTowerFloor: (floor: number) => void;
  onTowerFloorCleared: (floor: number) => {
    ice: number;
    chestIce: number;
    snowflakes: number;
    diamonds: number;
    isChestFloor: boolean;
    isGrandChest: boolean;
  };
}

type EventSubTab = 'summon' | 'tower' | 'calendar' | 'shop';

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
  squadPower,
  icePctBonus,
  featuredHeroKey,
  towerState,
  onClaimDailyGift,
  onBuySnowflakeOffer,
  onOpenXmasChest,
  onUpgradeBonfire,
  onUpgradeThermalBarrier,
  onSelectTowerFloor,
  onTowerFloorCleared,
}) => {
  const [subTab, setSubTab] = useState<EventSubTab>('tower');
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
    { id: 'tower', label: 'Ледяная башня', icon: <Castle className="w-3.5 h-3.5" /> },
    { id: 'summon', label: 'Призыв за Лёд', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'calendar', label: 'Календарь', icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'shop', label: 'Лавка', icon: <Store className="w-3.5 h-3.5" /> },
  ];

  return (
    <ScreenBackdrop theme="winter" className="p-1.5 lg:p-5 overflow-y-auto gap-1.5 lg:gap-4">
      {/* Header */}
      <div className="frost-panel bg-[#141722]/86 px-2.5 lg:px-4 py-1 lg:py-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <PixelChristmasTree size={20} className="lg:w-8 lg:h-8" />
          <div>
            <h2 className="font-heading font-bold text-sm lg:text-2xl text-white pixel-text-shadow leading-tight">
              Новогоднее событие: Ледяной Фестиваль
            </h2>
            <p className="hidden lg:block text-xs text-slate-200">
              Ловите кристаллы льда, призывайте 8 рождественских героев и забирайте подарки каждый день.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 lg:gap-2 tabular-nums">
          <div className="frost-panel bg-[#1a1e2b] px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1">
            <PixelIceCrystal size={13} />
            <span className="font-pixel text-[9px] lg:text-xs text-sky-200">{formatCompactNumber(ice)}</span>
            <span className="hidden lg:inline text-[10px] text-slate-200/90">льда</span>
          </div>
          <div className="frost-panel bg-[#1a1e2b] px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1">
            <PixelSnowflake size={13} />
            <span className="font-pixel text-[9px] lg:text-xs text-cyan-100">{formatCompactNumber(snowflakes)}</span>
            <span className="hidden lg:inline text-[10px] text-slate-200/90">снеж.</span>
          </div>
        </div>
      </div>

      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap items-center gap-1 lg:gap-2 shrink-0">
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
              className={`frost-btn px-2 lg:px-4 py-1 lg:py-1.5 text-[10px] lg:text-xs font-bold flex items-center gap-1 lg:gap-1.5 cursor-pointer ${
                active
                  ? t.id === 'summon'
                    ? 'bg-gradient-to-b from-rose-500 to-rose-700 text-white'
                    : 'bg-[#d97706] text-white'
                  : 'bg-[#1a1e2b]/92 text-slate-100'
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
        <div className="bg-[#141822]/94 border border-amber-300/70 px-2.5 py-1 text-[11px] lg:text-xs font-bold text-amber-50 shrink-0">
          {notice}
        </div>
      )}

      {/* ---------------- TAB 1: CHRISTMAS HERO SUMMON BANNER (NO CHEST BOX) ---------------- */}
      {subTab === 'summon' && (
        <div className="xmas-banner-card w-full">
          <div className="relative overflow-hidden bg-[#11131b] flex flex-col">
            {/* Bright Winter Palace Aurora Backdrop */}
            <img
              src={BG_XMAS_EVENT_BANNER}
              alt="Новогодний дворец с северным сиянием"
              className="absolute inset-0 w-full h-full object-cover object-center pixelated opacity-95 brightness-115 saturate-115 select-none pointer-events-none"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(12,32,68,0.28) 0%, rgba(12,32,68,0.04) 48%, rgba(8,20,44,0.68) 100%)',
              }}
            />

            {/* Top Banner Strip */}
            <div className="relative z-10 px-2.5 lg:px-5 pt-1 lg:pt-3 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1 lg:gap-2">
                <PixelOrnament color="red" size={14} />
                <span className="font-heading font-bold text-sm lg:text-3xl text-amber-200 pixel-text-shadow leading-none">
                  Рождественский призыв (8 героев)
                </span>
                <PixelOrnament color="gold" size={14} />
              </div>

              <div className="flex items-center gap-1 lg:gap-2">
                <button
                  type="button"
                  onClick={() => setSkipAnim((v) => !v)}
                  className="frost-btn bg-[#13325b]/90 text-sky-100 text-[9px] lg:text-xs font-bold px-2 lg:px-2.5 py-0.5 lg:py-1 cursor-pointer"
                >
                  {skipAnim ? 'Без анимации' : 'Анимация: вкл'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowOdds((v) => !v)}
                  className="frost-btn bg-[#0e3f6b]/90 text-sky-100 text-[9px] lg:text-xs font-bold px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1 cursor-pointer"
                >
                  <Info className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                  <span>Шансы</span>
                </button>
              </div>
            </div>

            {showOdds && (
              <div className="relative z-20 mx-2.5 lg:mx-5 mt-1.5 bg-[#0d2240]/95 border-2 border-sky-300/70 p-2 lg:p-2.5 flex flex-wrap gap-2.5 lg:gap-3 text-[10px] lg:text-[11px] font-bold">
                {BASE_RARITY_ORDER.map((r) => (
                  <span key={r} className={RARITY_META[r].textClass}>
                    {RARITY_META[r].label}: {XMAS_CHEST_RATES[r]}%
                  </span>
                ))}
              </div>
            )}

            {/* Featured Festive Trio Showcase (Enlarged on BOTH PC & landscape phone) */}
            <div className="relative z-10 grid grid-cols-3 items-end gap-1 lg:gap-4 px-2 lg:px-8 pt-2 lg:pt-3 pb-1.5 min-h-[172px] lg:min-h-[308px]">
              {/* Left: Legendary General Santa */}
              <div className="flex flex-col items-center">
                <div className="relative flex items-center justify-center">
                  <div
                    className="absolute w-28 h-28 lg:w-52 lg:h-52 rounded-full opacity-45"
                    style={{
                      background: 'radial-gradient(circle, rgba(251,191,36,0.55) 0%, transparent 72%)',
                    }}
                  />
                  <div className="animate-idle-bob">
                    <HeroSprite
                      spriteKey="xmas_santa"
                      name="Генерал Санта"
                      size={192}
                      className="!w-[104px] !h-[104px] lg:!w-[192px] lg:!h-[192px]"
                    />
                  </div>
                </div>
                <span className="mt-0.5 px-1.5 py-0.5 text-[7px] lg:text-[10px] font-bold border bg-yellow-400 text-[#0b1320] border-yellow-100 leading-none">
                  ЛЕГЕНДАРНЫЙ
                </span>
                <span className="font-heading font-bold text-[10px] lg:text-base text-white pixel-text-shadow truncate max-w-full">
                  Генерал Санта
                </span>
              </div>

              {/* Center Elevated: MYTHIC Алая Снегурочка */}
              <div className="flex flex-col items-center -mb-0.5">
                <div className="relative flex items-center justify-center">
                  <div
                    className="absolute w-36 h-36 lg:w-64 lg:h-64 rounded-full hero-bg-ring opacity-75"
                    style={{
                      background: 'radial-gradient(circle, rgba(244,63,94,0.55) 0%, rgba(250,204,21,0.3) 46%, transparent 74%)',
                    }}
                  />
                  <div className="animate-idle-hover relative z-10">
                    <HeroSprite
                      spriteKey="xmas_snow_vixen"
                      name="Алая Снегурочка"
                      size={244}
                      className="!w-[136px] !h-[136px] lg:!w-[244px] lg:!h-[244px] drop-shadow-[0_0_16px_rgba(244,63,94,0.75)]"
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
                    className="absolute w-28 h-28 lg:w-52 lg:h-52 rounded-full opacity-45"
                    style={{
                      background: 'radial-gradient(circle, rgba(56,189,248,0.55) 0%, transparent 72%)',
                    }}
                  />
                  <div className="animate-idle-bob" style={{ animationDelay: '300ms' }}>
                    <HeroSprite
                      spriteKey="xmas_frost_queen"
                      name="Снежная Принцесса"
                      size={192}
                      className="!w-[104px] !h-[104px] lg:!w-[192px] lg:!h-[192px]"
                    />
                  </div>
                </div>
                <span className="mt-0.5 px-1.5 py-0.5 text-[7px] lg:text-[10px] font-bold border bg-purple-500 text-white border-purple-200 leading-none">
                  ЭПИЧЕСКИЙ
                </span>
                <span className="font-heading font-bold text-[10px] lg:text-base text-white pixel-text-shadow truncate max-w-full">
                  Снежная Принцесса
                </span>
              </div>
            </div>

            {/* Festive Summon Action Strip (for Ice Currency) */}
            <div className="relative z-10 bg-[#0d2244]/92 border-t-2 border-sky-400/50 px-2.5 lg:px-6 py-1.5 lg:py-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-[10px] lg:text-xs text-sky-100 leading-snug">
                В баннере только <span className="text-amber-200 font-bold">8 новогодних героев</span> (включая мифика <span className="text-rose-300 font-bold">Алую Снегурочку</span>).
              </div>

              <div className="flex items-center gap-2 lg:gap-2.5">
                <button
                  type="button"
                  disabled={revealing || ice < cost1}
                  onClick={() => handleIceSummon(1)}
                  className="xmas-btn-ice px-3 lg:px-6 py-1 lg:py-2.5 font-heading font-bold text-xs lg:text-base flex items-center gap-1.5 lg:gap-2 cursor-pointer tabular-nums"
                >
                  <span>Призвать x1</span>
                  <span className="flex items-center gap-1 font-pixel text-[9px] lg:text-[10px] text-sky-100">
                    <PixelIceCrystal size={12} /> {cost1}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={revealing || ice < cost10}
                  onClick={() => handleIceSummon(10)}
                  className="xmas-btn-festive px-3 lg:px-7 py-1 lg:py-2.5 font-heading font-bold text-xs lg:text-base flex items-center gap-1.5 lg:gap-2 cursor-pointer tabular-nums"
                >
                  <Sparkles className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-amber-300" />
                  <span>Призвать x10</span>
                  <span className="flex items-center gap-1 font-pixel text-[9px] lg:text-[10px] text-amber-100">
                    <PixelIceCrystal size={12} /> {cost10}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- TAB 2: ICE TOWER EVENT («ЛЕДЯНАЯ БАШНЯ») ---------------- */}
      {subTab === 'tower' && (
        <IceTowerGame
          ice={ice}
          squadPower={squadPower}
          icePctBonus={icePctBonus}
          featuredHeroKey={featuredHeroKey}
          towerState={towerState}
          onUpgradeBonfire={onUpgradeBonfire}
          onUpgradeThermalBarrier={onUpgradeThermalBarrier}
          onSelectFloor={onSelectTowerFloor}
          onFloorCleared={onTowerFloorCleared}
        />
      )}

      {/* ---------------- TAB 3: 7-DAY ADVENT CALENDAR ---------------- */}
      {subTab === 'calendar' && (
        <div className="frost-panel-amber bg-[#151824]/92 p-2.5 lg:p-5 flex flex-col gap-2 lg:gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PixelGiftBox size={22} />
              <div>
                <h3 className="font-heading font-bold text-sm lg:text-xl text-amber-300">
                  Ежедневный новогодний календарь (7 дней)
                </h3>
                <p className="hidden lg:block text-xs text-slate-200/90">
                  Заходи раз в сутки, чтобы забирать подарки.
                </p>
              </div>
            </div>

            {claimedDay >= WINTER_CALENDAR.length ? (
              <div className="inline-flex items-center gap-1.5 bg-[#10382a] border border-emerald-400 px-2.5 py-1 text-emerald-200 text-[10px] lg:text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Весь календарь собран!</span>
              </div>
            ) : canClaimToday ? (
              <button
                onClick={handleClaim}
                className="frost-btn bg-[#e5a93c] text-[#09111e] font-heading font-bold text-xs lg:text-base px-3 lg:px-4 py-1 lg:py-1.5 flex items-center gap-1.5 cursor-pointer"
              >
                <PixelGiftBox size={16} />
                <span>Забрать день {currentDayNum}</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-[#0e1118] border-2 border-[#475569] px-2.5 py-1 text-slate-100 text-[9px] lg:text-[10px] font-pixel tabular-nums">
                <Clock className="w-3 h-3 text-amber-300" />
                <span>{formatRemaining(remainingMs)}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-7 gap-1 lg:gap-2">
            {WINTER_CALENDAR.map((gift) => {
              const isClaimed = gift.day <= claimedDay;
              const isToday = gift.day === currentDayNum && canClaimToday;
              const isLocked = !isClaimed && !isToday;

              return (
                <div
                  key={gift.day}
                  className={`p-1.5 lg:p-3 border-2 flex flex-col items-center gap-1 lg:gap-1.5 text-center ${
                    isClaimed
                      ? 'bg-[#123b30] border-emerald-400/85'
                      : isToday
                      ? 'bg-[#3d3417] border-amber-300 shadow-[0_0_16px_rgba(250,204,21,0.38)]'
                      : 'bg-[#11141e] border-[#3d4658]'
                  }`}
                >
                  <span className="font-pixel text-[7px] lg:text-[9px] text-sky-100">ДЕНЬ {gift.day}</span>
                  <PixelOrnament
                    color={gift.day === 7 ? 'gold' : gift.day % 2 === 0 ? 'blue' : 'red'}
                    size={16}
                  />
                  <div className="flex flex-col gap-0.5 text-[8px] lg:text-[10px] font-bold tabular-nums">
                    <span className="flex items-center justify-center gap-0.5 text-cyan-200">
                      <PixelDiamond size={10} /> +{formatCompactNumber(gift.diamonds)}
                    </span>
                    <span className="flex items-center justify-center gap-0.5 text-amber-200">
                      <PixelCoin size={10} /> +{formatCompactNumber(gift.gold)}
                    </span>
                    {gift.ice > 0 && (
                      <span className="flex items-center justify-center gap-0.5 text-sky-200">
                        <PixelIceCrystal size={10} /> +{formatCompactNumber(gift.ice)}
                      </span>
                    )}
                    {gift.rubies > 0 && (
                      <span className="flex items-center justify-center gap-0.5 text-rose-200">
                        <PixelRuby size={10} /> +{formatCompactNumber(gift.rubies)}
                      </span>
                    )}
                  </div>
                  <div className="mt-auto">
                    {isClaimed ? (
                      <CheckCircle2 className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-emerald-300" />
                    ) : isToday ? (
                      <span className="text-[7px] lg:text-[8px] font-pixel text-amber-300">ГОТОВО</span>
                    ) : isLocked ? (
                      <Lock className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-sky-200/75" />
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
        <div className="frost-panel bg-[#151824]/92 p-2.5 lg:p-5 flex flex-col gap-2 lg:gap-3">
          <div className="flex items-center gap-2.5">
            <PixelSnowman size={32} className="lg:w-10 lg:h-10" />
            <div>
              <h3 className="font-heading font-bold text-base lg:text-xl text-white">Лавка Снеговика</h3>
              <p className="hidden lg:block text-xs text-slate-200/90">
                Обменивайте снежинки с волн (+3), боссов (+12), мини-игры и ёлки (+1).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 lg:gap-2.5">
            <div className="bg-[#0e1118] border-2 border-sky-300/85 p-2 lg:p-3 flex flex-col items-center gap-1.5 lg:gap-2 text-center">
              <PixelIceCrystal size={22} />
              <div className="font-heading font-bold text-xs lg:text-lg text-sky-200">12 Льда</div>
              <button
                onClick={() => handleSnowOffer('ice', '+12 Льда')}
                disabled={snowflakes < 20}
                className={`frost-btn w-full py-1 lg:py-1.5 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                  snowflakes >= 20 ? 'bg-sky-500 text-white' : 'bg-[#262b38] text-slate-300 cursor-not-allowed'
                }`}
              >
                <PixelSnowflake size={11} />
                <span>20 снеж.</span>
              </button>
            </div>

            <div className="bg-[#0e1118] border-2 border-amber-400/75 p-2 lg:p-3 flex flex-col items-center gap-1.5 lg:gap-2 text-center">
              <PixelCoin size={22} />
              <div className="font-heading font-bold text-xs lg:text-lg text-amber-200">1.5K золота</div>
              <button
                onClick={() => handleSnowOffer('gold', '+1.5K золота')}
                disabled={snowflakes < 20}
                className={`frost-btn w-full py-1 lg:py-1.5 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                  snowflakes >= 20 ? 'bg-[#0284c7] text-white' : 'bg-[#262b38] text-slate-300 cursor-not-allowed'
                }`}
              >
                <PixelSnowflake size={11} />
                <span>20 снеж.</span>
              </button>
            </div>

            <div className="bg-[#0e1118] border-2 border-cyan-400/80 p-2 lg:p-3 flex flex-col items-center gap-1.5 lg:gap-2 text-center">
              <PixelDiamond size={22} />
              <div className="font-heading font-bold text-xs lg:text-lg text-cyan-200">25 алмазов</div>
              <button
                onClick={() => handleSnowOffer('diamonds', '+25 алмазов')}
                disabled={snowflakes < 35}
                className={`frost-btn w-full py-1 lg:py-1.5 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                  snowflakes >= 35 ? 'bg-cyan-600 text-white' : 'bg-[#262b38] text-slate-300 cursor-not-allowed'
                }`}
              >
                <PixelSnowflake size={11} />
                <span>35 снеж.</span>
              </button>
            </div>

            <div className="bg-[#0e1118] border-2 border-rose-400/80 p-2 lg:p-3 flex flex-col items-center gap-1.5 lg:gap-2 text-center">
              <PixelRuby size={22} />
              <div className="font-heading font-bold text-xs lg:text-lg text-rose-200">1 рубин</div>
              <button
                onClick={() => handleSnowOffer('ruby', '+1 рубин')}
                disabled={snowflakes < 1000}
                className={`frost-btn w-full py-1 lg:py-1.5 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                  snowflakes >= 1000 ? 'bg-rose-600 text-white' : 'bg-[#262b38] text-slate-300 cursor-not-allowed'
                }`}
              >
                <PixelSnowflake size={11} />
                <span>1K снеж.</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Summon Reveal Loading Overlay */}
      {revealing && (
        <div className="fixed inset-0 z-50 bg-black/85 flex flex-col items-center justify-center gap-4">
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
        <div className="fixed inset-0 z-50 bg-black/88 flex items-center justify-center p-3">
          <div className="frost-panel bg-[#141722] max-w-4xl w-full max-h-[90dvh] flex flex-col p-3 lg:p-5 gap-3">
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
