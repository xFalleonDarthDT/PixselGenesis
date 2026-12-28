import React, { useState } from 'react';
import { Hero } from '../types';
import { soundManager } from '../utils/audio';
import { Shield, Zap, Sparkles, ArrowUpCircle } from 'lucide-react';

interface HeroesModalProps {
  heroes: Hero[];
  onUpgradeHero: (heroId: string) => void;
  gold: number;
}

export const HeroesModal: React.FC<HeroesModalProps> = ({ heroes, onUpgradeHero, gold }) => {
  const [selectedHero, setSelectedHero] = useState<Hero>(heroes[0]);

  return (
    <div className="flex-1 bg-[#160e26] p-6 overflow-y-auto flex flex-col gap-6 select-none">
      <div className="flex items-center justify-between border-b border-purple-500/30 pb-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-white flex items-center gap-2">
            <span>👥 Отряд Героев</span>
            <span className="text-xs bg-purple-900/60 text-purple-300 px-2 py-0.5 rounded border border-purple-500/40">
              {heroes.filter(h => h.unlocked).length} / {heroes.length} разблокировано
            </span>
          </h2>
          <p className="text-xs text-purple-300">Улучшайте характеристики и открывайте легендарные способности героев.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Heroes List */}
        <div className="lg:col-span-1 flex flex-col gap-3">
          {heroes.map(hero => {
            const isSelected = selectedHero.id === hero.id;
            return (
              <div
                key={hero.id}
                onClick={() => {
                  soundManager.playClick();
                  setSelectedHero(hero);
                }}
                className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${
                  isSelected 
                    ? 'bg-[#281a45] border-amber-400 shadow-lg' 
                    : hero.unlocked 
                      ? 'bg-[#1e1333] border-purple-500/30 hover:bg-[#251842]' 
                      : 'bg-slate-900/60 border-slate-800 opacity-60'
                }`}
              >
                <div className="text-3xl bg-[#140b21] p-2 rounded-lg border border-purple-500/30">
                  {hero.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-bold text-sm text-white truncate">{hero.name}</span>
                    <span className="text-[10px] text-amber-400 font-mono">{'★'.repeat(hero.stars)}</span>
                  </div>
                  <div className="text-xs text-purple-300 font-mono">Ур. {hero.level} / {hero.maxLevel}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Hero Details & Upgrade Panel */}
        <div className="lg:col-span-2 bg-[#1e1333] p-6 rounded-2xl border-2 border-purple-500/40 flex flex-col justify-between gap-6 shadow-xl">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-4 border-b border-purple-500/30 pb-6">
              <div className="text-6xl bg-[#140b21] p-4 rounded-2xl border-2 border-purple-500/40 shadow">
                {selectedHero.avatar}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-bold text-2xl text-white">{selectedHero.name}</h3>
                  <span className="bg-amber-500 text-slate-950 font-pixel text-xs px-2 py-0.5 rounded font-bold">
                    {selectedHero.title}
                  </span>
                </div>
                <div className="text-xs text-purple-300 mt-1 font-mono">Элемент: {selectedHero.element.toUpperCase()} · Класс: {selectedHero.role.toUpperCase()}</div>
                <div className="text-amber-400 text-sm mt-1">{'★'.repeat(selectedHero.stars)} Звездный герой</div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#140b21] p-3.5 rounded-xl border border-purple-500/30">
                <span className="text-[10px] text-purple-400 block uppercase font-bold">Здоровье (ОЗ)</span>
                <span className="font-mono font-bold text-lg text-emerald-400">{selectedHero.maxHp}</span>
              </div>
              <div className="bg-[#140b21] p-3.5 rounded-xl border border-purple-500/30">
                <span className="text-[10px] text-purple-400 block uppercase font-bold">Атака</span>
                <span className="font-mono font-bold text-lg text-amber-400">{selectedHero.atk}</span>
              </div>
              <div className="bg-[#140b21] p-3.5 rounded-xl border border-purple-500/30">
                <span className="text-[10px] text-purple-400 block uppercase font-bold">Защита</span>
                <span className="font-mono font-bold text-lg text-cyan-400">{selectedHero.def}</span>
              </div>
              <div className="bg-[#140b21] p-3.5 rounded-xl border border-purple-500/30">
                <span className="text-[10px] text-purple-400 block uppercase font-bold">Скорость</span>
                <span className="font-mono font-bold text-lg text-pink-400">{selectedHero.speed}</span>
              </div>
            </div>

            {/* Ultimate Skill Info */}
            <div className="bg-[#140b21] p-4 rounded-xl border border-purple-500/30 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-amber-300 font-heading font-bold text-sm">
                <Zap className="w-4 h-4" />
                <span>Ультимативная способность: {selectedHero.skillName}</span>
              </div>
              <p className="text-xs text-purple-200 leading-relaxed">{selectedHero.skillDescription}</p>
            </div>
          </div>

          {/* Upgrade Action */}
          <div className="flex items-center justify-between pt-4 border-t border-purple-500/30">
            <div className="flex items-center gap-2">
              <span className="text-xs text-purple-300">Стоимость улучшения:</span>
              <span className="font-mono text-amber-400 font-bold">🪙 {(selectedHero.level * 250).toLocaleString()}</span>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onUpgradeHero(selectedHero.id);
                // Update selectedHero local ref
                setSelectedHero(prev => ({ ...prev, level: prev.level + 1, maxHp: prev.maxHp + 50, atk: prev.atk + 15 }));
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-heading font-bold px-6 py-2.5 rounded-xl border-2 border-white shadow-lg transition-transform hover:scale-105"
            >
              <ArrowUpCircle className="w-5 h-5" />
              <span>Повысить уровень</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
