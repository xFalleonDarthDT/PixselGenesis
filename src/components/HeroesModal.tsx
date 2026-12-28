import React from 'react';
import { Hero } from '../types';
import { getHeroUpgradeCost } from '../game/combat';
import { soundManager } from '../utils/audio';
import {
  HeroSprite,
  PixelStar,
  PixelElementIcon,
  PixelCoin,
  PixelShield,
  PixelSword,
  PixelHeart,
  PixelBannerUsers,
} from './PixelArt';
import { Lock, ArrowUpCircle, Check } from 'lucide-react';

interface HeroesModalProps {
  heroes: Hero[];
  gold: number;
  onUpgradeHero: (heroId: string) => boolean;
  onToggleSquad: (heroId: string) => void;
}

const ROLE_LABELS: Record<Hero['role'], string> = {
  warrior: 'Воин',
  mage: 'Маг',
  sniper: 'Стрелок',
  support: 'Поддержка',
  tank: 'Защитник',
};

const STYLE_LABELS: Record<Hero['attackStyle'], string> = {
  frost_slash: 'Морозный разрез',
  frost_beam: 'Луч сияния',
  gauntlet: 'Огненный кулак',
  bullet_volley: 'Залп трассеров',
  slash: 'Пламенный клинок',
  shield_bash: 'Щит и лечение',
  bomb: 'Взрывные бомбы',
  shadow_dash: 'Теневой рывок',
};

export const HeroesModal: React.FC<HeroesModalProps> = ({
  heroes,
  gold,
  onUpgradeHero,
  onToggleSquad,
}) => {
  const squadCount = heroes.filter((h) => h.unlocked && h.inSquad).length;

  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#2a4365] pb-3">
        <div className="flex items-center gap-3">
          <PixelBannerUsers size={30} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Герои и отряд
            </h2>
            <p className="text-xs text-sky-200/85">
              Собирайте бойцов со своими анимациями и способностями. В активном отряде: {squadCount}/4.
            </p>
          </div>
        </div>
        <div className="frost-panel bg-[#132236] px-3 py-1.5 flex items-center gap-2 text-xs font-pixel text-amber-200 tabular-nums">
          <PixelCoin size={16} />
          <span>{gold.toLocaleString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {heroes.map((hero) => {
          const upgradeCost = getHeroUpgradeCost(hero.level);
          const canAfford = hero.unlocked && gold >= upgradeCost;

          return (
            <div
              key={hero.id}
              className={`p-4 flex flex-col gap-3 ${
                hero.inSquad
                  ? 'frost-panel-amber bg-[#162840]'
                  : 'frost-panel bg-[#122033]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-20 h-20 bg-[#08101c] border-2 border-[#3b5e85] flex items-center justify-center shrink-0 relative overflow-hidden">
                  <HeroSprite
                    spriteKey={hero.spriteKey}
                    name={hero.name}
                    size={72}
                    className={hero.unlocked ? '' : 'grayscale opacity-50'}
                  />
                  {!hero.unlocked && (
                    <div className="absolute inset-0 bg-[#060c18]/55 flex items-center justify-center">
                      <Lock className="w-6 h-6 text-slate-200" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading font-bold text-lg text-white truncate">
                      {hero.name}
                    </h3>
                    <PixelElementIcon element={hero.element} size={16} />
                  </div>
                  <div className="text-xs text-sky-300 font-semibold">{hero.title}</div>
                  <div className="flex items-center gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <PixelStar key={i} size={12} filled={i < hero.stars} />
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="bg-[#0b1524] border border-[#35547a] px-2 py-0.5 text-[10px] font-bold text-sky-100">
                      {ROLE_LABELS[hero.role]}
                    </span>
                    <span className="bg-[#0b1524] border border-[#35547a] px-2 py-0.5 text-[10px] font-bold text-amber-200">
                      {STYLE_LABELS[hero.attackStyle]}
                    </span>
                    <span className="font-pixel text-[9px] text-emerald-300 tabular-nums">
                      Ур.{hero.level}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 bg-[#0b1524] border border-[#243b57] p-2 text-xs tabular-nums">
                <div className="flex items-center gap-1.5">
                  <PixelHeart size={13} />
                  <span className="font-bold text-emerald-300">{hero.maxHp}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <PixelSword size={13} />
                  <span className="font-bold text-amber-300">{hero.atk}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <PixelShield size={13} />
                  <span className="font-bold text-sky-300">{hero.def}</span>
                </div>
              </div>

              {/* Ability */}
              <div className="bg-[#0d192a] border border-[#243b57] p-2.5 text-xs">
                <div className="font-heading font-bold text-cyan-200">{hero.skillName}</div>
                <p className="text-[11px] text-sky-100/80 mt-0.5 leading-snug">
                  {hero.skillDescription}
                </p>
              </div>

              {/* Actions */}
              {hero.unlocked ? (
                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      onToggleSquad(hero.id);
                    }}
                    disabled={!hero.inSquad && squadCount >= 4}
                    className={`frost-btn px-3 py-2 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      hero.inSquad
                        ? 'bg-[#15803d] text-white'
                        : squadCount >= 4
                        ? 'bg-[#1d2c40] text-slate-400 cursor-not-allowed'
                        : 'bg-[#0284c7] text-white'
                    }`}
                  >
                    {hero.inSquad && <Check className="w-3.5 h-3.5" />}
                    <span>{hero.inSquad ? 'В отряде' : 'В отряд'}</span>
                  </button>

                  <button
                    disabled={!canAfford}
                    onClick={() => {
                      if (onUpgradeHero(hero.id)) {
                        soundManager.playSummon();
                      }
                    }}
                    className={`frost-btn flex-1 px-3 py-2 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer tabular-nums ${
                      canAfford
                        ? 'bg-[#e5a93c] text-[#09111e]'
                        : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    <span>Улучшить · {upgradeCost}</span>
                  </button>
                </div>
              ) : (
                <div className="mt-auto bg-[#0b1524] border border-[#2a4365] py-2 px-3 text-center text-xs text-sky-200/80">
                  Откройте через «Призыв» в Магазине
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
