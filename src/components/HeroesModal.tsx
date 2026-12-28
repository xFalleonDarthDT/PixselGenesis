import React, { useState } from 'react';
import { Hero } from '../types';
import { soundManager } from '../utils/audio';
import { getHeroUpgradeCost } from '../game/combat';
import { ArrowUpCircle } from 'lucide-react';
import {
  HeroSprite,
  PixelBannerUsers,
  PixelStar,
  PixelCoin,
  PixelElementIcon,
  PixelBolt,
  PixelSword,
  PixelShield,
  PixelHeart,
} from './PixelArt';

interface HeroesModalProps {
  heroes: Hero[];
  onUpgradeHero: (heroId: string) => boolean;
  gold: number;
}

export const HeroesModal: React.FC<HeroesModalProps> = ({ heroes, onUpgradeHero, gold }) => {
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroes[0].id);
  const [feedback, setFeedback] = useState<string | null>(null);
  const selectedHero = heroes.find((h) => h.id === selectedHeroId) ?? heroes[0];
  const upgradeCost = getHeroUpgradeCost(selectedHero.level);
  const canAfford = gold >= upgradeCost;

  const handleUpgrade = () => {
    if (!selectedHero.unlocked) {
      setFeedback('Сначала призовите этого героя в Магазине.');
      return;
    }
    const ok = onUpgradeHero(selectedHero.id);
    if (ok) {
      soundManager.playSummon();
      setFeedback(`${selectedHero.name} повышен до уровня ${selectedHero.level + 1}!`);
    } else {
      soundManager.playClick();
      setFeedback('Недостаточно золота для улучшения.');
    }
    setTimeout(() => setFeedback(null), 1800);
  };

  return (
    <div className="flex-1 bg-[#140a21] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-[#2f1d4d] pb-3">
        <div className="flex items-center gap-3">
          <PixelBannerUsers size={30} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Отряд Героев
            </h2>
            <p className="text-xs text-purple-200 tabular-nums">
              Открыто {heroes.filter((h) => h.unlocked).length} из {heroes.length} героев
            </p>
          </div>
        </div>
        {feedback && (
          <div className="pixel-panel bg-[#24163b] px-4 py-1.5 text-xs font-bold text-amber-300">
            {feedback}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Roster List */}
        <div className="lg:col-span-1 flex flex-col gap-2.5">
          {heroes.map((hero) => {
            const isSelected = selectedHero.id === hero.id;
            return (
              <button
                key={hero.id}
                onClick={() => {
                  soundManager.playClick();
                  setSelectedHeroId(hero.id);
                }}
                className={`p-2.5 flex items-center gap-3 text-left cursor-pointer transition-transform ${
                  isSelected
                    ? 'pixel-panel bg-[#2f1c4d] scale-[1.01]'
                    : hero.unlocked
                    ? 'pixel-panel-purple bg-[#211338] hover:bg-[#2b1a46]'
                    : 'border-2 border-[#2e2340] bg-[#160e24] opacity-65'
                }`}
              >
                <div className="w-14 h-14 bg-[#12081f] border-2 border-[#0b0514] flex items-center justify-center shrink-0">
                  <HeroSprite spriteKey={hero.spriteKey} name={hero.name} size={50} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-heading font-bold text-sm text-white truncate">
                    {hero.name}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <PixelElementIcon element={hero.element} size={12} />
                    {Array.from({ length: 5 }).map((_, i) => (
                      <PixelStar key={i} size={11} filled={i < hero.stars} />
                    ))}
                  </div>
                  <div className="text-[11px] font-pixel text-purple-200 mt-1 tabular-nums">
                    {hero.unlocked ? `УР.${hero.level}` : 'ЗАКРЫТ'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Hero Detail Card */}
        <div className="lg:col-span-2 pixel-panel bg-[#1f1234] p-5 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-5 border-b-2 border-[#3b2560] pb-5">
              <div className="w-32 h-32 bg-[#140a21] pixel-panel-purple flex items-center justify-center shrink-0">
                <HeroSprite spriteKey={selectedHero.spriteKey} name={selectedHero.name} size={116} />
              </div>
              <div className="flex-1 min-w-[200px]">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-heading font-bold text-3xl text-white pixel-text-shadow">
                    {selectedHero.name}
                  </h3>
                  <span className="bg-amber-400 text-[#0b0514] font-pixel text-[9px] px-2 py-1 border-2 border-[#0b0514]">
                    {selectedHero.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2 text-xs text-purple-200">
                  <PixelElementIcon element={selectedHero.element} size={15} />
                  <span>{selectedHero.element.toUpperCase()}</span>
                  <span>/</span>
                  <span>{selectedHero.role.toUpperCase()}</span>
                  <span>/</span>
                  <span className="font-pixel text-[10px] text-amber-300 tabular-nums">
                    УР.{selectedHero.level}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <PixelStar key={i} size={16} filled={i < selectedHero.stars} />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 tabular-nums">
              <div className="bg-[#140a21] border-2 border-[#3b2560] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-purple-200 font-bold">
                  <PixelHeart size={14} />
                  <span>Здоровье</span>
                </div>
                <span className="font-pixel text-base text-emerald-400 mt-1 block">
                  {selectedHero.maxHp}
                </span>
              </div>
              <div className="bg-[#140a21] border-2 border-[#3b2560] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-purple-200 font-bold">
                  <PixelSword size={14} />
                  <span>Атака</span>
                </div>
                <span className="font-pixel text-base text-amber-400 mt-1 block">
                  {selectedHero.atk}
                </span>
              </div>
              <div className="bg-[#140a21] border-2 border-[#3b2560] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-purple-200 font-bold">
                  <PixelShield size={14} />
                  <span>Защита</span>
                </div>
                <span className="font-pixel text-base text-cyan-400 mt-1 block">
                  {selectedHero.def}
                </span>
              </div>
              <div className="bg-[#140a21] border-2 border-[#3b2560] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-purple-200 font-bold">
                  <PixelBolt size={14} />
                  <span>Скорость</span>
                </div>
                <span className="font-pixel text-base text-pink-400 mt-1 block">
                  {selectedHero.speed}
                </span>
              </div>
            </div>

            <div className="bg-[#140a21] border-2 border-[#3b2560] p-4 flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-amber-300 font-heading font-bold text-base">
                <PixelBolt size={16} />
                <span>Ультимейт: {selectedHero.skillName}</span>
              </div>
              <p className="text-sm text-purple-100 leading-relaxed">
                {selectedHero.skillDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-[#3b2560]">
            <div className="flex items-center gap-2 tabular-nums">
              <span className="text-sm text-purple-200">Стоимость:</span>
              <PixelCoin size={18} />
              <span className={`font-pixel text-xs ${canAfford ? 'text-amber-300' : 'text-rose-400'}`}>
                {upgradeCost.toLocaleString()}
              </span>
            </div>
            <button
              onClick={handleUpgrade}
              disabled={!selectedHero.unlocked}
              className={`pixel-btn px-5 py-2.5 font-heading font-bold text-base flex items-center gap-2 cursor-pointer ${
                selectedHero.unlocked
                  ? canAfford
                    ? 'bg-gradient-to-b from-[#facc15] to-[#ca8a04] text-[#0b0514]'
                    : 'bg-[#3b2d52] text-purple-200'
                  : 'bg-[#251d33] text-slate-400 cursor-not-allowed'
              }`}
            >
              <ArrowUpCircle className="w-5 h-5" />
              <span>{selectedHero.unlocked ? 'Повысить уровень' : 'Не открыт'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
