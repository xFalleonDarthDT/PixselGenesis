import React, { useState } from 'react';
import { Pet } from '../types';
import { RARITY_META } from '../game/rarity';
import { soundManager } from '../utils/audio';
import { PetSprite, PixelEgg, PixelLightningVfx } from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';
import { BG_DIVINE_DRAGON_STORM } from '../assets/sprites';
import { CheckCircle2, Flame, Lock, Shield, Sparkles, Zap } from 'lucide-react';

interface PetsModalProps {
  pets: Pet[];
  onOpenShopPets: () => void;
}

const SPARKLE_POSITIONS = [
  { left: '5%', top: '16%', delay: '0s', size: 'w-2.5 h-2.5 bg-cyan-200' },
  { left: '16%', top: '80%', delay: '0.7s', size: 'w-2 h-2 bg-rose-300' },
  { left: '29%', top: '10%', delay: '1.2s', size: 'w-2 h-2 bg-amber-300' },
  { left: '44%', top: '84%', delay: '0.4s', size: 'w-2.5 h-2.5 bg-emerald-300' },
  { left: '65%', top: '12%', delay: '0.9s', size: 'w-2 h-2 bg-violet-300' },
  { left: '88%', top: '18%', delay: '1.5s', size: 'w-2.5 h-2.5 bg-cyan-100' },
  { left: '94%', top: '76%', delay: '0.2s', size: 'w-2 h-2 bg-amber-200' },
];

export const PetsModal: React.FC<PetsModalProps> = ({ pets, onOpenShopPets }) => {
  const divinePets = pets.filter((p) => p.rarity === 'divine');
  const otherPets = pets.filter((p) => p.rarity !== 'divine');
  const [selectedId, setSelectedId] = useState<string>(
    otherPets[0]?.id ?? divinePets[0]?.id ?? ''
  );

  const selectedPet = pets.find((p) => p.id === selectedId) ?? divinePets[0] ?? pets[0];
  const selectedMeta = selectedPet ? RARITY_META[selectedPet.rarity] : RARITY_META.common;
  const unlockedCount = pets.filter((p) => p.unlocked).length;

  return (
    <ScreenBackdrop theme="sanctuary" className="p-1.5 lg:p-4 overflow-y-auto gap-2 lg:gap-3">
      {/* Header */}
      <div className="frost-panel bg-[#141722]/86 px-2.5 lg:px-3 py-1.5 lg:py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PixelEgg size={22} />
          <div>
            <h2 className="font-heading font-bold text-sm lg:text-xl text-white pixel-text-shadow leading-tight">
              Питомцы ({unlockedCount}/{pets.length})
            </h2>
            <p className="hidden lg:block text-[11px] text-slate-200">
              Нажмите на любого питомца, чтобы открыть его способности и характеристики справа.
            </p>
          </div>
        </div>
        <button
          onClick={onOpenShopPets}
          className="frost-btn bg-emerald-600 px-2.5 lg:px-3 py-1 lg:py-1.5 text-[11px] lg:text-xs font-bold text-white cursor-pointer"
        >
          Сундук питомцев
        </button>
      </div>

      {/* Massive Wide & Tall RGB-Rainbow Animated Storm Dragon Showcase */}
      {divinePets.map((pet) => {
        const rm = RARITY_META[pet.rarity];
        const isSelected = selectedPet?.id === pet.id;
        return (
          <div
            key={pet.id}
            onClick={() => {
              soundManager.playClick();
              setSelectedId(pet.id);
            }}
            className={`divine-card cursor-pointer transition-transform ${
              isSelected ? 'ring-2 ring-white/40' : ''
            }`}
          >
            <div className="divine-card-inner min-h-[155px] lg:min-h-[285px] p-2.5 lg:p-4 flex flex-row items-center gap-2.5 lg:gap-5">
              {/* Custom celestial storm ruins backdrop + living atmospheric drift */}
              <img
                src={BG_DIVINE_DRAGON_STORM}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center animate-bg-storm-drift pointer-events-none brightness-125 contrast-105 saturate-125"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(5,10,24,0) 0%, rgba(5,10,24,0.16) 55%, rgba(5,10,24,0.3) 100%)',
                }}
              />

              <div className="divine-prism-shimmer" />
              <div className="divine-shine" />

              <svg
                viewBox="0 0 1000 420"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <g className="animate-storm-flash">
                  <path
                    d="M90 10 L122 92 L102 98 L144 198 L116 202 L166 310 L132 204 L154 200 L118 104 L138 98 Z"
                    fill="#e0f2fe"
                    opacity="0.72"
                  />
                  <path
                    d="M350 8 L328 84 L352 88 L314 188 L344 192 L308 294 L336 196 L310 192 L338 92 L316 88 Z"
                    fill="#ffffff"
                    opacity="0.6"
                  />
                </g>
              </svg>

              {SPARKLE_POSITIONS.map((sp, i) => (
                <div
                  key={i}
                  className={`divine-sparkle ${sp.size}`}
                  style={{ left: sp.left, top: sp.top, animationDelay: sp.delay }}
                />
              ))}

              {/* Giant Living Animated Dragon Stage */}
              <div className="relative flex items-center justify-center w-28 lg:w-[240px] h-28 lg:h-[235px] shrink-0">
                <div className="divine-aura absolute inset-2 rounded-full pointer-events-none" />
                <svg
                  viewBox="0 0 240 240"
                  className="absolute w-28 h-28 lg:w-56 lg:h-56 pointer-events-none animate-rune-spin opacity-75"
                  aria-hidden="true"
                >
                  <circle cx="120" cy="120" r="106" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="8 6" />
                  <circle cx="120" cy="120" r="84" fill="none" stroke="#fde047" strokeWidth="1.2" strokeDasharray="4 8" />
                  <polygon points="120,14 212,174 28,174" fill="none" stroke="#f472b6" strokeWidth="1.4" />
                  <polygon points="120,226 212,66 28,66" fill="none" stroke="#6ee7b7" strokeWidth="1.4" />
                </svg>

                <div className="hidden lg:block absolute left-0 top-4 opacity-85 animate-storm-flash pointer-events-none">
                  <PixelLightningVfx size={34} />
                </div>
                <div className="hidden lg:block absolute right-1 bottom-4 opacity-85 animate-storm-flash pointer-events-none" style={{ animationDelay: '1.6s' }}>
                  <PixelLightningVfx size={30} />
                </div>

                <div className="relative z-10 animate-dragon-soar">
                  <PetSprite spriteKey={pet.spriteKey} name={pet.name} size={184} className="!w-24 !h-24 lg:!w-[184px] lg:!h-[184px]" />
                </div>
              </div>

              {/* Right Content: RGB Title, Structured Square Traits & Lore */}
              <div className="relative z-10 flex-1 flex flex-col gap-1.5 lg:gap-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-1.5 lg:gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
                    <span className={`text-[8px] lg:text-[9px] tracking-wider font-extrabold border px-1.5 lg:px-2 py-0.5 ${rm.badgeClass}`}>
                      {rm.label.toUpperCase()}
                    </span>
                    <span className="text-[9px] lg:text-[11px] font-bold text-cyan-100 bg-[#060f20]/80 border border-cyan-300/40 px-1.5 lg:px-2 py-0.5 tabular-nums">
                      0.1%
                    </span>
                  </div>
                  {pet.unlocked ? (
                    <span className="font-pixel text-[8px] lg:text-[9px] text-emerald-300 border border-emerald-400/60 bg-emerald-950/60 px-2 py-0.5 lg:py-1">
                      АКТИВЕН · {pet.shards}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[9px] lg:text-[11px] font-bold text-slate-200 border border-white/25 bg-[#060c18]/80 px-2 py-0.5 lg:py-1">
                      <Lock className="w-3 h-3 text-cyan-200" />
                      <span>Закрыт</span>
                    </span>
                  )}
                </div>

                <h3 className="font-heading font-bold text-base lg:text-3xl rgb-rainbow-text drop-shadow-[0_2px_0_rgba(5,10,20,0.95)] leading-none">
                  {pet.name}
                </h3>

                {/* Ability + Fury Square Tiles */}
                <div className="grid grid-cols-2 gap-1.5 lg:gap-2">
                  <div className="border border-cyan-400/60 lg:border-2 bg-[#071124]/88 p-1.5 lg:p-2.5 flex flex-col gap-0.5 lg:gap-1">
                    <div className="flex items-center gap-1 text-[10px] lg:text-[11px] font-heading font-bold text-cyan-200">
                      <Zap className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-amber-300 shrink-0" />
                      <span>{pet.abilityName}</span>
                    </div>
                    <p className="text-[9px] lg:text-[11px] text-sky-100/90 leading-snug line-clamp-2 lg:line-clamp-none">
                      {pet.abilityDescription}
                    </p>
                  </div>

                  <div className="border border-rose-400/60 lg:border-2 bg-[#1a0b1e]/88 p-1.5 lg:p-2.5 flex flex-col gap-0.5 lg:gap-1">
                    <div className="flex items-center gap-1 text-[10px] lg:text-[11px] font-heading font-bold text-rose-200">
                      <Flame className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-rose-400 shrink-0" />
                      <span>Ярость (&lt;30% ХП)</span>
                    </div>
                    <p className="text-[9px] lg:text-[11px] text-rose-100/90 leading-snug line-clamp-2 lg:line-clamp-none">
                      {pet.rageDescription}
                    </p>
                  </div>
                </div>

                {/* Description Square */}
                <div className="hidden lg:flex border border-white/20 bg-[#060f20]/85 p-2.5 flex-col gap-0.5">
                  <span className="text-[10px] font-heading font-bold text-amber-200">
                    Описание и костяные крылья
                  </span>
                  <p className="text-[11px] text-slate-200/90 leading-snug">
                    {pet.loreDescription}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {pet.unlocked ? (
                    <div className="inline-flex items-center gap-1.5 text-emerald-300 text-[10px] lg:text-xs font-bold bg-emerald-950/60 border border-emerald-400/60 px-2.5 lg:px-4 py-1 lg:py-2">
                      <CheckCircle2 className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                      <span>Активен — небесная буря сражается с отрядом</span>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenShopPets();
                      }}
                      className="frost-btn bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 px-3 lg:px-5 py-1.5 lg:py-2.5 text-[10px] lg:text-xs font-bold text-white cursor-pointer flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                      <span>Выбить в Сундуке Питомцев</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Master-Detail Split: Left Pet Cards Grid + Right Custom Inspector */}
      <div className="flex flex-row gap-2 lg:gap-3 items-start">
        <div className="flex-1 grid grid-cols-3 lg:grid-cols-3 gap-1.5 lg:gap-2.5 min-w-0">
          {otherPets.map((pet) => {
            const rm = RARITY_META[pet.rarity];
            const isSelected = selectedPet?.id === pet.id;
            return (
              <button
                key={pet.id}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSelectedId(pet.id);
                }}
                className={`${rm.bgCardClass} border-2 ${
                  isSelected ? 'border-white ring-2 ring-sky-300/60' : rm.borderClass
                } p-1.5 lg:p-2.5 flex flex-col items-center text-center gap-1 lg:gap-2 cursor-pointer transition-all hover:brightness-110`}
                style={pet.unlocked ? { boxShadow: rm.glowShadow } : undefined}
              >
                <div className="w-full flex items-center justify-between text-[7.5px] lg:text-[9px]">
                  <span className={`font-bold border px-1 py-0.5 ${rm.badgeClass}`}>
                    {rm.shortLabel}
                  </span>
                  {pet.unlocked ? (
                    <span className="text-emerald-300 font-bold">Откр.</span>
                  ) : (
                    <span className="text-slate-300 font-bold">Закр.</span>
                  )}
                </div>

                <div className={`w-14 h-14 lg:w-20 lg:h-20 bg-[#0e1118] border-2 ${rm.borderClass} flex items-center justify-center relative`}>
                  <PetSprite spriteKey={pet.spriteKey} name={pet.name} size={64} className="!w-12 !h-12 lg:!w-16 lg:!h-16" />
                  {!pet.unlocked && (
                    <div className="absolute top-0.5 right-0.5 bg-[#0a0c12]/90 border border-white/25 p-0.5">
                      <Lock className="w-2.5 h-2.5 text-slate-100" />
                    </div>
                  )}
                </div>

                <h3 className="font-heading font-bold text-[11px] lg:text-base text-white leading-tight truncate w-full">{pet.name}</h3>
                <p className="text-[8.5px] lg:text-[10px] text-slate-200/90 line-clamp-1 lg:line-clamp-2">{pet.bonus}</p>
              </button>
            );
          })}
        </div>

        {/* Custom Obsidian-RPG Right-Hand Pet Inspector */}
        {selectedPet && (
          <aside className="w-[215px] lg:w-[290px] shrink-0 frost-panel bg-[#151824]/92 p-2 lg:p-3 flex flex-col gap-1.5 lg:gap-2.5">
            <div className="flex items-center justify-between gap-2 border-b border-[#3d4658] pb-1.5 lg:pb-2.5">
              <span className={`text-[9px] lg:text-[10px] font-bold border px-1.5 lg:px-2 py-0.5 ${selectedMeta.badgeClass}`}>
                {selectedMeta.label}
              </span>
              <span className="font-pixel text-[8px] lg:text-[9px] text-amber-200 tabular-nums">
                УР.{selectedPet.level}
              </span>
            </div>

            <div
              className={`relative h-24 lg:h-44 bg-[#0e1118] border-2 ${selectedMeta.borderClass} flex items-center justify-center overflow-hidden`}
              style={selectedPet.rarity === 'divine' ? { boxShadow: selectedMeta.glowShadow } : undefined}
            >
              {selectedPet.rarity === 'divine' && (
                <>
                  <img
                    src={BG_DIVINE_DRAGON_STORM}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover animate-bg-storm-drift brightness-125 contrast-105 saturate-125 pointer-events-none"
                    aria-hidden="true"
                  />
                  <div className="divine-prism-shimmer" />
                </>
              )}
              <div className={`relative z-10 ${selectedPet.rarity === 'divine' ? 'animate-dragon-soar' : 'animate-idle-hover'}`}>
                <PetSprite
                  spriteKey={selectedPet.spriteKey}
                  name={selectedPet.name}
                  size={selectedPet.rarity === 'divine' ? 148 : 112}
                  className={selectedPet.rarity === 'divine' ? '!w-24 !h-24 lg:!w-36 lg:!h-36' : '!w-20 !h-20 lg:!w-28 lg:!h-28'}
                />
              </div>
              {!selectedPet.unlocked && (
                <div className="absolute top-1.5 right-1.5 bg-[#0a192e]/90 border border-white/25 px-1.5 py-0.5 text-[9px] lg:text-[10px] font-bold text-slate-100 flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5 lg:w-3 lg:h-3" />
                  <span>Закрыт</span>
                </div>
              )}
            </div>

            <div>
              <h3 className="font-heading font-bold text-sm lg:text-2xl text-white leading-tight">
                {selectedPet.name}
              </h3>
              <p className="text-[10px] lg:text-xs text-sky-100/90 mt-0.5 lg:mt-1 leading-snug lg:leading-relaxed">
                {selectedPet.loreDescription}
              </p>
            </div>

            {selectedPet.abilityDescription && (
              <div className="bg-[#0e1118] border border-cyan-400/55 p-2 lg:p-3 flex flex-col gap-0.5 lg:gap-1">
                <div className="flex items-center gap-1 text-[10px] lg:text-xs font-heading font-bold text-cyan-200">
                  <Zap className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-amber-300" />
                  <span>{selectedPet.abilityName ?? 'Особый дар'}</span>
                </div>
                <p className="text-[9.5px] lg:text-[11px] text-slate-200/90 leading-snug">
                  {selectedPet.abilityDescription}
                </p>
              </div>
            )}

            {selectedPet.rageDescription && (
              <div className="bg-[#211126] border border-rose-400/55 p-2 lg:p-3 flex flex-col gap-0.5 lg:gap-1">
                <div className="flex items-center gap-1 text-[10px] lg:text-xs font-heading font-bold text-rose-200">
                  <Flame className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-rose-400" />
                  <span>Ярость (ХП ниже 30%)</span>
                </div>
                <p className="text-[9.5px] lg:text-[11px] text-rose-100/90 leading-snug">
                  {selectedPet.rageDescription}
                </p>
              </div>
            )}

            {selectedPet.rarity !== 'divine' ? (
              <div className="grid grid-cols-2 gap-1 lg:gap-2 text-[9.5px] lg:text-xs tabular-nums">
                <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-amber-300 font-bold">
                  АТК: +{selectedPet.atkPctBonus}%
                </div>
                <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-emerald-300 font-bold">
                  ХП: +{selectedPet.hpPctBonus}%
                </div>
                <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-rose-300 font-bold">
                  Крит: +{selectedPet.critPctBonus}%
                </div>
                <div className="bg-[#0e1118] border border-[#3d4658] px-1.5 lg:px-2.5 py-1 lg:py-1.5 text-yellow-300 font-bold">
                  Золото: +{selectedPet.goldPctBonus}%
                </div>
              </div>
            ) : (
              <div className="bg-[#0e1118] border border-violet-400/50 p-2 flex items-center gap-1.5 text-[10px] lg:text-[11px] text-violet-100 font-bold">
                <Shield className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                <span>Костяные крылья отражают 20% входящего урона врагу</span>
              </div>
            )}

            {selectedPet.unlocked ? (
              <div className="flex items-center justify-center gap-1.5 text-emerald-300 text-[10px] lg:text-xs font-bold bg-emerald-950/70 border border-emerald-400/60 py-1.5 lg:py-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Питомец активен в отряде</span>
              </div>
            ) : (
              <button
                onClick={onOpenShopPets}
                className="frost-btn w-full py-1.5 lg:py-2.5 bg-emerald-600 text-white text-[11px] lg:text-xs font-bold cursor-pointer"
              >
                Открыть Сундук Питомцев
              </button>
            )}
          </aside>
        )}
      </div>
    </ScreenBackdrop>
  );
};

