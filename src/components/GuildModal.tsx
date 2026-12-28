import React, { useState } from 'react';
import { soundManager } from '../utils/audio';
import { PixelGuildCastle, PixelCoin } from './PixelArt';

interface GuildModalProps {
  gold: number;
  onDonate: (amount: number) => boolean;
}

export const GuildModal: React.FC<GuildModalProps> = ({ gold, onDonate }) => {
  const [guildXp, setGuildXp] = useState(4200);
  const [guildLevel, setGuildLevel] = useState(4);
  const [notice, setNotice] = useState<string | null>(null);

  const handleDonate = () => {
    const amount = 2500;
    if (!onDonate(amount)) {
      setNotice('Недостаточно золота для взноса.');
      return;
    }
    soundManager.playBell();
    setGuildXp((prev) => {
      const next = prev + 500;
      if (next >= 5000) {
        setGuildLevel((l) => l + 1);
        return next - 5000;
      }
      return next;
    });
    setNotice('Взнос принят! +500 опыта ордену.');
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
            Развивайте зимнюю крепость ордена и получайте усиление урона.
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
              <div className="text-xs text-emerald-300 font-bold mt-0.5">
                Бонус отряду: +{guildLevel * 5}% к атаке и золоту
              </div>
            </div>
          </div>
          <div className="text-right tabular-nums">
            <div className="text-[10px] text-sky-200">Опыт крепости</div>
            <div className="font-pixel text-xs text-amber-300 mt-1">{guildXp} / 5000</div>
          </div>
        </div>

        <div className="w-full h-3.5 bg-[#08101c] border border-[#08101c] p-[1px]">
          <div
            className="h-full bg-gradient-to-r from-sky-400 to-cyan-200 transition-all duration-300"
            style={{ width: `${Math.min(100, (guildXp / 5000) * 100)}%` }}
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
            disabled={gold < 2500}
            className={`frost-btn px-5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              gold >= 2500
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
