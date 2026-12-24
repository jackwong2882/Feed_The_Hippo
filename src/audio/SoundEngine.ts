import type { SfxKey } from '../types';

type BgmMode = 'zoo' | 'fever';

interface MelodyStep {
  lead?: number;
  bass?: number;
  perc?: 'rim' | 'shaker' | 'taiko' | 'taiko_soft' | 'kane' | 'clap';
  arp?: number;
  len?: number;
}

const NOTE_HZ = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  G6: 1567.98,
} as const;

// Cheerful bouncy zoo marimba loop (32 eighth-note steps ≈ 132 BPM)
const ZOO_PATTERN: readonly MelodyStep[] = [
  { lead: NOTE_HZ.C5, bass: NOTE_HZ.C3, perc: 'rim', len: 0.16 },
  { lead: NOTE_HZ.E5, perc: 'shaker', len: 0.12 },
  { lead: NOTE_HZ.G5, bass: NOTE_HZ.G3, perc: 'rim', len: 0.16 },
  { lead: NOTE_HZ.E5, perc: 'shaker', len: 0.12 },
  { lead: NOTE_HZ.A5, bass: NOTE_HZ.F3, perc: 'clap', len: 0.18 },
  { lead: NOTE_HZ.G5, perc: 'shaker', len: 0.12 },
  { lead: NOTE_HZ.E5, bass: NOTE_HZ.C3, perc: 'rim', len: 0.15 },
  { lead: NOTE_HZ.D5, perc: 'shaker', len: 0.12 },

  { lead: NOTE_HZ.F5, bass: NOTE_HZ.F3, perc: 'rim', len: 0.16 },
  { lead: NOTE_HZ.A5, perc: 'shaker', len: 0.12 },
  { lead: NOTE_HZ.G5, bass: NOTE_HZ.C3, perc: 'rim', len: 0.16 },
  { lead: NOTE_HZ.F5, perc: 'shaker', len: 0.12 },
  { lead: NOTE_HZ.E5, bass: NOTE_HZ.G3, perc: 'clap', len: 0.18 },
  { lead: NOTE_HZ.D5, perc: 'shaker', len: 0.12 },
  { lead: NOTE_HZ.C5, bass: NOTE_HZ.G3, perc: 'rim', len: 0.22 },
  { perc: 'shaker' },

  { lead: NOTE_HZ.E5, bass: NOTE_HZ.C3, perc: 'rim', len: 0.15 },
  { lead: NOTE_HZ.E5, perc: 'shaker', len: 0.11 },
  { lead: NOTE_HZ.G5, bass: NOTE_HZ.G3, perc: 'rim', len: 0.16 },
  { lead: NOTE_HZ.A5, perc: 'shaker', len: 0.14 },
  { lead: NOTE_HZ.G5, bass: NOTE_HZ.A3, perc: 'clap', len: 0.16 },
  { lead: NOTE_HZ.E5, perc: 'shaker', len: 0.12 },
  { lead: NOTE_HZ.D5, bass: NOTE_HZ.D3, perc: 'rim', len: 0.16 },
  { lead: NOTE_HZ.C5, perc: 'shaker', len: 0.12 },

  { lead: NOTE_HZ.D5, bass: NOTE_HZ.F3, perc: 'rim', len: 0.14 },
  { lead: NOTE_HZ.F5, perc: 'shaker', len: 0.12 },
  { lead: NOTE_HZ.G5, bass: NOTE_HZ.G3, perc: 'rim', len: 0.16 },
  { lead: NOTE_HZ.B5, perc: 'shaker', len: 0.13 },
  { lead: NOTE_HZ.C6, bass: NOTE_HZ.C3, perc: 'clap', len: 0.2 },
  { lead: NOTE_HZ.G5, perc: 'shaker', len: 0.12 },
  { lead: NOTE_HZ.C5, bass: NOTE_HZ.G3, perc: 'rim', len: 0.18 },
  { perc: 'clap' },
];

// Fast high-energy Japanese matsuri / pachinko rave loop (32 sixteenth-note steps ≈ 168 BPM)
const FEVER_PATTERN: readonly MelodyStep[] = [
  { lead: NOTE_HZ.D5, arp: NOTE_HZ.D6, bass: NOTE_HZ.D3, perc: 'taiko', len: 0.09 },
  { arp: NOTE_HZ.G6, perc: 'kane' },
  { lead: NOTE_HZ.E5, arp: NOTE_HZ.A5, perc: 'taiko_soft', len: 0.09 },
  { lead: NOTE_HZ.G5, arp: NOTE_HZ.D6, perc: 'kane', len: 0.09 },
  { lead: NOTE_HZ.A5, arp: NOTE_HZ.E6, bass: NOTE_HZ.G3, perc: 'taiko', len: 0.11 },
  { arp: NOTE_HZ.B5, perc: 'kane' },
  { lead: NOTE_HZ.B5, arp: NOTE_HZ.D6, perc: 'clap', len: 0.09 },
  { lead: NOTE_HZ.A5, arp: NOTE_HZ.A5, perc: 'taiko_soft', len: 0.09 },

  { lead: NOTE_HZ.D6, arp: NOTE_HZ.G6, bass: NOTE_HZ.D3, perc: 'taiko', len: 0.11 },
  { lead: NOTE_HZ.B5, arp: NOTE_HZ.D6, perc: 'kane', len: 0.08 },
  { lead: NOTE_HZ.A5, arp: NOTE_HZ.A5, bass: NOTE_HZ.A3, perc: 'taiko_soft', len: 0.09 },
  { lead: NOTE_HZ.G5, arp: NOTE_HZ.E6, perc: 'kane', len: 0.09 },
  { lead: NOTE_HZ.E5, arp: NOTE_HZ.B5, bass: NOTE_HZ.G3, perc: 'taiko', len: 0.09 },
  { lead: NOTE_HZ.G5, arp: NOTE_HZ.D6, perc: 'kane', len: 0.09 },
  { lead: NOTE_HZ.A5, arp: NOTE_HZ.G6, perc: 'clap', len: 0.11 },
  { arp: NOTE_HZ.E6, perc: 'taiko_soft' },

  { lead: NOTE_HZ.B5, arp: NOTE_HZ.E6, bass: NOTE_HZ.E3, perc: 'taiko', len: 0.09 },
  { lead: NOTE_HZ.D6, arp: NOTE_HZ.G6, perc: 'kane', len: 0.09 },
  { lead: NOTE_HZ.E6, arp: NOTE_HZ.B5, bass: NOTE_HZ.A3, perc: 'taiko_soft', len: 0.1 },
  { lead: NOTE_HZ.D6, arp: NOTE_HZ.E6, perc: 'kane', len: 0.08 },
  { lead: NOTE_HZ.B5, arp: NOTE_HZ.D6, bass: NOTE_HZ.G3, perc: 'taiko', len: 0.09 },
  { lead: NOTE_HZ.A5, arp: NOTE_HZ.A5, perc: 'kane', len: 0.09 },
  { lead: NOTE_HZ.G5, arp: NOTE_HZ.G6, perc: 'clap', len: 0.09 },
  { lead: NOTE_HZ.A5, arp: NOTE_HZ.E6, perc: 'taiko_soft', len: 0.09 },

  { lead: NOTE_HZ.D6, arp: NOTE_HZ.D6, bass: NOTE_HZ.D3, perc: 'taiko', len: 0.09 },
  { lead: NOTE_HZ.E6, arp: NOTE_HZ.E6, perc: 'kane', len: 0.09 },
  { lead: NOTE_HZ.D6, arp: NOTE_HZ.G6, bass: NOTE_HZ.A3, perc: 'taiko', len: 0.09 },
  { lead: NOTE_HZ.B5, arp: NOTE_HZ.B5, perc: 'taiko_soft', len: 0.09 },
  { lead: NOTE_HZ.A5, arp: NOTE_HZ.D6, bass: NOTE_HZ.G3, perc: 'clap', len: 0.09 },
  { lead: NOTE_HZ.B5, arp: NOTE_HZ.E6, perc: 'kane', len: 0.09 },
  { lead: NOTE_HZ.D6, arp: NOTE_HZ.G6, bass: NOTE_HZ.A3, perc: 'taiko', len: 0.14 },
  { lead: NOTE_HZ.G6, arp: NOTE_HZ.D6, perc: 'kane', len: 0.12 },
];

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private bgmMode: BgmMode | null = null;
  private bgmTimerId: number | null = null;
  private bgmStep = 0;
  private bgmNextNoteTime = 0;

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      if (this.bgmMode && this.bgmTimerId === null) {
        this.startScheduler(this.bgmMode);
      }
    } catch {
      // Headless or restricted browser environment: ignore safely.
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.9, now, 0.015);
    } catch {
      // Ignore Web Audio state errors.
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playSfx(key: SfxKey): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    try {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime + 0.004;
      switch (key) {
        case 'throw':
          this.sfxThrow(ctx, this.sfxGain, now);
          break;
        case 'chomp':
          this.sfxChomp(ctx, this.sfxGain, now);
          break;
        case 'hyoshigi':
          this.sfxHyoshigi(ctx, this.sfxGain, now);
          break;
        case 'chin':
          this.sfxChin(ctx, this.sfxGain, now);
          break;
        case 'boing':
          this.sfxBoing(ctx, this.sfxGain, now);
          break;
        case 'fire':
          this.sfxFire(ctx, this.sfxGain, now);
          break;
        case 'sour':
          this.sfxSour(ctx, this.sfxGain, now);
          break;
        case 'sparkle':
          this.sfxSparkle(ctx, this.sfxGain, now);
          break;
        case 'phone_panic':
          this.sfxPhonePanic(ctx, this.sfxGain, now);
          break;
        case 'bonk':
          this.sfxBonk(ctx, this.sfxGain, now);
          break;
        case 'pop':
          this.sfxPop(ctx, this.sfxGain, now);
          break;
        case 'siren':
          this.sfxSiren(ctx, this.sfxGain, now);
          break;
        case 'shield_ok':
          this.sfxShieldOk(ctx, this.sfxGain, now);
          break;
        case 'splat':
          this.sfxSplat(ctx, this.sfxGain, now);
          break;
        case 'fever':
          this.sfxFever(ctx, this.sfxGain, now);
          break;
        case 'stage_clear':
          this.sfxStageClear(ctx, this.sfxGain, now);
          break;
      }
    } catch {
      // Never allow audio failures to break gameplay.
    }
  }

  public startBgm(mode: BgmMode): void {
    if (this.bgmMode === mode && this.bgmTimerId !== null) {
      return;
    }
    this.stopBgm();
    this.bgmMode = mode;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      this.startScheduler(mode);
    } catch {
      // Ignore safely in restricted environments.
    }
  }

  public stopBgm(): void {
    this.bgmMode = null;
    if (this.bgmTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }
    if (this.bgmBus && this.ctx) {
      try {
        const oldBus = this.bgmBus;
        const now = this.ctx.currentTime;
        oldBus.gain.cancelScheduledValues(now);
        oldBus.gain.setTargetAtTime(0, now, 0.02);
        window.setTimeout(() => {
          try {
            oldBus.disconnect();
          } catch {
            // Already disconnected.
          }
        }, 120);
      } catch {
        // Ignore safely.
      }
      this.bgmBus = null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;

    const win = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioCtx = win.AudioContext ?? win.webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.9;
      master.connect(ctx.destination);

      const sfx = ctx.createGain();
      sfx.gain.value = 0.85;
      sfx.connect(master);

      this.ctx = ctx;
      this.masterGain = master;
      this.sfxGain = sfx;
      this.noiseBuffer = this.createNoiseBuffer(ctx, 1.5);
      return ctx;
    } catch {
      return null;
    }
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private startScheduler(mode: BgmMode): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || typeof window === 'undefined') return;

    const bus = ctx.createGain();
    bus.gain.value = mode === 'fever' ? 0.24 : 0.19;
    bus.connect(master);
    this.bgmBus = bus;

    this.bgmStep = 0;
    this.bgmNextNoteTime = ctx.currentTime + 0.05;

    const stepDur = mode === 'fever' ? 60 / 168 / 2.2 : 60 / 132 / 2;
    const pattern = mode === 'fever' ? FEVER_PATTERN : ZOO_PATTERN;
    const lookahead = 0.16;

    const tick = (): void => {
      if (!this.ctx || !this.bgmBus || this.bgmMode !== mode) return;
      try {
        while (this.bgmNextNoteTime < this.ctx.currentTime + lookahead) {
          const step = pattern[this.bgmStep % pattern.length];
          this.scheduleBgmStep(this.ctx, this.bgmBus, mode, step, this.bgmNextNoteTime, stepDur);
          this.bgmNextNoteTime += stepDur;
          this.bgmStep++;
        }
      } catch {
        // Ignore transient scheduling errors.
      }
    };

    tick();
    this.bgmTimerId = window.setInterval(tick, 55);
  }

  private scheduleBgmStep(
    ctx: AudioContext,
    dest: AudioNode,
    mode: BgmMode,
    step: MelodyStep,
    t: number,
    stepDur: number
  ): void {
    if (this.muted) return;

    if (step.lead) {
      if (mode === 'zoo') {
        // Warm bouncy marimba tone
        this.playTone(ctx, dest, 'triangle', step.lead, t, step.len ?? stepDur * 0.82, 0.34, 0.004);
        this.playTone(ctx, dest, 'sine', step.lead * 2, t, (step.len ?? stepDur) * 0.4, 0.09, 0.002);
      } else {
        // Bright matsuri flute/pachinko rave lead
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(step.lead, t);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2800, t);
        filter.frequency.exponentialRampToValueAtTime(1100, t + (step.len ?? 0.1));
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.21, t + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + (step.len ?? 0.11));
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + (step.len ?? 0.11) + 0.02);
      }
    }

    if (step.arp && mode === 'fever') {
      // Twinkling slot-machine arpeggio pulse
      this.playTone(ctx, dest, 'square', step.arp, t + stepDur * 0.45, 0.06, 0.045, 0.002);
    }

    if (step.bass) {
      if (mode === 'zoo') {
        this.playPitchBend(ctx, dest, 'triangle', step.bass * 1.04, step.bass, t, 0.19, 0.34, 0.005);
      } else {
        this.playTone(ctx, dest, 'sawtooth', step.bass, t, 0.13, 0.16, 0.004);
        this.playTone(ctx, dest, 'sine', step.bass * 0.5, t, 0.16, 0.22, 0.004);
      }
    }

    switch (step.perc) {
      case 'rim':
        this.playNoiseBurst(ctx, dest, t, 0.032, 2100, 'bandpass', 0.16, 5.5);
        this.playPitchBend(ctx, dest, 'triangle', 680, 320, t, 0.03, 0.1, 0.001);
        break;
      case 'shaker':
        this.playNoiseBurst(ctx, dest, t, 0.045, 5800, 'highpass', 0.075, 1.0);
        break;
      case 'clap':
        this.playNoiseBurst(ctx, dest, t, 0.075, 1700, 'bandpass', 0.18, 2.2);
        this.playNoiseBurst(ctx, dest, t + 0.012, 0.06, 2200, 'bandpass', 0.11, 2.2);
        break;
      case 'taiko':
        this.playPitchBend(ctx, dest, 'sine', 165, 58, t, 0.22, 0.5, 0.003);
        this.playNoiseBurst(ctx, dest, t, 0.055, 420, 'lowpass', 0.19, 1.0);
        break;
      case 'taiko_soft':
        this.playPitchBend(ctx, dest, 'sine', 195, 92, t, 0.11, 0.24, 0.003);
        this.playNoiseBurst(ctx, dest, t, 0.035, 900, 'bandpass', 0.09, 2.0);
        break;
      case 'kane':
        this.playTone(ctx, dest, 'triangle', 2080, t, 0.09, 0.085, 0.001);
        this.playTone(ctx, dest, 'sine', 3390, t, 0.065, 0.055, 0.001);
        break;
    }
  }

  private playTone(
    ctx: AudioContext,
    dest: AudioNode,
    type: OscillatorType,
    freq: number,
    t: number,
    duration: number,
    peakGain: number,
    attack = 0.005
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peakGain, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(duration, attack + 0.01));
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + duration + 0.025);
  }

  private playPitchBend(
    ctx: AudioContext,
    dest: AudioNode,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    t: number,
    duration: number,
    peakGain: number,
    attack = 0.004
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peakGain, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(duration, attack + 0.01));
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + duration + 0.025);
  }

  private playNoiseBurst(
    ctx: AudioContext,
    dest: AudioNode,
    t: number,
    duration: number,
    filterFreq: number,
    filterType: BiquadFilterType,
    peakGain: number,
    q = 1.2,
    endFreq?: number
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(filterFreq, t);
    if (endFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peakGain, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(duration, 0.015));

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(t, Math.random() * 0.4, duration + 0.03);
  }

  // ---- 16 Comedic Zero-Asset Procedural SFX ----

  private sfxThrow(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Rising comedic whoosh + cheeky upward chirp
    this.playNoiseBurst(ctx, dest, t, 0.2, 320, 'bandpass', 0.28, 2.1, 1850);
    this.playPitchBend(ctx, dest, 'sine', 240, 740, t, 0.16, 0.2, 0.008);
  }

  private sfxChomp(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Juicy double bite + low jaw crunch
    for (const offset of [0, 0.11]) {
      const bt = t + offset;
      this.playPitchBend(ctx, dest, 'triangle', 170, 52, bt, 0.095, 0.48, 0.002);
      this.playNoiseBurst(ctx, dest, bt, 0.085, 1100, 'bandpass', 0.34, 1.8, 380);
      this.playPitchBend(ctx, dest, 'sine', 640, 220, bt + 0.012, 0.06, 0.14, 0.002);
    }
  }

  private sfxHyoshigi(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Authentic sharp Japanese kabuki wooden clapper pair (カァーン!)
    const hit = (at: number, pitchMul: number, tail: number): void => {
      this.playNoiseBurst(ctx, dest, at, 0.042, 2400 * pitchMul, 'bandpass', 0.42, 3.8);
      this.playTone(ctx, dest, 'triangle', 1420 * pitchMul, at, tail, 0.36, 0.001);
      this.playTone(ctx, dest, 'sine', 2180 * pitchMul, at, tail * 0.9, 0.24, 0.001);
      this.playTone(ctx, dest, 'sine', 3160 * pitchMul, at, tail * 0.65, 0.14, 0.001);
    };
    hit(t, 1.0, 0.12);
    hit(t + 0.21, 1.06, 0.18);
  }

  private sfxChin(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Lonely deadpan temple bell ping (チーン…)
    this.playTone(ctx, dest, 'sine', 1046.5, t, 1.65, 0.32, 0.002);
    this.playTone(ctx, dest, 'sine', 1049.4, t, 1.55, 0.24, 0.002); // Gentle shimmering beat
    this.playTone(ctx, dest, 'sine', 2892, t, 1.05, 0.12, 0.001);
    this.playTone(ctx, dest, 'sine', 4118, t, 0.62, 0.06, 0.001);
    this.playNoiseBurst(ctx, dest, t, 0.025, 3600, 'bandpass', 0.14, 3.2);
  }

  private sfxBoing(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Silly elastic rubber pitch-bend bounce
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(480, t + 0.14);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.42);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(18, t);
    lfoGain.gain.setValueAtTime(70, t);
    lfoGain.gain.exponentialRampToValueAtTime(6, t + 0.42);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.42, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 0.48);
    lfo.stop(t + 0.48);
  }

  private sfxFire(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Roaring filtered white-noise flamethrower burst
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(340, t);
      filter.frequency.exponentialRampToValueAtTime(1950, t + 0.12);
      filter.frequency.exponentialRampToValueAtTime(420, t + 0.68);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.56, t + 0.045);
      gain.gain.setValueAtTime(0.46, t + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(t, 0, 0.74);
    }
    this.playPitchBend(ctx, dest, 'sawtooth', 88, 52, t, 0.55, 0.18, 0.03);
    this.playNoiseBurst(ctx, dest, t + 0.09, 0.35, 3200, 'highpass', 0.12, 1.5);
  }

  private sfxSour(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Fast descending warbling squiggle synth (シュゥゥ…)
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1220, t);
    osc.frequency.exponentialRampToValueAtTime(185, t + 0.52);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(26, t);
    lfoGain.gain.setValueAtTime(140, t);
    lfoGain.gain.exponentialRampToValueAtTime(24, t + 0.52);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'bandpass';
    filter.Q.value = 3.2;
    filter.frequency.setValueAtTime(1600, t);
    filter.frequency.exponentialRampToValueAtTime(340, t + 0.52);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.32, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 0.58);
    lfo.stop(t + 0.58);
  }

  private sfxSparkle(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Ascending glittering shoujo harp arpeggio (キラリーン✨)
    const notes = [1046.5, 1318.51, 1567.98, 1975.53, 2093.0, 2637.02, 3135.96];
    notes.forEach((hz, idx) => {
      const nt = t + idx * 0.052;
      this.playTone(ctx, dest, 'sine', hz, nt, 0.55, 0.16, 0.003);
      this.playTone(ctx, dest, 'triangle', hz * 2, nt, 0.25, 0.05, 0.002);
    });
  }

  private sfxPhonePanic(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Frantic double notification beep + comic slide-whistle panic
    this.playTone(ctx, dest, 'sine', 1318.5, t, 0.08, 0.25, 0.002);
    this.playTone(ctx, dest, 'sine', 1760, t + 0.07, 0.09, 0.25, 0.002);
    this.playTone(ctx, dest, 'sine', 1318.5, t + 0.19, 0.08, 0.25, 0.002);
    this.playTone(ctx, dest, 'sine', 1760, t + 0.26, 0.09, 0.25, 0.002);

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    const st = t + 0.36;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, st);
    osc.frequency.exponentialRampToValueAtTime(1520, st + 0.18);
    osc.frequency.exponentialRampToValueAtTime(390, st + 0.42);

    lfo.type = 'sine';
    lfo.frequency.value = 32;
    lfoGain.gain.value = 28;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, st);
    gain.gain.linearRampToValueAtTime(0.28, st + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, st + 0.45);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(st);
    lfo.start(st);
    osc.stop(st + 0.48);
    lfo.stop(st + 0.48);
  }

  private sfxBonk(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Hollow cartoon wood/metal clank (ガキィン!)
    this.playNoiseBurst(ctx, dest, t, 0.055, 1900, 'bandpass', 0.42, 2.5);
    this.playPitchBend(ctx, dest, 'triangle', 320, 108, t, 0.16, 0.48, 0.002);
    this.playTone(ctx, dest, 'square', 615, t, 0.12, 0.14, 0.001);
    this.playTone(ctx, dest, 'sine', 945, t, 0.24, 0.16, 0.001);
  }

  private sfxPop(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Crisp rubber balloon pop
    this.playNoiseBurst(ctx, dest, t, 0.065, 2100, 'highpass', 0.46, 0.9);
    this.playPitchBend(ctx, dest, 'sine', 540, 82, t, 0.058, 0.5, 0.001);
  }

  private sfxSiren(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Escalating Japanese variety-show alert klaxon (ウーー！)
    const swells: Array<[number, number, number, number]> = [
      [0, 0.28, 420, 920],
      [0.27, 0.34, 480, 1120],
    ];
    for (const [offset, dur, f0, f1] of swells) {
      const st = t + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f0, st);
      osc.frequency.exponentialRampToValueAtTime(f1, st + dur * 0.85);
      filter.type = 'lowpass';
      filter.frequency.value = 1850;
      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(0.24, st + 0.03);
      gain.gain.setValueAtTime(0.22, st + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(st);
      osc.stop(st + dur + 0.02);
    }
  }

  private sfxShieldOk(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Crisp deflection clink + triumphant triad chime
    this.playTone(ctx, dest, 'triangle', 987.77, t, 0.14, 0.24, 0.002);
    this.playTone(ctx, dest, 'sine', 523.25, t + 0.04, 0.36, 0.2, 0.004);
    this.playTone(ctx, dest, 'sine', 659.25, t + 0.09, 0.36, 0.2, 0.004);
    this.playTone(ctx, dest, 'sine', 783.99, t + 0.14, 0.38, 0.22, 0.004);
    this.playTone(ctx, dest, 'sine', 1046.5, t + 0.19, 0.45, 0.24, 0.004);
  }

  private sfxSplat(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Comedic wet filtered-noise squelch
    this.playNoiseBurst(ctx, dest, t, 0.34, 880, 'bandpass', 0.48, 2.8, 160);
    this.playNoiseBurst(ctx, dest, t + 0.06, 0.26, 1550, 'bandpass', 0.3, 4.0, 290);
    this.playPitchBend(ctx, dest, 'sine', 210, 62, t, 0.22, 0.35, 0.004);
    this.playPitchBend(ctx, dest, 'triangle', 420, 145, t + 0.09, 0.16, 0.18, 0.004);
  }

  private sfxFever(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Upbeat pachinko/slot-machine fanfare burst
    const run = [523.25, 659.25, 783.99, 1046.5, 987.77, 1174.66, 1567.98];
    run.forEach((hz, idx) => {
      const nt = t + idx * 0.055;
      this.playTone(ctx, dest, 'square', hz, nt, 0.13, 0.14, 0.003);
      this.playTone(ctx, dest, 'sine', hz * 2, nt, 0.16, 0.09, 0.002);
    });
    const chordStart = t + run.length * 0.055;
    for (const hz of [523.25, 659.25, 783.99, 1046.5]) {
      this.playTone(ctx, dest, 'triangle', hz, chordStart, 0.55, 0.15, 0.006);
    }
  }

  private sfxStageClear(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Celebratory brassy variety-show jingle (Ta-da-da-DAA!)
    const hits: Array<[number, number, number]> = [
      [0.0, 0.11, 392.0],
      [0.11, 0.11, 523.25],
      [0.22, 0.11, 659.25],
      [0.34, 0.2, 783.99],
      [0.54, 0.12, 659.25],
      [0.67, 0.68, 783.99],
    ];
    for (const [offset, dur, hz] of hits) {
      const st = t + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(hz, st);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, st);
      filter.frequency.exponentialRampToValueAtTime(950, st + dur);
      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(0.22, st + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(st);
      osc.stop(st + dur + 0.03);
    }
    this.playTone(ctx, dest, 'triangle', 1046.5, t + 0.67, 0.72, 0.22, 0.006);
    this.playTone(ctx, dest, 'sine', 1567.98, t + 0.67, 0.75, 0.14, 0.006);
  }
}
