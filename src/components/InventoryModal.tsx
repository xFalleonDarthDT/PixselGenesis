import React, { useState } from 'react';
import { Item } from '../types';
import { RARITY_META } from '../game/rarity';
import { MAX_EQUIPPED_ACCESSORIES, computeEquipmentBonuses } from '../game/combat';
import { RELIC_ABILITY_ART_MAP } from '../assets/sprites';
import { soundManager } from '../utils/audio';
import { ItemSprite, PixelBackpack, PixelChest } from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';
import { RELIC_ABILITY_META, useI18n } from '../i18n';
import { AlertCircle, Check, Sparkles } from 'lucide-react';

interface InventoryModalProps {
  items: Item[];
  onToggleEquip: (itemId: string) => boolean;
  onOpenShopAccessories: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  items,
  onToggleEquip,
  onOpenShopAccessories,
}) => {
  const { locale, t } = useI18n();
  const bonus = computeEquipmentBonuses(items);
  const equippedItems = items.filter((it) => it.equipped).slice(0, MAX_EQUIPPED_ACCESSORIES);
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? '');
  const [limitToast, setLimitToast] = useState<string | null>(null);
  const selectedItem = items.find((it) => it.id === selectedId) ?? items[0];
  const selMeta = selectedItem ? RARITY_META[selectedItem.rarity] : RARITY_META.common;
  const selAbility = selectedItem ? RELIC_ABILITY_META[selectedItem.id] : undefined;
  const selAbilityArt = selectedItem
    ? RELIC_ABILITY_ART_MAP[selectedItem.id as keyof typeof RELIC_ABILITY_ART_MAP]
    : undefined;

  const handleToggle = (itemId: string) => {
    const ok = onToggleEquip(itemId);
    if (!ok) {
      setLimitToast(t.inv_limit_reached);
      window.setTimeout(() => setLimitToast((cur) => (cur === t.inv_limit_reached ? null : cur)), 2800);
    } else {
      setLimitToast(null);
    }
  };

  return (
    <ScreenBackdrop theme="armory" className="p-2 lg:p-5 overflow-y-auto gap-2 lg:gap-3.5">
      {/* Header */}
      <div className="frost-panel bg-[#141722]/90 px-3 lg:px-4 py-2 lg:py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 lg:gap-3">
          <PixelBackpack size={22} />
          <div>
            <h2 className="font-heading font-bold text-sm lg:text-xl text-white pixel-text-shadow leading-tight">
              {t.inv_title}
            </h2>
            <p className="hidden lg:block text-[11px] text-slate-200">{t.inv_subtitle}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
          <div className="px-2.5 py-1 bg-[#1e293b] border border-amber-400/70 font-pixel text-[9px] lg:text-[10px] text-amber-200 tabular-nums">
            {t.inv_equipped_count}: {equippedItems.length}/{MAX_EQUIPPED_ACCESSORIES}
          </div>
          <div className="frost-panel bg-[#1a1e2b] px-2 lg:px-4 py-1 lg:py-1.5 flex flex-wrap items-center gap-1.5 lg:gap-2.5 text-[10px] lg:text-xs font-bold tabular-nums">
            <span className="text-amber-300">+{bonus.atk} {t.inv_stat_atk}</span>
            <span className="text-sky-200">+{bonus.def} {t.inv_stat_def}</span>
            <span className="text-emerald-300">+{bonus.hp} {t.inv_stat_hp}</span>
            {bonus.atkPct > 0 && <span className="text-yellow-300">+{bonus.atkPct}% {t.inv_stat_atk}</span>}
            {bonus.critPct > 0 && <span className="text-rose-300">+{bonus.critPct}% {t.inv_stat_crit}</span>}
          </div>
        </div>
      </div>

      {/* Limit Alert Banner */}
      {limitToast && (
        <div className="flex items-center gap-2 px-3 py-2 bg-rose-950/95 border-2 border-rose-400 text-rose-100 text-xs font-bold">
          <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
          <span>{limitToast}</span>
        </div>
      )}

      {/* 3 Active Accessory Slots Bar */}
      <div className="frost-panel bg-[#121625]/92 p-2 lg:p-3 flex flex-col gap-1.5">
        <div className="text-[10px] lg:text-xs font-heading font-bold text-amber-200 uppercase tracking-wide">
          {t.inv_slots_title}
        </div>
        <div className="grid grid-cols-3 gap-1.5 lg:gap-3">
          {[0, 1, 2].map((slotIdx) => {
            const slotItem = equippedItems[slotIdx];
            if (!slotItem) {
              return (
                <div
                  key={`empty-${slotIdx}`}
                  className="h-14 lg:h-18 border-2 border-dashed border-[#4b5b7d] bg-[#0a0f1c]/70 flex items-center justify-center text-[9px] lg:text-xs text-slate-400 font-semibold px-2 text-center"
                >
                  {slotIdx + 1}. {t.inv_slot_empty}
                </div>
              );
            }
            const r = RARITY_META[slotItem.rarity];
            const abilityArt =
              RELIC_ABILITY_ART_MAP[slotItem.id as keyof typeof RELIC_ABILITY_ART_MAP];
            return (
              <button
                key={slotItem.id}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSelectedId(slotItem.id);
                }}
                className={`${r.bgCardClass} border-2 ${r.borderClass} h-14 lg:h-18 px-1.5 lg:px-3 flex items-center gap-1.5 lg:gap-2.5 text-left cursor-pointer hover:brightness-110`}
                style={{ boxShadow: r.glowShadow }}
              >
                <ItemSprite
                  spriteKey={slotItem.spriteKey}
                  name={slotItem.name}
                  size={40}
                  className="!w-8 !h-8 lg:!w-11 lg:!h-11 shrink-0"
                />
                <div className="min-w-0 flex-1 hidden sm:block">
                  <div className="font-heading font-bold text-[10px] lg:text-xs text-white truncate">
                    {slotItem.name}
                  </div>
                  <div className="text-[8px] lg:text-[10px] text-amber-200/90 truncate">
                    {RELIC_ABILITY_META[slotItem.id]
                      ? locale === 'en'
                        ? RELIC_ABILITY_META[slotItem.id].nameEn
                        : RELIC_ABILITY_META[slotItem.id].nameRu
                      : ''}
                  </div>
                </div>
                {abilityArt && (
                  <img
                    src={abilityArt}
                    alt=""
                    aria-hidden="true"
                    loading="eager"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 lg:w-10 lg:h-10 object-contain pixelated shrink-0"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="frost-panel bg-[#151824]/90 py-6 lg:py-14 px-4 lg:px-6 flex flex-col items-center justify-center text-center gap-2 lg:gap-3">
          <PixelChest variant="accessory" size={64} />
          <h3 className="font-heading font-bold text-lg lg:text-2xl text-white">{t.inv_empty_title}</h3>
          <p className="text-[11px] lg:text-xs text-slate-200 max-w-sm">{t.inv_empty_desc}</p>
          <button
            onClick={onOpenShopAccessories}
            className="frost-btn bg-purple-600 px-4 lg:px-5 py-1.5 lg:py-2 text-xs font-bold text-white cursor-pointer mt-1"
          >
            {t.inv_go_summon}
          </button>
        </div>
      ) : (
        <div className="flex flex-row gap-2 lg:gap-5 items-start">
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-1.5 lg:gap-3.5 min-w-0">
            {items.map((item) => {
              const r = RARITY_META[item.rarity];
              const isSelected = selectedItem?.id === item.id;
              const ab = RELIC_ABILITY_META[item.id];
              const abArt = RELIC_ABILITY_ART_MAP[item.id as keyof typeof RELIC_ABILITY_ART_MAP];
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
                  } p-2 lg:p-3.5 flex flex-col gap-1.5 lg:gap-2.5 text-left cursor-pointer transition-all hover:brightness-110`}
                  style={item.equipped ? { boxShadow: r.glowShadow } : undefined}
                >
                  <div className="flex items-center gap-2 lg:gap-3">
                    <div className="w-11 h-11 lg:w-14 lg:h-14 flex items-center justify-center shrink-0">
                      <ItemSprite
                        spriteKey={item.spriteKey}
                        name={item.name}
                        size={48}
                        className="!w-10 !h-10 lg:!w-13 lg:!h-13 drop-shadow-[0_4px_8px_rgba(0,0,0,0.75)]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className={`text-[8px] lg:text-[9px] font-bold border px-1 lg:px-1.5 py-0.5 ${r.badgeClass}`}>
                        {r.label}
                      </span>
                      <h3 className="font-heading font-bold text-xs lg:text-base text-white leading-tight truncate mt-0.5 lg:mt-1">
                        {item.name}
                      </h3>
                      <div className="text-[9px] lg:text-[11px] font-pixel text-amber-200 mt-0.5 tabular-nums">
                        x{item.count} {item.equipped ? `· ${t.inv_equipped_tag}` : ''}
                      </div>
                    </div>
                  </div>
                  {ab && abArt && (
                    <div className="flex items-center gap-1.5 bg-[#090d1a]/80 border border-white/15 px-1.5 py-1">
                      <img
                        src={abArt}
                        alt=""
                        aria-hidden="true"
                        loading="eager"
                        decoding="sync"
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 lg:w-8 lg:h-8 object-contain pixelated shrink-0"
                      />
                      <span className="text-[9px] lg:text-[11px] font-semibold text-cyan-200 truncate">
                        {locale === 'en' ? ab.nameEn : ab.nameRu}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {selectedItem && (
            <aside className="w-[215px] lg:w-[340px] shrink-0 frost-panel bg-[#151824]/92 p-2.5 lg:p-4 flex flex-col gap-2 lg:gap-3">
              <div className="flex items-center justify-between border-b border-[#3d4658] pb-1.5 lg:pb-2">
                <span className={`text-[9px] lg:text-[10px] font-bold border px-1.5 lg:px-2 py-0.5 ${selMeta.badgeClass}`}>
                  {selMeta.label}
                </span>
                <span className="font-pixel text-[9px] lg:text-[10px] text-amber-200 tabular-nums">
                  x{selectedItem.count}
                </span>
              </div>

              <div className="h-20 lg:h-32 flex items-center justify-center gap-3">
                <div className="animate-idle-hover">
                  <ItemSprite
                    spriteKey={selectedItem.spriteKey}
                    name={selectedItem.name}
                    size={88}
                    className="!w-16 !h-16 lg:!w-22 lg:!h-22 drop-shadow-[0_6px_12px_rgba(0,0,0,0.8)]"
                  />
                </div>
                {selAbilityArt && (
                  <img
                    src={selAbilityArt}
                    alt={selAbility ? (locale === 'en' ? selAbility.nameEn : selAbility.nameRu) : ''}
                    loading="eager"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 lg:w-24 lg:h-24 object-contain pixelated shrink-0"
                  />
                )}
              </div>

              <div>
                <h3 className="font-heading font-bold text-sm lg:text-2xl text-white leading-tight">
                  {selectedItem.name}
                </h3>
                <p className="text-[10px] lg:text-xs text-slate-200/90 mt-0.5 lg:mt-1 leading-snug">
                  {selectedItem.description}
                </p>
              </div>

              {/* Upgraded 256x256 Relic Ability Card */}
              {selAbility && selAbilityArt && (
                <div className="bg-[#0b1326] border-2 border-cyan-400/65 p-2 lg:p-2.5 flex items-center gap-2.5">
                  <img
                    src={selAbilityArt}
                    alt=""
                    aria-hidden="true"
                    loading="eager"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 lg:w-16 lg:h-16 object-contain pixelated shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-[9px] lg:text-[11px] font-heading font-bold text-cyan-200">
                      <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                      <span className="truncate">
                        {locale === 'en' ? selAbility.nameEn : selAbility.nameRu}
                      </span>
                    </div>
                    <p className="text-[8.5px] lg:text-[10.5px] text-sky-100/90 mt-0.5 leading-snug">
                      {locale === 'en' ? selAbility.descEn : selAbility.descRu}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-1 lg:gap-2 text-[10px] lg:text-xs font-bold tabular-nums">
                {selectedItem.stats.atk && (
                  <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-amber-300">
                    +{selectedItem.stats.atk} {t.inv_stat_atk}
                  </div>
                )}
                {selectedItem.stats.def && (
                  <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-sky-200">
                    +{selectedItem.stats.def} {t.inv_stat_def}
                  </div>
                )}
                {selectedItem.stats.hp && (
                  <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-emerald-300">
                    +{selectedItem.stats.hp} {t.inv_stat_hp}
                  </div>
                )}
                {selectedItem.stats.atkPct && (
                  <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-yellow-300">
                    +{selectedItem.stats.atkPct}% {t.inv_stat_atk}
                  </div>
                )}
                {selectedItem.stats.critPct && (
                  <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-rose-300">
                    +{selectedItem.stats.critPct}% {t.inv_stat_crit}
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  soundManager.playClick();
                  handleToggle(selectedItem.id);
                }}
                className={`frost-btn w-full py-1.5 lg:py-2.5 text-[11px] lg:text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  selectedItem.equipped
                    ? 'bg-[#16a34a] text-white'
                    : equippedItems.length >= MAX_EQUIPPED_ACCESSORIES
                      ? 'bg-[#334155] text-amber-200 border-amber-400/60'
                      : 'bg-[#0284c7] text-white'
                }`}
              >
                {selectedItem.equipped && <Check className="w-3.5 h-3.5" />}
                <span>{selectedItem.equipped ? t.inv_unequip : t.inv_equip}</span>
              </button>
            </aside>
          )}
        </div>
      )}
    </ScreenBackdrop>
  );
};
