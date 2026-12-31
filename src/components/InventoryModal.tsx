import React, { useState } from 'react';
import { Item } from '../types';
import { RARITY_META } from '../game/rarity';
import { computeEquipmentBonuses } from '../game/combat';
import { soundManager } from '../utils/audio';
import { ItemSprite, PixelBackpack, PixelChest } from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';
import { Check } from 'lucide-react';

interface InventoryModalProps {
  items: Item[];
  onToggleEquip: (itemId: string) => void;
  onOpenShopAccessories: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  items,
  onToggleEquip,
  onOpenShopAccessories,
}) => {
  const bonus = computeEquipmentBonuses(items);
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? '');
  const selectedItem = items.find((it) => it.id === selectedId) ?? items[0];
  const selMeta = selectedItem ? RARITY_META[selectedItem.rarity] : RARITY_META.common;

  return (
    <ScreenBackdrop theme="armory" className="p-2 lg:p-5 overflow-y-auto gap-2 lg:gap-3.5">
      <div className="frost-panel bg-[#141722]/90 px-3 lg:px-4 py-2 lg:py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 lg:gap-3">
          <PixelBackpack size={22} />
          <div>
            <h2 className="font-heading font-bold text-sm lg:text-xl text-white pixel-text-shadow leading-tight">
              Сумка и аксессуары
            </h2>
            <p className="hidden lg:block text-[11px] text-slate-200">
              Нажмите на любой предмет, чтобы посмотреть бонусы и экипировать его справа.
            </p>
          </div>
        </div>
        <div className="frost-panel bg-[#1a1e2b] px-2 lg:px-4 py-1 lg:py-1.5 flex flex-wrap items-center gap-1.5 lg:gap-2.5 text-[10px] lg:text-xs font-bold tabular-nums">
          <span className="text-amber-300">+{bonus.atk} АТК</span>
          <span className="text-sky-200">+{bonus.def} ЗАЩ</span>
          <span className="text-emerald-300">+{bonus.hp} ХП</span>
          {bonus.atkPct > 0 && <span className="text-yellow-300">+{bonus.atkPct}% АТК</span>}
          {bonus.critPct > 0 && <span className="text-rose-300">+{bonus.critPct}% Крит</span>}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="frost-panel bg-[#151824]/90 py-6 lg:py-14 px-4 lg:px-6 flex flex-col items-center justify-center text-center gap-2 lg:gap-3">
          <PixelChest variant="accessory" size={64} />
          <h3 className="font-heading font-bold text-lg lg:text-2xl text-white">Сумка пока пуста</h3>
          <p className="text-[11px] lg:text-xs text-slate-200 max-w-sm">
            Зарабатывай алмазы в боях и открывай Сундук Аксессуаров в Призыве, чтобы найти оружие и реликвии!
          </p>
          <button
            onClick={onOpenShopAccessories}
            className="frost-btn bg-purple-600 px-4 lg:px-5 py-1.5 lg:py-2 text-xs font-bold text-white cursor-pointer mt-1"
          >
            Перейти в Призыв
          </button>
        </div>
      ) : (
        <div className="flex flex-row gap-2 lg:gap-5 items-start">
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-1.5 lg:gap-3.5 min-w-0">
            {items.map((item) => {
              const r = RARITY_META[item.rarity];
              const isSelected = selectedItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedId(item.id);
                  }}
                  className={`${r.bgCardClass} border-2 ${
                    isSelected ? 'border-white ring-2 ring-sky-300/65' : r.borderClass
                  } p-2 lg:p-4 flex flex-col gap-1.5 lg:gap-3 text-left cursor-pointer transition-all hover:brightness-110`}
                  style={item.equipped ? { boxShadow: r.glowShadow } : undefined}
                >
                  <div className="flex items-center gap-2 lg:gap-3">
                    <div className={`w-11 h-11 lg:w-16 lg:h-16 bg-[#0e1118] border-2 ${r.borderClass} flex items-center justify-center shrink-0`}>
                      <ItemSprite spriteKey={item.spriteKey} name={item.name} size={44} className="!w-8 !h-8 lg:!w-12 lg:!h-12" />
                    </div>
                    <div className="min-w-0">
                      <span className={`text-[8px] lg:text-[9px] font-bold border px-1 lg:px-1.5 py-0.5 ${r.badgeClass}`}>
                        {r.label}
                      </span>
                      <h3 className="font-heading font-bold text-xs lg:text-lg text-white leading-tight truncate mt-0.5 lg:mt-1">
                        {item.name}
                      </h3>
                      <div className="text-[9px] lg:text-xs font-pixel text-amber-200 mt-0.5 tabular-nums">
                        x{item.count} {item.equipped ? '· Надето' : ''}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedItem && (
            <aside className="w-[210px] lg:w-[330px] shrink-0 frost-panel bg-[#151824]/92 p-2.5 lg:p-4 flex flex-col gap-2 lg:gap-3.5">
              <div className="flex items-center justify-between border-b border-[#3d4658] pb-1.5 lg:pb-2">
                <span className={`text-[9px] lg:text-[10px] font-bold border px-1.5 lg:px-2 py-0.5 ${selMeta.badgeClass}`}>
                  {selMeta.label}
                </span>
                <span className="font-pixel text-[9px] lg:text-[10px] text-amber-200 tabular-nums">
                  x{selectedItem.count}
                </span>
              </div>

              <div className={`h-20 lg:h-36 bg-[#0e1118] border-2 ${selMeta.borderClass} flex items-center justify-center`}>
                <div className="animate-idle-hover">
                  <ItemSprite spriteKey={selectedItem.spriteKey} name={selectedItem.name} size={86} className="!w-14 !h-14 lg:!w-[86px] lg:!h-[86px]" />
                </div>
              </div>

              <div>
                <h3 className="font-heading font-bold text-sm lg:text-2xl text-white leading-tight">
                  {selectedItem.name}
                </h3>
                <p className="text-[10px] lg:text-xs text-slate-200/90 mt-0.5 lg:mt-1 leading-snug lg:leading-relaxed">
                  {selectedItem.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1 lg:gap-2 text-[10px] lg:text-xs font-bold tabular-nums">
                {selectedItem.stats.atk && (
                  <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-amber-300">
                    +{selectedItem.stats.atk} АТК
                  </div>
                )}
                {selectedItem.stats.def && (
                  <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-sky-200">
                    +{selectedItem.stats.def} ЗАЩ
                  </div>
                )}
                {selectedItem.stats.hp && (
                  <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-emerald-300">
                    +{selectedItem.stats.hp} ХП
                  </div>
                )}
                {selectedItem.stats.atkPct && (
                  <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-yellow-300">
                    +{selectedItem.stats.atkPct}% АТК
                  </div>
                )}
                {selectedItem.stats.critPct && (
                  <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-rose-300">
                    +{selectedItem.stats.critPct}% Крит
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  soundManager.playClick();
                  onToggleEquip(selectedItem.id);
                }}
                className={`frost-btn w-full py-1.5 lg:py-2.5 text-[11px] lg:text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  selectedItem.equipped ? 'bg-[#16a34a] text-white' : 'bg-[#0284c7] text-white'
                }`}
              >
                {selectedItem.equipped && <Check className="w-3.5 h-3.5" />}
                <span>{selectedItem.equipped ? 'Снять с отряда' : 'Надеть на отряд'}</span>
              </button>
            </aside>
          )}
        </div>
      )}
    </ScreenBackdrop>
  );
};
