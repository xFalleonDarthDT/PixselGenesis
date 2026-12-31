import React, { useState } from 'react';
import {
  GUILD_XP_PER_LEVEL,
  GUILD_XP_PER_PERCENT,
  getGuildBonusPct,
  getGuildDonateCost,
} from '../game/combat';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import { PixelGuildCastle, PixelCoin } from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';

interface GuildModalProps {
  gold: number;
  guildLevel: number;
  guildXp: number;
  onDonate: (cost: number) => boolean;
}

export const GuildModal: React.FC<GuildModalProps> = ({
  gold,
  guildLevel,
  guildXp,
  onDonate,
}) => {
  const [notice, setNotice] = useState<string | null>(null);

  const bonusPct = getGuildBonusPct(guildLevel, guildXp);
  const donateCost = getGuildDonateCost(guildLevel, guildXp);

  const handleDonate = () => {
    if (!onDonate(donateCost)) {
      setNotice(`Недостаточно золота. Требуется ${formatCompactNumber(donateCost)}.`);
      return;
    }
    soundManager.playBell();
    setNotice(
      `Прокачка выполнена! Бонус ордена вырос до +${bonusPct + 1}%. Цена следующего процента увеличена.`
    );
  };

  return (
    <ScreenBackdrop theme="guild" className="p-2 lg:p-5 overflow-y-auto gap-2 lg:gap-3.5">
      <div className="frost-panel bg-[#141722]/90 px-3 lg:px-4 py-2 lg:py-2.5 flex items-center gap-2.5 lg:gap-3">
        <PixelGuildCastle size={24} />
        <div>
          <h2 className="font-heading font-bold text-sm lg:text-xl text-white pixel-text-shadow leading-tight">
            Гильдия «Северный Клинок»
          </h2>
          <p className="hidden lg:block text-[11px] text-slate-200">
            Каждый новый +1% к атаке и золоту усиливает отряд навсегда и повышает цену следующего взноса.
          </p>
        </div>
      </div>

      <div className="frost-panel-amber bg-[#151824]/92 p-3 lg:p-5 flex flex-col gap-2.5 lg:gap-3.5 max-w-2xl w-full mx-auto">
        <div className="flex items-center justify-between gap-3 lg:gap-4">
          <div className="flex items-center gap-2.5 lg:gap-4">
            <div className="w-11 h-11 lg:w-16 lg:h-16 bg-[#0e1118] border-2 border-amber-400/75 flex items-center justify-center shrink-0">
              <PixelGuildCastle size={34} />
            </div>
            <div>
              <div className="font-heading font-bold text-base lg:text-xl text-white leading-tight">
                Цитадель · Уровень {guildLevel}
              </div>
              <div className="text-[11px] lg:text-xs text-emerald-300 font-bold mt-0.5 tabular-nums">
                Бонус отряду: +{bonusPct}% к атаке и золоту
              </div>
            </div>
          </div>
          <div className="text-right tabular-nums">
            <div className="text-[9px] lg:text-[10px] text-slate-300">Опыт уровня</div>
            <div className="font-pixel text-[10px] lg:text-xs text-amber-300 mt-0.5 lg:mt-1">
              {formatCompactNumber(guildXp)} / {formatCompactNumber(GUILD_XP_PER_LEVEL)}
            </div>
          </div>
        </div>

        <div className="w-full h-2.5 lg:h-3.5 bg-[#0c0f16] border border-[#475569] p-[1px]">
          <div
            className="h-full bg-gradient-to-r from-amber-300 to-cyan-300 transition-all duration-300"
            style={{ width: `${Math.min(100, (guildXp / GUILD_XP_PER_LEVEL) * 100)}%` }}
          />
        </div>

        <div className="text-[10px] lg:text-xs text-amber-100/90 bg-[#0e1118]/85 border border-amber-400/35 px-2.5 py-1.5 flex items-center justify-between gap-2">
          <span>Следующее улучшение: <strong className="text-emerald-300">+1% ({bonusPct}% → {bonusPct + 1}%)</strong></span>
          <span className="font-pixel text-[9px] text-amber-200">+{GUILD_XP_PER_PERCENT} опыта</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3 pt-1">
          <span className="text-[11px] lg:text-xs text-sky-50 flex items-center gap-1.5 tabular-nums">
            <span>В казне героя:</span>
            <PixelCoin size={13} />
            <strong className="text-amber-300">{formatCompactNumber(gold)}</strong>
          </span>

          <button
            onClick={handleDonate}
            disabled={gold < donateCost}
            className={`frost-btn px-3.5 lg:px-5 py-1.5 lg:py-2 text-[11px] lg:text-xs font-bold flex items-center gap-1.5 cursor-pointer tabular-nums ${
              gold >= donateCost
                ? 'bg-[#e5a93c] text-[#09111e]'
                : 'bg-[#262b38] text-slate-300 cursor-not-allowed'
            }`}
          >
            <PixelCoin size={13} />
            <span>Повысить +1% ({formatCompactNumber(donateCost)})</span>
          </button>
        </div>

        {notice && (
          <div className="bg-[#0e1118] border border-amber-300/60 px-2.5 py-1.5 text-[11px] lg:text-xs font-bold text-amber-100">
            {notice}
          </div>
        )}
      </div>
    </ScreenBackdrop>
  );
};
