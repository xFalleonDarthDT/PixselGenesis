import React from 'react';
import { Volume2, VolumeX, Crown, ShieldCheck } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import { PlayerProfile, TabType } from '../types';
import { AvatarWithFrame } from './ProfileCosmetics';
import { CARD_ART_MAP } from '../assets/sprites';
import {
  HeroSprite,
  PixelDiamond,
  PixelCoin,
  PixelRuby,
  PixelGear,
  PixelIceCrystal,
} from './PixelArt';

interface HeaderProps {
  playerName: string;
  playerLevel: number;
  playerXp: number;
  playerXpRequired?: number;
  profile: PlayerProfile;
  diamonds: number;
  rubies: number;
  gold: number;
  ice: number;
  soundEnabled: boolean;
  isAdmin?: boolean;
  onToggleSound: () => void;
  setActiveTab: (tab: TabType) => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  playerName,
  playerLevel,
  playerXp,
  playerXpRequired = 100,
  profile,
  diamonds,
  rubies,
  gold,
  ice,
  soundEnabled,
  isAdmin = false,
  onToggleSound,
  setActiveTab,
  onOpenProfile,
  onOpenSettings,
}) => {
  const isVipCard = profile.equippedCardId === 'card_vip_emperor';
  const isDragonCard = profile.equippedCardId === 'card_celestial_monarch';
  const hasBannerCard = isVipCard || isDragonCard;
  const xpPct = Math.min(100, Math.max(0, Math.round((playerXp / Math.max(1, playerXpRequired)) * 100)));

  return (
    <header className="bg-gradient-to-r from-[#0c1224] via-[#17213e] to-[#0c1224] border-b-2 border-[#647fb8] px-1.5 sm:px-2.5 lg:px-4 h-[42px] sm:h-[50px] lg:h-[64px] flex items-center justify-between gap-1 sm:gap-2 z-40 relative shrink-0 shadow-[0_4px_20px_rgba(4,8,20,0.68)]">
      {/* Left: Clickable Player Avatar in Frame + Name & Accessories */}
      <div className="flex items-center gap-1 shrink-0">
        {isDragonCard ? (
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onOpenProfile();
            }}
            aria-label="Открыть профиль игрока"
            className="relative overflow-visible cursor-pointer transition-transform hover:scale-[1.03] text-left shrink-0 flex items-center z-50"
          >
            {/* Original Winged Dragon Eclipse Title Banner (exact unstretched 760:255 ratio) */}
            <div
              className="relative h-[38px] sm:h-[44px] lg:h-[56px] overflow-visible shrink-0"
              style={{ aspectRatio: '760 / 255' }}
            >
              {/* Animated Cosmic Eclipse Aurora Glow behind the banner */}
              <div
                className="absolute inset-x-[4%] inset-y-[14%] dragon-aurora-backdrop blur-[6px] opacity-85 pointer-events-none"
                aria-hidden="true"
              />
              {/* Floating Embers around the Dragon Card */}
              <div className="absolute -inset-x-[4%] -inset-y-[18%] z-[25] pointer-events-none overflow-visible" aria-hidden="true">
                <span
                  className="dragon-spark absolute bottom-[18%] left-[12%] w-1 h-1 rounded-full bg-fuchsia-300 shadow-[0_0_6px_#e879f9]"
                  style={{ ['--ember-x' as string]: '-5px', animationDelay: '0s' }}
                />
                <span
                  className="dragon-spark absolute bottom-[22%] left-[52%] w-1 h-1 rounded-full bg-amber-200 shadow-[0_0_6px_#fbbf24]"
                  style={{ ['--ember-x' as string]: '5px', animationDelay: '0.7s' }}
                />
                <span
                  className="dragon-spark absolute bottom-[16%] right-[10%] w-1 h-1 rounded-full bg-rose-400 shadow-[0_0_6px_#ef4444]"
                  style={{ ['--ember-x' as string]: '5px', animationDelay: '1.3s' }}
                />
              </div>

              {/* Player avatar aligned neatly behind the winged gold window */}
              <div
                className="absolute z-[5] bg-[#0e071a] overflow-hidden flex items-center justify-center"
                style={{
                  left: '11.6%',
                  top: '29.2%',
                  width: '15.6%',
                  height: '45.2%',
                }}
              >
                {profile.avatarType === 'custom' && profile.avatarCustomDataUrl ? (
                  <img
                    src={profile.avatarCustomDataUrl}
                    alt={playerName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <HeroSprite
                    spriteKey={profile.avatarHeroKey}
                    name={playerName}
                    size={28}
                    className="w-[90%] h-[90%] object-contain"
                  />
                )}
              </div>

              <img
                src={CARD_ART_MAP.card_celestial_monarch}
                alt="Дракон Затмения"
                decoding="async"
                referrerPolicy="no-referrer"
                className="relative z-10 w-full h-full object-contain pointer-events-none select-none animate-dragon-eclipse-glow"
              />

              {/* Compact player nameplate inside the gilded central channel */}
              <div
                className="absolute z-20 flex flex-col justify-center gap-0.5 min-w-0 pointer-events-none"
                style={{
                  left: '31%',
                  right: '24%',
                  top: '35%',
                  bottom: '24%',
                }}
              >
                <div className="flex items-center gap-0.5 min-w-0">
                  <Crown className="w-2 h-2 lg:w-2.5 lg:h-2.5 text-amber-300 shrink-0" />
                  <span
                    className="font-heading font-extrabold text-[8px] sm:text-[9.5px] lg:text-[11px] text-white truncate leading-none"
                    style={{ textShadow: '0 1px 2px #000, 0 0 4px rgba(0,0,0,0.98)' }}
                  >
                    {playerName}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="flex-1 min-w-[24px] h-1 bg-[#0b0d14] overflow-hidden border border-amber-400/60">
                    <div
                      className="h-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-300"
                      style={{ width: `${xpPct}%` }}
                    />
                  </div>
                  <span className="text-[6px] lg:text-[7.5px] font-pixel text-amber-200 tabular-nums shrink-0 leading-none">
                    {playerLevel}
                  </span>
                </div>
              </div>
            </div>
          </button>
        ) : (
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
                    backgroundColor: '#0c0814',
                  }
                : undefined
            }
          >
            {/* Equipped VIP Card Artwork & Readability Scrim */}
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
                  {hasBannerCard && (
                    <Crown className="w-3.5 h-3.5 shrink-0 text-amber-300 drop-shadow-[0_0_6px_#f59e0b]" />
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
                      style={{ width: `${xpPct}%` }}
                    />
                  </div>
                  <span className="text-[8px] lg:text-[9px] font-pixel text-amber-200 tabular-nums">
                    Ур.{playerLevel}
                  </span>
                </div>
              </div>
            </div>
          </button>
        )}
      </div>

      {/* Right: Currencies, Sound, Settings — royal jewel pill styling */}
      <div className="mobile-dock-zoom flex items-center gap-1 lg:gap-2 shrink-0">
        <div className="frost-panel bg-gradient-to-r from-[#141d38] via-[#1c284b] to-[#141d38] border-[#6082c4] h-[32px] lg:h-[38px] px-2.5 lg:px-3.5 flex items-center gap-2 lg:gap-3 tabular-nums">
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
            <span className="font-pixel text-[9px] lg:text-[10px] text-sky-200">{formatCompactNumber(ice)}</span>
          </button>
          <div className="w-[1px] h-3.5 bg-[#475569]" />
          <div className="flex items-center gap-1" title="Рубины">
            <PixelRuby size={13} />
            <span className="font-pixel text-[9px] lg:text-[10px] text-rose-100">{formatCompactNumber(rubies)}</span>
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
              {formatCompactNumber(diamonds)}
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
              {formatCompactNumber(gold)}
            </span>
          </button>
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            onToggleSound();
          }}
          className="frost-btn bg-[#1c2747] hover:bg-[#25345e] h-[32px] w-[32px] lg:h-[38px] lg:w-[38px] flex items-center justify-center cursor-pointer"
          aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
          title={soundEnabled ? 'Выключить звук' : 'Включить звук'}
        >
          {soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-emerald-300" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-rose-300" />
          )}
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onOpenSettings();
            }}
            className="frost-btn bg-gradient-to-r from-red-700 to-amber-600 border-amber-300 h-[32px] lg:h-[38px] px-2.5 lg:px-3 flex items-center gap-1 text-white text-[10px] lg:text-xs font-extrabold cursor-pointer shadow-[0_0_10px_rgba(245,158,11,0.45)]"
            title="Админ-панель владельца"
            aria-label="Открыть админ-панель"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-200 shrink-0" />
            <span className="hidden md:inline">АДМИН</span>
          </button>
        )}

        <button
          onClick={() => {
            soundManager.playClick();
            onOpenSettings();
          }}
          className="frost-panel frost-btn bg-[#1c2747] hover:bg-[#25345e] h-[32px] lg:h-[38px] px-2 lg:px-3.5 flex items-center justify-center gap-1.5 text-white text-xs font-bold cursor-pointer"
          aria-label="Настройки"
        >
          <PixelGear size={15} />
          <span className="hidden lg:inline">Настройки</span>
        </button>
      </div>
    </header>
  );
};
