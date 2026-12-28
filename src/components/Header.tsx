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
    <header className="bg-[#0d1726]/95 border-b-2 border-[#35547a] px-3 py-2 flex items-center justify-between gap-2 z-40 relative shrink-0 overflow-x-auto">
      {/* Left: Player Level & XP */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="frost-panel bg-[#132338] px-3 py-1 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-[#0284c7] border-2 border-[#bae6fd] flex items-center justify-center font-pixel text-xs text-white tabular-nums">
            {playerLevel}
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-heading font-bold text-xs text-white truncate max-w-[110px]">
                {playerName}
              </span>
              <span className="text-[9px] font-pixel text-sky-200 tabular-nums">{playerXp}/100</span>
            </div>
            <div className="w-28 h-2 bg-[#08101c]">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-cyan-200 transition-all duration-300"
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
        className="frost-panel-amber bg-[#132236] px-5 py-1 flex flex-col items-center shrink-0 min-w-[210px] cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <PixelSnowflake size={14} />
          <span className="font-pixel text-sm md:text-base text-amber-300 pixel-text-shadow tabular-nums">
            Волна {wave}
          </span>
          <PixelSnowflake size={14} />
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold text-sky-100 mt-0.5 tabular-nums whitespace-nowrap">
          <span>
            Рекорд <span className="text-amber-300">{bestWave}</span>
          </span>
          <span className="flex items-center gap-1 text-rose-300">
            <span>{bossIn === 0 ? 'БОСС!' : `Босс через ${bossIn}`}</span>
            <PixelFlame size={13} />
          </span>
        </div>
      </button>

      {/* Right: Currencies, Sound, Settings (NO GitHub inside game!) */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="frost-panel bg-[#132338] px-3 py-1.5 flex items-center gap-3 tabular-nums">
          <div className="flex items-center gap-1" title="Рубины">
            <PixelRuby size={17} />
            <span className="font-pixel text-[10px] text-rose-200">{rubies}</span>
          </div>
          <div className="w-[1px] h-4 bg-[#35547a]" />
          <div className="flex items-center gap-1" title="Алмазы">
            <PixelDiamond size={17} />
            <span className="font-pixel text-[10px] text-cyan-200">{diamonds.toLocaleString()}</span>
          </div>
          <div className="w-[1px] h-4 bg-[#35547a] hidden sm:block" />
          <div className="hidden sm:flex items-center gap-1" title="Золото">
            <PixelCoin size={17} />
            <span className="font-pixel text-[10px] text-amber-200">{gold.toLocaleString()}</span>
          </div>
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            onToggleSound();
          }}
          className="frost-btn bg-[#192c46] p-2 cursor-pointer"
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
          onClick={() => {
            soundManager.playClick();
            onOpenSettings();
          }}
          className="frost-panel frost-btn bg-[#1e3554] px-3 py-1.5 flex items-center gap-1.5 text-sky-100 text-xs font-bold cursor-pointer"
          aria-label="Настройки"
        >
          <PixelGear size={18} />
          <span className="hidden md:inline">Настройки</span>
        </button>
      </div>
    </header>
  );
};
