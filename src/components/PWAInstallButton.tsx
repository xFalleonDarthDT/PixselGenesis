import React, { useState } from 'react';
import { Download, Check, Share2, WifiOff, Wifi } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useI18n } from '../i18n';
import { soundManager } from '../utils/audio';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isOnline, isIOS, promptInstall } = usePWAInstall();
  const { locale } = useI18n();
  const [iosHint, setIosHint] = useState(false);

  return (
    <div className="pixel-rpg-box bg-[#0f1733]/95 p-3.5 sm:p-4 flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          {isOnline ? (
            <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <WifiOff className="w-4 h-4 text-amber-300 shrink-0" />
          )}
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white">
              {locale === 'en' ? 'Offline Mode & App Install' : 'Офлайн-режим и установка'}
            </div>
            <p className="text-xs text-sky-200/80">
              {isOnline
                ? locale === 'en'
                  ? 'Assets cached locally — playable without internet'
                  : 'Ресурсы кэшируются — игра работает без интернета'
                : locale === 'en'
                  ? 'Offline mode active — progress saves locally'
                  : 'Сейчас без сети — прогресс сохраняется на устройстве'}
            </p>
          </div>
        </div>

        {isInstalled ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950/85 border-2 border-emerald-400/70 text-xs font-bold text-emerald-200 shrink-0">
            <Check className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'Installed' : 'Установлено'}</span>
          </span>
        ) : isInstallable ? (
          <button
            type="button"
            data-testid="pwa-install-btn"
            onClick={() => {
              soundManager.playClick();
              void promptInstall();
            }}
            className="frost-btn inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-[#120c04] text-xs font-extrabold cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'Install App' : 'Установить игру'}</span>
          </button>
        ) : isIOS ? (
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setIosHint((v) => !v);
            }}
            className="frost-btn inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1d284b] border-2 border-cyan-400/70 text-cyan-100 text-xs font-bold cursor-pointer shrink-0"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'Add to Home' : 'На экран'}</span>
          </button>
        ) : null}
      </div>

      {iosHint && !isInstalled && (
        <div className="bg-[#080d1e] border border-cyan-400/60 px-3 py-2 text-xs text-cyan-100">
          {locale === 'en'
            ? 'In Safari, tap Share -> "Add to Home Screen" to play fullscreen offline.'
            : 'В Safari нажмите «Поделиться» -> «На экран "Домой"», чтобы играть без интернета на весь экран.'}
        </div>
      )}
    </div>
  );
};
