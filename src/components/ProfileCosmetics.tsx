import React from 'react';
import {
  AvatarType,
  FrameId,
  HeroSpriteKey,
  ProfileCardId,
  TitleId,
} from '../types';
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
  xs: { box: 32, hero: 26, text: 'text-sm', frameInset: 5 },
  sm: { box: 42, hero: 34, text: 'text-lg', frameInset: 6 },
  md: { box: 58, hero: 46, text: 'text-2xl', frameInset: 8 },
  lg: { box: 88, hero: 74, text: 'text-4xl', frameInset: 12 },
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
  const showDrips = Boolean(meta.hasGoldDrip);

  const borderGradient =
    frameId === 'frame_golden_drip'
      ? 'linear-gradient(135deg, #fef08a 0%, #f59e0b 32%, #78350f 55%, #fde047 78%, #d97706 100%)'
      : frameId === 'frame_crimson_wings'
      ? 'linear-gradient(135deg, #fecaca 0%, #e11d48 34%, #450a0a 60%, #fbbf24 85%, #be123c 100%)'
      : frameId === 'frame_abyssal_storm'
      ? 'linear-gradient(135deg, #e9d5ff 0%, #9333ea 34%, #2e1065 62%, #f43f5e 86%, #fbbf24 100%)'
      : frameId === 'frame_celestial_prism'
      ? 'linear-gradient(125deg, #67e8f9 0%, #fbbf24 25%, #f43f5e 50%, #a855f7 75%, #38bdf8 100%)'
      : frameId === 'frame_frost_crown'
      ? 'linear-gradient(135deg, #e0f2fe 0%, #38bdf8 42%, #0369a1 72%, #bae6fd 100%)'
      : 'linear-gradient(135deg, #cbd5e1 0%, #64748b 50%, #94a3b8 100%)';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: cfg.box, height: cfg.box }}
    >
      {/* Animated Frame Back Glow */}
      {frameId !== 'frame_iron' && (
        <div
          className="absolute inset-0 pointer-events-none opacity-65 blur-[5px]"
          style={{
            background: borderGradient,
          }}
        />
      )}

      {/* Metallic / Elemental Frame Rim */}
      <div
        className={`relative w-full h-full p-[3px] ${meta.hasIridescent ? 'iridescent-sweep' : ''}`}
        style={{
          background: borderGradient,
          boxShadow: `0 0 12px ${meta.accentColor}66, inset 0 1px 0 rgba(255,255,255,0.6)`,
        }}
      >
        {/* Inner Avatar Container */}
        <div className="relative w-full h-full bg-[#0b192e] flex items-center justify-center overflow-hidden border border-black/70">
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
      </div>

      {/* Custom SVG Wing / Crest Overlay for Elite Frames */}
      {frameId !== 'frame_iron' && (
        <svg
          viewBox="0 0 100 100"
          className="absolute pointer-events-none overflow-visible"
          style={{
            inset: `-${cfg.frameInset}px`,
            width: `calc(100% + ${cfg.frameInset * 2}px)`,
            height: `calc(100% + ${cfg.frameInset * 2}px)`,
          }}
          aria-hidden="true"
        >
          {/* Top Jewel Crown */}
          <polygon
            points="50,1 57,10 50,18 43,10"
            fill={frameId === 'frame_frost_crown' ? '#bae6fd' : '#fef08a'}
            stroke="#1e1b4b"
            strokeWidth="2"
          />
          <polygon
            points="36,10 45,7 41,15"
            fill={meta.accentColor}
          />
          <polygon
            points="64,10 55,7 59,15"
            fill={meta.accentColor}
          />

          {/* Side Razor Wings */}
          {(frameId === 'frame_golden_drip' ||
            frameId === 'frame_crimson_wings' ||
            frameId === 'frame_abyssal_storm' ||
            frameId === 'frame_celestial_prism') && (
            <>
              <path
                d="M11 24 L0 36 L8 46 L2 58 L12 68 L14 48 Z"
                fill={frameId === 'frame_crimson_wings' ? '#fb7185' : meta.accentColor}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              <path
                d="M89 24 L100 36 L92 46 L98 58 L88 68 L86 48 Z"
                fill={frameId === 'frame_crimson_wings' ? '#fb7185' : meta.accentColor}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              {/* Bottom Fang Crest */}
              <polygon
                points="50,99 57,89 50,83 43,89"
                fill="#fef08a"
                stroke="#451a03"
                strokeWidth="1.6"
              />
            </>
          )}
        </svg>
      )}

      {/* Animated Dripping Golden Droplets */}
      {showDrips && size !== 'xs' && (
        <>
          <span
            className="gold-drip-drop"
            style={{ left: '16%', bottom: '-4px', animationDelay: '0s' }}
          />
          <span
            className="gold-drip-drop"
            style={{ left: '50%', bottom: '-7px', animationDelay: '0.7s' }}
          />
          <span
            className="gold-drip-drop"
            style={{ right: '16%', bottom: '-4px', animationDelay: '1.35s' }}
          />
        </>
      )}
    </div>
  );
};

interface TitleBadgeProps {
  titleId: TitleId;
  compact?: boolean;
  className?: string;
}

export const TitleBadge: React.FC<TitleBadgeProps> = ({
  titleId,
  compact = false,
  className = '',
}) => {
  const meta = getTitleMeta(titleId);

  if (compact) {
    const pillStyle =
      meta.theme === 'lion'
        ? 'from-[#7f1d1d] via-[#b91c1c] to-[#7f1d1d] border-amber-300 text-amber-100'
        : meta.theme === 'monarch'
        ? 'from-[#075985] via-[#0284c7] to-[#0c4a6e] border-cyan-200 text-cyan-50'
        : meta.theme === 'eclipse'
        ? 'from-[#4c1d95] via-[#9f1239] to-[#3b0764] border-amber-300 text-rose-100'
        : meta.theme === 'storm'
        ? 'from-[#1e3a8a] via-[#1d4ed8] to-[#172554] border-sky-300 text-sky-100'
        : 'from-[#1e293b] to-[#0f172a] border-slate-400/70 text-slate-200';

    return (
      <span
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 border bg-gradient-to-r ${pillStyle} ${
          meta.theme !== 'iron' ? 'iridescent-sweep' : ''
        } font-heading font-bold text-[9px] lg:text-[10px] leading-none tracking-wide shadow-sm ${className}`}
      >
        {meta.theme === 'lion' && (
          <span className="text-amber-300 leading-none" aria-hidden="true">♛</span>
        )}
        {meta.theme === 'eclipse' && (
          <span className="text-amber-300 leading-none" aria-hidden="true">✦</span>
        )}
        {meta.theme === 'monarch' && (
          <span className="text-cyan-200 leading-none" aria-hidden="true">❄</span>
        )}
        <span className="truncate">{meta.name}</span>
      </span>
    );
  }

  // Rich ornate winged SVG emblem title plaque
  const colors =
    meta.theme === 'lion'
      ? { bg: 'from-[#450a0a] via-[#991b1b] to-[#2a0408]', border: '#fbbf24', wing: '#ef4444', gem: '#fde047', text: 'text-amber-100' }
      : meta.theme === 'monarch'
      ? { bg: 'from-[#082f49] via-[#0284c7] to-[#0c1c38]', border: '#67e8f9', wing: '#38bdf8', gem: '#e0f2fe', text: 'text-cyan-50' }
      : meta.theme === 'eclipse'
      ? { bg: 'from-[#2e1065] via-[#881337] to-[#1a0518]', border: '#f59e0b', wing: '#c084fc', gem: '#fda4af', text: 'text-amber-100' }
      : meta.theme === 'storm'
      ? { bg: 'from-[#172554] via-[#1d4ed8] to-[#0f172a]', border: '#7dd3fc', wing: '#60a5fa', gem: '#bae6fd', text: 'text-sky-100' }
      : { bg: 'from-[#1e293b] via-[#334155] to-[#0f172a]', border: '#94a3b8', wing: '#64748b', gem: '#cbd5e1', text: 'text-slate-100' };

  return (
    <div className={`relative inline-flex items-center justify-center pt-2 px-3 ${className}`}>
      {/* Fierce Crest Crown & Side Wings */}
      <svg
        viewBox="0 0 240 60"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        aria-hidden="true"
      >
        <path
          d="M28 18 L2 8 L16 28 L4 34 L24 44 Z"
          fill={colors.wing}
          stroke={colors.border}
          strokeWidth="1.5"
        />
        <path
          d="M212 18 L238 8 L224 28 L236 34 L216 44 Z"
          fill={colors.wing}
          stroke={colors.border}
          strokeWidth="1.5"
        />
        {/* Crowned Crest Emblem at Top Center */}
        <polygon
          points="120,0 128,11 138,4 133,17 107,17 102,4 112,11"
          fill={colors.border}
          stroke="#1c0a00"
          strokeWidth="1.4"
        />
        <circle cx="120" cy="11" r="3" fill={colors.gem} />
      </svg>

      <div
        className={`relative z-10 px-5 py-1 bg-gradient-to-r ${colors.bg} border-2 iridescent-sweep shadow-[0_4px_14px_rgba(0,0,0,0.65)]`}
        style={{ borderColor: colors.border }}
      >
        <span className={`font-heading font-extrabold text-xs lg:text-sm tracking-wider uppercase pixel-text-shadow ${colors.text}`}>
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

  const bgGradient =
    card.theme === 'glacial'
      ? 'linear-gradient(125deg, #0b3a66 0%, #0ea5e9 46%, #0c2647 100%)'
      : card.theme === 'infernal'
      ? 'linear-gradient(125deg, #1b0b0c 0%, #7f1d1d 42%, #ea580c 78%, #1e0b08 100%)'
      : card.theme === 'obsidian'
      ? 'linear-gradient(125deg, #090b12 0%, #1e1b2e 45%, #431407 85%, #090b12 100%)'
      : card.theme === 'royal'
      ? 'linear-gradient(125deg, #2e1065 0%, #881337 50%, #451a03 100%)'
      : 'linear-gradient(125deg, #193b69 0%, #143058 55%, #1f335c 100%)';

  const borderColor =
    card.theme === 'glacial'
      ? '#67e8f9'
      : card.theme === 'infernal'
      ? '#f97316'
      : card.theme === 'obsidian'
      ? '#fbbf24'
      : card.theme === 'royal'
      ? '#fde047'
      : '#60a5fa';

  const ContainerTag = onClick ? 'button' : 'div';

  return (
    <ContainerTag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`relative w-full text-left overflow-hidden border-2 p-2.5 lg:p-3.5 transition-transform ${
        card.theme !== 'default' ? 'iridescent-sweep' : ''
      } ${onClick ? 'cursor-pointer hover:brightness-110' : ''} ${className}`}
      style={{
        background: bgGradient,
        borderColor,
        boxShadow: `0 6px 22px rgba(4, 10, 24, 0.55), inset 0 1px 0 rgba(255,255,255,0.28)`,
      }}
    >
      {/* Decorative Thematic Vector Art (Glacial Star / Infernal Flames / Obsidian Shards / Eclipse Halo) */}
      {card.theme === 'glacial' && (
        <svg
          viewBox="0 0 320 96"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon points="220,4 228,36 260,44 228,52 220,88 212,52 180,44 212,36" fill="#e0f2fe" />
          <path d="M130 0 L185 45 L145 96 M240 0 L285 48 L250 96" stroke="#bae6fd" strokeWidth="1.5" fill="none" />
        </svg>
      )}
      {card.theme === 'infernal' && (
        <svg
          viewBox="0 0 320 96"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M150 96 Q178 44 210 56 T275 18 L320 96 Z" fill="#f97316" />
          <path d="M188 96 Q220 35 256 48 T310 6 L320 96 Z" fill="#facc15" opacity="0.55" />
        </svg>
      )}
      {card.theme === 'obsidian' && (
        <svg
          viewBox="0 0 320 96"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon points="160,96 205,12 245,96" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.2" />
          <polygon points="230,96 278,4 318,96" fill="#1e1b4b" stroke="#fb7185" strokeWidth="1.2" />
        </svg>
      )}
      {card.theme === 'royal' && (
        <svg
          viewBox="0 0 320 96"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle cx="255" cy="48" r="34" fill="none" stroke="#fde047" strokeWidth="2.5" />
          <circle cx="255" cy="48" r="24" fill="#09040e" stroke="#fb7185" strokeWidth="1.5" />
        </svg>
      )}

      {/* Scrim for Guaranteed Contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, rgba(6,14,28,0.8) 0%, rgba(6,14,28,0.45) 62%, rgba(6,14,28,0.68) 100%)',
        }}
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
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
              <span className="font-heading font-extrabold text-base lg:text-lg text-white pixel-text-shadow truncate">
                {displayName}
              </span>
              <TitleBadge titleId={titleId} compact />
            </div>
            {subtitle && (
              <div className="text-[10px] lg:text-xs text-sky-100/95 font-semibold tabular-nums mt-0.5">
                {subtitle}
              </div>
            )}
            {bio && (
              <p className="text-[10px] lg:text-xs text-amber-100/95 italic truncate mt-0.5">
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
