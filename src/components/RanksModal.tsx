import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { RefreshCw, LogIn, LogOut, Upload } from 'lucide-react';
import { LeaderboardEntry, fetchLeaderboard, publishPlayerScore } from '../services/leaderboard';
import { HeroSpriteKey } from '../types';
import { HeroSprite, PixelTrophy, PixelRankBadge, PixelSnowflake } from './PixelArt';
import { soundManager } from '../utils/audio';

interface RanksModalProps {
  user: User | null;
  playerName: string;
  playerLevel: number;
  bestWave: number;
  squadPower: number;
  featuredHeroKey: HeroSpriteKey;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const RanksModal: React.FC<RanksModalProps> = ({
  user,
  playerName,
  playerLevel,
  bestWave,
  squadPower,
  featuredHeroKey,
  onSignIn,
  onSignOut,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadEntries = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await fetchLeaderboard(25);
      setEntries(list);
    } catch {
      setErrorMsg('Не удалось загрузить таблицу лидеров. Попробуй обновить.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const handlePublish = async () => {
    if (!user) {
      onSignIn();
      return;
    }
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await publishPlayerScore({
        displayName: playerName,
        bestWave,
        playerLevel,
        power: squadPower,
        avatarHeroKey: featuredHeroKey,
      });
      soundManager.playBell();
      setStatusMsg('Твой результат опубликован в живом рейтинге!');
      await loadEntries();
    } catch {
      setErrorMsg('Не удалось сохранить рекорд. Проверь вход через Google.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#2a4365] pb-3">
        <div className="flex items-center gap-3">
          <PixelTrophy size={34} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Живой рейтинг игроков
            </h2>
            <p className="text-xs text-sky-200/85">
              Только настоящие игроки из базы — никаких ботов.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              soundManager.playClick();
              loadEntries();
            }}
            className="frost-btn bg-[#1c324f] px-3 py-2 text-xs font-bold text-sky-100 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Обновить</span>
          </button>

          <button
            onClick={handlePublish}
            disabled={saving}
            className="frost-btn bg-[#e5a93c] px-4 py-2 text-xs font-bold text-[#09111e] flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{saving ? 'Сохранение...' : user ? 'Опубликовать рекорд' : 'Войти и попасть в топ'}</span>
          </button>

          {user ? (
            <button
              onClick={onSignOut}
              className="frost-btn bg-[#27384f] px-3 py-2 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
              aria-label="Выйти из аккаунта"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Выйти</span>
            </button>
          ) : (
            <button
              onClick={onSignIn}
              className="frost-btn bg-[#0284c7] px-3.5 py-2 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Войти (Google)</span>
            </button>
          )}
        </div>
      </div>

      {/* Player preview card */}
      <div className="frost-panel-amber bg-[#14253b] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-[#0b1524] border-2 border-[#4c7ea8] flex items-center justify-center shrink-0">
            <HeroSprite spriteKey={featuredHeroKey} name={playerName} size={48} />
          </div>
          <div>
            <div className="font-heading font-bold text-lg text-white flex items-center gap-2">
              <span>{playerName}</span>
              <span className="bg-amber-400 text-[#09111e] font-pixel text-[9px] px-1.5 py-0.5">
                ТЫ
              </span>
            </div>
            <div className="text-xs text-sky-200/80 tabular-nums mt-0.5">
              Уровень {playerLevel} · Лучшая волна {bestWave} · Сила {squadPower.toLocaleString()}
            </div>
          </div>
        </div>
        {statusMsg && (
          <div className="text-xs font-bold text-emerald-300 bg-[#0d2b1f] border border-emerald-500/50 px-3 py-1.5">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="text-xs font-bold text-rose-300 bg-[#2d121d] border border-rose-500/50 px-3 py-1.5">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Live Ranking Table */}
      <div className="frost-panel bg-[#122033] overflow-hidden">
        <div className="grid grid-cols-12 bg-[#0c1727] px-4 py-3 text-xs font-heading font-bold text-amber-300 border-b-2 border-[#2a4365]">
          <div className="col-span-2 text-center">Ранг</div>
          <div className="col-span-5">Игрок</div>
          <div className="col-span-2 text-center">Сила</div>
          <div className="col-span-3 text-right">Лучшая волна</div>
        </div>

        {loading ? (
          <div className="py-14 flex flex-col items-center justify-center gap-3 text-sky-200">
            <PixelSnowflake size={30} />
            <span className="text-sm font-bold">Загрузка живых игроков...</span>
          </div>
        ) : entries.length === 0 ? (
          <div className="py-14 px-6 flex flex-col items-center justify-center gap-3 text-center">
            <PixelRankBadge rank={1} size={64} />
            <div className="font-heading font-bold text-xl text-white">
              Пока никто не записал свой рекорд
            </div>
            <p className="text-xs text-sky-200/80 max-w-sm">
              Здесь отображаются только реальные игроки без ботов. Войди через Google и стань первым чемпионом!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#203652] tabular-nums">
            {entries.map((entry, idx) => {
              const rank = idx + 1;
              const isMe = Boolean(user && entry.uid === user.uid);
              return (
                <div
                  key={entry.uid}
                  className={`grid grid-cols-12 px-4 py-3 items-center transition-colors ${
                    rank === 1
                      ? 'bg-[#2a2716]/70'
                      : rank === 2
                      ? 'bg-[#1a2b40]/80'
                      : rank === 3
                      ? 'bg-[#2a2016]/70'
                      : isMe
                      ? 'bg-[#1c3554]'
                      : 'hover:bg-[#172840]'
                  }`}
                >
                  <div className="col-span-2 flex items-center justify-center">
                    <PixelRankBadge rank={rank} size={rank <= 3 ? 58 : 44} />
                  </div>
                  <div className="col-span-5 flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 bg-[#0b1524] border-2 border-[#4c7ea8] flex items-center justify-center shrink-0">
                      <HeroSprite
                        spriteKey={entry.avatarHeroKey}
                        name={entry.displayName}
                        size={38}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-heading font-bold text-base text-white flex items-center gap-1.5 truncate">
                        <span className="truncate">{entry.displayName}</span>
                        {isMe && (
                          <span className="bg-amber-400 text-[#09111e] font-pixel text-[8px] px-1.5 py-0.5 shrink-0">
                            ТЫ
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-sky-200/75">Уровень {entry.playerLevel}</div>
                    </div>
                  </div>
                  <div className="col-span-2 text-center font-pixel text-[11px] text-sky-300">
                    {entry.power.toLocaleString()}
                  </div>
                  <div className="col-span-3 text-right font-pixel text-sm text-amber-300">
                    {entry.bestWave}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
