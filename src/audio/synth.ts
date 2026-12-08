/**
 * 100% Original Procedural Sci-Fi Sound Synthesizer for VOLT CORE.
 * Generates punchy arcade gunshots, electric arcs, explosions, footsteps,
 * hitmarkers, and tactical radio squelches using pure Web Audio synthesis
 * (zero external MP3 assets, zero musical instruments, instant 0ms load).
 */

function makeNoiseBuffer(c: BaseAudioContext, seconds = 1.2): AudioBuffer {
  const len = Math.floor(c.sampleRate * seconds);
  const b = c.createBuffer(1, len, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

export class VoltSynth {
  private noise: AudioBuffer;

  constructor(private ctx: AudioContext) {
    this.noise = makeNoiseBuffer(ctx, 1.4);
  }

  private osc(
    out: AudioNode,
    type: OscillatorType,
    f0: number,
    f1: number,
    dur: number,
    gain: number,
    delay = 0,
  ) {
    const c = this.ctx;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f0), t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + Math.min(0.006, dur * 0.15));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private burst(
    out: AudioNode,
    dur: number,
    gain: number,
    filterType: BiquadFilterType,
    freq0: number,
    freq1: number,
    q = 1,
    delay = 0,
  ) {
    const c = this.ctx;
    const t = c.currentTime + delay;
    const s = c.createBufferSource();
    s.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = filterType;
    f.Q.value = q;
    f.frequency.setValueAtTime(Math.max(30, freq0), t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, freq1), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(out);
    const off = Math.random() * Math.max(0.01, this.noise.duration - dur - 0.05);
    s.start(t, off, dur + 0.02);
  }

  play(name: string, out: AudioNode, rate = 1) {
    const r = rate * (0.94 + Math.random() * 0.12);
    switch (name) {
      case 'hornet': // VIPER-9 crisp plasma sidearm
        this.osc(out, 'triangle', 760 * r, 145 * r, 0.095, 0.55);
        this.osc(out, 'sawtooth', 1420 * r, 320 * r, 0.05, 0.24);
        this.burst(out, 0.065, 0.32, 'bandpass', 2400 * r, 850, 1.2);
        return;

      case 'kestrel': // STORM SMG tight rapid kinetic pulse
        this.osc(out, 'square', 460 * r, 115 * r, 0.06, 0.36);
        this.burst(out, 0.048, 0.42, 'highpass', 1700 * r, 650, 0.8);
        return;

      case 'breaker': // SHATTER SG heavy cyber-shotgun blast
        this.osc(out, 'sawtooth', 240 * r, 42 * r, 0.22, 0.72);
        this.burst(out, 0.21, 0.75, 'lowpass', 2600 * r, 240, 0.7);
        this.burst(out, 0.09, 0.45, 'bandpass', 1400 * r, 420, 1.0);
        return;

      case 'lance': // RAIL LANCE high-voltage piercing railgun
        this.osc(out, 'sawtooth', 1900 * r, 95 * r, 0.34, 0.65);
        this.osc(out, 'sine', 420 * r, 55 * r, 0.36, 0.6);
        this.burst(out, 0.26, 0.55, 'bandpass', 3800 * r, 480, 1.6);
        return;

      case 'arc':
      case 'zap':
        this.osc(out, 'sawtooth', 1650 * r, 380 * r, 0.16, 0.42);
        this.osc(out, 'square', 2200 * r, 620 * r, 0.12, 0.24, 0.02);
        this.burst(out, 0.18, 0.48, 'bandpass', 4200 * r, 1300, 2.2);
        return;

      case 'overdrive':
        this.osc(out, 'sawtooth', 140, 960, 0.22, 0.55);
        this.osc(out, 'sawtooth', 1350, 68, 0.55, 0.7, 0.16);
        this.burst(out, 0.58, 0.68, 'bandpass', 3400, 220, 1.1, 0.12);
        return;

      case 'od_ready':
      case 'levelup':
      case 'implant':
        this.osc(out, 'sine', 520 * r, 780 * r, 0.12, 0.36);
        this.osc(out, 'triangle', 780 * r, 1180 * r, 0.16, 0.34, 0.09);
        this.osc(out, 'sine', 1180 * r, 1560 * r, 0.2, 0.28, 0.18);
        return;

      case 'counter': // VOLT COUNTER perfect dodge slow-mo chime + zap
        this.osc(out, 'sine', 1480, 520, 0.22, 0.5);
        this.osc(out, 'triangle', 880, 1760, 0.18, 0.38, 0.04);
        this.burst(out, 0.14, 0.35, 'highpass', 3200, 1200, 1.5);
        return;

      case 'flare_throw':
      case 'roll':
        this.burst(out, 0.14, 0.38, 'bandpass', 950 * r, 260, 0.9);
        this.osc(out, 'sine', 260 * r, 110 * r, 0.12, 0.26);
        return;

      case 'fire_burst':
      case 'pyre':
        this.burst(out, 0.34, 0.62, 'lowpass', 1500 * r, 180, 0.8);
        this.osc(out, 'sawtooth', 180 * r, 48, 0.26, 0.4);
        return;

      case 'explode_small':
        this.osc(out, 'sine', 170 * r, 38, 0.24, 0.65);
        this.burst(out, 0.26, 0.58, 'lowpass', 1600 * r, 180, 0.7);
        return;

      case 'explode_big':
      case 'boom':
      case 'quake':
      case 'boss_die':
        this.osc(out, 'sine', 135 * r, 28, 0.55, 0.85);
        this.osc(out, 'triangle', 95 * r, 24, 0.6, 0.5);
        this.burst(out, 0.58, 0.82, 'lowpass', 1200 * r, 110, 0.6);
        return;

      case 'thunder':
      case 'storm_charge':
        this.burst(out, 0.45, 0.65, 'bandpass', 900 * r, 160, 0.8);
        this.osc(out, 'sawtooth', 320 * r, 54, 0.38, 0.45);
        return;

      case 'hit_tick':
        this.osc(out, 'triangle', 1650 * r, 980 * r, 0.032, 0.32);
        return;

      case 'kill_confirm':
        this.osc(out, 'triangle', 920 * r, 1420 * r, 0.075, 0.42);
        this.osc(out, 'sine', 1420 * r, 1920 * r, 0.09, 0.3, 0.045);
        return;

      case 'hit_robot':
      case 'boss_hit':
        this.osc(out, 'square', 420 * r, 130 * r, 0.055, 0.34);
        this.burst(out, 0.045, 0.28, 'bandpass', 2200 * r, 700, 1.4);
        return;

      case 'hit_wall':
      case 'break_metal':
      case 'break_glass':
      case 'break_wood':
      case 'break_soft':
        this.burst(out, 0.08, 0.36, 'bandpass', 2800 * r, 550, 1.5);
        this.osc(out, 'triangle', 520 * r, 160 * r, 0.06, 0.22);
        return;

      case 'robot_die':
      case 'drone_die':
        this.osc(out, 'sawtooth', 420 * r, 62 * r, 0.26, 0.48);
        this.burst(out, 0.24, 0.45, 'lowpass', 1800 * r, 210, 0.8);
        return;

      case 'hurt':
      case 'hurt_armor':
      case 'hurt_heavy':
        this.osc(out, 'sawtooth', 195 * r, 58, 0.16, 0.58);
        this.burst(out, 0.12, 0.45, 'lowpass', 950, 180, 0.9);
        return;

      case 'pick_health':
      case 'pick_armor':
      case 'pick_ammo':
      case 'pick_weapon':
      case 'pick_power':
        this.osc(out, 'sine', 640 * r, 1080 * r, 0.1, 0.34);
        this.osc(out, 'triangle', 980 * r, 1480 * r, 0.11, 0.25, 0.055);
        return;

      case 'reload_mag':
      case 'reload_big':
      case 'reload_drum':
      case 'reload_cell':
      case 'swap':
      case 'empty':
        this.burst(out, 0.045, 0.28, 'highpass', 2200 * r, 900, 1.8);
        this.osc(out, 'square', 360 * r, 520 * r, 0.05, 0.18, 0.035);
        return;

      case 'step':
      case 'ox_step':
        this.burst(out, 0.045, name === 'ox_step' ? 0.42 : 0.16, 'lowpass', name === 'ox_step' ? 280 : 480, 90, 0.9);
        return;

      case 'splash':
        this.burst(out, 0.1, 0.24, 'bandpass', 1500 * r, 420, 0.7);
        return;

      case 'ui_tap':
        this.osc(out, 'sine', 840, 1020, 0.035, 0.22);
        return;

      case 'ui_ok':
        this.osc(out, 'sine', 760, 1280, 0.065, 0.3);
        return;

      case 'door_open':
      case 'door_shut':
      case 'lift':
      case 'lockdown':
      case 'clear':
        this.osc(out, 'sawtooth', name === 'clear' ? 420 : 180, name === 'clear' ? 880 : 95, 0.24, 0.38);
        this.burst(out, 0.22, 0.3, 'lowpass', 720, 180, 1.0);
        return;

      default: // Enemy shots, alerts, blinks, drones
        this.osc(out, 'sawtooth', 620 * r, 210 * r, 0.11, 0.34);
        this.burst(out, 0.075, 0.24, 'bandpass', 1900 * r, 600, 1.1);
        return;
    }
  }
}
