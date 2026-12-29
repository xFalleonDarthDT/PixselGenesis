import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { TabType } from '../types';
import {
  PixelFlame,
  PixelDiamond,
  PixelCoin,
  PixelRuby,
  PixelGear,
  PixelSnowflake,
} from './PixelArt';

interface HeaderProps {
  playerName: string;
  playerLevel: number;
  playerXp: number;
  diamonds: number;
  rubies: number;
  gold: number;
  wave: number;
  bestWave: number;
  bossIn: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  setActiveTab: (tab: TabType) => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  playerName,
  playerLevel,
  playerXp,
  diamonds,
  rubies,
  gold,
  wave,
  bestWave,
  bossIn,
  soundEnabled,
  onToggleSound,
  setActiveTab,
  onOpenSettings,
}) => {
  return (
    <header className="bg-gradient-to-r from-[#16345c] via-[#1b4070] to-[#16345c] border-b-2 border-[#5994cc] px-1.5 sm:px-3 py-1.5 sm:py-2 flex items-center justify-between gap-1 sm:gap-2 z-40 relative shrink-0 shadow-[0_4px_14px_rgba(6,18,38,0.3)]">
      {/* Left: Player Level & XP */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <div className="frost-panel bg-[#1b3d6b] px-1.5 sm:px-3 py-1 flex items-center gap-1.5 sm:gap-2.5">
          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-[#0284c7] border-2 border-[#bae6fd] flex items-center justify-center font-pixel text-[10px] sm:text-xs text-white tabular-nums shrink-0">
            {playerLevel}
          </div>
          <div className="hidden sm:flex flex-col gap-0.5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-heading font-bold text-xs text-white truncate max-w-[110px]">
                {playerName}
              </span>
              <span className="text-[9px] font-pixel text-sky-100 tabular-nums">{playerXp}/100</span>
            </div>
            <div className="w-28 h-2 bg-[#0d1f38]">
              <div
                className="h-full bg-gradient-to-r from-sky-300 to-cyan-200 transition-all duration-300"
                style={{ width: `${Math.min(100, playerXp)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Center: Wave Indicator */}
      <button
        onClick={() => {
          soundManager.playClick();
          setActiveTab('battle');
        }}
        className="frost-panel-amber bg-[#1b3c69] px-2 sm:px-5 py-1 flex flex-col items-center shrink min-w-0 sm:min-w-[200px] cursor-pointer hover:brightness-110 transition-all"
      >
        <div className="flex items-center gap-1 sm:gap-2">
          <span className="hidden sm:inline-flex">
            <PixelSnowflake size={14} />
          </span>
          <span className="font-pixel text-[10px] sm:text-sm md:text-base text-amber-300 pixel-text-shadow tabular-nums whitespace-nowrap">
            Волна {wave}
          </span>
          <span className="hidden sm:inline-flex">
            <PixelSnowflake size={14} />
          </span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-3 text-[9px] sm:text-[11px] font-semibold text-sky-50 mt-0.5 tabular-nums whitespace-nowrap">
          <span className="hidden sm:inline">
            Рекорд <span className="text-amber-300">{bestWave}</span>
          </span>
          <span className="flex items-center gap-0.5 sm:gap-1 text-rose-200">
            <span>{bossIn === 0 ? 'БОСС!' : `Босс: ${bossIn}`}</span>
            <PixelFlame size={11} />
          </span>
        </div>
      </button>

      {/* Right: Currencies, Sound, Settings */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <div className="frost-panel bg-[#1b3d6b] px-1.5 sm:px-3 py-1 sm:py-1.5 flex items-center gap-1.5 sm:gap-3 tabular-nums">
          <div className="flex items-center gap-0.5 sm:gap-1" title="Рубины">
            <PixelRuby size={14} />
            <span className="font-pixel text-[9px] sm:text-[10px] text-rose-100">{rubies}</span>
          </div>
          <div className="w-[1px] h-3.5 sm:h-4 bg-[#5994cc]" />
          <div className="flex items-center gap-0.5 sm:gap-1" title="Алмазы">
            <PixelDiamond size={14} />
            <span className="font-pixel text-[9px] sm:text-[10px] text-cyan-100">
              {diamonds >= 10000 ? `${Math.floor(diamonds / 1000)}k` : diamonds.toLocaleString()}
            </span>
          </div>
          <div className="w-[1px] h-4 bg-[#5994cc] hidden md:block" />
          <div className="hidden md:flex items-center gap-1" title="Золото">
            <PixelCoin size={17} />
            <span className="font-pixel text-[10px] text-amber-100">{gold.toLocaleString()}</span>
          </div>
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            onToggleSound();
          }}
          className="frost-btn bg-[#22487a] p-1.5 sm:p-2 cursor-pointer"
          aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
          title={soundEnabled ? 'Выключить звук' : 'Включить звук'}
        >
          {soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-300" />
          )}
        </button>

        <button
          onClick={() => {
            soundManager.playClick();
            onOpenSettings();
          }}
          className="frost-panel frost-btn bg-[#244e85] p-1.5 sm:px-3 sm:py-1.5 flex items-center gap-1.5 text-white text-xs font-bold cursor-pointer"
          aria-label="Настройки"
        >
          <PixelGear size={16} />
          <span className="hidden md:inline">Настройки</span>
        </button>
      </div>
    </header>
  );
};
