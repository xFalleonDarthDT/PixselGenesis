import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { User } from 'firebase/auth';
import {
  GameSettings,
  GraphicsQuality,
  SnowDensity,
  ArenaTheme,
  ShaderPreset,
  SupportMessage,
  SupportThread,
} from '../types';
import { BG_ROYAL_SANCTUARY, UI_CREST_MAP } from '../assets/sprites';
import { soundManager } from '../utils/audio';
import { processAndGuardAvatarFile } from '../utils/avatarGuard';
import {
  subscribeAllSupportThreads,
  subscribeThreadMessages,
  sendPlayerSupportMessage,
  sendAdminSupportReply,
  markSupportThreadRead,
} from '../services/supportChat';
import {
  Maximize2,
  Minimize2,
  X,
  Volume2,
  VolumeX,
  Cloud,
  Download,
  Upload,
  Copy,
  Check,
  Mail,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Monitor,
  MessageSquare,
  Send,
  RotateCcw,
  Image as ImageIcon,
  Plus,
  Globe,
} from 'lucide-react';
import { PixelDiamond, PixelRuby } from './PixelArt';
import { formatCompactNumber } from '../utils/formatNumber';
import { useI18n } from '../i18n';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  settings: GameSettings;
  user: User | null;
  emailVerified: boolean;
  saveSummary: {
    wave: number;
    bestWave: number;
    unlockedHeroes: number;
    totalHeroes: number;
    lastSavedAt: number;
    cloudStatus: string | null;
  };
  onChange: (next: Partial<GameSettings>) => void;
  onExportSaveCode: () => string;
  onImportSaveCode: (code: string) => boolean;
  onSignIn: () => Promise<string | null>;
  onEmailSignIn: (email: string, password: string) => Promise<string | null>;
  onEmailSignUp: (email: string, password: string, displayName: string) => Promise<string | null>;
  onResendVerification: () => Promise<string | null>;
  onRefreshAuthUser: () => Promise<boolean>;
  onSyncCloudNow: () => Promise<void>;
  onLoadCloudNow: () => Promise<void>;
  onSignOut: () => void;
  isAdmin?: boolean;
  diamonds?: number;
  rubies?: number;
  onAdminGrantResources?: (patch: {
    diamondsDelta?: number;
    rubiesDelta?: number;
    setDiamonds?: number;
    setRubies?: number;
  }) => void;
  onAdminResetProgress?: () => Promise<void>;
  onClose: () => void;
}

type SettingsTab = 'general' | 'graphics' | 'account' | 'support' | 'admin';

const SNOW_OPTIONS: Array<{ id: SnowDensity; label: string }> = [
  { id: 'off', label: 'Выкл' },
  { id: 'light', label: 'Лёгкий' },
  { id: 'medium', label: 'Снегопад' },
  { id: 'blizzard', label: 'Метель' },
];

const ARENA_OPTIONS: Array<{ id: ArenaTheme; label: string; desc: string }> = [
  { id: 'winter', label: 'Зимний фестиваль', desc: 'Ёлка, снеговик и мягкий свет' },
  { id: 'shrine', label: 'Ночной храм', desc: 'Тихий вечер и тёмное небо' },
];

const GRAPHICS_QUALITY_OPTIONS: Array<{
  id: GraphicsQuality;
  label: string;
  desc: string;
}> = [
  {
    id: 'standard',
    label: 'Стандарт',
    desc: 'Максимум FPS для любых телефонов, чистый кадр без лишней нагрузки',
  },
  {
    id: 'high',
    label: 'Высокое',
    desc: 'Насыщенные цвета, плавное свечение боя и сбалансированная детализация',
  },
  {
    id: 'ultra',
    label: 'Ультра',
    desc: 'Эпическая глубина арены, двойное свечение заклинаний и максимум контраста',
  },
];

const SHADER_PRESETS: Array<{ id: ShaderPreset; label: string; desc: string }> = [
  {
    id: 'bsl',
    label: 'BSL Классик',
    desc: 'Тёплое свечение огня и контраст арены без засветов сверху',
  },
  {
    id: 'aurora',
    label: 'Ночное сияние',
    desc: 'Полярные переливы, свечение магии и морозная дымка',
  },
  {
    id: 'vanilla',
    label: 'Ультра ванилла',
    desc: 'Чистая цветокоррекция без лишних фильтров',
  },
];

const ToggleSwitch: React.FC<{
  checked: boolean;
  onToggle: () => void;
  label: string;
}> = ({ checked, onToggle, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    className={`relative w-12 h-6 border-2 transition-colors shrink-0 cursor-pointer ${
      checked ? 'bg-amber-500 border-amber-200' : 'bg-[#0c1328] border-[#4b6399]'
    }`}
  >
    <span
      className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white border border-[#09111e] transition-transform duration-150 ${
        checked ? 'translate-x-6' : 'translate-x-0'
      }`}
    />
  </button>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  user,
  emailVerified,
  saveSummary,
  onChange,
  onExportSaveCode,
  onImportSaveCode,
  onSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onResendVerification,
  onRefreshAuthUser,
  onSyncCloudNow,
  onLoadCloudNow,
  onSignOut,
  isAdmin = false,
  diamonds = 0,
  rubies = 0,
  onAdminGrantResources,
  onAdminResetProgress,
  onClose,
}) => {
  const { locale, setLocale, t } = useI18n();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [fullscreenNotice, setFullscreenNotice] = useState<string | null>(null);
  const lastVolBeepRef = useRef(0);
  const [exportedCode, setExportedCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [emailDraft, setEmailDraft] = useState('');
  const [passwordDraft, setPasswordDraft] = useState('');
  const [nickDraft, setNickDraft] = useState(settings.playerName);
  const [adminDiamondInput, setAdminDiamondInput] = useState('100000');
  const [adminRubyInput, setAdminRubyInput] = useState('500');
  const [adminFeedback, setAdminFeedback] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

  // Player one-way support submission state (no chat history shown to players)
  const [supportDraft, setSupportDraft] = useState('');
  const [supportAttachmentUrl, setSupportAttachmentUrl] = useState<string | null>(null);
  const supportFileInputRef = useRef<HTMLInputElement | null>(null);
  const [supportSending, setSupportSending] = useState(false);
  const [supportError, setSupportError] = useState<string | null>(null);
  const [supportSentNotice, setSupportSentNotice] = useState<string | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!previewImageUrl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewImageUrl(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewImageUrl]);

  const handleSupportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const res = await processAndGuardAvatarFile(file);
    if (res && res.dataUrl) {
      setSupportAttachmentUrl(res.dataUrl);
      soundManager.playBell();
    } else {
      setSupportError('Не удалось загрузить изображение.');
    }
  };

  // Admin mailbox state
  const [adminThreads, setAdminThreads] = useState<SupportThread[]>([]);
  const [selectedThreadUid, setSelectedThreadUid] = useState<string | null>(null);
  const [selectedMessages, setSelectedMessages] = useState<SupportMessage[]>([]);
  const [adminReplyDraft, setAdminReplyDraft] = useState('');
  const [adminReplySending, setAdminReplySending] = useState(false);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Players only send one-way reports; only Admin views the mailbox thread list.

  // Admin mailbox thread list subscription
  useEffect(() => {
    if (!isAdmin || activeTab !== 'admin' || !user) return;
    return subscribeAllSupportThreads(
      (threads) => {
        setAdminThreads(threads);
        setSelectedThreadUid((prev) => prev ?? threads[0]?.uid ?? null);
      },
      () => setAdminFeedback('Не удалось загрузить почтовый ящик поддержки.')
    );
  }, [isAdmin, activeTab, user]);

  // Admin selected thread messages subscription
  useEffect(() => {
    if (!isAdmin || activeTab !== 'admin' || !selectedThreadUid || !user) {
      setSelectedMessages([]);
      return;
    }
    void markSupportThreadRead(selectedThreadUid, 'admin');
    return subscribeThreadMessages(selectedThreadUid, (msgs) => setSelectedMessages(msgs));
  }, [isAdmin, activeTab, selectedThreadUid, user]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailDraft.trim() || passwordDraft.length < 6) {
      setSaveFeedback('Введите почту и пароль не короче 6 символов.');
      return;
    }
    setCloudBusy(true);
    setSaveFeedback(null);
    try {
      const err =
        authMode === 'login'
          ? await onEmailSignIn(emailDraft, passwordDraft)
          : await onEmailSignUp(emailDraft, passwordDraft, nickDraft || settings.playerName);
      if (err) {
        setSaveFeedback(err);
      } else {
        setPasswordDraft('');
        setShowEmailForm(false);
        soundManager.playBell();
        setSaveFeedback(
          authMode === 'login'
            ? 'Вход выполнен! Облако и таблица лидеров подключены.'
            : 'Аккаунт создан! Подтвердите почту из письма.'
        );
      }
    } finally {
      setCloudBusy(false);
    }
  };

  const toggleFullscreen = async () => {
    soundManager.playClick();
    setFullscreenNotice(null);
    try {
      if (!document.fullscreenElement) {
        if (!document.documentElement.requestFullscreen) {
          throw new Error('unsupported');
        }
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setFullscreenNotice(
        locale === 'en'
          ? 'Fullscreen is blocked inside this browser window. Install the app below to play fullscreen.'
          : 'Полный экран заблокирован этим окном браузера. Установите игру ниже, чтобы играть во весь экран.'
      );
    }
  };

  const handleExport = async () => {
    soundManager.playClick();
    const code = onExportSaveCode();
    setExportedCode(code);
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setSaveFeedback('Код сохранения скопирован в буфер обмена.');
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setSaveFeedback('Код создан ниже — выделите и скопируйте его.');
    }
  };

  const handleImport = () => {
    soundManager.playClick();
    if (!importDraft.trim()) {
      setSaveFeedback('Вставьте код сохранения перед загрузкой.');
      return;
    }
    const ok = onImportSaveCode(importDraft);
    if (ok) {
      soundManager.playBell();
      setImportDraft('');
      setSaveFeedback('Прогресс успешно восстановлен из кода!');
    } else {
      setSaveFeedback('Неверный код сохранения. Проверьте, что код скопирован целиком.');
    }
  };

  const handleCloudUpload = async () => {
    soundManager.playClick();
    setCloudBusy(true);
    try {
      await onSyncCloudNow();
      soundManager.playBell();
      setSaveFeedback('Прогресс сохранён в облако.');
    } catch {
      setSaveFeedback('Не удалось сохранить в облако. Проверьте подключение.');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleCloudDownload = async () => {
    soundManager.playClick();
    setCloudBusy(true);
    try {
      await onLoadCloudNow();
      soundManager.playBell();
      setSaveFeedback('Облачное сохранение синхронизировано.');
    } catch {
      setSaveFeedback('Не удалось загрузить данные из облака.');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleSendSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!supportDraft.trim() && !supportAttachmentUrl) || supportSending) return;
    setSupportSending(true);
    setSupportError(null);
    setSupportSentNotice(null);
    try {
      await sendPlayerSupportMessage({
        playerName: settings.playerName,
        text: supportDraft,
        ...(supportAttachmentUrl ? { attachmentUrl: supportAttachmentUrl } : {}),
      });
      setSupportDraft('');
      setSupportAttachmentUrl(null);
      setSupportSentNotice('Сообщение отправлено разработчику! Спасибо за обратную связь.');
      soundManager.playBell();
    } catch {
      setSupportError('Ошибка отправки. Убедитесь, что почта подтверждена и есть сеть.');
    } finally {
      setSupportSending(false);
    }
  };

  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThreadUid || !adminReplyDraft.trim() || adminReplySending) return;
    setAdminReplySending(true);
    try {
      await sendAdminSupportReply({
        targetUid: selectedThreadUid,
        text: adminReplyDraft,
      });
      setAdminReplyDraft('');
      soundManager.playBell();
      setAdminFeedback('Ответ отправлен игроку.');
    } catch {
      setAdminFeedback('Не удалось отправить ответ игроку.');
    } finally {
      setAdminReplySending(false);
    }
  };

  const handleConfirmedReset = async () => {
    if (!onAdminResetProgress || resetBusy) return;
    setResetBusy(true);
    try {
      await onAdminResetProgress();
      soundManager.playVictory();
      setConfirmReset(false);
      setAdminFeedback('Весь прогресс (локально, облако и рейтинг) полностью сброшен к старту.');
    } catch {
      setAdminFeedback('Ошибка при сбросе облачных данных.');
    } finally {
      setResetBusy(false);
    }
  };

  const adminUnreadCount = adminThreads.filter((t) => t.unreadByAdmin).length;

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ReactNode; badge?: boolean }> = [
    { id: 'general', label: t.settings_tab_general, icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
    { id: 'graphics', label: t.settings_tab_graphics, icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'account', label: t.settings_tab_account, icon: <UserCheck className="w-3.5 h-3.5" /> },
    {
      id: 'support',
      label: t.settings_tab_support,
      icon: <MessageSquare className="w-3.5 h-3.5" />,
    },
    ...(isAdmin && onAdminGrantResources
      ? [
          {
            id: 'admin' as SettingsTab,
            label: t.settings_tab_admin,
            icon: <ShieldCheck className="w-3.5 h-3.5" />,
            badge: adminUnreadCount > 0,
          },
        ]
      : []),
  ];

  const activePresetMeta =
    SHADER_PRESETS.find((p) => p.id === settings.shaderPreset) ?? SHADER_PRESETS[0];

  return createPortal(
    <div
      className="fixed inset-0 z-[99990] bg-black/90 flex items-center justify-center p-1.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Настройки игры"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pixel-rpg-window relative w-[98vw] h-[96dvh] sm:w-[95vw] sm:max-w-4xl sm:h-[92dvh] flex flex-col bg-[#0a1022] overflow-hidden text-slate-100">
        {/* Royal Sanctuary 128px Pixel Backdrop */}
        <img
          src={BG_ROYAL_SANCTUARY}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover pixelated opacity-30 pointer-events-none select-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(10,16,38,0.9) 0%, rgba(12,18,40,0.86) 50%, rgba(8,12,28,0.96) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Crisp 128x128 Pixel Header */}
        <div className="relative z-10 flex items-center justify-between gap-2.5 px-3 sm:px-5 py-1.5 sm:py-2.5 lg:py-3 border-b-2 border-amber-400/60 bg-gradient-to-r from-[#111a3a] via-[#1c2a57] to-[#111a3a] shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <img
              src={UI_CREST_MAP.settingsGear}
              alt="Настройки"
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              className="w-8 h-8 sm:w-11 sm:h-11 lg:w-14 lg:h-14 object-contain pixelated shrink-0 drop-shadow-[0_0_12px_rgba(56,189,248,0.4)]"
            />
            <div className="min-w-0">
              <h2 className="font-heading font-extrabold text-base sm:text-xl text-amber-100 tracking-tight pixel-text-shadow leading-tight">
                {t.settings_title}
              </h2>
              <p className="text-[11px] text-sky-200/85 tabular-nums hidden lg:block">
                {locale === 'en'
                  ? `Autosave · Wave ${saveSummary.wave} · Heroes ${saveSummary.unlockedHeroes}/${saveSummary.totalHeroes}`
                  : `Автосохранение · Волна ${saveSummary.wave} · Герои ${saveSummary.unlockedHeroes}/${saveSummary.totalHeroes}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            aria-label="Закрыть настройки"
            className="frost-btn w-9 h-9 sm:w-10 sm:h-10 bg-[#1d284b] hover:bg-[#2a3966] border-2 border-[#6082c4] flex items-center justify-center text-slate-200 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pixel Tab Strip */}
        <div className="relative z-10 px-3 sm:px-5 py-1.5 border-b-2 border-[#3a4e82]/80 bg-[#0d142c]/95 shrink-0 overflow-x-auto">
          <div className="inline-flex items-center gap-1 p-1 bg-[#070b18] border-2 border-[#4a649c]">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setActiveTab(tab.id);
                  }}
                  className={`relative flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? tab.id === 'admin'
                        ? 'bg-rose-600 text-white'
                        : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#120c04]'
                      : 'text-sky-100/80 hover:text-white hover:bg-[#1a2548]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="w-2 h-2 bg-emerald-400 border border-[#070b18] ml-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-3 sm:p-4 lg:p-5 flex flex-col gap-3">
          {activeTab === 'general' && (
            <>
              <div className="pixel-rpg-box bg-[#0f1733]/95 p-4 flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-sky-300 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-white">{t.settings_language}</div>
                    <p className="text-xs text-sky-200/80">{t.settings_language_desc}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    data-testid="lang-ru"
                    onClick={() => {
                      soundManager.playClick();
                      setLocale('ru');
                    }}
                    className={`py-2.5 px-3 border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      locale === 'ru'
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-300 border-amber-100 text-[#120c04]'
                        : 'bg-[#090f22]/90 border-[#3c5084] text-slate-100 hover:border-[#6888c7]'
                    }`}
                  >
                    {t.settings_lang_ru}
                  </button>
                  <button
                    type="button"
                    data-testid="lang-en"
                    onClick={() => {
                      soundManager.playClick();
                      setLocale('en');
                    }}
                    className={`py-2.5 px-3 border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      locale === 'en'
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-300 border-amber-100 text-[#120c04]'
                        : 'bg-[#090f22]/90 border-[#3c5084] text-slate-100 hover:border-[#6888c7]'
                    }`}
                  >
                    {t.settings_lang_en}
                  </button>
                </div>
              </div>

              <div className="pixel-rpg-box bg-[#0f1733]/95 p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {settings.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-semibold text-white">{t.settings_sound}</div>
                      <p className="text-xs text-slate-300 tabular-nums">
                        {settings.soundEnabled
                          ? locale === 'en'
                            ? `Volume ${Math.round(settings.sfxVolume * 100)}%`
                            : `Громкость ${Math.round(settings.sfxVolume * 100)}%`
                          : t.settings_sound_off}
                      </p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.soundEnabled}
                    onToggle={() => {
                      soundManager.playClick();
                      onChange({ soundEnabled: !settings.soundEnabled });
                    }}
                    label={t.settings_sound}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.sfxVolume * 100)}
                  onChange={(e) => {
                    const vol = Number(e.target.value) / 100;
                    soundManager.volume = vol;
                    soundManager.soundEnabled = vol > 0;
                    onChange({ sfxVolume: vol, soundEnabled: vol > 0 });
                    const now = Date.now();
                    if (vol > 0 && now - lastVolBeepRef.current > 140) {
                      lastVolBeepRef.current = now;
                      soundManager.playClick();
                    }
                  }}
                  className="w-full accent-amber-400 cursor-pointer h-2"
                  aria-label={t.settings_sound}
                />
              </div>

              <div className="pixel-rpg-box bg-[#0f1733]/95 divide-y-2 divide-[#3c5084]/60">
                <div className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">{t.settings_shake}</div>
                    <p className="text-xs text-sky-200/80">{t.settings_shake_desc}</p>
                  </div>
                  <ToggleSwitch
                    checked={settings.screenShake}
                    onToggle={() => {
                      soundManager.playClick();
                      onChange({ screenShake: !settings.screenShake });
                    }}
                    label={t.settings_shake}
                  />
                </div>

                <div className="p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-white">{t.settings_fullscreen}</div>
                      <p className="text-xs text-sky-200/80">{t.settings_fullscreen_desc}</p>
                    </div>
                    <button
                      type="button"
                      data-testid="fullscreen-toggle-btn"
                      onClick={toggleFullscreen}
                      className="frost-btn inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1d284b] hover:bg-[#2a3966] border-2 border-[#5b79ba] text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                      <span>{isFullscreen ? t.settings_collapse : t.settings_expand}</span>
                    </button>
                  </div>
                  {fullscreenNotice && (
                    <div
                      data-testid="fullscreen-notice"
                      className="bg-amber-950/85 border border-amber-400/70 px-3 py-1.5 text-xs text-amber-200"
                    >
                      {fullscreenNotice}
                    </div>
                  )}
                </div>
              </div>

              <PWAInstallButton />

              <div className="pixel-rpg-box bg-[#0f1733]/95 p-4 flex flex-col gap-3">
                <div className="text-sm font-semibold text-white">{t.settings_arena}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ARENA_OPTIONS.map((opt) => {
                    const active = settings.arenaTheme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          onChange({ arenaTheme: opt.id });
                        }}
                        className={`text-left p-3 border-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-amber-500/20 border-amber-400'
                            : 'bg-[#090f22]/90 border-[#3c5084] hover:border-[#6888c7]'
                        }`}
                      >
                        <div className="text-sm font-semibold text-white">
                          {locale === 'en'
                            ? opt.id === 'winter'
                              ? 'Winter Festival'
                              : 'Night Shrine'
                            : opt.label}
                        </div>
                        <div className="text-xs text-sky-200/75 mt-0.5">
                          {locale === 'en'
                            ? opt.id === 'winter'
                              ? 'Christmas tree, snowman & warm light'
                              : 'Quiet evening & starry sky'
                            : opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'graphics' && (
            <>
              <div className="frost-panel-amber p-4 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">
                      {locale === 'en' ? 'Graphics Quality' : 'Качество графики'}
                    </div>
                    <p className="text-xs text-amber-100/80 mt-0.5">
                      {locale === 'en'
                        ? `Current mode: ${settings.graphicsQuality === 'ultra' ? 'Ultra' : settings.graphicsQuality === 'high' ? 'High' : 'Standard'}`
                        : `Текущий режим: ${settings.graphicsQuality === 'ultra' ? 'Ультра' : settings.graphicsQuality === 'high' ? 'Высокое' : 'Стандарт'}`}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {GRAPHICS_QUALITY_OPTIONS.map((q) => {
                    const active = settings.graphicsQuality === q.id;
                    const qLabel =
                      locale === 'en'
                        ? q.id === 'ultra'
                          ? 'Ultra'
                          : q.id === 'high'
                            ? 'High'
                            : 'Standard'
                        : q.label;
                    const qDesc =
                      locale === 'en'
                        ? q.id === 'ultra'
                          ? 'Epic arena depth, double bloom & max contrast'
                          : q.id === 'high'
                            ? 'Vibrant colors, smooth combat glow & balanced detail'
                            : 'Max FPS on any phone, crisp image with low load'
                        : q.desc;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        data-testid={`graphics-quality-${q.id}`}
                        onClick={() => {
                          soundManager.playClick();
                          onChange({ graphicsQuality: q.id });
                        }}
                        className={`text-left p-3 border-2 transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-amber-500/30 to-amber-600/15 border-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.3)]'
                            : 'bg-[#090f22]/90 border-[#3c5084] hover:border-[#6888c7]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs sm:text-sm font-bold text-white">{qLabel}</span>
                          {active && (
                            <span className="text-[9px] font-pixel text-amber-300">
                              {locale === 'en' ? 'ON' : 'ВКЛ'}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-sky-100/75 mt-1 leading-snug">{qDesc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pixel-rpg-box bg-[#0f1733]/95 p-4 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {locale === 'en' ? 'Arena Shaders' : 'Шейдеры арены'}
                    </div>
                    <p className="text-xs text-sky-200/75 mt-0.5">
                      {locale === 'en'
                        ? activePresetMeta.id === 'bsl'
                          ? 'Warm lantern glow & crisp arena contrast'
                          : activePresetMeta.id === 'aurora'
                            ? 'Polar lights, magic glow & frost mist'
                            : 'Clean color grading without heavy filters'
                        : activePresetMeta.desc}
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={settings.shaderEnabled}
                    onToggle={() => {
                      soundManager.playClick();
                      onChange({ shaderEnabled: !settings.shaderEnabled });
                    }}
                    label={locale === 'en' ? 'Enable shaders' : 'Включить шейдеры'}
                  />
                </div>

                {settings.shaderEnabled && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {SHADER_PRESETS.map((preset) => {
                        const active = settings.shaderPreset === preset.id;
                        const pLabel =
                          locale === 'en'
                            ? preset.id === 'bsl'
                              ? 'BSL Classic'
                              : preset.id === 'aurora'
                                ? 'Night Aurora'
                                : 'Ultra Vanilla'
                            : preset.label;
                        const pDesc =
                          locale === 'en'
                            ? preset.id === 'bsl'
                              ? 'Warm firelight & crisp contrast'
                              : preset.id === 'aurora'
                                ? 'Aurora shifts & frost haze'
                                : 'Clean neutral lighting'
                            : preset.desc;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            data-testid={`shader-preset-${preset.id}`}
                            onClick={() => {
                              soundManager.playClick();
                              onChange({ shaderPreset: preset.id });
                            }}
                            className={`text-left p-3 border-2 transition-colors cursor-pointer ${
                              active
                                ? 'bg-amber-500/20 border-amber-400'
                                : 'bg-[#090f22] border-[#3c5084] hover:border-[#6888c7]'
                            }`}
                          >
                            <div className="text-xs font-semibold text-white">{pLabel}</div>
                            <div className="text-[11px] text-slate-300 mt-1 leading-snug">{pDesc}</div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col gap-1.5 pt-2 border-t-2 border-[#3a4e82]/60">
                      <div className="flex items-center justify-between text-xs text-slate-200">
                        <span>{locale === 'en' ? 'Effect Intensity' : 'Интенсивность эффекта'}</span>
                        <span className="font-semibold text-amber-300 tabular-nums">
                          {Math.round(settings.shaderIntensity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={100}
                        value={Math.round(settings.shaderIntensity * 100)}
                        onChange={(e) => onChange({ shaderIntensity: Number(e.target.value) / 100 })}
                        className="w-full accent-amber-400 cursor-pointer"
                        aria-label={locale === 'en' ? 'Shader intensity' : 'Интенсивность шейдера'}
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="pixel-rpg-box bg-[#0f1733]/95 p-4 flex flex-col gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">
                    {locale === 'en' ? 'Snowfall Density' : 'Плотность снегопада'}
                  </div>
                  <p className="text-xs text-sky-200/75 mt-0.5">
                    {locale === 'en'
                      ? 'Lower for smoother FPS on phones (boss waves use rising embers)'
                      : 'Снизьте для плавности на телефоне (на волне босса снег заменяется искрами)'}
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SNOW_OPTIONS.map((opt) => {
                    const active = settings.snowDensity === opt.id;
                    const sLabel =
                      locale === 'en'
                        ? opt.id === 'off'
                          ? 'Off'
                          : opt.id === 'light'
                            ? 'Light'
                            : opt.id === 'medium'
                              ? 'Snowfall'
                              : 'Blizzard'
                        : opt.label;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`snow-density-${opt.id}`}
                        onClick={() => {
                          soundManager.playClick();
                          onChange({ snowDensity: opt.id });
                        }}
                        className={`py-2 px-3 border-2 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-500 border-sky-200 text-[#04101b]'
                            : 'bg-[#090f22] border-[#3c5084] text-slate-200 hover:border-[#6888c7]'
                        }`}
                      >
                        {sLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'account' && (
            <>
              <div className="pixel-rpg-box bg-[#0f1733]/95 p-4 flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Cloud className="w-4 h-4 text-sky-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {user ? (user.displayName ?? user.email ?? 'Аккаунт подключён') : 'Облачное сохранение'}
                      </div>
                      <p className="text-xs text-slate-300 truncate">
                        {user
                          ? emailVerified
                            ? `Последнее сохранение: ${new Date(saveSummary.lastSavedAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`
                            : 'Почта не подтверждена'
                          : 'Войдите для синхронизации между устройствами и рейтинга'}
                      </p>
                    </div>
                  </div>
                </div>

                {user ? (
                  emailVerified ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleCloudUpload}
                        disabled={cloudBusy}
                        className="frost-btn inline-flex items-center gap-1.5 px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Сохранить в облако</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCloudDownload}
                        disabled={cloudBusy}
                        className="frost-btn inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1a2548] hover:bg-[#233261] border-2 border-[#4e69a2] text-xs font-semibold text-slate-100 cursor-pointer disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Загрузить</span>
                      </button>
                      <button
                        type="button"
                        onClick={onSignOut}
                        className="px-3.5 py-2 bg-transparent hover:bg-rose-950/60 border-2 border-[#4e69a2] hover:border-rose-500/70 text-xs font-medium text-slate-300 hover:text-rose-200 transition-colors cursor-pointer ml-auto"
                      >
                        Выйти
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const err = await onResendVerification();
                          setSaveFeedback(err ?? 'Письмо подтверждения отправлено повторно.');
                        }}
                        className="frost-btn px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white cursor-pointer"
                      >
                        Отправить письмо
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await onRefreshAuthUser();
                          setSaveFeedback(ok ? 'Почта подтверждена!' : 'Почта ещё не подтверждена.');
                        }}
                        className="frost-btn px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                      >
                        Проверить статус
                      </button>
                    </div>
                  )
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const err = await onSignIn();
                        if (err) setSaveFeedback(err);
                      }}
                      className="frost-btn px-4 py-2 bg-amber-500 hover:bg-amber-400 text-[#120c04] text-xs font-semibold cursor-pointer"
                    >
                      Войти через Google
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setShowEmailForm((v) => !v);
                        setSaveFeedback(null);
                      }}
                      className="frost-btn inline-flex items-center gap-1.5 px-4 py-2 bg-[#1a2548] hover:bg-[#233261] border-2 border-[#4e69a2] text-xs font-semibold text-white cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Войти по почте</span>
                    </button>
                  </div>
                )}

                {!user && showEmailForm && (
                  <form
                    onSubmit={handleEmailSubmit}
                    className="bg-[#080d1e] border-2 border-[#4e69a2] p-3.5 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex gap-1 p-0.5 bg-[#0f1733] border border-[#3c5084]">
                        <button
                          type="button"
                          onClick={() => setAuthMode('login')}
                          className={`px-3 py-1 text-xs font-medium cursor-pointer ${
                            authMode === 'login' ? 'bg-amber-500 text-[#120c04] font-bold' : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          Вход
                        </button>
                        <button
                          type="button"
                          onClick={() => setAuthMode('register')}
                          className={`px-3 py-1 text-xs font-medium cursor-pointer ${
                            authMode === 'register' ? 'bg-amber-500 text-[#120c04] font-bold' : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          Регистрация
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowEmailForm(false)}
                        className="text-xs text-slate-400 hover:text-white cursor-pointer"
                      >
                        Скрыть
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {authMode === 'register' && (
                        <input
                          type="text"
                          maxLength={24}
                          value={nickDraft}
                          onChange={(e) => setNickDraft(e.target.value)}
                          placeholder="Никнейм"
                          className="bg-[#0f1733] border-2 border-[#4e69a2] px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 sm:col-span-2"
                        />
                      )}
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={emailDraft}
                        onChange={(e) => setEmailDraft(e.target.value)}
                        placeholder="Почта (example@mail.ru)"
                        className="bg-[#0f1733] border-2 border-[#4e69a2] px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                        value={passwordDraft}
                        onChange={(e) => setPasswordDraft(e.target.value)}
                        placeholder="Пароль (от 6 символов)"
                        className="bg-[#0f1733] border-2 border-[#4e69a2] px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={cloudBusy}
                      className="frost-btn self-start px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                    >
                      {cloudBusy ? 'Загрузка…' : authMode === 'login' ? 'Войти' : 'Создать аккаунт'}
                    </button>
                  </form>
                )}
              </div>

              <div className="pixel-rpg-box bg-[#0f1733]/95 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-white">Резервный код</div>
                    <p className="text-xs text-slate-300 mt-0.5">Надёжный перенос и бэкап прогресса</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExport}
                    className="frost-btn inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1a2548] hover:bg-[#233261] border-2 border-[#4e69a2] text-xs font-semibold text-white cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Скопировано' : 'Создать код'}</span>
                  </button>
                </div>

                {exportedCode && (
                  <input
                    type="text"
                    readOnly
                    value={exportedCode}
                    onFocus={(e) => e.currentTarget.select()}
                    className="w-full bg-[#080d1e] border-2 border-[#4e69a2] px-3 py-2 text-[11px] font-mono text-amber-200 select-all"
                    aria-label="Код сохранения для копирования"
                  />
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={importDraft}
                    onChange={(e) => setImportDraft(e.target.value)}
                    placeholder="Вставьте код сохранения (PAC1:…)"
                    className="flex-1 min-w-0 bg-[#080d1e] border-2 border-[#4e69a2] px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleImport}
                    className="frost-btn px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer shrink-0"
                  >
                    Восстановить
                  </button>
                </div>

                {(saveFeedback || saveSummary.cloudStatus) && (
                  <div className="text-xs text-amber-200 font-medium">
                    {saveFeedback ?? saveSummary.cloudStatus}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'support' && (
            <div className="pixel-rpg-box bg-[#0c142c] border-2 border-cyan-400/75 p-4 flex flex-col gap-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-[#34497a] pb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 bg-[#080d1e] border-2 border-cyan-400/80 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-cyan-300" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading font-extrabold text-base text-white leading-none">
                      Обращение разработчику
                    </h3>
                    <p className="text-[11px] text-sky-200/90 mt-1">
                      Напишите сообщение или прикрепите скриншот — оно придёт прямо на почту разработчику с вашим ником.
                    </p>
                  </div>
                </div>
                {user && (
                  <div className="px-2.5 py-1 bg-[#080d1e] border border-amber-400/60 text-[10px] font-bold text-amber-200 shrink-0">
                    Ваш ник: <span className="text-white">{settings.playerName || user.displayName || 'Игрок'}</span>
                  </div>
                )}
              </div>

              {!user ? (
                <div className="bg-[#080d1e] border-2 border-amber-400/65 p-4 flex flex-col gap-2.5 text-xs text-amber-100">
                  <p className="font-semibold leading-snug">
                    Войдите в аккаунт во вкладке «Аккаунт», чтобы отправить сообщение или фото разработчику.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('account')}
                    className="frost-btn self-start px-3.5 py-1.5 bg-amber-500 text-[#120c04] text-xs font-bold cursor-pointer"
                  >
                    Перейти во вкладку «Аккаунт»
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSendSupport} className="flex flex-col gap-3">
                  <textarea
                    maxLength={1000}
                    rows={5}
                    value={supportDraft}
                    onChange={(e) => {
                      setSupportDraft(e.target.value);
                      if (supportSentNotice) setSupportSentNotice(null);
                    }}
                    placeholder="Напишите всё, что хотите сообщить разработчику…"
                    className="w-full bg-[#070b1a] border-2 border-[#4e69a2] p-3 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400 resize-none leading-relaxed"
                  />

                  {supportAttachmentUrl && (
                    <div className="flex items-center gap-2.5 bg-[#080d1e] border-2 border-cyan-400/70 p-2 self-start">
                      <img
                        src={supportAttachmentUrl}
                        alt="Предпросмотр фото"
                        className="w-14 h-14 object-cover border border-white/30"
                      />
                      <div className="flex flex-col text-[10px]">
                        <span className="font-bold text-cyan-200 flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" /> Фото прикреплено
                        </span>
                        <button
                          type="button"
                          onClick={() => setSupportAttachmentUrl(null)}
                          className="text-rose-300 hover:text-rose-200 font-semibold text-left cursor-pointer mt-0.5"
                        >
                          Убрать
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        ref={supportFileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleSupportFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          supportFileInputRef.current?.click();
                        }}
                        title="Прикрепить фотографию"
                        aria-label="Прикрепить фотографию"
                        className="frost-btn h-9 px-3 bg-[#16244a] hover:bg-[#1e3263] border-2 border-cyan-400/80 text-cyan-100 flex items-center gap-1.5 text-xs font-bold shrink-0 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Прикрепить фото</span>
                      </button>
                      <span className="text-[10px] text-slate-400 tabular-nums">
                        {supportDraft.length}/1000
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={supportSending || (!supportDraft.trim() && !supportAttachmentUrl)}
                      className="frost-btn h-9 px-5 bg-gradient-to-r from-amber-500 to-yellow-400 text-[#120c04] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{supportSending ? 'Отправка…' : 'Отправить разработчику'}</span>
                    </button>
                  </div>

                  {supportSentNotice && (
                    <div className="flex items-center gap-2 text-xs text-emerald-200 font-semibold bg-emerald-950/80 border-2 border-emerald-400/75 px-3 py-2">
                      <Check className="w-4 h-4 text-emerald-300 shrink-0" />
                      <span>{supportSentNotice}</span>
                    </div>
                  )}

                  {supportError && (
                    <div className="text-xs text-rose-200 font-medium bg-rose-950/75 border border-rose-500/70 px-3 py-2">
                      {supportError}
                    </div>
                  )}
                </form>
              )}
            </div>
          )}

          {activeTab === 'admin' && isAdmin && onAdminGrantResources && (
            <div className="pixel-rpg-box bg-[#141022]/95 border-amber-400/75 p-4 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Панель владельца</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-semibold tabular-nums">
                  <span className="flex items-center gap-1 text-sky-200">
                    <PixelDiamond size={12} /> {formatCompactNumber(diamonds)}
                  </span>
                  <span className="text-slate-600">/</span>
                  <span className="flex items-center gap-1 text-rose-200">
                    <PixelRuby size={12} /> {formatCompactNumber(rubies)}
                  </span>
                </div>
              </div>

              {/* Diamonds Controls */}
              <div className="bg-[#090d1b] border-2 border-[#3c5084] p-3.5 flex flex-col gap-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-200">
                  <PixelDiamond size={14} />
                  <span>Самоцветы</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[10000, 100000, 1000000, 10000000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        soundManager.playBell();
                        onAdminGrantResources({ diamondsDelta: amt });
                        setAdminFeedback(`Выдано +${formatCompactNumber(amt)} самоцветов.`);
                      }}
                      className="frost-btn px-3 py-1.5 bg-sky-600/85 hover:bg-sky-500 text-xs font-semibold text-white cursor-pointer"
                    >
                      +{formatCompactNumber(amt)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="number"
                    min={0}
                    max={1000000000}
                    value={adminDiamondInput}
                    onChange={(e) => setAdminDiamondInput(e.target.value)}
                    className="flex-1 min-w-[120px] bg-[#0f1733] border-2 border-[#4e69a2] px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400 tabular-nums"
                    aria-label="Количество самоцветов"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const n = Math.max(0, Math.min(1_000_000_000, Math.floor(Number(adminDiamondInput) || 0)));
                      if (n <= 0) return;
                      soundManager.playBell();
                      onAdminGrantResources({ diamondsDelta: n });
                      setAdminFeedback(`Добавлено +${formatCompactNumber(n)} самоцветов.`);
                    }}
                    className="frost-btn px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    Выдать
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const n = Math.max(0, Math.min(1_000_000_000, Math.floor(Number(adminDiamondInput) || 0)));
                      soundManager.playClick();
                      onAdminGrantResources({ setDiamonds: n });
                      setAdminFeedback(`Самоцветы установлены: ${formatCompactNumber(n)}.`);
                    }}
                    className="frost-btn px-3.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-slate-100 cursor-pointer"
                  >
                    Установить
                  </button>
                </div>
              </div>

              {/* Rubies Controls */}
              <div className="bg-[#090d1b] border-2 border-[#3c5084] p-3.5 flex flex-col gap-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-200">
                  <PixelRuby size={14} />
                  <span>Рубины</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[100, 1000, 5000, 25000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        soundManager.playBell();
                        onAdminGrantResources({ rubiesDelta: amt });
                        setAdminFeedback(`Выдано +${formatCompactNumber(amt)} рубинов.`);
                      }}
                      className="frost-btn px-3 py-1.5 bg-rose-600/85 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
                    >
                      +{formatCompactNumber(amt)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="number"
                    min={0}
                    max={100000000}
                    value={adminRubyInput}
                    onChange={(e) => setAdminRubyInput(e.target.value)}
                    className="flex-1 min-w-[120px] bg-[#0f1733] border-2 border-[#4e69a2] px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400 tabular-nums"
                    aria-label="Количество рубинов"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const n = Math.max(0, Math.min(100_000_000, Math.floor(Number(adminRubyInput) || 0)));
                      if (n <= 0) return;
                      soundManager.playBell();
                      onAdminGrantResources({ rubiesDelta: n });
                      setAdminFeedback(`Добавлено +${formatCompactNumber(n)} рубинов.`);
                    }}
                    className="frost-btn px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    Выдать
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const n = Math.max(0, Math.min(100_000_000, Math.floor(Number(adminRubyInput) || 0)));
                      soundManager.playClick();
                      onAdminGrantResources({ setRubies: n });
                      setAdminFeedback(`Рубины установлены: ${formatCompactNumber(n)}.`);
                    }}
                    className="frost-btn px-3.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-slate-100 cursor-pointer"
                  >
                    Установить
                  </button>
                </div>
              </div>

              {/* Admin Mailbox (Почтовый ящик поддержки) */}
              <div className="bg-[#090f22] border-2 border-cyan-400/75 p-3.5 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/35 pb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-200">
                    <Mail className="w-4 h-4 text-cyan-300" />
                    <span>Почтовый ящик игроков ({adminThreads.length})</span>
                  </div>
                  {adminUnreadCount > 0 && (
                    <span className="font-pixel text-[8px] px-2 py-0.5 bg-rose-600 border border-rose-300 text-white">
                      НОВЫХ: {adminUnreadCount}
                    </span>
                  )}
                </div>

                {adminThreads.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">Обращений от игроков пока нет.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="flex flex-col gap-1.5 max-h-[260px] overflow-y-auto border-2 border-[#3c5084] bg-[#060914] p-1.5">
                      {adminThreads.map((t) => {
                        const selected = selectedThreadUid === t.uid;
                        return (
                          <button
                            key={t.uid}
                            type="button"
                            onClick={() => {
                              soundManager.playClick();
                              setSelectedThreadUid(t.uid);
                            }}
                            className={`text-left p-2 border-2 transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#1f294a] border-amber-400'
                                : 'bg-[#0b1228] border-[#31416c] hover:border-cyan-400'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-extrabold text-amber-200 truncate">
                                От: {t.playerName || 'Игрок'}
                              </span>
                              {t.unreadByAdmin && (
                                <span className="px-1 py-0.5 text-[7px] font-pixel bg-rose-600 text-white shrink-0">NEW</span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-300 truncate mt-0.5">{t.lastMessage}</p>
                            <div className="text-[9px] text-slate-500 mt-0.5 tabular-nums truncate">
                              {new Date(t.updatedAt).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="sm:col-span-2 flex flex-col gap-2">
                      {(() => {
                        const activeThread = adminThreads.find((t) => t.uid === selectedThreadUid);
                        if (!activeThread) return null;
                        return (
                          <div className="bg-[#121c3c] border-2 border-amber-400/70 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="min-w-0 flex flex-wrap items-center gap-2">
                              <span className="px-1.5 py-0.5 bg-amber-500/20 border border-amber-400/70 text-[10px] font-bold text-amber-200 uppercase">
                                От игрока
                              </span>
                              <span className="font-extrabold text-white text-sm truncate">
                                {activeThread.playerName || 'Игрок'}
                              </span>
                            </div>
                            {activeThread.email && (
                              <span className="text-[10px] text-sky-200/80 truncate">{activeThread.email}</span>
                            )}
                          </div>
                        );
                      })()}
                      <div className="flex-1 min-h-[155px] max-h-[205px] overflow-y-auto border-2 border-[#3c5084] bg-[#060914] p-2.5 flex flex-col gap-2">
                        {selectedMessages.map((msg) => {
                          const activeThread = adminThreads.find((t) => t.uid === selectedThreadUid);
                          const senderLabel =
                            msg.senderRole === 'admin'
                              ? 'Вы (Админ)'
                              : msg.senderName || activeThread?.playerName || 'Игрок';
                          return (
                          <div
                            key={msg.id}
                            className={`p-2 border-2 text-[11px] max-w-[88%] flex flex-col gap-1 ${
                              msg.senderRole === 'admin'
                                ? 'self-end bg-[#261a0a] border-amber-400/80 text-amber-50'
                                : 'self-start bg-[#0d223d] border-cyan-400/80 text-sky-50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3 text-[10px] font-bold">
                              <span className={msg.senderRole === 'admin' ? 'text-amber-300' : 'text-cyan-200'}>
                                {msg.senderRole === 'admin' ? senderLabel : `Ник: ${senderLabel}`}
                              </span>
                              <span className="text-[9px] text-slate-400 font-normal tabular-nums">
                                {new Date(msg.createdAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            {msg.attachmentUrl && (
                              <button
                                type="button"
                                onClick={() => setPreviewImageUrl(msg.attachmentUrl!)}
                                className="block self-start border border-white/30 bg-black/60 cursor-pointer hover:brightness-110"
                                title="Нажмите, чтобы увеличить"
                              >
                                <img
                                  src={msg.attachmentUrl}
                                  alt="Фото от игрока"
                                  className="max-w-[160px] max-h-[120px] object-contain"
                                />
                              </button>
                            )}
                            {msg.text && msg.text !== '[Изображение]' && (
                              <div className="whitespace-pre-wrap break-words leading-snug">{msg.text}</div>
                            )}
                          </div>
                          );
                        })}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {['Принято, скоро поправим!', 'Спасибо за идею!', 'Проблема решена!'].map((reply) => (
                          <button
                            key={reply}
                            type="button"
                            onClick={() => setAdminReplyDraft(reply)}
                            className="px-2 py-0.5 bg-[#0f1733] hover:bg-[#1a2752] border border-[#456099] text-[10px] text-sky-200 cursor-pointer"
                          >
                            {reply}
                          </button>
                        ))}
                      </div>
                      <form onSubmit={handleSendAdminReply} className="flex gap-2">
                        <input
                          type="text"
                          maxLength={1000}
                          value={adminReplyDraft}
                          onChange={(e) => setAdminReplyDraft(e.target.value)}
                          placeholder="Ответить игроку…"
                          className="flex-1 min-w-0 bg-[#0f1733] border-2 border-[#4e69a2] px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                        />
                        <button
                          type="submit"
                          disabled={adminReplySending || !adminReplyDraft.trim()}
                          className="frost-btn px-3.5 py-1.5 bg-amber-500 text-[#120c04] text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          Ответить
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>

              {/* Admin Progress Reset (Сброс прогресса с подтверждением) */}
              {onAdminResetProgress && (
                <div className="bg-[#1b0c14] border-2 border-rose-500/70 p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-200">
                      <RotateCcw className="w-4 h-4 text-rose-400" />
                      <span>Сброс прогресса аккаунта</span>
                    </div>
                    <p className="text-[11px] text-rose-200/80 mt-0.5">
                      Очищает локальное и облачное сохранение, рейтинг и возвращает на волну 1.
                    </p>
                  </div>

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="frost-btn px-3.5 py-1.5 bg-rose-700 hover:bg-rose-600 text-xs font-bold text-white cursor-pointer"
                    >
                      Сброс прогресса
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={resetBusy}
                        onClick={handleConfirmedReset}
                        className="frost-btn px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                      >
                        {resetBusy ? 'Сброс…' : 'Подтвердить сброс'}
                      </button>
                      <button
                        type="button"
                        disabled={resetBusy}
                        onClick={() => setConfirmReset(false)}
                        className="px-3 py-1.5 bg-slate-800 border border-slate-600 text-xs font-semibold text-slate-200 cursor-pointer"
                      >
                        Отмена
                      </button>
                    </div>
                  )}
                </div>
              )}

              {adminFeedback && (
                <div className="text-xs font-medium text-emerald-300">{adminFeedback}</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* True Fullscreen Attachment Lightbox */}
      {previewImageUrl &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/98 flex items-center justify-center p-2 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Просмотр фотографии во весь экран"
            onClick={() => setPreviewImageUrl(null)}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPreviewImageUrl(null);
              }}
              aria-label="Закрыть просмотр фото"
              data-testid="lightbox-close-btn"
              className="fixed top-4 right-4 z-[10000] w-12 h-12 bg-rose-600 hover:bg-rose-500 border-2 border-white text-white flex items-center justify-center cursor-pointer shadow-[0_6px_24px_rgba(0,0,0,0.85)] transition-transform hover:scale-105"
            >
              <X className="w-7 h-7 stroke-[2.5]" />
            </button>
            <img
              src={previewImageUrl}
              alt="Увеличенное вложение"
              onClick={(e) => e.stopPropagation()}
              className="w-screen h-screen max-w-full max-h-full object-contain select-none"
            />
          </div>,
          document.body
        )}
    </div>,
    document.body
  );
};
