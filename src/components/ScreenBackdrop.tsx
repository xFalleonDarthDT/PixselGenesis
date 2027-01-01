import React from 'react';
import {
  BG_BRIGHT_STORE,
  BG_CRYSTAL_CITADEL,
  BG_GOLDEN_GUILDHALL,
  BG_LEADERBOARD_HALL,
  BG_WINTER_FESTIVAL,
} from '../assets/sprites';

export type ScreenTheme =
  | 'citadel'
  | 'sanctuary'
  | 'guild'
  | 'armory'
  | 'winter'
  | 'store'
  | 'leaderboard';

interface ScreenBackdropProps {
  theme: ScreenTheme;
  className?: string;
  children: React.ReactNode;
}

const THEME_CONFIG: Record<
  ScreenTheme,
  {
    image: string;
    imgFilter: string;
    overlayGradient: string;
    topAccent: string;
  }
> = {
  citadel: {
    image: BG_CRYSTAL_CITADEL,
    imgFilter: 'brightness(0.9) saturate(1.05)',
    overlayGradient:
      'linear-gradient(180deg, rgba(8, 12, 22, 0.78) 0%, rgba(9, 14, 26, 0.85) 55%, rgba(6, 9, 18, 0.92) 100%)',
    topAccent: 'radial-gradient(ellipse at 20% 0%, rgba(254, 240, 138, 0.12), transparent 62%)',
  },
  sanctuary: {
    image: BG_CRYSTAL_CITADEL,
    imgFilter: 'brightness(0.9) saturate(1.05) hue-rotate(-14deg)',
    overlayGradient:
      'linear-gradient(180deg, rgba(8, 12, 22, 0.78) 0%, rgba(9, 14, 26, 0.85) 55%, rgba(6, 9, 18, 0.92) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(110, 231, 183, 0.12), transparent 64%)',
  },
  guild: {
    image: BG_GOLDEN_GUILDHALL,
    imgFilter: 'brightness(0.9) saturate(1.05)',
    overlayGradient:
      'linear-gradient(180deg, rgba(14, 11, 10, 0.78) 0%, rgba(12, 10, 14, 0.85) 55%, rgba(8, 7, 10, 0.92) 100%)',
    topAccent: 'radial-gradient(ellipse at 18% 0%, rgba(253, 224, 71, 0.14), transparent 60%)',
  },
  armory: {
    image: BG_GOLDEN_GUILDHALL,
    imgFilter: 'brightness(0.9) saturate(1.05)',
    overlayGradient:
      'linear-gradient(180deg, rgba(14, 11, 14, 0.78) 0%, rgba(12, 10, 16, 0.85) 55%, rgba(8, 7, 12, 0.92) 100%)',
    topAccent: 'radial-gradient(ellipse at 82% 0%, rgba(251, 191, 36, 0.14), transparent 60%)',
  },
  winter: {
    image: BG_WINTER_FESTIVAL,
    imgFilter: 'brightness(0.9) saturate(1.05)',
    overlayGradient:
      'linear-gradient(180deg, rgba(10, 14, 24, 0.78) 0%, rgba(9, 13, 24, 0.85) 55%, rgba(6, 9, 18, 0.92) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(255, 251, 235, 0.14), transparent 64%)',
  },
  store: {
    image: BG_BRIGHT_STORE,
    imgFilter: 'brightness(0.9) saturate(1.05)',
    overlayGradient:
      'linear-gradient(180deg, rgba(10, 12, 22, 0.78) 0%, rgba(9, 12, 22, 0.85) 55%, rgba(6, 8, 16, 0.92) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(254, 240, 138, 0.14), transparent 62%)',
  },
  leaderboard: {
    image: BG_LEADERBOARD_HALL,
    imgFilter: 'brightness(0.9) saturate(1.05)',
    overlayGradient:
      'linear-gradient(180deg, rgba(10, 11, 20, 0.78) 0%, rgba(9, 11, 20, 0.85) 55%, rgba(6, 7, 15, 0.92) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(253, 224, 71, 0.15), transparent 64%)',
  },
};

export const ScreenBackdrop: React.FC<ScreenBackdropProps> = ({
  theme,
  className = '',
  children,
}) => {
  const cfg = THEME_CONFIG[theme];

  return (
    <div className="relative flex-1 overflow-hidden flex flex-col bg-[#11131a]">
      {/* Bright sunlit pixel-art architectural hall backdrop without blue tint */}
      <img
        src={cfg.image}
        alt=""
        decoding="async"
        loading="eager"
        referrerPolicy="no-referrer"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none pixelated"
        style={{ filter: cfg.imgFilter }}
      />

      {/* Neutral subtle vignette so hall artwork shows natural gold/stone/snow hues */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: cfg.overlayGradient }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: cfg.topAccent }}
        aria-hidden="true"
      />

      {/* Scrollable foreground room content */}
      <div className={`relative z-10 flex-1 flex flex-col mobile-panel-zoom ${className}`}>
        {children}
      </div>
    </div>
  );
};
