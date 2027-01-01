import React, { useEffect, useState } from 'react';
import {
  GUILD_EXPEDITIONS,
  GUILD_XP_PER_LEVEL,
  GUILD_XP_PER_PERCENT,
  getExpeditionScaledReward,
  getGuildBlessingCost,
  getGuildBlessingsTotals,
  getGuildBonusPct,
  getGuildDonateCost,
  getGuildRankTitle,
} from '../game/combat';
import { GuildBlessings } from '../types';
import { UI_CREST_MAP } from '../assets/sprites';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import { PixelCoin, PixelDiamond, PixelIceCrystal } from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';
import { Clock, Compass, Lock, Shield, Sparkles } from 'lucide-react';

interface GuildModalProps {
  gold: number;
  guildLevel: number;
  guildXp: number;
  guildBlessings?: GuildBlessings;
  guildExpeditions?: Record<string, number>;
  onDonate: (cost: number) => boolean;
  onUpgradeBlessing?: (kind: 'atk' | 'gold' | 'crit') => boolean;
  onClaimExpedition?: (expId: string) => { gold: number; diamonds: number; ice: number; guildXp: number } | null;
}

function formatCooldown(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export const GuildModal: React.FC<GuildModalProps> = ({
  gold,
  guildLevel,
  guildXp,
  guildBlessings = { atkLv: 0, goldLv: 0, critLv: 0 },
  guildExpeditions = {},
  onDonate,
  onUpgradeBlessing,
  onClaimExpedition,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const bonusPct = getGuildBonusPct(guildLevel, guildXp);
  const donateCost = getGuildDonateCost(guildLevel, guildXp);
  const rankTitle = getGuildRankTitle(guildLevel);
  const blessTotals = getGuildBlessingsTotals(guildBlessings);

  const handleDonate = () => {
    if (!onDonate(donateCost)) {
      setNotice(`Недостаточно золота. Требуется ${formatCompactNumber(donateCost)}.`);
      return;
    }
    soundManager.playBell();
    setNotice(
      `Прокачка выполнена! Бонус ордена вырос до +${bonusPct + 1}%. Цена следующего процента увеличена.`
    );
  };

  const handleBlessing = (kind: 'atk' | 'gold' | 'crit', label: string) => {
    if (!onUpgradeBlessing) return;
    if (!onUpgradeBlessing(kind)) {
      const lv = kind === 'atk' ? guildBlessings.atkLv : kind === 'gold' ? guildBlessings.goldLv : guildBlessings.critLv;
      const cost = getGuildBlessingCost(lv, kind);
      setNotice(`Недостаточно золота для «${label}». Требуется ${formatCompactNumber(cost)}.`);
      return;
    }
    soundManager.playVictory();
    setNotice(`Благословение «${label}» усилено!`);
  };

  const atkCost = getGuildBlessingCost(guildBlessings.atkLv, 'atk');
  const goldCost = getGuildBlessingCost(guildBlessings.goldLv, 'gold');
  const critCost = getGuildBlessingCost(guildBlessings.critLv, 'crit');

  const blessingsList: Array<{
    kind: 'atk' | 'gold' | 'crit';
    title: string;
    desc: string;
    level: number;
    bonusLabel: string;
    cost: number;
    artSrc: string;
    accentBorder: string;
    btnColor: string;
  }> = [
    {
      kind: 'atk',
      title: 'Боевой штандарт',
      desc: '+8% АТК всему отряду за уровень',
      level: guildBlessings.atkLv,
      bonusLabel: `+${blessTotals.atkPct}% АТК`,
      cost: atkCost,
      artSrc: UI_CREST_MAP.guildWarBanners,
      accentBorder: 'border-rose-400/75',
      btnColor: 'bg-rose-600 hover:bg-rose-500 text-white',
    },
    {
      kind: 'gold',
      title: 'Казна Ордена',
      desc: '+10% Золота с волн за уровень',
      level: guildBlessings.goldLv,
      bonusLabel: `+${blessTotals.goldPct}% Золота`,
      cost: goldCost,
      artSrc: UI_CREST_MAP.guildTreasury,
      accentBorder: 'border-amber-400/80',
      btnColor: 'bg-amber-500 hover:bg-amber-400 text-[#09111e]',
    },
    {
      kind: 'crit',
      title: 'Глаз Дракона',
      desc: '+2% шанса крита отряду за уровень',
      level: guildBlessings.critLv,
      bonusLabel: `+${blessTotals.critPct}% Крит`,
      cost: critCost,
      artSrc: UI_CREST_MAP.guildDragonEye,
      accentBorder: 'border-cyan-400/75',
      btnColor: 'bg-cyan-600 hover:bg-cyan-500 text-white',
    },
  ];

  return (
    <ScreenBackdrop theme="guild" className="p-2 lg:p-5 overflow-y-auto gap-2.5 lg:gap-4">
      <div className="frost-panel px-3 lg:px-4 py-2 lg:py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 lg:gap-3">
          <div className="w-10 h-10 lg:w-12 lg:h-12 aspect-square border-2 border-amber-400/80 bg-[#091024] flex items-center justify-center shrink-0">
            <img
              src={UI_CREST_MAP.guildCrest}
              alt="Герб гильдии"
              className="w-8 h-8 lg:w-10 lg:h-10 object-contain pixelated"
            />
          </div>
          <div>
            <h2 className="font-heading font-extrabold text-sm lg:text-xl text-white pixel-text-shadow leading-tight">
              Гильдия «Северный Клинок»
            </h2>
            <p className="text-[10px] lg:text-xs text-amber-200/90 font-semibold">
              Ранг Ордена: {rankTitle} · Уровень {guildLevel}
            </p>
          </div>
        </div>
        <div className="pixel-rpg-box bg-[#0e1630] px-3 py-1 flex items-center gap-1.5 text-[11px] font-pixel text-amber-200 tabular-nums">
          <PixelCoin size={14} />
          <span>{formatCompactNumber(gold)}</span>
        </div>
      </div>

      {/* Main Citadel Level & 128x128 Crest Card */}
      <div className="frost-panel-amber p-3 lg:p-5 flex flex-col gap-3 max-w-5xl w-full mx-auto">
        <div className="flex items-center justify-between gap-3 lg:gap-4">
          <div className="flex items-center gap-3 lg:gap-4 min-w-0">
            <div className="relative w-16 h-16 lg:w-24 lg:h-24 aspect-square bg-[#0b1024] border-2 border-amber-400/90 flex items-center justify-center shrink-0 overflow-hidden shadow-[0_0_18px_rgba(245,158,11,0.35)]">
              <img
                src={UI_CREST_MAP.guildCrest}
                alt="Эмблема Ордена"
                className="w-14 h-14 lg:w-20 lg:h-20 object-contain pixelated drop-shadow-[0_0_10px_rgba(245,158,11,0.45)]"
              />
              <div className="absolute bottom-0 right-0 bg-[#090e1f]/95 border-t border-l border-amber-400 px-1.5 py-0.5 text-[8px] font-pixel text-amber-200">
                Ур.{guildLevel}
              </div>
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 text-[10px] font-pixel text-amber-300 uppercase">
                <Shield className="w-3 h-3" />
                <span>Цитадель Ордена</span>
              </div>
              <div className="font-heading font-extrabold text-base lg:text-2xl text-white leading-tight truncate mt-0.5">
                {rankTitle}
              </div>
              <div className="text-[11px] lg:text-sm text-emerald-300 font-bold mt-0.5 tabular-nums">
                Общий бонус цитадели: +{bonusPct}% АТК и Золота
              </div>
            </div>
          </div>

          <div className="text-right tabular-nums shrink-0">
            <div className="text-[9px] lg:text-[11px] text-sky-200/85">Опыт цитадели</div>
            <div className="font-pixel text-[10px] lg:text-xs text-amber-300 mt-0.5 lg:mt-1">
              {formatCompactNumber(guildXp)} / {formatCompactNumber(GUILD_XP_PER_LEVEL)}
            </div>
          </div>
        </div>

        <div className="w-full h-2.5 lg:h-3.5 bg-[#090e1d] border border-[#5673ad] p-[1px]">
          <div
            className="h-full bg-gradient-to-r from-amber-300 via-yellow-300 to-cyan-300 transition-all duration-300"
            style={{ width: `${Math.min(100, (guildXp / GUILD_XP_PER_LEVEL) * 100)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3 pt-1">
          <div className="text-[10px] lg:text-xs text-amber-100/95 bg-[#0c1229]/90 border border-amber-400/40 px-2.5 py-1.5 flex items-center gap-2">
            <span>Взнос: <strong className="text-emerald-300">+1% ({bonusPct}% → {bonusPct + 1}%)</strong></span>
            <span className="font-pixel text-[9px] text-amber-200">+{GUILD_XP_PER_PERCENT} опыта</span>
          </div>

          <button
            onClick={handleDonate}
            disabled={gold < donateCost}
            className={`frost-btn px-3.5 lg:px-5 py-1.5 lg:py-2 text-[11px] lg:text-xs font-bold flex items-center gap-1.5 cursor-pointer tabular-nums ${
              gold >= donateCost
                ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#09111e]'
                : 'bg-[#212b4a] text-slate-300/70 cursor-not-allowed'
            }`}
          >
            <PixelCoin size={13} />
            <span>Повысить +1% ({formatCompactNumber(donateCost)})</span>
          </button>
        </div>

        {notice && (
          <div className="bg-[#0b1228] border-2 border-amber-300/70 px-3 py-1.5 text-[11px] lg:text-xs font-bold text-amber-100">
            {notice}
          </div>
        )}
      </div>

      {/* Guild Blessings with 128x128 Pixel Models */}
      <div className="max-w-5xl w-full mx-auto flex flex-col gap-2">
        <div className="flex items-center gap-1.5 px-1">
          <Sparkles className="w-4 h-4 text-cyan-300" />
          <h3 className="font-heading font-bold text-sm lg:text-lg text-white pixel-text-shadow">
            Благословения Ордена
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 lg:gap-3">
          {blessingsList.map((b) => {
            const affordable = gold >= b.cost;
            return (
              <div
                key={b.kind}
                className={`pixel-rpg-box bg-[#0c1328]/95 border-2 ${b.accentBorder} p-3 flex flex-col justify-between gap-2.5`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 aspect-square bg-[#080e1f] border-2 border-[#5673ad] flex items-center justify-center shrink-0">
                    <img
                      src={b.artSrc}
                      alt={b.title}
                      className="w-12 h-12 object-contain pixelated"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <div className="font-heading font-bold text-sm lg:text-base text-white truncate">
                        {b.title}
                      </div>
                      <span className="font-pixel text-[8px] text-amber-200 bg-[#0a1228] px-1.5 py-0.5 border border-amber-400/50 shrink-0">
                        Ур.{b.level}
                      </span>
                    </div>
                    <p className="text-[10px] lg:text-[11px] text-sky-100/80 mt-0.5 leading-snug">{b.desc}</p>
                    <div className="text-[11px] font-bold text-emerald-300 mt-1 tabular-nums">
                      Сейчас: {b.bonusLabel}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!onUpgradeBlessing || !affordable}
                  onClick={() => handleBlessing(b.kind, b.title)}
                  className={`frost-btn w-full py-1.5 px-2.5 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer tabular-nums ${
                    affordable && onUpgradeBlessing
                      ? b.btnColor
                      : 'bg-[#1f2947] text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <PixelCoin size={12} />
                  <span>Улучшить ({formatCompactNumber(b.cost)})</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Guild Expeditions («Экспедиции Ордена» — 128x128 Pixel Models) */}
      <div className="max-w-5xl w-full mx-auto flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-amber-300" />
            <h3 className="font-heading font-bold text-sm lg:text-lg text-white pixel-text-shadow">
              Экспедиции Ордена (награды за ранг гильдии)
            </h3>
          </div>
          <span className="text-[10px] lg:text-xs font-semibold text-amber-200">
            Ваш уровень гильдии: {guildLevel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {GUILD_EXPEDITIONS.map((exp) => {
            const reward = getExpeditionScaledReward(exp, guildLevel);
            const readyAt = guildExpeditions[exp.id] ?? 0;
            const remaining = Math.max(0, readyAt - now);
            const unlocked = guildLevel >= exp.minGuildLevel;
            const ready = unlocked && remaining === 0;
            const artSrc = UI_CREST_MAP[exp.iconKey];

            return (
              <div
                key={exp.id}
                className={`pixel-rpg-box p-3 flex flex-col justify-between gap-2.5 ${
                  ready
                    ? 'bg-gradient-to-b from-[#132544] to-[#0b152a] border-amber-300/85'
                    : 'bg-[#0b1224]/95 border-[#415789]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-12 h-12 aspect-square bg-[#080d1e] border-2 border-[#5673ad] flex items-center justify-center shrink-0">
                    <img
                      src={artSrc}
                      alt={exp.title}
                      className="w-10 h-10 object-contain pixelated"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-heading font-bold text-xs lg:text-sm text-white leading-tight">
                      {exp.title}
                    </div>
                    <p className="text-[10px] text-sky-200/80 mt-0.5 leading-snug line-clamp-2">
                      {exp.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[9px] font-pixel tabular-nums bg-[#080d1d] border border-[#324673] px-2 py-1">
                  <span className="flex items-center gap-1 text-amber-200">
                    <PixelCoin size={10} /> +{formatCompactNumber(reward.gold)}
                  </span>
                  <span className="flex items-center gap-1 text-cyan-200">
                    <PixelDiamond size={10} /> +{formatCompactNumber(reward.diamonds)}
                  </span>
                  <span className="flex items-center gap-1 text-sky-200">
                    <PixelIceCrystal size={10} /> +{formatCompactNumber(reward.ice)}
                  </span>
                </div>

                {!unlocked ? (
                  <div className="py-1.5 px-2 bg-[#161e36] border border-[#3d4d78] text-[10px] font-semibold text-slate-300 flex items-center justify-center gap-1">
                    <Lock className="w-3 h-3 text-amber-300" />
                    <span>Нужен ур.{exp.minGuildLevel}</span>
                  </div>
                ) : ready ? (
                  <button
                    type="button"
                    disabled={!onClaimExpedition}
                    onClick={() => {
                      const res = onClaimExpedition?.(exp.id);
                      if (res) {
                        soundManager.playVictory();
                        setNotice(
                          `Экспедиция «${exp.title}» завершена: +${formatCompactNumber(res.gold)} золота, +${res.diamonds} алм., +${res.ice} Льда и +${res.guildXp} опыта!`
                        );
                      }
                    }}
                    className="frost-btn w-full py-1.5 px-2.5 bg-gradient-to-r from-emerald-500 to-teal-400 text-[#041812] text-[11px] font-bold cursor-pointer"
                  >
                    Отправить и забрать
                  </button>
                ) : (
                  <div className="py-1.5 px-2 bg-[#0c1428] border border-sky-400/40 text-[10px] font-pixel text-sky-200 flex items-center justify-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3 text-amber-300" />
                    <span>{formatCooldown(remaining)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </ScreenBackdrop>
  );
};
