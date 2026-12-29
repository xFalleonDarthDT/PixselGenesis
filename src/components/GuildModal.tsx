import React, { useState } from 'react';
import { soundManager } from '../utils/audio';
import { PixelGuildCastle, PixelCoin } from './PixelArt';

interface GuildModalProps {
  gold: number;
  guildLevel: number;
  guildXp: number;
  onDonate: (amount: number) => boolean;
}

const XP_PER_LEVEL = 5000;
const DONATE_COST = 2500;
const DONATE_XP = 500;

export const GuildModal: React.FC<GuildModalProps> = ({
  gold,
  guildLevel,
  guildXp,
  onDonate,
}) => {
  const [notice, setNotice] = useState<string | null>(null);

  const handleDonate = () => {
    if (!onDonate(DONATE_COST)) {
      setNotice('Недостаточно золота для взноса.');
      return;
    }
    soundManager.playBell();
    setNotice(`Взнос принят! +${DONATE_XP} опыта ордену. Прогресс сохранён.`);
  };

  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex items-center gap-3 border-b-2 border-[#2a4365] pb-3">
        <PixelGuildCastle size={34} />
        <div>
          <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
            Гильдия «Северный Клинок»
          </h2>
          <p className="text-xs text-sky-200/85">
            Развивайте зимнюю крепость ордена — прогресс сохраняется навсегда и усиливает отряд.
          </p>
        </div>
      </div>

      <div className="frost-panel-amber bg-[#132338] p-6 flex flex-col gap-4 max-w-2xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#08101c] border-2 border-[#4c7ea8] flex items-center justify-center shrink-0">
              <PixelGuildCastle size={48} />
            </div>
            <div>
              <div className="font-heading font-bold text-xl text-white">
                Цитадель · Уровень {guildLevel}
              </div>
              <div className="text-xs text-emerald-300 font-bold mt-0.5 tabular-nums">
                Бонус отряду: +{guildLevel * 5}% к атаке и золоту
              </div>
            </div>
          </div>
          <div className="text-right tabular-nums">
            <div className="text-[10px] text-sky-200">Опыт крепости</div>
            <div className="font-pixel text-xs text-amber-300 mt-1">
              {guildXp} / {XP_PER_LEVEL}
            </div>
          </div>
        </div>

        <div className="w-full h-3.5 bg-[#08101c] border border-[#08101c] p-[1px]">
          <div
            className="h-full bg-gradient-to-r from-sky-400 to-cyan-200 transition-all duration-300"
            style={{ width: `${Math.min(100, (guildXp / XP_PER_LEVEL) * 100)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-xs text-sky-100/80 flex items-center gap-1.5 tabular-nums">
            <span>В казне героя:</span>
            <PixelCoin size={14} />
            <strong className="text-amber-300">{gold.toLocaleString()}</strong>
          </span>

          <button
            onClick={handleDonate}
            disabled={gold < DONATE_COST}
            className={`frost-btn px-5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              gold >= DONATE_COST
                ? 'bg-[#e5a93c] text-[#09111e]'
                : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
            }`}
          >
            <PixelCoin size={14} />
            <span>Пожертвовать 2 500</span>
          </button>
        </div>

        {notice && (
          <div className="bg-[#0b1524] border border-sky-400/50 px-3 py-2 text-xs font-bold text-sky-200">
            {notice}
          </div>
        )}
      </div>
    </div>
  );
};
