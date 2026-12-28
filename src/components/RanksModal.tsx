import React from 'react';
import { PixelTrophy, PixelMedal } from './PixelArt';

interface RanksModalProps {
  playerLevel: number;
  bestWave: number;
}

export const RanksModal: React.FC<RanksModalProps> = ({ playerLevel, bestWave }) => {
  const leaderboard = [
    { rank: 1, name: 'Kirito_Blade', level: 98, wave: 142 },
    { rank: 2, name: 'Sasuke_Uchiha', level: 95, wave: 135 },
    { rank: 3, name: 'Tanjiro_Kamado', level: 92, wave: 128 },
    { rank: 4, name: 'Natsu_Dragneel', level: 88, wave: 115 },
    { rank: 5, name: 'Вы (Игрок)', level: playerLevel, wave: bestWave },
  ];

  return (
    <div className="flex-1 bg-[#140a21] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex items-center gap-3 border-b-4 border-[#2f1d4d] pb-3">
        <PixelTrophy size={30} />
        <div>
          <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
            Рейтинг лучших игроков
          </h2>
          <p className="text-xs text-purple-200">
            Проходите волны и поднимайтесь в таблице лидеров сервера.
          </p>
        </div>
      </div>

      <div className="pixel-panel-purple bg-[#1f1234] overflow-hidden">
        <div className="grid grid-cols-12 bg-[#140a21] p-3.5 text-xs font-heading font-bold text-amber-300 border-b-2 border-[#3b2560]">
          <div className="col-span-2 text-center">Ранг</div>
          <div className="col-span-5">Игрок</div>
          <div className="col-span-2 text-center">Уровень</div>
          <div className="col-span-3 text-right">Лучшая волна</div>
        </div>

        <div className="divide-y-2 divide-[#2f1d4d] tabular-nums">
          {leaderboard.map((item) => {
            const isMe = item.name.includes('Вы');
            return (
              <div
                key={item.rank}
                className={`grid grid-cols-12 px-3.5 py-3 items-center text-sm ${
                  isMe ? 'bg-[#311d52]' : 'hover:bg-[#271840]'
                }`}
              >
                <div className="col-span-2 flex items-center justify-center gap-1.5 font-pixel text-xs text-amber-300">
                  {item.rank <= 3 ? (
                    <PixelMedal rank={item.rank} size={24} />
                  ) : (
                    <span>#{item.rank}</span>
                  )}
                </div>
                <div className="col-span-5 font-heading font-bold text-white flex items-center gap-2">
                  <span>{item.name}</span>
                  {isMe && (
                    <span className="bg-amber-400 text-[#0b0514] text-[9px] font-pixel px-1.5 py-0.5 border border-[#0b0514]">
                      ВЫ
                    </span>
                  )}
                </div>
                <div className="col-span-2 text-center font-pixel text-xs text-cyan-300">
                  {item.level}
                </div>
                <div className="col-span-3 text-right font-pixel text-xs text-amber-300">
                  {item.wave}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
