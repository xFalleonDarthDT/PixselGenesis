import React, { useState } from 'react';
import { Hero } from '../types';
import { getSummonCost } from '../game/combat';
import { soundManager } from '../utils/audio';
import {
  HeroSprite,
  PixelDiamond,
  PixelCoin,
  PixelSummonOrb,
  PixelShopStall,
  PixelStar,
} from './PixelArt';

interface ShopModalProps {
  heroes: Hero[];
  diamonds: number;
  onSummon: (count: number) => Hero[] | null;
  onBuyGold: () => boolean;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  heroes,
  diamonds,
  onSummon,
  onBuyGold,
}) => {
  const [results, setResults] = useState<Hero[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSummon = (count: number) => {
    const pulled = onSummon(count);
    if (!pulled) {
      setNotice('Недостаточно алмазов для призыва.');
      return;
    }
    soundManager.playSummon();
    setNotice(null);
    setResults(pulled);
  };

  const handleGoldPurchase = () => {
    if (!onBuyGold()) {
      setNotice('Недостаточно алмазов для обмена.');
      return;
    }
    soundManager.playBell();
    setNotice('Обмен выполнен! +100 000 золота.');
  };

  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#2a4365] pb-3">
        <div className="flex items-center gap-3">
          <PixelShopStall size={32} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Зимний магазин и призыв
            </h2>
            <p className="text-xs text-sky-200/85">
              Призывайте новых героев зимнего фестиваля и пополняйте казну.
            </p>
          </div>
        </div>
        <div className="frost-panel bg-[#132236] px-3 py-1.5 flex items-center gap-2 text-xs font-pixel text-cyan-200 tabular-nums">
          <PixelDiamond size={16} />
          <span>{diamonds.toLocaleString()}</span>
        </div>
      </div>

      {notice && (
        <div className="bg-[#0d243b] border border-sky-400/50 px-4 py-2 text-xs font-bold text-sky-100">
          {notice}
        </div>
      )}

      {/* Featured Winter Banner */}
      <div className="frost-panel-amber bg-[#14253b] p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <PixelSummonOrb size={44} />
            <div>
              <h3 className="font-heading font-bold text-2xl text-amber-300">
                Зимний призыв героев
              </h3>
              <p className="text-xs text-sky-100/85">
                Повышенный шанс на Зимнего Ронина, Морозную Чародейку и Теневую Куноичи.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {heroes.slice(0, 4).map((h) => (
            <div
              key={h.id}
              className="bg-[#0b1524] border border-[#2f4d73] p-2 flex flex-col items-center gap-1"
            >
              <HeroSprite spriteKey={h.spriteKey} name={h.name} size={64} />
              <div className="font-heading font-bold text-xs text-white text-center truncate w-full">
                {h.name}
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: h.stars }).map((_, i) => (
                  <PixelStar key={i} size={10} filled />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            onClick={() => handleSummon(1)}
            disabled={diamonds < getSummonCost(1)}
            className={`frost-btn px-5 py-2.5 font-heading font-bold text-base flex items-center gap-2 cursor-pointer ${
              diamonds >= getSummonCost(1)
                ? 'bg-[#0284c7] text-white'
                : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
            }`}
          >
            <PixelDiamond size={16} />
            <span>Призвать x1 · {getSummonCost(1)}</span>
          </button>

          <button
            onClick={() => handleSummon(10)}
            disabled={diamonds < getSummonCost(10)}
            className={`frost-btn px-5 py-2.5 font-heading font-bold text-base flex items-center gap-2 cursor-pointer ${
              diamonds >= getSummonCost(10)
                ? 'bg-[#e5a93c] text-[#09111e]'
                : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
            }`}
          >
            <PixelDiamond size={16} />
            <span>Призвать x10 · {getSummonCost(10)}</span>
          </button>
        </div>
      </div>

      {/* Gold exchange card */}
      <div className="frost-panel bg-[#122033] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <PixelCoin size={34} />
          <div>
            <h3 className="font-heading font-bold text-xl text-white">Мешок зимнего золота</h3>
            <p className="text-xs text-sky-200/80">Мгновенно получить +100 000 монет для прокачки героев.</p>
          </div>
        </div>
        <button
          onClick={handleGoldPurchase}
          disabled={diamonds < 100}
          className={`frost-btn px-5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            diamonds >= 100
              ? 'bg-[#16a34a] text-white'
              : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
          }`}
        >
          <PixelDiamond size={14} />
          <span>Обменять · 100</span>
        </button>
      </div>

      {/* Summon Results Overlay (z-[200] above everything) */}
      {results && (
        <div
          className="fixed inset-0 z-[200] bg-[#060c18]/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Результаты призыва"
        >
          <div className="frost-panel-amber bg-[#132236] max-w-2xl w-full p-6 flex flex-col gap-4 max-h-[88vh] overflow-y-auto">
            <h3 className="font-heading font-bold text-2xl text-amber-300 text-center pixel-text-shadow">
              Результаты призыва
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {results.map((h, i) => (
                <div
                  key={`${h.id}_${i}`}
                  className="bg-[#0b1524] border-2 border-[#4c7ea8] p-2 flex flex-col items-center gap-1"
                >
                  <HeroSprite spriteKey={h.spriteKey} name={h.name} size={64} />
                  <span className="font-heading font-bold text-[11px] text-white text-center truncate w-full">
                    {h.name}
                  </span>
                  <div className="flex gap-0.5">
                    {Array.from({ length: h.stars }).map((_, s) => (
                      <PixelStar key={s} size={9} filled />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setResults(null)}
              className="frost-btn bg-[#e5a93c] text-[#09111e] font-heading font-bold text-lg py-2 cursor-pointer"
            >
              Забрать героев
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
