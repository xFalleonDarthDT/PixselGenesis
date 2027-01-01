import React, { useEffect, useState } from 'react';
import { preloadAllGameAssets } from '../utils/preloadAssets';
import { UI_CREST_MAP } from '../assets/sprites';

interface PixelPreloaderProps {
  onLoaded: () => void;
}

export const PixelPreloader: React.FC<PixelPreloaderProps> = ({ onLoaded }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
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
      onLoaded();
    };

    const safetyTimer = setTimeout(finish, 250);

    preloadAllGameAssets((loaded, total) => {
      if (!isMounted || finished) return;
      const pct = Math.min(100, Math.round((loaded / Math.max(1, total)) * 100));
      setProgress(pct);
    }).then(() => {
      if (!isMounted || finished) return;
      setProgress(100);
      setTimeout(finish, 60);
    });

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, [onLoaded]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070b14] text-amber-100 p-4 select-none">
      <div className="pixel-rpg-window relative z-10 flex flex-col items-center max-w-md w-full p-6 bg-[#0d1322]">
        <div className="flex items-center gap-3 mb-4 w-full">
          <div className="w-16 h-16 aspect-square border-2 border-amber-400 bg-[#080d1e] flex items-center justify-center shrink-0">
            <img
              src={UI_CREST_MAP.profileCrown}
              alt="Эмблема"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-14 h-14 object-contain pixelated"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-pixel text-xs sm:text-sm text-amber-300 pixel-text-shadow leading-snug">
              PIXEL ANIME CHRONICLES
            </h1>
            <p className="font-heading text-xs text-sky-200/90 mt-1">
              Подготовка арены…
            </p>
          </div>
        </div>

        <div className="w-full h-4 bg-[#070b16] border-2 border-amber-400/75 p-0.5 mb-3">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-amber-300 to-yellow-200 transition-all duration-150"
            style={{ width: `${Math.max(12, progress)}%` }}
          />
        </div>

        <div className="flex items-center justify-between w-full text-[10px] font-pixel text-amber-300/90 mb-4 tabular-nums">
          <span>PIXEL ANIME</span>
          <span>{progress}%</span>
        </div>

        <button
          type="button"
          onClick={() => onLoaded()}
          className="frost-btn px-6 py-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-[#120c04] font-pixel text-xs font-bold cursor-pointer"
        >
          ИГРАТЬ
        </button>
      </div>
    </div>
  );
};
