import React from 'react';
import { Pet } from '../types';
import { soundManager } from '../utils/audio';
import { Cat, Sparkles, CheckCircle2 } from 'lucide-react';

interface PetsModalProps {
  pets: Pet[];
  onUnlockPet: (petId: string) => void;
  diamonds: number;
}

export const PetsModal: React.FC<PetsModalProps> = ({ pets, onUnlockPet, diamonds }) => {
  return (
    <div className="flex-1 bg-[#160e26] p-6 overflow-y-auto flex flex-col gap-6 select-none">
      <div className="flex items-center justify-between border-b border-purple-500/30 pb-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-white flex items-center gap-2">
            <Cat className="w-6 h-6 text-pink-400" />
            <span>Питомцы и Духи</span>
          </h2>
          <p className="text-xs text-purple-300">Верные спутники, дающие мощные пассивные усиления вашему отряду.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pets.map(pet => (
          <div 
            key={pet.id}
            className={`p-5 rounded-2xl border-2 flex flex-col justify-between gap-4 shadow-xl ${
              pet.unlocked 
                ? 'bg-[#1e1333] border-pink-500/60 shadow-pink-900/20' 
                : 'bg-[#1a102c] border-purple-900/50 opacity-80'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className="text-5xl bg-[#140b21] p-3.5 rounded-2xl border border-pink-500/40 shadow">
                {pet.avatar}
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-white">{pet.name}</h3>
                <span className="text-xs font-mono text-pink-300">Уровень {pet.level}</span>
              </div>
            </div>

            <div className="bg-[#140b21] p-3.5 rounded-xl border border-purple-500/30">
              <span className="text-[10px] text-purple-400 uppercase font-bold block mb-1">Пассивный бонус</span>
              <span className="text-xs text-amber-300 font-bold font-mono">{pet.bonus}</span>
            </div>

            {pet.unlocked ? (
              <div className="flex items-center justify-center gap-2 py-2 bg-emerald-950/60 text-emerald-400 border border-emerald-500/40 rounded-xl text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Активен в отряде</span>
              </div>
            ) : (
              <button
                onClick={() => {
                  soundManager.playClick();
                  onUnlockPet(pet.id);
                }}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-heading font-bold py-2.5 rounded-xl border border-pink-400 shadow transition-transform hover:scale-105"
              >
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span>Разблокировать (💎 500)</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
