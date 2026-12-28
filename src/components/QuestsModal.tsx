import React from 'react';
import { Quest } from '../types';
import { soundManager } from '../utils/audio';
import { CheckCircle2 } from 'lucide-react';
import { PixelScroll, PixelDiamond, PixelCoin } from './PixelArt';

interface QuestsModalProps {
  quests: Quest[];
  progress: Record<Quest['progressKey'], number>;
  onClaimQuest: (questId: string) => void;
}

export const QuestsModal: React.FC<QuestsModalProps> = ({ quests, progress, onClaimQuest }) => {
  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex items-center gap-3 border-b-2 border-[#2a4365] pb-3">
        <PixelScroll size={30} />
        <div>
          <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
            Задания и достижения
          </h2>
          <p className="text-xs text-sky-200/85">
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
                ready ? 'frost-panel-amber bg-[#182940]' : 'frost-panel bg-[#132236]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading font-bold text-lg text-white">{q.title}</h3>
                  <span className="font-pixel text-[10px] text-sky-200 tabular-nums shrink-0">
                    {current}/{q.target}
                  </span>
                </div>
                <p className="text-xs text-sky-100/80 mt-1">{q.description}</p>

                <div className="w-full h-3 bg-[#08101c] border border-[#08101c] p-[1px] mt-3">
                  <div
                    className={`h-full transition-all duration-300 ${
                      ready ? 'bg-amber-400' : 'bg-sky-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#253c59]">
                <div className="flex items-center gap-3 text-xs font-pixel tabular-nums">
                  <span className="flex items-center gap-1 text-cyan-300">
                    <PixelDiamond size={14} /> +{q.rewardDiamonds}
                  </span>
                  <span className="flex items-center gap-1 text-amber-300">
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
                        : 'bg-[#1c2e46] text-slate-400 cursor-not-allowed'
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
    </div>
  );
};
