import React, { useEffect, useState } from 'react';
import { Quest } from '../types';
import { getNextQuestResetMs } from '../game/combat';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import { CheckCircle2, Clock } from 'lucide-react';
import { PixelScroll, PixelDiamond, PixelCoin } from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';

interface QuestsModalProps {
  quests: Quest[];
  progress: Record<Quest['progressKey'], number>;
  onClaimQuest: (questId: string) => void;
}

export const QuestsModal: React.FC<QuestsModalProps> = ({ quests, progress, onClaimQuest }) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const resetMs = getNextQuestResetMs(now);
  const totalSec = Math.max(0, Math.ceil(resetMs / 1000));
  const resetText = [
    Math.floor(totalSec / 3600),
    Math.floor((totalSec % 3600) / 60),
    totalSec % 60,
  ]
    .map((v) => String(v).padStart(2, '0'))
    .join(':');

  const claimedCount = quests.filter((q) => q.claimed).length;
  const readyCount = quests.filter((q) => !q.claimed && (progress[q.progressKey] ?? 0) >= q.target).length;

  return (
    <ScreenBackdrop theme="guild" className="p-1.5 lg:p-4 overflow-y-auto gap-2 lg:gap-3">
      <div className="frost-panel bg-[#141722]/86 px-2.5 lg:px-3 py-1.5 lg:py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PixelScroll size={22} />
          <div>
            <h2 className="font-heading font-bold text-sm lg:text-xl text-white pixel-text-shadow leading-tight">
              Ежедневные задания ({quests.length})
            </h2>
            <p className="hidden lg:block text-[11px] text-slate-200">
              Выполняйте цели и забирайте награды — все квесты сбрасываются каждый день в полночь.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] lg:text-xs font-pixel tabular-nums">
          <span className="bg-[#0e1118] text-amber-200 border border-amber-400/70 px-2 py-0.5 flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-300" />
            <span>{resetText}</span>
          </span>
          {readyCount > 0 && (
            <span className="bg-amber-300 text-[#130b02] px-2 py-0.5 border border-amber-100">
              ГОТОВО: {readyCount}
            </span>
          )}
          <span className="bg-[#0e1118] text-slate-100 border border-[#475569] px-2 py-0.5">
            {claimedCount}/{quests.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5 lg:gap-3">
        {quests.map((q) => {
          const current = Math.min(q.target, progress[q.progressKey] ?? 0);
          const pct = Math.min(100, Math.round((current / q.target) * 100));
          const ready = current >= q.target && !q.claimed;

          return (
            <div
              key={q.id}
              className={`p-2 lg:p-3 flex flex-col justify-between gap-1.5 lg:gap-2.5 ${
                ready ? 'frost-panel-amber bg-[#241c12]/92' : 'frost-panel bg-[#151824]/88'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <h3 className="font-heading font-bold text-xs lg:text-base text-white leading-tight truncate">{q.title}</h3>
                  <span className="font-pixel text-[8px] lg:text-[9px] text-slate-200 tabular-nums shrink-0">
                    {current}/{q.target}
                  </span>
                </div>
                <p className="text-[9.5px] lg:text-[11px] text-slate-200/90 mt-0.5 leading-snug line-clamp-2">{q.description}</p>

                <div className="w-full h-1.5 lg:h-2.5 bg-[#0c0f16] border border-[#475569] p-[1px] mt-1 lg:mt-2">
                  <div
                    className={`h-full transition-all duration-300 ${
                      ready ? 'bg-amber-300' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1 pt-1 lg:pt-1.5 border-t border-[#323a4a]">
                <div className="flex items-center gap-1.5 lg:gap-2.5 text-[8.5px] lg:text-[10px] font-pixel tabular-nums">
                  <span className="flex items-center gap-0.5 text-cyan-200">
                    <PixelDiamond size={10} /> +{formatCompactNumber(q.rewardDiamonds)}
                  </span>
                  <span className="flex items-center gap-0.5 text-amber-200">
                    <PixelCoin size={10} /> +{formatCompactNumber(q.rewardGold)}
                  </span>
                </div>

                {q.claimed ? (
                  <div className="flex items-center gap-1 text-emerald-300 text-[10px] lg:text-[11px] font-bold">
                    <CheckCircle2 className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                    <span>Получено</span>
                  </div>
                ) : (
                  <button
                    disabled={!ready}
                    onClick={() => {
                      soundManager.playVictory();
                      onClaimQuest(q.id);
                    }}
                    className={`frost-btn px-2 lg:px-3 py-0.5 lg:py-1 text-[10px] lg:text-[11px] font-bold cursor-pointer ${
                      ready
                        ? 'bg-[#e5a93c] text-[#09111e]'
                        : 'bg-[#262b38] text-slate-300/75 cursor-not-allowed'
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
