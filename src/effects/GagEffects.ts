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

const MAX_PARTICLES = 240;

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

  public isFrozen(): boolean {
    return this.freezeTimer > 0;
  }

  public reset(): void {
    this.particles = [];
    this.impacts = [];
    this.slaps = [];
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

    // 2. Active particles
    this.renderParticles(ctx);

    // 3. Mud pixel-mosaic censorship overlay
    if (this.mosaicTimer > 0) {
      this.renderMudMosaic(ctx, logicalW, logicalH);
    }

    // 4. Harisen slap animation
    for (const slap of this.slaps) {
      this.renderHarisenSlap(ctx, slap, logicalW);
    }

    // 5. Manga impact callouts on top
    for (const imp of this.impacts) {
      this.renderMangaImpact(ctx, imp, logicalW, logicalH);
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
