import type { ImplantDef, ModId, OverclockMod } from '../data/defs';
import { saveSettings, type Settings } from '../input/input';
import {
  ACHIEVEMENTS,
  SUITS,
  UPGRADES,
  profile,
  type Difficulty,
  type GameMode,
  type SuitId,
  type UpgradeId,
} from '../platform/profile';

export type ScreenId = 'loading' | 'title' | 'armory' | 'achievements' | 'pause' | 'settings' | 'howto' | 'implant' | 'modpick' | 'dead' | 'won';

const h = (html: string) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as HTMLElement;
};

const btn = (label: string, act: string, cls = '') =>
  `<div class="btn${cls ? ' ' + cls : ''}" data-act="${act}"><span>${label}</span><i></i></div>`;

const MARK = `<svg class="emblem" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h28l9 9v33H15l-9-9z"/><path d="M27 10L16 26h9l-3 12 12-16h-9z" fill="currentColor" stroke="none"/></svg>`;
const WORD = `<div class="wordmark">${MARK}<span>VOLT<em>CORE</em></span></div>`;

const ICONS: Record<string, string> = {
  reflex: '<path d="M4 6l6 6-6 6"/><path d="M11 6l6 6-6 6"/><path d="M20 5v14"/>',
  frame: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M12 8.5v7"/><path d="M8.5 12h7"/>',
  weave: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><path d="M12 3v18"/><path d="M4.2 7.5l15.6 9"/><path d="M19.8 7.5l-15.6 9"/>',
  target: '<circle cx="12" cy="12" r="6.5"/><path d="M12 2v5"/><path d="M12 17v5"/><path d="M2 12h5"/><path d="M17 12h5"/><path d="M12 11.2v1.6"/>',
  cycler: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 3.5v4h-4"/><path d="M12 8v4l3 2"/>',
  mags: '<path d="M8 3h7l2 18h-8z"/><path d="M9 7.5h7"/><path d="M9.3 11.5h7"/><path d="M9.6 15.5h7"/>',
  nanite: '<path d="M2 13h5l2.2-5 3.6 10 2.2-5H22"/>',
  leech: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M12 11v6"/><path d="M9 14h6"/>',
  servo: '<path d="M3 8h8"/><path d="M1.5 12h9.5"/><path d="M3 16h8"/><path d="M14 6l6 6-6 6"/>',
  scav: '<path d="M4 8l8-4 8 4v8.5l-8 4-8-4z"/><path d="M4 8l8 4 8-4"/><path d="M12 12v8.5"/>',
  crit: '<path d="M12 2l2.6 6.2L21 9.5l-4.8 4.2L17.6 20 12 16.5 6.4 20l1.4-6.3L3 9.5l6.4-1.3z"/>',
  overcharge: '<path d="M13 2L4 14h7l-1 8 10-12h-7z"/>',
  shockroll: '<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>',
  cryo: '<path d="M12 2v20"/><path d="M3.5 7l17 10"/><path d="M20.5 7l-17 10"/><circle cx="12" cy="12" r="3"/>',
  drone: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="9" stroke-dasharray="4 4"/>',
  ricochet: '<path d="M3 19L10 6l5 12 6-11"/><path d="M17 7h4v4"/>',
  twin: '<path d="M6 19V5M18 19V5M3 9l3-4 3 4M15 9l3-4 3 4"/>',
  nova: '<circle cx="12" cy="12" r="3"/><path d="M12 2l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z"/>',
  seeker: '<path d="M4 20c2-8 6-12 16-14"/><path d="M15 4l5 2-2 5"/>',
  turbo: '<path d="M13 2L4 14h6l-1 8 11-12h-6z"/>',
};
const icon = (id: string) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square">${ICONS[id] ?? ICONS.target}</svg>`;

interface Row {
  label: HTMLElement;
  adjust: (dir: number) => void;
}

export interface RunStats {
  kills: number;
  shots: number;
  hits: number;
  time: number;
  damage: number;
  floors: number;
  score?: number;
}

export interface SummaryExtras {
  score: number;
  shards: number;
  grade: 'S' | 'A' | 'B' | 'C';
  isNewBest: boolean;
  canRevive: boolean;
  canDoubleShards: boolean;
  extracted?: boolean;
  riskMul?: number;
}

export class Screens {
  current: ScreenId | null = null;
  private els = new Map<ScreenId, HTMLElement>();
  private focus = 0;
  private back: ScreenId | null = null;
  private rows: Row[] = [];
  private padPrev: boolean[] = [];
  private padRepeat = 0;
  private shownAt = 0;
  private busyEl: HTMLElement;
  private toastEl: HTMLElement;
  private toastTimer = 0;
  onAct: (act: string) => void = () => {};
  onSettings: (s: Settings) => void = () => {};
  onSound: (name: string) => void = () => {};
  private implantPick: ((id: string) => void) | null = null;
  private modPickCb: ((id: ModId) => void) | null = null;

  constructor(
    private settings: Settings,
    titleArt: string,
    private readonly topdown = true,
  ) {
    this.add(
      'loading',
      `<div class="screen" id="loading">${WORD}<div class="bar panel"><i style="width:0%"></i></div><div class="what">INITIALIZING CORE</div></div>`,
    );
    this.add(
      'title',
      `<div class="screen" id="title">
        <div class="art" style="background-image:url('${titleArt}')"></div><div class="shade"></div><div class="grain"></div>
        <div class="title-top">
          <div class="stat-pill"><span class="k">SHARDS</span><b class="v" data-shards>0</b></div>
          <div class="stat-pill"><span class="k">BEST SCORE</span><b class="v" data-best-score>0</b></div>
          <div class="stat-pill"><span class="k">DEEPEST</span><b class="v" data-best-floor>B0</b></div>
          <div class="pill-btn daily-btn" data-act="daily"><span>DAILY DROP</span></div>
        </div>
        <div class="title-body">
          <div class="logo">${WORD}<div class="line">NINE SECTORS DEEP · ONE ROGUE CORE · UNLEASH OVERDRIVE</div></div>
          <div class="loadout-bar">
            <div class="seg-group" data-mode-group>
              <button type="button" class="seg" data-act="mode:descent">CORE DESCENT</button>
              <button type="button" class="seg" data-act="mode:blitz">OVERDRIVE BLITZ</button>
            </div>
            <div class="seg-group diff" data-diff-group>
              <button type="button" class="seg" data-act="diff:standard">STANDARD</button>
              <button type="button" class="seg" data-act="diff:veteran">VETERAN</button>
              <button type="button" class="seg" data-act="diff:chaos">CHAOS</button>
            </div>
          </div>
          <div class="suit-strip" data-suits></div>
          <div class="menu title-menu">
            ${btn('PLAY NOW', 'start', 'primary')}
            <div class="menu-sub">
              ${btn('ARMORY', 'armory')}
              ${btn('BADGES', 'achievements')}
              ${btn('SETTINGS', 'settings')}
              ${btn('HOW TO PLAY', 'howto')}
            </div>
          </div>
        </div>
      </div>`,
    );
    this.add(
      'armory',
      `<div class="screen" id="armory">
        <div class="eyebrow">PERMANENT SUIT UPGRADES</div>
        <h2 class="head">TACTICAL ARMORY</h2>
        <div class="armory-bar">
          <div class="stat-pill"><span class="k">CORE SHARDS</span><b class="v" data-armory-shards>0</b></div>
          <div class="pill-btn ad-pill" data-act="ad_shards"><span>+150 SHARDS · FREE SUPPLY (AD)</span></div>
        </div>
        <div class="armory-grid" data-armory-grid></div>
        <div class="menu">${btn('BACK', 'back')}</div>
      </div>`,
    );
    this.add(
      'achievements',
      `<div class="screen" id="achievements">
        <div class="eyebrow" data-ach-count>0 / 10 UNLOCKED</div>
        <h2 class="head">OPERATIVE BADGES</h2>
        <div class="ach-grid" data-ach-grid></div>
        <div class="menu">${btn('BACK', 'back')}</div>
      </div>`,
    );
    this.add(
      'pause',
      `<div class="screen" id="pause"><div class="eyebrow">SECTOR HELD</div><h2 class="head">PAUSED</h2>
        <div class="menu">${btn('RESUME', 'resume', 'primary')}${btn('SETTINGS', 'settings')}${btn('HOW TO PLAY', 'howto')}${btn('QUIT TO TITLE', 'quit')}</div></div>`,
    );
    this.add('settings', `<div class="screen" id="settings"><h2 class="head">SETTINGS</h2><div class="settings"></div><div class="store-row">${btn('REMOVE ADS · $4.99', 'remove_ads', 'primary')}${btn('RESTORE PURCHASE', 'restore_ads')}${btn('PRIVACY OPTIONS', 'privacy_options')}</div><div class="menu">${btn('BACK', 'back')}</div></div>`);
    const controls = this.topdown
      ? `<span>TOUCH</span><span>Left thumb: move. Right thumb: drag to aim and fire.</span>
          <span></span><span>ROLL dodges · ARC, FLARE &amp; OD trigger tech · tap ammo panel to reload, chips to swap guns</span>
          <span class="kb">KEYBOARD</span><span class="kb">WASD / Arrows move · mouse aim · left click fire · Shift, Space or right click roll</span>
          <span class="kb"></span><span class="kb">Q arc pulse · E thermite flare · F overdrive · R reload · 1–4 or wheel swap · P pause</span>
          <span class="kb">GAMEPAD</span><span class="kb">Left stick move · right stick aim · RT fire · A or LT roll · X reload · Y swap</span>
          <span class="kb"></span><span class="kb">LB arc · RB flare · B overdrive · Start pause</span>`
      : `<span>TOUCH</span><span>Left thumb: move. Right side: drag to look. FIRE: hold to shoot.</span>
          <span></span><span>ROLL dodges · ARC, FLARE &amp; OD trigger tech</span>
          <span class="kb">KEYBOARD</span><span class="kb">WASD / Arrows move · mouse look · click fire · Shift or Space roll · P pause</span>`;
    this.add(
      'howto',
      `<div class="screen" id="howto"><h2 class="head">HOW TO PLAY</h2>
        <div class="howto">
          ${controls}
          <span>COMBAT</span><span>Hostile plasma rounds are bright and readable — weave through gaps or roll straight through invulnerable.</span>
          <span></span><span>Pillars block fire from both sides. Crates &amp; server racks break under fire; red fuel drums detonate.</span>
          <span>TECH SKILLS</span><span>ARC PULSE chains high-voltage lightning across packs. THERMITE FLARE ignites the floor.</span>
          <span></span><span>Eliminations charge OVERDRIVE. Trigger it to erase every projectile on screen and fry up to 8+ targets.</span>
          <span>ARMORY &amp; SUITS</span><span>Earn Core Shards every run to unlock permanent Armory upgrades and 3 Tactical Suits.</span>
          <span>SECTORS</span><span>9 procedural sectors with unique hazards: flooded conduits, live transit rails, cryo pods &amp; core vents.</span>
          <span></span><span>Overmind guardians await on B3, B6, and B9. Pick a cybernetic implant between every floor.</span>
        </div>
        <div class="menu">${btn('BACK', 'back')}</div></div>`,
    );
    this.add(
      'implant',
      `<div class="screen" id="implant"><div class="eyebrow what"></div><h2 class="head">INSTALL IMPLANT</h2>
        <div class="cards"></div></div>`,
    );
    this.add(
      'modpick',
      `<div class="screen" id="modpick"><div class="eyebrow what">COMBAT LEVEL UP!</div><h2 class="head">CHOOSE OVERCLOCK MOD</h2>
        <div class="cards"></div></div>`,
    );
    this.add(
      'dead',
      `<div class="screen" id="dead">
        <div class="eyebrow red">OPERATIVE DOWN</div>
        <h2 class="head big red">SIGNAL LOST</h2>
        <div class="summary-top" data-dead-top></div>
        <div class="stats"></div>
        <div class="menu summary-menu" data-dead-menu></div>
      </div>`,
    );
    this.add(
      'won',
      `<div class="screen" id="won">
        <div class="eyebrow">B9 · THE VOLT CORE</div>
        <h2 class="head big">CORE SILENCED</h2>
        <div class="summary-top" data-won-top></div>
        <div class="stats"></div>
        <div class="menu summary-menu" data-won-menu></div>
      </div>`,
    );

    this.busyEl = h(`<div class="ad-busy"><div class="spinner"></div><span class="busy-txt">LOADING AD...</span></div>`);
    document.body.appendChild(this.busyEl);

    this.toastEl = h(`<div class="ach-toast"><div class="toast-k">BADGE UNLOCKED</div><div class="toast-t"></div><div class="toast-s"></div></div>`);
    document.body.appendChild(this.toastEl);

    this.buildSettings();

    window.addEventListener('keydown', (e) => {
      if (!this.current || this.current === 'loading' || this.busyEl.classList.contains('on')) return;
      const k = e.code;
      if (k === 'ArrowDown' || k === 'KeyS') this.move(1, 0);
      else if (k === 'ArrowUp' || k === 'KeyW') this.move(-1, 0);
      else if (k === 'ArrowLeft' || k === 'KeyA') this.move(0, -1);
      else if (k === 'ArrowRight' || k === 'KeyD') this.move(0, 1);
      else if (k === 'Enter' || k === 'Space' || k === 'NumpadEnter') this.activate();
      else if (k === 'Escape' || k === 'Backspace' || k === 'KeyP') this.cancel();
      else if ((this.current === 'implant' || this.current === 'modpick') && /^Digit[1-3]$/.test(k)) this.pickCard(Number(k.slice(5)) - 1);
      else return;
      e.preventDefault();
    });
  }

  private add(id: ScreenId, html: string) {
    const el = h(html);
    document.body.appendChild(el);
    this.els.set(id, el);
    el.addEventListener('click', (e) => {
      if (this.busyEl.classList.contains('on')) return;
      const b = (e.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
      if (!b || !el.contains(b)) return;
      this.choose(b);
    });
    el.addEventListener('pointermove', (e) => {
      const b = (e.target as HTMLElement).closest('.btn, .card') as HTMLElement | null;
      if (!b) return;
      const i = this.items().indexOf(b);
      if (i >= 0 && i !== this.focus) {
        this.focus = i;
        this.paint();
      }
    });
  }

  setBusy(on: boolean, text = 'LOADING AD...') {
    this.busyEl.classList.toggle('on', on);
    (this.busyEl.querySelector('.busy-txt') as HTMLElement).textContent = text;
  }

  toast(title: string, sub: string, kind = 'BADGE UNLOCKED') {
    (this.toastEl.querySelector('.toast-k') as HTMLElement).textContent = kind;
    (this.toastEl.querySelector('.toast-t') as HTMLElement).textContent = title;
    (this.toastEl.querySelector('.toast-s') as HTMLElement).textContent = sub;
    this.toastEl.classList.add('on');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('on'), 3400);
  }

  refreshTitle() {
    const el = this.get('title');
    const p = profile.data;
    (el.querySelector('[data-shards]') as HTMLElement).textContent = String(p.shards);
    (el.querySelector('[data-best-score]') as HTMLElement).textContent = p.bestScore.toLocaleString();
    (el.querySelector('[data-best-floor]') as HTMLElement).textContent = p.bestFloor ? `B${p.bestFloor}` : '—';

    const daily = el.querySelector('.daily-btn') as HTMLElement;
    if (profile.canClaimDaily()) {
      const next = profile.nextDailyReward();
      daily.classList.add('ready');
      daily.classList.remove('claimed');
      daily.innerHTML = `<span>DAILY DAY ${next.day} · +${next.amount}</span>`;
    } else {
      daily.classList.remove('ready');
      daily.classList.add('claimed');
      daily.innerHTML = `<span>DAILY CLAIMED ✓</span>`;
    }

    el.querySelectorAll<HTMLElement>('[data-mode-group] .seg').forEach((b) => {
      const m = b.dataset.act?.split(':')[1] as GameMode;
      b.classList.toggle('on', m === p.mode);
    });
    el.querySelectorAll<HTMLElement>('[data-diff-group] .seg').forEach((b) => {
      const d = b.dataset.act?.split(':')[1] as Difficulty;
      b.classList.toggle('on', d === p.difficulty);
    });

    const strip = el.querySelector('[data-suits]') as HTMLElement;
    strip.innerHTML = SUITS.map((s) => {
      const owned = p.unlockedSuits.includes(s.id);
      const active = p.suit === s.id;
      const afford = p.shards >= s.cost;
      const status = active ? 'EQUIPPED' : owned ? 'SELECT' : `${s.cost} SHARDS`;
      return `<div class="suit-card${active ? ' active' : ''}${!owned ? ' locked' : ''}${!owned && afford ? ' buyable' : ''}" style="--sa:${s.accent}" data-act="suit:${s.id}">
        <div class="sc-top"><span class="sc-dot"></span><span class="sc-nm">${s.name}</span><span class="sc-st">${status}</span></div>
        <div class="sc-desc">${s.desc}</div>
      </div>`;
    }).join('');
  }

  refreshArmory() {
    const el = this.get('armory');
    const p = profile.data;
    (el.querySelector('[data-armory-shards]') as HTMLElement).textContent = String(p.shards);
    const grid = el.querySelector('[data-armory-grid]') as HTMLElement;
    grid.innerHTML = UPGRADES.map((u) => {
      const rank = p.upgrades[u.id] ?? 0;
      const maxed = rank >= u.maxRank;
      const cost = profile.upgradeCost(u.id);
      const canBuy = !maxed && p.shards >= cost;
      const pips = Array.from({ length: u.maxRank }, (_, i) => `<i class="${i < rank ? 'on' : ''}"></i>`).join('');
      return `<div class="arm-card${maxed ? ' maxed' : ''}${canBuy ? ' can' : ''}" data-act="buy:${u.id}">
        <div class="arm-hd"><span class="arm-nm">${u.name}</span><span class="arm-rk">MK ${rank}/${u.maxRank}</span></div>
        <div class="arm-pips">${pips}</div>
        <div class="arm-desc">${u.desc}</div>
        <div class="arm-ft"><span class="arm-cur">${rank > 0 ? u.perRankLabel(rank) : 'BASE'}</span><span class="arm-cost">${maxed ? 'MAXED' : `${cost} SHARDS`}</span></div>
      </div>`;
    }).join('');
  }

  refreshAchievements() {
    const el = this.get('achievements');
    const got = profile.data.achievements;
    (el.querySelector('[data-ach-count]') as HTMLElement).textContent = `${got.length} / ${ACHIEVEMENTS.length} UNLOCKED`;
    const grid = el.querySelector('[data-ach-grid]') as HTMLElement;
    grid.innerHTML = ACHIEVEMENTS.map((a) => {
      const ok = got.includes(a.id);
      return `<div class="ach-card${ok ? ' done' : ''}">
        <div class="ach-hd"><span class="ach-nm">${a.name}</span><span class="ach-rw">${ok ? 'UNLOCKED ✓' : `+${a.reward} SHARDS`}</span></div>
        <div class="ach-desc">${a.desc}</div>
      </div>`;
    }).join('');
  }

  get(id: ScreenId) {
    return this.els.get(id)!;
  }

  show(id: ScreenId | null, back: ScreenId | null = null) {
    if (id === 'title') this.refreshTitle();
    if (id === 'armory') this.refreshArmory();
    if (id === 'achievements') this.refreshAchievements();
    for (const [k, el] of this.els) el.classList.toggle('on', k === id);
    this.current = id;
    this.back = back;
    this.focus = 0;
    this.shownAt = performance.now();
    this.paint();
  }

  loading(p: number, what: string) {
    const el = this.get('loading');
    (el.querySelector('.bar i') as HTMLElement).style.width = `${Math.round(p * 100)}%`;
    (el.querySelector('.what') as HTMLElement).textContent = what;
  }

  implant(choices: ImplantDef[], levels: Record<string, number>, floor: number, pick: (id: string) => void) {
    const el = this.get('implant');
    (el.querySelector('.what') as HTMLElement).textContent = `BEFORE SECTOR B${floor}`;
    const cards = el.querySelector('.cards') as HTMLElement;
    cards.innerHTML = '';
    choices.forEach((c, i) => {
      const lv = levels[c.id] ?? 0;
      const card = h(
        `<div class="card" data-act="implant:${c.id}"><span class="key">${i + 1}</span>${icon(c.id)}<span class="nm">${c.name}</span><span class="tx">${c.text}</span><span class="lv">${lv ? `MK ${lv} → MK ${lv + 1}` : 'NEW'}</span></div>`,
      );
      cards.appendChild(card);
    });
    this.implantPick = pick;
    this.show('implant');
  }

  modpick(choices: OverclockMod[], ranks: Record<ModId, number>, level: number, pick: (id: ModId) => void) {
    const el = this.get('modpick');
    (el.querySelector('.what') as HTMLElement).textContent = `COMBAT LEVEL ${level}  ·  INSTANT OVERCLOCK`;
    const cards = el.querySelector('.cards') as HTMLElement;
    cards.innerHTML = '';
    choices.forEach((c, i) => {
      const lv = ranks[c.id] ?? 0;
      const card = h(
        `<div class="card mod-card" data-act="mod:${c.id}"><span class="key">${i + 1}</span>${icon(c.id)}<span class="mod-tag">${c.tag}</span><span class="nm">${c.name}</span><span class="tx">${c.text}</span><span class="lv">${lv ? `RANK ${lv} → ${lv + 1}/${c.maxRank}` : `NEW · MAX ${c.maxRank}`}</span></div>`,
      );
      cards.appendChild(card);
    });
    this.modPickCb = pick;
    this.show('modpick');
  }

  stats(id: 'dead' | 'won', s: RunStats, extra: SummaryExtras) {
    const scr = this.get(id);
    if (id === 'won') {
      (scr.querySelector('.eyebrow') as HTMLElement).textContent = extra.extracted ? `SECTOR B${s.floors} · SAFE EXTRACTION` : 'B9 · THE VOLT CORE';
      (scr.querySelector('.head') as HTMLElement).textContent = extra.extracted ? 'EXTRACTION COMPLETE' : 'CORE SILENCED';
    }
    const top = scr.querySelector(`[data-${id}-top]`) as HTMLElement;
    top.innerHTML = `
      <div class="grade-badge g-${extra.grade.toLowerCase()}">${extra.grade}</div>
      <div class="sum-meta">
        <div class="sum-score">${extra.score.toLocaleString()} PTS ${extra.isNewBest ? '<em class="new-best">NEW BEST!</em>' : ''}</div>
        <div class="sum-shards">+${extra.shards} CORE SHARDS EARNED${extra.riskMul && extra.riskMul > 1 ? ` (×${extra.riskMul.toFixed(1)} RISK)` : ''}</div>
      </div>
    `;

    const el = scr.querySelector('.stats') as HTMLElement;
    const m = Math.floor(s.time / 60);
    const sec = Math.floor(s.time % 60);
    const acc = s.shots ? Math.round((s.hits / s.shots) * 100) : 0;
    const rows: [string, string][] = [
      ['DEEPEST SECTOR', `B${s.floors}`],
      ['HOSTILES DOWN', String(s.kills)],
      ['ACCURACY', `${acc}%`],
      ['DAMAGE TAKEN', String(Math.round(s.damage))],
      ['TIME', `${m}:${String(sec).padStart(2, '0')}`],
    ];
    el.innerHTML = rows.map(([a, b]) => `<span>${a}</span><span>${b}</span>`).join('');

    const menu = scr.querySelector(`[data-${id}-menu]`) as HTMLElement;
    const parts: string[] = [];
    if (id === 'dead' && extra.canRevive) parts.push(btn('SECOND CHANCE · REVIVE (AD)', 'revive', 'reward'));
    if (extra.canDoubleShards) parts.push(btn(`CLAIM 2× SHARDS (+${extra.shards}) (AD)`, 'double_shards', 'reward'));
    if (id === 'dead') parts.push(btn('RETRY THIS FLOOR', 'retry', 'primary'));
    parts.push(btn('NEW DESCENT', 'new', id === 'won' ? 'primary' : ''));
    parts.push(btn('ARMORY', 'armory_over'));
    parts.push(btn('TITLE', 'title'));
    menu.innerHTML = parts.join('');
    this.paint();
  }

  poll(dt: number) {
    if (this.busyEl.classList.contains('on')) return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp: Gamepad | null = null;
    for (const p of pads) if (p && p.connected) gp = p;
    if (!gp) return;
    if (!this.current || this.current === 'loading') {
      this.padPrev = gp.buttons.map((x) => x.pressed);
      return;
    }
    const b = (i: number) => !!gp!.buttons[i]?.pressed;
    const edge = (i: number) => b(i) && !this.padPrev[i];
    const ly = gp.axes[1] ?? 0;
    const lx = gp.axes[0] ?? 0;
    const up = b(12) || ly < -0.6;
    const down = b(13) || ly > 0.6;
    const left = b(14) || lx < -0.6;
    const right = b(15) || lx > 0.6;
    this.padRepeat -= dt;
    if ((up || down || left || right) && this.padRepeat <= 0) {
      this.padRepeat = this.padRepeat < -0.5 ? 0.28 : 0.16;
      if (up) this.move(-1, 0);
      else if (down) this.move(1, 0);
      else if (left) this.move(0, -1);
      else this.move(0, 1);
    }
    if (!(up || down || left || right)) this.padRepeat = -1;
    if (edge(0)) this.activate();
    if (edge(1)) this.cancel();
    if (edge(9) && this.current === 'pause') this.onAct('resume');
    this.padPrev = gp.buttons.map((x) => x.pressed);
  }

  private items(): HTMLElement[] {
    if (!this.current) return [];
    const el = this.get(this.current);
    const list: HTMLElement[] = [];
    if (this.current === 'settings') for (const r of this.rows) list.push(r.label);
    list.push(...(Array.from(el.querySelectorAll('.btn, .card')) as HTMLElement[]));
    return list;
  }

  private paint() {
    const items = this.items();
    if (!this.current) return;
    const el = this.get(this.current);
    for (const x of Array.from(el.querySelectorAll('.focus'))) x.classList.remove('focus');
    const f = items[this.focus];
    if (f) f.classList.add('focus');
  }

  private move(dy: number, dx: number) {
    const items = this.items();
    if (!items.length) return;
    if (this.current === 'implant' || this.current === 'modpick') {
      const d = dx || dy;
      this.focus = (this.focus + d + items.length) % items.length;
    } else if (dx && this.current === 'settings' && this.focus < this.rows.length) {
      this.rows[this.focus].adjust(dx);
      return;
    } else if (dy) {
      this.focus = (this.focus + dy + items.length) % items.length;
    } else return;
    this.onSound('ui_tap');
    this.paint();
  }

  private activate() {
    if (performance.now() - this.shownAt < 250) return;
    const items = this.items();
    const f = items[this.focus];
    if (!f) return;
    if (this.current === 'settings' && this.focus < this.rows.length) {
      this.rows[this.focus].adjust(1);
      return;
    }
    this.choose(f);
  }

  private cancel() {
    if (performance.now() - this.shownAt < 250) return;
    if (this.current === 'settings' || this.current === 'howto' || this.current === 'armory' || this.current === 'achievements') this.onAct('back');
    else if (this.current === 'pause') this.onAct('resume');
  }

  private pickCard(i: number) {
    const cards = this.items();
    if (cards[i]) this.choose(cards[i]);
  }

  private choose(b: HTMLElement) {
    const act = b.dataset.act;
    if (!act) return;
    this.onSound('ui_ok');
    if (act.startsWith('implant:')) {
      const pick = this.implantPick;
      this.implantPick = null;
      if (pick) pick(act.slice(8));
      return;
    }
    if (act.startsWith('mod:')) {
      const pick = this.modPickCb;
      this.modPickCb = null;
      if (pick) pick(act.slice(4) as ModId);
      return;
    }
    if (act.startsWith('mode:')) {
      profile.data.mode = act.slice(5) as GameMode;
      profile.save();
      this.refreshTitle();
      return;
    }
    if (act.startsWith('diff:')) {
      profile.data.difficulty = act.slice(5) as Difficulty;
      profile.save();
      this.refreshTitle();
      return;
    }
    if (act.startsWith('suit:')) {
      const id = act.slice(5) as SuitId;
      const res = profile.selectOrBuySuit(id);
      if (res === 'locked') this.toast('INSUFFICIENT SHARDS', 'Earn more Core Shards in combat or Armory supply.', 'SUIT LOCKED');
      else if (res === 'unlocked') this.toast('SUIT UNLOCKED', `${SUITS.find((s) => s.id === id)?.name} equipped!`, 'NEW LOADOUT');
      this.refreshTitle();
      return;
    }
    if (act.startsWith('buy:')) {
      const id = act.slice(4) as UpgradeId;
      if (!profile.buyUpgrade(id)) {
        const u = UPGRADES.find((x) => x.id === id)!;
        if ((profile.data.upgrades[id] ?? 0) >= u.maxRank) this.toast(u.name, 'Already at maximum rank.', 'MAXED OUT');
        else this.toast('NEED MORE SHARDS', 'Complete sectors or claim free supply.', 'ARMORY');
      } else {
        this.onSound('implant');
      }
      this.refreshArmory();
      return;
    }
    this.onAct(act);
  }

  get backTo() {
    return this.back;
  }

  private buildSettings() {
    const grid = this.get('settings').querySelector('.settings') as HTMLElement;
    const s = this.settings;
    const save = () => {
      saveSettings(s);
      this.onSettings(s);
    };
    const range = (label: string, key: 'sens' | 'touchSens' | 'padSens' | 'music' | 'sfx' | 'voice', min: number, max: number, step: number, fmt: (v: number) => string) => {
      const lab = h(`<label>${label}</label>`);
      const inp = h(`<input type="range" min="${min}" max="${max}" step="${step}">`) as HTMLInputElement;
      const val = h(`<span class="val"></span>`);
      inp.value = String(s[key]);
      val.textContent = fmt(s[key]);
      inp.addEventListener('input', () => {
        s[key] = Number(inp.value);
        val.textContent = fmt(s[key]);
        save();
      });
      grid.append(lab, inp, val);
      this.rows.push({
        label: lab,
        adjust: (d) => {
          s[key] = Math.min(max, Math.max(min, Math.round((s[key] + d * step) / step) * step));
          inp.value = String(s[key]);
          val.textContent = fmt(s[key]);
          save();
        },
      });
    };
    const toggle = (label: string, key: 'invertY' | 'assist' | 'autoFire') => {
      const lab = h(`<label>${label}</label>`);
      const inp = h(`<input type="checkbox">`) as HTMLInputElement;
      const val = h(`<span class="val"></span>`);
      const show = () => {
        inp.checked = s[key];
        val.textContent = s[key] ? 'ON' : 'OFF';
      };
      show();
      inp.addEventListener('change', () => {
        s[key] = inp.checked;
        show();
        save();
      });
      const wrap = h(`<div></div>`);
      wrap.appendChild(inp);
      grid.append(lab, wrap, val);
      this.rows.push({
        label: lab,
        adjust: () => {
          s[key] = !s[key];
          show();
          save();
        },
      });
    };
    const pct = (v: number) => `${Math.round(v * 100)}%`;
    const mul = (v: number) => `${v.toFixed(2)}×`;
    if (!this.topdown) {
      range('LOOK · MOUSE', 'sens', 0.2, 3, 0.05, mul);
      range('LOOK · TOUCH', 'touchSens', 0.3, 2.5, 0.05, mul);
      range('LOOK · GAMEPAD', 'padSens', 0.3, 2.5, 0.05, mul);
      toggle('INVERT LOOK', 'invertY');
    }
    toggle('AIM HELP · TOUCH & PAD', 'assist');
    if (!this.topdown) toggle('AUTO-FIRE ON TARGET · TOUCH', 'autoFire');
    {
      const lab = h(`<label>PICTURE</label>`);
      const sel = h(`<select><option value="auto">AUTO</option><option value="low">FAST</option><option value="high">SHARP</option></select>`) as HTMLSelectElement;
      const val = h(`<span class="val"></span>`);
      const opts: Settings['quality'][] = ['auto', 'low', 'high'];
      sel.value = s.quality;
      sel.addEventListener('change', () => {
        s.quality = sel.value as Settings['quality'];
        save();
      });
      grid.append(lab, sel, val);
      this.rows.push({
        label: lab,
        adjust: (d) => {
          const i = (opts.indexOf(s.quality) + d + opts.length) % opts.length;
          s.quality = opts[i];
          sel.value = s.quality;
          save();
        },
      });
    }
    range('AMBIENCE', 'music', 0, 1, 0.05, pct);
    range('EFFECTS', 'sfx', 0, 1, 0.05, pct);
    range('RADIO', 'voice', 0, 1, 0.05, pct);
  }
}
