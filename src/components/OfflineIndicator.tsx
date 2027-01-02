import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useI18n } from '../i18n';

export const OfflineIndicator: React.FC = () => {
  const { locale } = useI18n();
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      data-testid="offline-badge"
      className="fixed top-2 left-1/2 -translate-x-1/2 z-[150] pointer-events-none flex items-center gap-1.5 px-2.5 py-1 bg-[#24130a]/95 border-2 border-amber-400 text-amber-200 text-[10px] font-bold shadow-lg"
    >
      <WifiOff className="w-3 h-3 shrink-0" />
      <span>{locale === 'en' ? 'Offline mode' : 'Офлайн-режим'}</span>
    </div>
  );
};
