import React from 'react';
import { TabType } from '../types';
import { soundManager } from '../utils/audio';
import {
  PixelDualSwords,
  PixelBannerUsers,
  PixelBackpack,
  PixelEgg,
  PixelGuildCastle,
  PixelScroll,
  PixelShopStall,
  PixelDiamond,
  PixelTrophy,
  PixelChristmasTree,
} from './PixelArt';

interface BottomDockProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  hasUpgradeAlert?: boolean;
  hasQuestAlert?: boolean;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeTab,
  setActiveTab,
  hasUpgradeAlert = false,
  hasQuestAlert = false,
}) => {
  const menuItems: Array<{
    id: TabType;
    label: string;
    icon: React.ReactNode;
    accent: string;
    badge?: boolean;
  }> = [
    { id: 'battle', label: 'Бой', icon: <PixelDualSwords size={18} />, accent: 'from-[#0ea5e9] to-[#0284c7]' },
    { id: 'heroes', label: 'Герои', icon: <PixelBannerUsers size={18} />, accent: 'from-[#3b82f6] to-[#1d4ed8]', badge: hasUpgradeAlert },
    { id: 'inventory', label: 'Сумка', icon: <PixelBackpack size={18} />, accent: 'from-[#f59e0b] to-[#d97706]' },
    { id: 'pets', label: 'Звери', icon: <PixelEgg size={18} />, accent: 'from-[#06b6d4] to-[#0284c7]' },
    { id: 'guild', label: 'Гильдия', icon: <PixelGuildCastle size={18} />, accent: 'from-[#22c55e] to-[#15803d]' },
    { id: 'quests', label: 'Квесты', icon: <PixelScroll size={18} />, accent: 'from-[#eab308] to-[#ca8a04]', badge: hasQuestAlert },
    { id: 'ranks', label: 'Топ', icon: <PixelTrophy size={18} />, accent: 'from-[#f59e0b] to-[#b45309]' },
    { id: 'shop', label: 'Призыв', icon: <PixelShopStall size={18} />, accent: 'from-[#f43f5e] to-[#be123c]' },
    { id: 'store', label: 'Шоп', icon: <PixelDiamond size={16} />, accent: 'from-[#06b6d4] to-[#2563eb]' },
    { id: 'event', label: 'Ивент', icon: <PixelChristmasTree size={18} />, accent: 'from-[#16a34a] to-[#0f766e]' },
  ];

  return (
    <nav
      className="shrink-0 bg-gradient-to-r from-[#121520] via-[#1a1f2e] to-[#121520] border-t-2 border-[#52607d] px-1.5 py-1 lg:px-3 lg:py-1.5 flex items-center justify-center gap-1 lg:gap-2 z-40 relative shadow-[0_-4px_18px_rgba(4,6,12,0.6)] overflow-x-auto"
      aria-label="Нижняя панель навигации"
    >
      {menuItems.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              soundManager.playClick();
              setActiveTab(item.id);
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
            className={`relative min-w-[58px] sm:min-w-[68px] lg:min-w-[82px] py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer border-2 transition-transform hover:scale-105 shrink-0 ${
              isActive
                ? `bg-gradient-to-b ${item.accent} border-[#fde68a] text-white shadow-[0_0_12px_rgba(251,191,36,0.55)] scale-105`
                : 'bg-[#181d2a]/95 border-[#475569] text-slate-200 hover:bg-[#23293a] hover:border-amber-300/70'
            }`}
          >
            {item.badge && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 lg:w-3 lg:h-3 bg-rose-500 border border-[#09111e] animate-pulse" />
            )}
            <div className="flex items-center justify-center drop-shadow-[0_2px_0_rgba(6,14,28,0.8)] leading-none h-[18px] lg:h-[20px]">
              {item.icon}
            </div>
            <span className="font-heading font-extrabold text-[9px] lg:text-[10.5px] leading-none text-center pixel-text-shadow truncate w-full">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
