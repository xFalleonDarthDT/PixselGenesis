import React from 'react';
import { Trophy, Award } from 'lucide-react';

export const RanksModal: React.FC = () => {
  const leaderboard = [
    { rank: 1, name: 'Kirito_Blade', level: 98, wave: 142, power: '1,450,200' },
    { rank: 2, name: 'Sasuke_Uchiha', level: 95, wave: 135, power: '1,320,100' },
    { rank: 3, name: 'Tanjiro_Kamado', level: 92, wave: 128, power: '1,210,500' },
    { rank: 4, name: 'Вы (Игрок)', level: 14, wave: 3, power: '18,400' },
    { rank: 5, name: 'Natsu_Dragneel', level: 88, wave: 115, power: '1,050,000' }
  ];

  return (
    <div className="flex-1 bg-[#160e26] p-6 overflow-y-auto flex flex-col gap-6 select-none">
      <div className="flex items-center justify-between border-b border-purple-500/30 pb-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" />
            <span>Рейтинг лучших игроков</span>
          </h2>
          <p className="text-xs text-purple-300">Соревнуйтесь с сильнейшими воинами сервера и поднимайтесь на вершину славы.</p>
        </div>
      </div>

      <div className="bg-[#1e1333] rounded-2xl border-2 border-purple-500/40 overflow-hidden shadow-xl">
        <div className="grid grid-cols-12 bg-[#140b21] p-4 text-xs font-heading font-bold text-purple-300 uppercase border-b border-purple-500/30">
          <div className="col-span-2 text-center">Ранг</div>
          <div className="col-span-5">Игрок</div>
          <div className="col-span-2 text-center">Уровень</div>
          <div className="col-span-3 text-right">Волна / Сила</div>
        </div>

        <div className="divide-y divide-purple-500/20">
          {leaderboard.map(item => {
            const isMe = item.name.includes('Вы');
            return (
              <div 
                key={item.rank} 
                className={`grid grid-cols-12 p-4 items-center text-sm font-medium ${isMe ? 'bg-purple-950/60 border-l-4 border-amber-400' : 'hover:bg-[#251840]'}`}
              >
                <div className="col-span-2 text-center font-pixel font-bold text-amber-400">
                  {item.rank === 1 ? '🥇 1' : item.rank === 2 ? '🥈 2' : item.rank === 3 ? '🥉 3' : `#${item.rank}`}
                </div>
                <div className="col-span-5 font-heading font-bold text-white flex items-center gap-2">
                  <span>{item.name}</span>
                  {isMe && <span className="bg-amber-500 text-slate-950 text-[10px] px-1.5 py-0.5 rounded font-bold">ВЫ</span>}
                </div>
                <div className="col-span-2 text-center font-mono text-cyan-300">{item.level}</div>
                <div className="col-span-3 text-right font-mono text-amber-300 font-bold">
                  Волна {item.wave}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
