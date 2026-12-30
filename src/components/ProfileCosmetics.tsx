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
  VIP_FIRE_PIXEL,
  VIP_WINGS_PIXEL,
} from '../assets/sprites';
import { getFrameMeta } from '../data/cosmeticsData';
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
  const meta = getFrameMeta(frameId);
  const showDrips = Boolean(meta.hasGoldDrip);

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
      {/* Yellow Radiant Light Aura bursting behind when 128x128 golden wings appear (3s on / 2s off) */}
      <div
        className="absolute -inset-[36%] pointer-events-none rounded-full animate-vip-wing-yellow-light"
        style={{
          background:
            'radial-gradient(circle, rgba(254, 240, 138, 0.95) 0%, rgba(250, 204, 21, 0.68) 38%, rgba(234, 179, 8, 0.16) 65%, transparent 78%)',
          filter: 'blur(7px)',
        }}
        aria-hidden="true"
      />

      {/* Left & Right 128x128 Single Golden Seraph Wings (true alpha PNG, tightly fitted so text is never covered) */}
      {size !== 'xs' && (
        <>
          <img
            src={VIP_WINGS_PIXEL}
            alt=""
            aria-hidden="true"
            className="absolute -left-[44%] top-[12%] w-[58%] h-[76%] object-contain pixelated pointer-events-none select-none animate-vip-wing-left z-0"
            style={{
              transformOrigin: 'right center',
              filter:
                'drop-shadow(0 0 6px rgba(254, 240, 138, 0.92)) drop-shadow(0 0 12px rgba(250, 204, 21, 0.78)) brightness(1.08)',
            }}
          />
          <img
            src={VIP_WINGS_PIXEL}
            alt=""
            aria-hidden="true"
            className="absolute -right-[44%] top-[12%] w-[58%] h-[76%] object-contain pixelated pointer-events-none select-none animate-vip-wing-right-mirror z-0"
            style={{
              transformOrigin: 'left center',
              filter:
                'drop-shadow(0 0 6px rgba(254, 240, 138, 0.92)) drop-shadow(0 0 12px rgba(250, 204, 21, 0.78)) brightness(1.08)',
            }}
          />
        </>
      )}

      {/* Hollow Blazing Pixel-Art Fire Ring (true alpha PNG, hugs frame perimeter tightly) */}
      <div
        className="absolute -inset-[16%] z-[2] pointer-events-none animate-vip-flame-cycle flex items-center justify-center"
        aria-hidden="true"
      >
        <img
          src={VIP_FIRE_PIXEL}
          alt=""
          className="w-full h-full object-contain pixelated vip-flame-tongue opacity-95"
          style={{
            filter: 'drop-shadow(0 0 8px rgba(239, 68, 68, 0.88)) brightness(1.06)',
          }}
        />
      </div>

      {/* Crimson-Red RGB Backlight Halo behind frame */}
      <div
        className="absolute inset-[2%] pointer-events-none rounded-full animate-vip-red-backlight z-0"
        style={{
          background:
            'radial-gradient(circle, rgba(239, 68, 68, 0.92) 34%, rgba(185, 28, 28, 0.62) 66%, transparent 84%)',
        }}
        aria-hidden="true"
      />

      {/* Inner Avatar Aperture Aligned Precisely to Sculpted Frame Window */}
      <div
        className="absolute z-1 bg-[#10131c] flex items-center justify-center overflow-hidden shadow-inner"
        style={{
          left: '22.5%',
          top: '26%',
          width: '55%',
          height: '50.5%',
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

        {/* Rising Ember Sparks & Subtle Bottom Fire Glow inside avatar window */}
        <div
          className="absolute inset-0 z-10 pointer-events-none animate-vip-flame-cycle overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="absolute inset-x-0 bottom-0 h-[42%]"
            style={{
              background:
                'linear-gradient(to top, rgba(239, 68, 68, 0.55) 0%, rgba(251, 146, 60, 0.25) 55%, transparent 100%)',
            }}
          />
          {size !== 'xs' && (
            <>
              <span
                className="vip-ember-spark absolute bottom-1 left-[20%] w-1 h-1 rounded-full bg-amber-200 shadow-[0_0_5px_#f97316]"
                style={{ ['--ember-x' as string]: '-4px', animationDelay: '0s' }}
              />
              <span
                className="vip-ember-spark absolute bottom-1 left-[52%] w-1 h-1 rounded-full bg-yellow-100 shadow-[0_0_6px_#ef4444]"
                style={{ ['--ember-x' as string]: '4px', animationDelay: '0.45s' }}
              />
              <span
                className="vip-ember-spark absolute bottom-1 right-[20%] w-1 h-1 rounded-full bg-orange-300 shadow-[0_0_5px_#facc15]"
                style={{ ['--ember-x' as string]: '-3px', animationDelay: '0.85s' }}
              />
            </>
          )}
        </div>
      </div>

      {/* Ornate Winged Crystal Frame PNG Overlay with RGB Red Backlight */}
      <img
        src={frameArt}
        alt=""
        referrerPolicy="no-referrer"
        aria-hidden="true"
        className="relative z-10 w-full h-full object-contain pointer-events-none select-none frame-prism-pulse"
        style={{
          filter:
            'drop-shadow(0 0 10px rgba(239,68,68,0.92)) drop-shadow(0 0 16px rgba(250,204,21,0.72))',
        }}
      />

      {/* Animated Molten Golden Droplets */}
      {showDrips && size !== 'xs' && (
        <>
          <span
            className="gold-drip-drop z-20"
            style={{ left: '24%', bottom: '3px', animationDelay: '0s' }}
          />
          <span
            className="gold-drip-drop z-20"
            style={{ left: '50%', bottom: '-2px', animationDelay: '0.68s' }}
          />
          <span
            className="gold-drip-drop z-20"
            style={{ right: '24%', bottom: '3px', animationDelay: '1.32s' }}
          />
        </>
      )}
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
          <div
            className={`flex items-center min-w-0 flex-1 ${
              frameId === 'frame_user_vip'
                ? compact
                  ? 'pl-2 gap-4'
                  : 'pl-3 gap-5 lg:pl-4 lg:gap-6'
                : 'gap-2 lg:gap-3'
            }`}
          >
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

  // Exact 128x128 Winged Dragon Profile Card (true alpha PNG, animated eclipse aura, shimmer sweep & floating embers)
  if (isCelestialCard) {
    return (
      <ContainerTag
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        className={`relative w-full text-left overflow-hidden flex items-center justify-center transition-transform py-1 ${
          onClick ? 'cursor-pointer hover:brightness-110' : ''
        } ${className}`}
      >
        {/* Pulsing Crimson-Violet-Gold Eclipse Aura behind the entire banner */}
        <div
          className="pointer-events-none absolute inset-x-[8%] inset-y-[12%] rounded-full animate-dragon-eclipse-aura"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(217, 70, 239, 0.52) 0%, rgba(220, 38, 38, 0.36) 45%, rgba(245, 158, 11, 0.16) 72%, transparent 88%)',
            filter: 'blur(14px)',
          }}
          aria-hidden="true"
        />

        <div
          className={`relative w-full mx-auto animate-dragon-eclipse-glow ${compact ? 'max-w-[392px]' : 'max-w-[660px]'}`}
          style={{
            aspectRatio: '1357 / 459',
          }}
        >
          {/* Real Avatar neatly fitted inside the EXACT LEFT golden winged square aperture */}
          <div
            className="absolute z-[2] bg-[#0b0714] flex items-center justify-center overflow-hidden shadow-[inset_0_0_12px_rgba(192,38,211,0.5)]"
            style={{
              left: '12.6%',
              top: '34.5%',
              width: '14.8%',
              height: '39%',
            }}
          >
            {avatarType === 'blocked' ? (
              <div className="w-full h-full bg-white flex items-center justify-center">
                <span className="font-heading font-black text-slate-950 text-xl">!</span>
              </div>
            ) : avatarType === 'custom' && avatarCustomDataUrl ? (
              <img
                src={avatarCustomDataUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <HeroSprite
                spriteKey={avatarHeroKey}
                name={displayName}
                size={compact ? 56 : 112}
                className="w-full h-full object-contain pixelated"
              />
            )}
          </div>

          {/* Solid Obsidian-Violet Chamber Backing + Animated Shimmer Sweep clipped cleanly to chamber */}
          <div
            className="absolute z-[3] overflow-hidden pointer-events-none dragon-eclipse-sweep"
            style={{
              left: '30.5%',
              right: '9.5%',
              top: '36.5%',
              bottom: '26.5%',
              background:
                'linear-gradient(135deg, rgba(22,7,32,0.94) 0%, rgba(40,10,36,0.9) 50%, rgba(20,5,24,0.95) 100%)',
            }}
            aria-hidden="true"
          />

          {/* True Alpha Transparent Dragon Banner Artwork (zero black box!) */}
          <img
            src={CARD_ART_MAP.card_celestial_monarch}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-fill pixelated pointer-events-none select-none z-10"
          />

          {/* Animated Eclipse Sparks & Dragon Embers */}
          <div className="absolute inset-0 z-[18] pointer-events-none overflow-hidden" aria-hidden="true">
            <span
              className="dragon-spark absolute bottom-[22%] left-[18%] w-1.5 h-1.5 rounded-full bg-fuchsia-300 shadow-[0_0_8px_#e879f9]"
              style={{ ['--ember-x' as string]: '-10px', animationDelay: '0s' }}
            />
            <span
              className="dragon-spark absolute bottom-[24%] left-[44%] w-1 h-1 rounded-full bg-amber-200 shadow-[0_0_7px_#fbbf24]"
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
              className="dragon-spark absolute top-[24%] left-[28%] w-1 h-1 rounded-full bg-purple-300 shadow-[0_0_7px_#c084fc]"
              style={{ ['--ember-x' as string]: '6px', animationDelay: '0.85s' }}
            />
          </div>

          {/* Player Name, Level/Stats & Bio centered strictly inside the obsidian-violet center chamber */}
          <div
            className="absolute z-20 flex items-center justify-between gap-2 min-w-0 px-1.5 lg:px-3"
            style={{
              left: '32%',
              right: '13%',
              top: '39%',
              bottom: '28%',
            }}
          >
            <div className="min-w-0 flex-1 flex flex-col justify-center leading-tight">
              <div className="flex items-center gap-1 lg:gap-1.5 min-w-0">
                <Crown className="w-3 h-3 lg:w-4 lg:h-4 text-amber-300 drop-shadow-[0_0_6px_#f59e0b] shrink-0" />
                <span
                  className={`font-heading font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-white to-fuchsia-200 truncate ${
                    compact ? 'text-[11px] sm:text-sm' : 'text-sm sm:text-lg lg:text-2xl'
                  }`}
                  style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.95))' }}
                >
                  {displayName}
                </span>
              </div>
              {subtitle && (
                <div
                  className={`text-amber-100/95 font-bold tabular-nums truncate pixel-text-shadow mt-0.5 ${
                    compact ? 'text-[7.5px] sm:text-[9px]' : 'text-[9px] sm:text-[11px] lg:text-xs'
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
        <div
          className={`flex items-center min-w-0 flex-1 ${
            frameId === 'frame_user_vip'
              ? compact
                ? 'pl-3 gap-5 lg:gap-6'
                : 'pl-4 gap-6 lg:pl-6 lg:gap-8'
              : 'gap-2.5 lg:gap-4'
          }`}
        >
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

