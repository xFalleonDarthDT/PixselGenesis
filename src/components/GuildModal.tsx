import React, { useState } from 'react';
import { soundManager } from '../utils/audio';
import { PixelGuildCastle, PixelGiftBox, PixelCoin, PixelCrown } from './PixelArt';

interface GuildModalProps {
  gold: number;
  onDonate: (amount: number) => boolean;
}

export const GuildModal: React.FC<GuildModalProps> = ({ gold, onDonate }) => {
  const [guildXp, setGuildXp] = useState(84500);
  const [bossHp, setBossHp] = useState(1450000);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleDonate = () => {
    const ok = onDonate(5000);
    if (ok) {
      soundManager.playSummon();
      setGuildXp((prev) => Math.min(100000, prev + 2500));
      setBossHp((prev) => Math.max(0, prev - 45000));
      setFeedback('Спасибо! Гильдия получила опыт и нанесла удар боссу.');
    } else {
      soundManager.playClick();
      setFeedback('Недостаточно золота (нужно 5,000).');
    }
    setTimeout(() => setFeedback(null), 2000);
  };

  return (
    <div className="flex-1 bg-[#140a21] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-[#2f1d4d] pb-3">
        <div className="flex items-center gap-3">
          <PixelGuildCastle size={34} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Гильдия «Аниме Легенды»
            </h2>
            <p className="text-xs text-purple-200">
              Объединяйте силы с союзниками и побеждайте рейдовых боссов.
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
        <div className="pixel-panel bg-[#1f1234] p-5 flex flex-col gap-4 md:col-span-1">
          <div className="bg-[#140a21] border-2 border-[#3b2560] p-4 flex flex-col items-center text-center gap-2">
            <PixelGuildCastle size={64} />
            <h3 className="font-heading font-bold text-xl text-white">Уровень гильдии: 8</h3>
            <span className="text-xs font-pixel text-purple-200 tabular-nums">28 / 30 УЧАСТНИКОВ</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs text-purple-200 tabular-nums">
              <span>Опыт гильдии</span>
              <span className="font-bold text-cyan-300">{guildXp.toLocaleString()} / 100,000</span>
            </div>
            <div className="w-full h-3 bg-[#0b0514] p-[2px]">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${Math.min(100, (guildXp / 100000) * 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-[#140a21] border-2 border-[#3b2560] p-3 text-xs text-purple-100 flex items-start gap-2.5">
            <PixelGiftBox size={24} />
            <div>
              <span className="font-bold text-amber-300 block">Активный бафф гильдии</span>
              <span>+15% к урону всех героев в битвах и рейдах.</span>
            </div>
          </div>
        </div>

        <div className="pixel-panel-purple bg-[#1f1234] p-5 flex flex-col justify-between gap-6 md:col-span-2">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-heading font-bold text-xl text-white flex items-center gap-2">
                <PixelCrown size={22} />
                <span>Рейдовый Босс: Дракон Бездны</span>
              </h3>
              <span className="bg-[#2c0d1b] text-rose-300 border-2 border-rose-500/50 px-2.5 py-1 text-xs font-pixel tabular-nums">
                {bossHp.toLocaleString()} / 2,000,000
              </span>
            </div>

            <div className="w-full h-4 bg-[#0b0514] p-[2px] mb-4">
              <div
                className="h-full bg-gradient-to-r from-rose-600 to-red-400 transition-all duration-300"
                style={{ width: `${Math.max(0, (bossHp / 2000000) * 100)}%` }}
              />
            </div>

            <p className="text-sm text-purple-100 leading-relaxed">
              Наносите урон рейдовому боссу вместе со всеми участниками гильдии, чтобы открывать
              сундуки с кристаллами и редким снаряжением в конце недели.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-[#3b2560]">
            <div className="flex items-center gap-2 tabular-nums">
              <span className="text-sm text-purple-200">Взнос:</span>
              <PixelCoin size={18} />
              <span className="font-pixel text-xs text-amber-300">5,000</span>
            </div>
            <button
              onClick={handleDonate}
              className={`pixel-btn px-6 py-2.5 font-heading font-bold text-base cursor-pointer ${
                gold >= 5000
                  ? 'bg-gradient-to-b from-[#8b5cf6] to-[#5b21b6] text-white pixel-text-shadow'
                  : 'bg-[#3b2d52] text-purple-200'
              }`}
            >
              Пожертвовать
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
