import React from 'react';
import { Pet } from '../types';
import { soundManager } from '../utils/audio';
import { PetSprite, PixelEgg, PixelDiamond } from './PixelArt';
import { CheckCircle2, Lock } from 'lucide-react';

interface PetsModalProps {
  pets: Pet[];
  diamonds: number;
  onUnlockPet: (petId: string) => boolean;
}

export const PetsModal: React.FC<PetsModalProps> = ({ pets, diamonds, onUnlockPet }) => {
  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex items-center gap-3 border-b-2 border-[#2a4365] pb-3">
        <PixelEgg size={30} />
        <div>
          <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
            Питомцы
          </h2>
          <p className="text-xs text-sky-200/85">
            Верные спутники усиливают весь отряд на зимней арене.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {pets.map((pet) => {
          const canUnlock = !pet.unlocked && diamonds >= 500;
          return (
            <div
              key={pet.id}
              className={`p-5 flex flex-col items-center text-center gap-3 ${
                pet.unlocked ? 'frost-panel-amber bg-[#152840]' : 'frost-panel bg-[#122033]'
              }`}
            >
              <div className="w-24 h-24 bg-[#08101c] border-2 border-[#3b5e85] flex items-center justify-center relative">
                <PetSprite spriteKey={pet.spriteKey} name={pet.name} size={74} />
                {!pet.unlocked && (
                  <div className="absolute inset-0 bg-[#060c18]/55 flex items-center justify-center">
                    <Lock className="w-6 h-6 text-slate-200" />
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-heading font-bold text-xl text-white">{pet.name}</h3>
                <div className="text-xs font-pixel text-sky-300 mt-0.5 tabular-nums">
                  Уровень {pet.level}
                </div>
              </div>

              <div className="w-full bg-[#0b1524] border border-[#243b57] py-2 px-3 text-xs font-bold text-emerald-300">
                {pet.bonus}
              </div>

              {pet.unlocked ? (
                <div className="flex items-center gap-1.5 text-emerald-300 text-xs font-bold mt-auto">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Активен</span>
                </div>
              ) : (
                <button
                  disabled={!canUnlock}
                  onClick={() => {
                    if (onUnlockPet(pet.id)) {
                      soundManager.playSummon();
                    }
                  }}
                  className={`frost-btn w-full py-2 px-4 text-xs font-bold flex items-center justify-center gap-1.5 mt-auto cursor-pointer ${
                    canUnlock
                      ? 'bg-[#0284c7] text-white'
                      : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <PixelDiamond size={14} />
                  <span>Вылупить · 500</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
