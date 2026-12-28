import React from 'react';
import { Item } from '../types';
import { soundManager } from '../utils/audio';
import { Backpack, Shield, Sparkles } from 'lucide-react';

interface InventoryModalProps {
  items: Item[];
}

export const InventoryModal: React.FC<InventoryModalProps> = ({ items }) => {
  return (
    <div className="flex-1 bg-[#160e26] p-6 overflow-y-auto flex flex-col gap-6 select-none">
      <div className="flex items-center justify-between border-b border-purple-500/30 pb-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-white flex items-center gap-2">
            <Backpack className="w-6 h-6 text-emerald-400" />
            <span>Сумка инвентаря</span>
          </h2>
          <p className="text-xs text-purple-300">Ваше снаряжение, оружие, броня и редкие алхимические материалы.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <div 
            key={item.id}
            className="bg-[#1e1333] p-4 rounded-2xl border-2 border-purple-500/40 flex items-start gap-4 shadow-lg hover:border-emerald-400 transition-all"
          >
            <div className="text-4xl bg-[#140b21] p-3 rounded-xl border border-purple-500/35 shadow flex items-center justify-center shrink-0">
              {item.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-base text-white truncate">{item.name}</span>
                <span className="font-mono text-xs text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                  x{item.count}
                </span>
              </div>
              <span className="text-[11px] text-purple-400 uppercase tracking-wider block mt-0.5">{item.type} · {item.rarity}</span>
              <p className="text-xs text-purple-200 mt-2 leading-relaxed">{item.description}</p>
              
              {/* Stats */}
              {Object.keys(item.stats).length > 0 && (
                <div className="mt-3 flex items-center gap-3 bg-[#140b21] px-3 py-1.5 rounded-lg border border-purple-500/30 font-mono text-xs text-emerald-400">
                  {item.stats.atk && <span>⚔️ Атака: +{item.stats.atk}</span>}
                  {item.stats.def && <span>🛡️ Защита: +{item.stats.def}</span>}
                  {item.stats.hp && <span>❤️ ОЗ: +{item.stats.hp}</span>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
