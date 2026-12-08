import table from '../data/sounds.json';
import { VoltSynth } from './synth';

type Entry = { n?: number; gain?: number };
const SFX = table.sfx as Record<string, Entry>;

export const BIG: Record<string, number> = {
  explode_small: 0.72,
  explode_big: 0.5,
  boom: 0.55,
  thunder: 0.6,
  quake: 0.45,
  pyre: 0.7,
  boss_die: 0.4,
};
export const SOLO: Record<string, number> = {
  overdrive: 0.3,
  counter: 0.5,
};
export const SOLO_HOLD = 0.45;
export const SOLO_TC = 0.3;
export const VERB_SEND = 0.12;
export const VERB_SEND_BIG = 0.18;

interface AmbienceProfile {
  freq: number;
  q: number;
  gain: number;
  lfoRate: number;
  lfoDepth: number;
}

/** Pure non-musical subterranean environmental soundscape profiles (air, vents, reactor hum). */
const AMBIENCE: Record<string, AmbienceProfile> = {
  title: { freq: 145, q: 0.85, gain: 0.18, lfoRate: 0.11, lfoDepth: 32 },
  market: { freq: 210, q: 0.7, gain: 0.2, lfoRate: 0.16, lfoDepth: 48 },
  transit: { freq: 175, q: 0.9, gain: 0.22, lfoRate: 0.14, lfoDepth: 42 },
  servers: { freq: 280, q: 1.2, gain: 0.18, lfoRate: 0.22, lfoDepth: 35 },
  hydro: { freq: 240, q: 0.75, gain: 0.21, lfoRate: 0.13, lfoDepth: 55 },
  labs: { freq: 195, q: 1.0, gain: 0.18, lfoRate: 0.12, lfoDepth: 30 },
  core: { freq: 130, q: 1.1, gain: 0.26, lfoRate: 0.2, lfoDepth: 45 },
  boss: { freq: 115, q: 1.35, gain: 0.3, lfoRate: 0.32, lfoDepth: 52 },
  lift: { freq: 160, q: 0.9, gain: 0.2, lfoRate: 0.25, lfoDepth: 40 },
};

export class AudioEngine {
  ctx: AudioContext | null = null;
  private synth: VoltSynth | null = null;
  private master!: GainNode;
  private sfxBus!: GainNode;
  private bigBus!: GainNode;
  private duckGain!: GainNode;
  private bigDuck!: GainNode;
  private soloBus!: GainNode;
  private soloEnd = 0;
  private nearBus!: GainNode;
  private stunSfx!: BiquadFilterNode;
  private stunAmb!: BiquadFilterNode;
  private ambBus!: GainNode;
  private ambFilter: BiquadFilterNode | null = null;
  private ambGain: GainNode | null = null;
  private ambLfo: OscillatorNode | null = null;
  private ambLfoGain: GainNode | null = null;
  private ambName = '';
  private radioOut!: GainNode;
  private ducked = false;
  private platformMuted = false;
  private adMuted = false;
  private speakEnd = 0;
  private voiceCount = 0;
  listener = { x: 0, z: 0, yaw: 0 };
  occluded: (x: number, z: number) => boolean = () => false;
  volMusic = 0.55;
  volSfx = 1;
  volVoice = 0.95;

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC({ latencyHint: 'interactive' });
      const c = this.ctx;
      this.synth = new VoltSynth(c);
      this.master = c.createGain();
      this.master.connect(c.destination);
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 8;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.2;
      comp.connect(this.master);
      const stun = () => {
        const f = c.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 20000;
        f.Q.value = 0.5;
        return f;
      };
      this.stunSfx = stun();
      this.stunSfx.connect(comp);
      this.stunAmb = stun();
      this.stunAmb.connect(this.master);
      this.sfxBus = c.createGain();
      this.duckGain = c.createGain();
      this.sfxBus.connect(this.duckGain);
      this.duckGain.connect(this.stunSfx);
      this.bigBus = c.createGain();
      this.bigDuck = c.createGain();
      this.bigBus.connect(this.bigDuck);
      this.bigDuck.connect(this.stunSfx);
      this.soloBus = c.createGain();
      this.soloBus.connect(this.stunSfx);
      const verb = c.createConvolver();
      verb.buffer = roomImpulse(c);
      verb.connect(this.stunSfx);
      const send = (from: AudioNode, k: number) => {
        const g = c.createGain();
        g.gain.value = k;
        from.connect(g);
        g.connect(verb);
      };
      send(this.duckGain, VERB_SEND);
      send(this.bigDuck, VERB_SEND_BIG);
      send(this.soloBus, VERB_SEND_BIG);
      this.nearBus = c.createGain();
      this.nearBus.connect(comp);
      this.ambBus = c.createGain();
      this.ambBus.connect(this.stunAmb);
      this.initAmbienceNodes(c);
      this.radioOut = c.createGain();
      this.radioOut.connect(comp);
      this.setVolumes(this.volMusic, this.volSfx, this.volVoice);
      this.applyMasterMute();
    }
    if (this.ctx.state === 'suspended' && !this.adMuted) void this.ctx.resume();
  }

  private initAmbienceNodes(c: AudioContext) {
    const len = c.sampleRate * 4;
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.025 * white) / 1.025;
        d[i] = last * 3.2;
      }
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 160;
    filter.Q.value = 0.9;

    const lfo = c.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;
    const lfoGain = c.createGain();
    lfoGain.gain.value = 35;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = c.createGain();
    gain.gain.value = 0;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambBus);
    src.start();
    lfo.start();

    this.ambFilter = filter;
    this.ambGain = gain;
    this.ambLfo = lfo;
    this.ambLfoGain = lfoGain;
  }

  setPlatformMuted(muted: boolean) {
    this.platformMuted = muted;
    this.applyMasterMute();
  }

  setAdMuted(muted: boolean) {
    this.adMuted = muted;
    this.applyMasterMute();
    if (this.ctx) {
      if (muted) void this.ctx.suspend();
      else if (!document.hidden) void this.ctx.resume();
    }
  }

  private applyMasterMute() {
    if (!this.ctx || !this.master) return;
    const muted = this.platformMuted || this.adMuted;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(muted ? 0 : 1, now, 0.03);
  }

  setVolumes(music: number, sfx: number, voice = this.volVoice) {
    this.volMusic = music;
    this.volSfx = sfx;
    this.volVoice = voice;
    if (!this.ctx) return;
    this.ambienceLevel(0.08);
    this.sfxBus.gain.value = sfx;
    this.bigBus.gain.value = sfx;
    this.soloBus.gain.value = sfx;
    this.nearBus.gain.value = sfx;
    this.radioOut.gain.value = 0.9 * voice;
  }

  preloadVoices(_names: string[]) {
    // Procedural tactical radio comms require zero external MP3 downloads
  }

  /** Plays an original encrypted tactical radio squelch + telemetry pulse */
  async radio(_name: string): Promise<number> {
    return this.blip();
  }

  async blip(): Promise<number> {
    const c = this.ctx;
    if (c && c.state === 'running' && !this.platformMuted && !this.adMuted) {
      const now = c.currentTime;
      this.squelch(now, 0.055);
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(1420, now + 0.05);
      o.frequency.setValueAtTime(1780, now + 0.1);
      const g = c.createGain();
      g.gain.setValueAtTime(0.06, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      o.connect(g);
      g.connect(this.radioOut);
      o.start(now + 0.05);
      o.stop(now + 0.17);
      this.squelch(now + 0.18, 0.04);
    }
    return 0;
  }

  stopRadio() {
    this.speakEnd = 0;
  }

  private squelch(at: number, len: number) {
    const c = this.ctx!;
    const n = Math.max(1, Math.floor(c.sampleRate * len));
    const b = c.createBuffer(1, n, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const k = 1 - i / n;
      d[i] = (Math.random() * 2 - 1) * k * k;
    }
    const s = c.createBufferSource();
    s.buffer = b;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2600;
    bp.Q.value = 0.9;
    const g = c.createGain();
    g.gain.value = 0.09;
    s.connect(bp);
    bp.connect(g);
    g.connect(this.radioOut);
    s.start(at);
  }

  suspend(on: boolean) {
    if (!this.ctx) return;
    if (on || this.adMuted) void this.ctx.suspend();
    else void this.ctx.resume();
  }

  near(name: string, vol = 1, rate = 1) {
    this.play(name, undefined, undefined, vol, rate, true);
  }

  stun(k: number) {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    const now = c.currentTime;
    const low = 20000 * Math.pow(600 / 20000, Math.min(1, k));
    for (const f of [this.stunSfx, this.stunAmb]) {
      f.frequency.cancelScheduledValues(now);
      f.frequency.setValueAtTime(Math.min(f.frequency.value, low), now);
      f.frequency.setTargetAtTime(20000, now + 0.08, 0.18 + 0.12 * k);
    }
  }

  play(name: string, x?: number, z?: number, vol = 1, rate = 1, near = false) {
    const c = this.ctx;
    if (!c || !this.synth || c.state !== 'running' || this.platformMuted || this.adMuted) return;
    if (this.voiceCount > 24) return;
    const e = SFX[name];
    let g = (e?.gain ?? 0.55) * vol;
    let pan = 0;
    let muffle = false;
    if (x !== undefined && z !== undefined) {
      const L = this.listener;
      const dx = x - L.x;
      const dz = z - L.z;
      const d = Math.hypot(dx, dz);
      if (d > 42) return;
      g *= 1 / (1 + Math.max(0, d - 3) * 0.16);
      if (d > 0.5) {
        const rx = Math.cos(L.yaw);
        const rz = -Math.sin(L.yaw);
        pan = ((dx * rx + dz * rz) / d) * Math.min(1, d / 4) * 0.75;
      }
      if (d > 4 && this.occluded(x, z)) {
        muffle = true;
        g *= 0.6;
      }
    }
    if (g < 0.015) return;
    const now = c.currentTime;
    const gain = c.createGain();
    gain.gain.value = g;
    let head: AudioNode = gain;
    if (muffle) {
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      lp.connect(gain);
      head = lp;
    }
    const big = BIG[name];
    const solo = SOLO[name];
    const bus = near ? this.nearBus : solo ? this.soloBus : big ? this.bigBus : this.sfxBus;
    if (pan !== 0 && c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = pan;
      gain.connect(p);
      p.connect(bus);
    } else gain.connect(bus);

    this.voiceCount++;
    setTimeout(() => {
      this.voiceCount = Math.max(0, this.voiceCount - 1);
    }, 350);

    this.synth.play(name, head, rate);

    if (solo && !near) {
      this.soloEnd = now + SOLO_HOLD;
      for (const d of [this.duckGain.gain, this.bigDuck.gain]) {
        d.cancelScheduledValues(now);
        d.setValueAtTime(d.value, now);
        d.linearRampToValueAtTime(Math.min(d.value, solo), now + 0.012);
        d.setTargetAtTime(1, this.soloEnd, SOLO_TC);
      }
    } else if (big && g > 0.12) {
      const d = this.duckGain.gain;
      const to = Math.min(d.value, 1 - (1 - big) * Math.min(1, g / 0.5));
      d.cancelScheduledValues(now);
      d.setValueAtTime(d.value, now);
      d.linearRampToValueAtTime(to, now + 0.012);
      d.setTargetAtTime(1, Math.max(now + 0.1, this.soloEnd), 0.22);
    }
  }

  setMusic(name: string, fade = 1.5) {
    const c = this.ctx;
    if (!c || !this.ambGain || !this.ambFilter || !this.ambLfo || !this.ambLfoGain) return;
    if (this.ambName === name) return;
    this.ambName = name;
    const now = c.currentTime;
    const tc = Math.max(0.15, fade / 3);
    if (!name) {
      this.ambGain.gain.cancelScheduledValues(now);
      this.ambGain.gain.setTargetAtTime(0, now, tc);
      return;
    }
    const p = AMBIENCE[name] ?? AMBIENCE.market;
    this.ambFilter.frequency.setTargetAtTime(p.freq, now, tc);
    this.ambFilter.Q.setTargetAtTime(p.q, now, tc);
    this.ambLfo.frequency.setTargetAtTime(p.lfoRate, now, tc);
    this.ambLfoGain.gain.setTargetAtTime(p.lfoDepth, now, tc);
    this.ambGain.gain.cancelScheduledValues(now);
    this.ambGain.gain.setTargetAtTime(p.gain, now, tc);
  }

  duck(on: boolean) {
    if (!this.ctx) return;
    this.ducked = on;
    this.ambienceLevel(0.4);
  }

  private ambienceLevel(tc: number) {
    const now = this.ctx!.currentTime;
    const g = this.ambBus.gain;
    const base = this.volMusic * (this.ducked ? 0.35 : 1);
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    if (now < this.speakEnd) {
      g.setTargetAtTime(base * 0.55, now, tc);
      g.setTargetAtTime(base, this.speakEnd + 0.25, 0.45);
    } else g.setTargetAtTime(base, now, tc);
  }
}

function roomImpulse(c: BaseAudioContext): AudioBuffer {
  const sr = c.sampleRate;
  const len = Math.floor(sr * 0.85);
  const pre = Math.floor(sr * 0.012);
  const b = c.createBuffer(2, len, sr);
  let seed = 11;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    let y = 0;
    let e = 0;
    for (let i = pre; i < len; i++) {
      const t = (i - pre) / sr;
      const a = 0.85 * Math.exp(-t / 0.2) + 0.08;
      y += a * (rnd() - y);
      d[i] = y * Math.exp(-t / 0.12);
      e += d[i] * d[i];
    }
    const k = 1 / Math.sqrt(e || 1);
    for (let i = 0; i < len; i++) d[i] *= k;
  }
  return b;
}
