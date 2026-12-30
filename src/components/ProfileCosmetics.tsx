import React from 'react';
import {
  AvatarType,
  FrameId,
  HeroSpriteKey,
  ProfileCardId,
} from '../types';
import {
  CARD_ART_MAP,
  FRAME_ART_MAP,
} from '../assets/sprites';
import { HeroSprite } from './PixelArt';
import { Crown } from 'lucide-react';

interface AvatarWithFrameProps {
  avatarType: AvatarType;
  avatarHeroKey: HeroSpriteKey;
  avatarCustomDataUrl?: string;
  frameId: FrameId;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: { outer: 42, hero: 20, text: 'text-xs' },
  sm: { outer: 54, hero: 26, text: 'text-base' },
  md: { outer: 78, hero: 38, text: 'text-2xl' },
  lg: { outer: 118, hero: 58, text: 'text-4xl' },
} as const;

export const AvatarWithFrame: React.FC<AvatarWithFrameProps> = ({
  avatarType,
  avatarHeroKey,
  avatarCustomDataUrl,
  frameId,
  name,
  size = 'md',
  className = '',
}) => {
  const cfg = SIZE_MAP[size];
  const isVipFrame = frameId === 'frame_user_vip';

  if (!isVipFrame) {
    return (
      <div
        className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
        style={{ width: cfg.outer, height: cfg.outer }}
      >
        <div className="w-[84%] h-[84%] rounded-sm border-2 border-slate-600/90 bg-[#0f121a] flex items-center justify-center overflow-hidden shadow-inner">
          {avatarType === 'blocked' ? (
            <div
              className="w-full h-full bg-white flex items-center justify-center"
              aria-label={name}
            >
              <span className={`font-heading font-black text-slate-950 leading-none ${cfg.text}`}>
                !
              </span>
            </div>
          ) : avatarType === 'custom' && avatarCustomDataUrl ? (
            <img
              src={avatarCustomDataUrl}
              alt={name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <HeroSprite
              spriteKey={avatarHeroKey}
              name={name}
              size={cfg.hero + 6}
            />
          )}
        </div>
      </div>
    );
  }

  const frameArt = FRAME_ART_MAP.frame_user_vip;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none overflow-visible ${className}`}
      style={{ width: cfg.outer, height: cfg.outer }}
    >
      {/* Inner Avatar Aperture Aligned Precisely to frame_user_vip.png Window (clean, zero fire/wings/glow overlays) */}
      <div
        className="absolute z-1 bg-[#10131c] flex items-center justify-center overflow-hidden"
        style={{
          left: '23%',
          top: '22%',
          width: '54%',
          height: '52%',
        }}
      >
        {avatarType === 'blocked' ? (
          <div
            className="w-full h-full bg-white flex items-center justify-center"
            aria-label={name}
          >
            <span className={`font-heading font-black text-slate-950 leading-none ${cfg.text}`}>
              !
            </span>
          </div>
        ) : avatarType === 'custom' && avatarCustomDataUrl ? (
          <img
            src={avatarCustomDataUrl}
            alt={name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <HeroSprite
            spriteKey={avatarHeroKey}
            name={name}
            size={cfg.hero}
          />
        )}
      </div>

      {/* Pure Crisp Ornate VIP Frame PNG (zero glow, zero fire, zero extra wings) */}
      <img
        src={frameArt}
        alt=""
        referrerPolicy="no-referrer"
        aria-hidden="true"
        className="relative z-10 w-full h-full object-contain pointer-events-none select-none"
      />
    </div>
  );
};

interface ProfileCardBannerProps {
  cardId: ProfileCardId;
  frameId: FrameId;
  avatarType: AvatarType;
  avatarHeroKey: HeroSpriteKey;
  avatarCustomDataUrl?: string;
  displayName: string;
  bio: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  onClick?: () => void;
  compact?: boolean;
  className?: string;
}

export const ProfileCardBanner: React.FC<ProfileCardBannerProps> = ({
  cardId,
  frameId,
  avatarType,
  avatarHeroKey,
  avatarCustomDataUrl,
  displayName,
  bio,
  subtitle,
  rightSlot,
  onClick,
  compact = false,
  className = '',
}) => {
  const isVipCard = cardId === 'card_vip_emperor';
  const isCelestialCard = cardId === 'card_celestial_monarch';
  const isSpecial = isVipCard || isCelestialCard;
  const ContainerTag = onClick ? 'button' : 'div';

  if (!isSpecial) {
    return (
      <ContainerTag
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        className={`relative w-full text-left overflow-hidden ${
          compact ? 'px-2.5 py-1.5' : 'px-3 py-2 lg:px-5 lg:py-4'
        } bg-[#111420] border-2 border-slate-700/80 shadow-md ${
          onClick ? 'cursor-pointer hover:border-slate-500' : ''
        } ${className}`}
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 lg:gap-3">
          <div className="flex items-center min-w-0 flex-1 gap-2 lg:gap-3">
            <AvatarWithFrame
              avatarType={avatarType}
              avatarHeroKey={avatarHeroKey}
              avatarCustomDataUrl={avatarCustomDataUrl}
              frameId={frameId}
              name={displayName}
              size={compact ? 'sm' : 'md'}
            />
            <div className="min-w-0 flex-1">
              <span className="font-heading font-bold text-sm lg:text-lg text-white truncate block">
                {displayName}
              </span>
              {subtitle && (
                <div className="text-[9px] lg:text-xs text-slate-300 font-medium tabular-nums mt-0.5">
                  {subtitle}
                </div>
              )}
              {bio && (
                <p className="text-[9px] lg:text-xs text-slate-400 italic truncate mt-0.5">
                  «{bio}»
                </p>
              )}
            </div>
          </div>
          {rightSlot && <div className="relative z-10 shrink-0">{rightSlot}</div>}
        </div>
      </ContainerTag>
    );
  }

  // Frameless 128x128 Dragon Chamber Card + Equipped Avatar Frame fused cleanly on the left (zero double frame!)
  if (isCelestialCard) {
    const avatarSize: 'xs' | 'sm' | 'md' | 'lg' = compact ? 'sm' : 'md';
    return (
      <ContainerTag
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        className={`relative w-full text-left overflow-visible flex items-center justify-center transition-transform ${
          onClick ? 'cursor-pointer hover:brightness-110' : ''
        } ${className}`}
      >
        <div
          className={`relative flex items-center justify-center w-full mx-auto overflow-visible ${
            compact ? 'max-w-[430px]' : 'max-w-[680px]'
          }`}
        >
          {/* Outer Pulsing Crimson-Violet-Gold Eclipse Aura extending freely outside */}
          <div
            className="pointer-events-none absolute -inset-x-[4%] -inset-y-[18%] rounded-full animate-dragon-eclipse-aura z-0"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(217, 70, 239, 0.56) 0%, rgba(220, 38, 38, 0.36) 46%, rgba(245, 158, 11, 0.16) 72%, transparent 88%)',
              filter: 'blur(16px)',
            }}
            aria-hidden="true"
          />

          {/* Player's REAL Equipped Frame (VIP or none) overlapping the left edge seamlessly */}
          <div
            className={`relative z-30 shrink-0 overflow-visible ${
              compact ? '-mr-3 sm:-mr-4' : '-mr-4 sm:-mr-6 lg:-mr-7'
            }`}
          >
            <AvatarWithFrame
              avatarType={avatarType}
              avatarHeroKey={avatarHeroKey}
              avatarCustomDataUrl={avatarCustomDataUrl}
              frameId={frameId}
              name={displayName}
              size={avatarSize}
            />
          </div>

          {/* Frameless Dragon Chamber Banner (true alpha PNG, dragon + flames + shimmer sweep + sparks) */}
          <div
            className={`relative flex-1 min-w-0 overflow-visible animate-dragon-eclipse-glow ${
              compact ? 'h-[62px] sm:h-[78px]' : 'h-[82px] sm:h-[112px] lg:h-[138px]'
            }`}
          >
            {/* Obsidian-Violet Chamber Backing + Shimmer Sweep */}
            <div
              className="absolute z-[2] overflow-hidden pointer-events-none dragon-eclipse-sweep"
              style={{
                left: '1%',
                right: '9%',
                top: '34%',
                bottom: '28%',
                background:
                  'linear-gradient(135deg, rgba(22,7,32,0.95) 0%, rgba(40,10,36,0.9) 50%, rgba(20,5,24,0.95) 100%)',
              }}
              aria-hidden="true"
            />

            {/* Frameless Dragon Banner Artwork */}
            <img
              src={CARD_ART_MAP.card_celestial_monarch}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-fill pixelated pointer-events-none select-none z-10"
            />

            {/* Floating Embers extending freely outside the card edges */}
            <div className="absolute -inset-x-[4%] -inset-y-[18%] z-[18] pointer-events-none overflow-visible" aria-hidden="true">
              <span
                className="dragon-spark absolute bottom-[22%] left-[12%] w-1.5 h-1.5 rounded-full bg-fuchsia-300 shadow-[0_0_8px_#e879f9]"
                style={{ ['--ember-x' as string]: '-10px', animationDelay: '0s' }}
              />
              <span
                className="dragon-spark absolute bottom-[24%] left-[42%] w-1 h-1 rounded-full bg-amber-200 shadow-[0_0_7px_#fbbf24]"
                style={{ ['--ember-x' as string]: '10px', animationDelay: '0.55s' }}
              />
              <span
                className="dragon-spark absolute bottom-[26%] left-[64%] w-1.5 h-1.5 rounded-full bg-rose-400 shadow-[0_0_8px_#ef4444]"
                style={{ ['--ember-x' as string]: '-8px', animationDelay: '1.1s' }}
              />
              <span
                className="dragon-spark absolute bottom-[20%] right-[16%] w-1.5 h-1.5 rounded-full bg-yellow-200 shadow-[0_0_9px_#f59e0b]"
                style={{ ['--ember-x' as string]: '12px', animationDelay: '1.55s' }}
              />
              <span
                className="dragon-spark absolute top-[24%] left-[26%] w-1 h-1 rounded-full bg-purple-300 shadow-[0_0_7px_#c084fc]"
                style={{ ['--ember-x' as string]: '6px', animationDelay: '0.85s' }}
              />
            </div>

            {/* Player Name, Level/Stats & Bio centered strictly inside the obsidian-violet chamber */}
            <div
              className={`absolute z-20 flex items-center justify-between gap-2 min-w-0 ${
                compact ? 'pl-5 sm:pl-6 pr-2' : 'pl-6 sm:pl-8 lg:pl-10 pr-3'
              }`}
              style={{
                left: '2%',
                right: '13%',
                top: '36%',
                bottom: '29%',
              }}
            >
              <div className="min-w-0 flex-1 flex flex-col justify-center leading-tight">
                <div className="flex items-center gap-1 lg:gap-1.5 min-w-0">
                  <Crown className="w-3 h-3 lg:w-4 lg:h-4 text-amber-300 drop-shadow-[0_0_6px_#f59e0b] shrink-0" />
                  <span
                    className={`font-heading font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-white to-fuchsia-200 truncate ${
                      compact ? 'text-[10px] sm:text-xs' : 'text-sm sm:text-lg lg:text-2xl'
                    }`}
                    style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.95))' }}
                  >
                    {displayName}
                  </span>
                </div>
                {subtitle && (
                  <div
                    className={`text-amber-100/95 font-bold tabular-nums truncate pixel-text-shadow mt-0.5 ${
                      compact ? 'text-[7px] sm:text-[8.5px]' : 'text-[9px] sm:text-[11px] lg:text-xs'
                    }`}
                  >
                    {subtitle}
                  </div>
                )}
                {bio && !compact && (
                  <p className="hidden sm:block text-[9px] lg:text-xs text-fuchsia-200/95 italic truncate pixel-text-shadow mt-0.5">
                    «{bio}»
                  </p>
                )}
              </div>
              {rightSlot && <div className="shrink-0 relative z-30">{rightSlot}</div>}
            </div>
          </div>
        </div>
      </ContainerTag>
    );
  }

  return (
    <ContainerTag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`relative w-full text-left overflow-hidden vip-card-ornate ${
        compact ? 'px-2.5 py-2' : 'px-3 py-2.5 lg:px-6 lg:py-5'
      } transition-transform iridescent-sweep ${
        onClick ? 'cursor-pointer hover:brightness-110' : ''
      } ${className}`}
      style={{
        backgroundColor: '#0d0f17',
      }}
    >
      {/* Full-Bleed 128x128 Pixel-Art Profile Card Artwork */}
      <img
        src={CARD_ART_MAP.card_vip_emperor}
        alt=""
        referrerPolicy="no-referrer"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover pixelated pointer-events-none select-none"
      />

      {/* Directional Readability Scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(6, 7, 12, 0.84) 0%, rgba(10, 12, 20, 0.56) 56%, rgba(6, 7, 12, 0.36) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Full-Wrap Ornate Corner Filigree Brackets */}
      <div className="absolute inset-0 pointer-events-none z-15" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-amber-300 via-yellow-100 to-amber-400 opacity-95" />
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-amber-400 via-rose-400 to-amber-300 opacity-95" />
        <svg viewBox="0 0 24 24" className="absolute top-0 left-0 w-5 h-5 lg:w-7 lg:h-7 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]">
          <path d="M0 0 H22 L16 5 H5 V16 L0 22 Z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 24 24" className="absolute top-0 right-0 w-5 h-5 lg:w-7 lg:h-7 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]">
          <path d="M24 0 H2 L8 5 H19 V16 L24 22 Z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 24 24" className="absolute bottom-0 left-0 w-5 h-5 lg:w-7 lg:h-7 text-amber-300 drop-shadow-[0_0_6px_rgba(56,189,248,0.8)]">
          <path d="M0 24 H22 L16 19 H5 V8 L0 2 Z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 24 24" className="absolute bottom-0 right-0 w-5 h-5 lg:w-7 lg:h-7 text-amber-300 drop-shadow-[0_0_6px_rgba(239,68,68,0.9)]">
          <path d="M24 24 H2 L8 19 H19 V8 L24 2 Z" fill="currentColor" />
        </svg>
      </div>

      {/* Main Content (clean — zero extra accessory icons on card!) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 lg:gap-3">
        <div className="flex items-center min-w-0 flex-1 gap-2.5 lg:gap-4">
          <AvatarWithFrame
            avatarType={avatarType}
            avatarHeroKey={avatarHeroKey}
            avatarCustomDataUrl={avatarCustomDataUrl}
            frameId={frameId}
            name={displayName}
            size={compact ? 'sm' : 'md'}
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-amber-300 drop-shadow-[0_0_6px_#f59e0b] shrink-0" />
              <span className="font-heading font-extrabold text-sm lg:text-xl text-white pixel-text-shadow truncate">
                {displayName}
              </span>
              <span className="text-[7px] lg:text-[8px] font-pixel px-1.5 py-0.5 text-white font-bold rounded-xs bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 shadow-[0_0_10px_rgba(239,68,68,0.85)]">
                VIP ИМПЕРАТОР
              </span>
            </div>
            {subtitle && (
              <div className="text-[9px] lg:text-xs text-amber-100 font-semibold tabular-nums mt-0.5 pixel-text-shadow">
                {subtitle}
              </div>
            )}
            {bio && (
              <p className="text-[9px] lg:text-xs text-amber-200/95 italic truncate mt-0.5 pixel-text-shadow">
                «{bio}»
              </p>
            )}
          </div>
        </div>

        {rightSlot && <div className="relative z-10 flex items-center gap-1.5 lg:gap-2 shrink-0">{rightSlot}</div>}
      </div>
    </ContainerTag>
  );
};

