import React from 'react';
import {
  AvatarType,
  FrameId,
  HeroSpriteKey,
  ProfileCardId,
  TitleId,
} from '../types';
import { CARD_ART_MAP, FRAME_ART_MAP, TITLE_ART_MAP } from '../assets/sprites';
import { getCardMeta, getFrameMeta, getTitleMeta } from '../data/cosmeticsData';
import { HeroSprite } from './PixelArt';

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
  lg: { outer: 124, hero: 62, text: 'text-4xl' },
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
  const meta = getFrameMeta(frameId);
  const frameArt = FRAME_ART_MAP[frameId] ?? FRAME_ART_MAP.frame_iron;
  const showDrips = Boolean(meta.hasGoldDrip);

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: cfg.outer, height: cfg.outer }}
    >
      {/* Subtle Ambient Aura Behind Frame */}
      {frameId !== 'frame_iron' && (
        <div
          className="absolute inset-[14%] pointer-events-none opacity-60 blur-[6px] rounded-md"
          style={{ backgroundColor: meta.accentColor }}
          aria-hidden="true"
        />
      )}

      {/* Inner Avatar Aperture Aligned Precisely to Sculpted Frame Window */}
      <div
        className="absolute z-0 bg-[#10131c] flex items-center justify-center overflow-hidden shadow-inner"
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
      </div>

      {/* Ornate Winged Crystal Frame PNG Overlay */}
      <img
        src={frameArt}
        alt=""
        referrerPolicy="no-referrer"
        aria-hidden="true"
        className={`relative z-10 w-full h-full object-contain pointer-events-none select-none ${
          meta.hasIridescent ? 'frame-prism-pulse' : ''
        }`}
        style={{
          filter:
            frameId !== 'frame_iron'
              ? `drop-shadow(0 2px 6px rgba(0,0,0,0.8)) drop-shadow(0 0 8px ${meta.accentColor}55)`
              : 'drop-shadow(0 2px 4px rgba(0,0,0,0.75))',
        }}
      />

      {/* Animated Molten Golden Droplets Dripping from Elite Winged Frames */}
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

interface TitleBadgeProps {
  titleId: TitleId;
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const TitleBadge: React.FC<TitleBadgeProps> = ({
  titleId,
  compact = false,
  size = 'md',
  className = '',
}) => {
  const meta = getTitleMeta(titleId);
  const titleArt = TITLE_ART_MAP[titleId] ?? TITLE_ART_MAP.title_wanderer;

  if (compact) {
    const compactStyle =
      meta.theme === 'lion'
        ? 'from-[#5a0b0e] via-[#88131d] to-[#3f0709] border-amber-400 text-amber-100'
        : meta.theme === 'monarch'
        ? 'from-[#083847] via-[#0e6b78] to-[#052936] border-cyan-300 text-cyan-50'
        : meta.theme === 'eclipse'
        ? 'from-[#310a5e] via-[#6b1599] to-[#200642] border-fuchsia-300 text-amber-100'
        : meta.theme === 'storm'
        ? 'from-[#171d54] via-[#2b308c] to-[#11153f] border-indigo-300 text-indigo-100'
        : 'from-[#222733] via-[#343b4a] to-[#181c26] border-slate-400 text-slate-100';

    return (
      <span
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 border bg-gradient-to-r ${compactStyle} ${
          meta.theme !== 'iron' ? 'iridescent-sweep' : ''
        } font-heading font-bold text-[9px] lg:text-[10px] leading-none tracking-wide shadow-sm ${className}`}
      >
        <img
          src={titleArt}
          alt=""
          referrerPolicy="no-referrer"
          aria-hidden="true"
          className="w-5 h-3 object-contain shrink-0 pointer-events-none"
        />
        <span className="truncate">{meta.name}</span>
      </span>
    );
  }

  const widthClass =
    size === 'sm'
      ? 'w-[180px] lg:w-[210px]'
      : size === 'lg'
      ? 'w-[250px] sm:w-[300px]'
      : 'w-[220px] sm:w-[255px]';

  const textSizeClass =
    size === 'sm'
      ? 'text-[9px] lg:text-[11px]'
      : size === 'lg'
      ? 'text-xs sm:text-sm'
      : 'text-[10px] sm:text-xs';

  const labelTone =
    meta.theme === 'lion'
      ? 'text-amber-100'
      : meta.theme === 'monarch'
      ? 'text-cyan-50'
      : meta.theme === 'eclipse'
      ? 'text-fuchsia-100'
      : meta.theme === 'storm'
      ? 'text-indigo-100'
      : 'text-slate-100';

  return (
    <div
      className={`relative inline-flex items-center justify-center aspect-[640/346] shrink-0 select-none ${widthClass} ${className}`}
    >
      <img
        src={titleArt}
        alt={meta.name}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-contain pointer-events-none select-none ${
          meta.theme !== 'iron' ? 'title-plaque-glow' : ''
        }`}
        style={{
          filter: 'drop-shadow(0 5px 12px rgba(0, 0, 0, 0.72))',
        }}
      />

      {/* Sculpted Nameplate Ribbon Text Area Centered Inside Plaque */}
      <div
        className="absolute flex items-center justify-center px-2 pointer-events-none"
        style={{
          left: '26%',
          right: '26%',
          top: '62%',
          bottom: '16%',
        }}
      >
        <span
          className={`font-heading font-extrabold uppercase tracking-wider leading-none text-center truncate w-full pixel-text-shadow ${textSizeClass} ${labelTone}`}
        >
          {meta.name}
        </span>
      </div>
    </div>
  );
};

interface ProfileCardBannerProps {
  cardId: ProfileCardId;
  frameId: FrameId;
  titleId: TitleId;
  avatarType: AvatarType;
  avatarHeroKey: HeroSpriteKey;
  avatarCustomDataUrl?: string;
  displayName: string;
  bio: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export const ProfileCardBanner: React.FC<ProfileCardBannerProps> = ({
  cardId,
  frameId,
  titleId,
  avatarType,
  avatarHeroKey,
  avatarCustomDataUrl,
  displayName,
  bio,
  subtitle,
  rightSlot,
  onClick,
  className = '',
}) => {
  const card = getCardMeta(cardId);
  const cardArt = CARD_ART_MAP[cardId] ?? CARD_ART_MAP.card_default;
  const ContainerTag = onClick ? 'button' : 'div';

  const glowColor =
    card.theme === 'glacial'
      ? 'rgba(56, 189, 248, 0.35)'
      : card.theme === 'infernal'
      ? 'rgba(249, 115, 22, 0.38)'
      : card.theme === 'obsidian'
      ? 'rgba(245, 158, 11, 0.35)'
      : card.theme === 'royal'
      ? 'rgba(225, 29, 72, 0.38)'
      : 'rgba(15, 23, 42, 0.5)';

  return (
    <ContainerTag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`relative w-full text-left overflow-hidden px-4 py-3 lg:px-6 lg:py-4 transition-transform ${
        card.theme !== 'default' ? 'iridescent-sweep' : ''
      } ${onClick ? 'cursor-pointer hover:brightness-110' : ''} ${className}`}
      style={{
        backgroundColor: '#101218',
        boxShadow: `0 8px 24px rgba(0, 0, 0, 0.65), 0 0 18px ${glowColor}`,
      }}
    >
      {/* Full-Bleed Ornate MMO Profile Card Artwork */}
      <img
        src={cardArt}
        alt=""
        referrerPolicy="no-referrer"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
      />

      {/* Directional Readability Scrim (keeps glowing right-side star/flames/eclipse vivid) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(6, 7, 12, 0.78) 0%, rgba(8, 10, 16, 0.48) 54%, rgba(6, 7, 12, 0.22) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <AvatarWithFrame
            avatarType={avatarType}
            avatarHeroKey={avatarHeroKey}
            avatarCustomDataUrl={avatarCustomDataUrl}
            frameId={frameId}
            name={displayName}
            size="md"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-heading font-extrabold text-base lg:text-xl text-white pixel-text-shadow truncate">
                {displayName}
              </span>
              <TitleBadge titleId={titleId} compact />
            </div>
            {subtitle && (
              <div className="text-[10px] lg:text-xs text-slate-100/95 font-semibold tabular-nums mt-0.5 pixel-text-shadow">
                {subtitle}
              </div>
            )}
            {bio && (
              <p className="text-[10px] lg:text-xs text-amber-100/95 italic truncate mt-0.5 pixel-text-shadow">
                «{bio}»
              </p>
            )}
          </div>
        </div>

        {rightSlot && <div className="relative z-10 shrink-0">{rightSlot}</div>}
      </div>
    </ContainerTag>
  );
};
