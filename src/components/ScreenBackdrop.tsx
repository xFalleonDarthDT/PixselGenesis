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
    imgFilter: 'brightness(1.06) saturate(1.16)',
    overlayGradient:
      'linear-gradient(180deg, rgba(16, 42, 79, 0.34) 0%, rgba(14, 36, 68, 0.44) 55%, rgba(12, 31, 60, 0.56) 100%)',
    topAccent: 'radial-gradient(ellipse at 20% 0%, rgba(125, 211, 252, 0.24), transparent 60%)',
  },
  sanctuary: {
    image: BG_CRYSTAL_CITADEL,
    imgFilter: 'brightness(1.06) saturate(1.18) hue-rotate(-14deg)',
    overlayGradient:
      'linear-gradient(180deg, rgba(14, 48, 66, 0.34) 0%, rgba(12, 42, 60, 0.44) 55%, rgba(10, 34, 52, 0.56) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(52, 211, 153, 0.22), transparent 62%)',
  },
  guild: {
    image: BG_GOLDEN_GUILDHALL,
    imgFilter: 'brightness(1.08) saturate(1.14)',
    overlayGradient:
      'linear-gradient(180deg, rgba(28, 38, 64, 0.34) 0%, rgba(24, 32, 54, 0.44) 55%, rgba(19, 27, 46, 0.56) 100%)',
    topAccent: 'radial-gradient(ellipse at 18% 0%, rgba(251, 191, 36, 0.22), transparent 58%)',
  },
  armory: {
    image: BG_GOLDEN_GUILDHALL,
    imgFilter: 'brightness(1.08) saturate(1.18)',
    overlayGradient:
      'linear-gradient(180deg, rgba(24, 36, 66, 0.34) 0%, rgba(20, 32, 58, 0.44) 55%, rgba(16, 26, 50, 0.56) 100%)',
    topAccent: 'radial-gradient(ellipse at 82% 0%, rgba(56, 189, 248, 0.22), transparent 60%)',
  },
  winter: {
    image: BG_WINTER_FESTIVAL,
    imgFilter: 'brightness(1.18) saturate(1.18)',
    overlayGradient:
      'linear-gradient(180deg, rgba(18, 44, 78, 0.3) 0%, rgba(15, 38, 68, 0.42) 55%, rgba(13, 32, 58, 0.54) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(186, 230, 253, 0.24), transparent 62%)',
  },
  store: {
    image: BG_BRIGHT_STORE,
    imgFilter: 'brightness(1.14) saturate(1.16)',
    overlayGradient:
      'linear-gradient(180deg, rgba(20, 56, 98, 0.14) 0%, rgba(24, 60, 108, 0.2) 55%, rgba(18, 46, 86, 0.28) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(254, 249, 195, 0.32), transparent 62%)',
  },
  leaderboard: {
    image: BG_LEADERBOARD_HALL,
    imgFilter: 'brightness(1.14) saturate(1.18)',
    overlayGradient:
      'linear-gradient(180deg, rgba(18, 52, 98, 0.14) 0%, rgba(18, 50, 92, 0.2) 55%, rgba(14, 42, 78, 0.28) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(253, 224, 71, 0.28), transparent 64%)',
  },
};

export const ScreenBackdrop: React.FC<ScreenBackdropProps> = ({
  theme,
  className = '',
  children,
}) => {
  const cfg = THEME_CONFIG[theme];

  return (
    <div className="relative flex-1 overflow-hidden flex flex-col bg-[#16345c]">
      {/* Bright sunlit pixel-art architectural hall backdrop */}
      <img
        src={cfg.image}
        alt=""
        referrerPolicy="no-referrer"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none pixelated"
        style={{ filter: cfg.imgFilter }}
      />

      {/* Light luminous wash so walls stay vibrant & colorful while keeping card typography ultra-legible */}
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
      <div className={`relative z-10 flex-1 flex flex-col ${className}`}>
        {children}
      </div>
    </div>
  );
};
