import React from 'react';
import { Pet } from '../types';
import { computePetBonuses } from '../game/combat';
import { RARITY_META } from '../game/rarity';
import { PetSprite, PixelEgg, PixelSnowflake } from './PixelArt';
import { CheckCircle2, Lock, Sparkles } from 'lucide-react';

interface PetsModalProps {
  pets: Pet[];
  onOpenShopPets: () => void;
}

const SPARKLE_POSITIONS = [
  { left: '7%', top: '18%', delay: '0s', size: 'w-2 h-2 bg-cyan-200' },
  { left: '24%', top: '12%', delay: '0.6s', size: 'w-1.5 h-1.5 bg-amber-200' },
  { left: '34%', top: '76%', delay: '1.1s', size: 'w-2 h-2 bg-sky-300' },
  { left: '62%', top: '14%', delay: '0.35s', size: 'w-2 h-2 bg-amber-300' },
  { left: '84%', top: '24%', delay: '0.9s', size: 'w-1.5 h-1.5 bg-cyan-100' },
  { left: '92%', top: '74%', delay: '1.45s', size: 'w-2 h-2 bg-violet-200' },
];

export const PetsModal: React.FC<PetsModalProps> = ({ pets, onOpenShopPets }) => {
  const total = computePetBonuses(pets);
  const divinePets = pets.filter((p) => p.rarity === 'divine');
  const otherPets = pets.filter((p) => p.rarity !== 'divine');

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
              Все открытые питомцы складываются и усиливают весь отряд в бою.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="frost-panel bg-[#132236] px-3 py-1.5 flex flex-wrap items-center gap-2.5 text-[11px] font-bold tabular-nums">
            <span className="text-amber-300">+{total.atkPct}% АТК</span>
            <span className="text-emerald-300">+{total.hpPct}% ОЗ</span>
            <span className="text-rose-300">+{total.critPct}% Крит</span>
            {total.critDmgPct > 0 && (
              <span className="text-orange-300">+{total.critDmgPct}% Крит.урон</span>
            )}
            <span className="text-yellow-300">+{total.goldPct}% Золота</span>
            {total.snowPct > 0 && (
              <span className="text-cyan-200 flex items-center gap-1">
                <PixelSnowflake size={12} />+{total.snowPct}% Снежинок
              </span>
            )}
          </div>
          <button
            onClick={onOpenShopPets}
            className="frost-btn bg-emerald-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Сундук питомцев
          </button>
        </div>
      </div>

      {/* Animated Centerpiece Divine Pet Card(s) */}
      {divinePets.map((pet) => {
        const rm = RARITY_META[pet.rarity];
        const statTiles = [
          { label: 'Атака отряда', value: `+${pet.atkPctBonus}%`, cls: 'text-amber-300 border-amber-400/50 bg-amber-950/35' },
          { label: 'Здоровье', value: `+${pet.hpPctBonus}%`, cls: 'text-emerald-300 border-emerald-400/50 bg-emerald-950/35' },
          { label: 'Шанс крита', value: `+${pet.critPctBonus}%`, cls: 'text-rose-300 border-rose-400/50 bg-rose-950/35' },
          { label: 'Крит. урон', value: `+${pet.critDmgPctBonus ?? 0}%`, cls: 'text-orange-300 border-orange-400/50 bg-orange-950/35' },
          { label: 'Добыча золота', value: `+${pet.goldPctBonus}%`, cls: 'text-yellow-200 border-yellow-400/50 bg-yellow-950/35' },
          { label: 'Снежинки события', value: `+${pet.snowPctBonus ?? 0}%`, cls: 'text-cyan-200 border-cyan-300/60 bg-cyan-950/40' },
        ];

        return (
          <div key={pet.id} className="divine-card">
            <div className="divine-card-inner p-5 md:p-6 flex flex-col lg:flex-row items-center gap-6">
              {/* Sweeping celestial shine */}
              <div className="divine-shine" />

              {/* Twinkling pixel sparkles */}
              {SPARKLE_POSITIONS.map((sp, i) => (
                <div
                  key={i}
                  className={`divine-sparkle ${sp.size}`}
                  style={{ left: sp.left, top: sp.top, animationDelay: sp.delay }}
                />
              ))}

              {/* Dragon Pedestal */}
              <div className="relative flex items-center justify-center w-52 h-52 shrink-0">
                <div className="divine-aura absolute inset-2 rounded-full pointer-events-none" />
                <div className="relative z-10 animate-idle-hover">
                  <PetSprite spriteKey={pet.spriteKey} name={pet.name} size={184} />
                </div>
                {!pet.unlocked && (
                  <div className="absolute top-2 right-2 z-20 bg-[#060c18]/90 border border-cyan-300/70 p-1.5">
                    <Lock className="w-4 h-4 text-cyan-200" />
                  </div>
                )}
              </div>

              {/* Info & 6 stat tiles */}
              <div className="relative z-10 flex-1 flex flex-col gap-3 w-full text-center lg:text-left">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span className={`text-[10px] tracking-wider font-extrabold border px-2.5 py-0.5 ${rm.badgeClass}`}>
                    {rm.label.toUpperCase()}
                  </span>
                  <span className="inline-flex items-center gap-1 border border-amber-300/70 bg-[#071022]/85 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                    <Sparkles className="w-3 h-3" />
                    ПЕРВЫЙ БОЖЕСТВЕННЫЙ ЮНИТ
                  </span>
                  {pet.unlocked && (
                    <span className="font-pixel text-[9px] text-cyan-200 bg-[#071022]/85 border border-cyan-400/50 px-2 py-1 tabular-nums">
                      ОСКОЛКОВ: {pet.shards}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-heading font-bold text-3xl text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-cyan-100 to-sky-300 drop-shadow-[0_2px_0_rgba(6,12,24,0.95)]">
                    {pet.name}
                  </h3>
                  <p className="text-xs text-cyan-100/85 mt-1">
                    Древний владыка ледяного неба. Одновременно усиливает атаку, живучесть, криты и праздничную добычу всего отряда.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 tabular-nums">
                  {statTiles.map((st) => (
                    <div
                      key={st.label}
                      className={`border px-3 py-2 flex flex-col items-center lg:items-start ${st.cls}`}
                    >
                      <span className="text-[10px] font-bold text-slate-200/85">{st.label}</span>
                      <span className="font-pixel text-xs mt-1">{st.value}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                  {pet.unlocked ? (
                    <div className="inline-flex items-center gap-1.5 text-emerald-300 text-xs font-bold bg-emerald-950/60 border border-emerald-400/60 px-4 py-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Активен — благословение действует</span>
                    </div>
                  ) : (
                    <button
                      onClick={onOpenShopPets}
                      className="frost-btn bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 px-6 py-2.5 text-xs font-bold text-white cursor-pointer flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Открыть Сундук Питомцев (0.4% шанс)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Regular Pet Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {otherPets.map((pet) => {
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

              <div className={`w-28 h-28 bg-[#08101c] border-2 ${rm.borderClass} flex items-center justify-center relative`}>
                <PetSprite spriteKey={pet.spriteKey} name={pet.name} size={86} />
                {!pet.unlocked && (
                  <div className="absolute top-1.5 right-1.5 bg-[#060c18]/85 border border-white/20 p-1">
                    <Lock className="w-3.5 h-3.5 text-slate-200" />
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

              <div className="w-full bg-[#08101c]/80 border border-white/10 py-2 px-3 flex flex-wrap justify-center gap-x-2.5 gap-y-1 text-[11px] font-bold tabular-nums">
                <span className="text-amber-300">+{pet.atkPctBonus}% АТК</span>
                {pet.hpPctBonus > 0 && <span className="text-emerald-300">+{pet.hpPctBonus}% ОЗ</span>}
                {pet.critPctBonus > 0 && <span className="text-rose-300">+{pet.critPctBonus}% Крит</span>}
                {(pet.critDmgPctBonus ?? 0) > 0 && (
                  <span className="text-orange-300">+{pet.critDmgPctBonus}% Крит.урон</span>
                )}
                {pet.goldPctBonus > 0 && <span className="text-yellow-300">+{pet.goldPctBonus}% Золота</span>}
                {(pet.snowPctBonus ?? 0) > 0 && (
                  <span className="text-cyan-200">+{pet.snowPctBonus}% Снежинок</span>
                )}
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

