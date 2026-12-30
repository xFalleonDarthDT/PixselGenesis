import React, { useRef, useState } from 'react';
import { X, Upload, Check, Lock, Sparkles } from 'lucide-react';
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
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const unlockedHeroes = heroes.filter((h) => h.unlocked);

  const handleSaveIdentity = () => {
    const cleanName = nameDraft.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (cleanName.length < 2) {
      setFeedback('Никнейм должен содержать минимум 2 символа.');
      return;
    }
    const cleanBio = sanitizeBio(bioDraft);
    onUpdatePlayerName(cleanName);
    onUpdateBio(cleanBio);
    setBioDraft(cleanBio);
    soundManager.playBell();
    setFeedback('Профиль обновлён и синхронизируется с таблицей лидеров.');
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
      setFeedback('Не удалось загрузить изображение. Выберите PNG, JPG или WebP.');
      return;
    }

    soundManager.playBell();
    onApplyCustomAvatar(result.blocked, result.dataUrl);
    setFeedback('Аватар профиля обновлён.');
  };

  return (
    <div
      className="fixed inset-0 z-[200] bg-[#050b16]/85 flex items-center justify-center p-1 lg:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Профиль игрока"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="frost-panel bg-[#13161f] w-full max-w-4xl max-h-[96dvh] flex flex-col overflow-hidden text-slate-50">
        {/* Top Modal Header */}
        <div className="bg-[#0e1118] border-b-2 border-[#475569] px-2.5 lg:px-5 py-1.5 lg:py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 lg:gap-2 min-w-0">
            <Sparkles className="w-4 h-4 lg:w-5 lg:h-5 text-amber-300 shrink-0" />
            <h2 className="font-heading font-bold text-sm lg:text-2xl text-white pixel-text-shadow truncate">
              Профиль и оформление
            </h2>
          </div>

          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            <div className="flex items-center gap-1.5 lg:gap-2 bg-[#181c28] border border-[#475569] px-2 py-0.5 lg:px-2.5 lg:py-1 text-[9px] lg:text-[10px] font-pixel tabular-nums">
              <span className="flex items-center gap-1 text-rose-200">
                <PixelRuby size={11} />
                {formatCompactNumber(rubies)}
              </span>
              <span className="text-slate-400">·</span>
              <span className="flex items-center gap-1 text-cyan-200">
                <PixelDiamond size={11} />
                {formatCompactNumber(diamonds)}
              </span>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onClose();
              }}
              aria-label="Закрыть профиль"
              className="frost-btn bg-[#252b3b] p-1 lg:p-1.5 text-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>
          </div>
        </div>

        {/* Live Profile Banner Preview */}
        <div className="bg-[#0b0d13] border-b-2 border-[#3d4658] px-2.5 lg:px-5 py-1.5 lg:py-3 shrink-0 flex flex-col gap-1">
          <div className="lg:hidden">
            <ProfileCardBanner
              cardId={profile.equippedCardId}
              frameId={profile.equippedFrameId}
              avatarType={profile.avatarType}
              avatarHeroKey={profile.avatarHeroKey}
              avatarCustomDataUrl={profile.avatarCustomDataUrl}
              displayName={nameDraft.trim() || playerName}
              bio={bioDraft}
              subtitle={`Ур.${playerLevel} · Волна ${Math.max(1, bestWave)} · Сила ${formatCompactNumber(squadPower)}`}
              compact
            />
          </div>
          <div className="hidden lg:block">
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
            <div className="bg-[#1b222e] border border-amber-300/70 px-2 py-0.5 text-[10px] lg:text-[11px] font-bold text-amber-100">
              {feedback}
            </div>
          )}
        </div>

        {/* Section Tabs */}
        <div className="bg-[#10131c] border-b border-[#3d4658] px-2.5 lg:px-5 py-1 flex flex-wrap gap-1.5 shrink-0">
          {(
            [
              { id: 'general', label: 'Аватар и данные' },
              { id: 'frames', label: `Рамка VIP` },
              { id: 'cards', label: `Карточка Арены` },
            ] as Array<{ id: ProfileSectionTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                soundManager.playClick();
                setSection(tab.id);
                setFeedback(null);
              }}
              className={`frost-btn px-2.5 lg:px-3.5 py-1 text-[11px] lg:text-sm font-heading font-bold cursor-pointer ${
                section === tab.id ? 'bg-[#d97706] text-white' : 'bg-[#1c202e] text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-2 lg:p-5 flex flex-col gap-2.5 lg:gap-4">
          {section === 'general' && (
            <div className="grid grid-cols-2 gap-2 lg:gap-4">
              {/* Identity Form */}
              <div className="frost-panel bg-[#181c28] p-2 lg:p-4 flex flex-col gap-1.5 lg:gap-3">
                <div
                  className={`flex items-center ${
                    profile.equippedFrameId === 'frame_user_vip'
                      ? 'pl-2 gap-4 lg:pl-5 lg:gap-8'
                      : 'gap-2 lg:gap-3'
                  }`}
                >
                  <div className="lg:hidden shrink-0">
                    <AvatarWithFrame
                      avatarType={profile.avatarType}
                      avatarHeroKey={profile.avatarHeroKey}
                      avatarCustomDataUrl={profile.avatarCustomDataUrl}
                      frameId={profile.equippedFrameId}
                      name={playerName}
                      size="sm"
                    />
                  </div>
                  <div className="hidden lg:block shrink-0">
                    <AvatarWithFrame
                      avatarType={profile.avatarType}
                      avatarHeroKey={profile.avatarHeroKey}
                      avatarCustomDataUrl={profile.avatarCustomDataUrl}
                      frameId={profile.equippedFrameId}
                      name={playerName}
                      size="lg"
                    />
                  </div>
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="font-heading font-bold text-xs lg:text-base text-white">
                      Изображение профиля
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
                      className="frost-btn bg-[#2563eb] px-2.5 py-1 lg:px-3 lg:py-1.5 text-[11px] lg:text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Upload className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                      <span>{busyUpload ? 'Загрузка...' : 'Загрузить фото'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-0.5 lg:gap-1">
                  <label htmlFor="profile-nickname-input" className="text-[10px] lg:text-xs font-bold text-slate-200">
                    Никнейм
                  </label>
                  <input
                    id="profile-nickname-input"
                    type="text"
                    maxLength={24}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="bg-[#0e1118] border-2 border-[#4b5568] px-2 py-1 lg:px-3 lg:py-1.5 text-xs lg:text-sm text-white focus:outline-none focus:border-amber-300"
                    placeholder="Введите никнейм (2–24)"
                  />
                </div>

                <div className="flex flex-col gap-0.5 lg:gap-1">
                  <div className="flex items-center justify-between text-[10px] lg:text-xs font-bold text-slate-200">
                    <label htmlFor="profile-bio-input">Описание профиля</label>
                    <span className="font-pixel text-[8px] lg:text-[9px] text-slate-300 tabular-nums">
                      {bioDraft.length}/120
                    </span>
                  </div>
                  <textarea
                    id="profile-bio-input"
                    rows={1}
                    maxLength={120}
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    className="bg-[#0e1118] border-2 border-[#4b5568] px-2 py-1 lg:px-3 lg:py-1.5 text-[11px] lg:text-xs text-white focus:outline-none focus:border-amber-300 resize-none"
                    placeholder="Расскажите о себе и своём отряде..."
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveIdentity}
                  className="frost-btn bg-[#16a34a] py-1.5 lg:py-2 text-[11px] lg:text-sm font-bold text-white cursor-pointer"
                >
                  Сохранить ник и описание
                </button>
              </div>

              {/* Pick from Unlocked Hero Sprites */}
              <div className="frost-panel bg-[#181c28] p-2 lg:p-4 flex flex-col gap-1.5 lg:gap-2.5">
                <div className="font-heading font-bold text-xs lg:text-base text-white">
                  Выбрать героя на аватар ({unlockedHeroes.length})
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-1 lg:gap-2 max-h-[165px] lg:max-h-[250px] overflow-y-auto pr-1">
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
                          setFeedback(`Выбран аватар: ${h.name}`);
                        }}
                        className={`p-1 lg:p-1.5 border-2 flex flex-col items-center gap-0.5 lg:gap-1 cursor-pointer transition-colors ${
                          selected
                            ? 'bg-amber-500/20 border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.4)]'
                            : 'bg-[#0e1118] border-[#3d4658] hover:border-amber-300/70'
                        }`}
                        title={h.name}
                      >
                        <HeroSprite spriteKey={h.spriteKey} name={h.name} size={32} />
                        <span className="text-[8px] lg:text-[9px] text-slate-200 font-bold truncate w-full text-center">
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
            <div className="grid grid-cols-2 gap-2 lg:gap-3">
              {PROFILE_FRAMES.map((frame) => {
                const unlocked = profile.unlockedFrames.includes(frame.id);
                const equipped = profile.equippedFrameId === frame.id;
                const needDiamonds = frame.diamondsCost || 0;
                const needRubies = frame.rubiesCost || 0;
                const canAfford = diamonds >= needDiamonds && rubies >= needRubies;

                return (
                  <div
                    key={frame.id}
                    className={`p-3 lg:p-4 border-2 flex flex-col justify-between gap-3 overflow-hidden ${
                      frame.id === 'frame_user_vip'
                        ? 'frost-panel-amber bg-[#221c15] border-amber-400/80 shadow-[0_0_16px_rgba(239,68,68,0.35)]'
                        : 'frost-panel bg-[#151924] border-slate-700'
                    }`}
                  >
                    <div
                      className={`flex items-center ${
                        frame.id === 'frame_user_vip' ? 'pl-6 pr-1 gap-7 lg:pl-8 lg:gap-9' : 'gap-3'
                      }`}
                    >
                      <AvatarWithFrame
                        avatarType={profile.avatarType}
                        avatarHeroKey={profile.avatarHeroKey}
                        avatarCustomDataUrl={profile.avatarCustomDataUrl}
                        frameId={frame.id}
                        name={frame.name}
                        size={frame.id === 'frame_user_vip' ? 'sm' : 'md'}
                      />
                      <div className="min-w-0 flex-1">
                        <span className={`text-[9px] font-pixel ${frame.id === 'frame_user_vip' ? 'text-amber-300' : 'text-slate-400'}`}>
                          {frame.rarityLabel}
                        </span>
                        <h3 className="font-heading font-bold text-sm lg:text-base text-white leading-tight">
                          {frame.name}
                        </h3>
                        <p className="text-[10px] text-slate-300 mt-0.5 leading-snug">
                          {frame.subtitle}
                        </p>
                        {!unlocked && (
                          <div className="flex items-center gap-2 mt-1 text-[11px] font-bold text-amber-200">
                            <span className="flex items-center gap-0.5">
                              <PixelDiamond size={13} /> {formatCompactNumber(needDiamonds)}
                            </span>
                            <span className="flex items-center gap-0.5">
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
                        className="frost-btn py-1.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 bg-[#16a34a] text-white cursor-default"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Активна</span>
                      </button>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          const err = onUnlockOrEquipFrame(frame.id);
                          if (err) setFeedback(err);
                          else {
                            setFeedback(`Надета рамка: ${frame.name}`);
                            soundManager.playBell();
                          }
                        }}
                        className="frost-btn py-1.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 bg-[#0284c7] text-white hover:bg-[#0369a1] cursor-pointer"
                      >
                        <span>Надеть</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const err = onUnlockOrEquipFrame(frame.id);
                          if (err) setFeedback(err);
                          else {
                            setFeedback(`Рамка «${frame.name}» успешно куплена и надета!`);
                            soundManager.playBell();
                          }
                        }}
                        disabled={!canAfford}
                        className={`frost-btn py-1.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          canAfford
                            ? 'bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.7)]'
                            : 'bg-[#29171d] text-rose-300/60 border border-rose-900 cursor-not-allowed'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          Купить за {formatCompactNumber(needDiamonds)} 💎 + {formatCompactNumber(needRubies)} 🔴
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {section === 'cards' && (
            <div className="flex flex-col gap-2.5 lg:gap-3">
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
                    className={`p-2 lg:p-3 border-2 flex flex-col gap-2 ${
                      card.id === 'card_celestial_monarch'
                        ? 'frost-panel bg-[#140b18] border-fuchsia-400/80 shadow-[0_0_18px_rgba(192,38,211,0.38)]'
                        : card.id === 'card_vip_emperor'
                        ? 'frost-panel-amber bg-[#221c15] border-amber-400/80 shadow-[0_0_16px_rgba(239,68,68,0.35)]'
                        : 'frost-panel bg-[#151924] border-slate-700'
                    }`}
                  >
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

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-heading font-bold text-xs lg:text-sm text-white">{card.name}</span>
                        <div className={`text-[10px] mt-0.5 ${card.id === 'card_celestial_monarch' ? 'text-fuchsia-200' : 'text-amber-200'}`}>
                          {card.id === 'card_celestial_monarch'
                            ? 'Багрово-золотая 128×128 пиксель-карта с крылатой оправой и драконом (без иконок справа)'
                            : card.id === 'card_vip_emperor'
                            ? 'Элитная карта профиля в золотом обрамлении с короной и огненными переливами'
                            : 'Классическое базовое оформление'}
                        </div>
                        {!unlocked && (needDiamonds > 0 || needRubies > 0) && (
                          <div className="flex items-center gap-2.5 mt-1 text-[11px] font-bold text-amber-200">
                            <span className="flex items-center gap-0.5">
                              <PixelDiamond size={13} /> {formatCompactNumber(needDiamonds)}
                            </span>
                            <span className="flex items-center gap-0.5">
                              <PixelRuby size={13} /> {formatCompactNumber(needRubies)}
                            </span>
                          </div>
                        )}
                      </div>

                      {equipped ? (
                        <button
                          type="button"
                          disabled
                          className="frost-btn py-1.5 px-4 text-xs font-bold flex items-center gap-1.5 bg-[#16a34a] text-white cursor-default"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Выбрана</span>
                        </button>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => {
                            const err = onUnlockOrEquipCard(card.id);
                            if (err) setFeedback(err);
                            else {
                              setFeedback(`Выбрана карточка: ${card.name}`);
                              soundManager.playBell();
                            }
                          }}
                          className="frost-btn py-1.5 px-4 text-xs font-bold flex items-center gap-1.5 bg-[#0284c7] text-white hover:bg-[#0369a1] cursor-pointer"
                        >
                          <span>Выбрать</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const err = onUnlockOrEquipCard(card.id);
                            if (err) setFeedback(err);
                            else {
                              setFeedback(`Карточка «${card.name}» куплена и активирована!`);
                              soundManager.playBell();
                            }
                          }}
                          disabled={!canBuy}
                          className={`frost-btn py-1.5 px-4 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                            canBuy
                              ? 'bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.7)]'
                              : 'bg-[#1e2330] text-slate-400 border border-slate-700 cursor-not-allowed'
                          }`}
                        >
                          {!waveOk ? <Lock className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                          <span>
                            {!waveOk
                              ? `Нужна волна ${card.unlockWave} (${bestWave}/${card.unlockWave}) · ${formatCompactNumber(needDiamonds)} 💎 + ${formatCompactNumber(needRubies)} 🔴`
                              : `Купить за ${formatCompactNumber(needDiamonds)} 💎 + ${formatCompactNumber(needRubies)} 🔴`}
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
