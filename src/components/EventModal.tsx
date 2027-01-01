import React, { useEffect, useState } from 'react';
import { WINTER_CALENDAR } from '../data/heroesData';
import { BG_XMAS_EVENT_BANNER, UI_CREST_MAP } from '../assets/sprites';
import {
  EVENT_SHOP_OFFERS,
  EVENT_SHOP_VALKYRIE_COST,
  EventShopOffer,
  ICE_TOWER_MAX_FLOORS,
  getIceSummonCost,
} from '../game/combat';
import { BASE_RARITY_ORDER, RARITY_META, XMAS_CHEST_RATES } from '../game/rarity';
import { ChestPullResult, HeroSpriteKey, IceTowerState } from '../types';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import {
  HeroSprite,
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
import { CheckCircle2, Clock, Lock, Sparkles, Castle, Calendar, Store, Info, X, Sword, Shield, Heart, Zap } from 'lucide-react';

interface EventModalProps {
  claimedDay: number;
  nextClaimAt: number;
  snowflakes: number;
  ice: number;
  squadPower: number;
  icePctBonus: number;
  featuredHeroKey: HeroSpriteKey;
  towerState: IceTowerState;
  valkyrieUnlocked: boolean;
  onClaimDailyGift: () => boolean;
  onBuySnowflakeOffer: (offerId: 'gold' | 'diamonds' | 'ruby' | 'ice') => boolean;
  onBuyCrimsonValkyrie: () => { ok: boolean; error?: string };
  onBuyEventShopOffer: (offerId: EventShopOffer['id']) => { ok: boolean; error?: string };
  onOpenXmasChest: (count: 1 | 10) => ChestPullResult | null;
  onUpgradeBonfire: () => boolean;
  onUpgradeThermalBarrier: () => boolean;
  onUpgradeTowerRelic?: (relic: 'frostblade' | 'emberHeart' | 'iceChalice') => boolean;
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
  valkyrieUnlocked,
  onClaimDailyGift,
  onBuySnowflakeOffer,
  onBuyCrimsonValkyrie,
  onBuyEventShopOffer,
  onOpenXmasChest,
  onUpgradeBonfire,
  onUpgradeThermalBarrier,
  onUpgradeTowerRelic,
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
  const [showLilyDossier, setShowLilyDossier] = useState(false);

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
      <div className="pixel-rpg-window px-2.5 lg:px-4 py-1.5 lg:py-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="pixel-rpg-box p-1 shrink-0 bg-[#0d192c]">
            <img
              src={UI_CREST_MAP.iceTower}
              alt="Ледяной Фестиваль"
              className="w-8 h-8 lg:w-12 lg:h-12 object-contain pixelated"
            />
          </div>
          <div>
            <h2 className="font-heading font-bold text-sm lg:text-2xl text-white pixel-text-shadow leading-tight">
              Новогоднее событие: Ледяной Фестиваль
            </h2>
            <p className="hidden lg:block text-xs text-slate-200">
              Покорите {ICE_TOWER_MAX_FLOORS} этажей Башни, призывайте новогодних героев и заберите мифическую Лилию Багрового Льда в Лавке.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 lg:gap-2 tabular-nums">
          <div className="pixel-rpg-box px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1">
            <PixelIceCrystal size={13} />
            <span className="font-pixel text-[9px] lg:text-xs text-sky-200">{formatCompactNumber(ice)}</span>
            <span className="hidden lg:inline text-[10px] text-slate-200/90">льда</span>
          </div>
          <div className="pixel-rpg-box px-2 lg:px-2.5 py-0.5 lg:py-1 flex items-center gap-1">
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
          onUpgradeRelic={onUpgradeTowerRelic}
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

      {/* ---------------- TAB 4: EVENT SHOP («ЗИМНЯЯ ЛАВКА СОБЫТИЯ») ---------------- */}
      {subTab === 'shop' && (
        <div className="flex flex-col gap-2.5 lg:gap-4">
          {/* Shopkeeper Header */}
          <div className="pixel-rpg-window p-2.5 lg:p-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="pixel-rpg-box p-1 shrink-0 bg-[#140e24]">
                <img
                  src={UI_CREST_MAP.eventShopkeeper}
                  alt="Хранитель Лавки События"
                  className="w-12 h-12 lg:w-16 lg:h-16 object-contain pixelated"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-heading font-bold text-base lg:text-2xl text-amber-200 pixel-text-shadow">
                  Зимняя Лавка События
                </h3>
                <p className="text-[10px] lg:text-xs text-slate-200/90">
                  Все товары покупаются только за ресурсы ивента: кристаллы Льда и Снежинки.
                </p>
              </div>
            </div>
          </div>

          {/* Exclusive Mythic Hero Banner: Лилия Багрового Льда */}
          <div className="lily-mythic-card">
            <div className="lily-mythic-card-inner lily-shimmer-sweep p-3 lg:p-5">
              {/* Ambient drifting frost shards & crimson embers */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                <span className="lily-aura-orb absolute -left-8 top-1/2 -translate-y-1/2 w-52 h-52 rounded-full bg-gradient-to-tr from-rose-600/45 via-cyan-400/25 to-amber-300/20" />
                <span className="lily-aura-orb absolute right-4 -bottom-10 w-44 h-44 rounded-full bg-sky-500/20" style={{ animationDelay: '1.2s' }} />
                <span className="lily-frost-shard absolute bottom-3 left-[10%] w-2 h-2 rotate-45 bg-cyan-200 shadow-[0_0_8px_#38bdf8]" style={{ ['--shard-x' as string]: '18px', animationDelay: '0s' }} />
                <span className="lily-frost-shard absolute bottom-6 left-[24%] w-1.5 h-1.5 rotate-45 bg-rose-400 shadow-[0_0_8px_#f43f5e]" style={{ ['--shard-x' as string]: '-14px', animationDelay: '0.7s' }} />
                <span className="lily-frost-shard absolute bottom-4 left-[48%] w-1.5 h-1.5 rotate-45 bg-sky-200 shadow-[0_0_8px_#7dd3fc]" style={{ ['--shard-x' as string]: '12px', animationDelay: '1.3s' }} />
                <span className="lily-frost-shard absolute bottom-5 left-[74%] w-2 h-2 rotate-45 bg-amber-200 shadow-[0_0_8px_#fbbf24]" style={{ ['--shard-x' as string]: '-16px', animationDelay: '1.9s' }} />
                <span className="lily-frost-shard absolute bottom-2 right-[10%] w-1.5 h-1.5 rotate-45 bg-rose-300 shadow-[0_0_7px_#fb7185]" style={{ ['--shard-x' as string]: '10px', animationDelay: '0.4s' }} />
              </div>

              <div className="relative z-10 flex flex-col lg:flex-row items-center gap-3.5 lg:gap-6">
                {/* Animated Portrait Stage */}
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playBell();
                    setShowLilyDossier(true);
                  }}
                  className="relative w-32 h-32 lg:w-44 lg:h-44 shrink-0 border-2 border-cyan-300/90 overflow-hidden flex items-center justify-center bg-[#0c0616] group cursor-pointer transition-transform hover:scale-105"
                  style={{ boxShadow: '0 0 28px rgba(244,63,94,0.6), 0 0 18px rgba(56,189,248,0.45), inset 0 0 22px rgba(244,63,94,0.28)' }}
                  aria-label="Открыть характеристики Лилии Багрового Льда"
                >
                  <HeroCardBackdrop spriteKey="xmas_crimson_valkyrie" rarity="mythic" />
                  {/* Rotating crystalline rune ring behind Lily */}
                  <div
                    className="absolute inset-2 rounded-full border border-dashed border-cyan-300/60 animate-spin pointer-events-none"
                    style={{ animationDuration: '12s' }}
                    aria-hidden="true"
                  />
                  <div
                    className="absolute inset-5 rounded-full border border-rose-400/50 animate-spin pointer-events-none"
                    style={{ animationDuration: '9s', animationDirection: 'reverse' }}
                    aria-hidden="true"
                  />
                  <div className="relative z-10 lily-float-grace">
                    <HeroSprite
                      spriteKey="xmas_crimson_valkyrie"
                      name="Лилия Багрового Льда"
                      size={160}
                      className="!w-28 !h-28 lg:!w-40 lg:!h-40 drop-shadow-[0_0_16px_rgba(244,63,94,0.85)]"
                    />
                  </div>
                  <span className="absolute top-1.5 left-1.5 z-20 px-1.5 py-0.5 text-[7px] lg:text-[9px] font-pixel bg-gradient-to-r from-rose-600 to-amber-500 text-white border border-amber-200/90 shadow-md">
                    МИФИК
                  </span>
                  <span className="absolute bottom-1 inset-x-1 z-20 px-1.5 py-0.5 text-[8px] font-bold text-center bg-[#060b1a]/88 text-cyan-200 border border-cyan-300/55 uppercase tracking-wide group-hover:text-amber-200 transition-colors">
                    Подробнее
                  </span>
                </button>

                {/* Hero Stats & Purchase Block */}
                <div className="flex-1 min-w-0 flex flex-col gap-2 text-center lg:text-left">
                  <div>
                    <div className="flex items-center justify-center lg:justify-start gap-2 flex-wrap">
                      <h4 className="font-heading font-extrabold text-xl lg:text-3xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-white to-rose-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                        Лилия Багрового Льда
                      </h4>
                      <span className="pixel-rpg-box px-2 py-0.5 text-[9px] lg:text-[10px] font-bold text-cyan-200 border-cyan-400/70">
                        ЭКСКЛЮЗИВ ЛАВКИ
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playBell();
                          setShowLilyDossier(true);
                        }}
                        className="frost-btn px-2.5 py-1 text-[10px] font-bold bg-gradient-to-r from-sky-600 via-rose-600 to-amber-500 text-white border border-amber-200 flex items-center gap-1 cursor-pointer hover:brightness-110"
                      >
                        <Sparkles className="w-3 h-3 text-yellow-200" />
                        <span>Характеристики и навыки</span>
                      </button>
                    </div>
                    <p className="text-[11px] lg:text-xs text-rose-200/95 font-semibold mt-0.5">
                      Валькирия Ледяного Затмения · Стихия Воды · Воин
                    </p>
                  </div>

                {/* Real Combat Stats Grid (Exact 68.0K / 16.5K / 4.2K / 205) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] lg:text-xs tabular-nums">
                  <div className="pixel-rpg-box bg-[#0c1328] px-2 py-1.5 flex items-center justify-center lg:justify-start gap-1.5 text-emerald-300 font-bold border-emerald-500/50">
                    <Heart className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                    <span>HP 68.0K</span>
                  </div>
                  <div className="pixel-rpg-box bg-[#0c1328] px-2 py-1.5 flex items-center justify-center lg:justify-start gap-1.5 text-amber-300 font-bold border-amber-500/50">
                    <Sword className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                    <span>АТК 16.5K</span>
                  </div>
                  <div className="pixel-rpg-box bg-[#0c1328] px-2 py-1.5 flex items-center justify-center lg:justify-start gap-1.5 text-sky-300 font-bold border-sky-500/50">
                    <Shield className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                    <span>ЗАЩ 4.2K</span>
                  </div>
                  <div className="pixel-rpg-box bg-[#0c1328] px-2 py-1.5 flex items-center justify-center lg:justify-start gap-1.5 text-cyan-200 font-bold border-cyan-500/50">
                    <Zap className="w-3.5 h-3.5 shrink-0 text-cyan-300" />
                    <span>СКР 205</span>
                  </div>
                </div>

                <div className="pixel-rpg-box bg-[#0c1328] px-3 py-2 text-[10px] lg:text-xs text-slate-100 leading-snug flex flex-col gap-1 border-rose-500/50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-amber-300">
                      Навык «Ледяной Приговор: Раскол Реальности»
                    </span>
                    <span className="text-[9px] font-pixel text-cyan-300 uppercase">
                      Ледяной Разлом (8с)
                    </span>
                  </div>
                  <p className="text-slate-200 text-[10.5px]">
                    Она ставит на поле «Ледяной Разлом» (8с): враги скованы льдом без движения, удары рикошетят веером, стихия поля меняется на Воду (герои Воды атакуют дважды), а «Багровый Резонанс» обращает урон в заряды с гарантированным критом и заморозкой времени.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="pixel-rpg-box bg-[#0c1328] px-2.5 py-1 flex items-center gap-1 font-pixel text-[10px] text-sky-200">
                      <PixelIceCrystal size={12} />
                      <span>{formatCompactNumber(EVENT_SHOP_VALKYRIE_COST.ice)} Льда</span>
                    </span>
                    <span className="pixel-rpg-box bg-[#0c1328] px-2.5 py-1 flex items-center gap-1 font-pixel text-[10px] text-cyan-100">
                      <PixelSnowflake size={12} />
                      <span>{formatCompactNumber(EVENT_SHOP_VALKYRIE_COST.snowflakes)} Снеж.</span>
                    </span>
                  </div>

                  {valkyrieUnlocked ? (
                    <div className="inline-flex items-center gap-1.5 bg-emerald-900/95 border-2 border-emerald-300 px-4 py-1.5 text-xs font-bold text-emerald-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      <span>Получена в отряд</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={
                        ice < EVENT_SHOP_VALKYRIE_COST.ice ||
                        snowflakes < EVENT_SHOP_VALKYRIE_COST.snowflakes
                      }
                      onClick={() => {
                        const res = onBuyCrimsonValkyrie();
                        if (res.ok) {
                          soundManager.playVictory();
                          setNotice('Мифическая Лилия Багрового Льда добавлена в ваш отряд!');
                        } else {
                          setNotice(res.error ?? 'Недостаточно ресурсов события.');
                        }
                      }}
                      className={`frost-btn px-4 lg:px-6 py-2 font-heading font-bold text-xs lg:text-sm cursor-pointer ${
                        ice >= EVENT_SHOP_VALKYRIE_COST.ice &&
                        snowflakes >= EVENT_SHOP_VALKYRIE_COST.snowflakes
                          ? 'bg-gradient-to-r from-rose-600 to-amber-500 text-white'
                          : 'bg-[#262b38] text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Призвать в отряд
                    </button>
                  )}
                </div>
              </div>
            </div>
            </div>
          </div>

          {/* 4 Event-Only Tactical & Resource Offers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-3">
            {EVENT_SHOP_OFFERS.map((offer) => {
              const canAfford = ice >= offer.iceCost && snowflakes >= offer.snowCost;
              return (
                <div
                  key={offer.id}
                  className="pixel-rpg-box p-2.5 lg:p-3 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="font-heading font-bold text-sm lg:text-base text-amber-200 leading-tight">
                      {offer.title}
                    </div>
                    <p className="text-[10px] lg:text-xs text-slate-300 mt-1 leading-snug">
                      {offer.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="flex items-center justify-between text-[9px] font-pixel tabular-nums text-sky-200">
                      <span className="flex items-center gap-1">
                        <PixelIceCrystal size={11} /> {formatCompactNumber(offer.iceCost)}
                      </span>
                      <span className="flex items-center gap-1 text-cyan-100">
                        <PixelSnowflake size={11} /> {formatCompactNumber(offer.snowCost)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        const res = onBuyEventShopOffer(offer.id);
                        if (res.ok) {
                          soundManager.playBell();
                          setNotice(`Приобретено: «${offer.title}»!`);
                        } else {
                          setNotice(res.error ?? 'Недостаточно Льда или Снежинок.');
                        }
                      }}
                      className={`frost-btn w-full py-1.5 text-[10px] lg:text-xs font-bold cursor-pointer ${
                        canAfford
                          ? 'bg-sky-600 hover:bg-sky-500 text-white'
                          : 'bg-[#262b38] text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Купить
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Snowflake Quick Exchange */}
          <div className="pixel-rpg-window p-2.5 lg:p-4 flex flex-col gap-2">
            <div className="text-xs lg:text-sm font-heading font-bold text-cyan-200">
              Быстрый обмен Снежинок (с волн, боссов и ёлки)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 lg:gap-2.5">
              <div className="pixel-rpg-box p-2 lg:p-3 flex flex-col items-center gap-1.5 text-center">
                <PixelIceCrystal size={22} />
                <div className="font-heading font-bold text-xs lg:text-base text-sky-200">12 Льда</div>
                <button
                  onClick={() => handleSnowOffer('ice', '+12 Льда')}
                  disabled={snowflakes < 20}
                  className={`frost-btn w-full py-1 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                    snowflakes >= 20 ? 'bg-sky-500 text-white' : 'bg-[#262b38] text-slate-300 cursor-not-allowed'
                  }`}
                >
                  <PixelSnowflake size={11} />
                  <span>20 снеж.</span>
                </button>
              </div>

              <div className="pixel-rpg-box p-2 lg:p-3 flex flex-col items-center gap-1.5 text-center">
                <PixelCoin size={22} />
                <div className="font-heading font-bold text-xs lg:text-base text-amber-200">1.5K золота</div>
                <button
                  onClick={() => handleSnowOffer('gold', '+1.5K золота')}
                  disabled={snowflakes < 20}
                  className={`frost-btn w-full py-1 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                    snowflakes >= 20 ? 'bg-[#0284c7] text-white' : 'bg-[#262b38] text-slate-300 cursor-not-allowed'
                  }`}
                >
                  <PixelSnowflake size={11} />
                  <span>20 снеж.</span>
                </button>
              </div>

              <div className="pixel-rpg-box p-2 lg:p-3 flex flex-col items-center gap-1.5 text-center">
                <PixelDiamond size={22} />
                <div className="font-heading font-bold text-xs lg:text-base text-cyan-200">25 алмазов</div>
                <button
                  onClick={() => handleSnowOffer('diamonds', '+25 алмазов')}
                  disabled={snowflakes < 35}
                  className={`frost-btn w-full py-1 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                    snowflakes >= 35 ? 'bg-cyan-600 text-white' : 'bg-[#262b38] text-slate-300 cursor-not-allowed'
                  }`}
                >
                  <PixelSnowflake size={11} />
                  <span>35 снеж.</span>
                </button>
              </div>

              <div className="pixel-rpg-box p-2 lg:p-3 flex flex-col items-center gap-1.5 text-center">
                <PixelRuby size={22} />
                <div className="font-heading font-bold text-xs lg:text-base text-rose-200">1 рубин</div>
                <button
                  onClick={() => handleSnowOffer('ruby', '+1 рубин')}
                  disabled={snowflakes < 1000}
                  className={`frost-btn w-full py-1 text-[10px] lg:text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                    snowflakes >= 1000 ? 'bg-rose-600 text-white' : 'bg-[#262b38] text-slate-300 cursor-not-allowed'
                  }`}
                >
                  <PixelSnowflake size={11} />
                  <span>1K снеж.</span>
                </button>
              </div>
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
      {/* Full Dossier & Mechanics Modal for Лилия Багрового Льда */}
      {showLilyDossier && (
        <div
          className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-2 sm:p-4 backdrop-blur-sm"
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
          <div className="pixel-rpg-window relative w-full max-w-2xl max-h-[92dvh] flex flex-col bg-[#0b1226] text-white border-2 border-rose-400 overflow-hidden shadow-[0_0_35px_rgba(244,63,94,0.5)]">
            {/* Header */}
            <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 border-b-2 border-rose-500/70 bg-gradient-to-r from-[#2a0b18] via-[#1a1738] to-[#0c152a] shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 aspect-square border-2 border-amber-300 bg-[#120718] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(244,63,94,0.6)]">
                  <HeroSprite
                    spriteKey="xmas_crimson_valkyrie"
                    name="Лилия Багрового Льда"
                    size={38}
                    className="object-contain pixelated"
                  />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base sm:text-xl text-rose-100 pixel-text-shadow">
                    ❄️ ЛИЛИЯ БАГРОВОГО ЛЬДА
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
            <div className="relative z-10 flex-1 overflow-y-auto p-3.5 sm:p-5 flex flex-col gap-3.5 text-xs">
              {/* Top Showcase: Animated Portrait + Stats */}
              <div className="grid grid-cols-12 gap-3 items-stretch bg-[#080d1e] border-2 border-rose-500/40 p-3">
                <div className="col-span-12 sm:col-span-4 relative border-2 border-rose-400 overflow-hidden flex flex-col items-center justify-center bg-[#140618] min-h-[140px] shadow-[0_0_18px_rgba(244,63,94,0.4)]">
                  <HeroCardBackdrop spriteKey="xmas_crimson_valkyrie" rarity="mythic" />
                  <div className="relative z-10 animate-idle-hover">
                    <HeroSprite
                      spriteKey="xmas_crimson_valkyrie"
                      name="Лилия Багрового Льда"
                      size={128}
                      className="!w-24 !h-24 lg:!w-32 lg:!h-32 drop-shadow-[0_0_14px_rgba(244,63,94,0.9)]"
                    />
                  </div>
                  <span className="absolute bottom-1 px-2 py-0.5 text-[8px] font-pixel bg-gradient-to-r from-rose-600 to-amber-500 text-white border border-amber-200">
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
              <div className="pixel-rpg-box bg-[#0c142b] border-2 border-cyan-400/70 p-3.5 flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-cyan-500/40 pb-1.5">
                  <span className="font-heading font-bold text-sm text-cyan-200 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-cyan-300" />
                    Навык «Ледяной Приговор: Раскол Реальности»
                  </span>
                  <span className="text-[9px] font-pixel px-2 py-0.5 bg-cyan-900 border border-cyan-300 text-cyan-100">
                    АКТИВНЫЙ
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 text-[11px] text-slate-200 leading-snug">
                  <p>
                    • <strong className="text-cyan-300">Ледяной Разлом (8 секунд):</strong> Она не просто бьёт — она ставит на поле ледяную арену разлома.
                  </p>
                  <p>
                    • <strong className="text-cyan-300">Блокировка шага:</strong> Внутри разлома враги не могут двигаться (прикованы льдом, но не оглушены — просто не проходят к строю).
                  </p>
                  <p>
                    • <strong className="text-cyan-300">Цепной рикошет:</strong> Все удары Лилии внутри разлома отскакивают к соседним врагам как «рикошет» (цепной осколок).
                  </p>
                  <p>
                    • <strong className="text-cyan-300">Водная синхрония:</strong> Разлом меняет стихию поля на Воду — все союзные герои стихии Воды внутри него получают двойной ход (атакуют дважды за ход).
                  </p>
                </div>
              </div>

              {/* Skill 2: Багровый Резонанс */}
              <div className="pixel-rpg-box bg-[#150a18] border-2 border-rose-500/70 p-3.5 flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-rose-500/40 pb-1.5">
                  <span className="font-heading font-bold text-sm text-rose-200 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-rose-400" />
                    Уникальная механика: «Багровый Резонанс»
                  </span>
                  <span className="text-[9px] font-pixel px-2 py-0.5 bg-rose-900 border border-rose-300 text-rose-100">
                    КРИСТАЛЛЫ ЛЬДА
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 text-[11px] text-slate-200 leading-snug">
                  <p>
                    • Лилия не лечится сама от урона. Вместо этого она кристаллизует полученный урон в <strong className="text-rose-300">«Багровые Льдинки»</strong> (до 10 шт.).
                  </p>
                  <p>
                    • Каждая льдинка — это заряд. В любой момент она может разбить все льдинки одним ударом: это создаёт сокрушительную волну, которая отбрасывает врагов назад и накладывает на них <strong className="text-amber-300">«Хрупкость»</strong> (любой удар союзника становится критическим).
                  </p>
                  <p>
                    • <strong className="text-yellow-300">При 10 льдинках:</strong> Замораживает время на 1 ход (все враги пропускают ход, отряд действует беспрепятственно).
                  </p>
                </div>
              </div>

              {/* Skill 3: Тишина Мороза */}
              <div className="pixel-rpg-box bg-[#0c142b] border-2 border-indigo-400/70 p-3.5 flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-indigo-500/40 pb-1.5">
                  <span className="font-heading font-bold text-sm text-indigo-200 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-indigo-300" />
                    Пассивка «Тишина Мороза»
                  </span>
                  <span className="text-[9px] font-pixel px-2 py-0.5 bg-indigo-900 border border-indigo-300 text-indigo-100">
                    ПАССИВНЫЙ
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 text-[11px] text-slate-200 leading-snug">
                  <p>
                    • <strong className="text-indigo-300">Снятие стихии:</strong> Враги, атаковавшие Лилию, теряют свою стихийную принадлежность на 2 хода (перестают получать стихийные бонусы и становятся нейтральными).
                  </p>
                  <p>
                    • <strong className="text-indigo-300">Пробитие барьеров:</strong> Лилия полностью игнорирует любые эффекты «щита» и «барьера» врагов — её секира проходит сквозь любую магическую защиту.
                  </p>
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
        </div>
      )}
    </ScreenBackdrop>
  );
};

export { DAY_MS };
