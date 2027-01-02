import React from 'react';
import { TabType } from '../types';
import { soundManager } from '../utils/audio';
import { useI18n } from '../i18n';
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
  const { t } = useI18n();
  const menuItems: Array<{
    id: TabType;
    label: string;
    icon: React.ReactNode;
    accent: string;
    dimAccent: string;
    badge?: boolean;
  }> = [
    { id: 'battle', label: t.nav_battle, icon: <PixelDualSwords size={18} />, accent: 'from-[#0ea5e9] to-[#0284c7]', dimAccent: 'from-[#102e4d] to-[#0a1d35] border-[#38bdf8]/60 hover:border-[#38bdf8]' },
    { id: 'heroes', label: t.nav_heroes, icon: <PixelBannerUsers size={18} />, accent: 'from-[#3b82f6] to-[#1d4ed8]', dimAccent: 'from-[#1a2f63] to-[#101e45] border-[#60a5fa]/60 hover:border-[#60a5fa]', badge: hasUpgradeAlert },
    { id: 'inventory', label: t.nav_inventory, icon: <PixelBackpack size={18} />, accent: 'from-[#f59e0b] to-[#d97706]', dimAccent: 'from-[#4a2b0d] to-[#2c1907] border-[#fbbf24]/60 hover:border-[#fbbf24]' },
    { id: 'pets', label: t.nav_pets, icon: <PixelEgg size={18} />, accent: 'from-[#06b6d4] to-[#0e7490]', dimAccent: 'from-[#0c3f4d] to-[#072630] border-[#22d3ee]/60 hover:border-[#22d3ee]' },
    { id: 'guild', label: t.nav_guild, icon: <PixelGuildCastle size={18} />, accent: 'from-[#22c55e] to-[#15803d]', dimAccent: 'from-[#124227] to-[#092917] border-[#4ade80]/60 hover:border-[#4ade80]' },
    { id: 'quests', label: t.nav_quests, icon: <PixelScroll size={18} />, accent: 'from-[#eab308] to-[#ca8a04]', dimAccent: 'from-[#47380b] to-[#2b2006] border-[#facc15]/60 hover:border-[#facc15]', badge: hasQuestAlert },
    { id: 'ranks', label: t.nav_ranks, icon: <PixelTrophy size={18} />, accent: 'from-[#f97316] to-[#b45309]', dimAccent: 'from-[#4d230c] to-[#2e1306] border-[#fb923c]/60 hover:border-[#fb923c]' },
    { id: 'shop', label: t.nav_shop, icon: <PixelShopStall size={18} />, accent: 'from-[#f43f5e] to-[#be123c]', dimAccent: 'from-[#521327] to-[#310a16] border-[#fb7185]/60 hover:border-[#fb7185]' },
    { id: 'store', label: t.nav_store, icon: <PixelDiamond size={16} />, accent: 'from-[#6366f1] to-[#2563eb]', dimAccent: 'from-[#1e265c] to-[#11173b] border-[#818cf8]/60 hover:border-[#818cf8]' },
    { id: 'event', label: t.nav_event, icon: <PixelChristmasTree size={18} />, accent: 'from-[#16a34a] to-[#0f766e]', dimAccent: 'from-[#0d4239] to-[#072923] border-[#34d399]/60 hover:border-[#34d399]' },
  ];

  return (
    <nav
      className="mobile-dock-zoom shrink-0 bg-gradient-to-r from-[#0a1020] via-[#131d38] to-[#0a1020] border-t-2 border-[#647fb8] px-1 py-0.5 lg:px-4 lg:py-1.5 flex items-center justify-center gap-1 lg:gap-1.5 z-40 relative shadow-[0_-4px_18px_rgba(4,6,12,0.68)] overflow-x-auto"
      aria-label="Нижняя панель навигации"
    >
      <div className="flex items-center justify-start lg:justify-center gap-1 lg:gap-1.5 w-full max-w-[1040px]">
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
              className={`relative flex-1 min-w-[50px] lg:min-w-[84px] h-[40px] lg:h-[50px] px-0.5 lg:px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer border-2 transition-all shrink-0 ${
                isActive
                  ? `bg-gradient-to-b ${item.accent} border-[#fde68a] text-white shadow-[0_0_14px_rgba(251,191,36,0.55)] brightness-110`
                  : `bg-gradient-to-b ${item.dimAccent} text-slate-100 hover:brightness-125`
              }`}
            >
              {item.badge && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 border border-[#09111e]" />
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
      </div>
    </nav>
  );
};
