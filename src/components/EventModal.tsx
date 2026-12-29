import React, { useEffect, useState } from 'react';
import { WINTER_CALENDAR } from '../data/heroesData';
import { soundManager } from '../utils/audio';
import {
  PixelChristmasTree,
  PixelSnowman,
  PixelOrnament,
  PixelGiftBox,
  PixelDiamond,
  PixelCoin,
  PixelRuby,
  PixelSnowflake,
} from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';
import { CheckCircle2, Clock, Lock } from 'lucide-react';

interface EventModalProps {
  claimedDay: number; // 0..7 claimed so far
  nextClaimAt: number; // epoch ms when next daily gift unlocks
  snowflakes: number;
  onClaimDailyGift: () => boolean;
  onBuySnowflakeOffer: (offerId: 'gold' | 'diamonds' | 'ruby') => boolean;
}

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
  onClaimDailyGift,
  onBuySnowflakeOffer,
}) => {
  const [now, setNow] = useState(Date.now());
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const currentDayNum = claimedDay >= WINTER_CALENDAR.length ? WINTER_CALENDAR.length : claimedDay + 1;
  const remainingMs = Math.max(0, nextClaimAt - now);
  const canClaimToday = claimedDay < WINTER_CALENDAR.length && remainingMs === 0;

  const handleClaim = () => {
    if (!onClaimDailyGift()) {
      setNotice('Следующий подарок откроется позже.');
      return;
    }
    soundManager.playVictory();
    setNotice(`Подарок за день ${currentDayNum} получен! Следующий — через 24 часа.`);
  };

  const handleSnowOffer = (id: 'gold' | 'diamonds' | 'ruby', label: string) => {
    if (!onBuySnowflakeOffer(id)) {
      setNotice('Недостаточно снежинок. Проходи волны и нажимай на ёлку!');
      return;
    }
    soundManager.playBell();
    setNotice(`Обмен выполнен: ${label}.`);
  };

  return (
    <ScreenBackdrop theme="winter" className="p-3 sm:p-5 md:p-6 overflow-y-auto gap-3.5 sm:gap-5">
      {/* Header */}
      <div className="frost-panel bg-[#173660]/88 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <PixelChristmasTree size={36} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Зимний календарь и лавка Снеговика
            </h2>
            <p className="text-xs text-sky-100">
              Один сбалансированный подарок раз в день и обмен снежинок с битв и ёлки.
            </p>
          </div>
        </div>
        <div className="frost-panel bg-[#1c4070] px-3.5 py-1.5 flex items-center gap-2 tabular-nums">
          <PixelSnowflake size={17} />
          <span className="font-pixel text-xs text-sky-100">{snowflakes}</span>
          <span className="text-[11px] text-sky-100/90">снежинок</span>
        </div>
      </div>

      {notice && (
        <div className="bg-[#153966]/95 border border-sky-300/70 px-4 py-2 text-xs font-bold text-sky-50">
          {notice}
        </div>
      )}

      {/* 7-Day Daily Advent Calendar */}
      <div className="frost-panel-amber bg-[#183763]/92 p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <PixelGiftBox size={30} />
            <div>
              <h3 className="font-heading font-bold text-xl text-amber-300">
                Ежедневный новогодний календарь (7 дней)
              </h3>
              <p className="text-xs text-sky-100/90">
                Заходи раз в сутки, чтобы забирать подарки без слома баланса игры.
              </p>
            </div>
          </div>

          {claimedDay >= WINTER_CALENDAR.length ? (
            <div className="inline-flex items-center gap-2 bg-[#10382a] border border-emerald-400 px-3.5 py-1.5 text-emerald-200 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Весь календарь собран!</span>
            </div>
          ) : canClaimToday ? (
            <button
              onClick={handleClaim}
              className="frost-btn bg-[#e5a93c] text-[#09111e] font-heading font-bold text-base px-5 py-2 flex items-center gap-2 cursor-pointer"
            >
              <PixelGiftBox size={22} />
              <span>Забрать день {currentDayNum}</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 bg-[#122b4f] border-2 border-[#4e7fb8] px-4 py-2 text-sky-100 text-xs font-pixel tabular-nums">
              <Clock className="w-4 h-4 text-amber-300" />
              <span>{formatRemaining(remainingMs)}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {WINTER_CALENDAR.map((gift) => {
            const isClaimed = gift.day <= claimedDay;
            const isToday = gift.day === currentDayNum && canClaimToday;
            const isLocked = !isClaimed && !isToday;

            return (
              <div
                key={gift.day}
                className={`p-3 border-2 flex flex-col items-center gap-2 text-center ${
                  isClaimed
                    ? 'bg-[#123b30] border-emerald-400/85'
                    : isToday
                    ? 'bg-[#3d3417] border-amber-300 shadow-[0_0_16px_rgba(250,204,21,0.38)]'
                    : 'bg-[#132f57] border-[#4270a6]'
                }`}
              >
                <span className="font-pixel text-[9px] text-sky-100">ДЕНЬ {gift.day}</span>
                <PixelOrnament
                  color={gift.day === 7 ? 'gold' : gift.day % 2 === 0 ? 'blue' : 'red'}
                  size={22}
                />
                <div className="flex flex-col gap-1 text-[10px] font-bold tabular-nums">
                  <span className="flex items-center justify-center gap-1 text-cyan-200">
                    <PixelDiamond size={12} /> +{gift.diamonds}
                  </span>
                  <span className="flex items-center justify-center gap-1 text-amber-200">
                    <PixelCoin size={12} /> +{gift.gold.toLocaleString()}
                  </span>
                  {gift.rubies > 0 && (
                    <span className="flex items-center justify-center gap-1 text-rose-200">
                      <PixelRuby size={12} /> +{gift.rubies}
                    </span>
                  )}
                </div>

                <div className="mt-auto pt-1">
                  {isClaimed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  ) : isToday ? (
                    <span className="text-[9px] font-pixel text-amber-300">ГОТОВО</span>
                  ) : isLocked ? (
                    <Lock className="w-3.5 h-3.5 text-sky-200/75" />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Snowman Event Shop */}
      <div className="frost-panel bg-[#173660]/92 p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <PixelSnowman size={48} />
          <div>
            <h3 className="font-heading font-bold text-xl text-white">Лавка Снеговика</h3>
            <p className="text-xs text-sky-100/90">
              Получай снежинки за победу над волнами (+3), боссами (+12) и клики по ёлке на арене (+1).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-[#122b52] border-2 border-[#4d82ba] p-4 flex flex-col items-center gap-2 text-center">
            <PixelCoin size={28} />
            <div className="font-heading font-bold text-lg text-amber-200">1 500 золота</div>
            <button
              onClick={() => handleSnowOffer('gold', '+1 500 золота')}
              disabled={snowflakes < 20}
              className={`frost-btn w-full py-2 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                snowflakes >= 20 ? 'bg-[#0284c7] text-white' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
              }`}
            >
              <PixelSnowflake size={14} />
              <span>20 снежинок</span>
            </button>
          </div>

          <div className="bg-[#122b52] border-2 border-cyan-400/80 p-4 flex flex-col items-center gap-2 text-center">
            <PixelDiamond size={28} />
            <div className="font-heading font-bold text-lg text-cyan-200">25 алмазов</div>
            <button
              onClick={() => handleSnowOffer('diamonds', '+25 алмазов')}
              disabled={snowflakes < 35}
              className={`frost-btn w-full py-2 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                snowflakes >= 35 ? 'bg-cyan-600 text-white' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
              }`}
            >
              <PixelSnowflake size={14} />
              <span>35 снежинок</span>
            </button>
          </div>

          <div className="bg-[#122b52] border-2 border-rose-400/80 p-4 flex flex-col items-center gap-2 text-center">
            <PixelRuby size={28} />
            <div className="font-heading font-bold text-lg text-rose-200">1 рубин</div>
            <button
              onClick={() => handleSnowOffer('ruby', '+1 рубин')}
              disabled={snowflakes < 90}
              className={`frost-btn w-full py-2 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                snowflakes >= 90 ? 'bg-rose-600 text-white' : 'bg-[#26446b] text-slate-300 cursor-not-allowed'
              }`}
            >
              <PixelSnowflake size={14} />
              <span>90 снежинок</span>
            </button>
          </div>
        </div>
      </div>
    </ScreenBackdrop>
  );
};

export { DAY_MS };
