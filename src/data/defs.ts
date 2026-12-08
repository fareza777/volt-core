import type { EnemyKind } from '../world/types';

export type GunId = 'hornet' | 'kestrel' | 'breaker' | 'lance';
export type AmmoKind = 'bullets' | 'shells' | 'cells' | 'none';

export interface GunDef {
  id: GunId;
  name: string;
  ammo: AmmoKind;
  mag: number;
  rate: number;
  damage: number;
  pellets: number;
  spread: number;
  reload: number;
  pierce?: boolean;
  auto: boolean;
  kick: number;
  sound: string;
  reloadSound: string;
  fireAnim: number;
  tracer: [number, number, number];
  maxAmmo: number;
}

export const GUNS: Record<GunId, GunDef> = {
  hornet: {
    id: 'hornet', name: 'VIPER-9', ammo: 'none', mag: 14, rate: 0.24, damage: 17, pellets: 1, spread: 0.007, reload: 0.98,
    auto: true, kick: 0.58, sound: 'hornet', reloadSound: 'reload_mag', fireAnim: 0.28, tracer: [0.35, 0.96, 1.0], maxAmmo: 0,
  },
  kestrel: {
    id: 'kestrel', name: 'STORM SMG', ammo: 'bullets', mag: 42, rate: 0.074, damage: 9.5, pellets: 1, spread: 0.028, reload: 1.38,
    auto: true, kick: 0.34, sound: 'kestrel', reloadSound: 'reload_big', fireAnim: 0.15, tracer: [1.0, 0.72, 0.28], maxAmmo: 340,
  },
  breaker: {
    id: 'breaker', name: 'SHATTER SG', ammo: 'shells', mag: 6, rate: 0.78, damage: 11, pellets: 10, spread: 0.105, reload: 1.8,
    auto: true, kick: 1.55, sound: 'breaker', reloadSound: 'reload_drum', fireAnim: 0.48, tracer: [1.0, 0.55, 0.22], maxAmmo: 64,
  },
  lance: {
    id: 'lance', name: 'RAIL LANCE', ammo: 'cells', mag: 4, rate: 0.98, damage: 162, pellets: 1, spread: 0, reload: 1.6, pierce: true,
    auto: true, kick: 1.9, sound: 'lance', reloadSound: 'reload_cell', fireAnim: 0.55, tracer: [0.3, 1.0, 0.98], maxAmmo: 44,
  },
};
export const GUN_ORDER: GunId[] = ['hornet', 'kestrel', 'breaker', 'lance'];

export interface FoeDef {
  hp: number;
  speed: number;
  radius: number;
  pain: number;
  cooldown: [number, number];
  range: [number, number];
  cy: number;
  half: number;
  fly?: number;
  deadY?: number;
  sight: number;
  alert: string;
  die: string;
  score: number;
}

export const DEBRIS: Record<EnemyKind, string[]> = {
  warden: ['#e4e0d5', '#2b2c32', '#e4e0d5', '#f2c11b'],
  skitter: ['#57623b', '#373e27', '#a3a7ae'],
  kite: ['#ece8df', '#2c2d32', '#ec741c'],
  ox: ['#dca424', '#1b1b1e', '#6e7179', '#dca424'],
  doll: ['#4a4c54', '#e8dccb', '#8f7546'],
  spindle: ['#ddd3c1', '#3d3f46', '#767981'],
  matriarch: ['#eee6da', '#3b3c43', '#00e5ff', '#ff5a2a'],
  sentry: ['#d4682a', '#e4e0d5', '#34363c'],
  bulwark: ['#5f6879', '#818b9d', '#3d4350', '#ec741c'],
  mortar: ['#a8946a', '#7b6b4c', '#4a5236'],
  gnat: ['#f2c11b', '#19191d', '#c4c9d1'],
  lancer: ['#4d3c5a', '#e4e0d5', '#6f5c7e', '#ec741c'],
  tick: ['#2b2c32', '#f2c11b', '#19191d', '#ff2e2e'],
  ram: ['#9e3a2c', '#2b2c32', '#e4e0d5', '#f2c11b'],
  auger: ['#3d5154', '#567174', '#b4692e', '#2b2c32'],
  brood: ['#34363c', '#c99331', '#19191d', '#ffb54d'],
};

export const FOES: Record<EnemyKind, FoeDef> = {
  warden: { hp: 60, speed: 2.6, radius: 0.42, pain: 0.55, cooldown: [1.6, 2.8], range: [5, 13], cy: 1.15, half: 0.95, sight: 26, alert: 'warden_alert', die: 'robot_die', score: 100 },
  skitter: { hp: 26, speed: 6.4, radius: 0.4, pain: 0.35, cooldown: [0.9, 1.4], range: [0, 3.4], cy: 0.42, half: 0.4, sight: 20, alert: 'skitter_chitter', die: 'robot_die', score: 60 },
  kite: { hp: 38, speed: 3.6, radius: 0.4, pain: 0.6, cooldown: [1.4, 2.4], range: [6, 15], cy: 0, half: 0.45, fly: 2.3, sight: 28, alert: 'warden_alert', die: 'drone_die', score: 90 },
  doll: { hp: 95, speed: 3.4, radius: 0.38, pain: 0.3, cooldown: [1.3, 2.0], range: [0, 2.3], cy: 1.0, half: 0.88, sight: 24, alert: 'doll_alert', die: 'robot_die', score: 160 },
  spindle: { hp: 150, speed: 1.3, radius: 0.5, pain: 0.2, cooldown: [1.8, 2.9], range: [7, 16], cy: 0, half: 0.8, fly: 1.75, deadY: 0.92, sight: 28, alert: 'spindle_alert', die: 'drone_die', score: 220 },
  ox: { hp: 420, speed: 1.9, radius: 0.85, pain: 0.12, cooldown: [2.4, 3.6], range: [6, 18], cy: 1.5, half: 1.45, sight: 30, alert: 'ox_step', die: 'boom', score: 400 },
  matriarch: { hp: 3200, speed: 0, radius: 1.1, pain: 0, cooldown: [1.6, 2.6], range: [0, 60], cy: 2.8, half: 2.6, sight: 80, alert: 'boss_wail', die: 'boss_die', score: 5000 },
  sentry: { hp: 140, speed: 0, radius: 0.55, pain: 0, cooldown: [2.0, 2.8], range: [0, 15], cy: 0.8, half: 0.6, sight: 24, alert: 'warden_alert', die: 'robot_die', score: 150 },
  bulwark: { hp: 230, speed: 1.7, radius: 0.6, pain: 0.1, cooldown: [2.0, 2.8], range: [3, 9], cy: 1.1, half: 1.0, sight: 24, alert: 'warden_alert', die: 'robot_die', score: 260 },
  mortar: { hp: 120, speed: 1.6, radius: 0.7, pain: 0.25, cooldown: [2.6, 3.4], range: [7, 18], cy: 0.7, half: 0.62, sight: 28, alert: 'ox_step', die: 'boom', score: 200 },
  gnat: { hp: 9, speed: 5.2, radius: 0.24, pain: 0.8, cooldown: [1.2, 2.0], range: [2, 8], cy: 0, half: 0.2, fly: 1.5, deadY: 0.1, sight: 24, alert: 'skitter_chitter', die: 'drone_die', score: 25 },
  lancer: { hp: 75, speed: 2.5, radius: 0.4, pain: 0.45, cooldown: [2.8, 3.8], range: [9, 22], cy: 1.25, half: 1.05, sight: 32, alert: 'warden_alert', die: 'robot_die', score: 180 },
  tick: { hp: 30, speed: 4.4, radius: 0.38, pain: 0.2, cooldown: [0.5, 0.9], range: [0, 2.4], cy: 0.42, half: 0.4, sight: 22, alert: 'skitter_chitter', die: 'drone_die', score: 70 },
  ram: { hp: 170, speed: 2.6, radius: 0.6, pain: 0.12, cooldown: [2.0, 3.0], range: [3, 15], cy: 0.85, half: 0.85, sight: 28, alert: 'ram_rev', die: 'robot_die', score: 240 },
  auger: { hp: 120, speed: 2.2, radius: 0.5, pain: 0.3, cooldown: [1.2, 2.0], range: [0, 15], cy: 0.6, half: 0.6, sight: 26, alert: 'auger_dig', die: 'robot_die', score: 220 },
  brood: { hp: 360, speed: 1.4, radius: 0.9, pain: 0.08, cooldown: [3.2, 4.2], range: [6, 16], cy: 0.9, half: 0.9, sight: 26, alert: 'warden_alert', die: 'boom', score: 380 },
};

export interface ImplantDef {
  id: string;
  name: string;
  text: string;
}

export const IMPLANTS: ImplantDef[] = [
  { id: 'reflex', name: 'REFLEX BOOSTER', text: 'Roll recharges 35% faster.' },
  { id: 'frame', name: 'TITANIUM FRAME', text: '+25 maximum health, and heals 25.' },
  { id: 'weave', name: 'WEAVE PLATING', text: 'Armor absorbs 80% of damage instead of 60%. +30 armor.' },
  { id: 'target', name: 'TARGETING SUITE', text: 'All guns deal 18% more damage.' },
  { id: 'cycler', name: 'RAPID CYCLER', text: 'Guns fire 15% faster and reload 20% faster. ARC & FLARE recharge 15% faster.' },
  { id: 'mags', name: 'EXTENDED MAGS', text: 'Magazines hold 40% more.' },
  { id: 'nanite', name: 'NANITE MESH', text: 'Slowly repairs you back up to half health.' },
  { id: 'leech', name: 'SIPHON MODULE', text: 'Every elimination restores 4 health.' },
  { id: 'servo', name: 'KINETIC SERVOS', text: 'Move 12% faster. Rolls cover more distance.' },
  { id: 'scav', name: 'SCAVENGER RIG', text: 'Ammo and health pickups give 50% more.' },
  { id: 'crit', name: 'OPTIC CRIT LOCK', text: '+20% chance for 1.8× Critical Strikes on every shot.' },
  { id: 'overcharge', name: 'VOLT SURGE CELL', text: 'Overdrive charges 40% faster and chains to +2 extra foes.' },
  { id: 'shockroll', name: 'EMP ROLL COIL', text: 'Rolling releases a shockwave that blasts & stuns nearby foes.' },
  { id: 'cryo', name: 'CRYO CAPACITOR', text: 'Weapon impacts chill enemies, slowing them by 25%.' },
];

export type ModId = 'drone' | 'ricochet' | 'twin' | 'nova' | 'seeker' | 'turbo';

export interface OverclockMod {
  id: ModId;
  name: string;
  tag: string;
  text: string;
  maxRank: number;
}

export const OVERCLOCK_MODS: OverclockMod[] = [
  { id: 'drone', name: 'ORBIT TURRET DRONE', tag: 'AUTONOMOUS', text: 'Deploys an orbiting cyber-drone that auto-fires plasma bolts at nearby foes.', maxRank: 3 },
  { id: 'ricochet', name: 'RICOCHET COIL', tag: 'BALLISTIC', text: 'Your shots bounce off walls (+1 bounce per rank) to shred enemies around corners.', maxRank: 3 },
  { id: 'twin', name: 'TWIN BARREL', tag: 'FIREPOWER', text: 'Adds +1 extra parallel plasma projectile to every weapon shot.', maxRank: 2 },
  { id: 'nova', name: 'VOLT NOVA PULSE', tag: 'SHOCKWAVE', text: 'Every 5th shot unleashes a 360° electric burst that zaps surrounding hostiles.', maxRank: 3 },
  { id: 'seeker', name: 'PLASMA SEEKERS', tag: 'HOMING', text: 'Eliminations automatically launch a high-voltage chain bolt at the nearest foe.', maxRank: 3 },
  { id: 'turbo', name: 'TURBO OVERCLOCK', tag: 'AGILITY', text: '+18% Fire Rate and +12% Movement Speed immediately.', maxRank: 3 },
];
