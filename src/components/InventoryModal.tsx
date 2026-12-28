import React from 'react';
import { Item } from '../types';
import {
  ItemSprite,
  PixelBackpack,
  PixelSword,
  PixelShield,
  PixelHeart,
} from './PixelArt';

interface InventoryModalProps {
  items: Item[];
}

const RARITY_STYLES: Record<Item['rarity'], string> = {
  common: 'text-slate-300',
  rare: 'text-cyan-300',
  epic: 'text-purple-300',
  legendary: 'text-amber-300',
};

export const InventoryModal: React.FC<InventoryModalProps> = ({ items }) => {
  return (
    <div className="flex-1 bg-[#140a21] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex items-center gap-3 border-b-4 border-[#2f1d4d] pb-3">
        <PixelBackpack size={30} />
        <div>
          <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
            Сумка инвентаря
          </h2>
          <p className="text-xs text-purple-200">
            Снаряжение, клинки, броня и редкие кристаллы пробуждения.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="pixel-panel-purple bg-[#1f1234] p-4 flex items-start gap-4"
          >
            <div className="w-16 h-16 bg-[#140a21] border-2 border-[#0b0514] flex items-center justify-center shrink-0">
              <ItemSprite spriteKey={item.spriteKey} name={item.name} size={52} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading font-bold text-base text-white truncate">
                  {item.name}
                </span>
                <span className="font-pixel text-[10px] text-amber-300 bg-[#140a21] px-2 py-0.5 border border-[#4a3173] tabular-nums shrink-0">
                  x{item.count}
                </span>
              </div>
              <div className={`text-[11px] font-bold mt-0.5 uppercase ${RARITY_STYLES[item.rarity]}`}>
                {item.type} · {item.rarity}
              </div>
              <p className="text-xs text-purple-100 mt-2 leading-relaxed">
                {item.description}
              </p>

              {Object.keys(item.stats).length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-3 bg-[#140a21] px-3 py-1.5 border border-[#3b2560] text-xs font-bold text-emerald-300 tabular-nums">
                  {item.stats.atk && (
                    <span className="flex items-center gap-1">
                      <PixelSword size={13} /> +{item.stats.atk}
                    </span>
                  )}
                  {item.stats.def && (
                    <span className="flex items-center gap-1">
                      <PixelShield size={13} /> +{item.stats.def}
                    </span>
                  )}
                  {item.stats.hp && (
                    <span className="flex items-center gap-1">
                      <PixelHeart size={13} /> +{item.stats.hp}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
