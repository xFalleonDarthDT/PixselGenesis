import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { LogIn, Mail, CheckCircle2, AlertCircle, Clock, Crown } from 'lucide-react';
import {
  LeaderboardEntry,
  LEADERBOARD_MAX_RANK,
  getLeaderboardCycleId,
  getLeaderboardSnapshot,
  getNextLeaderboardResetAt,
} from '../services/leaderboard';
import { HeroSpriteKey } from '../types';
import { HeroSprite, PixelTrophy, PixelRankBadge, PixelSnowflake } from './PixelArt';
import { ScreenBackdrop } from './ScreenBackdrop';
import { soundManager } from '../utils/audio';

interface RanksModalProps {
  user: User | null;
  emailVerified: boolean;
  playerName: string;
  playerLevel: number;
  bestWave: number;
  squadPower: number;
  featuredHeroKey: HeroSpriteKey;
  onSignIn: () => Promise<string | null>;
  onEmailSignIn: (email: string, password: string) => Promise<string | null>;
  onEmailSignUp: (email: string, password: string, displayName: string) => Promise<string | null>;
  onResendVerification: () => Promise<string | null>;
  onRefreshAuthUser: () => Promise<boolean>;
}

function formatLeaderboardError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (lower.includes('quota')) {
    return 'Лимит запросов базы данных временно исчерпан. Таблица обновится автоматически.';
  }
  if (lower.includes('offline') || lower.includes('network') || lower.includes('unavailable')) {
    return 'Нет соединения с базой рейтинга. Проверьте интернет.';
  }
  return 'Не удалось загрузить таблицу лидеров. Она обновится автоматически.';
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export const RanksModal: React.FC<RanksModalProps> = ({
  user,
  emailVerified,
  playerName,
  playerLevel,
  bestWave,
  squadPower,
  featuredHeroKey,
  onSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onResendVerification,
  onRefreshAuthUser,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const [loadedCycleId, setLoadedCycleId] = useState(() => getLeaderboardCycleId(Date.now()));
  const [authBusy, setAuthBusy] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailDraft, setEmailDraft] = useState('');
  const [passwordDraft, setPasswordDraft] = useState('');
  const [nickDraft, setNickDraft] = useState(playerName);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadSnapshot = async (forceRefresh = false) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const snap = await getLeaderboardSnapshot(forceRefresh);
      setEntries(snap.entries.slice(0, LEADERBOARD_MAX_RANK));
      setLoadedCycleId(snap.cycleId);
    } catch (err) {
      setErrorMsg(formatLeaderboardError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSnapshot(false);
  }, []);

  // Tick countdown & auto-reload every time the 2-hour cycle rolls over
  useEffect(() => {
    const id = window.setInterval(() => {
      const ts = Date.now();
      setNow(ts);
      const currentCycle = getLeaderboardCycleId(ts);
      if (currentCycle !== loadedCycleId) {
        loadSnapshot(true);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [loadedCycleId]);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const err = await onSignIn();
      if (err) setErrorMsg(err);
      else setStatusMsg('Вход через Google выполнен! Ваш рекорд попадает в рейтинг автоматически.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailDraft.trim() || passwordDraft.length < 6) {
      setErrorMsg('Введите почту и пароль не короче 6 символов.');
      return;
    }
    setAuthBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const err =
        authMode === 'login'
          ? await onEmailSignIn(emailDraft, passwordDraft)
          : await onEmailSignUp(emailDraft, passwordDraft, nickDraft || playerName);
      if (err) {
        setErrorMsg(err);
      } else {
        setPasswordDraft('');
        setShowEmailForm(false);
        setStatusMsg(
          authMode === 'login'
            ? 'Вход выполнен! Рекорд обновляется в таблице лидеров автоматически.'
            : 'Аккаунт создан! Подтвердите почту из письма — рекорд будет обновляться автоматически.'
        );
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResend = async () => {
    setAuthBusy(true);
    setErrorMsg(null);
    const err = await onResendVerification();
    setAuthBusy(false);
    if (err) setErrorMsg(err);
    else setStatusMsg('Письмо с подтверждением отправлено повторно.');
  };

  const handleCheckVerified = async () => {
    setAuthBusy(true);
    setErrorMsg(null);
    const ok = await onRefreshAuthUser();
    setAuthBusy(false);
    if (ok) {
      soundManager.playBell();
      setStatusMsg('Почта подтверждена! Ваш рекорд теперь участвует в автоматическом обновлении.');
    } else {
      setErrorMsg('Почта пока не подтверждена. Откройте ссылку из письма и проверьте снова.');
    }
  };

  const nextResetMs = Math.max(0, getNextLeaderboardResetAt(now) - now);
  const myIndex = user ? entries.findIndex((entry) => entry.uid === user.uid) : -1;
  const myRank = myIndex >= 0 ? myIndex + 1 : null;
  const topThree = entries.slice(0, 3);
  const restEntries = entries.slice(3);

  const podiumStyles = [
    {
      label: '1 МЕСТО',
      card: 'bg-gradient-to-b from-[#66460b]/95 via-[#47300a]/95 to-[#2b1d07]/95 border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.45)]',
      badge: 'bg-amber-300 text-[#231402]',
    },
    {
      label: '2 МЕСТО',
      card: 'bg-gradient-to-b from-[#2c4e7d]/95 via-[#1f3b61]/95 to-[#162a47]/95 border-sky-200 shadow-[0_0_18px_rgba(186,230,253,0.3)]',
      badge: 'bg-sky-200 text-[#0c2340]',
    },
    {
      label: '3 МЕСТО',
      card: 'bg-gradient-to-b from-[#61361c]/95 via-[#452613]/95 to-[#2b170b]/95 border-orange-300 shadow-[0_0_18px_rgba(253,186,116,0.3)]',
      badge: 'bg-orange-300 text-[#261105]',
    },
  ];

  return (
    <ScreenBackdrop theme="leaderboard" className="p-2.5 sm:p-3 lg:p-4 overflow-y-auto gap-2.5 lg:gap-3.5">
      {/* Header Bar */}
      <div className="store-glass px-3 lg:px-4 py-2 lg:py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <PixelTrophy size={26} />
          <div>
            <h2 className="font-heading font-bold text-lg sm:text-2xl text-white pixel-text-shadow leading-tight">
              Таблица лидеров
            </h2>
            <p className="hidden sm:block text-[11px] text-sky-100/95">
              ТОП 1–{LEADERBOARD_MAX_RANK} лучших игроков. Автоматическое обновление каждые 2 часа.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-[#0f2b52]/92 border-2 border-amber-300/80 px-2.5 py-1 flex items-center gap-1.5 text-[10px] sm:text-xs font-pixel text-amber-200 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="hidden sm:inline font-heading font-bold text-xs text-sky-100">Обновление через</span>
            <span>{formatCountdown(nextResetMs)}</span>
          </div>

          {!user && (
            <>
              <button
                onClick={handleGoogleSignIn}
                disabled={authBusy}
                className="frost-btn bg-[#0284c7] px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-white flex items-center gap-1 cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Google</span>
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  setShowEmailForm((prev) => !prev);
                  setErrorMsg(null);
                }}
                className="frost-btn bg-[#274873] px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Почта</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Email/Password Auth Drawer */}
      {!user && showEmailForm && (
        <form
          onSubmit={handleEmailSubmit}
          className="frost-panel bg-[#132f58]/95 p-3.5 sm:p-4 flex flex-col gap-3 shrink-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setErrorMsg(null);
                }}
                className={`frost-btn px-3 py-1 text-xs font-bold cursor-pointer ${
                  authMode === 'login' ? 'bg-[#0284c7] text-white' : 'bg-[#1f3d66] text-sky-100'
                }`}
              >
                Вход по почте
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setErrorMsg(null);
                }}
                className={`frost-btn px-3 py-1 text-xs font-bold cursor-pointer ${
                  authMode === 'register' ? 'bg-[#16a34a] text-white' : 'bg-[#1f3d66] text-sky-100'
                }`}
              >
                Регистрация
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowEmailForm(false)}
              className="text-xs font-bold text-sky-200 hover:text-white cursor-pointer"
            >
              Скрыть
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {authMode === 'register' && (
              <input
                type="text"
                maxLength={24}
                value={nickDraft}
                onChange={(e) => setNickDraft(e.target.value)}
                placeholder="Никнейм в рейтинге"
                className="bg-[#0d2240] border-2 border-[#4d82ba] px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-300"
              />
            )}
            <input
              type="email"
              required
              autoComplete="email"
              value={emailDraft}
              onChange={(e) => setEmailDraft(e.target.value)}
              placeholder="Почта (example@mail.ru)"
              className="bg-[#0d2240] border-2 border-[#4d82ba] px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-300"
            />
            <input
              type="password"
              required
              minLength={6}
              autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              value={passwordDraft}
              onChange={(e) => setPasswordDraft(e.target.value)}
              placeholder="Пароль (от 6 символов)"
              className="bg-[#0d2240] border-2 border-[#4d82ba] px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-300"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={authBusy}
              className="frost-btn bg-[#16a34a] px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
            >
              {authBusy ? 'Загрузка...' : authMode === 'login' ? 'Войти' : 'Создать аккаунт'}
            </button>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authBusy}
              className="frost-btn bg-[#0284c7] px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
            >
              Или через Google
            </button>
          </div>
        </form>
      )}

      {/* Email Verification Warning */}
      {user && !emailVerified && (
        <div className="bg-[#4a2f0f]/95 border-2 border-amber-300 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-50 shrink-0">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              Почта <strong>{user.email}</strong> не подтверждена. Перейдите по ссылке из письма, чтобы участвовать в топе.
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleResend}
              disabled={authBusy}
              className="frost-btn bg-[#b45309] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
            >
              Отправить снова
            </button>
            <button
              onClick={handleCheckVerified}
              disabled={authBusy}
              className="frost-btn bg-[#16a34a] px-3 py-1.5 text-[11px] font-bold text-white flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Я подтвердил</span>
            </button>
          </div>
        </div>
      )}

      {/* Personal Current Standing Card (always pinned at the top!) */}
      <div className="frost-panel-amber bg-gradient-to-r from-[#1c4478]/95 via-[#183864]/95 to-[#2d3b66]/95 px-3 lg:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="min-w-[68px] px-2.5 py-1.5 bg-[#0e2240] border-2 border-amber-300 flex flex-col items-center justify-center shrink-0 tabular-nums">
            <span className="text-[8px] font-heading font-bold text-amber-200 leading-none uppercase">
              Место
            </span>
            <span className="font-pixel text-xs sm:text-sm text-amber-300 leading-tight mt-0.5">
              {myRank ? `#${myRank}` : `>${LEADERBOARD_MAX_RANK}`}
            </span>
          </div>

          <div className="w-10 h-10 bg-[#0d2240] border-2 border-sky-300 flex items-center justify-center shrink-0">
            <HeroSprite spriteKey={featuredHeroKey} name={playerName} size={36} />
          </div>

          <div className="min-w-0">
            <div className="font-heading font-bold text-base sm:text-lg text-white flex items-center gap-2 truncate">
              <span className="truncate">{playerName}</span>
              <span className="bg-amber-300 text-[#0b1628] font-pixel text-[8px] px-1.5 py-0.5 shrink-0">
                ВЫ
              </span>
            </div>
            <div className="text-[11px] sm:text-xs text-sky-100 tabular-nums">
              Ур.{playerLevel} · Волна {bestWave} · Сила {squadPower.toLocaleString()}
              {!myRank && (
                <span className="ml-2 text-amber-200 font-bold">
                  (Вне топ-{LEADERBOARD_MAX_RANK})
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          {!user && (
            <span className="text-[10px] sm:text-[11px] font-bold text-amber-200">
              Войдите, чтобы занять место в ТОП-{LEADERBOARD_MAX_RANK}
            </span>
          )}
          {statusMsg && (
            <div className="text-[11px] font-bold text-emerald-200 bg-[#0d3326] border border-emerald-400/70 px-2.5 py-1">
              {statusMsg}
            </div>
          )}
          {errorMsg && (
            <div className="text-[11px] font-bold text-rose-100 bg-[#471625] border border-rose-400/70 px-2.5 py-1">
              {errorMsg}
            </div>
          )}
        </div>
      </div>

      {/* Grand Hall TOP 3 Podium Cards */}
      {!loading && topThree.length > 0 && (
        <div
          className={`grid gap-2 lg:gap-3 shrink-0 w-full mx-auto ${
            topThree.length === 1
              ? 'grid-cols-1 max-w-sm'
              : topThree.length === 2
              ? 'grid-cols-2 max-w-xl'
              : 'grid-cols-3'
          }`}
        >
          {topThree.map((entry, idx) => {
            const st = podiumStyles[idx];
            const isMe = Boolean(user && entry.uid === user.uid);
            return (
              <div
                key={entry.uid}
                className={`border-2 p-2 sm:p-3 flex flex-col items-center text-center gap-1 relative overflow-hidden ${st.card}`}
              >
                <div className="flex items-center gap-1">
                  {idx === 0 && <Crown className="w-3.5 h-3.5 text-amber-300" />}
                  <span className={`font-pixel text-[7px] sm:text-[8px] px-1.5 py-0.5 ${st.badge}`}>
                    {st.label}
                  </span>
                </div>
                <div className="w-11 h-11 sm:w-14 sm:h-14 bg-[#0b1f3d]/80 border-2 border-white/40 flex items-center justify-center">
                  <HeroSprite
                    spriteKey={entry.avatarHeroKey}
                    name={entry.displayName}
                    size={48}
                    className="max-w-full max-h-full"
                  />
                </div>
                <div className="font-heading font-bold text-xs sm:text-base text-white truncate max-w-full pixel-text-shadow">
                  {entry.displayName}
                  {isMe ? ' (Вы)' : ''}
                </div>
                <div className="font-pixel text-[10px] sm:text-xs text-amber-200 tabular-nums">
                  Волна {entry.bestWave}
                </div>
                <div className="text-[9px] sm:text-[11px] text-sky-100/90 tabular-nums">
                  Сила {entry.power.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TOP 1–300 Ranking Table */}
      <div className="frost-panel bg-[#14335e]/92 overflow-hidden flex-1 min-h-[180px] flex flex-col">
        <div className="grid grid-cols-12 bg-[#0e274a] px-2.5 sm:px-3 py-2 text-[10px] sm:text-xs font-heading font-bold text-amber-300 border-b-2 border-[#4d84bd] shrink-0">
          <div className="col-span-2 text-center">Место</div>
          <div className="col-span-5">Игрок</div>
          <div className="col-span-3 sm:col-span-2 text-center">Сила</div>
          <div className="col-span-2 sm:col-span-3 text-right">Волна</div>
        </div>

        {loading ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-sky-100">
            <PixelSnowflake size={26} />
            <span className="text-xs font-bold">Загрузка таблицы лидеров...</span>
          </div>
        ) : entries.length === 0 ? (
          <div className="py-8 sm:py-10 px-4 flex flex-col items-center justify-center gap-2 text-center">
            <PixelRankBadge rank={1} size={46} />
            <div className="font-heading font-bold text-base sm:text-lg text-white">
              Таблица лидеров пока пуста
            </div>
            <p className="text-[11px] text-sky-100 max-w-sm">
              Войдите через Google или почту — ваш рекорд попадёт в ТОП-{LEADERBOARD_MAX_RANK} автоматически!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#335b8a] overflow-y-auto tabular-nums">
            {(restEntries.length > 0 ? restEntries : entries).map((entry, idx) => {
              const rank = restEntries.length > 0 ? idx + 4 : idx + 1;
              const isMe = Boolean(user && entry.uid === user.uid);
              return (
                <div
                  key={entry.uid}
                  className={`grid grid-cols-12 px-2 sm:px-3 py-1.5 items-center transition-colors ${
                    isMe
                      ? 'bg-[#1f568f]/95 border-l-4 border-amber-300'
                      : idx % 2 === 0
                      ? 'bg-[#163866]/85'
                      : 'bg-[#122e54]/85'
                  }`}
                >
                  <div className="col-span-2 flex items-center justify-center">
                    <span className="font-pixel text-[10px] sm:text-xs text-sky-100">
                      #{rank}
                    </span>
                  </div>
                  <div className="col-span-5 flex items-center gap-2 min-w-0">
                    <div className="hidden sm:flex w-8 h-8 bg-[#0e2342] border border-[#6ab0e8] items-center justify-center shrink-0">
                      <HeroSprite
                        spriteKey={entry.avatarHeroKey}
                        name={entry.displayName}
                        size={30}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-heading font-bold text-sm sm:text-base text-white flex items-center gap-1 truncate">
                        <span className="truncate">{entry.displayName}</span>
                        {isMe && (
                          <span className="bg-amber-300 text-[#09111e] font-pixel text-[7px] px-1 py-0.5 shrink-0">
                            ВЫ
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-sky-100/85">
                        Ур.{entry.playerLevel}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-3 sm:col-span-2 text-center font-pixel text-[9px] sm:text-[11px] text-sky-200 truncate">
                    {entry.power.toLocaleString()}
                  </div>
                  <div className="col-span-2 sm:col-span-3 text-right font-pixel text-xs sm:text-sm text-amber-300">
                    {entry.bestWave}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ScreenBackdrop>
  );
};
