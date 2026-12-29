import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { RefreshCw, LogIn, LogOut, Upload, Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { LeaderboardEntry, fetchLeaderboard, publishPlayerScore } from '../services/leaderboard';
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
  onSignOut: () => void;
}

function formatLeaderboardError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw === 'AUTH_REQUIRED') return 'Сначала войдите в аккаунт через Google или почту.';
  if (raw === 'EMAIL_NOT_VERIFIED') {
    return 'Подтвердите электронную почту по ссылке из письма, затем нажмите «Я подтвердил — обновить».';
  }
  const lower = raw.toLowerCase();
  if (lower.includes('quota')) {
    return 'Лимит запросов базы данных временно исчерпан. Попробуйте позже.';
  }
  if (lower.includes('offline') || lower.includes('network') || lower.includes('unavailable')) {
    return 'Нет соединения с базой рейтинга. Проверьте интернет и повторите.';
  }
  if (lower.includes('permission') || lower.includes('insufficient')) {
    return 'Нет доступа для записи рекорда. Убедитесь, что вы вошли и подтвердили почту.';
  }
  return fallback;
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
  onSignOut,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailDraft, setEmailDraft] = useState('');
  const [passwordDraft, setPasswordDraft] = useState('');
  const [nickDraft, setNickDraft] = useState(playerName);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadEntries = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await fetchLeaderboard(25);
      setEntries(list);
    } catch (err) {
      setErrorMsg(formatLeaderboardError(err, 'Не удалось загрузить таблицу лидеров. Попробуй обновить.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const err = await onSignIn();
      if (err) setErrorMsg(err);
      else setStatusMsg('Вход через Google выполнен!');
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
            ? 'Вход по почте выполнен!'
            : 'Аккаунт создан! Мы отправили письмо подтверждения на вашу почту.'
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
    else setStatusMsg('Письмо с подтверждением отправлено повторно. Проверьте папку «Спам».');
  };

  const handleCheckVerified = async () => {
    setAuthBusy(true);
    setErrorMsg(null);
    const ok = await onRefreshAuthUser();
    setAuthBusy(false);
    if (ok) {
      soundManager.playBell();
      setStatusMsg('Почта подтверждена! Теперь можно публиковать рекорд.');
    } else {
      setErrorMsg('Почта пока не подтверждена. Откройте ссылку из письма и попробуйте снова.');
    }
  };

  const handlePublish = async () => {
    if (!user) {
      setShowEmailForm(true);
      setErrorMsg('Войдите через Google или по почте, чтобы опубликовать рекорд.');
      return;
    }
    if (!emailVerified) {
      setErrorMsg('Сначала подтвердите электронную почту по ссылке из письма.');
      return;
    }
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await publishPlayerScore({
        displayName: playerName,
        bestWave: Math.max(1, bestWave),
        playerLevel,
        power: squadPower,
        avatarHeroKey: featuredHeroKey,
      });
      soundManager.playBell();
      setStatusMsg('Твой результат опубликован в живом рейтинге!');
      await loadEntries();
    } catch (err) {
      setErrorMsg(formatLeaderboardError(err, 'Не удалось сохранить рекорд. Попробуйте ещё раз.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenBackdrop theme="citadel" className="p-3 sm:p-5 md:p-6 overflow-y-auto gap-3 sm:gap-5">
      <div className="frost-panel bg-[#173660]/90 px-3 sm:px-4 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <PixelTrophy size={28} />
          <div>
            <h2 className="font-heading font-bold text-lg sm:text-2xl text-white pixel-text-shadow leading-tight">
              Живой рейтинг игроков
            </h2>
            <p className="text-[11px] sm:text-xs text-sky-100">
              Только настоящие игроки — без ботов.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => {
              soundManager.playClick();
              loadEntries();
            }}
            className="frost-btn bg-[#23497a] px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-sky-50 flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Обновить</span>
          </button>

          <button
            onClick={handlePublish}
            disabled={saving}
            className="frost-btn bg-[#e5a93c] px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-[#09111e] flex items-center gap-1 cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{saving ? 'Сохранение...' : user ? 'Опубликовать' : 'В топ'}</span>
          </button>

          {user ? (
            <button
              onClick={onSignOut}
              className="frost-btn bg-[#2e4d78] px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-slate-100 flex items-center gap-1 cursor-pointer"
              aria-label="Выйти из аккаунта"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Выйти</span>
            </button>
          ) : (
            <>
              <button
                onClick={handleGoogleSignIn}
                disabled={authBusy}
                className="frost-btn bg-[#0284c7] px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white flex items-center gap-1 cursor-pointer disabled:opacity-60"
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
                className="frost-btn bg-[#334155] px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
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
          className="frost-panel bg-[#132c4f]/95 p-3.5 sm:p-4 flex flex-col gap-3"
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
        <div className="bg-[#3b2912]/95 border-2 border-amber-400 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              Почта <strong>{user.email}</strong> не подтверждена. Перейдите по ссылке из письма, чтобы попасть в рейтинг и облако.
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

      {/* Player preview card */}
      <div className="frost-panel-amber bg-[#1a3a66]/92 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#10294d] border-2 border-[#6ab0e8] flex items-center justify-center shrink-0">
            <HeroSprite spriteKey={featuredHeroKey} name={playerName} size={44} />
          </div>
          <div className="min-w-0">
            <div className="font-heading font-bold text-base sm:text-lg text-white flex items-center gap-2 truncate">
              <span className="truncate">{playerName}</span>
              <span className="bg-amber-400 text-[#09111e] font-pixel text-[8px] px-1.5 py-0.5 shrink-0">
                ТЫ
              </span>
            </div>
            <div className="text-[11px] sm:text-xs text-sky-100 tabular-nums mt-0.5">
              Ур.{playerLevel} · Волна {bestWave} · Сила {squadPower.toLocaleString()}
            </div>
          </div>
        </div>
        {statusMsg && (
          <div className="text-[11px] sm:text-xs font-bold text-emerald-300 bg-[#0d3326] border border-emerald-400/60 px-2.5 py-1.5">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="text-[11px] sm:text-xs font-bold text-rose-200 bg-[#3d1624] border border-rose-400/60 px-2.5 py-1.5">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Live Ranking Table */}
      <div className="frost-panel bg-[#173660]/92 overflow-hidden">
        <div className="grid grid-cols-12 bg-[#122b4f] px-2.5 sm:px-4 py-2.5 text-[11px] sm:text-xs font-heading font-bold text-amber-300 border-b-2 border-[#4a7bb0]">
          <div className="col-span-2 text-center">#</div>
          <div className="col-span-5">Игрок</div>
          <div className="col-span-3 sm:col-span-2 text-center">Сила</div>
          <div className="col-span-2 sm:col-span-3 text-right">Волна</div>
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-sky-100">
            <PixelSnowflake size={30} />
            <span className="text-xs sm:text-sm font-bold">Загрузка живых игроков...</span>
          </div>
        ) : entries.length === 0 ? (
          <div className="py-10 sm:py-14 px-4 flex flex-col items-center justify-center gap-2.5 text-center">
            <PixelRankBadge rank={1} size={56} />
            <div className="font-heading font-bold text-lg sm:text-xl text-white">
              Пока никто не записал свой рекорд
            </div>
            <p className="text-[11px] sm:text-xs text-sky-100 max-w-sm">
              Войди через Google или почту и нажми «Опубликовать», чтобы стать первым чемпионом!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#335b8a] tabular-nums">
            {entries.map((entry, idx) => {
              const rank = idx + 1;
              const isMe = Boolean(user && entry.uid === user.uid);
              return (
                <div
                  key={entry.uid}
                  className={`grid grid-cols-12 px-2 sm:px-4 py-2.5 items-center transition-colors ${
                    rank === 1
                      ? 'bg-[#3b3519]/80'
                      : rank === 2
                      ? 'bg-[#213e66]/85'
                      : rank === 3
                      ? 'bg-[#3b2919]/80'
                      : isMe
                      ? 'bg-[#1f497a]/90'
                      : 'hover:bg-[#1f4270]/85'
                  }`}
                >
                  <div className="col-span-2 flex items-center justify-center">
                    <PixelRankBadge rank={rank} size={rank <= 3 ? 42 : 34} />
                  </div>
                  <div className="col-span-5 flex items-center gap-2 sm:gap-3 min-w-0">
                    <div className="hidden sm:flex w-10 h-10 bg-[#10294d] border-2 border-[#6ab0e8] items-center justify-center shrink-0">
                      <HeroSprite
                        spriteKey={entry.avatarHeroKey}
                        name={entry.displayName}
                        size={36}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-heading font-bold text-sm sm:text-base text-white flex items-center gap-1 truncate">
                        <span className="truncate">{entry.displayName}</span>
                        {isMe && (
                          <span className="bg-amber-400 text-[#09111e] font-pixel text-[7px] px-1 py-0.5 shrink-0">
                            ТЫ
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-sky-100/85">Ур.{entry.playerLevel}</div>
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
