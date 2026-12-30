import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Crown, Sparkles } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { PlayerProfile, TabType } from '../types';
import { AvatarWithFrame } from './ProfileCosmetics';
import { CARD_ART_MAP } from '../assets/sprites';
import {
  PixelFlame,
  PixelDiamond,
  PixelCoin,
  PixelRuby,
  PixelGear,
  PixelSnowflake,
  PixelIceCrystal,
} from './PixelArt';

interface HeaderProps {
  playerName: string;
  playerLevel: number;
  playerXp: number;
  profile: PlayerProfile;
  diamonds: number;
  rubies: number;
  gold: number;
  ice: number;
  wave: number;
  bestWave: number;
  bossIn: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  setActiveTab: (tab: TabType) => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
}

function useRollingNumber(target: number, duration = 420): number {
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    const startVal = prevRef.current;
    if (startVal === target) return;
    const diff = target - startVal;
    const startedAt = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(startVal + diff * eased));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return display;
}

export const Header: React.FC<HeaderProps> = ({
  playerName,
  playerLevel,
  playerXp,
  profile,
  diamonds,
  rubies,
  gold,
  ice,
  wave,
  bestWave,
  bossIn,
  soundEnabled,
  onToggleSound,
  setActiveTab,
  onOpenProfile,
  onOpenSettings,
}) => {
  const animDiamonds = useRollingNumber(diamonds);
  const animGold = useRollingNumber(gold);
  const animRubies = useRollingNumber(rubies);
  const animIce = useRollingNumber(ice);

    const isVipCard = profile.equippedCardId === 'card_vip_emperor';

    return (
    <header className="bg-gradient-to-r from-[#141720] via-[#1c202d] to-[#141720] border-b-2 border-[#475569] px-2 lg:px-3 py-1 lg:py-2 flex items-center justify-between gap-1.5 lg:gap-2 z-40 relative shrink-0 shadow-[0_4px_14px_rgba(4,6,12,0.45)]">
      {/* Left: Clickable Player Avatar in Frame + Name & Accessories */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onOpenProfile();
          }}
          aria-label="Открыть профиль игрока"
          className={`relative overflow-hidden px-2 lg:px-3 py-1 flex items-center gap-2 lg:gap-2.5 cursor-pointer transition-all text-left ${
            isVipCard
              ? 'border-2 border-amber-400 shadow-[0_0_18px_rgba(239,68,68,0.7),0_0_12px_rgba(251,191,36,0.6)] iridescent-sweep'
              : 'frost-panel bg-[#191d29] hover:bg-[#23293a]'
          }`}
          style={
            isVipCard
              ? {
                  backgroundColor: '#0c0e16',
                }
              : undefined
          }
        >
          {/* VIP Emperor Card Artwork & Readability Scrim */}
          {isVipCard && (
            <>
              <img
                src={CARD_ART_MAP.card_vip_emperor}
                alt=""
                className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none opacity-85"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(8,9,15,0.78) 0%, rgba(12,14,24,0.45) 60%, rgba(8,9,15,0.8) 100%)',
                }}
              />
              {/* RGB Red Backlight Ambient Glow */}
              <div
                className="absolute -inset-1 pointer-events-none rounded-sm animate-pulse blur-[10px] opacity-75"
                style={{ backgroundColor: 'rgba(239, 68, 68, 0.45)' }}
              />
            </>
          )}

          <div className="relative z-10 flex items-center gap-2 lg:gap-2.5">
            <AvatarWithFrame
              avatarType={profile.avatarType}
              avatarHeroKey={profile.avatarHeroKey}
              avatarCustomDataUrl={profile.avatarCustomDataUrl}
              frameId={profile.equippedFrameId}
              name={playerName}
              size="xs"
            />
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center gap-1.5">
                {isVipCard && (
                  <Crown className="w-3.5 h-3.5 text-amber-300 drop-shadow-[0_0_6px_#f59e0b] shrink-0" />
                )}
                <span className="font-heading font-extrabold text-[11px] lg:text-xs text-white truncate max-w-[78px] lg:max-w-[120px] pixel-text-shadow">
                  {playerName}
                </span>
                {isVipCard && (
                  <span className="text-[7px] font-pixel px-1 py-0.2 bg-gradient-to-r from-red-600 to-amber-500 text-white rounded-xs shadow-[0_0_8px_rgba(239,68,68,0.8)] shrink-0">
                    VIP
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-14 lg:w-24 h-1.5 lg:h-2 bg-[#0b0d14] rounded-xs overflow-hidden border border-amber-500/40">
                  <div
                    className="h-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-300"
                    style={{ width: `${Math.min(100, playerXp)}%` }}
                  />
                </div>
                <span className="text-[8px] lg:text-[9px] font-pixel text-amber-200 tabular-nums">
                  Ур.{playerLevel}
                </span>
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Center: Wave Indicator */}
      <button
        onClick={() => {
          soundManager.playClick();
          setActiveTab('battle');
        }}
        className="frost-panel-amber bg-[#1b1f2c] px-3 lg:px-5 py-0.5 lg:py-1 flex flex-col items-center shrink min-w-0 lg:min-w-[200px] cursor-pointer hover:brightness-110 transition-all"
      >
        <div className="flex items-center gap-1.5 lg:gap-2">
          <span className="hidden sm:inline-flex">
            <PixelSnowflake size={12} />
          </span>
          <span className="font-pixel text-[9px] lg:text-base text-amber-300 pixel-text-shadow tabular-nums whitespace-nowrap">
            Волна {wave}
          </span>
          <span className="hidden sm:inline-flex">
            <PixelSnowflake size={12} />
          </span>
        </div>
        <div className="flex items-center gap-2 lg:gap-3 text-[9px] lg:text-[11px] font-semibold text-sky-50 tabular-nums whitespace-nowrap leading-tight">
          <span>
            Рекорд <span className="text-amber-300">{bestWave}</span>
          </span>
          <span className="flex items-center gap-1 text-rose-200">
            <span>{bossIn === 0 ? 'БОСС!' : `Босс: ${bossIn}`}</span>
            <PixelFlame size={10} />
          </span>
        </div>
      </button>

      {/* Right: Currencies, Sound, Settings */}
      <div className="flex items-center gap-1 lg:gap-2 shrink-0">
        <div className="frost-panel bg-[#191d29] px-2 lg:px-3 py-1 lg:py-1.5 flex items-center gap-1.5 lg:gap-2.5 tabular-nums">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('event');
            }}
            className="flex items-center gap-1 cursor-pointer hover:brightness-125"
            title="Лёд (Новогоднее событие)"
          >
            <PixelIceCrystal size={14} />
            <span className="font-pixel text-[9px] lg:text-[10px] text-sky-200">{animIce}</span>
          </button>
          <div className="w-[1px] h-3.5 bg-[#475569]" />
          <div className="flex items-center gap-1" title="Рубины">
            <PixelRuby size={13} />
            <span className="font-pixel text-[9px] lg:text-[10px] text-rose-100">{animRubies}</span>
          </div>
          <div className="w-[1px] h-3.5 bg-[#475569]" />
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('store');
            }}
            className="flex items-center gap-1 cursor-pointer hover:brightness-125"
            title="Кристаллы — открыть Магазин"
          >
            <PixelDiamond size={13} />
            <span className="font-pixel text-[9px] lg:text-[10px] text-cyan-100">
              {animDiamonds >= 10000 ? `${Math.floor(animDiamonds / 1000)}k` : animDiamonds.toLocaleString()}
            </span>
          </button>
          <div className="w-[1px] h-3.5 bg-[#475569] hidden sm:block" />
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('store');
            }}
            className="hidden sm:flex items-center gap-1 cursor-pointer hover:brightness-125"
            title="Золото — открыть Магазин"
          >
            <PixelCoin size={14} />
            <span className="font-pixel text-[9px] lg:text-[10px] text-amber-100">
              {animGold >= 100000 ? `${Math.floor(animGold / 1000)}k` : animGold.toLocaleString()}
            </span>
          </button>
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            onToggleSound();
          }}
          className="frost-btn bg-[#232838] p-1 lg:p-2 cursor-pointer"
          aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
          title={soundEnabled ? 'Выключить звук' : 'Включить звук'}
        >
          {soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-emerald-300" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-rose-300" />
          )}
        </button>

        <button
          onClick={() => {
            soundManager.playClick();
            onOpenSettings();
          }}
          className="frost-panel frost-btn bg-[#232838] p-1 lg:px-3 lg:py-1.5 flex items-center gap-1.5 text-white text-xs font-bold cursor-pointer"
          aria-label="Настройки"
        >
          <PixelGear size={15} />
          <span className="hidden lg:inline">Настройки</span>
        </button>
      </div>
    </header>
  );
};
