import React from 'react';
import { TabType } from '../types';
import { soundManager } from '../utils/audio';
import {
  PixelDualSwords,
  PixelBannerUsers,
  PixelBackpack,
  PixelEgg,
  PixelGuildCastle,
  PixelLock,
  PixelShopStall,
} from './PixelArt';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  hasUpgradeAlert?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, hasUpgradeAlert = false }) => {
  const menuItems: Array<{
    id: TabType;
    label: string;
    icon: React.ReactNode;
    bg: string;
    badge?: boolean;
  }> = [
    {
      id: 'battle',
      label: 'ИГРАТЬ',
      icon: <PixelDualSwords size={26} />,
      bg: 'from-[#f97316] to-[#c2410c]',
    },
    {
      id: 'heroes',
      label: 'Герои',
      icon: <PixelBannerUsers size={26} />,
      bg: 'from-[#5b5ce6] to-[#3730a3]',
      badge: hasUpgradeAlert,
    },
    {
      id: 'inventory',
      label: 'Сумка',
      icon: <PixelBackpack size={26} />,
      bg: 'from-[#f59e0b] to-[#b45309]',
    },
    {
      id: 'pets',
      label: 'ПИТОМЦЫ',
      icon: <PixelEgg size={26} />,
      bg: 'from-[#fbbf24] to-[#c2410c]',
    },
    {
      id: 'guild',
      label: 'Гильдия',
      icon: <PixelGuildCastle size={26} />,
      bg: 'from-[#10b981] to-[#047857]',
    },
    {
      id: 'shop',
      label: 'Магазин',
      icon: <PixelShopStall size={26} />,
      bg: 'from-[#ec4899] to-[#be185d]',
    },
  ];

  return (
    <aside className="w-[78px] md:w-[92px] bg-[#140a21]/95 border-r-4 border-[#0b0514] flex flex-col items-center py-2.5 gap-2 z-20 shrink-0 overflow-y-auto">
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
            className={`relative w-[64px] md:w-[74px] py-1.5 px-1 pixel-btn bg-gradient-to-b ${item.bg} flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              isActive
                ? 'ring-2 ring-[#ffd84d] scale-[1.04]'
                : 'opacity-90 hover:opacity-100'
            }`}
          >
            {item.badge && (
              <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-rose-500 border-2 border-[#0b0514]" />
            )}
            <div className="flex items-center justify-center drop-shadow-[0_2px_0_rgba(11,5,20,0.8)]">
              {item.icon}
            </div>
            <span className="font-heading font-bold text-[10px] md:text-[11px] text-white pixel-text-shadow leading-tight whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}

      {/* Locked Exchange slot matching reference */}
      <div
        className="mt-auto w-[64px] md:w-[74px] py-2 px-1 border-[3px] border-[#2d233a] bg-[#1a1324] flex flex-col items-center justify-center gap-0.5 text-slate-400 cursor-not-allowed opacity-80"
        title="Откроется на 50 уровне"
      >
        <PixelLock size={22} />
        <span className="font-heading font-bold text-[9px] text-amber-200/80 leading-tight text-center">
          Ур. 50
        </span>
        <span className="font-heading font-bold text-[9px] text-slate-300 leading-tight">
          ОБМЕН
        </span>
      </div>
    </aside>
  );
};
