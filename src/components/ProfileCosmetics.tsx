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

/**
 * Realistic multi-layered animated fire inside the Dragon Eclipse avatar window.
 * Runs a crisp 6-second cycle: hidden for 4 seconds so the avatar stays spotless,
 * then erupts into roaring crimson/amber/white flames + rising embers for 2 seconds.
 */
export const DragonAvatarFire: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div
    className="absolute inset-0 pointer-events-none overflow-hidden z-20 dragon-avatar-fire-shell"
    aria-hidden="true"
  >
    {/* Deep crimson/orange base heat bed */}
    <div
      className="absolute inset-x-0 bottom-0 h-[78%]"
      style={{
        background:
          'linear-gradient(0deg, rgba(254,240,138,0.92) 0%, rgba(251,146,60,0.88) 28%, rgba(220,38,38,0.62) 64%, transparent 100%)',
      }}
    />

    {/* Multi-layered licking flame tongues */}
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-x-[-6%] bottom-[-2%] w-[112%] h-[96%]"
    >
      {/* Outer crimson flame body */}
      <g className="dragon-flame-tongue-a">
        <path
          d="M0 100 L0 70 Q12 48 16 28 Q26 48 34 38 Q42 14 50 4 Q58 22 66 36 Q78 20 84 44 Q94 34 100 66 L100 100 Z"
          fill="#dc2626"
          opacity="0.92"
        />
      </g>
      {/* Mid blazing orange-amber tongues */}
      <g className="dragon-flame-tongue-b">
        <path
          d="M4 100 Q10 68 20 42 Q28 60 36 46 Q46 18 52 10 Q60 30 68 48 Q78 32 86 58 Q94 68 96 100 Z"
          fill="#f97316"
          opacity="0.95"
        />
      </g>
      {/* Hot yellow-white core */}
      <g className="dragon-flame-tongue-a">
        <path
          d="M16 100 Q24 72 34 54 Q42 66 50 32 Q58 58 66 48 Q76 68 84 100 Z"
          fill="#fde047"
          opacity="0.92"
        />
        <path
          d="M32 100 Q40 76 50 56 Q60 76 68 100 Z"
          fill="#fef9c3"
          opacity="0.96"
        />
      </g>
    </svg>

    {/* Crisp rising embers inside the aperture */}
    <span
      className={`dragon-fire-ember absolute bottom-[12%] left-[22%] rounded-full bg-yellow-100 ${
        compact ? 'w-[2px] h-[2px]' : 'w-1 h-1'
      }`}
      style={{ ['--df-x' as string]: '-5px', animationDelay: '0s' }}
    />
    <span
      className={`dragon-fire-ember absolute bottom-[18%] left-[52%] rounded-full bg-amber-200 ${
        compact ? 'w-[2px] h-[2px]' : 'w-1 h-1'
      }`}
      style={{ ['--df-x' as string]: '6px', animationDelay: '0.18s' }}
    />
    <span
      className={`dragon-fire-ember absolute bottom-[14%] right-[20%] rounded-full bg-orange-200 ${
        compact ? 'w-[2px] h-[2px]' : 'w-1 h-1'
      }`}
      style={{ ['--df-x' as string]: '-4px', animationDelay: '0.36s' }}
    />
  </div>
);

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

  // Original Dragon Eclipse Banner Card (exact unstretched 760:255 proportions) with animated aurora backdrop
  if (isCelestialCard) {
    return (
      <ContainerTag
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        className={`relative w-full text-left overflow-visible flex items-center justify-center transition-transform ${
          onClick ? 'cursor-pointer hover:brightness-110' : ''
        } ${className}`}
      >
        <div
          className={`relative w-full mx-auto overflow-visible ${
            compact ? 'max-w-[440px]' : 'max-w-[660px]'
          }`}
          style={{ aspectRatio: '760 / 255' }}
        >
          {/* Animated Cosmic Eclipse Aurora Halo strictly behind the text channel (NOT behind the avatar aperture) */}
          <div
            className="absolute left-[29%] right-[2%] inset-y-[18%] -z-0 dragon-aurora-backdrop rounded-sm opacity-90 blur-[8px] pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute left-[30%] right-[12%] inset-y-[26%] -z-0 dragon-aurora-backdrop dragon-eclipse-sweep overflow-hidden pointer-events-none"
            aria-hidden="true"
          />

          {/* Floating Embers extending freely outside the Dragon card */}
          <div className="absolute -inset-x-[2%] -inset-y-[12%] z-[25] pointer-events-none overflow-visible" aria-hidden="true">
            <span
              className="dragon-spark absolute bottom-[24%] left-[42%] w-1 h-1 rounded-full bg-amber-200 shadow-[0_0_7px_#fbbf24]"
              style={{ ['--ember-x' as string]: '10px', animationDelay: '0.55s' }}
            />
            <span
              className="dragon-spark absolute bottom-[22%] left-[68%] w-1.5 h-1.5 rounded-full bg-rose-400 shadow-[0_0_8px_#ef4444]"
              style={{ ['--ember-x' as string]: '-8px', animationDelay: '1.1s' }}
            />
            <span
              className="dragon-spark absolute bottom-[18%] right-[12%] w-1.5 h-1.5 rounded-full bg-yellow-200 shadow-[0_0_9px_#f59e0b]"
              style={{ ['--ember-x' as string]: '12px', animationDelay: '1.55s' }}
            />
          </div>

          {/* Player Avatar fitted precisely behind the original winged gold aperture — ZERO inner glow, 4s-off / 2s-roar fire */}
          <div
            className="absolute z-[5] bg-[#0b0712] overflow-hidden flex items-center justify-center"
            style={{
              left: '11.6%',
              top: '29.2%',
              width: '15.6%',
              height: '45.2%',
            }}
          >
            {avatarType === 'blocked' ? (
              <div className="w-full h-full bg-white flex items-center justify-center" aria-label={displayName}>
                <span className="font-heading font-black text-slate-950 text-lg leading-none">!</span>
              </div>
            ) : avatarType === 'custom' && avatarCustomDataUrl ? (
              <img
                src={avatarCustomDataUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="relative z-10 w-full h-full object-cover"
              />
            ) : (
              <HeroSprite
                spriteKey={avatarHeroKey}
                name={displayName}
                size={compact ? 56 : 86}
                className="relative z-10 w-[90%] h-[90%] object-contain"
              />
            )}
            <DragonAvatarFire compact={compact} />
          </div>

          {/* Original Spotless Dragon Eclipse Banner Art (no brightness/glow filter washing over avatar) */}
          <img
            src={CARD_ART_MAP.card_celestial_monarch}
            alt="Дракон Затмения"
            decoding="async"
            referrerPolicy="no-referrer"
            className="relative z-10 w-full h-full object-contain pointer-events-none select-none"
          />

          {/* Crisp Player Name, Subtitle & Bio inside the gilded central channel */}
          <div
            className="absolute z-20 flex flex-col justify-center leading-tight min-w-0 pointer-events-none"
            style={{
              left: '31%',
              right: '24%',
              top: '35%',
              bottom: '24%',
            }}
          >
            <div className="flex items-center gap-1 min-w-0">
              <Crown
                className={`text-amber-300 drop-shadow-[0_0_6px_#f59e0b] shrink-0 ${
                  compact ? 'w-3 h-3' : 'w-3.5 h-3.5 sm:w-4 sm:h-4'
                }`}
              />
              <span
                className={`font-heading font-extrabold text-white truncate leading-none ${
                  compact ? 'text-[11px] sm:text-sm' : 'text-xs sm:text-lg lg:text-2xl'
                }`}
                style={{ textShadow: '0 2px 3px #000, 0 0 8px rgba(0,0,0,0.98)' }}
              >
                {displayName}
              </span>
            </div>
            {subtitle && (
              <div
                className={`text-amber-100/95 font-bold tabular-nums truncate mt-0.5 ${
                  compact ? 'text-[8px] sm:text-[10px]' : 'text-[8.5px] sm:text-xs'
                }`}
                style={{ textShadow: '0 1px 3px #000, 0 0 6px rgba(0,0,0,0.95)' }}
              >
                {subtitle}
              </div>
            )}
            {bio && !compact && (
              <p
                className="hidden sm:block text-[10px] lg:text-xs text-fuchsia-200/95 italic truncate mt-0.5"
                style={{ textShadow: '0 1px 3px #000' }}
              >
                «{bio}»
              </p>
            )}
          </div>

          {rightSlot && (
            <div className="absolute right-[2%] bottom-[6%] z-30">
              {rightSlot}
            </div>
          )}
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

