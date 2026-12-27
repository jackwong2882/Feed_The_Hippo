import type { ScreenSplatKind } from '../types';

export type ParticleKind =
  | 'watermelon_juice'
  | 'sparkles'
  | 'fire'
  | 'blood_sweat'
  | 'likes_6k'
  | 'mud_mosaic'
  | 'water_splash';

type ImpactStyle = 'tsukkomi' | 'happy' | 'danger' | 'fever' | 'void';

interface Particle {
  shape: 'drop' | 'seed' | 'star' | 'flame' | 'smoke' | 'badge' | 'mud' | 'ripple';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  age: number;
  life: number;
  gravity: number;
  color: string;
  accent?: string;
  label?: string;
}

interface MangaImpact {
  text: string;
  style: ImpactStyle;
  x: number;
  y: number;
  age: number;
  life: number;
  tilt: number;
}

interface HarisenSlap {
  x: number;
  y: number;
  age: number;
  life: number;
}

interface MosaicCell {
  col: number;
  row: number;
  color: string;
  dripOffset: number;
}

interface ScreenSplatter {
  kind: ScreenSplatKind;
  nx: number;
  ny: number;
  health: number;
  age: number;
  maxLife: number;
  scale: number;
  rotation: number;
  wipeFlash: number;
  seed: number;
}

const MAX_PARTICLES = 240;
const MAX_SCREEN_SPLATTERS = 8;

const SOCIAL_BADGES: ReadonlyArray<{ label: string; color: string; bg: string }> = [
  { label: '👍 6K', color: '#1d4ed8', bg: '#eff6ff' },
  { label: '💬 15', color: '#0f766e', bg: '#f0fdfa' },
  { label: '❤️ 999', color: '#be123c', bg: '#fff1f2' },
  { label: '↗️ 6', color: '#4338ca', bg: '#eef2ff' },
  { label: '🔥 バズ中', color: '#c2410c', bg: '#fff7ed' },
  { label: '👀 12K', color: '#334155', bg: '#f8fafc' },
];

const MOSAIC_PALETTE = [
  '#5d4023',
  '#4f371d',
  '#6e4e2a',
  '#574b2a',
  '#44361d',
  '#7b5a32',
  '#63522b',
  '#3e2d18',
];

export class GagEffects {
  private particles: Particle[] = [];
  private impacts: MangaImpact[] = [];
  private slaps: HarisenSlap[] = [];
  private splatters: ScreenSplatter[] = [];
  private windStrength = 0;

  private lastLogicalW = 960;
  private lastLogicalH = 600;

  private freezeTimer = 0;
  private freezeDuration = 0;
  private zoomTargetX = 480;
  private zoomTargetY = 285;
  private currentZoom = 1;

  private shakeTimer = 0;
  private shakeDuration = 0;
  private shakeIntensity = 0;
  private shakeX = 0;
  private shakeY = 0;
  private shakeAngle = 0;

  private mosaicTimer = 0;
  private mosaicDuration = 0;
  private mosaicCells: MosaicCell[] = [];
  private mosaicSeedCols = 24;
  private mosaicSeedRows = 14;
  private elapsed = 0;

  public triggerMangaImpact(
    text: string,
    style: ImpactStyle,
    x?: number,
    y?: number
  ): void {
    const w = this.lastLogicalW;
    const h = this.lastLogicalH;
    const jitterSpan = w < 680 ? 54 : 90;
    const baseX = x ?? w * 0.5 + (Math.random() - 0.5) * jitterSpan;
    const baseY = y ?? (style === 'void' ? 165 : 150) + (Math.random() - 0.5) * 36;
    const minX = Math.min(130, w * 0.24);
    const maxX = Math.max(w - 130, w * 0.76);
    const maxY = Math.max(430, h * 0.68);
    const tilt =
      style === 'void'
        ? -0.02 + (Math.random() - 0.5) * 0.03
        : -0.14 + Math.random() * 0.28;

    this.impacts.push({
      text,
      style,
      x: Math.max(minX, Math.min(maxX, baseX)),
      y: Math.max(76, Math.min(maxY, baseY)),
      age: 0,
      life: style === 'fever' ? 1.45 : style === 'void' ? 1.6 : 1.15,
      tilt,
    });
    if (this.impacts.length > 5) {
      this.impacts.shift();
    }
  }

  public triggerHarisenSlap(x: number, y: number): void {
    this.slaps.push({
      x,
      y,
      age: 0,
      life: 0.68,
    });
    if (this.slaps.length > 3) {
      this.slaps.shift();
    }
    this.triggerScreenShake(12, 0.24);
  }

  public triggerFreezeZoom(durationSec: number, targetX: number, targetY: number): void {
    const safeDur = Math.max(0.15, durationSec);
    if (safeDur >= this.freezeTimer) {
      this.freezeDuration = safeDur;
      this.freezeTimer = safeDur;
    }
    this.zoomTargetX = targetX;
    this.zoomTargetY = targetY;
  }

  public triggerParticles(kind: ParticleKind, x: number, y: number): void {
    switch (kind) {
      case 'watermelon_juice':
        this.spawnWatermelonJuice(x, y);
        break;
      case 'sparkles':
        this.spawnSparkles(x, y);
        break;
      case 'fire':
        this.spawnFire(x, y);
        break;
      case 'blood_sweat':
        this.spawnBloodSweat(x, y);
        break;
      case 'likes_6k':
        this.spawnLikes6k(x, y);
        break;
      case 'mud_mosaic':
        this.spawnMudMosaic(x, y);
        break;
      case 'water_splash':
        this.spawnWaterSplash(x, y);
        break;
    }
    if (this.particles.length > MAX_PARTICLES) {
      this.particles.splice(0, this.particles.length - MAX_PARTICLES);
    }
  }

  public triggerScreenShake(intensity: number, durationSec: number): void {
    const safeDur = Math.max(0.05, durationSec);
    if (intensity >= this.shakeIntensity || this.shakeTimer <= 0.02) {
      this.shakeIntensity = intensity;
      this.shakeDuration = safeDur;
      this.shakeTimer = safeDur;
    } else {
      this.shakeTimer = Math.max(this.shakeTimer, safeDur);
      this.shakeDuration = Math.max(this.shakeDuration, this.shakeTimer);
    }
  }

  public addScreenSplatter(
    kind: ScreenSplatKind,
    normX?: number,
    normY?: number
  ): void {
    const defaultNx =
      kind === 'cabbage_leaf'
        ? 0.36 + Math.random() * 0.28
        : 0.22 + Math.random() * 0.56;
    const defaultNy =
      kind === 'cabbage_leaf'
        ? 0.34 + Math.random() * 0.22
        : 0.24 + Math.random() * 0.36;

    const rawNx = normX !== undefined && Number.isFinite(normX) ? normX : defaultNx;
    const rawNy = normY !== undefined && Number.isFinite(normY) ? normY : defaultNy;
    const nx = Math.max(0.15, Math.min(0.85, rawNx));
    const ny = Math.max(0.15, Math.min(0.85, rawNy));

    const scale =
      kind === 'cabbage_leaf'
        ? 1.06 + Math.random() * 0.14
        : 0.92 + Math.random() * 0.18;
    const rotation =
      kind === 'mud_blob'
        ? (Math.random() - 0.5) * 0.22
        : (Math.random() - 0.5) * 0.36;

    this.splatters.push({
      kind,
      nx,
      ny,
      health: 1.0,
      age: 0,
      maxLife: 8.5,
      scale,
      rotation,
      wipeFlash: 0,
      seed: Math.random() * 1000,
    });

    if (this.splatters.length > MAX_SCREEN_SPLATTERS) {
      this.splatters.shift();
    }
  }

  public wipeScreenAt(
    logicalX: number,
    logicalY: number,
    logicalW: number,
    logicalH: number
  ): number {
    const w = logicalW > 0 ? logicalW : this.lastLogicalW;
    const h = logicalH > 0 ? logicalH : this.lastLogicalH;
    this.lastLogicalW = w;
    this.lastLogicalH = h;

    let wipedCount = 0;
    for (let i = this.splatters.length - 1; i >= 0; i--) {
      const splat = this.splatters[i];
      const cx = splat.nx * w;
      const cy = splat.ny * h;
      const dist = Math.hypot(logicalX - cx, logicalY - cy);
      if (dist <= 105) {
        splat.health -= 0.42;
        splat.wipeFlash = 0.15;
        this.spawnSoapFoamSparkles(logicalX, logicalY);

        if (splat.health <= 0) {
          this.splatters.splice(i, 1);
          this.triggerParticles('sparkles', cx, cy);
          wipedCount += 1;
        }
      }
    }

    if (this.particles.length > MAX_PARTICLES) {
      this.particles.splice(0, this.particles.length - MAX_PARTICLES);
    }
    return wipedCount;
  }

  public hasScreenMess(): boolean {
    return this.splatters.length > 0;
  }

  public setWindEffect(windStrength: number): void {
    if (!Number.isFinite(windStrength)) {
      this.windStrength = 0;
      return;
    }
    this.windStrength = Math.max(-1, Math.min(1, windStrength));
  }

  public isFrozen(): boolean {
    return this.freezeTimer > 0;
  }

  public reset(): void {
    this.particles = [];
    this.impacts = [];
    this.slaps = [];
    this.splatters = [];
    this.windStrength = 0;
    this.freezeTimer = 0;
    this.freezeDuration = 0;
    this.currentZoom = 1;
    this.shakeTimer = 0;
    this.shakeDuration = 0;
    this.shakeIntensity = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.shakeAngle = 0;
    this.mosaicTimer = 0;
    this.mosaicDuration = 0;
    this.mosaicCells = [];
  }

  public update(dt: number): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += safeDt;

    // Update freeze zoom curve
    if (this.freezeTimer > 0) {
      this.freezeTimer = Math.max(0, this.freezeTimer - safeDt);
      const progress =
        this.freezeDuration > 0 ? 1 - this.freezeTimer / this.freezeDuration : 1;
      const zoomFactor = this.computeZoomEnvelope(progress);
      this.currentZoom = 1 + 0.55 * zoomFactor;
    } else {
      this.currentZoom += (1 - this.currentZoom) * Math.min(1, safeDt * 18);
      if (Math.abs(this.currentZoom - 1) < 0.002) {
        this.currentZoom = 1;
      }
    }

    // Update screen shake
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - safeDt);
      const falloff =
        this.shakeDuration > 0 ? this.shakeTimer / this.shakeDuration : 0;
      const amp = this.shakeIntensity * falloff;
      this.shakeX = (Math.random() * 2 - 1) * amp;
      this.shakeY = (Math.random() * 2 - 1) * amp;
      this.shakeAngle = (Math.random() * 2 - 1) * amp * 0.0014;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
      this.shakeAngle = 0;
      this.shakeIntensity = 0;
    }

    // Update mud mosaic timer
    if (this.mosaicTimer > 0) {
      this.mosaicTimer = Math.max(0, this.mosaicTimer - safeDt);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += safeDt;
      if (p.age >= p.life) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.rotation += p.vRot * safeDt;

      if (p.shape === 'flame') {
        p.size += safeDt * 24;
        p.vx *= Math.pow(0.25, safeDt);
      } else if (p.shape === 'smoke') {
        p.size += safeDt * 34;
        p.vx *= Math.pow(0.4, safeDt);
      } else if (p.shape === 'badge') {
        p.vx *= Math.pow(0.22, safeDt);
        p.x += Math.sin(this.elapsed * 5.2 + i) * 18 * safeDt;
      } else if (p.shape === 'star') {
        p.x += Math.sin(this.elapsed * 4.5 + i * 1.7) * 14 * safeDt;
      } else if (p.shape === 'ripple') {
        p.size += safeDt * 118;
      }
    }

    // Update manga impact texts
    for (let i = this.impacts.length - 1; i >= 0; i--) {
      const imp = this.impacts[i];
      imp.age += safeDt;
      if (imp.age >= imp.life) {
        this.impacts.splice(i, 1);
      }
    }

    // Update harisen slaps
    for (let i = this.slaps.length - 1; i >= 0; i--) {
      const slap = this.slaps[i];
      slap.age += safeDt;
      if (slap.age >= slap.life) {
        this.slaps.splice(i, 1);
      }
    }

    // Update 4th-wall camera glass splatters
    for (let i = this.splatters.length - 1; i >= 0; i--) {
      const splat = this.splatters[i];
      splat.age += safeDt;
      if (splat.age >= splat.maxLife || splat.health <= 0) {
        this.splatters.splice(i, 1);
        continue;
      }
      splat.ny = Math.min(0.85, splat.ny + safeDt * 0.018);
      if (splat.wipeFlash > 0) {
        splat.wipeFlash = Math.max(0, splat.wipeFlash - safeDt);
      }
    }
  }

  public applyCameraTransform(
    ctx: CanvasRenderingContext2D,
    logicalW: number,
    logicalH: number
  ): void {
    this.lastLogicalW = logicalW;
    this.lastLogicalH = logicalH;

    ctx.translate(logicalW * 0.5 + this.shakeX, logicalH * 0.5 + this.shakeY);
    if (this.shakeAngle !== 0) {
      ctx.rotate(this.shakeAngle);
    }

    const s = this.currentZoom;
    if (s > 1.001) {
      const blend = Math.min(1, (s - 1) / 0.55);
      const halfSpanX = logicalW / (2 * s);
      const halfSpanY = logicalH / (2 * s);
      const clampedX = Math.max(halfSpanX, Math.min(logicalW - halfSpanX, this.zoomTargetX));
      const clampedY = Math.max(halfSpanY, Math.min(logicalH - halfSpanY, this.zoomTargetY));
      const camX = logicalW * 0.5 + (clampedX - logicalW * 0.5) * blend;
      const camY = logicalH * 0.5 + (clampedY - logicalH * 0.5) * blend;

      ctx.scale(s, s);
      ctx.translate(-camX, -camY);
    } else {
      ctx.translate(-logicalW * 0.5, -logicalH * 0.5);
    }
  }

  public renderOverlays(
    ctx: CanvasRenderingContext2D,
    logicalW: number,
    logicalH: number
  ): void {
    this.lastLogicalW = logicalW;
    this.lastLogicalH = logicalH;

    // 1. Anime concentration speed lines during freeze zoom (集中線)
    if (this.currentZoom > 1.03) {
      this.renderSpeedLines(ctx, logicalW, logicalH);
    }

    // 2. Crazy zoo wind gust ribbons & swirling leaves
    if (Math.abs(this.windStrength) > 0.05) {
      this.renderWindGusts(ctx, logicalW, logicalH);
    }

    // 3. Active particles
    this.renderParticles(ctx);

    // 4. Mud pixel-mosaic censorship overlay
    if (this.mosaicTimer > 0) {
      this.renderMudMosaic(ctx, logicalW, logicalH);
    }

    // 5. Harisen slap animation
    for (const slap of this.slaps) {
      this.renderHarisenSlap(ctx, slap, logicalW);
    }

    // 6. Manga impact callouts on top
    for (const imp of this.impacts) {
      this.renderMangaImpact(ctx, imp, logicalW, logicalH);
    }

    // 7. 4th-wall camera glass splatters right on top of the screen lens
    if (this.splatters.length > 0) {
      this.renderScreenSplatters(ctx, logicalW, logicalH);
    }
  }

  private computeZoomEnvelope(p: number): number {
    if (p < 0.14) {
      // Crisp punch-in easeOutBack-like snap
      const u = p / 0.14;
      return 1 - Math.pow(1 - u, 3);
    }
    if (p < 0.78) {
      // Hold zoomed in with subtle dramatic breath pulse
      return 0.96 + 0.04 * Math.sin((p - 0.14) * Math.PI * 6);
    }
    // Smooth ease-out zoom back
    const u = (p - 0.78) / 0.22;
    return Math.pow(1 - u, 2);
  }

  // ---- Particle spawners ----

  private spawnWatermelonJuice(x: number, y: number): void {
    for (let i = 0; i < 26; i++) {
      const ang = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9 + (Math.random() < 0.35 ? Math.PI : 0);
      const speed = 150 + Math.random() * 290;
      const colors = ['#ff2e55', '#ff546e', '#e11d48', '#fb7185'];
      this.particles.push({
        shape: 'drop',
        x: x + (Math.random() - 0.5) * 32,
        y: y + (Math.random() - 0.5) * 18,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 90,
        size: 5 + Math.random() * 8,
        rotation: 0,
        vRot: 0,
        age: 0,
        life: 0.55 + Math.random() * 0.4,
        gravity: 640,
        color: colors[i % colors.length],
        accent: '#ffd6de',
      });
    }
    for (let i = 0; i < 10; i++) {
      const ang = Math.random() * Math.PI * 2;
      const speed = 180 + Math.random() * 260;
      this.particles.push({
        shape: 'seed',
        x,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 150,
        size: 6 + Math.random() * 3.5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 16,
        age: 0,
        life: 0.8 + Math.random() * 0.35,
        gravity: 720,
        color: '#1e191d',
        accent: '#594f56',
      });
    }
  }

  private spawnSparkles(x: number, y: number): void {
    const colors = ['#ffe966', '#ffffff', '#ff9cd4', '#fef08a', '#f9a8d4'];
    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 195;
      this.particles.push({
        shape: 'star',
        x: x + (Math.random() - 0.5) * 110,
        y: y + (Math.random() - 0.5) * 70,
        vx: Math.cos(ang) * speed * 0.65,
        vy: -55 - Math.random() * 135,
        size: 9 + Math.random() * 14,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 4,
        age: 0,
        life: 0.75 + Math.random() * 0.6,
        gravity: -18,
        color: colors[i % colors.length],
        accent: '#fffbe6',
      });
    }
  }

  private spawnFire(x: number, y: number): void {
    const colors = ['#fff480', '#ffbe2e', '#ff6d1f', '#e62e1e'];
    for (let i = 0; i < 24; i++) {
      const spread = (Math.random() - 0.5) * 1.45;
      const speed = 90 + Math.random() * 210;
      this.particles.push({
        shape: 'flame',
        x: x + (Math.random() - 0.5) * 48,
        y: y + (Math.random() - 0.5) * 20,
        vx: Math.sin(spread) * speed,
        vy: -130 - Math.random() * 240,
        size: 13 + Math.random() * 14,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 3,
        age: 0,
        life: 0.42 + Math.random() * 0.34,
        gravity: -110,
        color: colors[i % colors.length],
        accent: '#fff8c4',
      });
    }
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        shape: 'smoke',
        x: x + (Math.random() - 0.5) * 55,
        y: y - 10,
        vx: (Math.random() - 0.5) * 90,
        vy: -90 - Math.random() * 90,
        size: 14 + Math.random() * 10,
        rotation: 0,
        vRot: 0,
        age: 0,
        life: 0.65 + Math.random() * 0.35,
        gravity: -40,
        color: '#3f383b',
      });
    }
  }

  private spawnBloodSweat(x: number, y: number): void {
    const colors = ['#dc2646', '#ff4d6d', '#b91c3a', '#f43f5e'];
    for (let i = 0; i < 28; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const ang = side < 0
        ? Math.PI + 0.15 + Math.random() * 1.15
        : -0.15 - Math.random() * 1.15;
      const speed = 135 + Math.random() * 265;
      this.particles.push({
        shape: 'drop',
        x: x + side * (25 + Math.random() * 45),
        y: y - 15 + (Math.random() - 0.5) * 40,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 85,
        size: 6 + Math.random() * 8,
        rotation: 0,
        vRot: 0,
        age: 0,
        life: 0.6 + Math.random() * 0.45,
        gravity: 560,
        color: colors[i % colors.length],
        accent: '#ffd1dc',
      });
    }
  }

  private spawnLikes6k(x: number, y: number): void {
    for (let i = 0; i < 10; i++) {
      const preset = SOCIAL_BADGES[i % SOCIAL_BADGES.length];
      this.particles.push({
        shape: 'badge',
        x: x + (Math.random() - 0.5) * 140,
        y: y + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 190,
        vy: -120 - Math.random() * 115,
        size: 16,
        rotation: (Math.random() - 0.5) * 0.25,
        vRot: (Math.random() - 0.5) * 0.35,
        age: 0,
        life: 1.45 + Math.random() * 0.55,
        gravity: -28,
        color: preset.color,
        accent: preset.bg,
        label: preset.label,
      });
    }
  }

  private spawnMudMosaic(x: number, y: number): void {
    this.mosaicDuration = 2.0;
    this.mosaicTimer = 2.0;
    this.mosaicCells = [];

    const cols = this.mosaicSeedCols;
    const rows = this.mosaicSeedRows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Organic rounded splatter silhouette centered around the grid
        const nx = (c + 0.5) / cols - 0.5;
        const ny = (r + 0.5) / rows - 0.5;
        const dist = Math.sqrt(nx * nx * 1.15 + ny * ny * 1.65);
        const edgeNoise = Math.sin(c * 2.1 + r * 3.7) * 0.08 + Math.cos(r * 1.9 - c * 1.3) * 0.07;
        if (dist <= 0.53 + edgeNoise) {
          const color = MOSAIC_PALETTE[Math.floor(Math.random() * MOSAIC_PALETTE.length)];
          this.mosaicCells.push({
            col: c,
            row: r,
            color,
            dripOffset: dist > 0.35 ? Math.random() * 1.4 : 0,
          });
        }
      }
    }

    for (let i = 0; i < 22; i++) {
      const ang = Math.random() * Math.PI * 2;
      const speed = 150 + Math.random() * 340;
      this.particles.push({
        shape: 'mud',
        x,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 60,
        size: 11 + Math.random() * 18,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 6,
        age: 0,
        life: 0.75 + Math.random() * 0.55,
        gravity: 520,
        color: MOSAIC_PALETTE[i % MOSAIC_PALETTE.length],
      });
    }
    this.triggerScreenShake(14, 0.38);
  }

  private spawnWaterSplash(x: number, y: number): void {
    // Expanding concentric white/aqua water ripple rings on pond surface
    const rippleColors = ['#ffffff', '#a5f3fc', '#38bdf8'];
    for (let r = 0; r < 3; r++) {
      this.particles.push({
        shape: 'ripple',
        x,
        y: y + 4,
        vx: 0,
        vy: 0,
        size: 14 + r * 11,
        rotation: 0,
        vRot: 0,
        age: 0,
        life: 0.54 + r * 0.14,
        gravity: 0,
        color: rippleColors[r],
        accent: '#e0f2fe',
      });
    }

    // 22 vibrant cyan/aqua/white pond water droplets arcing upward & splashing outward
    const dropColors = ['#ffffff', '#67e8f9', '#22d3ee', '#38bdf8', '#bae6fd', '#06b6d4'];
    for (let i = 0; i < 22; i++) {
      const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 0.78;
      const speed = 165 + Math.random() * 275;
      this.particles.push({
        shape: 'drop',
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 65,
        size: 5 + Math.random() * 7.5,
        rotation: 0,
        vRot: 0,
        age: 0,
        life: 0.52 + Math.random() * 0.36,
        gravity: 690,
        color: dropColors[i % dropColors.length],
        accent: '#ffffff',
      });
    }
  }

  private spawnSoapFoamSparkles(x: number, y: number): void {
    const colors = ['#ffffff', '#67e8f9', '#a5f3fc', '#e0f2fe'];
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.random() * 0.8;
      const speed = 42 + Math.random() * 95;
      this.particles.push({
        shape: 'star',
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 26,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 35,
        size: 8 + Math.random() * 9,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 6,
        age: 0,
        life: 0.42 + Math.random() * 0.25,
        gravity: -24,
        color: colors[i % colors.length],
        accent: '#ffffff',
      });
    }
  }

  // ---- Overlay renderers ----

  private renderSpeedLines(
    ctx: CanvasRenderingContext2D,
    logicalW: number,
    logicalH: number
  ): void {
    const isPortrait = logicalW < 680 || logicalH > logicalW * 1.02;
    const intensity = Math.min(1, (this.currentZoom - 1) / 0.42);
    const cx = logicalW * 0.5;
    const cy = isPortrait ? logicalH * 0.37 : logicalH * 0.47;
    const radialScale = isPortrait ? 0.76 : 1.0;
    const outerR = Math.hypot(logicalW, logicalH) * 0.72;
    const stepTick = Math.floor(this.elapsed * 20);

    ctx.save();
    // Subtle dramatic vignette flash
    const vig = ctx.createRadialGradient(cx, cy, 130 * radialScale, cx, cy, outerR);
    vig.addColorStop(0, 'rgba(255,255,255,0)');
    vig.addColorStop(0.68, `rgba(255,255,255,${0.08 * intensity})`);
    vig.addColorStop(1, `rgba(20,16,24,${0.36 * intensity})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, logicalW, logicalH);

    // Alternating sharp manga speed wedges (集中線)
    const count = 56;
    for (let i = 0; i < count; i++) {
      const hash = Math.sin(i * 12.9898 + stepTick * 78.233) * 43758.5453;
      const rand = hash - Math.floor(hash);
      const angle = (i / count) * Math.PI * 2 + (rand - 0.5) * 0.04;
      const innerDist = (175 + rand * 120) * radialScale;
      const width = 0.012 + rand * 0.032;

      const x0 = cx + Math.cos(angle) * innerDist;
      const y0 = cy + Math.sin(angle) * (innerDist * 0.78);
      const x1 = cx + Math.cos(angle - width) * outerR;
      const y1 = cy + Math.sin(angle - width) * outerR;
      const x2 = cx + Math.cos(angle + width) * outerR;
      const y2 = cy + Math.sin(angle + width) * outerR;

      ctx.fillStyle =
        i % 4 === 0
          ? `rgba(255,255,255,${0.55 * intensity})`
          : `rgba(18,14,20,${(0.62 + rand * 0.25) * intensity})`;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp comic border frame pulse
    ctx.strokeStyle = `rgba(255,255,255,${0.5 * intensity})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, logicalW - 6, logicalH - 6);
    ctx.restore();
  }

  private renderParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      const t = p.age / p.life;
      const alpha = t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) / 0.3);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);

      switch (p.shape) {
        case 'drop': {
          const velAngle = Math.atan2(p.vy, p.vx);
          ctx.rotate(velAngle + Math.PI * 0.5);
          ctx.fillStyle = p.color;
          ctx.strokeStyle = '#23191f';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.45);
          ctx.quadraticCurveTo(p.size * 0.9, p.size * 0.1, 0, p.size * 0.9);
          ctx.quadraticCurveTo(-p.size * 0.9, p.size * 0.1, 0, -p.size * 1.45);
          ctx.fill();
          ctx.stroke();

          if (p.accent) {
            ctx.fillStyle = p.accent;
            ctx.beginPath();
            ctx.ellipse(-p.size * 0.24, -p.size * 0.12, p.size * 0.2, p.size * 0.42, -0.3, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }
        case 'ripple': {
          const fade = Math.max(0, 1 - t);
          ctx.globalAlpha = fade * 0.88;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1.5, 4.2 * (1 - t * 0.65));
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();

          if (p.accent && t < 0.6) {
            ctx.globalAlpha = fade * 0.46;
            ctx.strokeStyle = p.accent;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size * 0.7, p.size * 0.23, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }
        case 'seed': {
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.58, p.size, 0, 0, Math.PI * 2);
          ctx.fill();
          if (p.accent) {
            ctx.fillStyle = p.accent;
            ctx.beginPath();
            ctx.ellipse(-p.size * 0.18, -p.size * 0.22, p.size * 0.16, p.size * 0.35, 0.2, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }
        case 'star': {
          const pulse = 0.72 + 0.38 * Math.sin(p.age * 16 + p.rotation);
          ctx.rotate(p.rotation);
          ctx.scale(pulse, pulse);
          this.drawFourPointStar(ctx, p.size, p.color, p.accent ?? '#ffffff');
          break;
        }
        case 'flame': {
          const fade = Math.max(0, 1 - t);
          ctx.globalAlpha = fade * 0.92;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = p.accent ?? '#fff7c2';
          ctx.beginPath();
          ctx.arc(0, p.size * 0.18, p.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'smoke': {
          ctx.globalAlpha = Math.max(0, (1 - t) * 0.46);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'mud': {
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.strokeStyle = '#2d2113';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.74, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          break;
        }
        case 'badge': {
          const popScale = t < 0.15 ? 0.3 + (t / 0.15) * 0.85 : t < 0.25 ? 1.15 - ((t - 0.15) / 0.1) * 0.15 : 1;
          ctx.rotate(p.rotation);
          ctx.scale(popScale, popScale);
          const text = p.label ?? '👍 6K';
          ctx.font = '800 16px "Hiragino Kaku Gothic ProN", "Noto Sans TC", "Segoe UI", sans-serif';
          const tw = ctx.measureText(text).width;
          const pw = tw + 22;
          const ph = 30;
          // Hard comic shadow
          ctx.fillStyle = 'rgba(20,16,24,0.35)';
          this.roundRect(ctx, -pw * 0.5 + 3, -ph * 0.5 + 3, pw, ph, 15);
          ctx.fill();
          // Pill body
          ctx.fillStyle = p.accent ?? '#ffffff';
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.5;
          this.roundRect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 15);
          ctx.fill();
          ctx.stroke();
          // Label
          ctx.fillStyle = p.color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, 0, 1);
          break;
        }
      }
      ctx.restore();
    }
  }

  private drawFourPointStar(
    ctx: CanvasRenderingContext2D,
    r: number,
    outerColor: string,
    innerColor: string
  ): void {
    const inner = r * 0.24;
    ctx.fillStyle = outerColor;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(inner, -inner, r, 0);
    ctx.quadraticCurveTo(inner, inner, 0, r);
    ctx.quadraticCurveTo(-inner, inner, -r, 0);
    ctx.quadraticCurveTo(-inner, -inner, 0, -r);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = innerColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  private renderMudMosaic(
    ctx: CanvasRenderingContext2D,
    logicalW: number,
    logicalH: number
  ): void {
    const isPortrait = logicalW < 680 || logicalH > logicalW * 1.02;
    const progress = this.mosaicDuration > 0 ? 1 - this.mosaicTimer / this.mosaicDuration : 1;
    const alpha = progress > 0.82 ? Math.max(0, 1 - (progress - 0.82) / 0.18) : 1;
    const cellSize = isPortrait ? Math.max(18, Math.round(logicalW / 27)) : 26;
    const cellW = cellSize;
    const cellH = cellSize;
    const gridW = this.mosaicSeedCols * cellW;
    const gridH = this.mosaicSeedRows * cellH;
    const centerY = logicalH * (isPortrait ? 0.39 : 0.44);
    const ox = (logicalW - gridW) * 0.5;
    const oy = centerY - gridH * 0.5;
    const dripScale = isPortrait ? 26 : 34;
    const flickerTick = Math.floor(this.elapsed * 9);

    ctx.save();
    ctx.globalAlpha = alpha * 0.94;

    // Slight earthy backdrop glow behind pixelated censorship cluster
    const glowR = isPortrait ? Math.min(250, logicalW * 0.46) : 300;
    const splatterGrad = ctx.createRadialGradient(
      logicalW * 0.5,
      centerY,
      50,
      logicalW * 0.5,
      centerY,
      glowR
    );
    splatterGrad.addColorStop(0, 'rgba(62, 45, 24, 0.58)');
    splatterGrad.addColorStop(1, 'rgba(62, 45, 24, 0)');
    ctx.fillStyle = splatterGrad;
    ctx.fillRect(0, 0, logicalW, logicalH);

    // Chunky Japanese TV pixel-mosaic squares
    for (let i = 0; i < this.mosaicCells.length; i++) {
      const cell = this.mosaicCells[i];
      const drip = cell.dripOffset * progress * dripScale;
      const cx = ox + cell.col * cellW;
      const cy = oy + cell.row * cellH + drip;
      const shimmerIdx = (i + flickerTick) % MOSAIC_PALETTE.length;
      ctx.fillStyle = (i + flickerTick) % 5 === 0 ? MOSAIC_PALETTE[shimmerIdx] : cell.color;
      ctx.fillRect(cx, cy, cellW + 0.5, cellH + 0.5);
    }

    // Subtle mosaic grid bevel lines for authentic TV censor look
    ctx.strokeStyle = 'rgba(28, 20, 12, 0.25)';
    ctx.lineWidth = 1;
    for (const cell of this.mosaicCells) {
      const drip = cell.dripOffset * progress * dripScale;
      ctx.strokeRect(ox + cell.col * cellW, oy + cell.row * cellH + drip, cellW, cellH);
    }

    // Classic variety-TV hazard censorship bar across center
    ctx.globalAlpha = alpha;
    const barW = Math.min(468, Math.round(logicalW * 0.84));
    const barH = isPortrait ? 48 : 54;
    const barX = (logicalW - barW) * 0.5;
    const barY = centerY - barH * 0.5;

    ctx.save();
    ctx.translate(logicalW * 0.5, centerY);
    ctx.rotate(-0.045);
    ctx.translate(-logicalW * 0.5, -centerY);

    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.fillRect(barX + 5, barY + 5, barW, barH);

    // Yellow-black hazard border
    ctx.save();
    ctx.beginPath();
    ctx.rect(barX, barY, barW, barH);
    ctx.clip();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = '#181416';
    for (let sx = barX - barH; sx < barX + barW + barH; sx += 26) {
      ctx.beginPath();
      ctx.moveTo(sx, barY);
      ctx.lineTo(sx + 13, barY);
      ctx.lineTo(sx + 13 - 20, barY + barH);
      ctx.lineTo(sx - 20, barY + barH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Inner dark tape strip
    ctx.fillStyle = '#181416';
    ctx.fillRect(barX + 8, barY + 8, barW - 16, barH - 16);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(barX + 2, barY + 2, barW - 4, barH - 4);

    const censorFontPx = isPortrait ? 19 : 22;
    ctx.font = `900 ${censorFontPx}px "Hiragino Kaku Gothic ProN", "Noto Sans TC", "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde047';
    ctx.fillText('⚠️ 自粛モザイク中 / CENSORED', logicalW * 0.5, centerY + 1, barW - 28);
    ctx.restore();

    ctx.restore();
  }

  private renderHarisenSlap(
    ctx: CanvasRenderingContext2D,
    slap: HarisenSlap,
    logicalW: number
  ): void {
    const t = slap.age / slap.life;
    const vwScale = logicalW < 680 ? 0.84 : 1.0;
    ctx.save();

    // Phase 1: swooping paper fan coming in from upper-right
    // Phase 2: impact starburst + recoil
    const hitPoint = 0.17;
    let angle: number;
    let scale = 1;
    let alpha = 1;
    let ox = slap.x;
    let oy = slap.y;

    if (t < hitPoint) {
      const u = t / hitPoint;
      const ease = 1 - Math.pow(1 - u, 3);
      angle = -1.65 + ease * 1.48;
      ox = slap.x + (1 - ease) * 145 * vwScale;
      oy = slap.y - (1 - ease) * 90 * vwScale;
      scale = (0.85 + ease * 0.35) * vwScale;
    } else {
      const u = (t - hitPoint) / (1 - hitPoint);
      angle = -0.17 + Math.sin(u * Math.PI * 5) * 0.14 * (1 - u) + u * 0.38;
      scale = (1.2 - u * 0.18) * vwScale;
      alpha = u > 0.58 ? Math.max(0, 1 - (u - 0.58) / 0.42) : 1;
    }

    // Impact starburst flash right after contact
    if (t >= hitPoint && t < 0.46) {
      const bu = (t - hitPoint) / (0.46 - hitPoint);
      ctx.save();
      ctx.translate(slap.x, slap.y);
      ctx.scale(vwScale, vwScale);
      ctx.globalAlpha = Math.max(0, 1 - bu * bu);
      const spikes = 13;
      const outer = 62 + bu * 78;
      const inner = 26 + bu * 22;

      // Outer crimson/vermilion burst
      ctx.fillStyle = '#ff3b1f';
      ctx.strokeStyle = '#1d161b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 + 0.1;
        const r = i % 2 === 0 ? outer : inner;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner bright yellow-white flash
      ctx.fillStyle = '#fff59d';
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 + 0.1;
        const r = (i % 2 === 0 ? outer : inner) * 0.66;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // White shock ring
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, 6 * (1 - bu));
      ctx.beginPath();
      ctx.arc(0, 0, 32 + bu * 105, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Swooshing motion smear streaks during whip-in
    if (t < hitPoint + 0.08) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 0.72 * (1 - t / (hitPoint + 0.08)));
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 7 * vwScale;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(slap.x + 125 * vwScale, slap.y + 85 * vwScale, (135 + i * 24) * vwScale, -2.5, -1.3);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Pleated white Japanese paper fan (ハリセン)
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(ox + 95 * vwScale, oy + 72 * vwScale);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Handle grip (wrapped red tape)
    const fanLen = 198;
    const baseHalfW = 14;
    const tipHalfW = 52;

    // Shadow
    ctx.fillStyle = 'rgba(20, 16, 24, 0.28)';
    ctx.beginPath();
    ctx.moveTo(-baseHalfW + 6, 10);
    ctx.lineTo(-tipHalfW + 6, -fanLen + 10);
    ctx.lineTo(tipHalfW + 6, -fanLen + 10);
    ctx.lineTo(baseHalfW + 6, 10);
    ctx.closePath();
    ctx.fill();

    // Pleated accordion white paper stripes
    const pleats = 7;
    for (let i = 0; i < pleats; i++) {
      const f0 = i / pleats;
      const f1 = (i + 1) / pleats;
      const bx0 = -baseHalfW + f0 * baseHalfW * 2;
      const bx1 = -baseHalfW + f1 * baseHalfW * 2;
      const tx0 = -tipHalfW + f0 * tipHalfW * 2;
      const tx1 = -tipHalfW + f1 * tipHalfW * 2;

      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(bx0, 0);
      ctx.lineTo(tx0, -fanLen);
      ctx.lineTo(tx1, -fanLen);
      ctx.lineTo(bx1, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx1, 0);
      ctx.lineTo(tx1, -fanLen);
      ctx.stroke();
    }

    // Bold sumi outline around fan
    ctx.strokeStyle = '#1c161c';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-baseHalfW, 0);
    ctx.lineTo(-tipHalfW, -fanLen);
    ctx.lineTo(tipHalfW, -fanLen);
    ctx.lineTo(baseHalfW, 0);
    ctx.closePath();
    ctx.stroke();

    // Red comedy grip tape near bottom
    ctx.fillStyle = '#e11d48';
    ctx.strokeStyle = '#1c161c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-baseHalfW - 1, -2);
    ctx.lineTo(-baseHalfW - 6, -42);
    ctx.lineTo(baseHalfW + 6, -42);
    ctx.lineTo(baseHalfW + 1, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Crisp onomatopoeia pop ("バシィッ!")
    if (t >= hitPoint && t < 0.65) {
      const pu = (t - hitPoint) / (0.65 - hitPoint);
      const pop = (pu < 0.18 ? 0.4 + (pu / 0.18) * 0.9 : 1.3 - Math.min(0.3, (pu - 0.18) * 1.1)) * vwScale;
      const popX = Math.max(96, Math.min(logicalW - 96, slap.x - 78 * vwScale));
      ctx.save();
      ctx.globalAlpha = pu > 0.6 ? Math.max(0, 1 - (pu - 0.6) / 0.4) : 1;
      ctx.translate(popX, slap.y - 58 * vwScale - pu * 22);
      ctx.rotate(-0.2);
      ctx.scale(pop, pop);
      ctx.font = 'italic 900 44px "Hiragino Kaku Gothic ProN", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.fillStyle = '#181218';
      ctx.fillText('バシィッ!', 5, 5);
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#181218';
      ctx.strokeText('バシィッ!', 0, 0);
      ctx.fillStyle = '#ffec2b';
      ctx.fillText('バシィッ!', 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  private renderMangaImpact(
    ctx: CanvasRenderingContext2D,
    imp: MangaImpact,
    logicalW: number,
    logicalH: number
  ): void {
    const t = imp.age / imp.life;
    let scale = 1;
    if (t < 0.12) {
      const u = t / 0.12;
      scale = 0.2 + Math.sin(u * Math.PI * 0.5) * 1.18;
    } else if (t < 0.24) {
      const u = (t - 0.12) / 0.12;
      scale = 1.38 - u * 0.38;
    } else {
      scale = 1 + Math.sin(imp.age * 11) * (imp.style === 'fever' ? 0.06 : 0.02);
    }

    const alpha = t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1;
    const driftY = imp.style === 'void' ? t * 24 : -t * 18;
    const jitterX = imp.style === 'danger' ? Math.sin(this.elapsed * 75) * 3.5 : 0;
    const jitterY = imp.style === 'danger' ? Math.cos(this.elapsed * 68) * 2.5 : 0;

    // Responsive impact font scaling & dynamic portrait-safe width clamp
    const fontScale = logicalW < 680 ? 0.82 : 1.0;
    let fontSize = (imp.text.length > 10 ? 44 : 58) * fontScale;
    if (imp.text.length > 16) fontSize = 34 * fontScale;
    fontSize = Math.round(fontSize);

    const fontFamily = '"Hiragino Kaku Gothic ProN", "Noto Sans TC", "Impact", "Segoe UI", sans-serif';
    ctx.save();
    ctx.font = `italic 900 ${fontSize}px ${fontFamily}`;
    const maxTextW = Math.min(660, logicalW * 0.86);
    let measuredW = ctx.measureText(imp.text).width;
    if (measuredW > maxTextW) {
      fontSize = Math.max(20, Math.floor(fontSize * (maxTextW / measuredW)));
      ctx.font = `italic 900 ${fontSize}px ${fontFamily}`;
      measuredW = ctx.measureText(imp.text).width;
    }

    const baseMinX = Math.min(130, logicalW * 0.24);
    const baseMaxX = Math.max(logicalW - 130, logicalW * 0.76);
    const halfTextPad = Math.min(logicalW * 0.45, measuredW * 0.5 + 18);
    const minX = Math.max(baseMinX, halfTextPad);
    const maxX = Math.min(baseMaxX, logicalW - halfTextPad);
    const drawX = minX <= maxX ? Math.max(minX, Math.min(maxX, imp.x)) : logicalW * 0.5;
    const drawY = Math.max(76, Math.min(Math.max(430, logicalH * 0.68), imp.y));

    ctx.globalAlpha = alpha;
    ctx.translate(drawX + jitterX, drawY + driftY + jitterY);
    ctx.rotate(imp.tilt);
    ctx.scale(scale, scale);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    const strokeScale = logicalW < 680 ? 0.82 : 1.0;

    // Style-specific backing decorations
    if (imp.style === 'void') {
      // Gloomy vertical manga rain/despair lines (||||)
      ctx.strokeStyle = 'rgba(30, 41, 82, 0.55)';
      ctx.lineWidth = 3 * strokeScale;
      const span = Math.min(logicalW * 0.4, 340, measuredW * 0.55);
      for (let lx = -span; lx <= span; lx += 16) {
        ctx.beginPath();
        ctx.moveTo(lx, -fontSize * 0.9);
        ctx.lineTo(lx, fontSize * 0.72 + ((Math.abs(lx) * 13) % 18));
        ctx.stroke();
      }
    } else if (imp.style === 'danger' || imp.style === 'tsukkomi') {
      // Hard oblique shadow behind text
      ctx.lineWidth = 14 * strokeScale;
      ctx.strokeStyle = '#140f16';
      ctx.fillStyle = '#140f16';
      ctx.strokeText(imp.text, 7 * strokeScale, 7 * strokeScale);
      ctx.fillText(imp.text, 7 * strokeScale, 7 * strokeScale);
    } else {
      ctx.lineWidth = 12 * strokeScale;
      ctx.strokeStyle = 'rgba(20, 14, 24, 0.75)';
      ctx.fillStyle = 'rgba(20, 14, 24, 0.75)';
      ctx.strokeText(imp.text, 5 * strokeScale, 6 * strokeScale);
    }

    // Thick outer comic outline & gradient fill
    let fill: string | CanvasGradient = '#ffe529';
    let innerStroke: string | null = null;
    let outerStroke = '#171117';

    switch (imp.style) {
      case 'tsukkomi': {
        const g = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
        g.addColorStop(0, '#fff248');
        g.addColorStop(1, '#ff9d1a');
        fill = g;
        innerStroke = '#e12d1d';
        outerStroke = '#171117';
        break;
      }
      case 'happy': {
        const g = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
        g.addColorStop(0, '#ff8acb');
        g.addColorStop(0.55, '#ffe066');
        g.addColorStop(1, '#ff68b4');
        fill = g;
        innerStroke = '#ffffff';
        outerStroke = '#7c1853';
        break;
      }
      case 'danger': {
        const g = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
        g.addColorStop(0, '#ff334b');
        g.addColorStop(0.65, '#b91c1c');
        g.addColorStop(1, '#3b0712');
        fill = g;
        innerStroke = '#fef08a';
        outerStroke = '#11090c';
        break;
      }
      case 'fever': {
        const hue = (this.elapsed * 260) % 360;
        const gradHalf = Math.min(190, Math.max(90, measuredW * 0.5));
        const g = ctx.createLinearGradient(-gradHalf, -20, gradHalf, 20);
        g.addColorStop(0, `hsl(${hue}, 96%, 60%)`);
        g.addColorStop(0.33, `hsl(${(hue + 90) % 360}, 96%, 62%)`);
        g.addColorStop(0.66, `hsl(${(hue + 180) % 360}, 96%, 60%)`);
        g.addColorStop(1, `hsl(${(hue + 270) % 360}, 96%, 62%)`);
        fill = g;
        innerStroke = '#ffffff';
        outerStroke = '#1a1120';
        break;
      }
      case 'void': {
        const g = ctx.createLinearGradient(0, -fontSize * 0.55, 0, fontSize * 0.55);
        g.addColorStop(0, '#cbd5e1');
        g.addColorStop(0.55, '#64748b');
        g.addColorStop(1, '#1e293b');
        fill = g;
        innerStroke = '#e2e8f0';
        outerStroke = '#0f172a';
        break;
      }
    }

    ctx.lineWidth = 15 * strokeScale;
    ctx.strokeStyle = outerStroke;
    ctx.strokeText(imp.text, 0, 0);

    if (innerStroke) {
      ctx.lineWidth = 7 * strokeScale;
      ctx.strokeStyle = innerStroke;
      ctx.strokeText(imp.text, 0, 0);
    }

    ctx.fillStyle = fill;
    ctx.fillText(imp.text, 0, 0);
    ctx.restore();
  }

  private renderWindGusts(
    ctx: CanvasRenderingContext2D,
    logicalW: number,
    logicalH: number
  ): void {
    const mag = Math.min(1, Math.abs(this.windStrength));
    const dir = this.windStrength >= 0 ? 1 : -1;
    const isPortrait = logicalW < 680 || logicalH > logicalW * 1.02;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 9 lively animated translucent white/gold anime wind-stream ribbons
    const ribbonCount = 9;
    for (let i = 0; i < ribbonCount; i++) {
      const yFrac = 0.11 + (i / (ribbonCount - 1)) * 0.63;
      const yBase =
        logicalH * yFrac + Math.sin(this.elapsed * 2.5 + i * 1.85) * 14;
      const ribbonLen = (isPortrait ? 132 : 196) * (0.76 + (i % 3) * 0.22);
      const span = logicalW + ribbonLen * 2.4;
      const speed = (410 + mag * 530) * (0.82 + ((i * 37) % 5) * 0.11);
      const travel = (this.elapsed * speed + i * (span / ribbonCount)) % span;
      const headX =
        dir > 0
          ? -ribbonLen * 1.2 + travel
          : logicalW + ribbonLen * 1.2 - travel;
      const tailX = headX - dir * ribbonLen;
      const waveAmp = (7 + (i % 3) * 5) * (0.72 + mag * 0.38);
      const phase = this.elapsed * 8.5 + i * 2.1;

      const isGold = i % 3 === 1;
      const alpha = (isGold ? 0.48 : 0.42) * (0.45 + mag * 0.55);
      ctx.strokeStyle = isGold
        ? `rgba(254, 240, 138, ${alpha})`
        : `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = (isGold ? 3.8 : 2.8) * (isPortrait ? 0.9 : 1.0);

      const mid1X = tailX + dir * ribbonLen * 0.33;
      const mid2X = tailX + dir * ribbonLen * 0.68;
      const yTail = yBase + Math.sin(phase) * waveAmp * 0.6;
      const yMid1 = yBase - Math.cos(phase + 0.9) * waveAmp;
      const yMid2 = yBase + Math.cos(phase + 1.9) * waveAmp;
      const yHead = yBase + Math.sin(phase + 2.8) * waveAmp * 0.5;

      ctx.beginPath();
      ctx.moveTo(tailX, yTail);
      ctx.bezierCurveTo(mid1X, yMid1, mid2X, yMid2, headX, yHead);
      ctx.stroke();

      // Playful anime wind loop curl near the leading tip on every 3rd ribbon
      if (i % 3 === 0) {
        const loopR = (isPortrait ? 11 : 14) * (0.8 + mag * 0.25);
        const loopCx = headX - dir * loopR * 1.2;
        const loopCy = yHead - loopR * 0.85;
        ctx.beginPath();
        ctx.arc(loopCx, loopCy, loopR, 0.2, Math.PI * 1.85);
        ctx.stroke();
      }
    }

    // 10 swirling zoo leaf flecks sweeping across in the direction of windStrength
    const leafColors = ['#4ade80', '#86efac', '#facc15', '#22c55e', '#bef264'];
    const leafCount = 10;
    for (let k = 0; k < leafCount; k++) {
      const spanX = logicalW + 120;
      const leafSpeed = (340 + mag * 460) * (0.78 + ((k * 19) % 5) * 0.13);
      const rawTravel = (this.elapsed * leafSpeed + k * (spanX / leafCount)) % spanX;
      const lx = dir > 0 ? -60 + rawTravel : logicalW + 60 - rawTravel;
      const baseLy = logicalH * (0.14 + ((k * 43) % 10) * 0.062);
      const ly =
        baseLy +
        Math.sin(this.elapsed * 5.6 + k * 1.9) * (16 + mag * 14);
      const spin = this.elapsed * (6.2 + (k % 4) * 1.7) * dir + k;
      const leafR = (isPortrait ? 7.5 : 9) * (0.82 + (k % 3) * 0.16);

      ctx.save();
      ctx.globalAlpha = 0.82 * (0.5 + mag * 0.5);
      ctx.translate(lx, ly);
      ctx.rotate(spin);

      ctx.fillStyle = leafColors[k % leafColors.length];
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-leafR, 0);
      ctx.quadraticCurveTo(0, -leafR * 0.68, leafR, 0);
      ctx.quadraticCurveTo(0, leafR * 0.68, -leafR, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(254, 249, 195, 0.78)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-leafR * 0.75, 0);
      ctx.lineTo(leafR * 0.75, 0);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  private renderScreenSplatters(
    ctx: CanvasRenderingContext2D,
    logicalW: number,
    logicalH: number
  ): void {
    const isPortrait = logicalW < 680 || logicalH > logicalW * 1.02;
    const vwScale = isPortrait ? 0.84 : 1.0;

    for (const splat of this.splatters) {
      const lifeRatio = splat.maxLife > 0 ? splat.age / splat.maxLife : 0;
      const endFade =
        lifeRatio > 0.8 ? Math.max(0, 1 - (lifeRatio - 0.8) / 0.2) : 1;
      const healthClamped = Math.max(0, Math.min(1, splat.health));
      const alpha = endFade * (0.44 + 0.56 * healthClamped);

      let popScale = 1.0;
      if (splat.age < 0.14) {
        const u = splat.age / 0.14;
        popScale = 0.35 + Math.sin(u * Math.PI * 0.5) * 0.82;
      } else if (splat.age < 0.24) {
        const u = (splat.age - 0.14) / 0.1;
        popScale = 1.17 - u * 0.17;
      }

      const totalScale =
        splat.scale * vwScale * popScale * (0.78 + 0.22 * healthClamped);
      const cx = splat.nx * logicalW;
      const cy = splat.ny * logicalH;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.scale(totalScale, totalScale);

      switch (splat.kind) {
        case 'seed_crack':
          this.drawSeedCrackSplat(ctx, splat);
          break;
        case 'melon_juice':
          this.drawMelonJuiceSplat(ctx, splat);
          break;
        case 'sneeze_snot':
          this.drawSneezeSnotSplat(ctx, splat);
          break;
        case 'cabbage_leaf':
          this.drawCabbageLeafSplat(ctx, splat);
          break;
        case 'mud_blob':
          this.drawMudBlobSplat(ctx, splat);
          break;
      }

      if (splat.wipeFlash > 0) {
        const flashProgress = Math.min(1, splat.wipeFlash / 0.15);
        this.drawWipeFlashOverlay(ctx, flashProgress);
      }

      ctx.restore();
    }
  }

  private drawSeedCrackSplat(
    ctx: CanvasRenderingContext2D,
    splat: ScreenSplatter
  ): void {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Subtle frosted-glass impact halo on the camera lens
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 84);
    halo.addColorStop(0, 'rgba(224, 242, 254, 0.36)');
    halo.addColorStop(0.5, 'rgba(186, 230, 253, 0.14)');
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 84, 0, Math.PI * 2);
    ctx.fill();

    // Precompute 11 spiderweb radial crack rays
    const rayCount = 11;
    const rayAngles: number[] = [];
    const rayRadii: number[] = [];
    for (let i = 0; i < rayCount; i++) {
      const jitter = Math.sin(splat.seed + i * 3.17) * 0.12;
      rayAngles.push(splat.rotation + (i / rayCount) * Math.PI * 2 + jitter);
      const lenNoise = (Math.sin(splat.seed * 1.7 + i * 5.13) + 1) * 0.5;
      rayRadii.push(64 + lenNoise * 28);
    }

    // Concentric spiderweb fracture rings (dark refraction shadow + crisp ice-white crack)
    const ringScales = [0.26, 0.54, 0.82];
    for (let pass = 0; pass < 2; pass++) {
      const off = pass === 0 ? 1.4 : 0;
      ctx.strokeStyle =
        pass === 0 ? 'rgba(15, 23, 42, 0.45)' : 'rgba(240, 249, 255, 0.9)';
      ctx.lineWidth = pass === 0 ? 2.2 : 1.7;

      for (let rIdx = 0; rIdx < ringScales.length; rIdx++) {
        const rs = ringScales[rIdx];
        ctx.beginPath();
        for (let i = 0; i <= rayCount; i++) {
          const idx = i % rayCount;
          const ang = rayAngles[idx];
          const wobble = 1 + Math.sin(splat.seed * 2.3 + idx * 4.1 + rIdx) * 0.08;
          const rad = rayRadii[idx] * rs * wobble;
          const px = Math.cos(ang) * rad + off;
          const py = Math.sin(ang) * rad + off;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Jagged radial glass cracks radiating from center crater
      ctx.lineWidth = pass === 0 ? 2.6 : 2.0;
      for (let i = 0; i < rayCount; i++) {
        const a0 = rayAngles[i];
        const rMax = rayRadii[i];
        const kink1 = a0 + Math.sin(splat.seed + i * 2.7) * 0.05;
        const kink2 = a0 - Math.cos(splat.seed + i * 3.9) * 0.04;
        ctx.beginPath();
        ctx.moveTo(off, off);
        ctx.lineTo(Math.cos(kink1) * rMax * 0.36 + off, Math.sin(kink1) * rMax * 0.36 + off);
        ctx.lineTo(Math.cos(kink2) * rMax * 0.7 + off, Math.sin(kink2) * rMax * 0.7 + off);
        ctx.lineTo(Math.cos(a0) * rMax + off, Math.sin(a0) * rMax + off);
        ctx.stroke();
      }
    }

    // Wet droplet meniscus & frosted center glass chip
    ctx.fillStyle = 'rgba(125, 211, 252, 0.38)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wet glistening 1mm tiny green sprout stuck dead-center on the glass!
    // Tiny sprout stem
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-1, -4, 0, -9);
    ctx.stroke();

    // Two tiny green cotyledon leaves
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(-4.2, -9.5, 4.2, 2.2, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(4.2, -9.5, 4.2, 2.2, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tiny seed body + wet white glint
    ctx.fillStyle = '#84cc16';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 2.5, 3.4, 4.4, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-1.1, 1.1, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Miniature leader line + comic "ピトッ… (1mm)" callout sticker tag
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(8, -7);
    ctx.lineTo(22, -24);
    ctx.stroke();

    const tagText = 'ピトッ… (1mm)';
    ctx.font = '800 12px "Hiragino Kaku Gothic ProN", "Noto Sans TC", "Segoe UI", sans-serif';
    const tagW = Math.max(88, ctx.measureText(tagText).width + 16);
    const tagH = 22;
    const tagX = 16;
    const tagY = -24 - tagH;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    this.roundRect(ctx, tagX + 2, tagY + 2, tagW, tagH, 7);
    ctx.fill();

    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    this.roundRect(ctx, tagX, tagY, tagW, tagH, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagText, tagX + tagW * 0.5, tagY + tagH * 0.5 + 0.5);

    ctx.restore();
  }

  private drawMelonJuiceSplat(
    ctx: CanvasRenderingContext2D,
    splat: ScreenSplatter
  ): void {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 3 dripping crimson syrup trails sliding straight down the glass (+Y)
    const dripSpecs = [
      { x: -33, baseLen: 36, speed: 9.5, width: 9.5 },
      { x: 4, baseLen: 56, speed: 13.5, width: 12 },
      { x: 35, baseLen: 42, speed: 11, width: 10 },
    ];
    for (const d of dripSpecs) {
      const len = d.baseLen + Math.min(54, splat.age * d.speed);
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.86)';
      ctx.lineWidth = d.width;
      ctx.beginPath();
      ctx.moveTo(d.x, 18);
      ctx.lineTo(d.x, 18 + len);
      ctx.stroke();

      // Plump syrup drop bulb at bottom of trail
      const tipY = 18 + len;
      const bulbR = d.width * 0.72;
      ctx.fillStyle = '#ff2e55';
      ctx.strokeStyle = 'rgba(136, 19, 55, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(d.x, tipY, bulbR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vertical wet window highlight on drip
      ctx.strokeStyle = 'rgba(255, 228, 230, 0.78)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(d.x - d.width * 0.22, 26);
      ctx.lineTo(d.x - d.width * 0.22, tipY - 2);
      ctx.stroke();
    }

    // Main glossy crimson-pink watermelon pulp splat + stuck black seeds
    ctx.save();
    ctx.rotate(splat.rotation);

    const lobes = 10;
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < lobes * 2; i++) {
      const ang = (i / (lobes * 2)) * Math.PI * 2;
      const wave = Math.sin(splat.seed + i * 2.43) * 7;
      const r = (i % 2 === 0 ? 74 : 49) + wave;
      pts.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.92 });
    }

    const pulpGrad = ctx.createRadialGradient(-12, -14, 8, 0, 0, 82);
    pulpGrad.addColorStop(0, 'rgba(255, 117, 143, 0.93)');
    pulpGrad.addColorStop(0.55, 'rgba(255, 46, 85, 0.9)');
    pulpGrad.addColorStop(1, 'rgba(190, 18, 60, 0.88)');

    ctx.fillStyle = pulpGrad;
    ctx.strokeStyle = 'rgba(136, 19, 55, 0.78)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    const totalPts = pts.length;
    const firstMidX = (pts[totalPts - 1].x + pts[0].x) * 0.5;
    const firstMidY = (pts[totalPts - 1].y + pts[0].y) * 0.5;
    ctx.moveTo(firstMidX, firstMidY);
    for (let i = 0; i < totalPts; i++) {
      const curr = pts[i];
      const next = pts[(i + 1) % totalPts];
      ctx.quadraticCurveTo(
        curr.x,
        curr.y,
        (curr.x + next.x) * 0.5,
        (curr.y + next.y) * 0.5
      );
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Satellite crimson splash droplets around splat
    for (let s = 0; s < 5; s++) {
      const ang = splat.seed * 0.4 + s * 1.26;
      const dist = 80 + (s % 3) * 9;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist * 0.88;
      const dr = 5.5 + (s % 3) * 2;
      ctx.fillStyle = '#ff3b63';
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glossy white window-glass reflection arcs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-6, -6, 38, Math.PI * 1.08, Math.PI * 1.48);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(-26, -24, 9, 4.5, -0.55, 0, Math.PI * 2);
    ctx.fill();

    // 5 stuck black watermelon seeds plastered on the glass
    const seedCoords = [
      { x: -24, y: -8, rot: -0.45 },
      { x: 18, y: -18, rot: 0.62 },
      { x: 6, y: 16, rot: 0.18 },
      { x: -16, y: 26, rot: -0.85 },
      { x: 31, y: 11, rot: 1.05 },
    ];
    for (const sc of seedCoords) {
      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.rotate(sc.rot);

      // Wet pink meniscus halo around stuck seed
      ctx.fillStyle = 'rgba(255, 205, 215, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.8, 10.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glossy black watermelon seed
      ctx.fillStyle = '#1e191d';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.8, 8.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#a1a1aa';
      ctx.beginPath();
      ctx.ellipse(-1.4, -2.2, 1.3, 2.8, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  private drawSneezeSnotSplat(
    ctx: CanvasRenderingContext2D,
    splat: ScreenSplatter
  ): void {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 2 slowly oozing translucent aqua-lime sneeze trails sliding down (+Y)
    const oozeTrails = [
      { x: -22, base: 30, rate: 10.5, w: 13 },
      { x: 21, base: 44, rate: 12.5, w: 15 },
    ];
    for (const tr of oozeTrails) {
      const len = tr.base + Math.min(52, splat.age * tr.rate);
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.72)';
      ctx.lineWidth = tr.w;
      ctx.beginPath();
      ctx.moveTo(tr.x, 16);
      ctx.lineTo(tr.x, 16 + len);
      ctx.stroke();

      ctx.fillStyle = 'rgba(163, 230, 53, 0.78)';
      ctx.strokeStyle = 'rgba(15, 118, 110, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tr.x, 16 + len, tr.w * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(tr.x - tr.w * 0.2, 16 + len - 2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Translucent glossy aqua-lime cartoon sneeze blob & iridescent bubbles
    ctx.save();
    ctx.rotate(splat.rotation * 0.6);

    const lobes = 9;
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < lobes * 2; i++) {
      const ang = (i / (lobes * 2)) * Math.PI * 2;
      const wobble = Math.sin(this.elapsed * 3.5 + splat.seed + i * 1.9) * 4.5;
      const r = (i % 2 === 0 ? 70 : 50) + wobble;
      pts.push({ x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.9 });
    }

    const snotGrad = ctx.createRadialGradient(-14, -14, 6, 0, 0, 78);
    snotGrad.addColorStop(0, 'rgba(217, 249, 157, 0.82)');
    snotGrad.addColorStop(0.52, 'rgba(110, 231, 183, 0.76)');
    snotGrad.addColorStop(1, 'rgba(20, 184, 166, 0.78)');

    ctx.fillStyle = snotGrad;
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.82)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    const n = pts.length;
    ctx.moveTo((pts[n - 1].x + pts[0].x) * 0.5, (pts[n - 1].y + pts[0].y) * 0.5);
    for (let i = 0; i < n; i++) {
      const c = pts[i];
      const nx = pts[(i + 1) % n];
      ctx.quadraticCurveTo(c.x, c.y, (c.x + nx.x) * 0.5, (c.y + nx.y) * 0.5);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Surrounding sneeze spray droplets
    for (let d = 0; d < 6; d++) {
      const ang = splat.seed + d * 1.04;
      const dist = 76 + (d % 3) * 10;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist * 0.86;
      const dr = 4.5 + (d % 3) * 2.2;
      ctx.fillStyle = d % 2 === 0 ? 'rgba(163, 230, 53, 0.84)' : 'rgba(94, 234, 212, 0.84)';
      ctx.strokeStyle = 'rgba(15, 118, 110, 0.7)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 3 glossy breathing cartoon sneeze bubbles with shiny white wet highlights
    const bubbles = [
      { x: -17, y: -10, r: 20 },
      { x: 22, y: 7, r: 14 },
      { x: 5, y: -26, r: 9.5 },
    ];
    for (let b = 0; b < bubbles.length; b++) {
      const bub = bubbles[b];
      const pulse = 1 + Math.sin(this.elapsed * 5.2 + b * 2.1) * 0.06;
      const br = bub.r * pulse;

      ctx.fillStyle = 'rgba(236, 253, 245, 0.46)';
      ctx.strokeStyle = 'rgba(13, 148, 136, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bub.x, bub.y, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Shiny white window-wet highlight crescent
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.ellipse(
        bub.x - br * 0.34,
        bub.y - br * 0.34,
        br * 0.28,
        br * 0.16,
        -0.65,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.restore();

    // Playful comic sneeze label ("ハクション💦")
    const label = 'ハクション💦';
    ctx.font = 'italic 900 17px "Hiragino Kaku Gothic ProN", "Noto Sans TC", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.strokeText(label, 0, -64);
    ctx.fillStyle = '#ecfccb';
    ctx.fillText(label, 0, -64);

    ctx.restore();
  }

  private drawCabbageLeafSplat(
    ctx: CanvasRenderingContext2D,
    splat: ScreenSplatter
  ): void {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.save();
    ctx.rotate(splat.rotation);

    // Soft pressed-against-glass leaf shadow
    ctx.fillStyle = 'rgba(20, 83, 45, 0.24)';
    ctx.beginPath();
    ctx.ellipse(4, 6, 94, 86, 0, 0, Math.PI * 2);
    ctx.fill();

    // Giant comical semi-translucent curly green cabbage leaf contour (14 ruffles)
    const frills = 14;
    const leafPts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < frills * 2; i++) {
      const ang = (i / (frills * 2)) * Math.PI * 2;
      const ruffle = Math.sin(splat.seed + i * 1.8) * 5.5;
      const r = (i % 2 === 0 ? 98 : 83) + ruffle;
      leafPts.push({ x: Math.cos(ang) * r * 1.04, y: Math.sin(ang) * r * 0.94 });
    }

    const leafGrad = ctx.createRadialGradient(0, 38, 10, 0, -6, 104);
    leafGrad.addColorStop(0, 'rgba(236, 252, 203, 0.88)');
    leafGrad.addColorStop(0.38, 'rgba(132, 204, 22, 0.85)');
    leafGrad.addColorStop(0.75, 'rgba(34, 197, 94, 0.84)');
    leafGrad.addColorStop(1, 'rgba(21, 128, 61, 0.86)');

    ctx.fillStyle = leafGrad;
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    const total = leafPts.length;
    ctx.moveTo(
      (leafPts[total - 1].x + leafPts[0].x) * 0.5,
      (leafPts[total - 1].y + leafPts[0].y) * 0.5
    );
    for (let i = 0; i < total; i++) {
      const curr = leafPts[i];
      const next = leafPts[(i + 1) % total];
      ctx.quadraticCurveTo(
        curr.x,
        curr.y,
        (curr.x + next.x) * 0.5,
        (curr.y + next.y) * 0.5
      );
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner crinkly cabbage fold arcs
    ctx.strokeStyle = 'rgba(21, 128, 61, 0.42)';
    ctx.lineWidth = 2;
    for (let f = 0; f < 5; f++) {
      const fa = -Math.PI * 0.85 + f * 0.42;
      ctx.beginPath();
      ctx.arc(0, 4, 66 + (f % 2) * 10, fa, fa + 0.28);
      ctx.stroke();
    }

    // Thick creamy-white central cabbage stem rib & branching lateral veins
    ctx.fillStyle = 'rgba(254, 249, 195, 0.84)';
    ctx.strokeStyle = 'rgba(101, 163, 13, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-11, 78);
    ctx.quadraticCurveTo(-5, 10, 0, -68);
    ctx.quadraticCurveTo(5, 10, 11, 78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const veinPairs = [
      { y0: 44, xEnd: 56, yEnd: 16, w: 4.5 },
      { y0: 14, xEnd: 68, yEnd: -18, w: 3.8 },
      { y0: -18, xEnd: 52, yEnd: -50, w: 3.0 },
    ];
    ctx.strokeStyle = 'rgba(254, 249, 195, 0.8)';
    for (const vp of veinPairs) {
      ctx.lineWidth = vp.w;
      ctx.beginPath();
      ctx.moveTo(-3, vp.y0);
      ctx.quadraticCurveTo(-vp.xEnd * 0.55, vp.y0 - 6, -vp.xEnd, vp.yEnd);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(3, vp.y0);
      ctx.quadraticCurveTo(vp.xEnd * 0.55, vp.y0 - 6, vp.xEnd, vp.yEnd);
      ctx.stroke();
    }

    // Flattened wet water drops trapped between cabbage leaf and camera glass
    const wetDrops = [
      { x: -32, y: -22, r: 7 },
      { x: 36, y: -6, r: 5.5 },
      { x: -24, y: 28, r: 6 },
      { x: 26, y: 34, r: 8 },
    ];
    for (const wd of wetDrops) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(wd.x, wd.y, wd.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // Bold plastered-on-glass manga slap tag ("ベチャッ!")
    ctx.save();
    ctx.translate(42, -68);
    ctx.rotate(-0.14);
    ctx.font = 'italic 900 21px "Hiragino Kaku Gothic ProN", "Noto Sans TC", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 6;
    ctx.strokeText('ベチャッ!', 0, 0);
    ctx.fillStyle = '#fde047';
    ctx.fillText('ベチャッ!', 0, 0);
    ctx.restore();

    ctx.restore();
  }

  private drawMudBlobSplat(
    ctx: CanvasRenderingContext2D,
    splat: ScreenSplatter
  ): void {
    ctx.save();

    // Earthy mud smudge backdrop glow + 2 muddy drips sliding down (+Y)
    const mudGlow = ctx.createRadialGradient(0, 0, 14, 0, 0, 88);
    mudGlow.addColorStop(0, 'rgba(62, 45, 24, 0.65)');
    mudGlow.addColorStop(0.7, 'rgba(79, 55, 29, 0.35)');
    mudGlow.addColorStop(1, 'rgba(62, 45, 24, 0)');
    ctx.fillStyle = mudGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 88, 0, Math.PI * 2);
    ctx.fill();

    const mudDrips = [
      { x: -28, base: 34, rate: 8.5, w: 12 },
      { x: 24, base: 46, rate: 10.5, w: 14 },
    ];
    ctx.lineCap = 'round';
    for (const md of mudDrips) {
      const len = md.base + Math.min(44, splat.age * md.rate);
      ctx.strokeStyle = '#4f371d';
      ctx.lineWidth = md.w;
      ctx.beginPath();
      ctx.moveTo(md.x, 18);
      ctx.lineTo(md.x, 18 + len);
      ctx.stroke();

      ctx.fillStyle = '#5d4023';
      ctx.beginPath();
      ctx.arc(md.x, 18 + len, md.w * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chunky pixelated Japanese TV mud mosaic blocks (9x7 cluster)
    const cols = 9;
    const rows = 7;
    const cell = 17;
    const ox = -(cols * cell) * 0.5;
    const oy = -(rows * cell) * 0.5;
    const flicker = Math.floor(this.elapsed * 8);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ux = (c + 0.5) / cols - 0.5;
        const uy = (r + 0.5) / rows - 0.5;
        const dist = Math.sqrt(ux * ux * 1.15 + uy * uy * 1.45);
        const noise =
          Math.sin(splat.seed + c * 2.3 + r * 3.7) * 0.09 +
          Math.cos(splat.seed + r * 1.9 - c * 1.7) * 0.07;
        if (dist <= 0.54 + noise) {
          const hashIdx =
            Math.abs(Math.floor(splat.seed * 7 + r * 11 + c * 5 + ((r + c) % 3 === 0 ? flicker : 0))) %
            MOSAIC_PALETTE.length;
          const bx = ox + c * cell;
          const by = oy + r * cell;
          ctx.fillStyle = MOSAIC_PALETTE[hashIdx];
          ctx.fillRect(bx, by, cell + 0.6, cell + 0.6);
          ctx.strokeStyle = 'rgba(28, 20, 12, 0.34)';
          ctx.lineWidth = 1;
          ctx.strokeRect(bx, by, cell, cell);
        }
      }
    }

    // Chunky mud splash clods around perimeter
    for (let m = 0; m < 5; m++) {
      const ang = splat.seed * 0.6 + m * 1.25;
      const dist = 72 + (m % 2) * 11;
      ctx.fillStyle = MOSAIC_PALETTE[(m + 2) % MOSAIC_PALETTE.length];
      ctx.strokeStyle = '#2d2113';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist * 0.82, 6 + (m % 3) * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Crooked yellow-and-black Japanese TV "⚠️ 放送事故 / WIPE ME!" censorship sticker
    ctx.save();
    ctx.rotate(splat.rotation * 0.5 - 0.09);

    const barW = 198;
    const barH = 38;
    const barX = -barW * 0.5;
    const barY = -barH * 0.5 + 4;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.fillRect(barX + 4, barY + 4, barW, barH);

    ctx.save();
    ctx.beginPath();
    ctx.rect(barX, barY, barW, barH);
    ctx.clip();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = '#181416';
    for (let sx = barX - barH; sx < barX + barW + barH; sx += 20) {
      ctx.beginPath();
      ctx.moveTo(sx, barY);
      ctx.lineTo(sx + 10, barY);
      ctx.lineTo(sx + 10 - 15, barY + barH);
      ctx.lineTo(sx - 15, barY + barH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = '#181416';
    ctx.fillRect(barX + 5, barY + 5, barW - 10, barH - 10);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX + 1.5, barY + 1.5, barW - 3, barH - 3);

    ctx.font = '900 13px "Hiragino Kaku Gothic ProN", "Noto Sans TC", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde047';
    ctx.fillText('⚠️ 放送事故 / WIPE ME!', 0, 4.5, barW - 16);

    ctx.restore();
    ctx.restore();
  }

  private drawWipeFlashOverlay(
    ctx: CanvasRenderingContext2D,
    flashProgress: number
  ): void {
    ctx.save();
    ctx.lineCap = 'round';

    // Glossy diagonal rubber-squeegee gleam across the splatter
    const sweepOffset = (1 - flashProgress) * 52 - 26;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.72 * flashProgress})`;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(-58 + sweepOffset, 44);
    ctx.lineTo(44 + sweepOffset, -58);
    ctx.stroke();

    ctx.strokeStyle = `rgba(103, 232, 249, ${0.62 * flashProgress})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-42 + sweepOffset, 56);
    ctx.lineTo(58 + sweepOffset, -44);
    ctx.stroke();

    // Sparkling cyan/white soap-foam bubbles & 4-point twinkles
    const starOffsets = [
      { x: -34, y: -26, r: 12 },
      { x: 32, y: -18, r: 10 },
      { x: 8, y: 28, r: 13 },
    ];
    for (const st of starOffsets) {
      ctx.save();
      ctx.globalAlpha = flashProgress;
      ctx.translate(st.x, st.y);
      this.drawFourPointStar(ctx, st.r * (0.7 + 0.3 * flashProgress), '#67e8f9', '#ffffff');
      ctx.restore();
    }

    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
}
