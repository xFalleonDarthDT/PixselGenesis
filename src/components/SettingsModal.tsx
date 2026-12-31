import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { GameSettings, GraphicsQuality, SnowDensity, ArenaTheme, ShaderPreset } from '../types';
import { BG_ROYAL_SANCTUARY } from '../assets/sprites';
import { soundManager } from '../utils/audio';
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
} from 'lucide-react';
import { PixelDiamond, PixelRuby } from './PixelArt';
import { formatCompactNumber } from '../utils/formatNumber';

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
  onClose: () => void;
}

type SettingsTab = 'general' | 'graphics' | 'account' | 'admin';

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
    desc: 'Максимум FPS для любых телефонов, лёгкая виньетка без тяжелых эффектов',
  },
  {
    id: 'high',
    label: 'Высокое',
    desc: 'Насыщенные цвета, мягкое свечение боя и баланс плавности',
  },
  {
    id: 'ultra',
    label: 'Ультра',
    desc: 'Эпическая глубина арены, двойное свечение заклинаний и кинематографичный контраст',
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
    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
      checked ? 'bg-amber-500' : 'bg-slate-700'
    }`}
  >
    <span
      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-150 ${
        checked ? 'translate-x-5' : 'translate-x-0'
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
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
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

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = async () => {
    soundManager.playClick();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Browser iframe may restrict fullscreen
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

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ReactNode }> = [
    { id: 'general', label: 'Основные', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
    { id: 'graphics', label: 'Графика', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'account', label: 'Аккаунт', icon: <UserCheck className="w-3.5 h-3.5" /> },
    ...(isAdmin && onAdminGrantResources
      ? [{ id: 'admin' as SettingsTab, label: 'Админ', icon: <ShieldCheck className="w-3.5 h-3.5" /> }]
      : []),
  ];

  const activePresetMeta =
    SHADER_PRESETS.find((p) => p.id === settings.shaderPreset) ?? SHADER_PRESETS[0];

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Настройки игры"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mobile-panel-zoom relative w-full max-w-3xl max-h-[94dvh] flex flex-col bg-[#0c1226] border-2 border-amber-400/75 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.9),0_0_28px_rgba(56,189,248,0.18)] overflow-hidden text-slate-100">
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
              'linear-gradient(180deg, rgba(10,16,38,0.9) 0%, rgba(12,18,40,0.85) 50%, rgba(8,12,28,0.95) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Clean Header */}
        <div className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-amber-400/40 bg-gradient-to-r from-[#131c3c]/95 via-[#1d2952]/95 to-[#131c3c]/95 shrink-0">
          <div className="min-w-0">
            <h2 className="font-heading font-extrabold text-base sm:text-xl text-amber-100 tracking-tight pixel-text-shadow">
              Настройки игры
            </h2>
            <p className="text-[11px] sm:text-xs text-sky-200/85 mt-0.5 tabular-nums hidden sm:block">
              Автосохранение · Волна {saveSummary.wave} · Герои {saveSummary.unlockedHeroes}/{saveSummary.totalHeroes}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            aria-label="Закрыть настройки"
            className="w-8 h-8 rounded-lg bg-[#1d284b] hover:bg-[#2a3966] border border-[#6082c4] flex items-center justify-center text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Segmented Tabs */}
        <div className="relative z-10 px-4 sm:px-6 py-2.5 border-b border-[#3a4e82]/70 bg-[#0d142c]/90 shrink-0 overflow-x-auto">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#070b18]/90 border border-[#4a649c]">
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
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? tab.id === 'admin'
                        ? 'bg-rose-500 text-white'
                        : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-[#120c04]'
                      : 'text-sky-100/80 hover:text-white hover:bg-[#1a2548]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-4">
          {activeTab === 'general' && (
            <>
              {/* Audio Card */}
              <div className="frost-panel rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {settings.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-semibold text-white">Звуковые эффекты</div>
                      <p className="text-xs text-slate-400 tabular-nums">
                        {settings.soundEnabled ? `Громкость ${Math.round(settings.sfxVolume * 100)}%` : 'Звук выключен'}
                      </p>
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.soundEnabled}
                    onToggle={() => {
                      soundManager.playClick();
                      onChange({ soundEnabled: !settings.soundEnabled });
                    }}
                    label="Переключить звук"
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.sfxVolume * 100)}
                  onChange={(e) => {
                    const vol = Number(e.target.value) / 100;
                    onChange({ sfxVolume: vol, soundEnabled: vol > 0 });
                  }}
                  className="w-full accent-amber-400 cursor-pointer"
                  aria-label="Громкость звуковых эффектов"
                />
              </div>

              {/* Toggles */}
              <div className="frost-panel rounded-xl divide-y divide-[#3c5084]/60">
                <div className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">Тряска экрана</div>
                    <p className="text-xs text-sky-200/75">Отдача при критических ударах и атаках боссов</p>
                  </div>
                  <ToggleSwitch
                    checked={settings.screenShake}
                    onToggle={() => {
                      soundManager.playClick();
                      onChange({ screenShake: !settings.screenShake });
                    }}
                    label="Тряска экрана"
                  />
                </div>

                <div className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">Полный экран</div>
                    <p className="text-xs text-sky-200/75">Удобнее играть на весь дисплей без рамок браузера</p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1d284b] hover:bg-[#2a3966] border border-[#5b79ba] text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    <span>{isFullscreen ? 'Свернуть' : 'Развернуть'}</span>
                  </button>
                </div>
              </div>

              {/* Arena Theme */}
              <div className="frost-panel rounded-xl p-4 flex flex-col gap-3">
                <div className="text-sm font-semibold text-white">Арена сражений</div>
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
                        className={`text-left p-3 rounded-xl border-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-amber-500/20 border-amber-400'
                            : 'bg-[#090f22]/90 border-[#3c5084] hover:border-[#6888c7]'
                        }`}
                      >
                        <div className="text-sm font-semibold text-white">{opt.label}</div>
                        <div className="text-xs text-sky-200/75 mt-0.5">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'graphics' && (
            <>
              {/* Graphics Quality Selector */}
              <div className="frost-panel-amber rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">Качество графики</div>
                    <p className="text-xs text-amber-100/80 mt-0.5">
                      Выберите баланс детализации и плавности ({settings.graphicsQuality === 'ultra' ? 'Ультра' : settings.graphicsQuality === 'high' ? 'Высокое' : 'Стандарт'})
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {GRAPHICS_QUALITY_OPTIONS.map((q) => {
                    const active = settings.graphicsQuality === q.id;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          onChange({ graphicsQuality: q.id });
                        }}
                        className={`text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-amber-500/30 to-amber-600/15 border-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.3)]'
                            : 'bg-[#090f22]/90 border-[#3c5084] hover:border-[#6888c7]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs sm:text-sm font-bold text-white">{q.label}</span>
                          {active && (
                            <span className="text-[9px] font-pixel text-amber-300">ВКЛ</span>
                          )}
                        </div>
                        <p className="text-[11px] text-sky-100/75 mt-1 leading-snug">{q.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Shaders Card */}
              <div className="frost-panel rounded-xl p-4 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">Шейдеры освещения</div>
                    <p className="text-xs text-slate-400 mt-0.5">{activePresetMeta.desc}</p>
                  </div>
                  <ToggleSwitch
                    checked={settings.shaderEnabled}
                    onToggle={() => {
                      soundManager.playClick();
                      onChange({ shaderEnabled: !settings.shaderEnabled });
                    }}
                    label="Включить шейдеры"
                  />
                </div>

                {settings.shaderEnabled && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {SHADER_PRESETS.map((preset) => {
                        const active = settings.shaderPreset === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              soundManager.playClick();
                              onChange({ shaderPreset: preset.id });
                            }}
                            className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                              active
                                ? 'bg-amber-500/15 border-amber-400'
                                : 'bg-[#0c101a] border-slate-800 hover:border-slate-600'
                            }`}
                          >
                            <div className="text-xs font-semibold text-white">{preset.label}</div>
                            <div className="text-[11px] text-slate-400 mt-1 leading-snug">{preset.desc}</div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col gap-1.5 pt-1 border-t border-slate-800/80">
                      <div className="flex items-center justify-between text-xs text-slate-300">
                        <span>Интенсивность света</span>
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
                        aria-label="Интенсивность шейдера"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Snowfall Card */}
              <div className="bg-[#141926] border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">Плотность снегопада</div>
                  <p className="text-xs text-slate-400 mt-0.5">Снизьте для максимальной плавности на телефоне</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SNOW_OPTIONS.map((opt) => {
                    const active = settings.snowDensity === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          onChange({ snowDensity: opt.id });
                        }}
                        className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-500 border-sky-400 text-[#04101b]'
                            : 'bg-[#0c101a] border-slate-800 text-slate-200 hover:border-slate-600'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'account' && (
            <>
              {/* Cloud Account Card */}
              <div className="bg-[#141926] border border-slate-800 rounded-xl p-4 flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Cloud className="w-4 h-4 text-sky-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {user ? (user.displayName ?? user.email ?? 'Аккаунт подключён') : 'Облачное сохранение'}
                      </div>
                      <p className="text-xs text-slate-400 truncate">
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
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Сохранить в облако</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCloudDownload}
                        disabled={cloudBusy}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Загрузить</span>
                      </button>
                      <button
                        type="button"
                        onClick={onSignOut}
                        className="px-3.5 py-2 rounded-lg bg-transparent hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/50 text-xs font-medium text-slate-300 hover:text-rose-200 transition-colors cursor-pointer ml-auto"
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
                        className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white cursor-pointer"
                      >
                        Отправить письмо
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await onRefreshAuthUser();
                          setSaveFeedback(ok ? 'Почта подтверждена!' : 'Почта ещё не подтверждена.');
                        }}
                        className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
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
                      className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#120c04] text-xs font-semibold transition-colors cursor-pointer"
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
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Войти по почте</span>
                    </button>
                  </div>
                )}

                {!user && showEmailForm && (
                  <form
                    onSubmit={handleEmailSubmit}
                    className="bg-[#0b0e16] border border-slate-800 rounded-xl p-3.5 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex gap-1 p-0.5 bg-slate-900 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setAuthMode('login')}
                          className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                            authMode === 'login' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Вход
                        </button>
                        <button
                          type="button"
                          onClick={() => setAuthMode('register')}
                          className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                            authMode === 'register' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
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
                          className="rounded-lg bg-[#141926] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 sm:col-span-2"
                        />
                      )}
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={emailDraft}
                        onChange={(e) => setEmailDraft(e.target.value)}
                        placeholder="Почта (example@mail.ru)"
                        className="rounded-lg bg-[#141926] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                        value={passwordDraft}
                        onChange={(e) => setPasswordDraft(e.target.value)}
                        placeholder="Пароль (от 6 символов)"
                        className="rounded-lg bg-[#141926] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={cloudBusy}
                      className="self-start px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                    >
                      {cloudBusy ? 'Загрузка…' : authMode === 'login' ? 'Войти' : 'Создать аккаунт'}
                    </button>
                  </form>
                )}
              </div>

              {/* Backup Code Card */}
              <div className="bg-[#141926] border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-white">Резервный код</div>
                    <p className="text-xs text-slate-400 mt-0.5">Перенос прогресса без облака</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition-colors cursor-pointer"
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
                    className="w-full rounded-lg bg-[#0b0e16] border border-slate-700 px-3 py-2 text-[11px] font-mono text-amber-200 select-all"
                    aria-label="Код сохранения для копирования"
                  />
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={importDraft}
                    onChange={(e) => setImportDraft(e.target.value)}
                    placeholder="Вставьте код сохранения (PAC1:…)"
                    className="flex-1 min-w-0 rounded-lg bg-[#0b0e16] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleImport}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer shrink-0"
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

          {activeTab === 'admin' && isAdmin && onAdminGrantResources && (
            <div className="bg-[#16131c] border border-amber-500/45 rounded-xl p-4 flex flex-col gap-4">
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
              <div className="bg-[#0e1018] border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2.5">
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
                      className="px-3 py-1.5 rounded-lg bg-sky-600/80 hover:bg-sky-500 text-xs font-semibold text-white cursor-pointer"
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
                    className="flex-1 min-w-[120px] rounded-lg bg-[#141926] border border-slate-700 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400 tabular-nums"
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
                    className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white cursor-pointer"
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
                    className="px-3.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-slate-100 cursor-pointer"
                  >
                    Установить
                  </button>
                </div>
              </div>

              {/* Rubies Controls */}
              <div className="bg-[#0e1018] border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2.5">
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
                      className="px-3 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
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
                    className="flex-1 min-w-[120px] rounded-lg bg-[#141926] border border-slate-700 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400 tabular-nums"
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
                    className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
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
                    className="px-3.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-slate-100 cursor-pointer"
                  >
                    Установить
                  </button>
                </div>
              </div>

              {adminFeedback && (
                <div className="text-xs font-medium text-emerald-300">{adminFeedback}</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
