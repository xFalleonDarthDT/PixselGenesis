import React, { useState } from 'react';
import { soundManager } from '../utils/audio';
import { Sparkles, Store, Gift } from 'lucide-react';

interface ShopModalProps {
  diamonds: number;
  gold: number;
  onSummon: (count: number) => void;
  onBuyGold: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({ diamonds, gold, onSummon, onBuyGold }) => {
  const [summonResult, setSummonResult] = useState<string[] | null>(null);

  const handleSummonAction = (count: number) => {
    soundManager.playSummon();
    onSummon(count);
    // Generate dummy summon results
    const pool = ['🔥 Рыжеволосый капитан (5★)', '🛡️ Рыцарь-крестоносец (4★)', '💣 Глиняный бомбардировщик (4★)', '🎯 Золотой снайпер (3★)', '🥷 Теневая Куноичи (5★)'];
    const results = Array.from({ length: count }, () => pool[Math.floor(Math.random() * pool.length)]);
    setSummonResult(results);
  };

  return (
    <div className="flex-1 bg-[#160e26] p-6 overflow-y-auto flex flex-col gap-6 select-none">
      <div className="flex items-center justify-between border-b border-purple-500/30 pb-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-white flex items-center gap-2">
            <Store className="w-6 h-6 text-rose-400" />
            <span>Магазин и Призыв Героев</span>
          </h2>
          <p className="text-xs text-purple-300">Призывайте легендарных героев с помощью алмазов и приобретайте ресурсы.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Summon Banner Card */}
        <div className="bg-gradient-to-br from-[#241542] via-[#1e1333] to-[#29174f] p-6 rounded-2xl border-4 border-amber-400 flex flex-col justify-between gap-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 font-pixel text-[10px] px-3 py-1 font-bold rounded-bl-xl">
            ШАНС 5★ х5
          </div>
          
          <div className="flex flex-col gap-3">
            <div className="text-5xl">✨🎴✨</div>
            <h3 className="font-heading font-bold text-2xl text-white">Святилище Призыва</h3>
            <p className="text-xs text-purple-200 leading-relaxed">
              Призовите сильнейших аниме воинов, ниндзя и магов в свой боевой отряд!
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => handleSummonAction(1)}
              className="flex-1 flex flex-col items-center justify-center gap-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-3 px-4 rounded-xl border-2 border-purple-400 font-heading font-bold text-white shadow-lg transition-transform hover:scale-105"
            >
              <span>Призыв х1</span>
              <span className="text-xs text-cyan-300 font-mono">💎 300 алмазов</span>
            </button>
            <button
              onClick={() => handleSummonAction(10)}
              className="flex-1 flex flex-col items-center justify-center gap-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 py-3 px-4 rounded-xl border-2 border-white font-heading font-bold text-slate-950 shadow-lg transition-transform hover:scale-105"
            >
              <span>Призыв х10</span>
              <span className="text-xs text-slate-900 font-mono font-bold">💎 2,700 алмазов</span>
            </button>
          </div>
        </div>

        {/* Gold & Resource Store */}
        <div className="bg-[#1e1333] p-6 rounded-2xl border-2 border-purple-500/40 flex flex-col justify-between gap-6 shadow-xl">
          <div className="flex flex-col gap-4">
            <h3 className="font-heading font-bold text-xl text-white flex items-center gap-2">
              <Gift className="w-5 h-5 text-yellow-400" />
              <span>Обмен ресурсов</span>
            </h3>
            <p className="text-xs text-purple-200 leading-relaxed">
              Обменивайте алмазы на золото для мгновенного улучшения навыков и снаряжения вашей команды.
            </p>
          </div>

          <div className="bg-[#140b21] p-4 rounded-xl border border-purple-500/30 flex items-center justify-between">
            <div>
              <span className="font-heading font-bold text-white block">Набор Золота (x100,000)</span>
              <span className="text-xs text-amber-400 font-mono">🪙 100,000 монет</span>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onBuyGold();
              }}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-heading font-bold px-4 py-2 rounded-xl border border-white shadow"
            >
              <span>💎 100</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summon Result Modal Overlay */}
      {summonResult && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1e1333] border-4 border-amber-400 rounded-3xl p-6 max-w-md w-full flex flex-col gap-4 shadow-2xl animate-fade-in text-center">
            <div className="text-4xl">🌟🎉🌟</div>
            <h3 className="font-heading font-bold text-2xl text-yellow-300">Результат Призыва!</h3>
            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
              {summonResult.map((res, idx) => (
                <div key={idx} className="bg-[#140b21] p-2.5 rounded-xl border border-purple-500/40 font-heading font-bold text-white text-sm">
                  {res}
                </div>
              ))}
            </div>
            <button
              onClick={() => setSummonResult(null)}
              className="mt-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-heading font-bold py-2.5 rounded-xl border-2 border-white shadow hover:scale-105 transition-transform"
            >
              Забрать в отряд
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
