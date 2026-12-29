import React from 'react';
import { STORE_ICON_MAP } from '../assets/sprites';

interface ArtProps {
  className?: string;
}

const GEM_KEY_MAP = {
  handful: STORE_ICON_MAP.gem_handful,
  pouch: STORE_ICON_MAP.gem_pouch,
  chest: STORE_ICON_MAP.gem_chest,
  mountain: STORE_ICON_MAP.gem_mountain,
} as const;

const GOLD_KEY_MAP = {
  stack: STORE_ICON_MAP.gold_stack,
  bag: STORE_ICON_MAP.gold_bag,
  chest: STORE_ICON_MAP.gold_chest,
  vault: STORE_ICON_MAP.gold_vault,
  hoard: STORE_ICON_MAP.gold_hoard,
} as const;

export const GemPackArt: React.FC<
  { variant: 'handful' | 'pouch' | 'chest' | 'mountain' } & ArtProps
> = ({ variant, className = 'w-20 h-20' }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    <div
      className="absolute w-16 h-16 lg:w-20 lg:h-20 rounded-full pointer-events-none"
      style={{
        background:
          variant === 'mountain'
            ? 'radial-gradient(circle, rgba(250,204,21,0.5) 0%, rgba(56,189,248,0.34) 48%, transparent 74%)'
            : 'radial-gradient(circle, rgba(56,189,248,0.48) 0%, transparent 72%)',
      }}
    />
    <img
      src={GEM_KEY_MAP[variant]}
      alt=""
      width={64}
      height={64}
      aria-hidden="true"
      className="relative z-10 w-16 h-16 lg:w-[76px] lg:h-[76px] object-contain pixelated select-none pointer-events-none drop-shadow-[0_6px_10px_rgba(4,12,28,0.55)]"
    />
  </div>
);

export const GoldPackArt: React.FC<
  { variant: 'stack' | 'bag' | 'chest' | 'vault' | 'hoard' } & ArtProps
> = ({ variant, className = 'w-20 h-20' }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    <div
      className="absolute w-16 h-16 lg:w-20 lg:h-20 rounded-full pointer-events-none"
      style={{
        background:
          variant === 'hoard'
            ? 'radial-gradient(circle, rgba(253,224,71,0.58) 0%, rgba(245,158,11,0.28) 52%, transparent 76%)'
            : 'radial-gradient(circle, rgba(250,204,21,0.46) 0%, transparent 72%)',
      }}
    />
    <img
      src={GOLD_KEY_MAP[variant]}
      alt=""
      width={64}
      height={64}
      aria-hidden="true"
      className="relative z-10 w-16 h-16 lg:w-[76px] lg:h-[76px] object-contain pixelated select-none pointer-events-none drop-shadow-[0_6px_10px_rgba(24,14,2,0.58)]"
    />
  </div>
);

export const SpeedBoostArt: React.FC<{ tier: '2x' | '4x' } & ArtProps> = ({
  tier,
  className = 'w-16 h-16',
}) => {
  const is4x = tier === '4x';
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background: is4x
            ? 'radial-gradient(circle, rgba(251,146,60,0.58) 0%, rgba(244,63,94,0.22) 55%, transparent 76%)'
            : 'radial-gradient(circle, rgba(56,189,248,0.55) 0%, transparent 74%)',
        }}
      />
      <img
        src={is4x ? STORE_ICON_MAP.speed_4x : STORE_ICON_MAP.speed_2x}
        alt=""
        width={64}
        height={64}
        aria-hidden="true"
        className="relative z-10 w-full h-full object-contain pixelated select-none pointer-events-none drop-shadow-[0_4px_10px_rgba(5,12,28,0.58)]"
      />
    </div>
  );
};
