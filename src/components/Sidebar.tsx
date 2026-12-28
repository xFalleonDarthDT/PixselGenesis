import React from 'react';
import { Swords, Users, Backpack, Cat, Shield, Store, Lock, Sparkles } from 'lucide-react';
import { TabType } from '../types';
import { soundManager } from '../utils/audio';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  playerLevel: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, playerLevel }) => {
  const menuItems = [
    { id: 'battle' as TabType, label: 'ИГРАТЬ', icon: <Swords className="w-5 h-5 text-amber-400" />, color: 'from-amber-600 to-orange-600', activeColor: 'border-amber-400 bg-amber-950/60' },
    { id: 'heroes' as TabType, label: 'Герои', icon: <Users className="w-5 h-5 text-cyan-400" />, color: 'from-blue-600 to-indigo-600', activeColor: 'border-cyan-400 bg-cyan-950/60' },
    { id: 'inventory' as TabType, label: 'Сумка', icon: <Backpack className="w-5 h-5 text-emerald-400" />, color: 'from-emerald-600 to-teal-600', activeColor: 'border-emerald-400 bg-emerald-950/60' },
    { id: 'pets' as TabType, label: 'Питомцы', icon: <Cat className="w-5 h-5 text-pink-400" />, color: 'from-pink-600 to-rose-600', activeColor: 'border-pink-400 bg-pink-950/60' },
    { id: 'guild' as TabType, label: 'Гильдия', icon: <Shield className="w-5 h-5 text-purple-400" />, color: 'from-purple-600 to-indigo-700', activeColor: 'border-purple-400 bg-purple-950/60' },
    { id: 'ranks' as TabType, label: 'Ранги', icon: <Sparkles className="w-5 h-5 text-yellow-400" />, color: 'from-yellow-600 to-amber-700', activeColor: 'border-yellow-400 bg-yellow-950/60' },
    { id: 'shop' as TabType, label: 'Магазин', icon: <Store className="w-5 h-5 text-rose-400" />, color: 'from-rose-600 to-red-700', activeColor: 'border-rose-400 bg-rose-950/60' },
  ];

  return (
    <aside className="w-20 md:w-28 bg-[#160f26] border-r-4 border-[#3b235c] flex flex-col items-center py-4 gap-3 z-20 shrink-0">
      {menuItems.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              soundManager.playClick();
              setActiveTab(item.id);
            }}
            className={`w-16 md:w-24 py-3 px-1 rounded-xl flex flex-col items-center gap-1.5 border-2 transition-all duration-200 group ${
              isActive 
                ? `${item.activeColor} shadow-lg scale-105` 
                : 'border-[#3b235c] bg-[#221838] hover:bg-[#2e204c] text-purple-300'
            }`}
          >
            <div className={`p-2 rounded-lg bg-gradient-to-br ${item.color} shadow group-hover:scale-110 transition-transform`}>
              {item.icon}
            </div>
            <span className={`text-[11px] font-heading font-bold text-center tracking-tight ${isActive ? 'text-white' : 'text-purple-300'}`}>
              {item.label}
            </span>
          </button>
        );
      })}

      {/* Locked Level 50 Exchange Button */}
      <div className="mt-auto w-16 md:w-24 py-3 px-1 rounded-xl flex flex-col items-center gap-1 border-2 border-dashed border-purple-900 bg-[#120c1f]/80 text-purple-500 cursor-not-allowed">
        <div className="p-2 rounded-lg bg-slate-800 text-slate-500">
          <Lock className="w-4 h-4" />
        </div>
        <span className="text-[9px] font-heading font-bold text-center leading-tight">
          Уровень 50 ОБМЕН
        </span>
      </div>
    </aside>
  );
};
