import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { LogIn, Mail, CheckCircle2, AlertCircle, Clock, Crown, Sparkles, X } from 'lucide-react';
import {
  LeaderboardEntry,
  LEADERBOARD_MAX_RANK,
  getLeaderboardCycleId,
  getLeaderboardSnapshot,
  getNextLeaderboardResetAt,
} from '../services/leaderboard';
import { HeroSpriteKey, PlayerProfile } from '../types';
import { getCardMeta, getFrameMeta } from '../data/cosmeticsData';
import { CARD_ART_MAP } from '../assets/sprites';
import { AvatarWithFrame, ProfileCardBanner } from './ProfileCosmetics';
import { PixelTrophy, PixelRankBadge, PixelSnowflake } from './PixelArt';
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
  profile: PlayerProfile;
  onOpenProfile?: () => void;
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
  profile,
  onOpenProfile,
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
  const [inspectedEntry, setInspectedEntry] = useState<LeaderboardEntry | null>(null);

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
      card: 'bg-gradient-to-b from-[#3d2907]/92 via-[#241805]/94 to-[#140e04]/95 border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.42)]',
      badge: 'bg-amber-300 text-[#231402]',
    },
    {
      label: '2 МЕСТО',
      card: 'bg-gradient-to-b from-[#252a36]/92 via-[#191d26]/94 to-[#11131a]/95 border-slate-200 shadow-[0_0_18px_rgba(226,232,240,0.28)]',
      badge: 'bg-slate-200 text-[#0e1117]',
    },
    {
      label: '3 МЕСТО',
      card: 'bg-gradient-to-b from-[#3d2111]/92 via-[#26140a]/94 to-[#160b05]/95 border-orange-300 shadow-[0_0_18px_rgba(253,186,116,0.3)]',
      badge: 'bg-orange-300 text-[#261105]',
    },
  ];

  const myDisplayAvatarKey = profile.avatarHeroKey || featuredHeroKey;

  return (
    <ScreenBackdrop theme="leaderboard" className="p-1.5 lg:p-4 overflow-y-auto gap-1.5 lg:gap-3.5">
      {/* Header Bar */}
      <div className="store-glass px-2.5 lg:px-4 py-1 lg:py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <PixelTrophy size={22} />
          <div>
            <h2 className="font-heading font-bold text-sm lg:text-2xl text-white pixel-text-shadow leading-tight">
              Таблица лидеров
            </h2>
            <p className="hidden lg:block text-[11px] text-sky-100/95">
              ТОП 1–{LEADERBOARD_MAX_RANK} лучших игроков. Нажмите на любого бойца, чтобы осмотреть карточку профиля.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
          <div className="bg-[#12151e]/92 border-2 border-amber-300/80 px-2 py-0.5 lg:py-1 flex items-center gap-1 text-[9px] lg:text-xs font-pixel text-amber-200 tabular-nums">
            <Clock className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-amber-300 shrink-0" />
            <span className="hidden lg:inline font-heading font-bold text-xs text-slate-200">Обновление через</span>
            <span>{formatCountdown(nextResetMs)}</span>
          </div>

          {!user && (
            <>
              <button
                onClick={handleGoogleSignIn}
                disabled={authBusy}
                className="frost-btn bg-[#2563eb] px-2.5 lg:px-3.5 py-1 lg:py-1.5 text-[10px] lg:text-xs font-bold text-white flex items-center gap-1 cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                <span>Google</span>
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  setShowEmailForm((prev) => !prev);
                  setErrorMsg(null);
                }}
                className="frost-btn bg-[#252a38] px-2.5 lg:px-3.5 py-1 lg:py-1.5 text-[10px] lg:text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
              >
                <Mail className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                <span>Почта</span>
              </button>
            </>
          )}
        </div>
      </div>

      {!user && showEmailForm && (
        <form
          onSubmit={handleEmailSubmit}
          className="frost-panel bg-[#141822]/95 p-2.5 lg:p-4 flex flex-col gap-2 lg:gap-3 shrink-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setErrorMsg(null);
                }}
                className={`frost-btn px-2.5 lg:px-3 py-1 text-[11px] lg:text-xs font-bold cursor-pointer ${
                  authMode === 'login' ? 'bg-[#0284c7] text-white' : 'bg-[#232836] text-slate-200'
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
                className={`frost-btn px-2.5 lg:px-3 py-1 text-[11px] lg:text-xs font-bold cursor-pointer ${
                  authMode === 'register' ? 'bg-[#16a34a] text-white' : 'bg-[#232836] text-slate-200'
                }`}
              >
                Регистрация
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowEmailForm(false)}
              className="text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
            >
              Скрыть
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 lg:gap-2">
            {authMode === 'register' && (
              <input
                type="text"
                maxLength={24}
                value={nickDraft}
                onChange={(e) => setNickDraft(e.target.value)}
                placeholder="Никнейм в рейтинге"
                className="bg-[#0e1118] border-2 border-[#475569] px-2.5 py-1.5 lg:py-2 text-xs text-white focus:outline-none focus:border-amber-300"
              />
            )}
            <input
              type="email"
              required
              autoComplete="email"
              value={emailDraft}
              onChange={(e) => setEmailDraft(e.target.value)}
              placeholder="Почта (example@mail.ru)"
              className="bg-[#0e1118] border-2 border-[#475569] px-2.5 py-1.5 lg:py-2 text-xs text-white focus:outline-none focus:border-amber-300"
            />
            <input
              type="password"
              required
              minLength={6}
              autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              value={passwordDraft}
              onChange={(e) => setPasswordDraft(e.target.value)}
              placeholder="Пароль (от 6 символов)"
              className="bg-[#0e1118] border-2 border-[#475569] px-2.5 py-1.5 lg:py-2 text-xs text-white focus:outline-none focus:border-amber-300"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={authBusy}
              className="frost-btn bg-[#16a34a] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
            >
              {authBusy ? 'Загрузка...' : authMode === 'login' ? 'Войти' : 'Создать аккаунт'}
            </button>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authBusy}
              className="frost-btn bg-[#0284c7] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
            >
              Или через Google
            </button>
          </div>
        </form>
      )}

      {user && !emailVerified && (
        <div className="bg-[#4a2f0f]/95 border-2 border-amber-300 p-2 lg:p-3 flex flex-wrap items-center justify-between gap-2 text-[11px] lg:text-xs text-amber-50 shrink-0">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-amber-300 shrink-0" />
            <span>
              Почта <strong>{user.email}</strong> не подтверждена. Перейдите по ссылке из письма, чтобы участвовать в топе.
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={handleResend}
              disabled={authBusy}
              className="frost-btn bg-[#b45309] px-2.5 py-1 text-[10px] lg:text-[11px] font-bold text-white cursor-pointer"
            >
              Отправить снова
            </button>
            <button
              onClick={handleCheckVerified}
              disabled={authBusy}
              className="frost-btn bg-[#16a34a] px-2.5 py-1 text-[10px] lg:text-[11px] font-bold text-white flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
              <span>Я подтвердил</span>
            </button>
          </div>
        </div>
      )}

      {/* Personal Current Standing Card (Equipped ProfileCardBanner) */}
      <div className="shrink-0 flex flex-col gap-1.5">
        <ProfileCardBanner
          cardId={profile.equippedCardId}
          frameId={profile.equippedFrameId}
          avatarType={profile.avatarType}
          avatarHeroKey={myDisplayAvatarKey}
          avatarCustomDataUrl={profile.avatarCustomDataUrl}
          displayName={playerName}
          bio={profile.bio}
          subtitle={`Ур.${playerLevel} · Волна ${bestWave} · Сила ${squadPower.toLocaleString()}${
            !myRank ? ` · (Вне топ-${LEADERBOARD_MAX_RANK})` : ''
          }`}
          rightSlot={
            <div className="flex items-center gap-2">
              {onOpenProfile && (
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onOpenProfile();
                  }}
                  className="frost-btn bg-[#d97706] px-2.5 py-1 text-[10px] lg:text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Профиль</span>
                </button>
              )}
              <div className="min-w-[54px] lg:min-w-[68px] px-2 lg:px-2.5 py-1 bg-[#10121a]/92 border-2 border-amber-300 flex flex-col items-center justify-center tabular-nums">
                <span className="text-[7px] lg:text-[8px] font-heading font-bold text-amber-200 leading-none uppercase">
                  Место
                </span>
                <span className="font-pixel text-[10px] lg:text-sm text-amber-300 leading-tight mt-0.5">
                  {myRank ? `#${myRank}` : `>${LEADERBOARD_MAX_RANK}`}
                </span>
              </div>
            </div>
          }
        />

        {!user && (
          <div className="bg-[#12151e]/88 border border-amber-300/65 px-2.5 py-1 text-[10px] lg:text-[11px] font-bold text-amber-100">
            Войдите через Google или почту, чтобы ваша карточка и VIP рамка попали в ТОП-{LEADERBOARD_MAX_RANK}
          </div>
        )}
        {statusMsg && (
          <div className="text-[10px] lg:text-[11px] font-bold text-emerald-200 bg-[#0d3326] border border-emerald-400/70 px-2 py-0.5">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="text-[10px] lg:text-[11px] font-bold text-rose-100 bg-[#471625] border border-rose-400/70 px-2 py-0.5">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Grand Hall TOP 3 Podium Cards */}
      {!loading && topThree.length > 0 && (
        <div
          className={`grid gap-1.5 lg:gap-3 shrink-0 w-full mx-auto ${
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
            const entryFrameId = isMe ? profile.equippedFrameId : (entry.frameId ?? 'frame_none');
            const entryCardId = isMe ? profile.equippedCardId : (entry.cardId ?? 'card_default');
            const hasVipCard = entryCardId === 'card_vip_emperor';

            return (
              <button
                key={entry.uid}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setInspectedEntry(entry);
                }}
                className={`border-2 p-2 lg:p-3 flex flex-col items-center text-center gap-1 lg:gap-1.5 relative overflow-hidden cursor-pointer hover:brightness-110 transition-all ${
                  hasVipCard
                    ? 'border-amber-400 bg-[#0d0f17] shadow-[0_0_24px_rgba(239,68,68,0.55),0_0_14px_rgba(251,191,36,0.45)] iridescent-sweep'
                    : st.card
                }`}
              >
                {hasVipCard && (
                  <>
                    <img
                      src={CARD_ART_MAP.card_vip_emperor}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none opacity-85"
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(6,7,12,0.52) 0%, rgba(10,12,20,0.72) 60%, rgba(6,7,12,0.88) 100%)',
                      }}
                      aria-hidden="true"
                    />
                  </>
                )}

                <div className="relative z-10 flex items-center gap-1">
                  {(idx === 0 || hasVipCard) && <Crown className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-amber-300" />}
                  <span className={`font-pixel text-[6.5px] lg:text-[8px] px-1 lg:px-1.5 py-0.5 ${st.badge}`}>
                    {st.label}
                  </span>
                  {hasVipCard && (
                    <span className="font-pixel text-[6px] lg:text-[7px] px-1 py-0.5 bg-gradient-to-r from-red-600 to-amber-500 text-white">
                      VIP
                    </span>
                  )}
                </div>

                <div className="relative z-10 my-0.5">
                  <AvatarWithFrame
                    avatarType={entry.avatarType ?? 'hero'}
                    avatarHeroKey={entry.avatarHeroKey}
                    avatarCustomDataUrl={entry.avatarCustomDataUrl}
                    frameId={entryFrameId}
                    name={entry.displayName}
                    size="md"
                  />
                </div>

                <div className="relative z-10 font-heading font-bold text-[11px] lg:text-base text-white truncate max-w-full pixel-text-shadow">
                  {entry.displayName}
                  {isMe ? ' (Вы)' : ''}
                </div>

                {entry.bio && (
                  <div className="relative z-10 text-[9px] lg:text-[10px] text-amber-100/90 italic truncate max-w-full pixel-text-shadow">
                    «{entry.bio}»
                  </div>
                )}

                <div className="relative z-10 font-pixel text-[9px] lg:text-xs text-amber-200 tabular-nums pixel-text-shadow">
                  Волна {entry.bestWave}
                </div>
                <div className="relative z-10 text-[8.5px] lg:text-[11px] text-sky-100/90 tabular-nums pixel-text-shadow">
                  Сила {entry.power.toLocaleString()}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* TOP 1–300 Ranking Table */}
      <div className="frost-panel bg-[#10131c]/78 backdrop-blur-sm overflow-hidden flex-1 min-h-[120px] flex flex-col">
        <div className="grid grid-cols-12 bg-[#0b0d14]/92 px-2 lg:px-3 py-1 lg:py-2 text-[9px] lg:text-xs font-heading font-bold text-amber-300 border-b-2 border-[#475569] shrink-0">
          <div className="col-span-2 text-center">Место</div>
          <div className="col-span-6">Игрок</div>
          <div className="col-span-2 text-center">Сила</div>
          <div className="col-span-2 text-right">Волна</div>
        </div>

        {loading ? (
          <div className="py-6 lg:py-10 flex flex-col items-center justify-center gap-2 text-slate-200">
            <PixelSnowflake size={22} />
            <span className="text-xs font-bold">Загрузка таблицы лидеров...</span>
          </div>
        ) : entries.length === 0 ? (
          <div className="py-5 lg:py-10 px-4 flex flex-col items-center justify-center gap-1.5 lg:gap-2 text-center">
            <PixelRankBadge rank={1} size={36} />
            <div className="font-heading font-bold text-sm lg:text-lg text-white">
              Таблица лидеров пока пуста
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#293040] overflow-y-auto tabular-nums">
            {(restEntries.length > 0 ? restEntries : entries).map((entry, idx) => {
              const rank = restEntries.length > 0 ? idx + 4 : idx + 1;
              const isMe = Boolean(user && entry.uid === user.uid);
              const entryFrameId = isMe ? profile.equippedFrameId : (entry.frameId ?? 'frame_none');
              const entryCardId = isMe ? profile.equippedCardId : (entry.cardId ?? 'card_default');
              const hasVipCard = entryCardId === 'card_vip_emperor';

              return (
                <button
                  key={entry.uid}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setInspectedEntry(entry);
                  }}
                  className={`relative overflow-hidden w-full text-left grid grid-cols-12 px-2 lg:px-3 py-1.5 lg:py-2 items-center transition-colors cursor-pointer hover:brightness-115 ${
                    hasVipCard
                      ? 'bg-[#120e14] border-l-4 border-amber-400 shadow-[inset_0_0_24px_rgba(239,68,68,0.35)] iridescent-sweep'
                      : isMe
                      ? 'bg-[#2a2212]/90 border-l-4 border-amber-300'
                      : idx % 2 === 0
                      ? 'bg-[#141722]/78'
                      : 'bg-[#0f121b]/78'
                  }`}
                >
                  {hasVipCard && (
                    <>
                      <img
                        src={CARD_ART_MAP.card_vip_emperor}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none opacity-80"
                      />
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(90deg, rgba(8,9,15,0.78) 0%, rgba(12,14,24,0.52) 55%, rgba(8,9,15,0.8) 100%)',
                        }}
                        aria-hidden="true"
                      />
                    </>
                  )}

                  <div className="relative z-10 col-span-2 flex items-center justify-center">
                    <span className="font-pixel text-[9px] lg:text-xs text-slate-200 pixel-text-shadow">
                      #{rank}
                    </span>
                  </div>
                  <div className="relative z-10 col-span-6 flex items-center gap-2 min-w-0">
                    <AvatarWithFrame
                      avatarType={entry.avatarType ?? 'hero'}
                      avatarHeroKey={entry.avatarHeroKey}
                      avatarCustomDataUrl={entry.avatarCustomDataUrl}
                      frameId={entryFrameId}
                      name={entry.displayName}
                      size="xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-heading font-bold text-xs lg:text-base text-white flex flex-wrap items-center gap-1 min-w-0 pixel-text-shadow">
                        {hasVipCard && (
                          <Crown className="w-3.5 h-3.5 text-amber-300 drop-shadow-[0_0_6px_#f59e0b] shrink-0" />
                        )}
                        <span className="truncate">{entry.displayName}</span>
                        {hasVipCard && (
                          <span className="bg-gradient-to-r from-red-600 to-amber-500 text-white font-pixel text-[6.5px] lg:text-[7px] px-1 py-0.5 shrink-0">
                            VIP
                          </span>
                        )}
                        {isMe && (
                          <span className="bg-amber-300 text-[#09111e] font-pixel text-[6.5px] lg:text-[7px] px-1 py-0.5 shrink-0">
                            ВЫ
                          </span>
                        )}
                      </div>
                      <div className="text-[9px] lg:text-[11px] text-slate-300 truncate pixel-text-shadow">
                        Ур.{entry.playerLevel}
                        {entry.bio ? ` · ${entry.bio}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="relative z-10 col-span-2 text-center font-pixel text-[8.5px] lg:text-[11px] text-cyan-200 truncate pixel-text-shadow">
                    {entry.power.toLocaleString()}
                  </div>
                  <div className="relative z-10 col-span-2 text-right font-pixel text-[10px] lg:text-sm text-amber-300 pixel-text-shadow">
                    {entry.bestWave}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Player Profile Inspect Modal */}
      {inspectedEntry && (
        <div
          className="fixed inset-0 z-[210] bg-black/82 flex items-center justify-center p-3"
          role="dialog"
          aria-modal="true"
          aria-label={`Профиль ${inspectedEntry.displayName}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectedEntry(null);
          }}
        >
          <div className="frost-panel bg-[#13161f] w-full max-w-2xl p-3 lg:p-5 flex flex-col gap-3.5 text-slate-50">
            <div className="flex items-center justify-between border-b border-[#3d4658] pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <h3 className="font-heading font-bold text-base lg:text-xl text-white">
                  Карточка игрока
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedEntry(null)}
                aria-label="Закрыть карточку игрока"
                className="frost-btn bg-[#252b3b] p-1 text-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ProfileCardBanner
              cardId={
                user && inspectedEntry.uid === user.uid
                  ? profile.equippedCardId
                  : (inspectedEntry.cardId ?? 'card_default')
              }
              frameId={
                user && inspectedEntry.uid === user.uid
                  ? profile.equippedFrameId
                  : (inspectedEntry.frameId ?? 'frame_none')
              }
              avatarType={inspectedEntry.avatarType ?? 'hero'}
              avatarHeroKey={inspectedEntry.avatarHeroKey}
              avatarCustomDataUrl={inspectedEntry.avatarCustomDataUrl}
              displayName={inspectedEntry.displayName}
              bio={inspectedEntry.bio ?? ''}
              subtitle={`Уровень ${inspectedEntry.playerLevel} · Лучшая волна ${inspectedEntry.bestWave}`}
            />

            <div className="grid grid-cols-3 gap-2 text-center bg-[#0e1118] border-2 border-[#3d4658] p-2.5 tabular-nums">
              <div>
                <div className="text-[10px] text-slate-300">Волна</div>
                <div className="font-pixel text-sm text-amber-300 mt-0.5">{inspectedEntry.bestWave}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-300">Сила отряда</div>
                <div className="font-pixel text-sm text-cyan-200 mt-0.5">
                  {inspectedEntry.power.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-300">Уровень</div>
                <div className="font-pixel text-sm text-emerald-300 mt-0.5">
                  {inspectedEntry.playerLevel}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-200 bg-[#0e1118]/85 border border-[#323a4a] p-2">
              <div>
                <span className="text-slate-400 block">Рамка:</span>
                <span className="font-bold text-white">
                  {
                    getFrameMeta(
                      user && inspectedEntry.uid === user.uid
                        ? profile.equippedFrameId
                        : inspectedEntry.frameId
                    ).name
                  }
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Карточка:</span>
                <span className="font-bold text-white">
                  {
                    getCardMeta(
                      user && inspectedEntry.uid === user.uid
                        ? profile.equippedCardId
                        : inspectedEntry.cardId
                    ).name
                  }
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </ScreenBackdrop>
  );
};
