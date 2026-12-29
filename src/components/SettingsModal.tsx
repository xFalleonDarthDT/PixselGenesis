import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { GameSettings, SnowDensity, ArenaTheme, ShaderPreset } from '../types';
import { soundManager } from '../utils/audio';
import { Maximize2, Minimize2, X, Volume2, VolumeX, Cloud, Download, Upload, Copy, Check } from 'lucide-react';
import { PixelGear, PixelSnowflake, PixelOrnament } from './PixelArt';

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
  onResendVerification: () => Promise<string | null>;
  onRefreshAuthUser: () => Promise<boolean>;
  onSyncCloudNow: () => Promise<void>;
  onLoadCloudNow: () => Promise<void>;
  onSignOut: () => void;
  onClose: () => void;
}

const SNOW_OPTIONS: Array<{ id: SnowDensity; label: string }> = [
  { id: 'off', label: 'Выкл' },
  { id: 'light', label: 'Лёгкий' },
  { id: 'medium', label: 'Снегопад' },
  { id: 'blizzard', label: 'Метель' },
];

const ARENA_OPTIONS: Array<{ id: ArenaTheme; label: string }> = [
  { id: 'winter', label: 'Зимний фестиваль' },
  { id: 'shrine', label: 'Ночной храм' },
];

const SHADER_PRESETS: Array<{ id: ShaderPreset; label: string; desc: string }> = [
  {
    id: 'bsl',
    label: 'BSL Классик',
    desc: 'Объёмные лучи солнца, тёплое свечение фонарей, утренний туман и сочный контраст',
  },
  {
    id: 'aurora',
    label: 'Ночное Сияние',
    desc: 'Полярные переливы, лунный свет, морозная дымка и ледяные блики',
  },
  {
    id: 'vanilla',
    label: 'Ультра Ванилла',
    desc: 'Мягкая цветокоррекция и деликатное свечение без тяжёлых лучей',
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  user,
  emailVerified,
  saveSummary,
  onChange,
  onExportSaveCode,
  onImportSaveCode,
  onSignIn,
  onResendVerification,
  onRefreshAuthUser,
  onSyncCloudNow,
  onLoadCloudNow,
  onSignOut,
  onClose,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [nameDraft, setNameDraft] = useState(settings.playerName);
  const [exportedCode, setExportedCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);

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

  const commitName = () => {
    const trimmed = nameDraft.trim().slice(0, 24);
    if (trimmed.length >= 2) {
      onChange({ playerName: trimmed });
      soundManager.playBell();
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
      setSaveFeedback('Код сохранения создан ниже — выделите и скопируйте его.');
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
      setSaveFeedback('Прогресс сохранён в облако Firebase.');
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

  const activePresetMeta =
    SHADER_PRESETS.find((p) => p.id === settings.shaderPreset) ?? SHADER_PRESETS[0];

  return (
    <div
      className="fixed inset-0 z-[200] bg-[#060c18]/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Настройки игры"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="frost-panel bg-[#19365e] w-full max-w-2xl max-h-[92vh] overflow-y-auto p-5 sm:p-6 flex flex-col gap-5 text-slate-50">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#4272a6] pb-3">
          <div className="flex items-center gap-2.5">
            <PixelGear size={26} />
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Настройки
            </h2>
          </div>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            aria-label="Закрыть настройки"
            className="frost-btn bg-[#274f82] p-1.5 text-sky-50 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Nickname */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="player-name-input" className="text-xs font-bold text-sky-100">
            Имя игрока (для таблицы лидеров)
          </label>
          <div className="flex gap-2">
            <input
              id="player-name-input"
              type="text"
              maxLength={24}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitName();
              }}
              className="flex-1 bg-[#112847] border-2 border-[#5489c2] px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-300"
              placeholder="Твой никнейм"
            />
            <button
              onClick={commitName}
              className="frost-btn bg-[#0284c7] px-4 py-2 text-sm font-bold text-white cursor-pointer"
            >
              Сохранить
            </button>
          </div>
        </div>

        {/* Real Minecraft-style Shaders Card */}
        <div className="bg-[#132c4f] border-2 border-[#4d82ba] p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-heading font-bold text-white">
                <PixelOrnament color="gold" size={16} />
                <span>Шейдеры освещения (Minecraft-стиль)</span>
              </div>
              <p className="text-[11px] text-sky-100/90 mt-0.5">{activePresetMeta.desc}</p>
            </div>
            <button
              onClick={() => {
                soundManager.playClick();
                onChange({ shaderEnabled: !settings.shaderEnabled });
              }}
              className={`frost-btn px-4 py-2 text-xs font-bold shrink-0 cursor-pointer ${
                settings.shaderEnabled ? 'bg-[#16a34a] text-white' : 'bg-[#2c4b75] text-slate-100'
              }`}
            >
              {settings.shaderEnabled ? 'Шейдеры: ВКЛ' : 'Шейдеры: ВЫКЛ'}
            </button>
          </div>

          {settings.shaderEnabled && (
            <div className="flex flex-col gap-3 pt-2 border-t border-[#2d5282]">
              <div className="grid grid-cols-3 gap-2">
                {SHADER_PRESETS.map((preset) => {
                  const active = settings.shaderPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => {
                        soundManager.playClick();
                        onChange({ shaderPreset: preset.id });
                      }}
                      className={`frost-btn py-2 px-2 text-xs font-bold cursor-pointer ${
                        active ? 'bg-[#0284c7] text-white' : 'bg-[#1e3e6b] text-sky-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] text-sky-100">
                  <span>Сила объёмного света и тумана</span>
                  <span className="font-pixel text-[10px] text-amber-300 tabular-nums">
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
            </div>
          )}
        </div>

        {/* Full Game Save & Cloud Backup Card */}
        <div className="bg-[#132c4f] border-2 border-[#4d82ba] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-heading font-bold text-white">
                Сохранение и резервная копия игры
              </div>
              <p className="text-[11px] text-sky-200/85 mt-0.5 tabular-nums">
                Автосохранение активно · Волна {saveSummary.wave} (рекорд {saveSummary.bestWave}) · Герои {saveSummary.unlockedHeroes}/{saveSummary.totalHeroes}
              </p>
            </div>
            <span className="text-[10px] font-bold text-emerald-300 border border-emerald-500/60 bg-emerald-950/60 px-2 py-0.5">
              {new Date(saveSummary.lastSavedAt).toLocaleTimeString('ru-RU', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          {/* Cloud sync section */}
          <div className="bg-[#183863] border border-[#4a7eb5] p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-sky-50">
              <Cloud className="w-4 h-4 text-sky-300 shrink-0" />
              <span>
                {user
                  ? `Аккаунт: ${user.displayName ?? user.email ?? 'Подключён'}${
                      !emailVerified ? ' (почта не подтверждена)' : ''
                    }`
                  : 'Войдите через Google (или почту во вкладке «Таблица лидеров») для облака'}
              </span>
            </div>
            {user ? (
              emailVerified ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleCloudUpload}
                    disabled={cloudBusy}
                    className="frost-btn bg-[#0284c7] px-3 py-1.5 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Сохранить в облако</span>
                  </button>
                  <button
                    onClick={handleCloudDownload}
                    disabled={cloudBusy}
                    className="frost-btn bg-[#254b7d] px-3 py-1.5 text-xs font-bold text-sky-50 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Загрузить из облака</span>
                  </button>
                  <button
                    onClick={onSignOut}
                    className="frost-btn bg-[#475569] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Выйти
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={async () => {
                      const err = await onResendVerification();
                      setSaveFeedback(err ?? 'Письмо подтверждения отправлено повторно.');
                    }}
                    className="frost-btn bg-[#b45309] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Отправить письмо
                  </button>
                  <button
                    onClick={async () => {
                      const ok = await onRefreshAuthUser();
                      setSaveFeedback(ok ? 'Почта подтверждена!' : 'Почта ещё не подтверждена.');
                    }}
                    className="frost-btn bg-[#16a34a] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Обновить статус
                  </button>
                </div>
              )
            ) : (
              <button
                onClick={async () => {
                  const err = await onSignIn();
                  if (err) setSaveFeedback(err);
                }}
                className="frost-btn bg-[#0284c7] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                Войти через Google
              </button>
            )}
          </div>

          {/* Portable Backup Code Export / Import */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleExport}
                className="frost-btn bg-[#1d4ed8] px-3.5 py-1.5 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Скопировано!' : 'Создать код сохранения'}</span>
              </button>
            </div>

            {exportedCode && (
              <input
                type="text"
                readOnly
                value={exportedCode}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full bg-[#102645] border border-[#5489c2] px-2.5 py-1.5 text-[11px] font-mono text-amber-200 select-all"
                aria-label="Код сохранения для копирования"
              />
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={importDraft}
                onChange={(e) => setImportDraft(e.target.value)}
                placeholder="Вставьте код сохранения (PAC1:...) для восстановления"
                className="flex-1 bg-[#102645] border-2 border-[#4d82ba] px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-300"
              />
              <button
                onClick={handleImport}
                className="frost-btn bg-[#16a34a] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer shrink-0"
              >
                Восстановить
              </button>
            </div>

            {(saveFeedback || saveSummary.cloudStatus) && (
              <div className="text-[11px] text-amber-200 font-semibold">
                {saveFeedback ?? saveSummary.cloudStatus}
              </div>
            )}
          </div>
        </div>

        {/* Snowfall Density */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-100">
            <PixelSnowflake size={15} />
            <span>Плотность снегопада</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {SNOW_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  soundManager.playClick();
                  onChange({ snowDensity: opt.id });
                }}
                className={`frost-btn py-2 text-xs font-bold cursor-pointer ${
                  settings.snowDensity === opt.id
                    ? 'bg-[#0284c7] text-white'
                    : 'bg-[#224473] text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Arena Theme Switcher */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold text-sky-100">Арена сражений</span>
          <div className="grid grid-cols-2 gap-2">
            {ARENA_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  soundManager.playClick();
                  onChange({ arenaTheme: opt.id });
                }}
                className={`frost-btn py-2 text-xs font-bold cursor-pointer ${
                  settings.arenaTheme === opt.id
                    ? 'bg-[#16a34a] text-white'
                    : 'bg-[#224473] text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Audio Volume */}
        <div className="flex flex-col gap-2 bg-[#132c4f] border-2 border-[#4d82ba] p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-100 flex items-center gap-2">
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-300" />
              )}
              <span>Громкость эффектов</span>
            </span>
            <span className="font-pixel text-[10px] text-amber-300 tabular-nums">
              {settings.soundEnabled ? `${Math.round(settings.sfxVolume * 100)}%` : 'ВЫКЛ'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.sfxVolume * 100)}
              onChange={(e) => {
                const vol = Number(e.target.value) / 100;
                onChange({ sfxVolume: vol, soundEnabled: vol > 0 });
              }}
              className="flex-1 accent-sky-400 cursor-pointer"
              aria-label="Громкость звуковых эффектов"
            />
            <button
              onClick={() => onChange({ soundEnabled: !settings.soundEnabled })}
              className="frost-btn bg-[#254b7d] px-3 py-1 text-xs font-bold text-white cursor-pointer"
            >
              {settings.soundEnabled ? 'Без звука' : 'Вкл'}
            </button>
          </div>
        </div>

        {/* Toggles Row: Fullscreen & Screen Shake */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            onClick={toggleFullscreen}
            className="frost-btn bg-[#244e85] hover:bg-[#2c5d9e] py-2.5 px-4 flex items-center justify-center gap-2 font-heading font-bold text-base text-white cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{isFullscreen ? 'Выйти из полного экрана' : 'Полноэкранный режим'}</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onChange({ screenShake: !settings.screenShake });
            }}
            className={`frost-btn py-2.5 px-4 font-heading font-bold text-base cursor-pointer ${
              settings.screenShake ? 'bg-[#16a34a] text-white' : 'bg-[#2c4b75] text-slate-100'
            }`}
          >
            Тряска экрана: {settings.screenShake ? 'Вкл' : 'Выкл'}
          </button>
        </div>
      </div>
    </div>
  );
};
