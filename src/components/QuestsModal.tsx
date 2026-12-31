import React, { useEffect, useState } from 'react';
import { Quest } from '../types';
import { ACHIEVEMENTS_POOL, getAchievementProgressValue, getNextQuestResetMs } from '../game/combat';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import { CheckCircle2, Clock, Trophy } from 'lucide-react';
import { PixelScroll, PixelDiamond, PixelCoin } from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';

interface QuestsModalProps {
  quests: Quest[];
  progress: Record<Quest['progressKey'], number>;
  onClaimQuest: (questId: string) => void;
  achievementsClaimed?: Record<string, boolean>;
  onClaimAchievement?: (achId: string) => void;
  achievementStats?: {
    bestWave: number;
    unlockedHeroes: number;
    unlockedPets: number;
    bossesCleared: number;
    towerBestFloor: number;
    summonsDone: number;
    guildLevel: number;
  };
}

export const QuestsModal: React.FC<QuestsModalProps> = ({
  quests,
  progress,
  onClaimQuest,
  achievementsClaimed = {},
  onClaimAchievement,
  achievementStats = { bestWave: 1, unlockedHeroes: 3, unlockedPets: 0, bossesCleared: 0, towerBestFloor: 1, summonsDone: 0, guildLevel: 1 },
}) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'achievements'>('daily');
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

  const claimedAchCount = ACHIEVEMENTS_POOL.filter((a) => achievementsClaimed[a.id]).length;
  const readyAchCount = ACHIEVEMENTS_POOL.filter(
    (a) => !achievementsClaimed[a.id] && getAchievementProgressValue(a, achievementStats) >= a.target
  ).length;

  return (
    <ScreenBackdrop theme="guild" className="p-2 lg:p-5 overflow-y-auto gap-2 lg:gap-3.5">
      <div className="frost-panel px-3 lg:px-4 py-2 lg:py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 lg:gap-3">
          {activeTab === 'daily' ? <PixelScroll size={24} /> : <Trophy className="w-5 h-5 text-amber-300" />}
          <div>
            <h2 className="font-heading font-extrabold text-sm lg:text-xl text-white pixel-text-shadow leading-tight">
              {activeTab === 'daily' ? `Ежедневные задания (${quests.length})` : `Постоянные достижения (${ACHIEVEMENTS_POOL.length})`}
            </h2>
            <p className="hidden lg:block text-[11px] text-sky-100/85">
              {activeTab === 'daily'
                ? 'Выполняйте цели и забирайте награды — все квесты сбрасываются каждый день в полночь.'
                : 'Постоянные вехи приключений: открывайте героев, покоряйте этажи и забирайте сокровища.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-[#0a1024] border border-[#5673ad] p-0.5 rounded-lg">
            <button
              onClick={() => setActiveTab('daily')}
              className={`px-2.5 py-1 font-pixel text-[9px] lg:text-[10px] rounded-md transition-colors cursor-pointer ${
                activeTab === 'daily' ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#070b14] font-bold' : 'text-sky-100/80 hover:text-white'
              }`}
            >
              Ежедневные ({readyCount > 0 ? readyCount : claimedCount + '/' + quests.length})
            </button>
            <button
              onClick={() => setActiveTab('achievements')}
              className={`px-2.5 py-1 font-pixel text-[9px] lg:text-[10px] rounded-md transition-colors cursor-pointer ${
                activeTab === 'achievements' ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#070b14] font-bold' : 'text-sky-100/80 hover:text-white'
              }`}
            >
              Достижения ({readyAchCount > 0 ? readyAchCount : claimedAchCount + '/' + ACHIEVEMENTS_POOL.length})
            </button>
          </div>

          {activeTab === 'daily' && (
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-pixel tabular-nums">
              <span className="bg-[#0b1228] text-amber-200 border border-amber-400/75 px-2.5 py-1 flex items-center gap-1 rounded-md">
                <Clock className="w-3 h-3 text-amber-300" />
                <span>{resetText}</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {activeTab === 'daily' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 lg:gap-3.5">
          {quests.map((q) => {
            const current = Math.min(q.target, progress[q.progressKey] ?? 0);
            const pct = Math.min(100, Math.round((current / q.target) * 100));
            const ready = current >= q.target && !q.claimed;

            return (
              <div
                key={q.id}
                className={`p-2.5 lg:p-3.5 rounded-lg flex flex-col justify-between gap-2 lg:gap-3 transition-transform ${
                  ready
                    ? 'frost-panel-amber shadow-[0_0_16px_rgba(245,158,11,0.28)]'
                    : q.claimed
                    ? 'frost-panel opacity-80'
                    : 'frost-panel'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <h3 className="font-heading font-bold text-xs lg:text-base text-white leading-tight truncate">{q.title}</h3>
                    <span className="font-pixel text-[8px] lg:text-[9px] text-amber-200 bg-[#080d1e]/90 border border-[#4f6ba3] px-1.5 py-0.5 tabular-nums shrink-0">
                      {current}/{q.target}
                    </span>
                  </div>
                  <p className="text-[10px] lg:text-xs text-sky-100/85 mt-1 leading-snug line-clamp-2">{q.description}</p>

                  <div className="w-full h-2 lg:h-2.5 bg-[#080e1f] border border-[#5673ad] p-[1px] mt-2 rounded-xs">
                    <div
                      className={`h-full transition-all duration-300 rounded-xs ${
                        ready ? 'bg-gradient-to-r from-amber-300 to-yellow-200' : 'bg-gradient-to-r from-cyan-400 to-sky-300'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-[#455c94]/60">
                  <div className="flex items-center gap-2 text-[9px] lg:text-[10px] font-pixel tabular-nums">
                    <span className="flex items-center gap-1 text-cyan-200">
                      <PixelDiamond size={11} /> +{formatCompactNumber(q.rewardDiamonds)}
                    </span>
                    <span className="flex items-center gap-1 text-amber-200">
                      <PixelCoin size={11} /> +{formatCompactNumber(q.rewardGold)}
                    </span>
                  </div>

                  {q.claimed ? (
                    <div className="flex items-center gap-1 text-emerald-300 text-[10px] lg:text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Получено</span>
                    </div>
                  ) : (
                    <button
                      disabled={!ready}
                      onClick={() => {
                        soundManager.playVictory();
                        onClaimQuest(q.id);
                      }}
                      className={`frost-btn px-2.5 lg:px-3.5 py-1 text-[10px] lg:text-xs font-bold cursor-pointer ${
                        ready
                          ? 'bg-gradient-to-r from-emerald-400 to-teal-300 text-[#041812]'
                          : 'bg-[#1c2644] text-slate-300/75 cursor-not-allowed'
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 lg:gap-3.5">
          {ACHIEVEMENTS_POOL.map((ach) => {
            const current = Math.min(ach.target, getAchievementProgressValue(ach, achievementStats));
            const pct = Math.min(100, Math.round((current / ach.target) * 100));
            const claimed = Boolean(achievementsClaimed[ach.id]);
            const ready = current >= ach.target && !claimed;

            return (
              <div
                key={ach.id}
                className={`p-2.5 lg:p-3.5 rounded-lg flex flex-col justify-between gap-2 lg:gap-3 ${
                  ready ? 'frost-panel-amber shadow-[0_0_16px_rgba(245,158,11,0.28)]' : 'frost-panel'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <h3 className="font-heading font-bold text-xs lg:text-base text-amber-200 leading-tight truncate">{ach.title}</h3>
                    <span className="font-pixel text-[8px] lg:text-[9px] text-amber-200 bg-[#080d1e]/90 border border-[#4f6ba3] px-1.5 py-0.5 tabular-nums shrink-0">
                      {current}/{ach.target}
                    </span>
                  </div>
                  <p className="text-[10px] lg:text-xs text-sky-100/85 mt-1 leading-snug line-clamp-2">{ach.description}</p>

                  <div className="w-full h-2 lg:h-2.5 bg-[#080e1f] border border-[#5673ad] p-[1px] mt-2 rounded-xs">
                    <div
                      className={`h-full transition-all duration-300 rounded-xs ${
                        ready ? 'bg-gradient-to-r from-amber-300 to-yellow-200' : 'bg-gradient-to-r from-emerald-400 to-teal-300'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-[#455c94]/60">
                  <div className="flex items-center gap-2 text-[8.5px] lg:text-[9.5px] font-pixel tabular-nums">
                    <span className="flex items-center gap-0.5 text-cyan-200">
                      <PixelDiamond size={10} /> +{formatCompactNumber(ach.rewardDiamonds)}
                    </span>
                    <span className="flex items-center gap-0.5 text-rose-300">
                      ♦ +{ach.rewardRubies}
                    </span>
                    <span className="flex items-center gap-0.5 text-amber-200">
                      <PixelCoin size={10} /> +{formatCompactNumber(ach.rewardGold)}
                    </span>
                  </div>

                  {claimed ? (
                    <div className="flex items-center gap-1 text-emerald-300 text-[10px] lg:text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Получено</span>
                    </div>
                  ) : (
                    <button
                      disabled={!ready}
                      onClick={() => {
                        soundManager.playVictory();
                        onClaimAchievement?.(ach.id);
                      }}
                      className={`frost-btn px-2.5 lg:px-3.5 py-1 text-[10px] lg:text-xs font-bold cursor-pointer ${
                        ready
                          ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#09111e]'
                          : 'bg-[#1c2644] text-slate-300/75 cursor-not-allowed'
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
      )}
    </ScreenBackdrop>
  );
};
