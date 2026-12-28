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
    icon: React.ReactNode;
    accent: string;
    badge?: boolean;
  }> = [
    { id: 'battle', label: 'Бой', icon: <PixelDualSwords size={22} />, accent: 'bg-[#0284c7]' },
    { id: 'heroes', label: 'Герои', icon: <PixelBannerUsers size={22} />, accent: 'bg-[#3b82f6]', badge: hasUpgradeAlert },
    { id: 'inventory', label: 'Сумка', icon: <PixelBackpack size={22} />, accent: 'bg-[#d97706]' },
    { id: 'pets', label: 'Питомцы', icon: <PixelEgg size={22} />, accent: 'bg-[#0ea5e9]' },
    { id: 'guild', label: 'Гильдия', icon: <PixelGuildCastle size={22} />, accent: 'bg-[#16a34a]' },
    { id: 'quests', label: 'Задания', icon: <PixelScroll size={22} />, accent: 'bg-[#eab308]', badge: hasQuestAlert },
    { id: 'ranks', label: 'Ранги', icon: <PixelTrophy size={22} />, accent: 'bg-[#f59e0b]' },
    { id: 'shop', label: 'Магазин', icon: <PixelShopStall size={22} />, accent: 'bg-[#e11d48]' },
    { id: 'event', label: 'Новый год', icon: <PixelChristmasTree size={24} />, accent: 'bg-[#15803d]' },
  ];

  return (
    <aside className="w-[74px] md:w-[86px] bg-[#0b1422]/95 border-r-2 border-[#2a4365] flex flex-col items-center py-2 gap-1.5 z-30 shrink-0 overflow-y-auto">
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
            className={`relative w-[62px] md:w-[72px] py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer border-2 transition-colors ${
              isActive
                ? 'bg-[#1b3452] border-[#7dd3fc] text-white'
                : 'bg-[#101d2f] border-[#213652] text-sky-100/80 hover:bg-[#172840] hover:border-[#4c7ea8]'
            }`}
          >
            {item.badge && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 border-2 border-[#09111e]" />
            )}
            <div className="flex items-center justify-center">{item.icon}</div>
            <span className="font-heading font-bold text-[10px] leading-tight whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}
    </aside>
  );
};
