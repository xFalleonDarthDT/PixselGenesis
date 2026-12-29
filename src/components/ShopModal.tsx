import React, { useEffect, useState } from 'react';
import { ChestPullResult, ShopCategory } from '../types';
import {
  ACCESSORY_CHEST_RATES,
  BASE_RARITY_ORDER,
  DropTable,
  GOLD_PACKS,
  HERO_CHEST_RATES,
  MYTHIC_CHEST_RATES,
  PET_CHEST_RATES,
  RARITY_META,
  RARITY_ORDER,
} from '../game/rarity';
import { soundManager } from '../utils/audio';
import {
  HeroSprite,
  ItemSprite,
  PetSprite,
  PixelChest,
  PixelCoin,
  PixelDiamond,
  PixelRuby,
  PixelShopStall,
} from './PixelArt';

interface ShopModalProps {
  diamonds: number;
  rubies: number;
  pityEpic: number;
  pityLegendary: number;
  onOpenHeroChest: (count: 1 | 10, kind: 'normal' | 'mythic') => ChestPullResult | null;
  onOpenPetChest: (count: 1 | 5) => ChestPullResult | null;
  onOpenAccessoryChest: (count: 1 | 5) => ChestPullResult | null;
  onBuyGoldPack: (packId: string) => boolean;
}

const RateBar: React.FC<{ table: DropTable }> = ({ table }) => {
  const showDivine = table.divine > 0;
  const order = showDivine ? RARITY_ORDER : BASE_RARITY_ORDER;
  return (
    <div
      className={`grid ${
        showDivine ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-5'
      } gap-1.5 w-full text-center tabular-nums`}
    >
      {order.map((r) => {
        const m = RARITY_META[r];
        const isDivine = r === 'divine';
        return (
          <div
            key={r}
            className={`border ${m.borderClass} ${
              isDivine
                ? 'bg-gradient-to-b from-[#132f57] to-[#1a1842] shadow-[0_0_12px_rgba(56,189,248,0.55)]'
                : 'bg-[#091220]'
            } px-1.5 py-1 flex flex-col items-center`}
          >
            <span className={`text-[9px] font-bold ${isDivine ? 'text-amber-200' : m.textClass}`}>
              {m.shortLabel}
            </span>
            <span className={`font-pixel text-[9px] mt-0.5 ${isDivine ? 'text-cyan-200' : 'text-white'}`}>
              {table[r]}%
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const ShopModal: React.FC<ShopModalProps> = ({
  diamonds,
  rubies,
  pityEpic,
  pityLegendary,
  onOpenHeroChest,
  onOpenPetChest,
  onOpenAccessoryChest,
  onBuyGoldPack,
}) => {
  const [category, setCategory] = useState<ShopCategory>('heroes');
  const [notice, setNotice] = useState<string | null>(null);
  const [chestResult, setChestResult] = useState<ChestPullResult | null>(null);
  const [chestVariant, setChestVariant] = useState<'hero' | 'mythic' | 'pet' | 'accessory'>('hero');
  const [openingPhase, setOpeningPhase] = useState<'closed' | 'revealed'>('closed');

  useEffect(() => {
    if (!chestResult) return;
    setOpeningPhase('closed');
    const id = window.setTimeout(() => {
      setOpeningPhase('revealed');
      soundManager.playSummon();
    }, 680);
    return () => window.clearTimeout(id);
  }, [chestResult]);

  const triggerChest = (
    variant: 'hero' | 'mythic' | 'pet' | 'accessory',
    fn: () => ChestPullResult | null,
    errText: string
  ) => {
    const res = fn();
    if (!res) {
      setNotice(errText);
      return;
    }
    setNotice(null);
    setChestVariant(variant);
    soundManager.playBell();
    setChestResult(res);
  };

  const handleBuyGoldPack = (packId: string, label: string, amount: number) => {
    if (!onBuyGoldPack(packId)) {
      setNotice('Недостаточно алмазов для покупки этого пака золота.');
      return;
    }
    soundManager.playBell();
    setNotice(`Куплено «${label}»: +${amount.toLocaleString()} золота зачислено.`);
  };

  const highestMeta = chestResult ? RARITY_META[chestResult.highestRarity] : null;

  return (
    <div className="flex-1 bg-[#0e1929] p-5 md:p-6 overflow-y-auto flex flex-col gap-5">
      {/* Header + Currencies */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#2a4365] pb-3">
        <div className="flex items-center gap-3">
          <PixelShopStall size={32} />
          <div>
            <h2 className="font-heading font-bold text-2xl text-white pixel-text-shadow">
              Зимний магазин и сундуки
            </h2>
            <p className="text-xs text-sky-200/85">
              Всё раздельно: сундуки героев, яйца питомцев, артефакты и казна золота.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 tabular-nums">
          <div className="frost-panel bg-[#132236] px-3 py-1.5 flex items-center gap-1.5 text-xs font-pixel text-rose-200">
            <PixelRuby size={15} />
            <span>{rubies}</span>
          </div>
          <div className="frost-panel bg-[#132236] px-3 py-1.5 flex items-center gap-1.5 text-xs font-pixel text-cyan-200">
            <PixelDiamond size={15} />
            <span>{diamonds.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Category Tabs (separate Heroes / Pets / Accessories / Gold!) */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'heroes', label: 'Сундуки героев' },
            { id: 'pets', label: 'Питомцы' },
            { id: 'accessories', label: 'Аксессуары' },
            { id: 'gold', label: 'Золото' },
          ] as Array<{ id: ShopCategory; label: string }>
        ).map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                soundManager.playClick();
                setCategory(tab.id);
                setNotice(null);
              }}
              className={`frost-btn px-5 py-2 font-heading font-bold text-base cursor-pointer ${
                active ? 'bg-[#0284c7] text-white' : 'bg-[#15263d] text-sky-100/85'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="bg-[#0d243b] border border-sky-400/60 px-4 py-2 text-xs font-bold text-sky-100">
          {notice}
        </div>
      )}

      {/* ---------------- HERO CHESTS ---------------- */}
      {category === 'heroes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Standard Winter Hero Chest */}
          <div className="frost-panel bg-[#132338] p-5 flex flex-col items-center gap-4 text-center">
            <div className="w-full flex items-center justify-between text-xs">
              <span className="font-pixel text-[9px] text-sky-300">ГАРАНТ ЭПИК: {pityEpic}/10</span>
              <span className="font-pixel text-[9px] text-yellow-300">ЛЕГЕНДА: {pityLegendary}/50</span>
            </div>

            <div className="py-2 animate-idle-bob">
              <PixelChest variant="hero" size={116} />
            </div>

            <div>
              <h3 className="font-heading font-bold text-2xl text-white">Зимний Сундук Героев</h3>
              <p className="text-xs text-sky-200/80 mt-1">
                18 героев всех редкостей. Дубликаты дают осколки для вознесения звёзд!
              </p>
            </div>

            <RateBar table={HERO_CHEST_RATES} />

            <div className="grid grid-cols-2 gap-3 w-full pt-1">
              <button
                onClick={() =>
                  triggerChest(
                    'hero',
                    () => onOpenHeroChest(1, 'normal'),
                    'Недостаточно алмазов (нужно 350).'
                  )
                }
                disabled={diamonds < 350}
                className={`frost-btn py-2.5 font-heading font-bold text-base flex items-center justify-center gap-1.5 cursor-pointer ${
                  diamonds >= 350 ? 'bg-[#0284c7] text-white' : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
                }`}
              >
                <PixelDiamond size={15} />
                <span>x1 · 350</span>
              </button>
              <button
                onClick={() =>
                  triggerChest(
                    'hero',
                    () => onOpenHeroChest(10, 'normal'),
                    'Недостаточно алмазов (нужно 3150).'
                  )
                }
                disabled={diamonds < 3150}
                className={`frost-btn py-2.5 font-heading font-bold text-base flex items-center justify-center gap-1.5 cursor-pointer ${
                  diamonds >= 3150 ? 'bg-[#e5a93c] text-[#09111e]' : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
                }`}
              >
                <PixelDiamond size={15} />
                <span>x10 · 3150</span>
              </button>
            </div>
          </div>

          {/* Mythic Ruby Chest */}
          <div className="border-2 border-red-500 bg-gradient-to-b from-[#2b1320] to-[#14172a] p-5 flex flex-col items-center gap-4 text-center shadow-[0_0_24px_rgba(239,68,68,0.22)]">
            <div className="w-full flex items-center justify-between text-xs">
              <span className="font-pixel text-[9px] text-red-300">ПОВЫШЕННЫЙ ШАНС МИФИКА</span>
              <span className="font-pixel text-[9px] text-yellow-300">4% МИФИК!</span>
            </div>

            <div className="py-2 animate-idle-hover">
              <PixelChest variant="mythic" size={116} />
            </div>

            <div>
              <h3 className="font-heading font-bold text-2xl text-red-300">Королевский Алый Сундук</h3>
              <p className="text-xs text-rose-100/80 mt-1">
                Открывается за рубины боссов. Лучший шанс выбить Архонта Сияния, Императрицу Пламени и Серафим Небес!
              </p>
            </div>

            <RateBar table={MYTHIC_CHEST_RATES} />

            <button
              onClick={() =>
                triggerChest(
                  'mythic',
                  () => onOpenHeroChest(1, 'mythic'),
                  'Недостаточно рубинов (нужно 5 — побеждай боссов каждые 5 волн).'
                )
              }
              disabled={rubies < 5}
              className={`frost-btn w-full py-2.5 font-heading font-bold text-base flex items-center justify-center gap-2 cursor-pointer ${
                rubies >= 5 ? 'bg-red-600 text-white' : 'bg-[#2a2232] text-slate-400 cursor-not-allowed'
              }`}
            >
              <PixelRuby size={16} />
              <span>Открыть x1 · 5 рубинов</span>
            </button>
          </div>
        </div>
      )}

      {/* ---------------- PET CHEST ---------------- */}
      {category === 'pets' && (
        <div className="max-w-2xl frost-panel bg-[#102827] border-emerald-500 p-6 flex flex-col items-center gap-4 text-center">
          <div className="py-2 animate-idle-bob">
            <PixelChest variant="pet" size={120} />
          </div>
          <div>
            <h3 className="font-heading font-bold text-2xl text-emerald-300">Сундук Питомцев</h3>
            <p className="text-xs text-emerald-100/80 mt-1">
              Только верные питомцы — включая первого божественного Небесного Костяного Дракона (0.4%)!
            </p>
          </div>
          <RateBar table={PET_CHEST_RATES} />
          <div className="grid grid-cols-2 gap-3 w-full pt-1">
            <button
              onClick={() =>
                triggerChest(
                  'pet',
                  () => onOpenPetChest(1),
                  'Недостаточно алмазов (нужно 400).'
                )
              }
              disabled={diamonds < 400}
              className={`frost-btn py-2.5 font-heading font-bold text-base flex items-center justify-center gap-1.5 cursor-pointer ${
                diamonds >= 400 ? 'bg-emerald-600 text-white' : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
              }`}
            >
              <PixelDiamond size={15} />
              <span>x1 · 400</span>
            </button>
            <button
              onClick={() =>
                triggerChest(
                  'pet',
                  () => onOpenPetChest(5),
                  'Недостаточно алмазов (нужно 1800).'
                )
              }
              disabled={diamonds < 1800}
              className={`frost-btn py-2.5 font-heading font-bold text-base flex items-center justify-center gap-1.5 cursor-pointer ${
                diamonds >= 1800 ? 'bg-[#e5a93c] text-[#09111e]' : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
              }`}
            >
              <PixelDiamond size={15} />
              <span>x5 · 1800</span>
            </button>
          </div>
        </div>
      )}

      {/* ---------------- ACCESSORY CHEST ---------------- */}
      {category === 'accessories' && (
        <div className="max-w-xl border-2 border-purple-500 bg-[#1a1530] p-6 flex flex-col items-center gap-4 text-center">
          <div className="py-2 animate-idle-bob">
            <PixelChest variant="accessory" size={120} />
          </div>
          <div>
            <h3 className="font-heading font-bold text-2xl text-purple-300">Сундук Аксессуаров и Оружия</h3>
            <p className="text-xs text-purple-100/80 mt-1">
              Выбитые вещи сразу попадают в «Сумку» — их можно надевать на отряд для реального бонуса урона и брони!
            </p>
          </div>
          <RateBar table={ACCESSORY_CHEST_RATES} />
          <div className="grid grid-cols-2 gap-3 w-full pt-1">
            <button
              onClick={() =>
                triggerChest(
                  'accessory',
                  () => onOpenAccessoryChest(1),
                  'Недостаточно алмазов (нужно 280).'
                )
              }
              disabled={diamonds < 280}
              className={`frost-btn py-2.5 font-heading font-bold text-base flex items-center justify-center gap-1.5 cursor-pointer ${
                diamonds >= 280 ? 'bg-purple-600 text-white' : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
              }`}
            >
              <PixelDiamond size={15} />
              <span>x1 · 280</span>
            </button>
            <button
              onClick={() =>
                triggerChest(
                  'accessory',
                  () => onOpenAccessoryChest(5),
                  'Недостаточно алмазов (нужно 1250).'
                )
              }
              disabled={diamonds < 1250}
              className={`frost-btn py-2.5 font-heading font-bold text-base flex items-center justify-center gap-1.5 cursor-pointer ${
                diamonds >= 1250 ? 'bg-[#e5a93c] text-[#09111e]' : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
              }`}
            >
              <PixelDiamond size={15} />
              <span>x5 · 1250</span>
            </button>
          </div>
        </div>
      )}

      {/* ---------------- TIERED GOLD PACKS (100 to 10 000 diamonds) ---------------- */}
      {category === 'gold' && (
        <div className="flex flex-col gap-3">
          <div className="text-xs text-sky-200/80">
            Честный обмен алмазов на золото — от малого мешочка (100) до императорской казны (10 000).
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GOLD_PACKS.map((pack) => {
              const affordable = diamonds >= pack.diamondsCost;
              const isHighTier = pack.diamondsCost >= 4000;
              return (
                <div
                  key={pack.id}
                  className={`p-5 flex flex-col justify-between gap-4 border-2 ${
                    isHighTier
                      ? 'border-amber-400/90 bg-gradient-to-b from-[#231f14] to-[#111b2c]'
                      : 'frost-panel bg-[#122033]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <PixelCoin size={isHighTier ? 42 : 34} />
                      <div>
                        <h3 className="font-heading font-bold text-lg text-white leading-tight">
                          {pack.label}
                        </h3>
                        <p className="font-pixel text-xs text-amber-300 mt-1 tabular-nums">
                          +{pack.goldAmount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {pack.bonusTag && (
                      <span className="border border-emerald-400/80 bg-emerald-600/90 text-white text-[9px] font-pixel px-1.5 py-0.5 shrink-0">
                        {pack.bonusTag}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleBuyGoldPack(pack.id, pack.label, pack.goldAmount)}
                    disabled={!affordable}
                    className={`frost-btn w-full py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 tabular-nums cursor-pointer ${
                      affordable
                        ? isHighTier
                          ? 'bg-[#e5a93c] text-[#09111e]'
                          : 'bg-[#16a34a] text-white'
                        : 'bg-[#1e2f45] text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <PixelDiamond size={15} />
                    <span>{pack.diamondsCost.toLocaleString()}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------- ANIMATED CHEST OPENING MODAL (z-[200]) ---------------- */}
      {chestResult && highestMeta && (
        <div
          className="fixed inset-0 z-[200] bg-[#060c18]/88 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Открытие сундука"
        >
          <div
            className={`bg-[#101c2d] border-2 ${highestMeta.borderClass} max-w-3xl w-full p-6 flex flex-col items-center gap-5 max-h-[90vh] overflow-y-auto`}
            style={{ boxShadow: highestMeta.glowShadow }}
          >
            {openingPhase === 'closed' ? (
              <div className="py-10 flex flex-col items-center gap-4">
                <div className="animate-chest-shake">
                  <PixelChest variant={chestVariant} open={false} size={152} />
                </div>
                <span className={`font-heading font-bold text-2xl ${highestMeta.textClass}`}>
                  Открываем сундук...
                </span>
                <button
                  onClick={() => setOpeningPhase('revealed')}
                  className="frost-btn bg-[#243854] px-4 py-1 text-xs font-bold text-sky-100 cursor-pointer"
                >
                  Пропустить
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <PixelChest variant={chestVariant} open size={64} />
                  <div>
                    <h3 className={`font-heading font-bold text-2xl ${highestMeta.textClass} pixel-text-shadow`}>
                      Открыто! ({highestMeta.label})
                    </h3>
                    <p className="text-xs text-sky-200/80">
                      Выпавших предметов: {chestResult.items.length}
                    </p>
                  </div>
                </div>

                <div
                  className={`grid gap-3 w-full ${
                    chestResult.items.length === 1
                      ? 'grid-cols-1 max-w-[220px]'
                      : chestResult.items.length <= 5
                      ? 'grid-cols-2 sm:grid-cols-5'
                      : 'grid-cols-2 sm:grid-cols-5'
                  }`}
                >
                  {chestResult.items.map((entry, idx) => {
                    const rm = RARITY_META[entry.rarity];
                    const isDivine = entry.rarity === 'divine';
                    const cardContent = (
                      <>
                        {isDivine && <div className="divine-shine" />}
                        <span className={`relative z-10 text-[9px] font-bold border px-1.5 py-0.5 ${rm.badgeClass}`}>
                          {rm.shortLabel}
                        </span>
                        <div className="relative z-10 w-16 h-16 flex items-center justify-center">
                          {entry.heroSpriteKey && (
                            <HeroSprite spriteKey={entry.heroSpriteKey} name={entry.name} size={62} />
                          )}
                          {entry.petSpriteKey && (
                            <PetSprite spriteKey={entry.petSpriteKey} name={entry.name} size={isDivine ? 60 : 52} />
                          )}
                          {entry.itemSpriteKey && (
                            <ItemSprite spriteKey={entry.itemSpriteKey} name={entry.name} size={48} />
                          )}
                        </div>
                        <span className="relative z-10 font-heading font-bold text-xs text-white leading-tight">
                          {entry.name}
                        </span>
                        {entry.isNew ? (
                          <span className="relative z-10 text-[9px] font-pixel text-amber-300">НОВОЕ!</span>
                        ) : entry.shardsGained ? (
                          <span className="relative z-10 text-[9px] font-pixel text-cyan-200">
                            +{entry.shardsGained} ОСК.
                          </span>
                        ) : entry.subtitle ? (
                          <span className="relative z-10 text-[10px] text-sky-200/80">{entry.subtitle}</span>
                        ) : null}
                      </>
                    );

                    if (isDivine) {
                      return (
                        <div
                          key={`${entry.id}_${idx}`}
                          className="divine-card animate-card-pop"
                          style={{ animationDelay: `${idx * 45}ms` }}
                        >
                          <div className="divine-card-inner p-2.5 flex flex-col items-center gap-1.5 text-center h-full">
                            {cardContent}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={`${entry.id}_${idx}`}
                        className={`${rm.bgCardClass} border-2 ${rm.borderClass} p-2.5 flex flex-col items-center gap-1.5 text-center animate-card-pop`}
                        style={{
                          boxShadow: rm.glowShadow,
                          animationDelay: `${idx * 45}ms`,
                        }}
                      >
                        {cardContent}
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => setChestResult(null)}
                  className="frost-btn bg-[#e5a93c] text-[#09111e] font-heading font-bold text-lg px-10 py-2 cursor-pointer"
                >
                  Забрать награду
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
