import React from 'react';
import { Pet } from '../types';
import { RARITY_META } from '../game/rarity';
import { PetSprite, PixelEgg } from './PixelArt';
import { CheckCircle2, Lock } from 'lucide-react';

interface PetsModalProps {
  pets: Pet[];
  onOpenShopPets: () => void;
}

export const PetsModal: React.FC<PetsModalProps> = ({ pets, onOpenShopPets }) => {
  const totalBonus = pets
    .filter((p) => p.unlocked)
    .reduce((sum, p) => sum + p.atkPctBonus, 0);

  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#2a4365] pb-3">
        <div className="flex items-center gap-3">
          <PixelEgg size={30} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Питомцы
            </h2>
            <p className="text-xs text-sky-200/85">
              Все открытые питомцы складываются. Текущий бонус к атаке отряда: +{totalBonus}%.
            </p>
          </div>
        </div>
        <button
          onClick={onOpenShopPets}
          className="frost-btn bg-emerald-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
        >
          Открыть сундук питомцев
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {pets.map((pet) => {
          const rm = RARITY_META[pet.rarity];
          return (
            <div
              key={pet.id}
              className={`${rm.bgCardClass} border-2 ${rm.borderClass} p-5 flex flex-col items-center text-center gap-3`}
              style={pet.unlocked ? { boxShadow: rm.glowShadow } : undefined}
            >
              <span className={`text-[9px] font-bold border px-2 py-0.5 ${rm.badgeClass}`}>
                {rm.label}
              </span>

              <div className={`w-24 h-24 bg-[#08101c] border-2 ${rm.borderClass} flex items-center justify-center relative`}>
                <PetSprite spriteKey={pet.spriteKey} name={pet.name} size={74} />
                {!pet.unlocked && (
                  <div className="absolute inset-0 bg-[#060c18]/55 flex items-center justify-center">
                    <Lock className="w-6 h-6 text-slate-200" />
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-heading font-bold text-xl text-white">{pet.name}</h3>
                {pet.unlocked && (
                  <div className="text-xs font-pixel text-sky-300 mt-0.5 tabular-nums">
                    Осколков: {pet.shards}
                  </div>
                )}
              </div>

              <div className="w-full bg-[#08101c]/75 border border-white/10 py-2 px-3 text-xs font-bold text-emerald-300">
                {pet.bonus}
              </div>

              {pet.unlocked ? (
                <div className="flex items-center gap-1.5 text-emerald-300 text-xs font-bold mt-auto">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Активен</span>
                </div>
              ) : (
                <button
                  onClick={onOpenShopPets}
                  className="frost-btn w-full py-2 px-4 text-xs font-bold bg-[#1c2e46] text-sky-100 mt-auto cursor-pointer"
                >
                  Выпадает из Сундука Питомцев
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
