import React, { useState } from 'react';
import { soundManager } from '../utils/audio';
import { Shield, Users, Award, Gift, Sparkles } from 'lucide-react';

interface GuildModalProps {
  gold: number;
  onDonate: (amount: number) => void;
}

export const GuildModal: React.FC<GuildModalProps> = ({ gold, onDonate }) => {
  const [donated, setDonated] = useState(false);

  return (
    <div className="flex-1 bg-[#160e26] p-6 overflow-y-auto flex flex-col gap-6 select-none">
      <div className="flex items-center justify-between border-b border-purple-500/30 pb-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-white flex items-center gap-2">
            <Shield className="w-6 h-6 text-purple-400" />
            <span>Гильдия «Аниме Легенды»</span>
          </h2>
          <p className="text-xs text-purple-300">Объединяйте усилия с другими игроками, побеждайте рейдовых боссов и получайте бонусы.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Guild Info Card */}
        <div className="bg-[#1e1333] p-6 rounded-2xl border-2 border-purple-500/40 flex flex-col gap-4 shadow-xl md:col-span-1">
          <div className="text-center bg-[#140b21] p-4 rounded-xl border border-purple-500/30">
            <div className="text-4xl mb-2">🏯</div>
            <h3 className="font-heading font-bold text-lg text-white">Уровень гильдии: 8</h3>
            <span className="text-xs text-purple-300 font-mono">Участники: 28 / 30</span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs text-purple-300">
              <span>Опыт гильдии</span>
              <span className="font-mono text-cyan-300">84,500 / 100,000</span>
            </div>
            <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-purple-500/30">
              <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full w-[84%]" />
            </div>
          </div>

          <div className="bg-[#140b21] p-3.5 rounded-xl border border-purple-500/30 text-xs text-purple-200">
            <span className="font-bold text-amber-300 block mb-1">🎁 Активный бафф гильдии:</span>
            <span>+15% к урону всех героев в битвах и рейдах!</span>
          </div>
        </div>

        {/* Guild Boss & Donations */}
        <div className="bg-[#1e1333] p-6 rounded-2xl border-2 border-purple-500/40 flex flex-col justify-between gap-6 shadow-xl md:col-span-2">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-bold text-xl text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <span>Рейдовый Босс Гильдии: Дракон Бездны</span>
              </h3>
              <span className="bg-rose-950 text-rose-300 border border-rose-500/40 px-2.5 py-1 rounded text-xs font-mono font-bold">
                ОЗ: 1,450,000 / 2,000,000
              </span>
            </div>

            <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-rose-500/30 mb-6">
              <div className="bg-gradient-to-r from-rose-600 to-red-500 h-full w-[72%]" />
            </div>

            <p className="text-xs text-purple-200 leading-relaxed">
              Наносите урон рейдовому боссу вместе со всеми членами гильдии, чтобы получить уникальные сундуки с сокровищами и легендарное оружие в конце недели!
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-purple-500/30">
            <div>
              <span className="text-xs text-purple-300 block">Пожертвование золота гильдии</span>
              <span className="font-mono text-amber-300 font-bold">🪙 5,000 золота</span>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onDonate(5000);
                setDonated(true);
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-heading font-bold px-6 py-2.5 rounded-xl border border-purple-400 shadow transition-transform hover:scale-105"
            >
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span>Пожертвовать</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
