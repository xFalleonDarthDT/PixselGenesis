import React, { useEffect, useState } from 'react';
import { Maximize2, RotateCw } from 'lucide-react';
import { PixelSnowflake } from './PixelArt';

/**
 * Enforces horizontal (landscape) gameplay on narrow portrait phones.
 * Displays a crisp full-screen rotate overlay with a safe fullscreen + landscape lock button.
 */
export const LandscapeGate: React.FC = () => {
  const [isPortraitPhone, setIsPortraitPhone] = useState(false);

  useEffect(() => {
    const check = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsPortraitPhone(w < h && w < 768);
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  if (!isPortraitPhone) return null;

  const tryLockLandscape = async () => {
    try {
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // Fullscreen may be blocked inside iframes or iOS Safari
    }
    try {
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape');
      }
    } catch {
      // Orientation lock requires supported browser / fullscreen
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Поверните экран горизонтально"
      className="fixed inset-0 z-[200] bg-gradient-to-b from-[#0c0e14] via-[#141722] to-[#0a0c12] flex flex-col items-center justify-center p-6 text-center gap-5"
    >
      <div className="frost-panel bg-[#181c29]/95 p-6 max-w-sm w-full flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          <PixelSnowflake size={18} />
          <span className="font-pixel text-[10px] text-amber-300 tracking-wider">
            ГОРИЗОНТАЛЬНЫЙ РЕЖИМ
          </span>
          <PixelSnowflake size={18} />
        </div>

        <div className="relative w-24 h-16 flex items-center justify-center my-1">
          <div className="w-16 h-10 border-4 border-amber-300 bg-[#0d1018] rounded-sm flex items-center justify-center animate-pulse shadow-[0_0_20px_rgba(251,191,36,0.35)]">
            <RotateCw className="w-6 h-6 text-amber-300 animate-spin" style={{ animationDuration: '3.2s' }} />
          </div>
        </div>

        <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow leading-tight">
          Поверните телефон горизонтально
        </h2>

        <p className="text-sm text-sky-100 leading-relaxed">
          Игра рассчитана на горизонтальный экран, чтобы вся арена боя, герои и меню были полностью видны без обрезания.
        </p>

        <button
          type="button"
          onClick={tryLockLandscape}
          className="frost-btn bg-gradient-to-b from-[#0ea5e9] to-[#0369a1] text-white font-heading font-bold text-base px-5 py-2.5 flex items-center justify-center gap-2 w-full cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
          <span>Развернуть горизонтально</span>
        </button>
      </div>
    </div>
  );
};
