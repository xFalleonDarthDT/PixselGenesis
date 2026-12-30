import React from 'react';
import {
  AvatarType,
  FrameId,
  HeroSpriteKey,
  ProfileCardId,
} from '../types';
import { CARD_ART_MAP, FRAME_ART_MAP } from '../assets/sprites';
import { getCardMeta, getFrameMeta } from '../data/cosmeticsData';
import { HeroSprite } from './PixelArt';

import { Crown, Sparkles, Shield } from 'lucide-react';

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
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: cfg.outer, height: cfg.outer }}
    >
      {/* RGB Red Backlight Pulse Aura */}
      <div
        className="absolute inset-[6%] pointer-events-none rounded-full animate-pulse blur-[8px]"
        style={{ backgroundColor: 'rgba(239, 68, 68, 0.75)' }}
        aria-hidden="true"
      />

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
        {/* Inner Avatar Flame Animation (Appears for 3s, disappears for 2s) */}
        <div
          className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center mix-blend-screen opacity-75 animate-inner-flame"
          aria-hidden="true"
          style={{
            background: 'radial-gradient(circle, rgba(251, 191, 36, 0.7) 0%, rgba(220, 38, 38, 0.5) 60%, transparent 85%)',
          }}
        />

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

      {/* Ornate Winged Crystal Frame PNG Overlay with Left/Right Wings, Fire, and RGB Red Backlight */}
      <img
        src={frameArt}
        alt=""
        referrerPolicy="no-referrer"
        aria-hidden="true"
        className="relative z-10 w-full h-full object-contain pointer-events-none select-none animate-vip-wings frame-prism-pulse"
        style={{
          filter: 'drop-shadow(0 2px 10px rgba(220,38,38,0.85)) drop-shadow(0 0 16px rgba(251,191,36,0.75))',
        }}
      />

      {/* Animated Molten Golden Droplets / Liquid Gold Drips */}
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
  className = '',
}) => {
  const isVipCard = cardId === 'card_vip_emperor';
  const cardArt = CARD_ART_MAP.card_vip_emperor;
  const ContainerTag = onClick ? 'button' : 'div';

  if (!isVipCard) {
    return (
      <ContainerTag
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        className={`relative w-full text-left overflow-hidden px-3.5 py-3 lg:px-5 lg:py-4 bg-[#111420] border-2 border-slate-700/80 shadow-md ${
          onClick ? 'cursor-pointer hover:border-slate-500' : ''
        } ${className}`}
      >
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
              <span className="font-heading font-bold text-base lg:text-lg text-white truncate block">
                {displayName}
              </span>
              {subtitle && (
                <div className="text-[10px] lg:text-xs text-slate-300 font-medium tabular-nums mt-0.5">
                  {subtitle}
                </div>
              )}
              {bio && (
                <p className="text-[10px] lg:text-xs text-slate-400 italic truncate mt-0.5">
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

  return (
    <ContainerTag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`relative w-full text-left overflow-hidden px-4 py-4 lg:px-6 lg:py-6 transition-transform iridescent-sweep ${
        onClick ? 'cursor-pointer hover:brightness-110' : ''
      } ${className}`}
      style={{
        backgroundColor: '#0d0f17',
        boxShadow: '0 12px 36px rgba(0, 0, 0, 0.85), 0 0 26px rgba(239, 68, 68, 0.52)',
        border: '2px solid rgba(251, 191, 36, 0.85)',
      }}
    >
      {/* Full-Bleed Ornate MMO Profile Card Artwork wrapping everything fully */}
      <img
        src={cardArt}
        alt=""
        referrerPolicy="no-referrer"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
      />

      {/* Directional Readability Scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(6, 7, 12, 0.86) 0%, rgba(10, 12, 20, 0.58) 58%, rgba(6, 7, 12, 0.32) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Card Accessories: Golden Imperial Crown Pin & Wings Crest */}
      <div className="absolute top-2 right-2 pointer-events-none flex items-center gap-1.5 opacity-90 z-20">
        <Crown className="w-5 h-5 text-amber-300 drop-shadow-[0_0_8px_#f59e0b]" />
        <span className="text-[8px] font-pixel px-1.5 py-0.5 bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 text-white font-bold rounded-xs shadow-[0_0_10px_rgba(239,68,68,0.9)]">
          VIP ЭМПЕРАТОР
        </span>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <AvatarWithFrame
            avatarType={avatarType}
            avatarHeroKey={avatarHeroKey}
            avatarCustomDataUrl={avatarCustomDataUrl}
            frameId={frameId}
            name={displayName}
            size="md"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Crown className="w-4 h-4 text-amber-300 drop-shadow-[0_0_6px_#f59e0b] shrink-0" />
              <span className="font-heading font-extrabold text-base lg:text-xl text-white pixel-text-shadow truncate">
                {displayName}
              </span>
              <span className="text-[8px] font-pixel px-1.5 py-0.5 bg-red-700/80 border border-amber-400 text-amber-100 rounded-xs">
                500+ ВОЛНА
              </span>
            </div>
            {subtitle && (
              <div className="text-[10px] lg:text-xs text-amber-100 font-semibold tabular-nums mt-0.5 pixel-text-shadow">
                {subtitle}
              </div>
            )}
            {bio && (
              <p className="text-[10px] lg:text-xs text-amber-200/95 italic truncate mt-0.5 pixel-text-shadow">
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
