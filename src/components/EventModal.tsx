import React from 'react';
import { soundManager } from '../utils/audio';
import {
  PixelChristmasTree,
  PixelSnowman,
  PixelOrnament,
  PixelGiftBox,
  PixelDiamond,
  PixelCoin,
  PixelSnowflake,
} from './PixelArt';
import { CheckCircle2 } from 'lucide-react';

interface EventModalProps {
  claimed: boolean;
  onClaimReward: (diamonds: number, gold: number) => void;
}

export const EventModal: React.FC<EventModalProps> = ({ claimed, onClaimReward }) => {
  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex items-center gap-3 border-b-2 border-[#2a4365] pb-3">
        <PixelSnowflake size={28} />
        <div>
          <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
            Новогодний фестиваль «Пикселмас»
          </h2>
          <p className="text-xs text-sky-200/85">
            Украшенная площадь, подарки под ёлкой и праздничные награды для отряда.
          </p>
        </div>
      </div>

      {/* Main Festival Banner */}
      <div className="frost-panel-amber bg-gradient-to-br from-[#132945] via-[#102238] to-[#1a2840] p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-end gap-3 shrink-0">
          <PixelSnowman size={66} />
          <PixelChristmasTree size={120} />
          <div className="flex flex-col gap-2 mb-2">
            <PixelOrnament color="red" size={24} />
            <PixelOrnament color="gold" size={24} />
            <PixelOrnament color="blue" size={24} />
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-3 text-center md:text-left">
          <h3 className="font-heading font-bold text-3xl text-amber-300 pixel-text-shadow">
            Подарок от Полярной Звезды
          </h3>
          <p className="text-sm text-sky-100/90 leading-relaxed">
            Заберите новогодний сундук с алмазами и золотом, чтобы усилить новых зимних героев:
            Зимнего Ронина, Морозную Чародейку и Праздничного Гренадера.
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm font-pixel tabular-nums">
            <span className="flex items-center gap-1.5 text-cyan-200">
              <PixelDiamond size={20} /> +1 500
            </span>
            <span className="flex items-center gap-1.5 text-amber-200">
              <PixelCoin size={20} /> +25 000
            </span>
          </div>

          <div className="pt-2">
            {claimed ? (
              <div className="inline-flex items-center gap-2 bg-[#0d2b1f] border-2 border-emerald-400 px-5 py-2.5 text-emerald-300 font-heading font-bold text-lg">
                <CheckCircle2 className="w-5 h-5" />
                <span>Новогодний подарок получен!</span>
              </div>
            ) : (
              <button
                onClick={() => {
                  soundManager.playVictory();
                  onClaimReward(1500, 25000);
                }}
                className="frost-btn bg-gradient-to-b from-[#e5a93c] to-[#b45309] px-7 py-3 flex items-center gap-2.5 font-heading font-bold text-xl text-[#09111e] cursor-pointer mx-auto md:mx-0"
              >
                <PixelGiftBox size={28} />
                <span>Забрать подарок</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Festive Tips */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="frost-panel bg-[#122033] p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <PixelOrnament color="red" size={20} />
            <h4 className="font-heading font-bold text-lg text-white">Интерактивная ёлка</h4>
          </div>
          <p className="text-xs text-sky-100/80">
            На арене слева стоит наряженная ёлка. Нажимайте на неё прямо во время боя, чтобы получать бонусное золото!
          </p>
        </div>

        <div className="frost-panel bg-[#122033] p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <PixelOrnament color="blue" size={20} />
            <h4 className="font-heading font-bold text-lg text-white">Снег и шейдеры</h4>
          </div>
          <p className="text-xs text-sky-100/80">
            В «Настройках» можно включить ванильный шейдер, северное сияние или CRT-ретро и выбрать силу снегопада.
          </p>
        </div>

        <div className="frost-panel bg-[#122033] p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <PixelOrnament color="gold" size={20} />
            <h4 className="font-heading font-bold text-lg text-white">Зимний босс</h4>
          </div>
          <p className="text-xs text-sky-100/80">
            Каждую 5-ю волну на площадь выходит Повелитель Метели вместе с Ледяным Големом. За победу дают рубины!
          </p>
        </div>
      </div>
    </div>
  );
};
