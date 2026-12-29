import type { Language, SfxKey } from '../types';

type BgmMode = 'zoo' | 'fever';
type GagVoiceStyle = 'tsukkomi' | 'hype' | 'deadpan' | 'panic';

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
  private bgmEnabled = true;
  private sfxEnabled = true;
  private voiceEnabled = true;
  private climaxTempo = false;
  private bgmMode: BgmMode | null = null;
  private bgmTimerId: number | null = null;
  private bgmStep = 0;
  private bgmNextNoteTime = 0;
  private bgmPausedUntil = 0;
  private bgmPauseTimeoutId: number | null = null;

  private lastSpeechTimeMs = 0;
  private lastBarkTimeMs = 0;

  public unlock(): void {
    const ctx = this.ensureContext();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis?.getVoices?.();
      } catch {
        // Ignore TTS voice prewarm errors.
      }
    }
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
    if (muted && typeof window !== 'undefined') {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore Web Speech cancellation errors.
      }
    }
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

  public setBgmEnabled(on: boolean): void {
    this.bgmEnabled = on;
    if (!this.ctx || !this.bgmBus) return;
    try {
      const now = this.ctx.currentTime;
      const gain = this.bgmBus.gain;
      gain.cancelScheduledValues(now);
      if (!on) {
        gain.setTargetAtTime(0, now, 0.01);
        return;
      }
      if (!this.bgmMode) return;
      const targetGain = this.bgmMode === 'fever' ? 0.24 : 0.19;
      if (this.bgmPausedUntil > now + 0.02) {
        gain.setValueAtTime(0.0001, now);
        gain.setValueAtTime(0.0001, this.bgmPausedUntil);
        gain.linearRampToValueAtTime(targetGain, this.bgmPausedUntil + 0.08);
      } else {
        gain.setTargetAtTime(targetGain, now, 0.02);
      }
    } catch {
      // Ignore Web Audio state errors.
    }
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public setSfxEnabled(on: boolean): void {
    this.sfxEnabled = on;
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setVoiceEnabled(on: boolean): void {
    this.voiceEnabled = on;
    if (!on && typeof window !== 'undefined') {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore Web Speech cancellation errors.
      }
    }
  }

  public isVoiceEnabled(): boolean {
    return this.voiceEnabled;
  }

  public setClimaxTempo(active: boolean): void {
    this.climaxTempo = active;
  }

  public playSfx(key: SfxKey): void {
    if (this.muted || !this.sfxEnabled) return;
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
        case 'record_scratch':
          this.sfxRecordScratch(ctx, this.sfxGain, now);
          break;
        case 'crow_caw':
          this.sfxCrowCaw(ctx, this.sfxGain, now);
          break;
        case 'mega_gulp':
          this.sfxMegaGulp(ctx, this.sfxGain, now);
          break;
        case 'spit_gatling':
          this.sfxSpitGatling(ctx, this.sfxGain, now);
          break;
        case 'sneeze':
          this.sfxSneeze(ctx, this.sfxGain, now);
          break;
        case 'audience_laugh':
          this.sfxAudienceLaugh(ctx, this.sfxGain, now);
          break;
        case 'audience_gasp':
          this.sfxAudienceGasp(ctx, this.sfxGain, now);
          break;
        case 'squeak_wipe':
          this.sfxSqueakWipe(ctx, this.sfxGain, now);
          break;
        case 'clapperboard':
          this.sfxClapperboard(ctx, this.sfxGain, now);
          break;
        case 'achievement':
          this.sfxAchievement(ctx, this.sfxGain, now);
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
    this.bgmPausedUntil = 0;
    this.clearBgmPauseTimer();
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

  public pauseBgmForGag(silenceSec: number, withRecordScratch = false): void {
    if (!this.bgmMode) return;
    if (withRecordScratch) {
      this.playSfx('record_scratch');
    }
    const dur = Math.max(0, silenceSec);
    if (dur <= 0) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.bgmBus) return;

    try {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const resumeAt = Math.max(this.bgmPausedUntil, now + dur);
      this.bgmPausedUntil = resumeAt;
      const waitSec = Math.max(0.025, resumeAt - now);

      const bus = this.bgmBus;
      const targetGain = this.bgmEnabled ? (this.bgmMode === 'fever' ? 0.24 : 0.19) : 0;
      const restoreStart = Math.max(now + 0.021, resumeAt);

      bus.gain.cancelScheduledValues(now);
      if (this.bgmEnabled) {
        bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), now);
        bus.gain.linearRampToValueAtTime(0.0001, now + 0.02);
        bus.gain.setValueAtTime(0.0001, restoreStart);
        bus.gain.linearRampToValueAtTime(targetGain, restoreStart + 0.08);
      } else {
        bus.gain.setTargetAtTime(0, now, 0.01);
      }

      this.clearBgmPauseTimer();
      if (typeof window !== 'undefined') {
        this.bgmPauseTimeoutId = window.setTimeout(() => {
          this.bgmPauseTimeoutId = null;
          if (this.ctx && this.ctx.currentTime < this.bgmPausedUntil - 0.02) {
            return;
          }
          this.bgmPausedUntil = 0;
          if (!this.ctx || !this.bgmBus || this.bgmBus !== bus || !this.bgmMode) return;
          try {
            const tNow = this.ctx.currentTime;
            const restoreGain = this.bgmEnabled ? (this.bgmMode === 'fever' ? 0.24 : 0.19) : 0;
            this.bgmBus.gain.cancelScheduledValues(tNow);
            if (this.bgmEnabled) {
              this.bgmBus.gain.setValueAtTime(Math.max(0.0001, this.bgmBus.gain.value), tNow);
              this.bgmBus.gain.linearRampToValueAtTime(restoreGain, tNow + 0.08);
            } else {
              this.bgmBus.gain.setTargetAtTime(0, tNow, 0.01);
            }
          } catch {
            // Ignore Web Audio state errors.
          }
        }, Math.ceil(waitSec * 1000));
      }
    } catch {
      // Never allow audio failures to break gameplay.
    }
  }

  public speakGagVoice(
    lang: Language,
    phrase: string,
    style: GagVoiceStyle = 'tsukkomi'
  ): void {
    if (this.muted || !this.voiceEnabled) return;
    const cleanPhrase = phrase.trim();
    if (!cleanPhrase) return;

    const nowMs = Date.now();

    // Layer A: Guaranteed zero-asset formant-filtered cartoon voice bark
    if (style === 'tsukkomi' || nowMs - this.lastBarkTimeMs >= 160) {
      this.lastBarkTimeMs = nowMs;
      const ctx = this.ensureContext();
      if (ctx && this.sfxGain) {
        try {
          if (ctx.state === 'suspended') {
            void ctx.resume().catch(() => {});
          }
          this.playFormantVoiceBark(ctx, this.sfxGain, ctx.currentTime + 0.004, lang, cleanPhrase, style);
        } catch {
          // Ignore Web Audio synthesis errors.
        }
      }
    }

    // Layer B: Browser window.speechSynthesis comedy announcer / tsukkomi
    try {
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        Boolean(window.speechSynthesis) &&
        typeof SpeechSynthesisUtterance !== 'undefined'
      ) {
        const synth = window.speechSynthesis;
        if (style !== 'tsukkomi' && nowMs - this.lastSpeechTimeMs < 450) {
          return;
        }
        synth.cancel();
        this.lastSpeechTimeMs = nowMs;

        const utter = new SpeechSynthesisUtterance(cleanPhrase);
        utter.lang = lang === 'zh' ? 'zh-HK' : lang === 'ja' ? 'ja-JP' : 'en-US';

        const voices = synth.getVoices?.() ?? [];
        if (voices.length > 0) {
          const matchedVoice = this.pickVoice(voices, lang);
          if (matchedVoice) {
            utter.voice = matchedVoice;
          }
        }

        switch (style) {
          case 'tsukkomi':
            utter.rate = 1.28;
            utter.pitch = 1.35;
            utter.volume = 0.95;
            break;
          case 'hype':
            utter.rate = 1.22;
            utter.pitch = 1.45;
            utter.volume = 0.95;
            break;
          case 'deadpan':
            utter.rate = 0.88;
            utter.pitch = 0.65;
            utter.volume = 0.9;
            break;
          case 'panic':
            utter.rate = 1.38;
            utter.pitch = 1.55;
            utter.volume = 0.95;
            break;
        }

        synth.speak(utter);
      }
    } catch {
      // Never allow TTS failures in headless or restricted browsers to break gameplay.
    }
  }

  private clearBgmPauseTimer(): void {
    if (this.bgmPauseTimeoutId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.bgmPauseTimeoutId);
      this.bgmPauseTimeoutId = null;
    }
  }

  private pickVoice(voices: SpeechSynthesisVoice[], lang: Language): SpeechSynthesisVoice | null {
    const norm = (tag: string): string => tag.toLowerCase().replace(/_/g, '-');
    if (lang === 'zh') {
      return (
        voices.find((v) => norm(v.lang).startsWith('zh-hk') || norm(v.lang).startsWith('yue')) ??
        voices.find((v) => norm(v.lang).startsWith('zh-tw')) ??
        voices.find((v) => norm(v.lang).startsWith('zh')) ??
        null
      );
    }
    if (lang === 'ja') {
      return (
        voices.find((v) => norm(v.lang).startsWith('ja-jp')) ??
        voices.find((v) => norm(v.lang).startsWith('ja')) ??
        null
      );
    }
    return (
      voices.find((v) => norm(v.lang).startsWith('en-us')) ??
      voices.find((v) => norm(v.lang).startsWith('en')) ??
      null
    );
  }

  private playFormantVoiceBark(
    ctx: AudioContext,
    dest: AudioNode,
    t: number,
    lang: Language,
    phrase: string,
    style: GagVoiceStyle
  ): void {
    // Subtle character inflection by language + phrase hash so lines feel alive
    const langMul = lang === 'ja' ? 1.04 : lang === 'zh' ? 1.0 : 0.96;
    const jitter = (1 + ((phrase.length % 5) - 2) * 0.025) * langMul;

    switch (style) {
      case 'tsukkomi': {
        // Sharp 3-syllable nasal manzai bark ("オイコラッ!" / "なんでやねん!")
        this.playFormantSyllable(ctx, dest, t, 0.068, 255 * jitter, 345 * jitter, 780, 1960, 0.24);
        this.playFormantSyllable(ctx, dest, t + 0.076, 0.062, 365 * jitter, 310 * jitter, 580, 2280, 0.22);
        this.playFormantSyllable(ctx, dest, t + 0.148, 0.105, 455 * jitter, 255 * jitter, 880, 1820, 0.26);
        this.playNoiseBurst(ctx, dest, t + 0.146, 0.024, 2400, 'bandpass', 0.11, 3.2);
        break;
      }
      case 'hype': {
        // Excited 3-syllable rising variety announcer cheer ("キタァー!!" / "イェーイ!!")
        this.playFormantSyllable(ctx, dest, t, 0.072, 280 * jitter, 355 * jitter, 650, 2120, 0.21);
        this.playFormantSyllable(ctx, dest, t + 0.082, 0.078, 365 * jitter, 455 * jitter, 840, 1780, 0.23);
        this.playFormantSyllable(
          ctx,
          dest,
          t + 0.17,
          0.155,
          450 * jitter,
          625 * jitter,
          920,
          2080,
          0.25,
          14,
          22
        );
        break;
      }
      case 'deadpan': {
        // Flat, low 2-syllable unimpressed mumble ("…はぁ…" / "…マジか…")
        this.playFormantSyllable(ctx, dest, t, 0.125, 132 * jitter, 122 * jitter, 460, 1020, 0.21);
        this.playFormantSyllable(ctx, dest, t + 0.145, 0.175, 120 * jitter, 96 * jitter, 420, 910, 0.19);
        break;
      }
      case 'panic': {
        // Wobbly 3-syllable high falsetto panic ("ひぃぃぃ?!" / "ヤバい?!")
        this.playFormantSyllable(
          ctx,
          dest,
          t,
          0.072,
          485 * jitter,
          635 * jitter,
          500,
          2440,
          0.21,
          28,
          42
        );
        this.playFormantSyllable(
          ctx,
          dest,
          t + 0.082,
          0.076,
          620 * jitter,
          510 * jitter,
          540,
          2320,
          0.21,
          30,
          50
        );
        this.playFormantSyllable(
          ctx,
          dest,
          t + 0.168,
          0.145,
          530 * jitter,
          790 * jitter,
          620,
          2560,
          0.23,
          32,
          62
        );
        break;
      }
    }
  }

  private playFormantSyllable(
    ctx: AudioContext,
    dest: AudioNode,
    t: number,
    duration: number,
    startFreq: number,
    endFreq: number,
    f1: number,
    f2: number,
    peakGain: number,
    vibratoHz = 0,
    vibratoDepth = 0
  ): void {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(Math.max(30, startFreq), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + duration);

    let lfo: OscillatorNode | null = null;
    if (vibratoHz > 0 && vibratoDepth > 0) {
      lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(vibratoHz, t);
      lfoGain.gain.setValueAtTime(vibratoDepth, t);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
    }

    const formant1 = ctx.createBiquadFilter();
    formant1.type = 'bandpass';
    formant1.frequency.setValueAtTime(f1, t);
    formant1.Q.value = 4.6;

    const formant2 = ctx.createBiquadFilter();
    formant2.type = 'bandpass';
    formant2.frequency.setValueAtTime(f2, t);
    formant2.Q.value = 5.8;

    const f2Trim = ctx.createGain();
    f2Trim.gain.value = 0.72;

    const env = ctx.createGain();
    const attack = Math.min(0.012, duration * 0.25);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peakGain, t + attack);
    env.gain.setValueAtTime(peakGain * 0.86, t + duration * 0.68);
    env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(duration, attack + 0.01));

    osc.connect(formant1);
    osc.connect(formant2);
    formant1.connect(env);
    formant2.connect(f2Trim);
    f2Trim.connect(env);
    env.connect(dest);

    osc.start(t);
    osc.stop(t + duration + 0.025);
    if (lfo) {
      lfo.start(t);
      lfo.stop(t + duration + 0.025);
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
      this.noiseBuffer = this.createNoiseBuffer(ctx, 2.2);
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
    bus.gain.value = this.bgmEnabled ? (mode === 'fever' ? 0.24 : 0.19) : 0;
    bus.connect(master);
    this.bgmBus = bus;

    this.bgmStep = 0;
    this.bgmNextNoteTime = ctx.currentTime + 0.05;

    const pattern = mode === 'fever' ? FEVER_PATTERN : ZOO_PATTERN;
    const lookahead = 0.16;

    const tick = (): void => {
      if (!this.ctx || !this.bgmBus || this.bgmMode !== mode) return;
      try {
        while (this.bgmNextNoteTime < this.ctx.currentTime + lookahead) {
          const stepDur =
            mode === 'fever'
              ? 60 / 168 / 2.2
              : (60 / 132 / 2) / (this.climaxTempo ? 1.18 : 1);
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
    if (this.muted || !this.bgmEnabled || t < this.bgmPausedUntil) return;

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

  // ---- 8 New Variety-Show Slapstick & Audience SFX ----

  private sfxRecordScratch(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Authentic DJ vinyl turntable brake/scratch (キュルルルッ!)
    // 1. Rapid FM-modulated bandpass vinyl friction noise
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 5.2;
      filter.frequency.setValueAtTime(1650, t);
      filter.frequency.exponentialRampToValueAtTime(3400, t + 0.09);
      filter.frequency.exponentialRampToValueAtTime(1250, t + 0.16);
      filter.frequency.exponentialRampToValueAtTime(2950, t + 0.23);
      filter.frequency.exponentialRampToValueAtTime(280, t + 0.37);

      const fmLfo = ctx.createOscillator();
      const fmGain = ctx.createGain();
      fmLfo.type = 'sine';
      fmLfo.frequency.setValueAtTime(34, t);
      fmLfo.frequency.exponentialRampToValueAtTime(14, t + 0.37);
      fmGain.gain.setValueAtTime(820, t);
      fmGain.gain.exponentialRampToValueAtTime(90, t + 0.37);
      fmLfo.connect(fmGain);
      fmGain.connect(filter.frequency);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, t);
      nGain.gain.linearRampToValueAtTime(0.46, t + 0.012);
      nGain.gain.setValueAtTime(0.42, t + 0.23);
      nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);

      src.start(t, 0.05, 0.41);
      fmLfo.start(t);
      fmLfo.stop(t + 0.41);
    }

    // 2. Scrubbing + dramatic motor-brake pitch-dropping sawtooth
    const osc = ctx.createOscillator();
    const fmOsc = ctx.createOscillator();
    const fmOscGain = ctx.createGain();
    const bodyFilter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(1480, t + 0.075);
    osc.frequency.exponentialRampToValueAtTime(590, t + 0.14);
    osc.frequency.exponentialRampToValueAtTime(1620, t + 0.21);
    osc.frequency.exponentialRampToValueAtTime(54, t + 0.38);

    fmOsc.type = 'triangle';
    fmOsc.frequency.setValueAtTime(38, t);
    fmOsc.frequency.exponentialRampToValueAtTime(12, t + 0.36);
    fmOscGain.gain.setValueAtTime(210, t);
    fmOscGain.gain.exponentialRampToValueAtTime(18, t + 0.36);
    fmOsc.connect(fmOscGain);
    fmOscGain.connect(osc.frequency);

    bodyFilter.type = 'bandpass';
    bodyFilter.Q.value = 2.8;
    bodyFilter.frequency.setValueAtTime(1400, t);
    bodyFilter.frequency.exponentialRampToValueAtTime(2800, t + 0.2);
    bodyFilter.frequency.exponentialRampToValueAtTime(240, t + 0.38);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.36, t + 0.01);
    gain.gain.setValueAtTime(0.34, t + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.39);

    osc.connect(bodyFilter);
    bodyFilter.connect(gain);
    gain.connect(dest);

    osc.start(t);
    fmOsc.start(t);
    osc.stop(t + 0.41);
    fmOsc.stop(t + 0.41);
  }

  private sfxCrowCaw(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Lonely Japanese anime awkward-silence crow (カァー… カァー…)
    // Two nasal formant-filtered sawtooth bursts (~520Hz -> 390Hz) spaced 0.38s apart
    const caws: Array<[number, number, number, number]> = [
      [0, 0.31, 1.0, 0.34],
      [0.38, 0.35, 0.95, 0.27],
    ];

    for (const [offset, dur, pitchMul, peak] of caws) {
      const ct = t + offset;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const raspLfo = ctx.createOscillator();
      const raspGain = ctx.createGain();

      oscA.type = 'sawtooth';
      oscB.type = 'sawtooth';

      // Quick attack inflection into 520Hz -> mournful droop down to 390Hz
      oscA.frequency.setValueAtTime(495 * pitchMul, ct);
      oscA.frequency.exponentialRampToValueAtTime(525 * pitchMul, ct + 0.032);
      oscA.frequency.exponentialRampToValueAtTime(388 * pitchMul, ct + dur);

      oscB.frequency.setValueAtTime(502 * pitchMul, ct);
      oscB.frequency.exponentialRampToValueAtTime(533 * pitchMul, ct + 0.032);
      oscB.frequency.exponentialRampToValueAtTime(394 * pitchMul, ct + dur);

      // Gravelly corvid throat flutter
      raspLfo.type = 'sine';
      raspLfo.frequency.setValueAtTime(42, ct);
      raspGain.gain.setValueAtTime(22, ct);
      raspLfo.connect(raspGain);
      raspGain.connect(oscA.frequency);
      raspGain.connect(oscB.frequency);

      // Nasal "KAA" (カァー) dual vowel formants
      const formant1 = ctx.createBiquadFilter();
      formant1.type = 'bandpass';
      formant1.Q.value = 5.4;
      formant1.frequency.setValueAtTime(1180 * pitchMul, ct);
      formant1.frequency.exponentialRampToValueAtTime(920 * pitchMul, ct + dur);

      const formant2 = ctx.createBiquadFilter();
      formant2.type = 'bandpass';
      formant2.Q.value = 6.8;
      formant2.frequency.setValueAtTime(2380 * pitchMul, ct);
      formant2.frequency.exponentialRampToValueAtTime(1820 * pitchMul, ct + dur);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, ct);
      env.gain.linearRampToValueAtTime(peak, ct + 0.022);
      env.gain.setValueAtTime(peak * 0.82, ct + dur * 0.62);
      env.gain.exponentialRampToValueAtTime(0.0001, ct + dur);

      oscA.connect(formant1);
      oscB.connect(formant1);
      oscA.connect(formant2);
      oscB.connect(formant2);
      formant1.connect(env);
      formant2.connect(env);
      env.connect(dest);

      oscA.start(ct);
      oscB.start(ct);
      raspLfo.start(ct);
      oscA.stop(ct + dur + 0.025);
      oscB.stop(ct + dur + 0.025);
      raspLfo.stop(ct + dur + 0.025);

      // Raspy beak breath texture
      this.playNoiseBurst(ctx, dest, ct, dur * 0.85, 1750 * pitchMul, 'bandpass', peak * 0.24, 3.8, 1200);
    }
  }

  private sfxMegaGulp(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Colossal cartoon throat swallow (ゴクンッ！！)
    // Phase 1 ("ゴ"): Deep throat constriction pitch drop (280Hz -> 95Hz)
    const throatOsc = ctx.createOscillator();
    const throatFilter = ctx.createBiquadFilter();
    const throatGain = ctx.createGain();

    throatOsc.type = 'triangle';
    throatOsc.frequency.setValueAtTime(280, t);
    throatOsc.frequency.exponentialRampToValueAtTime(95, t + 0.165);

    throatFilter.type = 'bandpass';
    throatFilter.Q.value = 3.8;
    throatFilter.frequency.setValueAtTime(720, t);
    throatFilter.frequency.exponentialRampToValueAtTime(230, t + 0.165);

    throatGain.gain.setValueAtTime(0.0001, t);
    throatGain.gain.linearRampToValueAtTime(0.5, t + 0.014);
    throatGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.175);

    throatOsc.connect(throatFilter);
    throatFilter.connect(throatGain);
    throatGain.connect(dest);
    throatOsc.start(t);
    throatOsc.stop(t + 0.2);

    this.playPitchBend(ctx, dest, 'sine', 280, 95, t, 0.16, 0.42, 0.008);
    this.playNoiseBurst(ctx, dest, t, 0.14, 560, 'bandpass', 0.22, 2.8, 190);

    // Phase 2 ("クンッ!!"): Resonant Adam's-apple pop up (140Hz -> 420Hz)
    const popTime = t + 0.165;
    const popOsc = ctx.createOscillator();
    const popFilter = ctx.createBiquadFilter();
    const popGain = ctx.createGain();

    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(140, popTime);
    popOsc.frequency.exponentialRampToValueAtTime(420, popTime + 0.115);

    popFilter.type = 'peaking';
    popFilter.frequency.setValueAtTime(420, popTime);
    popFilter.gain.value = 6;
    popFilter.Q.value = 3.2;

    popGain.gain.setValueAtTime(0.0001, popTime);
    popGain.gain.linearRampToValueAtTime(0.46, popTime + 0.008);
    popGain.gain.exponentialRampToValueAtTime(0.0001, popTime + 0.13);

    popOsc.connect(popFilter);
    popFilter.connect(popGain);
    popGain.connect(dest);
    popOsc.start(popTime);
    popOsc.stop(popTime + 0.155);

    this.playPitchBend(ctx, dest, 'triangle', 140, 420, popTime, 0.11, 0.26, 0.006);
    this.playNoiseBurst(ctx, dest, popTime + 0.02, 0.06, 1380, 'bandpass', 0.24, 3.6, 680);

    // Phase 3: Heavy wet sub-bass belly thud
    const thudTime = t + 0.21;
    this.playPitchBend(ctx, dest, 'sine', 118, 44, thudTime, 0.2, 0.54, 0.004);
    this.playNoiseBurst(ctx, dest, thudTime, 0.13, 320, 'lowpass', 0.3, 1.4, 110);
  }

  private sfxSpitGatling(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Rapid-fire 5-shot cartoon machine-gun cheek-spit (ププププーッ!)
    for (let i = 0; i < 5; i++) {
      const isFinale = i === 4;
      const st = t + i * 0.068;
      const dur = isFinale ? 0.145 : 0.056;
      const startHz = (isFinale ? 560 : 470 + i * 24);
      const endHz = isFinale ? 105 : 125;

      // Cheek-pop plosive pitch drop
      this.playPitchBend(ctx, dest, 'sine', startHz, endHz, st, dur, isFinale ? 0.46 : 0.36, 0.002);
      this.playPitchBend(ctx, dest, 'triangle', startHz * 1.35, endHz * 1.2, st, dur * 0.8, 0.22, 0.002);

      // Wet lip-puff spray burst
      this.playNoiseBurst(
        ctx,
        dest,
        st,
        dur * 0.92,
        1750 + i * 110,
        'bandpass',
        isFinale ? 0.38 : 0.28,
        2.6,
        540
      );
      this.playNoiseBurst(ctx, dest, st, 0.022, 3400, 'highpass', 0.16, 1.0);

      if (isFinale) {
        // Comedic raspberry lip-flutter on the 5th "プーッ!" shot
        const rasp = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const rGain = ctx.createGain();

        rasp.type = 'sawtooth';
        rasp.frequency.setValueAtTime(250, st + 0.015);
        rasp.frequency.exponentialRampToValueAtTime(118, st + dur);

        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(38, st + 0.015);
        lfoGain.gain.setValueAtTime(55, st + 0.015);
        lfo.connect(lfoGain);
        lfoGain.connect(rasp.frequency);

        rGain.gain.setValueAtTime(0.0001, st + 0.015);
        rGain.gain.linearRampToValueAtTime(0.24, st + 0.03);
        rGain.gain.exponentialRampToValueAtTime(0.0001, st + dur);

        rasp.connect(rGain);
        rGain.connect(dest);
        rasp.start(st + 0.015);
        lfo.start(st + 0.015);
        rasp.stop(st + dur + 0.025);
        lfo.stop(st + dur + 0.025);
      }
    }
  }

  private sfxSneeze(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Huge comical wind-up gasp inhale (ハァ…) + explosive wet hippo sneeze (ハクション!!)
    // 1. Comical suspenseful wind-up inhale gasp (0.00s -> 0.29s)
    if (this.noiseBuffer) {
      const gaspSrc = ctx.createBufferSource();
      gaspSrc.buffer = this.noiseBuffer;

      const gaspFilter = ctx.createBiquadFilter();
      gaspFilter.type = 'bandpass';
      gaspFilter.Q.value = 3.4;
      gaspFilter.frequency.setValueAtTime(520, t);
      gaspFilter.frequency.exponentialRampToValueAtTime(1850, t + 0.27);

      const gaspGain = ctx.createGain();
      gaspGain.gain.setValueAtTime(0.0001, t);
      gaspGain.gain.linearRampToValueAtTime(0.26, t + 0.21);
      gaspGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.29);

      gaspSrc.connect(gaspFilter);
      gaspFilter.connect(gaspGain);
      gaspGain.connect(dest);
      gaspSrc.start(t, 0.1, 0.31);
    }
    this.playPitchBend(ctx, dest, 'triangle', 220, 560, t + 0.02, 0.25, 0.18, 0.04);

    // 2. Explosive "HA-KU" vocal snap (0.33s)
    const blastT = t + 0.33;
    this.playFormantSyllable(ctx, dest, blastT, 0.095, 640, 310, 980, 2150, 0.34);
    this.playNoiseBurst(ctx, dest, blastT, 0.06, 2900, 'highpass', 0.38, 1.1);

    // 3. Massive wet "SHON!!" hippo spray explosion (0.40s -> 0.86s)
    const shonT = t + 0.4;
    this.playNoiseBurst(ctx, dest, shonT, 0.44, 2400, 'bandpass', 0.54, 1.4, 360);
    this.playNoiseBurst(ctx, dest, shonT + 0.02, 0.3, 3600, 'highpass', 0.24, 1.2, 1400);
    this.playPitchBend(ctx, dest, 'sawtooth', 380, 68, shonT, 0.36, 0.3, 0.006);
    this.playPitchBend(ctx, dest, 'sine', 195, 52, shonT, 0.32, 0.44, 0.004);
  }

  private sfxAudienceLaugh(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Warm Japanese variety TV studio canned audience laughter burst (ワハハハ!)
    // 1. Multi-voice rhythmic chuckle formant chorus across 4 vocal registers
    const voices: Array<{ baseHz: number; f1: number; f2: number; jitter: number }> = [
      { baseHz: 156, f1: 760, f2: 1360, jitter: 0.0 },
      { baseHz: 214, f1: 840, f2: 1540, jitter: 0.018 },
      { baseHz: 288, f1: 940, f2: 1780, jitter: 0.009 },
      { baseHz: 356, f1: 1020, f2: 2040, jitter: 0.026 },
    ];
    const beats = [0.0, 0.115, 0.23, 0.355, 0.49, 0.635];

    beats.forEach((beatOffset, bIdx) => {
      const envDecay = Math.max(0.32, 1 - bIdx * 0.115);
      for (const v of voices) {
        const st = t + beatOffset + v.jitter;
        const dur = bIdx === 0 ? 0.1 : 0.092;
        const pitchPeak = v.baseHz * (bIdx === 0 ? 1.24 : 1.15 - bIdx * 0.02);
        const pitchEnd = v.baseHz * 0.88;
        this.playFormantSyllable(
          ctx,
          dest,
          st,
          dur,
          pitchPeak,
          pitchEnd,
          v.f1,
          v.f2,
          0.095 * envDecay
        );
      }
      // Rhythmic studio crowd laughter breath burst per chuckle beat
      this.playNoiseBurst(
        ctx,
        dest,
        t + beatOffset,
        0.11,
        1350,
        'bandpass',
        0.16 * envDecay,
        1.9,
        980
      );
    });

    // 2. Warm sustained studio room crowd wash
    if (this.noiseBuffer) {
      const crowdSrc = ctx.createBufferSource();
      crowdSrc.buffer = this.noiseBuffer;

      const crowdFilter = ctx.createBiquadFilter();
      crowdFilter.type = 'bandpass';
      crowdFilter.Q.value = 1.4;
      crowdFilter.frequency.setValueAtTime(1180, t);
      crowdFilter.frequency.exponentialRampToValueAtTime(860, t + 0.88);

      const crowdGain = ctx.createGain();
      crowdGain.gain.setValueAtTime(0.0001, t);
      crowdGain.gain.linearRampToValueAtTime(0.18, t + 0.08);
      crowdGain.gain.setValueAtTime(0.15, t + 0.45);
      crowdGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);

      crowdSrc.connect(crowdFilter);
      crowdFilter.connect(crowdGain);
      crowdGain.connect(dest);
      crowdSrc.start(t, 0.2, 0.93);
    }

    // 3. Crisp scattered TV studio handclaps
    const clapTimes = [0.04, 0.13, 0.21, 0.31, 0.42, 0.54, 0.68];
    clapTimes.forEach((ct, idx) => {
      const amp = Math.max(0.07, 0.16 - idx * 0.013);
      this.playNoiseBurst(ctx, dest, t + ct, 0.055, 1750 + (idx % 3) * 260, 'bandpass', amp, 2.4);
      this.playNoiseBurst(ctx, dest, t + ct + 0.011, 0.042, 2450, 'bandpass', amp * 0.65, 2.6);
    });
  }

  private sfxAudienceGasp(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Studio audience "エェェー?!" rising/falling formant chorus
    // Quick collective intake breath
    this.playNoiseBurst(ctx, dest, t, 0.07, 1950, 'bandpass', 0.18, 2.2, 2600);

    // 5-voice male + female studio chorus articulating Japanese "エェェー?!"
    const chorusBaseHz = [162, 198, 258, 312, 368];
    const startT = t + 0.045;
    const dur = 0.68;

    const formant1 = ctx.createBiquadFilter();
    formant1.type = 'bandpass';
    formant1.Q.value = 4.2;
    formant1.frequency.setValueAtTime(530, startT);
    formant1.frequency.exponentialRampToValueAtTime(640, startT + dur * 0.72);
    formant1.frequency.exponentialRampToValueAtTime(560, startT + dur);

    const formant2 = ctx.createBiquadFilter();
    formant2.type = 'bandpass';
    formant2.Q.value = 5.2;
    formant2.frequency.setValueAtTime(1840, startT);
    formant2.frequency.exponentialRampToValueAtTime(2180, startT + dur * 0.72);
    formant2.frequency.exponentialRampToValueAtTime(1920, startT + dur);

    const chorusBus = ctx.createGain();
    chorusBus.gain.setValueAtTime(0.0001, startT);
    chorusBus.gain.linearRampToValueAtTime(0.34, startT + 0.07);
    chorusBus.gain.setValueAtTime(0.36, startT + dur * 0.68);
    chorusBus.gain.exponentialRampToValueAtTime(0.0001, startT + dur);

    formant1.connect(chorusBus);
    formant2.connect(chorusBus);
    chorusBus.connect(dest);

    chorusBaseHz.forEach((hz, idx) => {
      const osc = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      const voiceTrim = ctx.createGain();

      osc.type = 'sawtooth';
      // "エェ…" (flat/slight dip) -> "ェー?!" (dramatic questioning rise + slight tail inflection)
      osc.frequency.setValueAtTime(hz, startT);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.96, startT + 0.2);
      osc.frequency.exponentialRampToValueAtTime(hz * 1.36, startT + 0.54);
      osc.frequency.exponentialRampToValueAtTime(hz * 1.24, startT + dur);

      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.2 + idx * 0.45, startT);
      vibGain.gain.setValueAtTime(hz * 0.022, startT);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      voiceTrim.gain.value = 0.26;
      osc.connect(voiceTrim);
      voiceTrim.connect(formant1);
      voiceTrim.connect(formant2);

      osc.start(startT);
      vib.start(startT);
      osc.stop(startT + dur + 0.03);
      vib.stop(startT + dur + 0.03);
    });

    // Subtle breathy crowd consonance layer
    this.playNoiseBurst(ctx, dest, startT + 0.04, dur * 0.85, 2050, 'bandpass', 0.11, 2.8, 2450);
  }

  private sfxSqueakWipe(ctx: AudioContext, dest: AudioNode, t: number): void {
    // High-pitched rubber squeegee window-glass squeak (キュッキュッ!)
    const strokes: Array<[number, number, number, number, number]> = [
      [0.0, 0.092, 1380, 2720, 1960],
      [0.11, 0.105, 1560, 3180, 2240],
    ];

    for (const [offset, dur, fStart, fPeak, fEnd] of strokes) {
      const st = t + offset;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      // Stick-slip rubber-on-glass resonant chirp
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fStart, st);
      osc.frequency.exponentialRampToValueAtTime(fPeak, st + dur * 0.62);
      osc.frequency.exponentialRampToValueAtTime(fEnd, st + dur);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(54, st);
      lfoGain.gain.setValueAtTime(115, st);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(0.28, st + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + dur);

      osc.connect(gain);
      gain.connect(dest);

      osc.start(st);
      lfo.start(st);
      osc.stop(st + dur + 0.02);
      lfo.stop(st + dur + 0.02);

      // Crisp wet glass friction sheen
      this.playNoiseBurst(ctx, dest, st, dur * 0.85, 3200, 'bandpass', 0.13, 4.5, 5200);
    }
  }

  // ---- 2 Commercial Retail Variety-Show SFX ----

  private sfxClapperboard(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Crisp authentic wooden film-slate snap (カチンッ!)
    // 1. Sharp transient impact click
    this.playNoiseBurst(ctx, dest, t, 0.014, 3800, 'highpass', 0.44, 1.4);
    this.playPitchBend(ctx, dest, 'triangle', 1850, 520, t, 0.016, 0.36, 0.0008);

    // 2. Woody bandpass slap (~950Hz body + ~1600Hz resonant pop)
    this.playNoiseBurst(ctx, dest, t, 0.048, 950, 'bandpass', 0.56, 4.2, 680);
    this.playTone(ctx, dest, 'triangle', 940, t, 0.068, 0.34, 0.0008);

    this.playNoiseBurst(ctx, dest, t + 0.002, 0.042, 1600, 'bandpass', 0.5, 4.8, 1180);
    this.playPitchBend(ctx, dest, 'sine', 1680, 1280, t, 0.055, 0.28, 0.0008);

    // 3. Hardwood slap overtone + subtle studio snap reflection
    this.playTone(ctx, dest, 'sine', 2580, t, 0.042, 0.14, 0.001);
    this.playNoiseBurst(ctx, dest, t + 0.019, 0.032, 980, 'bandpass', 0.12, 3.6);
  }

  private sfxAchievement(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Joyful sparkling coin-trophy chime arpeggio (ティロリロン♪ — C6-E6-G6-C7)
    const arpeggio: Array<[number, number, number]> = [
      [0.0, 1046.5, 0.28], // C6
      [0.072, 1318.51, 0.28], // E6
      [0.144, 1567.98, 0.32], // G6
      [0.228, 2093.0, 0.68], // C7
    ];

    arpeggio.forEach(([offset, hz, dur], idx) => {
      const nt = t + offset;
      const isFinale = idx === arpeggio.length - 1;
      this.playTone(ctx, dest, 'sine', hz, nt, dur, isFinale ? 0.26 : 0.2, 0.002);
      this.playTone(ctx, dest, 'triangle', hz * 2, nt, dur * 0.58, isFinale ? 0.095 : 0.065, 0.0015);
      if (isFinale) {
        // Shimmering bell beat + warm harmonic cushion + top sparkle ping
        this.playTone(ctx, dest, 'sine', 2096.2, nt, 0.64, 0.12, 0.002);
        this.playTone(ctx, dest, 'sine', 1567.98, nt, 0.52, 0.09, 0.004);
        this.playTone(ctx, dest, 'sine', 3135.96, nt + 0.045, 0.44, 0.08, 0.002);
        this.playNoiseBurst(ctx, dest, nt, 0.02, 5200, 'highpass', 0.08, 1.2);
      }
    });
  }
}
