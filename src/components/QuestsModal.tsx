import React from 'react';
import { Quest } from '../types';
import { soundManager } from '../utils/audio';
import { CheckCircle2 } from 'lucide-react';
import { PixelScroll, PixelDiamond, PixelCoin } from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';

interface QuestsModalProps {
  quests: Quest[];
  progress: Record<Quest['progressKey'], number>;
  onClaimQuest: (questId: string) => void;
}

export const QuestsModal: React.FC<QuestsModalProps> = ({ quests, progress, onClaimQuest }) => {
  return (
    <ScreenBackdrop theme="guild" className="p-3 sm:p-5 md:p-6 overflow-y-auto gap-3.5 sm:gap-5">
      <div className="frost-panel bg-[#173660]/88 px-4 py-3 flex items-center gap-3">
        <PixelScroll size={32} />
        <div>
          <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
            Задания и достижения
          </h2>
          <p className="text-xs text-sky-100">
            Выполняйте зимние цели и забирайте алмазы и золото для отряда.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quests.map((q) => {
          const current = Math.min(q.target, progress[q.progressKey] ?? 0);
          const pct = Math.min(100, Math.round((current / q.target) * 100));
          const ready = current >= q.target && !q.claimed;

          return (
            <div
              key={q.id}
              className={`p-4 flex flex-col justify-between gap-3 ${
                ready ? 'frost-panel-amber bg-[#22426e]/92' : 'frost-panel bg-[#18355e]/90'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading font-bold text-lg text-white">{q.title}</h3>
                  <span className="font-pixel text-[10px] text-sky-100 tabular-nums shrink-0">
                    {current}/{q.target}
                  </span>
                </div>
                <p className="text-xs text-sky-100/90 mt-1">{q.description}</p>

                <div className="w-full h-3 bg-[#0e203b] border border-[#3a6394] p-[1px] mt-3">
                  <div
                    className={`h-full transition-all duration-300 ${
                      ready ? 'bg-amber-300' : 'bg-sky-300'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#3b6699]">
                <div className="flex items-center gap-3 text-xs font-pixel tabular-nums">
                  <span className="flex items-center gap-1 text-cyan-200">
                    <PixelDiamond size={14} /> +{q.rewardDiamonds}
                  </span>
                  <span className="flex items-center gap-1 text-amber-200">
                    <PixelCoin size={14} /> +{q.rewardGold.toLocaleString()}
                  </span>
                </div>

                {q.claimed ? (
                  <div className="flex items-center gap-1.5 text-emerald-300 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Получено</span>
                  </div>
                ) : (
                  <button
                    disabled={!ready}
                    onClick={() => {
                      soundManager.playVictory();
                      onClaimQuest(q.id);
                    }}
                    className={`frost-btn px-4 py-1.5 text-xs font-bold cursor-pointer ${
                      ready
                        ? 'bg-[#e5a93c] text-[#09111e]'
                        : 'bg-[#26446b] text-slate-200/75 cursor-not-allowed'
                    }`}
                  >
                    {ready ? 'Забрать' : 'В процессе'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ScreenBackdrop>
  );
};
