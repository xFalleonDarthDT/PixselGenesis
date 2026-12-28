import React, { useState } from 'react';
import { soundManager } from '../utils/audio';
import { Hero } from '../types';
import { getSummonCost } from '../game/combat';
import {
  HeroSprite,
  PixelShopStall,
  PixelSummonOrb,
  PixelDiamond,
  PixelCoin,
  PixelStar,
  PixelGiftBox,
} from './PixelArt';

interface ShopModalProps {
  heroes: Hero[];
  diamonds: number;
  onSummon: (count: number) => Hero[] | null;
  onBuyGold: () => boolean;
}

export const ShopModal: React.FC<ShopModalProps> = ({ heroes, diamonds, onSummon, onBuyGold }) => {
  const [summonResult, setSummonResult] = useState<Hero[] | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSummonAction = (count: number) => {
    const pulled = onSummon(count);
    if (!pulled) {
      soundManager.playClick();
      setFeedback(`Недостаточно алмазов (нужно ${getSummonCost(count).toLocaleString()}).`);
      setTimeout(() => setFeedback(null), 1800);
      return;
    }
    soundManager.playSummon();
    setSummonResult(pulled);
  };

  const handleBuyGold = () => {
    const ok = onBuyGold();
    soundManager.playClick();
    setFeedback(ok ? 'Получено +100,000 золота!' : 'Недостаточно алмазов (нужно 100).');
    setTimeout(() => setFeedback(null), 1800);
  };

  return (
    <div className="flex-1 bg-[#140a21] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-[#2f1d4d] pb-3">
        <div className="flex items-center gap-3">
          <PixelShopStall size={30} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Магазин и Призыв Героев
            </h2>
            <p className="text-xs text-purple-200">
              Призывайте редких пиксель-аниме бойцов и обменивайте алмазы на золото.
            </p>
          </div>
        </div>
        {feedback && (
          <div className="pixel-panel bg-[#24163b] px-4 py-1.5 text-xs font-bold text-amber-300">
            {feedback}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Summon Shrine */}
        <div className="pixel-panel bg-gradient-to-b from-[#2c194a] to-[#1a0f2e] p-6 flex flex-col justify-between gap-6 relative">
          <div className="absolute top-3 right-3 bg-amber-400 text-[#0b0514] font-pixel text-[9px] px-2.5 py-1 border-2 border-[#0b0514] flex items-center gap-1">
            <span>ШАНС 5</span>
            <PixelStar size={10} />
            <span>x5</span>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <PixelSummonOrb size={56} />
              <div className="flex items-center gap-1">
                {heroes.slice(0, 3).map((h) => (
                  <div
                    key={h.id}
                    className="w-14 h-14 bg-[#140a21] border-2 border-[#4a3173] flex items-center justify-center"
                  >
                    <HeroSprite spriteKey={h.spriteKey} name={h.name} size={48} />
                  </div>
                ))}
              </div>
            </div>
            <h3 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Святилище Призыва
            </h3>
            <p className="text-sm text-purple-100 leading-relaxed">
              Призовите новых воинов, в том числе легендарную Теневую Куноичи 5 звёзд!
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSummonAction(1)}
              className={`pixel-btn flex-1 py-3 px-3 flex flex-col items-center justify-center gap-1 font-heading font-bold text-base cursor-pointer ${
                diamonds >= 300
                  ? 'bg-gradient-to-b from-[#7c3aed] to-[#4c1d95] text-white pixel-text-shadow'
                  : 'bg-[#3b2d52] text-purple-200'
              }`}
            >
              <span>Призыв x1</span>
              <span className="flex items-center gap-1 text-xs font-pixel text-cyan-200 tabular-nums">
                <PixelDiamond size={13} /> 300
              </span>
            </button>

            <button
              onClick={() => handleSummonAction(10)}
              className={`pixel-btn flex-1 py-3 px-3 flex flex-col items-center justify-center gap-1 font-heading font-bold text-base cursor-pointer ${
                diamonds >= 2700
                  ? 'bg-gradient-to-b from-[#facc15] to-[#ca8a04] text-[#0b0514]'
                  : 'bg-[#3b2d52] text-purple-200'
              }`}
            >
              <span>Призыв x10</span>
              <span className="flex items-center gap-1 text-xs font-pixel text-[#0b0514] tabular-nums">
                <PixelDiamond size={13} /> 2,700
              </span>
            </button>
          </div>
        </div>

        {/* Gold Exchange */}
        <div className="pixel-panel-purple bg-[#1f1234] p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-3">
            <PixelGiftBox size={52} />
            <h3 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Обмен ресурсов
            </h3>
            <p className="text-sm text-purple-100 leading-relaxed">
              Обменивайте алмазы на крупные мешки золота для быстрой прокачки всего отряда.
            </p>
          </div>

          <div className="bg-[#140a21] border-2 border-[#3b2560] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <PixelCoin size={32} />
              <div>
                <span className="font-heading font-bold text-lg text-white block leading-tight">
                  Набор Золота
                </span>
                <span className="text-xs font-pixel text-amber-300 tabular-nums">
                  +100,000
                </span>
              </div>
            </div>
            <button
              onClick={handleBuyGold}
              className={`pixel-btn px-4 py-2 font-pixel text-xs flex items-center gap-1.5 cursor-pointer ${
                diamonds >= 100
                  ? 'bg-gradient-to-b from-[#facc15] to-[#ca8a04] text-[#0b0514]'
                  : 'bg-[#3b2d52] text-purple-200'
              }`}
            >
              <PixelDiamond size={14} />
              <span>100</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summon Results Modal */}
      {summonResult && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="pixel-panel bg-[#1f1234] p-6 max-w-lg w-full flex flex-col items-center gap-4 text-center">
            <PixelSummonOrb size={48} />
            <h3 className="font-heading font-bold text-2xl text-[#ffd84d] pixel-text-shadow">
              Результат Призыва
            </h3>
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {summonResult.map((hero, idx) => (
                <div
                  key={`${hero.id}_${idx}`}
                  className="bg-[#140a21] border-2 border-[#4a3173] p-2 flex items-center gap-2.5 text-left"
                >
                  <div className="w-12 h-12 bg-[#1f1234] border border-[#0b0514] flex items-center justify-center shrink-0">
                    <HeroSprite spriteKey={hero.spriteKey} name={hero.name} size={44} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-heading font-bold text-sm text-white truncate">
                      {hero.name}
                    </div>
                    <div className="flex items-center gap-[1px] mt-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <PixelStar key={i} size={10} filled={i < hero.stars} />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setSummonResult(null)}
              className="pixel-btn mt-1 bg-gradient-to-b from-[#facc15] to-[#ca8a04] text-[#0b0514] font-heading font-bold text-base px-8 py-2 cursor-pointer"
            >
              Забрать в отряд
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
