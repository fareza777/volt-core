import { cg } from './crazygames';

export type SuitId = 'striker' | 'vanguard' | 'phantom';
export type GameMode = 'descent' | 'blitz';
export type Difficulty = 'standard' | 'veteran' | 'chaos';
export type UpgradeId = 'hull' | 'weapon' | 'shield' | 'tech' | 'loot' | 'overclock';

export interface SuitDef {
  id: SuitId;
  name: string;
  tag: string;
  cost: number;
  desc: string;
  accent: string;
  /** RGB tint multiplier for 3D hero suit recolor */
  tint: [number, number, number];
  /** RGB glow override for visor & emissive accents */
  glow: [number, number, number];
  bonus: {
    hp?: number;
    armor?: number;
    fireRateMul?: number;
    rollCdMul?: number;
    speedMul?: number;
    skillCdMul?: number;
    dmgMul?: number;
    startOd?: number;
  };
}

export const SUITS: SuitDef[] = [
  {
    id: 'striker',
    name: 'STRIKER MK-IV',
    tag: 'BALANCED ASSAULT',
    cost: 0,
    desc: '+12% Fire Rate · 20% Faster Roll Recharge',
    accent: '#00f0ff',
    tint: [0.95, 1.04, 1.12],
    glow: [0.1, 0.96, 1.0],
    bonus: { fireRateMul: 0.88, rollCdMul: 0.8 },
  },
  {
    id: 'vanguard',
    name: 'VANGUARD AEGIS',
    tag: 'HEAVY BREACHER',
    cost: 240,
    desc: '+25 Max HP · +40 Starting Armor · +12% Gun Damage',
    accent: '#4cff94',
    tint: [0.85, 1.15, 0.92],
    glow: [0.35, 1.0, 0.58],
    bonus: { hp: 25, armor: 40, dmgMul: 1.12 },
  },
  {
    id: 'phantom',
    name: 'PHANTOM VOLT',
    tag: 'HIGH-VOLTAGE TECH',
    cost: 380,
    desc: '+14% Speed · 25% Faster ARC/FLARE · Starts at 35% Overdrive',
    accent: '#c070ff',
    tint: [1.1, 0.88, 1.24],
    glow: [0.82, 0.42, 1.0],
    bonus: { speedMul: 1.14, skillCdMul: 0.75, startOd: 0.35 },
  },
];

export const SUIT_MAP: Record<SuitId, SuitDef> = {
  striker: SUITS[0],
  vanguard: SUITS[1],
  phantom: SUITS[2],
};

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  desc: string;
  maxRank: number;
  baseCost: number;
  stepCost: number;
  perRankLabel: (rank: number) => string;
}

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'hull',
    name: 'HULL PLATING',
    desc: 'Permanently boosts operative maximum integrity.',
    maxRank: 5,
    baseCost: 75,
    stepCost: 55,
    perRankLabel: (r) => `+${r * 10} MAX HP`,
  },
  {
    id: 'weapon',
    name: 'BALLISTIC CORE',
    desc: 'Amplifies output across all tactical firearms.',
    maxRank: 5,
    baseCost: 90,
    stepCost: 70,
    perRankLabel: (r) => `+${r * 6}% GUN DMG`,
  },
  {
    id: 'shield',
    name: 'AEGIS CAPACITOR',
    desc: 'Deploy into every floor with pre-charged armor.',
    maxRank: 5,
    baseCost: 80,
    stepCost: 60,
    perRankLabel: (r) => `+${r * 15} START ARMOR`,
  },
  {
    id: 'tech',
    name: 'VOLT BANK',
    desc: 'Accelerates ARC Pulse & Thermite Flare recharge.',
    maxRank: 5,
    baseCost: 85,
    stepCost: 65,
    perRankLabel: (r) => `-${r * 6}% SKILL CD`,
  },
  {
    id: 'loot',
    name: 'MAGNETIC HARVEST',
    desc: 'Increases value of health, armor & ammo pickups.',
    maxRank: 5,
    baseCost: 70,
    stepCost: 50,
    perRankLabel: (r) => `+${r * 15}% PICKUPS`,
  },
  {
    id: 'overclock',
    name: 'SCORE OVERCLOCK',
    desc: 'Multiplies combat score and Core Shard earnings.',
    maxRank: 5,
    baseCost: 100,
    stepCost: 75,
    perRankLabel: (r) => `+${r * 12}% SHARDS`,
  },
];

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  reward: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_blood', name: 'FIRST CONTACT', desc: 'Eliminate your first rogue unit.', reward: 30 },
  { id: 'chain_5', name: 'HIGH VOLTAGE', desc: 'Hit a 5× elimination chain.', reward: 50 },
  { id: 'chain_12', name: 'UNSTOPPABLE SURGE', desc: 'Hit a 12× elimination chain.', reward: 120 },
  { id: 'overdrive_use', name: 'CORE SURGE', desc: 'Unleash Overdrive in combat.', reward: 40 },
  { id: 'arsenal', name: 'PLASMA SNIPER', desc: 'Acquire the Rail Lance.', reward: 60 },
  { id: 'boss_1', name: 'GUARDIAN BREAKER', desc: 'Destroy a Core Guardian.', reward: 120 },
  { id: 'clear_run', name: 'CORE SILENCED', desc: 'Complete all 9 sectors and defeat the Overmind.', reward: 300 },
  { id: 'armory_upgrade', name: 'FIELD ENGINEER', desc: 'Install your first Armory upgrade.', reward: 40 },
  { id: 'suit_unlock', name: 'SUIT SPECIALIST', desc: 'Unlock an alternate Tactical Suit.', reward: 80 },
  { id: 'high_score', name: 'APEX OPERATIVE', desc: 'Score 25,000+ points in a single run.', reward: 150 },
];

export const DAILY_REWARDS = [120, 180, 260, 360, 500];

export interface PlayerProfile {
  shards: number;
  suit: SuitId;
  unlockedSuits: SuitId[];
  mode: GameMode;
  difficulty: Difficulty;
  upgrades: Record<UpgradeId, number>;
  achievements: string[];
  bestScore: number;
  bestFloor: number;
  totalKills: number;
  runsCleared: number;
  dailyLast: string;
  dailyStreak: number;
}

const SAVE_KEY = 'voltcore.profile.v1';

const DEFAULT_PROFILE: PlayerProfile = {
  shards: 0,
  suit: 'striker',
  unlockedSuits: ['striker'],
  mode: 'descent',
  difficulty: 'standard',
  upgrades: { hull: 0, weapon: 0, shield: 0, tech: 0, loot: 0, overclock: 0 },
  achievements: [],
  bestScore: 0,
  bestFloor: 0,
  totalKills: 0,
  runsCleared: 0,
  dailyLast: '',
  dailyStreak: 0,
};

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function yesterdayKey(): string {
  const d = new Date(Date.now() - 86_400_000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export class ProfileStore {
  data: PlayerProfile = structuredClone(DEFAULT_PROFILE);
  onUnlock: (a: AchievementDef) => void = () => {};

  load() {
    const raw = cg.getItem(SAVE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
      this.data = {
        ...structuredClone(DEFAULT_PROFILE),
        ...parsed,
        upgrades: { ...DEFAULT_PROFILE.upgrades, ...(parsed.upgrades ?? {}) },
        unlockedSuits: Array.isArray(parsed.unlockedSuits) && parsed.unlockedSuits.length ? parsed.unlockedSuits : ['striker'],
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      };
      if (!this.data.unlockedSuits.includes(this.data.suit)) this.data.suit = 'striker';
    } catch {
      this.data = structuredClone(DEFAULT_PROFILE);
    }
  }

  save() {
    cg.setItem(SAVE_KEY, JSON.stringify(this.data));
  }

  upgradeCost(id: UpgradeId): number {
    const def = UPGRADES.find((u) => u.id === id)!;
    const rank = this.data.upgrades[id] ?? 0;
    return def.baseCost + rank * def.stepCost;
  }

  buyUpgrade(id: UpgradeId): boolean {
    const def = UPGRADES.find((u) => u.id === id)!;
    const rank = this.data.upgrades[id] ?? 0;
    if (rank >= def.maxRank) return false;
    const cost = this.upgradeCost(id);
    if (this.data.shards < cost) return false;
    this.data.shards -= cost;
    this.data.upgrades[id] = rank + 1;
    this.unlock('armory_upgrade');
    this.save();
    return true;
  }

  selectOrBuySuit(id: SuitId): 'selected' | 'unlocked' | 'locked' {
    if (this.data.unlockedSuits.includes(id)) {
      this.data.suit = id;
      this.save();
      return 'selected';
    }
    const def = SUIT_MAP[id];
    if (this.data.shards < def.cost) return 'locked';
    this.data.shards -= def.cost;
    this.data.unlockedSuits.push(id);
    this.data.suit = id;
    this.unlock('suit_unlock');
    this.save();
    return 'unlocked';
  }

  canClaimDaily(): boolean {
    return this.data.dailyLast !== todayKey();
  }

  nextDailyReward(): { day: number; amount: number } {
    const streak = this.data.dailyLast === yesterdayKey() ? this.data.dailyStreak : 0;
    const idx = Math.min(DAILY_REWARDS.length - 1, streak);
    return { day: streak + 1, amount: DAILY_REWARDS[idx] };
  }

  claimDaily(): number {
    if (!this.canClaimDaily()) return 0;
    const { day, amount } = this.nextDailyReward();
    this.data.dailyLast = todayKey();
    this.data.dailyStreak = day;
    this.data.shards += amount;
    this.save();
    return amount;
  }

  unlock(id: string): boolean {
    if (this.data.achievements.includes(id)) return false;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return false;
    this.data.achievements.push(id);
    this.data.shards += def.reward;
    this.save();
    cg.happytime();
    this.onUnlock(def);
    return true;
  }

  shardMultiplier(): number {
    const overclock = 1 + 0.12 * (this.data.upgrades.overclock ?? 0);
    const diffMul = this.data.difficulty === 'chaos' ? 1.75 : this.data.difficulty === 'veteran' ? 1.35 : 1;
    const modeMul = this.data.mode === 'blitz' ? 1.35 : 1;
    return overclock * diffMul * modeMul;
  }

  computeRunShards(score: number, kills: number, floors: number, won: boolean): number {
    const base = Math.floor(score / 180) + kills * 2 + floors * 18 + (won ? 200 : 0);
    return Math.max(15, Math.round(base * this.shardMultiplier()));
  }

  gradeFor(score: number, floors: number, won: boolean): 'S' | 'A' | 'B' | 'C' {
    if (won && score >= 28000) return 'S';
    if (won || floors >= 7 || score >= 18000) return 'A';
    if (floors >= 4 || score >= 8000) return 'B';
    return 'C';
  }
}

export const profile = new ProfileStore();
