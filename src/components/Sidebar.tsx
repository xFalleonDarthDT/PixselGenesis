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

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  hasUpgradeAlert?: boolean;
  hasQuestAlert?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  hasUpgradeAlert = false,
  hasQuestAlert = false,
}) => {
  const menuItems: Array<{
    id: TabType;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
    accent: string;
    badge?: boolean;
  }> = [
    { id: 'battle', label: 'Бой', shortLabel: 'Бой', icon: <PixelDualSwords size={22} />, accent: 'from-[#0ea5e9] to-[#0284c7]' },
    { id: 'heroes', label: 'Герои', shortLabel: 'Герои', icon: <PixelBannerUsers size={22} />, accent: 'from-[#3b82f6] to-[#1d4ed8]', badge: hasUpgradeAlert },
    { id: 'inventory', label: 'Сумка', shortLabel: 'Сумка', icon: <PixelBackpack size={22} />, accent: 'from-[#f59e0b] to-[#d97706]' },
    { id: 'pets', label: 'Питомцы', shortLabel: 'Звери', icon: <PixelEgg size={22} />, accent: 'from-[#06b6d4] to-[#0284c7]' },
    { id: 'guild', label: 'Гильдия', shortLabel: 'Гильд.', icon: <PixelGuildCastle size={22} />, accent: 'from-[#22c55e] to-[#15803d]' },
    { id: 'quests', label: 'Задания', shortLabel: 'Квест', icon: <PixelScroll size={22} />, accent: 'from-[#eab308] to-[#ca8a04]', badge: hasQuestAlert },
    { id: 'ranks', label: 'Таблица лидеров', shortLabel: 'Топ', icon: <PixelTrophy size={22} />, accent: 'from-[#f59e0b] to-[#b45309]' },
    { id: 'shop', label: 'Призыв', shortLabel: 'Призыв', icon: <PixelShopStall size={22} />, accent: 'from-[#f43f5e] to-[#be123c]' },
    { id: 'store', label: 'Магазин', shortLabel: 'Шоп', icon: <PixelDiamond size={20} />, accent: 'from-[#06b6d4] to-[#2563eb]' },
    { id: 'event', label: 'Новый год', shortLabel: 'Ивент', icon: <PixelChristmasTree size={22} />, accent: 'from-[#16a34a] to-[#0f766e]' },
  ];

  return (
    <aside className="w-[94px] lg:w-[98px] bg-gradient-to-b from-[#151822] via-[#12151e] to-[#0e1017] border-r-2 border-[#475569] flex flex-col items-center py-1.5 lg:py-2 gap-1.5 lg:gap-1 z-30 shrink-0 overflow-x-hidden overflow-y-auto shadow-[4px_0_16px_rgba(4,6,12,0.45)]">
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
            className={`relative w-[82px] lg:w-[84px] min-h-[44px] lg:min-h-[42px] py-1.5 lg:py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer border-2 transition-all shrink-0 ${
              isActive
                ? `bg-gradient-to-b ${item.accent} border-[#fde68a] text-white shadow-[0_0_12px_rgba(251,191,36,0.4)]`
                : 'bg-[#1a1e2b]/90 border-[#3f495c] text-slate-100 hover:bg-[#23293b] hover:border-[#94a3b8] hover:brightness-110'
            }`}
          >
            {item.badge && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 lg:w-3 lg:h-3 bg-rose-500 border border-[#09111e]" />
            )}
            <div className="flex items-center justify-center drop-shadow-[0_2px_0_rgba(6,14,28,0.65)] scale-95 lg:scale-100 leading-none h-[20px] lg:h-[22px]">
              {item.icon}
            </div>
            <span className="font-heading font-bold text-[10px] lg:text-[9.5px] leading-[1.08] text-center pixel-text-shadow">
              <span className="lg:hidden whitespace-nowrap">{item.shortLabel}</span>
              <span className="hidden lg:inline">{item.label}</span>
            </span>
          </button>
        );
      })}
    </aside>
  );
};
