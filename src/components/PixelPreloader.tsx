import React, { useEffect, useState } from 'react';
import { preloadAllGameAssets } from '../utils/preloadAssets';
import { LB_HEADER_BANNER } from '../assets/sprites';

interface PixelPreloaderProps {
  onLoaded: () => void;
}

export const PixelPreloader: React.FC<PixelPreloaderProps> = ({ onLoaded }) => {
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // If autostart query param is present, bypass instantly
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      onLoaded();
      return;
    }

    let isMounted = true;
    let finished = false;
    const finish = () => {
      if (!isMounted || finished) return;
      finished = true;
      setIsReady(true);
      onLoaded();
    };

    const safetyTimer = setTimeout(finish, 900); // Fast ceiling so game opens almost immediately

    preloadAllGameAssets((loaded, total) => {
      if (!isMounted || finished) return;
      const pct = Math.min(100, Math.round((loaded / total) * 100));
      setProgress(pct);
    }).then(() => {
      if (!isMounted || finished) return;
      setProgress(100);
      setTimeout(finish, 120);
    });

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, [onLoaded]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070b14] text-amber-100 p-4 select-none">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.18)_0%,transparent_70%)] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center max-w-md w-full p-6 frost-panel bg-[#0d1322]/95 rounded-xl border-2 border-amber-500/60 shadow-2xl">
        <div className="w-full max-w-[280px] h-20 mb-4 relative flex items-center justify-center overflow-hidden rounded-lg border border-amber-500/40 bg-[#1a0b1e]">
          <img
            src={LB_HEADER_BANNER}
            alt="Pixel Banner"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pixelated opacity-85"
          />
          <div className="absolute inset-0 bg-black/40" />
          <h1 className="relative z-10 font-pixel text-xs sm:text-sm text-amber-300 text-center px-2 pixel-text-shadow">
            PIXEL ANIME CHRONICLES
          </h1>
        </div>

        <p className="font-heading text-xs sm:text-sm text-amber-200/90 tracking-widest uppercase mb-4">
          Загрузка игровых спрайтов (128×128)…
        </p>

        {/* Progress Bar */}
        <div className="w-full h-4 bg-black/80 rounded-full overflow-hidden border border-amber-500/50 p-0.5 mb-4 shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 rounded-full transition-all duration-200"
            style={{ width: `${Math.max(8, progress)}%` }}
          />
        </div>

        <div className="flex items-center justify-between w-full text-xs font-pixel text-amber-400/80 mb-4">
          <span>РЕЖИМ 128×128</span>
          <span>{progress}%</span>
        </div>

        <button
          onClick={() => onLoaded()}
          className="frost-btn px-6 py-2.5 bg-gradient-to-r from-amber-600 to-yellow-600 text-white font-pixel text-xs rounded-lg shadow-lg hover:from-amber-500 hover:to-yellow-500 transition-transform active:scale-95"
        >
          ПРОПУСТИТЬ / ИГРАТЬ
        </button>
      </div>
    </div>
  );
};
