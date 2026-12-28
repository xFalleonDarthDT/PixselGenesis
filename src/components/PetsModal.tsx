import React, { useState } from 'react';
import { Pet } from '../types';
import { soundManager } from '../utils/audio';
import { CheckCircle2 } from 'lucide-react';
import { PetSprite, PixelEgg, PixelDiamond } from './PixelArt';

interface PetsModalProps {
  pets: Pet[];
  onUnlockPet: (petId: string) => boolean;
  diamonds: number;
}

export const PetsModal: React.FC<PetsModalProps> = ({ pets, onUnlockPet, diamonds }) => {
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleUnlock = (pet: Pet) => {
    const ok = onUnlockPet(pet.id);
    if (ok) {
      soundManager.playSummon();
      setFeedback(`Питомец «${pet.name}» присоединился к отряду!`);
    } else {
      soundManager.playClick();
      setFeedback('Недостаточно алмазов (нужно 500).');
    }
    setTimeout(() => setFeedback(null), 1800);
  };

  return (
    <div className="flex-1 bg-[#140a21] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-[#2f1d4d] pb-3">
        <div className="flex items-center gap-3">
          <PixelEgg size={30} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Питомцы и Духи
            </h2>
            <p className="text-xs text-purple-200">
              Пиксельные спутники, усиливающие характеристики всего отряда.
            </p>
          </div>
        </div>
        {feedback && (
          <div className="pixel-panel bg-[#24163b] px-4 py-1.5 text-xs font-bold text-amber-300">
            {feedback}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {pets.map((pet) => (
          <div
            key={pet.id}
            className={`p-5 flex flex-col justify-between gap-4 ${
              pet.unlocked
                ? 'pixel-panel bg-[#1f1234]'
                : 'pixel-panel-purple bg-[#1a102a]'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-[#140a21] border-2 border-[#0b0514] flex items-center justify-center shrink-0">
                <PetSprite spriteKey={pet.spriteKey} size={62} name={pet.name} />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-white leading-tight">
                  {pet.name}
                </h3>
                <span className="text-[11px] font-pixel text-pink-300 mt-1 block tabular-nums">
                  УР.{pet.level}
                </span>
              </div>
            </div>

            <div className="bg-[#140a21] border-2 border-[#3b2560] p-3">
              <span className="text-[10px] text-purple-300 font-bold block mb-1">
                Пассивный бонус
              </span>
              <span className="text-sm text-amber-300 font-bold">{pet.bonus}</span>
            </div>

            {pet.unlocked ? (
              <div className="flex items-center justify-center gap-2 py-2 bg-[#143322] text-emerald-300 border-2 border-emerald-500/60 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Активен в отряде</span>
              </div>
            ) : (
              <button
                onClick={() => handleUnlock(pet)}
                className={`pixel-btn py-2.5 flex items-center justify-center gap-2 font-heading font-bold text-sm cursor-pointer ${
                  diamonds >= 500
                    ? 'bg-gradient-to-b from-[#ec4899] to-[#be185d] text-white pixel-text-shadow'
                    : 'bg-[#3b2d52] text-purple-200'
                }`}
              >
                <PixelDiamond size={16} />
                <span>Открыть за 500</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
