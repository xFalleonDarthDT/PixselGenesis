import React from 'react';
import { Volume2, VolumeX, Github } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { TabType } from '../types';
import {
  PixelTrophy,
  PixelFlame,
  PixelGiftBox,
  PixelDiamond,
  PixelCoin,
  PixelRuby,
} from './PixelArt';

interface HeaderProps {
  playerLevel: number;
  playerXp: number;
  diamonds: number;
  rubies: number;
  gold: number;
  wave: number;
  bestWave: number;
  bossIn: number;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  setActiveTab: (tab: TabType) => void;
  onOpenGithub: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  playerLevel,
  playerXp,
  diamonds,
  rubies,
  gold,
  wave,
  bestWave,
  bossIn,
  soundEnabled,
  setSoundEnabled,
  setActiveTab,
  onOpenGithub,
}) => {
  return (
    <header className="bg-[#180d28] border-b-4 border-[#0b0514] px-3 py-2 flex items-center justify-between gap-2 z-30 relative shrink-0 overflow-x-auto">
      {/* Left: Level/XP + Ranks */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="pixel-panel bg-[#24163b] px-2.5 py-1 flex items-center gap-2">
          <div className="flex flex-col leading-none">
            <span className="text-[9px] text-amber-300 font-bold tracking-wide">Уровень</span>
            <span className="font-pixel text-sm text-white pixel-text-shadow tabular-nums">{playerLevel}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center justify-between gap-2 text-[9px] font-pixel text-purple-100">
              <span>XP</span>
              <span className="text-amber-300 tabular-nums">{playerXp}/100</span>
            </div>
            <div className="w-24 h-2.5 bg-[#0b0514] p-[2px]">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${Math.min(100, playerXp)}%` }}
              />
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            setActiveTab('ranks');
          }}
          className="pixel-panel pixel-btn bg-gradient-to-b from-[#e69f28] to-[#b56d12] px-2.5 py-1 flex flex-col items-center justify-center min-w-[58px] cursor-pointer"
          aria-label="Ранги"
        >
          <PixelTrophy size={20} />
          <span className="font-heading font-bold text-[11px] text-white pixel-text-shadow leading-none mt-0.5">
            Ранги
          </span>
        </button>
      </div>

      {/* Center: Wave & Boss Plaque */}
      <div className="pixel-panel bg-gradient-to-b from-[#2f1c4d] to-[#1a0f2e] px-5 py-1 flex flex-col items-center shrink-0 min-w-[230px]">
        <div className="font-pixel text-base md:text-lg text-[#ffd84d] pixel-text-shadow tracking-wide">
          Волна {wave}
        </div>
        <div className="flex items-center gap-4 text-[11px] font-bold text-purple-100 mt-0.5 tabular-nums whitespace-nowrap">
          <span>
            Лучшие <span className="text-amber-300">{bestWave}</span>
          </span>
          <span className="flex items-center gap-1 text-rose-300">
            <span>{bossIn === 0 ? 'БОСС!' : `Босс через ${bossIn}`}</span>
            <PixelFlame size={14} />
          </span>
        </div>
      </div>

      {/* Right: Rewards, Currencies, Audio, GitHub */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => {
            soundManager.playClick();
            setActiveTab('event');
          }}
          className="pixel-panel pixel-btn bg-gradient-to-b from-[#27994c] to-[#176632] px-2.5 py-1 flex flex-col items-center justify-center min-w-[66px] cursor-pointer"
          aria-label="Награды"
        >
          <PixelGiftBox size={20} />
          <span className="font-heading font-bold text-[10px] text-white pixel-text-shadow leading-none mt-0.5">
            НАГРАДЫ
          </span>
        </button>

        <div className="pixel-panel bg-[#24163b] px-3 py-1.5 flex items-center gap-3 tabular-nums">
          <div className="flex items-center gap-1" title="Рубины">
            <PixelRuby size={18} />
            <span className="font-pixel text-[11px] text-rose-200 pixel-text-shadow">{rubies}</span>
          </div>
          <div className="w-[2px] h-4 bg-[#4a3173]" />
          <div className="flex items-center gap-1.5" title="Алмазы">
            <PixelDiamond size={18} />
            <span className="font-pixel text-[11px] text-cyan-200 pixel-text-shadow">
              {diamonds.toLocaleString()}
            </span>
          </div>
          <div className="w-[2px] h-4 bg-[#4a3173] hidden sm:block" />
          <div className="hidden sm:flex items-center gap-1.5" title="Золото">
            <PixelCoin size={18} />
            <span className="font-pixel text-[11px] text-amber-200 pixel-text-shadow">
              {gold.toLocaleString()}
            </span>
          </div>
        </div>

        <button
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            soundManager.soundEnabled = next;
            soundManager.playClick();
          }}
          className="pixel-panel-purple pixel-btn bg-[#2d1c48] p-2 cursor-pointer"
          aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
          title={soundEnabled ? 'Выключить звук' : 'Включить звук'}
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-emerald-300" />
          ) : (
            <VolumeX className="w-4 h-4 text-rose-300" />
          )}
        </button>

        <button
          onClick={onOpenGithub}
          className="pixel-panel-purple pixel-btn bg-[#2d1c48] px-2.5 py-2 flex items-center gap-1.5 text-purple-100 text-xs font-bold cursor-pointer"
          aria-label="GitHub"
          title="GitHub"
        >
          <Github className="w-4 h-4" />
          <span className="hidden xl:inline">GitHub</span>
        </button>
      </div>
    </header>
  );
};
