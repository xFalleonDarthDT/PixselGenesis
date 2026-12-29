import React from 'react';
import { Item } from '../types';
import { RARITY_META } from '../game/rarity';
import { computeEquipmentBonuses } from '../game/combat';
import { soundManager } from '../utils/audio';
import { ItemSprite, PixelBackpack, PixelChest } from './PixelArt';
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

  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#2a4365] pb-3">
        <div className="flex items-center gap-3">
          <PixelBackpack size={30} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Сумка и аксессуары
            </h2>
            <p className="text-xs text-sky-200/85">
              Надевайте оружие, броню и амулеты — бонус действует сразу на весь отряд!
            </p>
          </div>
        </div>
        <div className="frost-panel bg-[#132236] px-4 py-1.5 flex flex-wrap items-center gap-2.5 text-xs font-bold tabular-nums">
          <span className="text-amber-300">+{bonus.atk} АТК</span>
          <span className="text-sky-300">+{bonus.def} ЗАЩ</span>
          <span className="text-emerald-300">+{bonus.hp} ОЗ</span>
          {bonus.atkPct > 0 && <span className="text-yellow-300">+{bonus.atkPct}% АТК</span>}
          {bonus.critPct > 0 && <span className="text-rose-300">+{bonus.critPct}% Крит</span>}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="frost-panel bg-[#122033] py-14 px-6 flex flex-col items-center justify-center text-center gap-3">
          <PixelChest variant="accessory" size={88} />
          <h3 className="font-heading font-bold text-2xl text-white">Сумка пока пуста</h3>
          <p className="text-xs text-sky-200/80 max-w-sm">
            Зарабатывай алмазы в боях и открывай Сундук Аксессуаров в Магазине, чтобы найти оружие и реликвии!
          </p>
          <button
            onClick={onOpenShopAccessories}
            className="frost-btn bg-purple-600 px-5 py-2 text-xs font-bold text-white cursor-pointer mt-1"
          >
            Перейти в Магазин
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const r = RARITY_META[item.rarity];
            return (
              <div
                key={item.id}
                className={`${r.bgCardClass} border-2 ${r.borderClass} p-4 flex flex-col gap-3`}
                style={item.equipped ? { boxShadow: r.glowShadow } : undefined}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-16 h-16 bg-[#08101c] border-2 ${r.borderClass} flex items-center justify-center shrink-0`}>
                    <ItemSprite spriteKey={item.spriteKey} name={item.name} size={48} />
                  </div>
                  <div className="min-w-0">
                    <span className={`text-[9px] font-bold border px-1.5 py-0.5 ${r.badgeClass}`}>
                      {r.label}
                    </span>
                    <h3 className="font-heading font-bold text-lg text-white leading-tight truncate mt-1">
                      {item.name}
                    </h3>
                    <div className="text-xs font-pixel text-amber-200 mt-0.5 tabular-nums">
                      x{item.count}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-sky-100/80 leading-relaxed">{item.description}</p>

                {(item.stats.atk || item.stats.def || item.stats.hp || item.stats.atkPct || item.stats.critPct) && (
                  <div className="flex flex-wrap gap-2 text-xs font-bold tabular-nums pt-2 border-t border-white/10">
                    {item.stats.atk && <span className="text-amber-300">+{item.stats.atk} АТК</span>}
                    {item.stats.def && <span className="text-sky-300">+{item.stats.def} ЗАЩ</span>}
                    {item.stats.hp && <span className="text-emerald-300">+{item.stats.hp} ОЗ</span>}
                    {item.stats.atkPct && <span className="text-yellow-300">+{item.stats.atkPct}% АТК</span>}
                    {item.stats.critPct && <span className="text-rose-300">+{item.stats.critPct}% Крит</span>}
                  </div>
                )}

                <button
                  onClick={() => {
                    soundManager.playClick();
                    onToggleEquip(item.id);
                  }}
                  className={`frost-btn mt-auto py-2 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    item.equipped ? 'bg-[#15803d] text-white' : 'bg-[#0284c7] text-white'
                  }`}
                >
                  {item.equipped && <Check className="w-3.5 h-3.5" />}
                  <span>{item.equipped ? 'Надето' : 'Надеть'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
