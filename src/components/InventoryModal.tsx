import React from 'react';
import { Item } from '../types';
import { ItemSprite, PixelBackpack } from './PixelArt';

interface InventoryModalProps {
  items: Item[];
}

const RARITY_STYLES: Record<Item['rarity'], { border: string; label: string; text: string }> = {
  common: { border: 'border-[#475569]', label: 'Обычный', text: 'text-slate-300' },
  rare: { border: 'border-sky-400', label: 'Редкий', text: 'text-sky-300' },
  epic: { border: 'border-cyan-300', label: 'Эпический', text: 'text-cyan-200' },
  legendary: { border: 'border-amber-400', label: 'Легендарный', text: 'text-amber-300' },
};

export const InventoryModal: React.FC<InventoryModalProps> = ({ items }) => {
  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex items-center gap-3 border-b-2 border-[#2a4365] pb-3">
        <PixelBackpack size={30} />
        <div>
          <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
            Сумка и снаряжение
          </h2>
          <p className="text-xs text-sky-200/85">
            Реликвии северного похода, броня и кристаллы сияния.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => {
          const r = RARITY_STYLES[item.rarity];
          return (
            <div
              key={item.id}
              className={`bg-[#122033] border-2 ${r.border} p-4 flex flex-col gap-3`}
            >
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-[#08101c] border-2 border-[#2d4a6e] flex items-center justify-center shrink-0">
                  <ItemSprite spriteKey={item.spriteKey} name={item.name} size={48} />
                </div>
                <div className="min-w-0">
                  <div className={`text-[10px] font-bold uppercase ${r.text}`}>{r.label}</div>
                  <h3 className="font-heading font-bold text-lg text-white leading-tight truncate">
                    {item.name}
                  </h3>
                  <div className="text-xs font-pixel text-amber-200 mt-1 tabular-nums">
                    x{item.count}
                  </div>
                </div>
              </div>

              <p className="text-xs text-sky-100/80 leading-relaxed">{item.description}</p>

              {(item.stats.atk || item.stats.def || item.stats.hp) && (
                <div className="flex flex-wrap gap-2 text-xs font-bold tabular-nums pt-2 border-t border-[#243b57]">
                  {item.stats.atk && <span className="text-amber-300">+{item.stats.atk} АТК</span>}
                  {item.stats.def && <span className="text-sky-300">+{item.stats.def} ЗАЩ</span>}
                  {item.stats.hp && <span className="text-emerald-300">+{item.stats.hp} ОЗ</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
