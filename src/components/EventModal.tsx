import React, { useState } from 'react';
import { soundManager } from '../utils/audio';
import { Gift, CheckCircle2, Sparkles } from 'lucide-react';

interface EventModalProps {
  onClaimReward: (diamonds: number, gold: number) => void;
}

export const EventModal: React.FC<EventModalProps> = ({ onClaimReward }) => {
  const [claimed, setClaimed] = useState(false);

  return (
    <div className="flex-1 bg-[#160e26] p-6 overflow-y-auto flex flex-col gap-6 select-none items-center justify-center">
      <div className="bg-gradient-to-br from-rose-950 via-[#1e1333] to-purple-950 border-4 border-rose-500 rounded-3xl p-8 max-w-lg w-full flex flex-col items-center text-center gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-rose-500 via-yellow-400 to-pink-500" />
        
        <div className="text-6xl animate-bounce">🎁🎄⚔️</div>
        
        <div>
          <span className="text-xs uppercase tracking-widest text-rose-300 font-bold bg-rose-950 px-3 py-1 rounded-full border border-rose-500/40">
            Ограниченное событие · Осталось 4 дней
          </span>
          <h2 className="font-heading font-bold text-3xl text-white mt-3">Праздничный Пиксельмас!</h2>
          <p className="text-sm text-purple-200 mt-2 leading-relaxed">
            Зайдите в игру во время праздничного фестиваля Пиксельмас и получите эксклюзивный набор алмазов, золота и редких героев!
          </p>
        </div>

        <div className="flex items-center gap-6 bg-[#140b21] px-6 py-3 rounded-2xl border border-purple-500/40">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💎</span>
            <span className="font-mono font-bold text-lg text-cyan-300">+1,000</span>
          </div>
          <div className="w-[1px] h-6 bg-purple-500/30" />
          <div className="flex items-center gap-2">
            <span className="text-2xl">🪙</span>
            <span className="font-mono font-bold text-lg text-amber-300">+25,000</span>
          </div>
        </div>

        {claimed ? (
          <div className="flex items-center gap-2 bg-emerald-950 text-emerald-400 px-6 py-3 rounded-xl border border-emerald-500/50 font-heading font-bold">
            <CheckCircle2 className="w-5 h-5" />
            <span>Награда успешно получена!</span>
          </div>
        ) : (
          <button
            onClick={() => {
              soundManager.playVictory();
              onClaimReward(1000, 25000);
              setClaimed(true);
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white font-heading font-bold text-base px-8 py-3.5 rounded-2xl border-2 border-yellow-300 shadow-xl transition-transform hover:scale-105"
          >
            <Sparkles className="w-5 h-5 text-yellow-300 animate-spin" />
            <span>Забрать праздничный набор</span>
          </button>
        )}
      </div>
    </div>
  );
};
