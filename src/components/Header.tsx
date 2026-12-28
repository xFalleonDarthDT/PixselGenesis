import React from 'react';
import { Trophy, Gift, Volume2, VolumeX, Sparkles, Github } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface HeaderProps {
  playerLevel: number;
  playerXp: number;
  diamonds: number;
  gold: number;
  wave: number;
  maxWave: number;
  bossIn: number;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  setActiveTab: (tab: any) => void;
  onOpenGithub: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  playerLevel,
  playerXp,
  diamonds,
  gold,
  wave,
  maxWave,
  bossIn,
  soundEnabled,
  setSoundEnabled,
  setActiveTab,
  onOpenGithub
}) => {
  return (
    <header className="bg-[#1a122c] border-b-4 border-[#3b235c] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-lg z-30 relative">
      {/* Left: Player Level & XP & Ranks */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-[#261b3d] px-3 py-1.5 rounded-lg border-2 border-[#5c3c8c]">
          <div className="bg-amber-500 text-slate-950 font-pixel text-xs px-2 py-0.5 rounded font-bold">
            {playerLevel}
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-purple-300 font-bold uppercase tracking-wider">PLAYER XP</span>
            <div className="w-24 bg-slate-800 h-2 rounded-full overflow-hidden border border-purple-500/30">
              <div 
                className="bg-gradient-to-r from-amber-500 to-yellow-300 h-full transition-all duration-300"
                style={{ width: `${playerXp}%` }}
              />
            </div>
          </div>
          <span className="text-xs font-mono font-semibold text-amber-300">{playerXp}/100</span>
        </div>

        <button 
          onClick={() => { soundManager.playClick(); setActiveTab('ranks'); }}
          className="flex items-center gap-1.5 bg-[#2d1b4e] hover:bg-[#3d2768] text-amber-400 px-3 py-1.5 rounded-lg border-2 border-amber-500/50 font-heading text-sm font-bold transition-all shadow"
        >
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>Ранги</span>
        </button>
      </div>

      {/* Center: Wave & Boss Info Badge */}
      <div className="flex items-center gap-4 bg-gradient-to-r from-[#291745] via-[#37205c] to-[#291745] px-6 py-1.5 rounded-xl border-2 border-purple-500/60 shadow-inner">
        <div className="text-center">
          <span className="text-[10px] text-purple-300 uppercase tracking-widest block font-bold">АКТИВНАЯ БИТВА</span>
          <div className="font-pixel text-sm md:text-base text-yellow-300">
            Волна {wave} <span className="text-xs text-purple-300">/ {maxWave}</span>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-xs text-purple-200 border-l border-purple-500/40 pl-4">
          <div className="flex items-center gap-1">
            <span>Лучшие:</span>
            <span className="font-bold text-amber-400">2</span>
          </div>
          <div className="flex items-center gap-1 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-500/40 text-rose-300">
            <Sparkles className="w-3 h-3 animate-spin" />
            <span>Босс через {bossIn}</span>
          </div>
        </div>
      </div>

      {/* Right: Rewards, Currencies & GitHub sync */}
      <div className="flex items-center gap-3">
        <button 
          onClick={() => { soundManager.playClick(); setActiveTab('event'); }}
          className="flex items-center gap-1.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white px-3 py-1.5 rounded-lg border-2 border-rose-400 font-heading text-xs font-bold shadow animate-pulse"
        >
          <Gift className="w-4 h-4 text-yellow-200" />
          <span className="hidden md:inline">НАГРАДЫ</span>
        </button>

        {/* Currencies */}
        <div className="flex items-center gap-3 bg-[#261b3d] px-3 py-1.5 rounded-lg border-2 border-[#5c3c8c]">
          <div className="flex items-center gap-1" title="Алмазы">
            <span className="text-base">💎</span>
            <span className="font-mono text-xs font-bold text-cyan-300">{diamonds.toLocaleString()}</span>
          </div>
          <div className="w-[1px] h-4 bg-purple-500/30" />
          <div className="flex items-center gap-1" title="Золото">
            <span className="text-base">🪙</span>
            <span className="font-mono text-xs font-bold text-amber-300">{gold.toLocaleString()}</span>
          </div>
        </div>

        {/* Sound toggle */}
        <button 
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            soundManager.soundEnabled = next;
            soundManager.playClick();
          }}
          className="p-2 bg-[#2d1b4e] hover:bg-[#3d2768] text-purple-200 rounded-lg border-2 border-purple-500/40 transition-colors"
          title={soundEnabled ? "Выключить звук" : "Включить звук"}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
        </button>

        {/* GitHub Export / Sync Action */}
        <button 
          onClick={onOpenGithub}
          className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-purple-200 px-3 py-1.5 rounded-lg border-2 border-slate-600 font-heading text-xs font-bold transition-colors"
          title="Синхронизировать с GitHub"
        >
          <Github className="w-4 h-4 text-purple-300" />
          <span className="hidden lg:inline">GitHub</span>
        </button>
      </div>
    </header>
  );
};
