import React, { useState } from 'react';
import { soundManager } from '../utils/audio';
import { CheckCircle2 } from 'lucide-react';
import { PixelGiftBox, PixelDiamond, PixelCoin, PixelDualSwords } from './PixelArt';

interface EventModalProps {
  claimed: boolean;
  onClaimReward: (diamonds: number, gold: number) => void;
}

export const EventModal: React.FC<EventModalProps> = ({ claimed, onClaimReward }) => {
  const [justClaimed, setJustClaimed] = useState(claimed);

  return (
    <div className="flex-1 bg-[#140a21] p-6 overflow-y-auto flex items-center justify-center">
      <div className="pixel-panel bg-gradient-to-b from-[#2f1c4d] to-[#1a0f2e] p-8 max-w-lg w-full flex flex-col items-center text-center gap-5">
        <div className="flex items-center gap-4">
          <PixelDualSwords size={38} />
          <PixelGiftBox size={68} />
          <PixelDualSwords size={38} />
        </div>

        <div>
          <span className="text-[10px] font-pixel text-rose-200 bg-[#4c1127] px-3 py-1 border-2 border-[#0b0514] inline-block">
            ОГРАНИЧЕНО · 4 ДНЯ
          </span>
          <h2 className="font-heading font-bold text-3xl text-white pixel-text-shadow mt-3">
            Праздничный Пиксельмас
          </h2>
          <p className="text-sm text-purple-100 mt-2 leading-relaxed">
            Заберите праздничный сундук фестиваля Пиксельмас с запасом алмазов и золота
            для вашего пиксель-аниме отряда.
          </p>
        </div>

        <div className="flex items-center gap-6 bg-[#140a21] border-2 border-[#3b2560] px-6 py-3 tabular-nums">
          <div className="flex items-center gap-2">
            <PixelDiamond size={24} />
            <span className="font-pixel text-sm text-cyan-300">+1,000</span>
          </div>
          <div className="w-[2px] h-6 bg-[#3b2560]" />
          <div className="flex items-center gap-2">
            <PixelCoin size={24} />
            <span className="font-pixel text-sm text-amber-300">+25,000</span>
          </div>
        </div>

        {justClaimed ? (
          <div className="flex items-center gap-2 bg-[#143322] text-emerald-300 px-6 py-3 border-2 border-emerald-500/60 font-heading font-bold text-base">
            <CheckCircle2 className="w-5 h-5" />
            <span>Награда получена!</span>
          </div>
        ) : (
          <button
            onClick={() => {
              soundManager.playVictory();
              onClaimReward(1000, 25000);
              setJustClaimed(true);
            }}
            className="pixel-btn bg-gradient-to-b from-[#f43f5e] to-[#be123c] text-white pixel-text-shadow font-heading font-bold text-lg px-8 py-3 cursor-pointer"
          >
            Забрать награду
          </button>
        )}
      </div>
    </div>
  );
};
