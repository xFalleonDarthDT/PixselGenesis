import React, { useRef, useState } from 'react';
import { X, Upload, Check, Lock, Sparkles, User as UserIcon, Frame, CreditCard } from 'lucide-react';
import {
  FrameId,
  Hero,
  HeroSpriteKey,
  PlayerProfile,
  ProfileCardId,
} from '../types';
import {
  PROFILE_CARDS,
  PROFILE_FRAMES,
  sanitizeBio,
} from '../data/cosmeticsData';
import { processAndGuardAvatarFile } from '../utils/avatarGuard';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import { AvatarWithFrame, ProfileCardBanner } from './ProfileCosmetics';
import { HeroSprite, PixelDiamond, PixelRuby } from './PixelArt';

interface ProfileModalProps {
  playerName: string;
  playerLevel: number;
  bestWave: number;
  squadPower: number;
  diamonds: number;
  rubies: number;
  heroes: Hero[];
  profile: PlayerProfile;
  onUpdatePlayerName: (name: string) => void;
  onUpdateBio: (bio: string) => void;
  onSelectHeroAvatar: (heroKey: HeroSpriteKey) => void;
  onApplyCustomAvatar: (blocked: boolean, dataUrl: string) => void;
  onUnlockOrEquipFrame: (frameId: FrameId) => string | null;
  onUnlockOrEquipCard: (cardId: ProfileCardId) => string | null;
  onClose: () => void;
}

type ProfileSectionTab = 'general' | 'frames' | 'cards';

export const ProfileModal: React.FC<ProfileModalProps> = ({
  playerName,
  playerLevel,
  bestWave,
  squadPower,
  diamonds,
  rubies,
  heroes,
  profile,
  onUpdatePlayerName,
  onUpdateBio,
  onSelectHeroAvatar,
  onApplyCustomAvatar,
  onUnlockOrEquipFrame,
  onUnlockOrEquipCard,
  onClose,
}) => {
  const [section, setSection] = useState<ProfileSectionTab>('general');
  const [nameDraft, setNameDraft] = useState(playerName);
  const [bioDraft, setBioDraft] = useState(profile.bio);
  const [busyUpload, setBusyUpload] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const unlockedHeroes = heroes.filter((h) => h.unlocked);

  const handleSaveIdentity = () => {
    const cleanName = nameDraft.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (cleanName.length < 2) {
      setFeedback({ text: 'Никнейм должен содержать минимум 2 символа.', tone: 'warn' });
      return;
    }
    const cleanBio = sanitizeBio(bioDraft);
    onUpdatePlayerName(cleanName);
    onUpdateBio(cleanBio);
    setBioDraft(cleanBio);
    soundManager.playBell();
    setFeedback({ text: 'Профиль сохранён и обновится в рейтинге.', tone: 'ok' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBusyUpload(true);
    setFeedback(null);
    const result = await processAndGuardAvatarFile(file);
    setBusyUpload(false);

    if (!result) {
      setFeedback({ text: 'Не удалось загрузить файл. Подойдут PNG, JPG или WebP.', tone: 'warn' });
      return;
    }

    soundManager.playBell();
    onApplyCustomAvatar(result.blocked, result.dataUrl);
    setFeedback({ text: 'Фото профиля обновлено.', tone: 'ok' });
  };

  const tabs: Array<{ id: ProfileSectionTab; label: string; icon: React.ReactNode }> = [
    { id: 'general', label: 'Профиль', icon: <UserIcon className="w-3.5 h-3.5" /> },
    { id: 'frames', label: 'Рамки', icon: <Frame className="w-3.5 h-3.5" /> },
    { id: 'cards', label: 'Карточки', icon: <CreditCard className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Профиль игрока"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[94dvh] flex flex-col bg-[#0f131d] border border-slate-700/80 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden text-slate-100">
        {/* Clean Modern Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800/90 bg-[#121723] shrink-0">
          <div className="min-w-0">
            <h2 className="font-heading font-bold text-base sm:text-xl text-white tracking-tight truncate">
              Профиль игрока
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 tabular-nums mt-0.5 hidden sm:block">
              Уровень {playerLevel} · Рекорд: волна {Math.max(1, bestWave)} · Сила {formatCompactNumber(squadPower)}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2.5 text-xs font-semibold tabular-nums text-slate-200">
              <span className="flex items-center gap-1 text-rose-200">
                <PixelRuby size={12} />
                {formatCompactNumber(rubies)}
              </span>
              <span className="text-slate-600">/</span>
              <span className="flex items-center gap-1 text-sky-200">
                <PixelDiamond size={12} />
                {formatCompactNumber(diamonds)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onClose();
              }}
              aria-label="Закрыть профиль"
              className="w-8 h-8 rounded-full bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Card Preview */}
        <div
          className={`px-4 sm:px-6 border-b border-slate-800/80 bg-[#0b0e16] shrink-0 overflow-visible relative z-10 ${
            profile.equippedCardId === 'card_celestial_monarch' ? 'py-4 sm:py-6' : 'py-2.5 sm:py-4'
          }`}
        >
          <div className="sm:hidden">
            <ProfileCardBanner
              cardId={profile.equippedCardId}
              frameId={profile.equippedFrameId}
              avatarType={profile.avatarType}
              avatarHeroKey={profile.avatarHeroKey}
              avatarCustomDataUrl={profile.avatarCustomDataUrl}
              displayName={nameDraft.trim() || playerName}
              bio={bioDraft}
              subtitle={`Ур.${playerLevel} · Волна ${Math.max(1, bestWave)} · ${formatCompactNumber(squadPower)}`}
              compact
            />
          </div>
          <div className="hidden sm:block">
            <ProfileCardBanner
              cardId={profile.equippedCardId}
              frameId={profile.equippedFrameId}
              avatarType={profile.avatarType}
              avatarHeroKey={profile.avatarHeroKey}
              avatarCustomDataUrl={profile.avatarCustomDataUrl}
              displayName={nameDraft.trim() || playerName}
              bio={bioDraft}
              subtitle={`Ур.${playerLevel} · Волна ${Math.max(1, bestWave)} · Сила ${formatCompactNumber(squadPower)}`}
            />
          </div>

          {feedback && (
            <div
              className={`mt-2.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                feedback.tone === 'ok'
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-950/60 border-amber-500/40 text-amber-200'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>

        {/* Segmented Tab Navigation */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-slate-800/80 bg-[#0f131d] shrink-0">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#161c2a] border border-slate-800">
            {tabs.map((tab) => {
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setSection(tab.id);
                    setFeedback(null);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-[#120c04] shadow-sm font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {section === 'general' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-start">
              {/* Left Column: Avatar Upload + Nickname & Bio */}
              <div className="md:col-span-5 flex flex-col gap-4 bg-[#141926] border border-slate-800 rounded-xl p-4">
                <div className="flex items-center gap-3.5">
                  <div className="shrink-0">
                    <AvatarWithFrame
                      avatarType={profile.avatarType}
                      avatarHeroKey={profile.avatarHeroKey}
                      avatarCustomDataUrl={profile.avatarCustomDataUrl}
                      frameId={profile.equippedFrameId}
                      name={playerName}
                      size="md"
                    />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                    <div>
                      <div className="font-heading font-semibold text-sm text-white">Фото профиля</div>
                      <p className="text-[11px] text-slate-400">PNG, JPG или WebP</p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      aria-label="Загрузить фото аватара"
                    />
                    <button
                      type="button"
                      disabled={busyUpload}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{busyUpload ? 'Загрузка…' : 'Загрузить фото'}</span>
                    </button>
                  </div>
                </div>

                <div className="h-px bg-slate-800/90" />

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="profile-nickname-input" className="text-xs font-medium text-slate-300">
                    Никнейм
                  </label>
                  <input
                    id="profile-nickname-input"
                    type="text"
                    maxLength={24}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="w-full rounded-lg bg-[#0b0e16] border border-slate-700 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                    placeholder="От 2 до 24 символов"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                    <label htmlFor="profile-bio-input">О себе</label>
                    <span className="text-[11px] text-slate-500 tabular-nums">{bioDraft.length}/120</span>
                  </div>
                  <textarea
                    id="profile-bio-input"
                    rows={2}
                    maxLength={120}
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    className="w-full rounded-lg bg-[#0b0e16] border border-slate-700 px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors resize-none"
                    placeholder="Коротко о себе или вашем отряде…"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveIdentity}
                  className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#120c04] font-semibold text-sm transition-colors cursor-pointer"
                >
                  Сохранить изменения
                </button>
              </div>

              {/* Right Column: Hero Avatar Picker */}
              <div className="md:col-span-7 flex flex-col gap-3 bg-[#141926] border border-slate-800 rounded-xl p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-heading font-semibold text-sm sm:text-base text-white">
                    Аватар героя
                  </h3>
                  <span className="text-xs text-slate-400 tabular-nums">
                    Открыто: {unlockedHeroes.length}
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[260px] overflow-y-auto pr-1">
                  {unlockedHeroes.map((h) => {
                    const selected =
                      profile.avatarType === 'hero' && profile.avatarHeroKey === h.spriteKey;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          onSelectHeroAvatar(h.spriteKey);
                          setFeedback({ text: `Выбран герой: ${h.name}`, tone: 'ok' });
                        }}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          selected
                            ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.18)]'
                            : 'bg-[#0c101a] border-slate-800 hover:border-slate-600'
                        }`}
                        title={h.name}
                      >
                        <HeroSprite spriteKey={h.spriteKey} name={h.name} size={36} />
                        <span className="text-[10px] text-slate-200 font-medium truncate w-full text-center">
                          {h.name.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {section === 'frames' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PROFILE_FRAMES.map((frame) => {
                const unlocked = profile.unlockedFrames.includes(frame.id);
                const equipped = profile.equippedFrameId === frame.id;
                const needDiamonds = frame.diamondsCost || 0;
                const needRubies = frame.rubiesCost || 0;
                const canAfford = diamonds >= needDiamonds && rubies >= needRubies;

                return (
                  <div
                    key={frame.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-4 transition-colors ${
                      frame.id === 'frame_user_vip'
                        ? 'bg-[#1b1716] border-amber-500/50'
                        : 'bg-[#141926] border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="shrink-0">
                        <AvatarWithFrame
                          avatarType={profile.avatarType}
                          avatarHeroKey={profile.avatarHeroKey}
                          avatarCustomDataUrl={profile.avatarCustomDataUrl}
                          frameId={frame.id}
                          name={frame.name}
                          size="md"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-medium text-amber-300/90">
                          {frame.rarityLabel}
                        </div>
                        <h3 className="font-heading font-semibold text-base text-white mt-0.5 leading-tight">
                          {frame.name}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {frame.subtitle}
                        </p>
                        {!unlocked && (needDiamonds > 0 || needRubies > 0) && (
                          <div className="flex items-center gap-3 mt-2 text-xs font-semibold text-slate-200 tabular-nums">
                            <span className="flex items-center gap-1 text-sky-200">
                              <PixelDiamond size={13} /> {formatCompactNumber(needDiamonds)}
                            </span>
                            <span className="flex items-center gap-1 text-rose-200">
                              <PixelRuby size={13} /> {formatCompactNumber(needRubies)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {equipped ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2 px-4 rounded-lg bg-emerald-600/25 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-default"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Используется</span>
                      </button>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          const err = onUnlockOrEquipFrame(frame.id);
                          if (err) setFeedback({ text: err, tone: 'warn' });
                          else {
                            setFeedback({ text: `Надета рамка «${frame.name}».`, tone: 'ok' });
                            soundManager.playBell();
                          }
                        }}
                        className="w-full py-2 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Надеть
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const err = onUnlockOrEquipFrame(frame.id);
                          if (err) setFeedback({ text: err, tone: 'warn' });
                          else {
                            setFeedback({ text: `Рамка «${frame.name}» куплена и надета!`, tone: 'ok' });
                            soundManager.playBell();
                          }
                        }}
                        disabled={!canAfford}
                        className={`w-full py-2 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-[#120c04]'
                            : 'bg-slate-800/80 text-slate-500 border border-slate-700 cursor-not-allowed'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          Купить · {formatCompactNumber(needDiamonds)} / {formatCompactNumber(needRubies)}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {section === 'cards' && (
            <div className="flex flex-col gap-4">
              {PROFILE_CARDS.map((card) => {
                const unlocked = profile.unlockedCards.includes(card.id);
                const equipped = profile.equippedCardId === card.id;
                const waveOk = !card.unlockWave || bestWave >= card.unlockWave;
                const needDiamonds = card.diamondsCost || 0;
                const needRubies = card.rubiesCost || 0;
                const canAfford = diamonds >= needDiamonds && rubies >= needRubies;
                const canBuy = waveOk && canAfford;

                return (
                  <div
                    key={card.id}
                    className={`rounded-xl border p-4 flex flex-col gap-3 overflow-visible ${
                      card.id === 'card_celestial_monarch'
                        ? 'bg-[#17121e] border-fuchsia-500/40 pt-6'
                        : card.id === 'card_vip_emperor'
                        ? 'bg-[#1b1715] border-amber-500/45'
                        : 'bg-[#141926] border-slate-800'
                    }`}
                  >
                    <div className={card.id === 'card_celestial_monarch' ? 'py-2 overflow-visible' : ''}>
                      <ProfileCardBanner
                        cardId={card.id}
                        frameId={profile.equippedFrameId}
                        avatarType={profile.avatarType}
                        avatarHeroKey={profile.avatarHeroKey}
                        avatarCustomDataUrl={profile.avatarCustomDataUrl}
                        displayName={nameDraft.trim() || playerName}
                        bio={card.subtitle}
                        subtitle={`Ур.${playerLevel} · Волна ${Math.max(1, bestWave)}`}
                        compact
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div className="min-w-0">
                        <div className="font-heading font-semibold text-sm sm:text-base text-white">
                          {card.name}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                          {card.subtitle}
                        </p>
                        {!unlocked && (needDiamonds > 0 || needRubies > 0) && (
                          <div className="flex items-center gap-3 mt-1.5 text-xs font-semibold tabular-nums">
                            <span className="flex items-center gap-1 text-sky-200">
                              <PixelDiamond size={13} /> {formatCompactNumber(needDiamonds)}
                            </span>
                            <span className="flex items-center gap-1 text-rose-200">
                              <PixelRuby size={13} /> {formatCompactNumber(needRubies)}
                            </span>
                          </div>
                        )}
                      </div>

                      {equipped ? (
                        <button
                          type="button"
                          disabled
                          className="shrink-0 py-2 px-4 rounded-lg bg-emerald-600/25 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-default"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Выбрана</span>
                        </button>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => {
                            const err = onUnlockOrEquipCard(card.id);
                            if (err) setFeedback({ text: err, tone: 'warn' });
                            else {
                              setFeedback({ text: `Выбрана карточка «${card.name}».`, tone: 'ok' });
                              soundManager.playBell();
                            }
                          }}
                          className="shrink-0 py-2 px-5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Выбрать
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const err = onUnlockOrEquipCard(card.id);
                            if (err) setFeedback({ text: err, tone: 'warn' });
                            else {
                              setFeedback({ text: `Карточка «${card.name}» куплена!`, tone: 'ok' });
                              soundManager.playBell();
                            }
                          }}
                          disabled={!canBuy}
                          className={`shrink-0 py-2 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            canBuy
                              ? 'bg-amber-500 hover:bg-amber-400 text-[#120c04]'
                              : 'bg-slate-800/80 text-slate-500 border border-slate-700 cursor-not-allowed'
                          }`}
                        >
                          {!waveOk ? <Lock className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                          <span>
                            {!waveOk
                              ? `Волна ${card.unlockWave}`
                              : 'Купить'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
