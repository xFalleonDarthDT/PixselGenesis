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
    dimAccent: string;
    badge?: boolean;
  }> = [
    { id: 'battle', label: 'Бой', shortLabel: 'Бой', icon: <PixelDualSwords size={22} />, accent: 'from-[#0ea5e9] to-[#0284c7]', dimAccent: 'from-[#102e4d] to-[#0a1d35] border-[#38bdf8]/60' },
    { id: 'heroes', label: 'Герои', shortLabel: 'Герои', icon: <PixelBannerUsers size={22} />, accent: 'from-[#3b82f6] to-[#1d4ed8]', dimAccent: 'from-[#1a2f63] to-[#101e45] border-[#60a5fa]/60', badge: hasUpgradeAlert },
    { id: 'inventory', label: 'Сумка', shortLabel: 'Сумка', icon: <PixelBackpack size={22} />, accent: 'from-[#f59e0b] to-[#d97706]', dimAccent: 'from-[#4a2b0d] to-[#2c1907] border-[#fbbf24]/60' },
    { id: 'pets', label: 'Петы', shortLabel: 'Петы', icon: <PixelEgg size={22} />, accent: 'from-[#06b6d4] to-[#0e7490]', dimAccent: 'from-[#0c3f4d] to-[#072630] border-[#22d3ee]/60' },
    { id: 'guild', label: 'Гильдия', shortLabel: 'Гильд.', icon: <PixelGuildCastle size={22} />, accent: 'from-[#22c55e] to-[#15803d]', dimAccent: 'from-[#124227] to-[#092917] border-[#4ade80]/60' },
    { id: 'quests', label: 'Задания', shortLabel: 'Квест', icon: <PixelScroll size={22} />, accent: 'from-[#eab308] to-[#ca8a04]', dimAccent: 'from-[#47380b] to-[#2b2006] border-[#facc15]/60', badge: hasQuestAlert },
    { id: 'ranks', label: 'Таблица лидеров', shortLabel: 'Топ', icon: <PixelTrophy size={22} />, accent: 'from-[#f97316] to-[#b45309]', dimAccent: 'from-[#4d230c] to-[#2e1306] border-[#fb923c]/60' },
    { id: 'shop', label: 'Призыв', shortLabel: 'Призыв', icon: <PixelShopStall size={22} />, accent: 'from-[#f43f5e] to-[#be123c]', dimAccent: 'from-[#521327] to-[#310a16] border-[#fb7185]/60' },
    { id: 'store', label: 'Магазин', shortLabel: 'Шоп', icon: <PixelDiamond size={20} />, accent: 'from-[#6366f1] to-[#2563eb]', dimAccent: 'from-[#1e265c] to-[#11173b] border-[#818cf8]/60' },
    { id: 'event', label: 'Новый год', shortLabel: 'Ивент', icon: <PixelChristmasTree size={22} />, accent: 'from-[#16a34a] to-[#0f766e]', dimAccent: 'from-[#0d4239] to-[#072923] border-[#34d399]/60' },
  ];

  return (
    <aside className="w-[94px] lg:w-[98px] bg-gradient-to-b from-[#0d1428] via-[#121c38] to-[#0b1020] border-r-2 border-[#647fb8] flex flex-col items-center py-1.5 lg:py-2 gap-1.5 lg:gap-1 z-30 shrink-0 overflow-x-hidden overflow-y-auto shadow-[4px_0_16px_rgba(4,6,12,0.55)]">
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
                ? `bg-gradient-to-b ${item.accent} border-[#fde68a] text-white shadow-[0_0_12px_rgba(251,191,36,0.45)] brightness-110`
                : `bg-gradient-to-b ${item.dimAccent} text-slate-100 hover:brightness-125`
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
