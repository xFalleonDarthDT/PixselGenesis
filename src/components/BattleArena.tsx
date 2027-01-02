import React, { useEffect, useRef, useState } from 'react';
import {
  ArenaTheme,
  AttackStyle,
  Enemy,
  FloatingText,
  Hero,
  ImpactSpark,
  Pet,
  PlayerProfile,
  Projectile,
  SnowDensity,
} from '../types';
import { BG_WINTER_FESTIVAL, BATTLE_BG_SHRINE, BG_BOSS_CRIMSON_RIFT, PET_ABILITY_ART_MAP, VFX_SPRITE_MAP } from '../assets/sprites';
import {
  areWaveEnemiesDefeated,
  calculateAttackDamage,
  consumeStrippedElementTurn,
  crystallizeLilyDamage,
  EquipmentBonuses,
  evaluateDivineDragonStrike,
  PetBonuses,
  shatterLilyCrystals,
  shouldLilySkipHealing,
  stripEnemyElementOnHit,
} from '../game/combat';
import { RARITY_META, RARITY_ORDER } from '../game/rarity';
import { getHeroSkillConfig } from '../game/heroSkills';
import { useI18n } from '../i18n';
import { soundManager } from '../utils/audio';
import { formatCompactNumber } from '../utils/formatNumber';
import { SnowOverlay } from './SnowOverlay';
import { BossIntroOverlay } from './BossIntroOverlay';
import {
  HeroSprite,
  EnemySprite,
  PetSprite,
  GIANT_BOSS_KEYS,
  PixelElementIcon,
  PixelGiftBox,
  PixelChest,
  PixelChristmasTree,
  PixelSnowman,
  PixelSnowflake,
  PixelOrnament,
} from './PixelArt';
import { Pause, Play, FastForward, Sparkles, Lock, Skull } from 'lucide-react';

const BOSS_THEME: Record<
  string,
  { border: string; bar: string; aura: string; glow: string; badge: string; title: string }
> = {
  eclipse_overlord: {
    border: 'border-red-400',
    bar: 'from-[#7f1d1d] via-[#dc2626] to-[#f87171]',
    aura: '#ef4444',
    glow: 'shadow-[0_0_26px_rgba(239,68,68,0.72)]',
    badge: 'bg-red-700/90 text-red-100',
    title: 'text-red-100',
  },
  frost_titan: {
    border: 'border-sky-300',
    bar: 'from-[#0c4a6e] via-[#0284c7] to-[#7dd3fc]',
    aura: '#38bdf8',
    glow: 'shadow-[0_0_26px_rgba(56,189,248,0.72)]',
    badge: 'bg-sky-700/90 text-sky-100',
    title: 'text-sky-100',
  },
  abyss_seraph: {
    border: 'border-fuchsia-300',
    bar: 'from-[#4a044e] via-[#a21caf] to-[#f0abfc]',
    aura: '#e879f9',
    glow: 'shadow-[0_0_26px_rgba(217,70,239,0.72)]',
    badge: 'bg-fuchsia-700/90 text-fuchsia-100',
    title: 'text-fuchsia-100',
  },
  inferno_shogun: {
    border: 'border-amber-300',
    bar: 'from-[#7c2d12] via-[#ea580c] to-[#fde047]',
    aura: '#f97316',
    glow: 'shadow-[0_0_26px_rgba(249,115,22,0.76)]',
    badge: 'bg-orange-700/90 text-amber-100',
    title: 'text-amber-100',
  },
  void_monarch: {
    border: 'border-indigo-300',
    bar: 'from-[#1e1b4b] via-[#6366f1] to-[#c4b5fd]',
    aura: '#818cf8',
    glow: 'shadow-[0_0_26px_rgba(129,140,248,0.76)]',
    badge: 'bg-indigo-700/90 text-indigo-100',
    title: 'text-indigo-100',
  },
};

interface BattleArenaProps {
  heroes: Hero[];
  enemies: Enemy[];
  wave: number;
  arenaTheme: ArenaTheme;
  snowDensity: SnowDensity;
  screenShake: boolean;
  speed2xUnlocked: boolean;
  speed4xUnlocked: boolean;
  eqBonus: EquipmentBonuses;
  petBonus: PetBonuses;
  pets?: Pet[];
  guildAtkPct: number;
  guildCritPct?: number;
  isBattleVisible?: boolean;
  profile?: PlayerProfile;
  playerName?: string;
  playerLevel?: number;
  squadPower?: number;
  bestWave?: number;
  onVictory: () => void;
  onOpenShop: () => void;
  onOpenStore: () => void;
  onOpenEvent: () => void;
  onTreeClick: () => void;
  onOpenProfile?: () => void;
}

/* Tight zoomed-in cinematic framing on PC, roomy balanced framing on landscape phones */
const HERO_POSITIONS = [
  { left: 32, bottom: 13 }, // top-front warrior
  { left: 19, bottom: 15 }, // back mage/support
  { left: 26, bottom: 3 },  // front tank
  { left: 13, bottom: 4 },  // back sniper
];

const HERO_POSITIONS_MOBILE = [
  { left: 26, bottom: 18 },
  { left: 12, bottom: 20 },
  { left: 21, bottom: 5 },
  { left: 6, bottom: 6 },
];

const COMPANION_PET_POSITIONS = [
  { left: 4, bottom: 26 },
  { left: 11, bottom: 38 },
  { left: 32, bottom: 52 },
];

const COMPANION_PET_POSITIONS_MOBILE = [
  { left: 3, bottom: 34 },
  { left: 10, bottom: 45 },
  { left: 30, bottom: 54 },
];

const ENEMY_POSITIONS = [
  { right: 27, bottom: 13 }, // frost golem back-center
  { right: 15, bottom: 3 },  // samurai right-front
  { right: 36, bottom: 4 },  // oni left-front
];

const ENEMY_POSITIONS_MOBILE = [
  { right: 23, bottom: 18 },
  { right: 9, bottom: 5 },
  { right: 33, bottom: 6 },
];

const BOSS_POSITIONS = [
  { right: 19, bottom: 2 },  // towering boss (eclipse_overlord / blizzard_lord / rift_behemoth)
  { right: 38, bottom: 13 }, // escort guard
];

const BOSS_POSITIONS_MOBILE = [
  { right: 16, bottom: 4 },
  { right: 35, bottom: 18 },
];

const BOSS_ARENA_EMBERS = [
  { left: '12%', delay: '0s', ex: '14px' },
  { left: '28%', delay: '0.6s', ex: '-16px' },
  { left: '46%', delay: '1.1s', ex: '12px' },
  { left: '64%', delay: '0.3s', ex: '-18px' },
  { left: '78%', delay: '0.9s', ex: '10px' },
  { left: '89%', delay: '1.5s', ex: '-12px' },
];

const SPARK_VECTORS = [
  { sx: '-34px', sy: '-26px' },
  { sx: '36px', sy: '-24px' },
  { sx: '-28px', sy: '22px' },
  { sx: '30px', sy: '18px' },
  { sx: '0px', sy: '-38px' },
];

function getIdleClass(style: AttackStyle): string {
  if (style === 'frost_beam' || style === 'bomb' || style === 'fireball' || style === 'sakura_heal')
    return 'animate-idle-hover';
  if (style === 'gauntlet' || style === 'shield_bash') return 'animate-idle-heavy';
  return 'animate-idle-bob';
}

function getAttackAnimClass(style: AttackStyle): string {
  switch (style) {
    case 'frost_slash':
    case 'slash':
    case 'shield_bash':
    case 'scythe_sweep':
      return 'animate-lunge-slash';
    case 'frost_beam':
    case 'bomb':
    case 'fireball':
    case 'lightning':
    case 'sakura_heal':
      return 'animate-cast-float';
    case 'gauntlet':
      return 'animate-punch-dash';
    case 'bullet_volley':
    case 'wind_arrow':
      return 'animate-recoil-shot';
    case 'shadow_dash':
      return 'animate-shadow-blink';
    default:
      return 'animate-lunge-slash';
  }
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  heroes,
  enemies,
  wave,
  arenaTheme,
  snowDensity,
  screenShake,
  speed2xUnlocked,
  speed4xUnlocked,
  eqBonus,
  petBonus,
  pets = [],
  guildAtkPct,
  guildCritPct = 0,
  isBattleVisible = true,
  profile: _profile,
  playerName: _playerName,
  playerLevel: _playerLevel,
  squadPower: _squadPower,
  bestWave: _bestWave,
  onVictory,
  onOpenShop,
  onOpenStore,
  onOpenEvent,
  onTreeClick,
  onOpenProfile: _onOpenProfile,
}) => {
  const { locale, t } = useI18n();
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [autoMode, setAutoMode] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.innerHeight < 520 || window.innerWidth < 700
      : false
  );

  useEffect(() => {
    const onResize = () =>
      setIsMobile(window.innerHeight < 520 || window.innerWidth < 700);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Automatically clamp speed if an unlocked state drops (e.g., save import)
  useEffect(() => {
    if (speed === 4 && !speed4xUnlocked) {
      setSpeed(speed2xUnlocked ? 2 : 1);
    } else if (speed === 2 && !speed2xUnlocked && !speed4xUnlocked) {
      setSpeed(1);
    }
  }, [speed, speed2xUnlocked, speed4xUnlocked]);

  const [heroStates, setHeroStates] = useState<Hero[]>(heroes);
  const [enemyStates, setEnemyStates] = useState<Enemy[]>(enemies);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [sparks, setSparks] = useState<ImpactSpark[]>([]);
  const [activeAttackHero, setActiveAttackHero] = useState<string | null>(null);
  const [activeAttackStyle, setActiveAttackStyle] = useState<AttackStyle>('slash');
  const [activeAttackAnimClass, setActiveAttackAnimClass] = useState<string>('animate-lunge-slash');
  const [activeEnemyAttackerId, setActiveEnemyAttackerId] = useState<string | null>(null);
  const [hitEnemyId, setHitEnemyId] = useState<string | null>(null);
  const [hitHeroId, setHitHeroId] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [zoomPunch, setZoomPunch] = useState(false);
  const [treeBounce, setTreeBounce] = useState(false);
  const [bossIntro, setBossIntro] = useState<{ key: string; wave: number; bossName: string } | null>(null);
  const [bossTrailPct, setBossTrailPct] = useState(100);
  const [tapRipples, setTapRipples] = useState<
    Array<{ id: string; x: number; y: number; color: string; rot: number }>
  >([]);
  const [ultBanner, setUltBanner] = useState<{
    id: string;
    heroName: string;
    skillName: string;
    color: string;
  } | null>(null);

  const seenBossWaveRef = useRef<number | null>(null);
  const victoryTriggeredRef = useRef(false);
  const victoryTimerRef = useRef<number | null>(null);
  const onVictoryRef = useRef(onVictory);
  onVictoryRef.current = onVictory;
  const turnRef = useRef(0);
  const tapHeroCursorRef = useRef(0);
  const heroHitCountRef = useRef(0);
  const enemyStunnedUntilRef = useRef(0);
  const frostRiftUntilRef = useRef(0);
  const frostRiftActiveRef = useRef(false);
  const lilyCrystalsRef = useRef(0);
  const fragileEnemiesRef = useRef<Record<string, boolean>>({});
  const strippedEnemiesRef = useRef<Record<string, number>>({});
  const [isFrostRiftActive, setIsFrostRiftActive] = useState(false);
  const [lilyCrystals, setLilyCrystals] = useState(0);
  const [fragileEnemies, setFragileEnemies] = useState<Record<string, boolean>>({});
  const [strippedEnemies, setStrippedEnemies] = useState<Record<string, number>>({});
  const [knockbackIds, setKnockbackIds] = useState<string[]>([]);
  const [lilyShatterWaveKey, setLilyShatterWaveKey] = useState<number | null>(null);
  const [isTimeFrozen, setIsTimeFrozen] = useState(false);
  const timeoutIdsRef = useRef<number[]>([]);
  const attackTokenRef = useRef(0);
  const hitEnemyTokenRef = useRef(0);
  const hitHeroTokenRef = useRef(0);
  const enemyAttackTokenRef = useRef(0);
  const shakeTokenRef = useRef(0);
  const zoomTokenRef = useRef(0);
  const knockbackTokenRef = useRef(0);
  const timeFreezeTokenRef = useRef(0);
  const treeBounceTokenRef = useRef(0);

  // Live refs so the battle tick loop NEVER gets killed/restarted on state updates
  const heroesRef = useRef(heroStates);
  const enemiesRef = useRef(enemyStates);
  const speedRef = useRef(speed);
  const pausedRef = useRef(isPaused);
  const autoRef = useRef(autoMode);
  const eqRef = useRef(eqBonus);
  const petRef = useRef(petBonus);
  const guildAtkRef = useRef(guildAtkPct);
  const guildCritRef = useRef(guildCritPct);
  const visibleRef = useRef(isBattleVisible);
  const bossIntroBlockingRef = useRef(Boolean(bossIntro && isBattleVisible));
  const mobileRef = useRef(isMobile);

  heroesRef.current = heroStates;
  enemiesRef.current = enemyStates;
  speedRef.current = speed;
  pausedRef.current = isPaused;
  autoRef.current = autoMode;
  eqRef.current = eqBonus;
  petRef.current = petBonus;
  guildAtkRef.current = guildAtkPct;
  guildCritRef.current = guildCritPct;
  visibleRef.current = isBattleVisible;
  bossIntroBlockingRef.current = Boolean(bossIntro && isBattleVisible);
  mobileRef.current = isMobile;

  const squadKey = heroes.map((h) => `${h.id}:${h.level}:${h.stars}`).join('|');

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutIdsRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      timeoutIdsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutIdsRef.current = [];
      if (victoryTimerRef.current !== null) {
        window.clearTimeout(victoryTimerRef.current);
        victoryTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isBattleVisible && bossIntro) {
      setBossIntro(null);
    }
  }, [isBattleVisible, bossIntro]);

  const getEffMaxHp = (h: Hero) =>
    Math.round((h.maxHp + eqRef.current.hp) * (1 + petRef.current.hpPct / 100));

  useEffect(() => {
    // Clear pending animations/ricochets from the previous wave cleanly
    timeoutIdsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutIdsRef.current = [];
    if (victoryTimerRef.current !== null) {
      window.clearTimeout(victoryTimerRef.current);
      victoryTimerRef.current = null;
    }
    victoryTriggeredRef.current = false;
    attackTokenRef.current += 1;
    hitEnemyTokenRef.current += 1;
    hitHeroTokenRef.current += 1;
    enemyAttackTokenRef.current += 1;
    shakeTokenRef.current += 1;
    zoomTokenRef.current += 1;
    knockbackTokenRef.current += 1;
    timeFreezeTokenRef.current += 1;
    treeBounceTokenRef.current += 1;
    fragileEnemiesRef.current = {};
    strippedEnemiesRef.current = {};
    setEnemyStates(enemies);
    setHeroStates(heroes.map((h) => ({ ...h, hp: getEffMaxHp(h) })));
    setProjectiles([]);
    setSparks([]);
    setHitEnemyId(null);
    setHitHeroId(null);
    setActiveAttackHero(null);
    setActiveEnemyAttackerId(null);
    setShaking(false);
    setZoomPunch(false);
    setTreeBounce(false);
    setFragileEnemies({});
    setStrippedEnemies({});
    setKnockbackIds([]);
    setLilyShatterWaveKey(null);
    setIsTimeFrozen(false);

    const bossInWave = enemies.find((e) => e.isBoss);
    if (bossInWave && seenBossWaveRef.current !== wave) {
      seenBossWaveRef.current = wave;
      if (visibleRef.current) {
        setBossIntro({ key: `boss_wave_${wave}`, wave, bossName: bossInWave.name });
      } else {
        setBossIntro(null);
      }
    } else if (!bossInWave) {
      seenBossWaveRef.current = null;
      setBossIntro(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wave, enemies]);

  // Deterministic wave completion watcher (catches direct hits, Lily ricochets, and Divine Dragon reflects)
  useEffect(() => {
    if (victoryTriggeredRef.current) return;
    if (!areWaveEnemiesDefeated(wave, enemyStates)) return;

    victoryTriggeredRef.current = true;
    soundManager.playVictory();
    const spd = speedRef.current;
    victoryTimerRef.current = window.setTimeout(() => {
      victoryTimerRef.current = null;
      onVictoryRef.current();
    }, Math.max(120, Math.round(360 / spd)));
  }, [enemyStates, wave]);

  useEffect(() => {
    setHeroStates((prev) =>
      heroes.map((h) => {
        const existing = prev.find((p) => p.id === h.id);
        const effMax = getEffMaxHp(h);
        return existing ? { ...h, hp: Math.min(effMax, existing.hp), energy: existing.energy } : { ...h, hp: effMax };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [squadKey, eqBonus.hp, petBonus.hpPct]);

  const addFloat = (text: string, x: number, y: number, color: string, isCrit = false) => {
    const id = `${Date.now()}_${Math.random()}`;
    const spd = speedRef.current;
    setFloatingTexts((prev) => [...prev.slice(-14), { id, text, x, y, color, isCrit }]);
    schedule(() => setFloatingTexts((prev) => prev.filter((t) => t.id !== id)), Math.max(280, Math.round(840 / spd)));
  };

  const addProjectile = (p: Omit<Projectile, 'id'>) => {
    const id = `${Date.now()}_${Math.random()}`;
    const spd = speedRef.current;
    setProjectiles((prev) => [...prev.slice(-14), { ...p, id }]);
    schedule(() => setProjectiles((prev) => prev.filter((x) => x.id !== id)), Math.max(150, Math.round(460 / spd)));
  };

  const addSparks = (x: number, y: number, color: string) => {
    const id = `${Date.now()}_${Math.random()}`;
    const spd = speedRef.current;
    setSparks((prev) => [...prev.slice(-14), { id, x, y, color }]);
    schedule(() => setSparks((prev) => prev.filter((s) => s.id !== id)), Math.max(120, Math.round(380 / spd)));
  };

  const addTapRipple = (x: number, y: number, color: string) => {
    const id = `${Date.now()}_${Math.random()}`;
    const rot = -38 + Math.round(Math.random() * 26);
    setTapRipples((prev) => [...prev.slice(-10), { id, x, y, color, rot }]);
    schedule(() => setTapRipples((prev) => prev.filter((r) => r.id !== id)), 440);
  };

  const triggerShake = () => {
    if (!screenShake) return;
    const token = ++shakeTokenRef.current;
    setShaking(true);
    schedule(() => {
      if (shakeTokenRef.current === token) setShaking(false);
    }, 260);
  };

  const triggerZoomPunch = () => {
    if (!screenShake) return;
    const token = ++zoomTokenRef.current;
    setZoomPunch(true);
    schedule(() => {
      if (zoomTokenRef.current === token) setZoomPunch(false);
    }, 300);
  };

  const triggerUltBanner = (heroName: string, skillName: string, color: string) => {
    const id = `${Date.now()}_${Math.random()}`;
    setUltBanner({ id, heroName, skillName, color });
    schedule(() => {
      setUltBanner((cur) => (cur && cur.id === id ? null : cur));
    }, 860);
  };

  const performHeroAttack = (heroIndex: number, isUlt = false) => {
    if (victoryTriggeredRef.current || bossIntroBlockingRef.current) return;
    const curHeroes = heroesRef.current;
    const curEnemies = enemiesRef.current;
    const spd = speedRef.current;
    const mob = mobileRef.current;
    const eq = eqRef.current;
    const pet = petRef.current;

    const hero = curHeroes[heroIndex];
    if (!hero || hero.hp <= 0) return;

    const livingEnemies = curEnemies.filter((e) => e.hp > 0);
    if (livingEnemies.length === 0) return;

    const target = livingEnemies[Math.floor(Math.random() * livingEnemies.length)];
    const targetPosIdx = Math.max(0, curEnemies.findIndex((e) => e.id === target.id));
    const hList = mob ? HERO_POSITIONS_MOBILE : HERO_POSITIONS;
    const hPos = hList[heroIndex] || hList[0];
    const hasBoss = curEnemies.some((e) => e.isBoss);
    const posList = hasBoss
      ? mob
        ? BOSS_POSITIONS_MOBILE
        : BOSS_POSITIONS
      : mob
      ? ENEMY_POSITIONS_MOBILE
      : ENEMY_POSITIONS;
    const ePos = posList[targetPosIdx] || posList[0];

    const skillCfg = getHeroSkillConfig(hero.spriteKey);
    const attackToken = ++attackTokenRef.current;
    setActiveAttackHero(hero.id);
    setActiveAttackStyle(hero.attackStyle);
    setActiveAttackAnimClass(skillCfg.heroAnimClass);
    schedule(() => {
      if (attackTokenRef.current === attackToken) setActiveAttackHero(null);
    }, Math.max(115, Math.round(440 / spd)));

    const fromX = hPos.left + 7;
    const fromY = 100 - hPos.bottom - 14;
    const toX = 100 - ePos.right - 5;
    const toY = 100 - ePos.bottom - 14;

    let sparkColor = skillCfg.primaryColor;

    // Play each hero's unique sound cue
    if (isUlt) {
      soundManager.playSummon();
      triggerShake();
      triggerZoomPunch();
      sparkColor = RARITY_META[hero.rarity].color;
      triggerUltBanner(hero.name, hero.skillName, sparkColor);
      addProjectile({
        fromX,
        fromY,
        toX,
        toY,
        kind: 'ult',
        heroSpriteKey: hero.spriteKey,
        style: hero.attackStyle,
        color: skillCfg.primaryColor,
        vfxSprite: skillCfg.vfxSprite,
        vfxAnimClass: skillCfg.vfxAnimClass,
        vfxFilter: skillCfg.spriteFilter,
        glowFilter: skillCfg.glowFilter,
        vfxScale: skillCfg.scale * 1.35,
      });
      addSparks(toX + 2, toY + 2, skillCfg.secondaryColor);
    } else {
      if (skillCfg.sound === 'frost') soundManager.playFrost();
      else if (skillCfg.sound === 'punch') soundManager.playPunch();
      else if (skillCfg.sound === 'bell') soundManager.playBell();
      else if (skillCfg.sound === 'summon') soundManager.playSummon();
      else soundManager.playSlash();

      if (skillCfg.shake) triggerShake();

      const strikes = skillCfg.strikeCount;
      for (let sIdx = 0; sIdx < strikes; sIdx += 1) {
        const offsetPct = (sIdx - (strikes - 1) / 2) * 3.2;
        const rotDeg = (sIdx - (strikes - 1) / 2) * skillCfg.spreadDeg;
        const delayMs = sIdx * Math.max(35, Math.round(70 / spd));
        const fire = () => {
          addProjectile({
            fromX,
            fromY: fromY + offsetPct * 0.6,
            toX: toX + offsetPct * 0.4,
            toY: toY + offsetPct,
            kind: hero.attackStyle === 'frost_beam' || hero.attackStyle === 'bullet_volley' ? 'beam' : hero.attackStyle,
            heroSpriteKey: hero.spriteKey,
            style: hero.attackStyle,
            color: sIdx % 2 === 0 ? skillCfg.primaryColor : skillCfg.secondaryColor,
            vfxSprite: skillCfg.vfxSprite,
            vfxAnimClass: skillCfg.vfxAnimClass,
            vfxFilter: skillCfg.spriteFilter,
            glowFilter: skillCfg.glowFilter,
            vfxScale: skillCfg.scale,
            angleOffsetDeg: rotDeg,
            isBeamStyle:
              skillCfg.id === 'twin_tracer' ||
              skillCfg.id === 'blizzard_beam' ||
              skillCfg.id === 'seraph_grace' ||
              skillCfg.id === 'diamond_spire',
          });
        };
        if (delayMs === 0) fire();
        else schedule(fire, delayMs);
      }

      if (skillCfg.healsAllies) {
        const healAmt = Math.round(getEffMaxHp(hero) * 0.08);
        setHeroStates((prev) =>
          prev.map((h) =>
            h.hp > 0 && !shouldLilySkipHealing(h.spriteKey)
              ? { ...h, hp: Math.min(getEffMaxHp(h), h.hp + healAmt) }
              : h
          )
        );
        addFloat(`+${healAmt}`, fromX, fromY - 6, skillCfg.primaryColor, false);
        addProjectile({
          fromX: fromX - 2,
          fromY,
          toX: fromX + 2,
          toY: fromY,
          kind: 'heal',
          heroSpriteKey: hero.spriteKey,
          style: hero.attackStyle,
          color: skillCfg.primaryColor,
          vfxSprite: skillCfg.vfxSprite,
          vfxAnimClass: 'animate-skill-petal-spiral',
          vfxFilter: skillCfg.spriteFilter,
          glowFilter: skillCfg.glowFilter,
          vfxScale: 0.9,
        });
      }
    }

    // Crisp elemental impact sparks matching each hero's unique color palette
    addSparks(toX + 2, toY + 2, sparkColor);

    const lowestHpRatio = curHeroes.reduce((minRatio, h) => {
      if (h.hp <= 0) return minRatio;
      const effMax = getEffMaxHp(h);
      return Math.min(minRatio, effMax > 0 ? h.hp / effMax : 1);
    }, 1);

    heroHitCountRef.current += 1;
    const dragonProc = evaluateDivineDragonStrike({
      hasDragon: pet.hasDivineDragon,
      hitNumber: heroHitCountRef.current,
      lowestHeroHpRatio: lowestHpRatio,
      targetMaxHp: target.maxHp,
      stunRoll: Math.random(),
    });

    const totalAtkPct = eq.atkPct + pet.atkPct + guildAtkRef.current;
    const boostedAtk = (hero.atk + eq.atk) * (1 + totalAtkPct / 100) * (dragonProc.isEnraged ? 2 : 1);
    let baseAtk = isUlt ? boostedAtk * 2.5 : boostedAtk * 1.12;

    const isLily = hero.spriteKey === 'xmas_crimson_valkyrie';
    let armorIgnore = dragonProc.armorIgnorePct;
    let critChance = Math.min(0.95, (isUlt ? 0.55 : 0.22) + (eq.critPct + pet.critPct + guildCritRef.current) / 100);
    const targetIsFragile = Boolean(fragileEnemiesRef.current[target.id]);

    if (targetIsFragile && !isLily) {
      critChance = 1.0;
    }

    let lilyTriggeredShatter = false;
    if (isLily) {
      frostRiftUntilRef.current = Date.now() + 8000;
      frostRiftActiveRef.current = true;
      setIsFrostRiftActive(true);
      // Lily's scythe ignores 100% defense & shields (Тишина Мороза)
      armorIgnore = 1.0;

      const shatter = shatterLilyCrystals(lilyCrystalsRef.current);
      if (shatter.shatteredCount > 0 || isUlt) {
        lilyTriggeredShatter = true;
        critChance = 1.0;
        baseAtk *= Math.max(1.25, shatter.damageMultiplier);
        setLilyShatterWaveKey(Date.now());
        const kbToken = ++knockbackTokenRef.current;
        setKnockbackIds(livingEnemies.map((e) => e.id));
        schedule(() => {
          if (knockbackTokenRef.current === kbToken) setKnockbackIds([]);
        }, Math.max(180, Math.round(380 / spd)));

        const nextFragile = { ...fragileEnemiesRef.current };
        livingEnemies.forEach((e) => {
          nextFragile[e.id] = true;
        });
        fragileEnemiesRef.current = nextFragile;
        setFragileEnemies(nextFragile);

        if (shatter.didFreezeTime) {
          const freezeMs = Math.max(1300, Math.round(2500 / spd));
          const freezeToken = ++timeFreezeTokenRef.current;
          enemyStunnedUntilRef.current = Date.now() + freezeMs;
          setIsTimeFrozen(true);
          schedule(() => {
            if (timeFreezeTokenRef.current === freezeToken) setIsTimeFrozen(false);
          }, freezeMs);
          addFloat('ВРЕМЯ ЗАМОРОЖЕНО! (10 ЛЬДИНОК)', 50, 18, '#38bdf8', true);
          triggerShake();
        }
        lilyCrystalsRef.current = 0;
        setLilyCrystals(0);
        addFloat(
          `РАСКОЛ ${shatter.shatteredCount > 0 ? shatter.shatteredCount : 1} ЛЬДИНОК · ХРУПКОСТЬ!`,
          toX,
          toY - 14,
          '#f43f5e',
          true
        );
      }
    }

    const critMultiplier = 1.65 + pet.critDmgPct / 100;
    const { damage, isCrit } = calculateAttackDamage(
      baseAtk,
      18,
      critChance,
      Math.random(),
      Math.random(),
      critMultiplier,
      armorIgnore
    );
    const totalDamage = damage + dragonProc.lightningBonus;

    if (dragonProc.isThirdStrike) {
      addProjectile({ fromX, fromY, toX, toY, kind: 'lightning' });
      addSparks(toX + 2, toY + 2, '#38bdf8');
    }
    if (dragonProc.didStun) {
      enemyStunnedUntilRef.current = Date.now() + Math.max(450, Math.round(1400 / spd));
      addFloat('ОГЛУШЕНИЕ!', toX, toY - 14, '#38bdf8', true);
    }

    if (isCrit && !isUlt) {
      triggerShake();
      triggerZoomPunch();
      addSparks(toX + 5, toY - 1, '#fef08a');
    }

    const isAoeHit = isUlt || dragonProc.isAoe || lilyTriggeredShatter;
    const affectedIds = isAoeHit ? livingEnemies.map((e) => e.id) : [target.id];
    if ((isUlt || lilyTriggeredShatter) && livingEnemies.length > 1) {
      livingEnemies.forEach((le, leIdx) => {
        const lePosIdx = Math.max(0, curEnemies.findIndex((e) => e.id === le.id));
        const lePos = posList[lePosIdx] || posList[0];
        const lx = 100 - lePos.right - 5;
        const ly = 100 - lePos.bottom - 14;
        schedule(() => addSparks(lx + 2, ly + 2, lilyTriggeredShatter ? '#f43f5e' : sparkColor), leIdx * 55);
      });
    }

    const hitEnemyToken = ++hitEnemyTokenRef.current;
    setHitEnemyId(target.id);
    schedule(() => {
      if (hitEnemyTokenRef.current === hitEnemyToken) setHitEnemyId(null);
    }, Math.max(90, Math.round(280 / spd)));

    setEnemyStates((prev) =>
      prev.map((e) =>
        affectedIds.includes(e.id) ? { ...e, hp: Math.max(0, e.hp - totalDamage) } : e
      )
    );

    // Lily's Frost Rift chain ricochet across surviving enemies
    if (isLily && livingEnemies.length > 1) {
      const otherEnemies = livingEnemies.filter((e) => e.id !== target.id);
      otherEnemies.forEach((otherE, oIdx) => {
        const oPosIdx = Math.max(0, curEnemies.findIndex((e) => e.id === otherE.id));
        const oPos = posList[oPosIdx] || posList[0];
        const oX = 100 - oPos.right - 5;
        const oY = 100 - oPos.bottom - 14;
        const ricochetDmg = Math.max(1, Math.round(totalDamage * 0.58));
        schedule(() => {
          if (victoryTriggeredRef.current) return;
          addProjectile({ fromX: toX, fromY: toY, toX: oX, toY: oY, kind: 'ricochet_arc', color: '#f43f5e' });
          addProjectile({ fromX: toX, fromY: toY, toX: oX, toY: oY, kind: 'frost_slash' });
          addSparks(oX + 2, oY + 2, '#f43f5e');
          addFloat(`РИКОШЕТ ${formatCompactNumber(ricochetDmg)}`, oX, oY - 8, '#7dd3fc', true);
          setEnemyStates((prev) =>
            prev.map((e) => (e.id === otherE.id ? { ...e, hp: Math.max(0, e.hp - ricochetDmg) } : e))
          );
        }, Math.max(55, Math.round(130 / spd) * (oIdx + 1)));
      });
    }

    if (isUlt) {
      addFloat(`${hero.skillName}!`, 50, 22, RARITY_META[hero.rarity].color, true);
      livingEnemies.forEach((e, idx) => {
        const p = posList[idx] || posList[0];
        addFloat(`${formatCompactNumber(totalDamage)}!`, 100 - p.right - 4, 100 - p.bottom - 22, '#fef08a', true);
      });
    } else if (dragonProc.isThirdStrike) {
      addFloat(`НЕБЕСНАЯ КАРА! ${formatCompactNumber(totalDamage)}`, toX, toY - 8, '#7dd3fc', true);
    } else if (targetIsFragile && !isLily) {
      addFloat(`ХРУПКОСТЬ! ${formatCompactNumber(totalDamage)}!`, toX, toY - 8, '#f43f5e', true);
    } else {
      addFloat(
        isCrit ? `${formatCompactNumber(totalDamage)}!` : `${formatCompactNumber(totalDamage)}`,
        toX,
        toY - 6,
        isCrit ? '#fde047' : sparkColor,
        isCrit
      );
    }

    setHeroStates((prev) =>
      prev.map((h) =>
        h.id === hero.id
          ? { ...h, energy: isUlt ? 0 : Math.min(h.maxEnergy, h.energy + 25) }
          : h
      )
    );
  };

  // True speed-scaled battle loop via self-scheduling setTimeout (never resets on hit!)
  useEffect(() => {
    let active = true;
    let timerId = 0;

    const tick = () => {
      if (!active) return;
      const spd = speedRef.current;
      const curHeroes = heroesRef.current;
      const curEnemies = enemiesRef.current;

      if (frostRiftActiveRef.current && Date.now() >= frostRiftUntilRef.current) {
        frostRiftActiveRef.current = false;
        setIsFrostRiftActive(false);
      }

      const lowestHpRatio = curHeroes.reduce((minRatio, h) => {
        if (h.hp <= 0) return minRatio;
        const effMax = getEffMaxHp(h);
        return Math.min(minRatio, effMax > 0 ? h.hp / effMax : 1);
      }, 1);
      const dragonFury = petRef.current.hasDivineDragon && lowestHpRatio < 0.3 ? 1.8 : 1;
      const baseMs = spd === 4 ? 175 : spd === 2 ? 410 : 900;
      const nextDelay = Math.max(95, Math.round(baseMs / dragonFury));

      if (!pausedRef.current && !bossIntroBlockingRef.current && !victoryTriggeredRef.current) {
        const aliveHeroes = curHeroes.filter((h) => h.hp > 0);
        const aliveEnemies = curEnemies.filter((e) => e.hp > 0);

        if (aliveHeroes.length > 0 && aliveEnemies.length > 0) {
          const idx = turnRef.current % curHeroes.length;
          turnRef.current += 1;

          // Heroes auto-strike only when Auto mode is active; enemies still fight in Manual mode!
          if (autoRef.current) {
            const actor = curHeroes[idx];
            if (actor && actor.hp > 0) {
              performHeroAttack(idx, actor.energy >= actor.maxEnergy);
              // Frost Rift Water double strike
              if (actor.element === 'water' && Date.now() < frostRiftUntilRef.current) {
                schedule(() => {
                  const refreshedHeroes = heroesRef.current;
                  const refreshedActor = refreshedHeroes[idx];
                  if (refreshedActor && refreshedActor.hp > 0) {
                    performHeroAttack(idx, false);
                    addFloat('ВОДНЫЙ ДУБЛЬ-УДАР!', 28, 42, '#38bdf8', true);
                  }
                }, Math.max(85, Math.round(200 / spd)));
              }
            }
          }

          if (turnRef.current % 3 === 0 && Date.now() >= enemyStunnedUntilRef.current) {
            const attacker = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
            const victimIdx = Math.floor(Math.random() * curHeroes.length);
            const victim = curHeroes[victimIdx];
            if (attacker && victim) {
              const enemyAttackToken = ++enemyAttackTokenRef.current;
              const hitHeroToken = ++hitHeroTokenRef.current;
              setActiveEnemyAttackerId(attacker.id);
              schedule(() => {
                if (enemyAttackTokenRef.current === enemyAttackToken) setActiveEnemyAttackerId(null);
              }, Math.max(100, Math.round(360 / spd)));
              setHitHeroId(victim.id);
              schedule(() => {
                if (hitHeroTokenRef.current === hitHeroToken) setHitHeroId(null);
              }, Math.max(90, Math.round(260 / spd)));

              const strippedTurns = strippedEnemiesRef.current[attacker.id] ?? 0;
              const stripOutcome = consumeStrippedElementTurn(strippedTurns);
              if (strippedTurns > 0) {
                const nextStripped = { ...strippedEnemiesRef.current, [attacker.id]: stripOutcome.remainingTurns };
                if (stripOutcome.remainingTurns <= 0) delete nextStripped[attacker.id];
                strippedEnemiesRef.current = nextStripped;
                setStrippedEnemies(nextStripped);
              }

              const { damage } = calculateAttackDamage(
                attacker.atk * 0.55 * stripOutcome.atkMultiplier,
                victim.def + eqRef.current.def,
                0.08,
                Math.random(),
                Math.random()
              );
              const mob = mobileRef.current;
              const hListDmg = mob ? HERO_POSITIONS_MOBILE : HERO_POSITIONS;
              const pos = hListDmg[victimIdx] || hListDmg[0];
              const hasBossInWave = curEnemies.some((e) => e.isBoss);
              const ePosListDmg = hasBossInWave
                ? mob
                  ? BOSS_POSITIONS_MOBILE
                  : BOSS_POSITIONS
                : mob
                ? ENEMY_POSITIONS_MOBILE
                : ENEMY_POSITIONS;
              const attackerPosIdx = Math.max(0, curEnemies.findIndex((e) => e.id === attacker.id));
              const ePos = ePosListDmg[attackerPosIdx] || ePosListDmg[0];
              const minHp = Math.round(getEffMaxHp(victim) * 0.14);
              setHeroStates((prev) =>
                prev.map((h) => (h.id === victim.id ? { ...h, hp: Math.max(minHp, h.hp - damage) } : h))
              );
              addProjectile({
                fromX: ePos ? 100 - ePos.right - 5 : 62,
                fromY: ePos ? 100 - ePos.bottom - 14 : 64,
                toX: pos.left + 4,
                toY: 100 - pos.bottom - 16,
                kind: 'slash',
              });
              addFloat(`-${formatCompactNumber(damage)}`, pos.left + 6, 100 - pos.bottom - 20, '#fda4af', false);

              // Lily absorbs incoming damage into Crimson Ice Crystals (up to 10) + strips attacker element for 2 turns
              if (victim.spriteKey === 'xmas_crimson_valkyrie') {
                const crystalOutcome = crystallizeLilyDamage(lilyCrystalsRef.current, 2);
                lilyCrystalsRef.current = crystalOutcome.nextCrystals;
                setLilyCrystals(crystalOutcome.nextCrystals);
                const nextStripped = {
                  ...strippedEnemiesRef.current,
                  [attacker.id]: stripEnemyElementOnHit(2),
                };
                strippedEnemiesRef.current = nextStripped;
                setStrippedEnemies(nextStripped);
                addFloat(
                  crystalOutcome.triggeredTimeFreeze
                    ? '10/10 ЛЬДИНОК · СТОП ВРЕМЕНИ ГОТОВ!'
                    : `+2 Льдинки (${crystalOutcome.nextCrystals}/10)`,
                  pos.left + 6,
                  100 - pos.bottom - 22,
                  '#f43f5e',
                  true
                );
                addFloat('Снята стихия (2х)!', pos.left + 6, 100 - pos.bottom - 28, '#a5f3fc', false);
              }

              if (petRef.current.hasDivineDragon) {
                const reflected = Math.max(1, Math.round(damage * 0.2));
                setEnemyStates((prev) =>
                  prev.map((e) =>
                    e.id === attacker.id ? { ...e, hp: Math.max(0, e.hp - reflected) } : e
                  )
                );
                addFloat(`ОТРАЖЕНИЕ ${formatCompactNumber(reflected)}`, 68, 42, '#c4b5fd', false);
              }
            }
          }
        }
      }

      timerId = window.setTimeout(tick, nextDelay);
    };

    timerId = window.setTimeout(tick, 180);
    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTreeClick = () => {
    soundManager.playBell();
    const token = ++treeBounceTokenRef.current;
    setTreeBounce(true);
    schedule(() => {
      if (treeBounceTokenRef.current === token) setTreeBounce(false);
    }, 320);
    onTreeClick();
    addFloat('+15 / +1', 6, 56, '#7dd3fc', true);
  };

  // Tap anywhere on the battle stage to trigger one living hero to strike (one at a time, cycling)
  const handleStageTap = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pausedRef.current || bossIntroBlockingRef.current || victoryTriggeredRef.current) return;
    if ((e.target as HTMLElement).closest('button, [data-no-tap]')) return;
    const curHeroes = heroesRef.current;
    if (curHeroes.length === 0) return;

    let chosenIdx = -1;
    for (let i = 0; i < curHeroes.length; i++) {
      const candidateIdx = (tapHeroCursorRef.current + i) % curHeroes.length;
      if (curHeroes[candidateIdx] && curHeroes[candidateIdx].hp > 0) {
        chosenIdx = candidateIdx;
        break;
      }
    }
    if (chosenIdx === -1) return;
    tapHeroCursorRef.current = (chosenIdx + 1) % curHeroes.length;

    const chosenHero = curHeroes[chosenIdx];
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(4, Math.min(96, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100));
    const yPct = Math.max(6, Math.min(94, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100));
    const tapColor = RARITY_META[chosenHero.rarity].color;

    addTapRipple(xPct, yPct, tapColor);
    performHeroAttack(chosenIdx, chosenHero.energy >= chosenHero.maxEnergy);
  };

  const isBossWave = enemies.some((e) => e.isBoss);
  const bossEntity = enemyStates.find((e) => e.isBoss) ?? enemies.find((e) => e.isBoss) ?? null;
  const liveBossHpPct = bossEntity
    ? Math.max(0, Math.min(100, (bossEntity.hp / Math.max(1, bossEntity.maxHp)) * 100))
    : 100;

  useEffect(() => {
    if (!isBossWave || !bossEntity) {
      setBossTrailPct(100);
      return;
    }
    if (liveBossHpPct >= bossTrailPct) {
      setBossTrailPct(liveBossHpPct);
      return;
    }
    const id = window.setTimeout(() => {
      setBossTrailPct(liveBossHpPct);
    }, 260);
    return () => window.clearTimeout(id);
  }, [isBossWave, bossEntity?.id, liveBossHpPct, bossTrailPct]);

  const bgSrc = isBossWave
    ? BG_BOSS_CRIMSON_RIFT
    : arenaTheme === 'winter'
    ? BG_WINTER_FESTIVAL
    : BATTLE_BG_SHRINE;
  const heroPosList = isMobile ? HERO_POSITIONS_MOBILE : HERO_POSITIONS;
  const posList = isBossWave
    ? isMobile
      ? BOSS_POSITIONS_MOBILE
      : BOSS_POSITIONS
    : isMobile
    ? ENEMY_POSITIONS_MOBILE
    : ENEMY_POSITIONS;

  return (
    <div
      className={`flex-1 flex flex-col relative overflow-hidden isolate bg-[#0d0f15] min-h-0 ${
        shaking ? 'animate-screen-shake' : ''
      } ${zoomPunch ? 'animate-battle-zoom' : ''}`}
    >
      {/* Full-width 128px ERROR -> БОСС Boss Intro Cinematic (only while Battle tab is open) */}
      {bossIntro && isBattleVisible && (
        <BossIntroOverlay
          wave={bossIntro.wave}
          bossName={bossIntro.bossName}
          triggerKey={bossIntro.key}
          onComplete={() => setBossIntro(null)}
        />
      )}

      {/* Battle Stage (Tap anywhere to strike with one hero at a time!) */}
      <div
        onPointerDown={handleStageTap}
        className="relative flex-1 overflow-hidden min-h-0 cursor-crosshair select-none touch-manipulation"
      >
        <img
          src={bgSrc}
          alt={
            isBossWave
              ? 'Разлом Кровавого Затмения'
              : arenaTheme === 'winter'
              ? 'Площадь зимнего фестиваля'
              : 'Ночной храм'
          }
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center lg:scale-[1.14] lg:origin-[50%_72%] pixelated select-none pointer-events-none transition-opacity duration-500"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isBossWave
              ? 'radial-gradient(ellipse at center, rgba(15,4,6,0.12) 0%, rgba(45,6,10,0.42) 68%, rgba(12,2,4,0.78) 100%)'
              : arenaTheme === 'winter'
              ? 'linear-gradient(180deg, rgba(12,13,18,0.28) 0%, rgba(12,13,18,0.03) 45%, rgba(10,11,16,0.42) 100%)'
              : 'linear-gradient(180deg, rgba(18,9,18,0.34) 0%, rgba(18,9,18,0.06) 50%, rgba(12,6,14,0.5) 100%)',
          }}
        />

        {/* Boss crimson edge vignette & rising embers */}
        {isBossWave && (
          <>
            <div
              className="absolute inset-0 pointer-events-none z-10 animate-boss-crimson-pulse"
              style={{
                boxShadow: 'inset 0 0 85px rgba(220,38,38,0.62), inset 0 0 24px rgba(127,29,29,0.85)',
              }}
            />
            <div className="absolute inset-0 pointer-events-none z-15 overflow-hidden" aria-hidden="true">
              {BOSS_ARENA_EMBERS.map((emb, i) => (
                <span
                  key={i}
                  className="absolute bottom-0 w-1.5 h-1.5 lg:w-2 lg:h-2 bg-rose-400 shadow-[0_0_8px_#ef4444] animate-boss-ember-rise"
                  style={{
                    left: emb.left,
                    animationDelay: emb.delay,
                    ['--boss-ex' as string]: emb.ex,
                  }}
                />
              ))}
            </div>
          </>
        )}

        <SnowOverlay density={isBossWave ? 'off' : snowDensity} />

        {/* Frost Rift: Reality Cleave Active Elemental Domain + 256x256 Pixel-Art Crystal Rift */}
        {isFrostRiftActive && (
          <>
            <div
              className="absolute inset-0 pointer-events-none z-15"
              style={{
                background: 'radial-gradient(ellipse at 50% 80%, rgba(14,165,233,0.16) 0%, rgba(244,63,94,0.08) 50%, transparent 80%)',
              }}
            />
            {/* Crisp 256x256 Pixel-Art Frost Rift Arena Emblem anchored behind combatants */}
            <div className="pointer-events-none absolute left-1/2 bottom-[2%] -translate-x-1/2 w-[320px] sm:w-[420px] lg:w-[500px] h-[150px] sm:h-[190px] z-15 flex items-end justify-center opacity-90">
              <img
                src={VFX_SPRITE_MAP.lily_frost_rift_256}
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="sync"
                className="lily-rift-breathe w-full h-full object-contain pixelated"
              />
            </div>
            {/* Crisp Pixel-Art Fissure Lines under Combatants */}
            <svg
              viewBox="0 0 800 220"
              preserveAspectRatio="none"
              className="animate-frost-rift-floor absolute inset-x-[6%] bottom-[1%] h-[38%] w-[88%] pointer-events-none z-15"
              aria-hidden="true"
            >
              <ellipse cx="400" cy="135" rx="350" ry="66" fill="none" stroke="rgba(125,211,252,0.72)" strokeWidth="2.5" strokeDasharray="18 10" />
              <path
                d="M110 142 L240 120 L315 152 L420 112 L525 148 L630 118 L705 140 M315 152 L290 188 M420 112 L455 76 M525 148 L562 184"
                fill="none"
                stroke="#67e8f9"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M240 120 L315 152 L420 112 L525 148"
                fill="none"
                stroke="#fb7185"
                strokeWidth="2"
                strokeDasharray="10 6"
              />
            </svg>
            <div className="absolute top-12 left-1/2 -translate-x-1/2 z-35 flex items-center gap-1.5 px-3 py-1 bg-[#061426]/95 border-2 border-cyan-400">
              <img
                src={VFX_SPRITE_MAP.lily_frost_rift_256}
                alt=""
                aria-hidden="true"
                className="w-4 h-4 object-contain pixelated shrink-0"
              />
              <span className="font-heading font-extrabold text-[9px] sm:text-xs text-cyan-200 tracking-wider uppercase pixel-text-shadow">
                Ледяной Разлом · Водная синхрония x2
              </span>
              {lilyCrystals > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-rose-600/95 text-[8px] sm:text-[9px] font-pixel text-white border border-rose-300">
                  {lilyCrystals}/10 Льдинок
                </span>
              )}
            </div>
          </>
        )}

        {/* Lily Crimson Shatter 256x256 Pixel-Art Crystal Burst across Enemy Ranks */}
        {lilyShatterWaveKey && (
          <div
            key={lilyShatterWaveKey}
            className="animate-lily-shatter-wave absolute right-[8%] bottom-[12%] w-[240px] h-[240px] sm:w-[320px] sm:h-[320px] pointer-events-none z-38 flex items-center justify-center"
            aria-hidden="true"
          >
            <img
              src={VFX_SPRITE_MAP.lily_crimson_shatter_256}
              alt=""
              loading="eager"
              decoding="sync"
              className="w-full h-full object-contain pixelated"
            />
          </div>
        )}

        {/* 10-Crystal Time Freeze Vignette */}
        {isTimeFrozen && (
          <div
            className="absolute inset-0 pointer-events-none z-36 animate-pulse"
            style={{
              boxShadow: 'inset 0 0 95px rgba(56,189,248,0.8), inset 0 0 36px rgba(255,255,255,0.45)',
              background: 'radial-gradient(circle at 72% 55%, rgba(125,211,252,0.22) 0%, transparent 65%)',
            }}
            aria-hidden="true"
          />
        )}

        {/* Battle Controls: neatly anchored below floating top-left avatar badge */}
        <div className="absolute top-[62px] left-1.5 sm:top-[64px] lg:top-[76px] lg:left-2.5 z-40">
          <div className="mobile-dock-zoom flex items-center gap-1 lg:gap-1.5">
            <button
              onClick={() => {
                soundManager.playClick();
                setIsPaused((p) => !p);
              }}
              aria-label={isPaused ? 'Продолжить бой' : 'Пауза'}
              className={`frost-btn h-[28px] lg:h-[36px] px-2 lg:px-3.5 flex items-center gap-1 lg:gap-1.5 font-heading font-bold text-[10px] lg:text-xs cursor-pointer ${
                isPaused ? 'bg-[#e5a93c] text-[#09111e]' : 'bg-[#171c29]/95 text-white'
              }`}
            >
              {isPaused ? <Play className="w-3 h-3 lg:w-3.5 lg:h-3.5" /> : <Pause className="w-3 h-3 lg:w-3.5 lg:h-3.5" />}
              <span className="hidden lg:inline">{isPaused ? t.battle_start : t.battle_pause}</span>
            </button>

            <button
              onClick={() => {
                soundManager.playClick();
                if (!speed2xUnlocked && !speed4xUnlocked) {
                  onOpenStore();
                  return;
                }
                setSpeed((s) => {
                  if (s === 1) return speed2xUnlocked ? 2 : speed4xUnlocked ? 4 : 1;
                  if (s === 2) return speed4xUnlocked ? 4 : 1;
                  return 1;
                });
              }}
              aria-label={`Скорость боя ${speed}x`}
              title={
                !speed2xUnlocked && !speed4xUnlocked
                  ? 'Откройте скорость x2 / x4 в Магазине'
                  : 'Переключить скорость боя'
              }
              className={`frost-btn h-[28px] lg:h-[36px] px-2 lg:px-3.5 flex items-center gap-1 lg:gap-1.5 font-heading font-bold text-[10px] lg:text-xs text-white cursor-pointer tabular-nums ${
                speed === 4
                  ? 'bg-gradient-to-r from-rose-600 to-amber-500 shadow-[0_0_14px_rgba(251,191,36,0.5)]'
                  : speed === 2
                  ? 'bg-sky-500'
                  : 'bg-[#0284c7]'
              }`}
            >
              {!speed2xUnlocked && !speed4xUnlocked ? (
                <Lock className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-amber-200" />
              ) : (
                <FastForward className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
              )}
              <span>{speed}x</span>
            </button>

            <button
              onClick={() => {
                soundManager.playClick();
                setAutoMode((a) => !a);
              }}
              aria-label={autoMode ? 'Автоматический бой' : 'Ручной бой'}
              className={`frost-btn h-[28px] lg:h-[36px] px-2 lg:px-3.5 flex items-center gap-1 lg:gap-1.5 font-heading font-bold text-[10px] lg:text-xs cursor-pointer ${
                autoMode ? 'bg-[#16a34a] text-white' : 'bg-[#253247] text-slate-200'
              }`}
            >
              <Sparkles className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
              <span>{autoMode ? t.battle_auto : locale === 'en' ? 'Man.' : 'Руч.'}</span>
            </button>
          </div>
        </div>

        {/* Clean Stylized Wave Crest (Zero Рекорд or БОСС countdown clutter) */}
        <div className="mobile-dock-zoom absolute top-1.5 left-1/2 -translate-x-1/2 lg:top-3 z-40 flex flex-col items-center gap-1 lg:gap-1.5 pointer-events-none max-w-[92vw]">
          <div
            data-testid="wave-crest"
            className={`relative flex items-center gap-2 lg:gap-3 px-4 lg:px-7 h-[28px] lg:h-[38px] border-2 tabular-nums whitespace-nowrap ${
              isBossWave
                ? 'bg-gradient-to-r from-[#2c0609]/95 via-[#680e17]/95 to-[#2c0609]/95 border-amber-300 shadow-[0_0_22px_rgba(239,68,68,0.7)]'
                : 'bg-gradient-to-r from-[#0c1326]/95 via-[#18264a]/95 to-[#0c1326]/95 border-amber-300/80 shadow-[0_4px_18px_rgba(14,165,233,0.32)]'
            }`}
          >
            <span className="w-1.5 h-1.5 rotate-45 bg-amber-300 shadow-[0_0_8px_#fbbf24] shrink-0" />
            <span className="flex items-center gap-1.5 font-pixel text-[10px] lg:text-xs text-white pixel-text-shadow">
              {isBossWave ? (
                <Skull className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              ) : (
                <PixelSnowflake size={isMobile ? 10 : 12} />
              )}
              <span className={isBossWave ? 'text-amber-200' : 'text-amber-300'}>
                {t.battle_wave} {wave}
              </span>
            </span>
            <span className="w-1.5 h-1.5 rotate-45 bg-amber-300 shadow-[0_0_8px_#fbbf24] shrink-0" />
          </div>

          {/* Dedicated Wide Segmented Elemental Boss HP Bar */}
          {isBossWave && bossEntity && (() => {
            const theme = BOSS_THEME[bossEntity.spriteKey] ?? BOSS_THEME.eclipse_overlord;
            const bossHpPct = Math.max(0, Math.min(100, (bossEntity.hp / Math.max(1, bossEntity.maxHp)) * 100));
            return (
              <div className={`w-[232px] sm:w-[360px] lg:w-[520px] bg-[#0b0710]/96 border-2 ${theme.border} p-1.5 lg:p-2 ${theme.glow}`}>
                <div className="flex items-center justify-between gap-2 mb-1 px-0.5 leading-none">
                  <span className={`flex items-center gap-1.5 font-heading font-extrabold text-[10px] sm:text-xs lg:text-sm ${theme.title} uppercase tracking-wider truncate pixel-text-shadow`}>
                    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[7px] lg:text-[9px] font-pixel ${theme.badge} shrink-0`}>
                      <Skull className="w-2.5 h-2.5 lg:w-3 lg:h-3 shrink-0" />
                      БОСС
                    </span>
                    <span className="truncate">{bossEntity.name}</span>
                    <span className="text-amber-300 font-pixel text-[7px] lg:text-[9px] shrink-0">
                      Ур.{bossEntity.level}
                    </span>
                  </span>
                  <span className="font-pixel text-[8px] sm:text-[9px] lg:text-[10px] text-white tabular-nums shrink-0">
                    {formatCompactNumber(Math.max(0, bossEntity.hp))} / {formatCompactNumber(bossEntity.maxHp)} ({Math.ceil(bossHpPct)}%)
                  </span>
                </div>
                <div className="relative w-full h-3.5 lg:h-4.5 bg-[#07030a] border border-white/25 overflow-hidden boss-hp-shimmer shadow-inner">
                  {/* Smooth lagging damage ghost bar */}
                  <div
                    className="absolute inset-y-0 left-0 bg-amber-100/80 transition-[width] duration-300 ease-out"
                    style={{ width: `${Math.max(bossHpPct, bossTrailPct)}%` }}
                  />
                  {/* Elemental live HP fill */}
                  <div
                    className={`relative h-full bg-gradient-to-r ${theme.bar} transition-[width] duration-100`}
                    style={{ width: `${bossHpPct}%` }}
                  />
                  {/* Crisp 25% HP notch ticks */}
                  <div className="pointer-events-none absolute inset-0 flex justify-evenly">
                    <span className="w-[2px] h-full bg-black/55" />
                    <span className="w-[2px] h-full bg-black/55" />
                    <span className="w-[2px] h-full bg-black/55" />
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Interactive New Year Decorations */}
        {arenaTheme === 'winter' && (
          <div className="absolute left-0.5 md:left-2 bottom-[1%] md:bottom-[2%] z-20 flex items-end gap-1 pointer-events-none">
            <button
              onClick={handleTreeClick}
              title="Нажми на ёлку за праздничным бонусом"
              aria-label="Новогодняя ёлка — бонус золота"
              className={`pointer-events-auto cursor-pointer transition-transform ${
                treeBounce ? 'scale-110 -translate-y-1' : 'hover:scale-105'
              }`}
            >
              <PixelChristmasTree size={isMobile ? 38 : 92} />
            </button>
            <div className="hidden md:block -ml-4 mb-1 animate-idle-bob">
              <PixelSnowman size={52} />
            </div>
          </div>
        )}

        {/* Right Festive Event + Compact Summon Button (clears floating top-right HUD pill) */}
        <div className="absolute top-[40px] right-1.5 sm:top-[42px] lg:top-auto lg:right-3 lg:bottom-4 z-40">
          <div className="mobile-dock-zoom flex flex-col items-end gap-2">
            <button
              onClick={() => {
                soundManager.playClick();
                onOpenShop();
              }}
              aria-label="Призыв героев"
              className="hidden lg:flex frost-panel-amber frost-btn px-3.5 py-2 items-center gap-2 cursor-pointer transition-transform hover:scale-105"
            >
              <PixelChest variant="hero" size={24} />
              <span className="font-heading font-extrabold text-xs text-amber-100 pixel-text-shadow leading-none">
                {t.battle_summon}
              </span>
            </button>

            <button
              onClick={() => {
                soundManager.playBell();
                onOpenEvent();
              }}
              aria-label={t.battle_new_year}
              className="frost-panel-amber bg-[#181922]/95 hover:bg-[#232635] px-2 py-1 lg:px-3 lg:py-2 flex flex-row lg:flex-col items-center gap-1.5 lg:gap-1 cursor-pointer transition-transform hover:scale-105"
            >
              <div className="hidden lg:flex items-center gap-1">
                <PixelOrnament color="red" size={14} />
                <span className="text-[10px] font-bold text-amber-300 whitespace-nowrap">{t.battle_new_year}</span>
                <PixelOrnament color="gold" size={14} />
              </div>
              <PixelGiftBox size={isMobile ? 20 : 38} />
              <div className="flex flex-col items-start lg:items-center leading-tight">
                <span className="font-heading font-bold text-[10px] lg:text-sm text-white leading-none">
                  {locale === 'en' ? 'Pixelmas' : 'Пикселмас'}
                </span>
                <span className="text-[7px] lg:text-[9px] font-pixel text-rose-300 mt-0.5">{t.battle_event}</span>
              </div>
            </button>
          </div>
        </div>

        {/* Compact Floating Summon Button on Mobile */}
        <button
          onClick={() => {
            soundManager.playClick();
            onOpenShop();
          }}
          aria-label={t.battle_summon}
          className="lg:hidden absolute bottom-2 right-2 z-40 frost-panel-amber frost-btn px-2.5 py-1.5 flex items-center gap-1.5 cursor-pointer"
        >
          <PixelChest variant="hero" size={18} />
          <span className="font-heading font-extrabold text-[10px] text-amber-100 pixel-text-shadow leading-none">
            {t.battle_summon}
          </span>
        </button>

        {/* Unlocked Companion Pets fighting live alongside the Squad */}
        {(() => {
          const unlockedPets = pets
            .filter((p) => p.unlocked)
            .sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity));
          if (unlockedPets.length === 0) return null;
          const divinePet = unlockedPets.find((p) => p.rarity === 'divine');
          const companions = unlockedPets.filter((p) => p.rarity !== 'divine').slice(0, 3);
          const petPosList = isMobile ? COMPANION_PET_POSITIONS_MOBILE : COMPANION_PET_POSITIONS;

          return (
            <>
              {divinePet && (
                <div
                  data-testid={`battle-pet-${divinePet.id}`}
                  title={`${divinePet.name} — ${t.battle_pet_active}`}
                  className="pointer-events-none absolute z-28 flex flex-col items-center select-none"
                  style={{
                    left: isMobile ? '16%' : '18%',
                    top: isMobile ? '19%' : '16%',
                  }}
                >
                  <div className="relative animate-dragon-soar drop-shadow-[0_6px_12px_rgba(0,0,0,0.8)]">
                    <PetSprite
                      spriteKey={divinePet.spriteKey}
                      name={divinePet.name}
                      size={isMobile ? 54 : 118}
                    />
                    {PET_ABILITY_ART_MAP[divinePet.id as keyof typeof PET_ABILITY_ART_MAP] && (
                      <img
                        src={PET_ABILITY_ART_MAP[divinePet.id as keyof typeof PET_ABILITY_ART_MAP]}
                        alt=""
                        aria-hidden="true"
                        loading="eager"
                        decoding="sync"
                        referrerPolicy="no-referrer"
                        className="absolute -bottom-1 -right-1 w-5 h-5 lg:w-8 lg:h-8 object-contain pixelated"
                      />
                    )}
                  </div>
                  <span className="hidden lg:inline-block -mt-1 px-1.5 py-0.5 bg-[#120b24]/90 border border-violet-300/75 font-pixel text-[7.5px] text-amber-200 whitespace-nowrap">
                    {divinePet.name}
                  </span>
                </div>
              )}

              {companions.map((pet, pIdx) => {
                const pos = petPosList[pIdx] || petPosList[0];
                const rm = RARITY_META[pet.rarity];
                const abArt = PET_ABILITY_ART_MAP[pet.id as keyof typeof PET_ABILITY_ART_MAP];
                return (
                  <div
                    key={pet.id}
                    data-testid={`battle-pet-${pet.id}`}
                    title={`${pet.name} — ${t.battle_pet_active}`}
                    style={{
                      left: `${pos.left}%`,
                      bottom: `${pos.bottom}%`,
                      zIndex: 18 + pIdx,
                    }}
                    className="pointer-events-none absolute flex flex-col items-center select-none"
                  >
                    <div
                      className="relative animate-idle-hover drop-shadow-[0_4px_8px_rgba(0,0,0,0.75)]"
                      style={{ animationDelay: `${pIdx * 320}ms` }}
                    >
                      <PetSprite
                        spriteKey={pet.spriteKey}
                        name={pet.name}
                        size={isMobile ? 34 : 74}
                      />
                      {abArt && (
                        <img
                          src={abArt}
                          alt=""
                          aria-hidden="true"
                          loading="eager"
                          decoding="sync"
                          referrerPolicy="no-referrer"
                          className="absolute -bottom-0.5 -right-1 w-4 h-4 lg:w-6 lg:h-6 object-contain pixelated"
                        />
                      )}
                    </div>
                    <div
                      className="w-7 lg:w-14 h-1.5 lg:h-2 -mt-1 rounded-full bg-[#040a14]/65"
                      style={{ borderBottom: `1px solid ${rm.color}` }}
                    />
                  </div>
                );
              })}
            </>
          );
        })()}

        {/* Heroes Formation (Zoomed-in crisp PC framing + grounded upright animations) */}
        {heroStates.map((hero, idx) => {
          const pos = heroPosList[idx] || heroPosList[0];
          const isAttacking = activeAttackHero === hero.id;
          const isHeroHit = hitHeroId === hero.id;
          const effMax = getEffMaxHp(hero);
          const hpPct = Math.max(0, Math.min(100, (hero.hp / effMax) * 100));
          const idleClass = getIdleClass(hero.attackStyle);
          const attackClass = activeAttackAnimClass || getAttackAnimClass(activeAttackStyle);
          const animClass = isAttacking ? attackClass : isHeroHit ? 'animate-hero-hit' : idleClass;
          const rm = RARITY_META[hero.rarity];
          const showAura =
            hero.rarity === 'legendary' ||
            hero.rarity === 'mythic' ||
            hero.rarity === 'divine' ||
            isAttacking;

          return (
            <div
              key={hero.id}
              data-no-tap
              onPointerDown={(e) => {
                e.stopPropagation();
                if (!autoMode || hero.energy >= hero.maxEnergy) {
                  performHeroAttack(idx, hero.energy >= hero.maxEnergy);
                }
              }}
              style={{
                left: `${pos.left}%`,
                bottom: `${pos.bottom}%`,
                zIndex: isAttacking ? 36 : 30 - Math.min(20, Math.round(pos.bottom * 0.5)),
              }}
              className="absolute flex flex-col items-center cursor-pointer select-none"
            >
              {/* HP Bar */}
              <div className="mb-0.5 lg:mb-1 flex items-center gap-0.5 lg:gap-1">
                <PixelElementIcon element={hero.element} size={isMobile ? 10 : 15} />
                <div className={`w-10 lg:w-20 h-2 lg:h-3 bg-[#07101d] border ${rm.borderClass} p-[1px]`}>
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-lime-300 transition-all duration-150"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
              </div>
              <span className="text-[7px] lg:text-[10px] font-pixel text-white pixel-text-shadow tabular-nums mb-0.5 leading-none">
                {formatCompactNumber(hero.hp)}
              </span>
              {hero.spriteKey === 'xmas_crimson_valkyrie' && lilyCrystals > 0 && (
                <div className="mb-0.5 flex flex-col items-center gap-0.5">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: Math.min(10, lilyCrystals) }).map((_, cIdx) => (
                      <span
                        key={cIdx}
                        className="animate-lily-crystal-float w-1.5 h-1.5 lg:w-2 lg:h-2 bg-gradient-to-br from-rose-300 via-rose-500 to-cyan-300 shadow-[0_0_6px_#f43f5e]"
                        style={{ animationDelay: `${cIdx * 110}ms` }}
                      />
                    ))}
                  </div>
                  <span className="px-1 py-0.2 bg-rose-950/95 border border-rose-400 text-[6px] lg:text-[8px] font-pixel text-rose-200">
                    {lilyCrystals}/10 Льдинок
                  </span>
                </div>
              )}

              {isFrostRiftActive && hero.element === 'water' && (
                <span className="mb-0.5 px-1 py-0.2 bg-cyan-950/90 border border-cyan-300 text-[6px] lg:text-[8px] font-pixel text-cyan-200 shadow-[0_0_8px_#38bdf8]">
                  ВОДНАЯ СИНХР. x2
                </span>
              )}

              {/* Grounded kinetic sprite (no left-right tilt!) */}
              <div
                className={animClass}
                style={{
                  animationDelay: isAttacking || isHeroHit ? '0ms' : `${idx * 240}ms`,
                  animationDuration: isAttacking
                    ? `${Math.max(0.14, 0.42 / speed)}s`
                    : isHeroHit
                    ? `${Math.max(0.12, 0.28 / speed)}s`
                    : undefined,
                }}
              >
                <HeroSprite spriteKey={hero.spriteKey} name={hero.name} size={isMobile ? 46 : 206} />
              </div>

              {/* Ground contact shadow + rarity / Water Sync aura ring */}
              {(showAura || (isFrostRiftActive && hero.element === 'water')) && (
                <div
                  className="w-12 lg:w-28 h-3 lg:h-6 -mt-2 lg:-mt-5 rounded-full pointer-events-none animate-pulse-aura"
                  style={{
                    border: `2px solid ${isFrostRiftActive && hero.element === 'water' ? '#38bdf8' : rm.color}`,
                    boxShadow: `0 0 18px ${isFrostRiftActive && hero.element === 'water' ? '#38bdf8' : rm.color}`,
                  }}
                />
              )}
              <div className="w-10 lg:w-28 h-2 lg:h-4 -mt-2 lg:-mt-3.5 rounded-full bg-[#040a14]/70 pointer-events-none" />
            </div>
          );
        })}

        {/* Enemies Formation (Zoomed-in on PC + towering tall boss!) */}
        {enemyStates.map((enemy, idx) => {
          if (enemy.hp <= 0) return null;
          const pos = posList[idx] || posList[0];
          const isHit = hitEnemyId === enemy.id;
          const isKnockedBack = knockbackIds.includes(enemy.id);
          const isFragile = Boolean(fragileEnemies[enemy.id]);
          const strippedTurns = strippedEnemies[enemy.id] ?? 0;
          const isEnemyAttacking = activeEnemyAttackerId === enemy.id;
          const isGiantBoss = GIANT_BOSS_KEYS.has(enemy.spriteKey);
          const bossTheme = BOSS_THEME[enemy.spriteKey] ?? BOSS_THEME.eclipse_overlord;
          const hpPct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
          const spriteSize = isMobile
            ? isGiantBoss
              ? 138
              : enemy.isBoss
              ? 104
              : 50
            : isGiantBoss
            ? 470
            : enemy.isBoss
            ? 355
            : 185;

          return (
            <div
              key={enemy.id}
              style={{
                right: `${pos.right}%`,
                bottom: `${pos.bottom}%`,
                zIndex: isEnemyAttacking ? 35 : 30 - Math.min(20, Math.round(pos.bottom * 0.5)),
              }}
              className={`absolute flex flex-col items-center select-none pointer-events-none ${
                isKnockedBack ? 'animate-enemy-knockback' : ''
              }`}
            >
              {/* Boss uses the dramatic top-center elemental HP scale; regular monsters keep compact overhead bars */}
              {!enemy.isBoss && (
                <>
                  <div className="flex items-center gap-0.5 lg:gap-1 mb-0.5">
                    <span className="font-heading font-bold pixel-text-shadow whitespace-nowrap text-rose-100 text-[9px] lg:text-xs">
                      {enemy.name}
                    </span>
                  </div>
                  <div className="w-11 lg:w-24 h-2 lg:h-3 bg-[#07101d] border border-[#07101d] p-[1px] mb-0.5 lg:mb-1">
                    <div
                      className="h-full transition-all duration-150 bg-gradient-to-r from-rose-600 to-orange-400"
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                </>
              )}

              <div
                className={
                  isHit
                    ? 'animate-enemy-hit'
                    : isEnemyAttacking
                    ? 'animate-enemy-lunge'
                    : enemy.isBoss
                    ? 'animate-idle-heavy'
                    : 'animate-idle-bob'
                }
                style={{
                  animationDelay: isHit || isEnemyAttacking ? '0ms' : `${idx * 260}ms`,
                  animationDuration: isEnemyAttacking
                    ? `${Math.max(0.14, 0.36 / speed)}s`
                    : isHit
                    ? `${Math.max(0.1, 0.28 / speed)}s`
                    : undefined,
                }}
              >
                <EnemySprite
                  spriteKey={enemy.spriteKey}
                  name={enemy.name}
                  size={spriteSize}
                  className={isGiantBoss ? '!w-auto max-h-[42vh] sm:max-h-[48vh] lg:max-h-[470px]' : undefined}
                />
              </div>

              {enemy.isBoss && (
                <div
                  className="w-24 lg:w-52 h-3 lg:h-6 -mt-2.5 lg:-mt-5 rounded-full pointer-events-none animate-pulse-aura"
                  style={{
                    border: `2px solid ${bossTheme.aura}`,
                    boxShadow: `0 0 28px ${bossTheme.aura}`,
                  }}
                />
              )}
              {isFrostRiftActive && (
                <div
                  className="animate-ice-shackle w-14 lg:w-28 h-2 lg:h-3.5 -mt-1.5 rounded-full border-2 border-cyan-300 bg-cyan-400/20 shadow-[0_0_12px_#38bdf8] pointer-events-none"
                  aria-hidden="true"
                />
              )}
              <div
                className={`${
                  enemy.isBoss ? 'w-24 lg:w-48 h-2.5 lg:h-5' : 'w-11 lg:w-22 h-2 lg:h-3.5'
                } -mt-2 lg:-mt-4 rounded-full bg-[#040a14]/78`}
              />
              <div className="flex flex-wrap items-center justify-center gap-0.5 mt-0.5">
                {isTimeFrozen && (
                  <span className="text-[7px] lg:text-[8px] font-pixel text-white bg-sky-600/95 border border-cyan-200 px-1 py-0.2 shadow-[0_0_10px_#38bdf8]">
                    ЗАМОРОЖЕН
                  </span>
                )}
                {isFrostRiftActive && (
                  <span className="text-[7px] lg:text-[8px] font-pixel text-cyan-200 bg-sky-950/90 border border-cyan-400 px-1 py-0.2">
                    ❄️ Скован
                  </span>
                )}
                {isFragile && (
                  <span className="text-[7px] lg:text-[8px] font-pixel text-rose-100 bg-rose-700/90 border border-rose-300 px-1 py-0.2">
                    ХРУПКОСТЬ
                  </span>
                )}
                {strippedTurns > 0 && (
                  <span className="text-[7px] lg:text-[8px] font-pixel text-slate-200 bg-slate-800/95 border border-slate-400 px-1 py-0.2">
                    Нейтрал ({strippedTurns}х)
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {/* Unique Realistic 256x256 & 128x128 Hero Skill & Ult VFX (Zero Duplicate Circles!) */}
        {projectiles.map((p) => {
          const dxPx = `${Math.round((p.toX - p.fromX) * (isMobile ? 3.2 : 9))}px`;
          const dyPx = `${Math.round((p.toY - p.fromY) * (isMobile ? 2.5 : 4))}px`;
          const distPct = Math.max(16, Math.abs(p.toX - p.fromX));

          if (p.kind === 'ricochet_arc') {
            const dx = p.toX - p.fromX;
            const dy = p.toY - p.fromY;
            const lenPct = Math.max(6, Math.hypot(dx, dy));
            const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
            return (
              <div
                key={p.id}
                style={{
                  left: `${p.fromX}%`,
                  top: `${p.fromY}%`,
                  width: `${lenPct}%`,
                  transform: `rotate(${angleDeg}deg)`,
                  background: 'linear-gradient(90deg, #f43f5e, #ffffff, #38bdf8)',
                  boxShadow: '0 0 14px #f43f5e, 0 0 22px #38bdf8',
                }}
                className="absolute h-[3px] lg:h-[4px] origin-left animate-ricochet-arc pointer-events-none z-38"
              />
            );
          }

          // Unique per-hero skill VFX rendering (all 27 heroes have distinct sprites, tints, motions & scale!)
          if (p.vfxSprite && p.vfxAnimClass && p.kind !== 'ult') {
            const spriteSrc = VFX_SPRITE_MAP[p.vfxSprite as keyof typeof VFX_SPRITE_MAP];
            if (spriteSrc) {
              const isBeam = Boolean(p.isBeamStyle);
              const isHeal = p.kind === 'heal';
              const isTravelling =
                p.vfxAnimClass.includes('arrow-rain') ||
                p.vfxAnimClass.includes('bomb-arc') ||
                p.vfxAnimClass.includes('comet-punch') ||
                p.vfxAnimClass.includes('aegis-push') ||
                p.vfxAnimClass.includes('candy-bounce') ||
                p.vfxAnimClass.includes('saber-thrust') ||
                p.vfxAnimClass.includes('horn-glide') ||
                p.vfxAnimClass.includes('ruby-spiral') ||
                p.vfxAnimClass.includes('fly-weapon');
              const baseSizePx = isMobile ? 76 : 138;
              const scaledPx = Math.round(baseSizePx * (p.vfxScale ?? 1));
              const isScreenBlend =
                p.vfxSprite === 'realistic_fire_256' ||
                p.vfxSprite === 'golden_gauntlet_256' ||
                p.vfxSprite === 'arcane_plasma_beam_256';

              if (isBeam) {
                return (
                  <div
                    key={p.id}
                    data-hero-vfx={p.heroSpriteKey}
                    style={{
                      left: `${p.fromX}%`,
                      top: `${p.fromY - 7}%`,
                      width: `${distPct}%`,
                      filter: [p.vfxFilter, p.glowFilter].filter(Boolean).join(' ') || undefined,
                      transform: p.angleOffsetDeg ? `rotate(${p.angleOffsetDeg}deg)` : undefined,
                    }}
                    className={`absolute h-16 lg:h-24 ${p.vfxAnimClass} pointer-events-none z-35`}
                  >
                    <img
                      src={spriteSrc}
                      alt=""
                      aria-hidden="true"
                      className={`w-full h-full object-fill ${
                        isScreenBlend ? 'mix-blend-screen brightness-125' : 'pixelated brightness-115'
                      }`}
                    />
                  </div>
                );
              }

              return (
                <div
                  key={p.id}
                  data-hero-vfx={p.heroSpriteKey}
                  style={{
                    left: `${isHeal ? p.fromX - 6 : isTravelling ? p.fromX - 2 : p.toX - 7}%`,
                    top: `${isHeal ? p.fromY - 7 : isTravelling ? p.fromY - 6 : p.toY - 9}%`,
                    width: `${scaledPx}px`,
                    height: `${scaledPx}px`,
                    ['--fly-dx' as string]: dxPx,
                    ['--fly-dy' as string]: dyPx,
                    filter: [p.vfxFilter, p.glowFilter].filter(Boolean).join(' ') || undefined,
                  }}
                  className={`absolute ${p.vfxAnimClass} pointer-events-none z-35 flex items-center justify-center`}
                >
                  <img
                    src={spriteSrc}
                    alt=""
                    aria-hidden="true"
                    style={p.angleOffsetDeg ? { transform: `rotate(${p.angleOffsetDeg}deg)` } : undefined}
                    className={`w-full h-full object-contain ${
                      isScreenBlend ? 'mix-blend-screen brightness-120' : 'pixelated brightness-115'
                    }`}
                  />
                </div>
              );
            }
          }

          if (p.kind === 'wind_arrow') {
            return (
              <div
                key={p.id}
                style={{
                  left: `${p.fromX}%`,
                  top: `${p.fromY - 4}%`,
                  ['--fly-dx' as string]: dxPx,
                  ['--fly-dy' as string]: dyPx,
                }}
                className="absolute animate-fly-weapon pointer-events-none z-30 drop-shadow-[0_0_20px_#4ade80]"
              >
                <img
                  src={VFX_SPRITE_MAP.arrow_volley}
                  alt=""
                  aria-hidden="true"
                  className="relative w-24 h-24 lg:w-36 lg:h-36 object-contain pixelated brightness-115"
                />
              </div>
            );
          }

          if (p.kind === 'bomb') {
            return (
              <div
                key={p.id}
                style={{
                  left: `${p.fromX}%`,
                  top: `${p.fromY - 6}%`,
                  ['--fly-dx' as string]: dxPx,
                  ['--fly-dy' as string]: dyPx,
                }}
                className="absolute animate-bomb-arc pointer-events-none z-35 drop-shadow-[0_0_32px_#ef4444]"
              >
                <img
                  src={VFX_SPRITE_MAP.realistic_fire_256}
                  alt=""
                  aria-hidden="true"
                  className="relative w-28 h-28 lg:w-44 lg:h-44 object-contain mix-blend-screen brightness-125"
                />
              </div>
            );
          }

          if (p.kind === 'fireball') {
            return (
              <div
                key={p.id}
                style={{
                  left: `${p.fromX}%`,
                  top: `${p.fromY - 6}%`,
                  ['--fly-dx' as string]: dxPx,
                  ['--fly-dy' as string]: dyPx,
                }}
                className="absolute animate-fly-weapon pointer-events-none z-35 drop-shadow-[0_0_30px_#f97316]"
              >
                <img
                  src={VFX_SPRITE_MAP.realistic_fire_256}
                  alt=""
                  aria-hidden="true"
                  className="absolute -left-6 -top-6 w-28 h-28 lg:w-44 lg:h-44 object-contain mix-blend-screen opacity-90 -rotate-90"
                />
                <img
                  src={VFX_SPRITE_MAP.meteor_fireball}
                  alt=""
                  aria-hidden="true"
                  className="relative w-24 h-24 lg:w-36 lg:h-36 object-contain pixelated brightness-115"
                />
              </div>
            );
          }

          if (p.kind === 'gauntlet') {
            return (
              <div
                key={p.id}
                style={{
                  left: `${p.fromX}%`,
                  top: `${p.fromY - 7}%`,
                  ['--fly-dx' as string]: dxPx,
                  ['--fly-dy' as string]: dyPx,
                }}
                className="absolute animate-fly-weapon pointer-events-none z-35 drop-shadow-[0_0_30px_#fbbf24]"
              >
                <img
                  src={VFX_SPRITE_MAP.golden_gauntlet_256}
                  alt=""
                  aria-hidden="true"
                  className="relative w-32 h-32 lg:w-48 lg:h-48 object-contain mix-blend-screen brightness-120"
                />
              </div>
            );
          }

          if (p.kind === 'scythe_sweep') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.toX - 8}%`, top: `${p.toY - 12}%` }}
                className="absolute animate-scythe-sweep pointer-events-none z-35"
              >
                <img
                  src={VFX_SPRITE_MAP.lily_crimson_shatter_256}
                  alt=""
                  aria-hidden="true"
                  className="relative w-32 h-32 lg:w-48 lg:h-48 object-contain pixelated"
                />
              </div>
            );
          }

          if (p.kind === 'lightning') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.toX - 7}%`, top: `${Math.max(0, p.toY - 30)}%` }}
                className="absolute animate-lightning-strike pointer-events-none z-35 drop-shadow-[0_0_32px_#38bdf8]"
              >
                <img
                  src={VFX_SPRITE_MAP.lightning_bolt}
                  alt=""
                  aria-hidden="true"
                  className="relative w-28 h-44 lg:w-40 lg:h-56 object-contain pixelated brightness-125"
                />
                <img
                  src={VFX_SPRITE_MAP.arcane_plasma_beam_256}
                  alt=""
                  aria-hidden="true"
                  className="absolute bottom-[-16%] left-[-35%] w-40 h-20 lg:w-56 lg:h-28 object-contain mix-blend-screen brightness-130"
                />
              </div>
            );
          }

          if (p.kind === 'frost_beam') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.fromX}%`, top: `${p.fromY - 7}%`, width: `${distPct}%` }}
                className="absolute h-20 lg:h-28 animate-beam-shoot pointer-events-none z-35 drop-shadow-[0_0_26px_#38bdf8]"
              >
                <img
                  src={VFX_SPRITE_MAP.frost_beam}
                  alt=""
                  aria-hidden="true"
                  className="relative w-full h-full object-fill pixelated brightness-115"
                />
              </div>
            );
          }

          if (p.kind === 'beam') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.fromX}%`, top: `${p.fromY - 7}%`, width: `${distPct}%` }}
                className="absolute h-20 lg:h-28 animate-beam-shoot pointer-events-none z-35 drop-shadow-[0_0_28px_#a855f7]"
              >
                <img
                  src={VFX_SPRITE_MAP.arcane_plasma_beam_256}
                  alt=""
                  aria-hidden="true"
                  className="relative w-full h-full object-fill mix-blend-screen brightness-125"
                />
              </div>
            );
          }

          if (p.kind === 'frost_slash') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.toX - 5}%`, top: `${p.toY - 7}%` }}
                className="absolute animate-slash-flash pointer-events-none z-35 drop-shadow-[0_0_26px_#38bdf8]"
              >
                <img
                  src={VFX_SPRITE_MAP.slash_frost}
                  alt=""
                  aria-hidden="true"
                  className="relative w-28 h-28 lg:w-44 lg:h-44 object-contain pixelated brightness-115"
                />
              </div>
            );
          }

          if (p.kind === 'shadow_dash') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.toX - 5}%`, top: `${p.toY - 7}%` }}
                className="absolute animate-slash-flash pointer-events-none z-35 drop-shadow-[0_0_26px_#c084fc]"
              >
                <img
                  src={VFX_SPRITE_MAP.shadow_cross}
                  alt=""
                  aria-hidden="true"
                  className="relative w-28 h-28 lg:w-44 lg:h-44 object-contain pixelated brightness-115"
                />
              </div>
            );
          }

          if (p.kind === 'sakura_heal' || p.kind === 'heal') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.fromX - 5}%`, top: `${p.fromY - 7}%` }}
                className="absolute animate-shock-ring pointer-events-none z-30 drop-shadow-[0_0_24px_#f472b6]"
              >
                <img
                  src={VFX_SPRITE_MAP.sakura_heal}
                  alt=""
                  aria-hidden="true"
                  className="relative w-28 h-28 lg:w-36 lg:h-36 object-contain pixelated brightness-110"
                />
              </div>
            );
          }

          if (p.kind === 'shield_bash') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.toX - 5}%`, top: `${p.toY - 7}%` }}
                className="absolute animate-shock-ring pointer-events-none z-30 drop-shadow-[0_0_24px_#38bdf8]"
              >
                <img
                  src={VFX_SPRITE_MAP.holy_shield}
                  alt=""
                  aria-hidden="true"
                  className="relative w-28 h-28 lg:w-36 lg:h-36 object-contain pixelated brightness-115"
                />
              </div>
            );
          }

          if (p.kind === 'slash') {
            return (
              <div
                key={p.id}
                style={{ left: `${p.toX - 5}%`, top: `${p.toY - 7}%` }}
                className="absolute animate-slash-flash pointer-events-none z-30 drop-shadow-[0_0_22px_#fb923c]"
              >
                <img
                  src={VFX_SPRITE_MAP.slash_fire}
                  alt=""
                  aria-hidden="true"
                  className="relative w-28 h-28 lg:w-36 lg:h-36 object-contain pixelated brightness-110"
                />
              </div>
            );
          }

          // Hero-Style-Matched Crisp 256x256 Ultimate Burst (no blurry mix-blend wash!)
          const isLilyUlt =
            p.heroSpriteKey === 'xmas_crimson_valkyrie' || p.style === 'scythe_sweep';
          const ultSprite = isLilyUlt
            ? VFX_SPRITE_MAP.lily_frost_rift_256
            : p.style === 'gauntlet' || p.style === 'shield_bash'
            ? VFX_SPRITE_MAP.golden_gauntlet_256
            : p.style === 'lightning' || p.style === 'frost_beam' || p.style === 'bullet_volley'
            ? VFX_SPRITE_MAP.arcane_plasma_beam_256
            : VFX_SPRITE_MAP.realistic_fire_256;

          return (
            <div
              key={p.id}
              style={{ left: `${p.toX - 11}%`, top: `${p.toY - 16}%` }}
              className="absolute animate-vfx-eclipse-burst pointer-events-none z-40"
            >
              <img
                src={ultSprite}
                alt=""
                aria-hidden="true"
                className={`relative w-44 h-44 lg:w-64 lg:h-64 object-contain ${
                  isLilyUlt ? 'pixelated' : 'mix-blend-screen brightness-115'
                }`}
              />
            </div>
          );
        })}

        {/* Manual Tap-Anywhere Sharp Cross-Flare Star Slash (Zero Generic Circles!) */}
        {tapRipples.map((r) => (
          <div
            key={r.id}
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
            className="absolute pointer-events-none z-40"
          >
            <div
              style={{
                background: `linear-gradient(90deg, transparent, #ffffff, ${r.color}, transparent)`,
                boxShadow: `0 0 12px ${r.color}`,
                ['--slash-rot' as string]: `${r.rot}deg`,
              }}
              className="w-16 lg:w-24 h-[3px] animate-tap-slash"
            />
            <div
              style={{
                background: `linear-gradient(90deg, transparent, #fef9c3, ${r.color}, transparent)`,
                boxShadow: `0 0 12px ${r.color}`,
                ['--slash-rot' as string]: `${r.rot + 78}deg`,
              }}
              className="w-12 lg:w-18 h-[2.5px] animate-tap-slash"
            />
          </div>
        ))}

        {/* Radial Pixel Impact Sparks */}
        {sparks.map((s) => (
          <div
            key={s.id}
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            className="absolute pointer-events-none z-35"
          >
            {SPARK_VECTORS.map((v, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: s.color,
                  ['--sx' as string]: v.sx,
                  ['--sy' as string]: v.sy,
                }}
                className="absolute w-2 h-2 border border-[#09111e] animate-spark-out"
              />
            ))}
          </div>
        ))}

        {/* Dramatic Ultimate Flash & Diagonal Cut-In Banner */}
        {ultBanner && (
          <>
            <div
              key={`${ultBanner.id}_flash`}
              className="absolute inset-0 pointer-events-none z-38 animate-ult-flash"
              style={{
                background: `radial-gradient(ellipse at center, transparent 15%, ${ultBanner.color}44 75%, ${ultBanner.color}88 100%)`,
              }}
            />
            <div
              key={ultBanner.id}
              className="absolute inset-x-0 top-[26%] lg:top-[22%] pointer-events-none z-45 flex justify-center overflow-hidden"
            >
              <div
                className="px-6 lg:px-14 py-1.5 lg:py-2.5 bg-[#090c18]/94 border-y-2 shadow-[0_0_32px_rgba(0,0,0,0.9)] animate-ult-banner flex items-center gap-2 lg:gap-4"
                style={{
                  borderColor: ultBanner.color,
                  boxShadow: `0 0 28px ${ultBanner.color}aa, inset 0 0 18px ${ultBanner.color}33`,
                }}
              >
                <span
                  className="font-pixel text-[8px] lg:text-[11px] uppercase tracking-wider px-1.5 py-0.5 text-[#090d1a]"
                  style={{ backgroundColor: ultBanner.color }}
                >
                  {t.battle_ult}
                </span>
                <span className="font-heading font-extrabold text-xs lg:text-lg text-white uppercase tracking-wide pixel-text-shadow">
                  {ultBanner.heroName}
                </span>
                <span className="font-pixel text-[9px] lg:text-xs text-amber-200 pixel-text-shadow">
                  — {ultBanner.skillName}!
                </span>
              </div>
            </div>
          </>
        )}

        {/* Floating Numbers */}
        {floatingTexts.map((ft) => (
          <div
            key={ft.id}
            style={{ left: `${ft.x}%`, top: `${ft.y}%`, color: ft.color }}
            className={`absolute font-pixel pointer-events-none z-40 pixel-text-shadow animate-float-up whitespace-nowrap ${
              ft.isCrit ? 'text-sm md:text-base' : 'text-[11px]'
            }`}
          >
            {ft.text}
          </div>
        ))}
      </div>
    </div>
  );
};
