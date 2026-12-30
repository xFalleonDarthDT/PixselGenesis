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
    imgFilter: 'brightness(1.22) saturate(1.16)',
    overlayGradient:
      'linear-gradient(180deg, rgba(24, 62, 112, 0.12) 0%, rgba(20, 52, 96, 0.18) 55%, rgba(16, 42, 80, 0.26) 100%)',
    topAccent: 'radial-gradient(ellipse at 20% 0%, rgba(186, 230, 253, 0.28), transparent 62%)',
  },
  sanctuary: {
    image: BG_CRYSTAL_CITADEL,
    imgFilter: 'brightness(1.22) saturate(1.18) hue-rotate(-14deg)',
    overlayGradient:
      'linear-gradient(180deg, rgba(18, 64, 88, 0.12) 0%, rgba(16, 56, 78, 0.18) 55%, rgba(14, 46, 68, 0.26) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(110, 231, 183, 0.26), transparent 64%)',
  },
  guild: {
    image: BG_GOLDEN_GUILDHALL,
    imgFilter: 'brightness(1.24) saturate(1.16)',
    overlayGradient:
      'linear-gradient(180deg, rgba(36, 54, 90, 0.12) 0%, rgba(30, 46, 78, 0.18) 55%, rgba(24, 38, 66, 0.26) 100%)',
    topAccent: 'radial-gradient(ellipse at 18% 0%, rgba(253, 224, 71, 0.26), transparent 60%)',
  },
  armory: {
    image: BG_GOLDEN_GUILDHALL,
    imgFilter: 'brightness(1.22) saturate(1.18)',
    overlayGradient:
      'linear-gradient(180deg, rgba(30, 50, 88, 0.12) 0%, rgba(26, 44, 78, 0.18) 55%, rgba(20, 36, 66, 0.26) 100%)',
    topAccent: 'radial-gradient(ellipse at 82% 0%, rgba(125, 211, 252, 0.26), transparent 60%)',
  },
  winter: {
    image: BG_WINTER_FESTIVAL,
    imgFilter: 'brightness(1.26) saturate(1.18)',
    overlayGradient:
      'linear-gradient(180deg, rgba(24, 58, 102, 0.12) 0%, rgba(20, 50, 90, 0.18) 55%, rgba(16, 42, 76, 0.26) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(224, 242, 254, 0.28), transparent 64%)',
  },
  store: {
    image: BG_BRIGHT_STORE,
    imgFilter: 'brightness(1.2) saturate(1.16)',
    overlayGradient:
      'linear-gradient(180deg, rgba(24, 64, 110, 0.1) 0%, rgba(24, 60, 108, 0.16) 55%, rgba(18, 46, 86, 0.24) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(254, 249, 195, 0.34), transparent 62%)',
  },
  leaderboard: {
    image: BG_LEADERBOARD_HALL,
    imgFilter: 'brightness(1.2) saturate(1.18)',
    overlayGradient:
      'linear-gradient(180deg, rgba(22, 58, 106, 0.1) 0%, rgba(18, 50, 92, 0.16) 55%, rgba(14, 42, 78, 0.24) 100%)',
    topAccent: 'radial-gradient(ellipse at 50% 0%, rgba(253, 224, 71, 0.3), transparent 64%)',
  },
};

export const ScreenBackdrop: React.FC<ScreenBackdropProps> = ({
  theme,
  className = '',
  children,
}) => {
  const cfg = THEME_CONFIG[theme];

  return (
    <div className="relative flex-1 overflow-hidden flex flex-col bg-[#224c80]">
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
