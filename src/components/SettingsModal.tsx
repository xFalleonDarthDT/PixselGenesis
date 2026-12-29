import React, { useEffect, useState } from 'react';
import { GameSettings, SnowDensity, ArenaTheme } from '../types';
import { soundManager } from '../utils/audio';
import { Maximize2, Minimize2, X, Volume2, VolumeX } from 'lucide-react';
import { PixelGear, PixelSnowflake, PixelOrnament } from './PixelArt';

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (next: Partial<GameSettings>) => void;
  onClose: () => void;
}

const SNOW_OPTIONS: Array<{ id: SnowDensity; label: string }> = [
  { id: 'off', label: 'Выкл' },
  { id: 'light', label: 'Лёгкий' },
  { id: 'medium', label: 'Снегопад' },
  { id: 'blizzard', label: 'Метель' },
];

const ARENA_OPTIONS: Array<{ id: ArenaTheme; label: string }> = [
  { id: 'winter', label: 'Зимний фестиваль' },
  { id: 'shrine', label: 'Ночной храм' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onChange, onClose }) => {
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [nameDraft, setNameDraft] = useState(settings.playerName);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = async () => {
    soundManager.playClick();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Browser iframe may restrict fullscreen
    }
  };

  const commitName = () => {
    const trimmed = nameDraft.trim().slice(0, 24);
    if (trimmed.length >= 2) {
      onChange({ playerName: trimmed });
      soundManager.playBell();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] bg-[#060c18]/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Настройки игры"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="frost-panel bg-[#132033] w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-5 text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#2a4365] pb-3">
          <div className="flex items-center gap-2.5">
            <PixelGear size={26} />
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Настройки
            </h2>
          </div>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            aria-label="Закрыть настройки"
            className="frost-btn bg-[#223650] p-1.5 text-sky-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Nickname */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="player-name-input" className="text-xs font-bold text-sky-200">
            Имя игрока (для таблицы лидеров)
          </label>
          <div className="flex gap-2">
            <input
              id="player-name-input"
              type="text"
              maxLength={24}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitName();
              }}
              className="flex-1 bg-[#0b1524] border-2 border-[#3b5e85] px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-300"
              placeholder="Твой никнейм"
            />
            <button
              onClick={commitName}
              className="frost-btn bg-[#0284c7] px-4 py-2 text-sm font-bold text-white cursor-pointer"
            >
              Сохранить
            </button>
          </div>
        </div>

        {/* Unified Ultra-Vanilla Shader Card */}
        <div className="bg-[#0c1727] border-2 border-[#35547a] p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-heading font-bold text-white">
                <PixelOrnament color="gold" size={16} />
                <span>Ванильный шейдер</span>
              </div>
              <p className="text-[11px] text-sky-200/80 mt-0.5">
                Тёплый свет фонарей, мягкое северное сияние, виньетка и лёгкая ретро-глубина в одном шейдере.
              </p>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onChange({ shaderEnabled: !settings.shaderEnabled });
              }}
              className={`frost-btn px-4 py-2 text-xs font-bold shrink-0 cursor-pointer ${
                settings.shaderEnabled ? 'bg-[#16a34a] text-white' : 'bg-[#2a3b52] text-slate-200'
              }`}
            >
              {settings.shaderEnabled ? 'Вкл' : 'Выкл'}
            </button>
          </div>

          {settings.shaderEnabled && (
            <div className="flex flex-col gap-1 pt-2 border-t border-[#1e334f]">
              <div className="flex items-center justify-between text-[11px] text-sky-200">
                <span>Насыщенность шейдера</span>
                <span className="font-pixel text-[10px] text-amber-300 tabular-nums">
                  {Math.round(settings.shaderIntensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={Math.round(settings.shaderIntensity * 100)}
                onChange={(e) => onChange({ shaderIntensity: Number(e.target.value) / 100 })}
                className="w-full accent-amber-400 cursor-pointer"
                aria-label="Насыщенность ванильного шейдера"
              />
            </div>
          )}
        </div>

        {/* Snowfall Density */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-200">
            <PixelSnowflake size={15} />
            <span>Плотность снегопада</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {SNOW_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  soundManager.playClick();
                  onChange({ snowDensity: opt.id });
                }}
                className={`frost-btn py-2 text-xs font-bold cursor-pointer ${
                  settings.snowDensity === opt.id
                    ? 'bg-[#0284c7] text-white'
                    : 'bg-[#192b42] text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Arena Theme Switcher */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold text-sky-200">Арена сражений</span>
          <div className="grid grid-cols-2 gap-2">
            {ARENA_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  soundManager.playClick();
                  onChange({ arenaTheme: opt.id });
                }}
                className={`frost-btn py-2 text-xs font-bold cursor-pointer ${
                  settings.arenaTheme === opt.id
                    ? 'bg-[#16a34a] text-white'
                    : 'bg-[#192b42] text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Audio Volume */}
        <div className="flex flex-col gap-2 bg-[#0c1727] border-2 border-[#2a4365] p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-200 flex items-center gap-2">
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-300" />
              )}
              <span>Громкость эффектов</span>
            </span>
            <span className="font-pixel text-[10px] text-amber-300 tabular-nums">
              {settings.soundEnabled ? `${Math.round(settings.sfxVolume * 100)}%` : 'ВЫКЛ'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.sfxVolume * 100)}
              onChange={(e) => {
                const vol = Number(e.target.value) / 100;
                onChange({ sfxVolume: vol, soundEnabled: vol > 0 });
              }}
              className="flex-1 accent-sky-400 cursor-pointer"
              aria-label="Громкость звуковых эффектов"
            />
            <button
              onClick={() => onChange({ soundEnabled: !settings.soundEnabled })}
              className="frost-btn bg-[#1f3552] px-3 py-1 text-xs font-bold text-white cursor-pointer"
            >
              {settings.soundEnabled ? 'Без звука' : 'Вкл'}
            </button>
          </div>
        </div>

        {/* Toggles Row: Fullscreen & Screen Shake */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            onClick={toggleFullscreen}
            className="frost-btn bg-[#1d3557] hover:bg-[#254570] py-2.5 px-4 flex items-center justify-center gap-2 font-heading font-bold text-base text-white cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{isFullscreen ? 'Выйти из полного экрана' : 'Полноэкранный режим'}</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onChange({ screenShake: !settings.screenShake });
            }}
            className={`frost-btn py-2.5 px-4 font-heading font-bold text-base cursor-pointer ${
              settings.screenShake ? 'bg-[#15803d] text-white' : 'bg-[#2a3b52] text-slate-200'
            }`}
          >
            Тряска экрана: {settings.screenShake ? 'Вкл' : 'Выкл'}
          </button>
        </div>
      </div>
    </div>
  );
};
