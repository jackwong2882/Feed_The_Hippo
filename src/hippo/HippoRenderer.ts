import type { ChaosPropId, CravingType, HippoMood, HippoRenderState, ItemId, MicroEventKind } from '../types';

const LOGICAL_W = 960;
const RAIL_THICKNESS = 26;
const INK = '#231f24';

interface Bristle {
  nx: number;
  ny: number;
  len: number;
  angle: number;
  shade: number;
  curve: number;
}

interface SweatPore {
  nx: number;
  ny: number;
  phase: number;
  speed: number;
  size: number;
  zone: 'forehead' | 'snout' | 'cheek';
}

interface Boulder {
  points: Array<[number, number]>;
  topHighlight: Array<[number, number]>;
  color: string;
  shade: string;
}

interface FloatingSpec {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
  color: string;
  rotSpeed: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

export class HippoRenderer {
  private readonly bristles: Bristle[];
  private readonly sweatPores: SweatPore[];
  private readonly boulders: Boulder[];
  private readonly feverConfetti: FloatingSpec[];
  private readonly shoujoPetals: FloatingSpec[];
  private readonly balloonConfetti: FloatingSpec[];

  constructor() {
    const rng = mulberry32(20260725);

    // Deterministic snout bristle pores modeled on the reference close-up photo
    this.bristles = [];
    for (let i = 0; i < 112; i++) {
      const u = rng() * 2 - 1;
      const v = rng() * 2 - 1;
      // Keep inside a boxy rounded snout silhouette
      if (Math.abs(u) ** 2.4 + Math.abs(v) ** 2.2 > 0.94) continue;
      // Leave clear patches right around the two upturned nostrils
      const leftNostrilDist = Math.hypot((u + 0.44) / 0.28, (v + 0.62) / 0.24);
      const rightNostrilDist = Math.hypot((u - 0.44) / 0.28, (v + 0.62) / 0.24);
      if (leftNostrilDist < 1 || rightNostrilDist < 1) continue;
      const outwardAngle = Math.atan2(v * 0.85, u * 1.1) + (rng() - 0.5) * 0.55;
      this.bristles.push({
        nx: u,
        ny: v,
        len: 7 + rng() * 9.5 + (Math.abs(u) > 0.55 ? 2.5 : 0),
        angle: outwardAngle,
        shade: rng(),
        curve: (rng() - 0.5) * 3.5,
      });
    }

    // Deterministic blood-sweat secretion pores across forehead, snout, and cheeks
    this.sweatPores = [];
    for (let i = 0; i < 30; i++) {
      const zonePick = i < 12 ? 'forehead' : i < 23 ? 'snout' : 'cheek';
      let nx = 0;
      let ny = 0;
      if (zonePick === 'forehead') {
        nx = (rng() * 2 - 1) * 0.85;
        ny = rng() * 0.85 - 0.2;
      } else if (zonePick === 'snout') {
        nx = (rng() * 2 - 1) * 0.88;
        ny = (rng() * 2 - 1) * 0.72;
      } else {
        const side = i % 2 === 0 ? -1 : 1;
        nx = side * (0.72 + rng() * 0.24);
        ny = (rng() * 2 - 1) * 0.55;
      }
      this.sweatPores.push({
        nx,
        ny,
        phase: rng() * Math.PI * 2,
        speed: 0.65 + rng() * 0.9,
        size: 0.8 + rng() * 0.7,
        zone: zonePick,
      });
    }

    // Stacked natural zoo boulders across the rear enclosure edge
    this.boulders = this.buildBoulders(rng);

    const confettiPalette = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff', '#ff9f1c'];
    this.feverConfetti = [];
    for (let i = 0; i < 34; i++) {
      this.feverConfetti.push({
        x: rng() * LOGICAL_W,
        y: rng() * 440,
        size: 6 + rng() * 7,
        speed: 50 + rng() * 70,
        phase: rng() * Math.PI * 2,
        color: confettiPalette[i % confettiPalette.length],
        rotSpeed: (rng() - 0.5) * 6,
      });
    }

    const petalPalette = ['#ffb7c5', '#ffd6e0', '#ff8fab', '#fff0f3'];
    this.shoujoPetals = [];
    for (let i = 0; i < 24; i++) {
      this.shoujoPetals.push({
        x: rng() * LOGICAL_W,
        y: rng() * 430,
        size: 7 + rng() * 9,
        speed: 32 + rng() * 48,
        phase: rng() * Math.PI * 2,
        color: petalPalette[i % petalPalette.length],
        rotSpeed: (rng() - 0.5) * 4,
      });
    }

    this.balloonConfetti = [];
    for (let i = 0; i < 18; i++) {
      this.balloonConfetti.push({
        x: (rng() - 0.5) * 2,
        y: rng(),
        size: 6 + rng() * 7,
        speed: 0.6 + rng() * 0.8,
        phase: rng() * Math.PI * 2,
        color: confettiPalette[i % confettiPalette.length],
        rotSpeed: (rng() - 0.5) * 9,
      });
    }
  }

  private buildBoulders(rng: () => number): Boulder[] {
    const specs: Array<{ x: number; y: number; w: number; h: number; base: string; shade: string }> = [
      // Back row
      { x: -10, y: 82, w: 120, h: 66, base: '#9e9788', shade: '#6f695f' },
      { x: 86, y: 74, w: 138, h: 72, base: '#aca392', shade: '#787065' },
      { x: 205, y: 86, w: 118, h: 64, base: '#918b7e', shade: '#615d54' },
      { x: 312, y: 76, w: 146, h: 68, base: '#a59e90', shade: '#726c62' },
      { x: 446, y: 82, w: 128, h: 62, base: '#8e887d', shade: '#625e56' },
      { x: 562, y: 70, w: 152, h: 76, base: '#b0a897', shade: '#7d7569' },
      { x: 694, y: 80, w: 144, h: 70, base: '#999284', shade: '#69645b' },
      { x: 820, y: 74, w: 162, h: 76, base: '#a8a090', shade: '#746d62' },
      // Stacked lower ledges
      { x: 18, y: 120, w: 116, h: 52, base: '#8c8577', shade: '#5e5950' },
      { x: 126, y: 124, w: 124, h: 48, base: '#9c9484', shade: '#6d675c' },
      { x: 238, y: 128, w: 112, h: 44, base: '#857e71', shade: '#59544c' },
      { x: 356, y: 126, w: 108, h: 46, base: '#948d7e', shade: '#655f55' },
      { x: 620, y: 122, w: 132, h: 52, base: '#9a9282', shade: '#6c665a' },
      { x: 742, y: 118, w: 134, h: 54, base: '#8e8779', shade: '#5f5a51' },
      { x: 858, y: 126, w: 120, h: 50, base: '#9c9383', shade: '#6a645a' },
    ];

    return specs.map((s) => {
      const topL: [number, number] = [s.x + s.w * (0.12 + rng() * 0.08), s.y + rng() * 7];
      const topM: [number, number] = [s.x + s.w * (0.48 + (rng() - 0.5) * 0.14), s.y - 3 + rng() * 6];
      const topR: [number, number] = [s.x + s.w * (0.86 + rng() * 0.08), s.y + 2 + rng() * 8];
      const midR: [number, number] = [s.x + s.w, s.y + s.h * (0.45 + rng() * 0.16)];
      const botR: [number, number] = [s.x + s.w * (0.9 + rng() * 0.08), s.y + s.h];
      const botL: [number, number] = [s.x + s.w * (0.04 + rng() * 0.08), s.y + s.h - rng() * 4];
      const midL: [number, number] = [s.x, s.y + s.h * (0.4 + rng() * 0.16)];
      return {
        points: [topL, topM, topR, midR, botR, botL, midL],
        topHighlight: [topL, topM, topR, [midR[0] - 8, midR[1] - 8], [midL[0] + 8, midL[1] - 6]],
        color: s.base,
        shade: s.shade,
      };
    });
  }

  getMouthHitbox(state: HippoRenderState): { x: number; y: number; radius: number; isOpen: boolean } {
    const isPortrait = Boolean(state.isPortrait);
    const charScale = isPortrait ? 0.86 : 1.0;
    const open = clamp(state.mouthOpenAmount, 0, 1);
    const closedMood =
      state.mood === 'fake_closed' ||
      state.mood === 'tail_propeller' ||
      state.mood === 'sour_pucker';
    const isOpen = !closedMood && open >= 0.3;
    const baseRadius = state.jawTargetRadius > 0 ? state.jawTargetRadius : isPortrait ? 76 : 82;
    let radius = clamp(
      baseRadius * (0.78 + open * 0.28),
      64 * charScale + 6,
      98 * (isPortrait ? 0.94 : 1.0)
    );
    if (state.mood === 'vacuum_inhale') {
      radius = Math.max(radius, 112 * charScale);
    }
    return {
      x: state.headX,
      y: state.headY + (26 + open * 6) * charScale,
      radius,
      isOpen,
    };
  }

  getSnoutBounceZone(state: HippoRenderState): { x: number; y: number; radius: number } {
    const isPortrait = Boolean(state.isPortrait);
    const charScale = isPortrait ? 0.86 : 1.0;
    const baseRadius = state.jawTargetRadius > 0 ? state.jawTargetRadius : isPortrait ? 76 : 82;
    return {
      x: state.headX,
      y: state.headY + 12 * charScale,
      radius: Math.max(Math.round(106 * charScale), baseRadius + Math.round(32 * charScale)),
    };
  }

  getNostrilHitbox(state: HippoRenderState): { leftX: number; rightX: number; y: number; radius: number } {
    const isPortrait = Boolean(state.isPortrait);
    const charScale = isPortrait ? 0.86 : 1.0;
    const open = this.getEffectiveMouthOpen(state);
    const stretchX = clamp(state.snoutStretchX ?? 0, -85, 85);
    const stretchY = clamp(state.snoutStretchY ?? 0, -75, 75);
    const mood = state.mood;
    const halfW = mood === 'chewing_happy' || mood === 'tiny_seed_stare' ? 152 : mood === 'fake_closed' ? 142 : 140;
    const halfH = mood === 'tiny_seed_stare' ? 62 : 56 - open * 12;
    const snoutCenterY = -12 - open * 24;
    const localOffsetX = mood === 'sour_pucker' ? 38 : halfW * 0.44;
    const localY = mood === 'sour_pucker' ? -8 + stretchY : snoutCenterY - halfH * 0.62 + stretchY;
    return {
      leftX: state.headX + (-localOffsetX + stretchX) * charScale,
      rightX: state.headX + (localOffsetX + stretchX) * charScale,
      y: state.headY + localY * charScale,
      radius: Math.round(36 * charScale),
    };
  }

  getChinSlapZone(state: HippoRenderState): { x: number; y: number; radius: number } {
    const isPortrait = Boolean(state.isPortrait);
    const charScale = isPortrait ? 0.86 : 1.0;
    const open = this.getEffectiveMouthOpen(state);
    const stuffLevel = clamp(state.cheekStuffLevel ?? state.stuffedItems?.length ?? 0, 0, 4);
    const stretchX = clamp(state.snoutStretchX ?? 0, -85, 85);
    const stretchY = clamp(state.snoutStretchY ?? 0, -75, 75);
    return {
      x: state.headX + stretchX * 0.65 * charScale,
      y: state.headY + (82 + open * 32 + stretchY * 0.65) * charScale,
      radius: Math.round((94 + stuffLevel * 12) * charScale),
    };
  }

  getPloverBirdHitbox(state: HippoRenderState): { x: number; y: number; radius: number } | null {
    const activeEvent: MicroEventKind = state.activeEvent ?? 'none';
    if (activeEvent !== 'plover_bird' || state.mood === 'tail_propeller') {
      return null;
    }
    const isPortrait = Boolean(state.isPortrait);
    const charScale = isPortrait ? 0.86 : 1.0;
    const anchor = this.getPloverBirdLocalAnchor(state);
    return {
      x: state.headX + anchor.x * charScale,
      y: state.headY + anchor.y * charScale,
      radius: Math.round(30 * charScale),
    };
  }

  private getEffectiveMouthOpen(state: HippoRenderState): number {
    const mood = state.mood;
    const rawOpen = clamp(state.mouthOpenAmount, 0, 1);
    if (mood === 'fake_closed') return 0.02;
    if (mood === 'tiny_seed_stare') return Math.min(rawOpen, 0.1);
    if (mood === 'vacuum_inhale') return 1.0;
    if (mood === 'chewing_happy') return 0.16 + Math.abs(Math.sin(state.time * 15)) * 0.18;
    if (mood === 'phone_burp') return 0.34 + Math.sin(state.time * 8) * 0.05;
    if (mood === 'rock_bonk') return 0.42;
    if (mood === 'balloon_shock') return 0.56;
    if (mood === 'shoujo_sparkle') return Math.max(0.18, rawOpen * 0.4);
    if (mood === 'spicy_fire') return 0.88 + Math.sin(state.time * 28) * 0.08;
    if (mood === 'sour_pucker') return 0;
    return rawOpen;
  }

  private getPloverBirdLocalAnchor(state: HippoRenderState): { x: number; y: number } {
    const open = this.getEffectiveMouthOpen(state);
    const jawY = state.mood === 'sour_pucker' ? 38 : 44 + open * 70;
    const stretchX = clamp(state.snoutStretchX ?? 0, -85, 85);
    const stretchY = clamp(state.snoutStretchY ?? 0, -75, 75);
    return {
      x: -86 + stretchX * 0.65,
      y: jawY - 26 + stretchY * 0.65,
    };
  }

  private hasChaosProp(state: HippoRenderState, prop: ChaosPropId): boolean {
    return Boolean(state.mood !== 'tail_propeller' && state.chaosProps && state.chaosProps.includes(prop));
  }

  renderScene(ctx: CanvasRenderingContext2D, width: number, height: number, state: HippoRenderState): void {
    const isPortrait = Boolean(state.isPortrait || height > width * 1.02);
    const charScale = isPortrait ? 0.86 : 1.0;
    const railY = Math.round(state.headY + 147 * charScale);
    const pondTopY = Math.max(96, railY - 278);

    ctx.save();

    // 1. Background sky, canopy, boulders, lanterns (spanning 0..width at 1:1 square pixels)
    this.drawSkyAndFeverRays(ctx, width, pondTopY, charScale, state);
    this.drawBoulders(ctx, width, pondTopY);
    this.drawFoliageCanopy(ctx, width, pondTopY, state);
    this.drawLanterns(ctx, width, pondTopY, state);

    // 2. Olive-emerald rippling zoo pond + lily pads + ducky
    this.drawPond(ctx, width, pondTopY, railY, isPortrait, state);
    this.drawZooSign(ctx, width, pondTopY, isPortrait, state);
    this.drawRubberDucky(ctx, width, pondTopY, isPortrait, state);

    // 3. Special mood back-auras behind Kaba-taro
    if (state.mood === 'shoujo_sparkle') {
      this.drawShoujoBackdrop(ctx, width, railY, charScale, state);
    } else if (state.mood === 'vacuum_inhale') {
      ctx.save();
      ctx.translate(state.headX, state.headY);
      ctx.scale(charScale, charScale);
      ctx.translate(-state.headX, -state.headY);
      this.drawVacuumBackAura(ctx, state);
      ctx.restore();
    }

    // 4. Hippo back emerging out of the pond (behind head) + character at uniform charScale
    ctx.save();
    ctx.translate(state.headX, state.headY);
    ctx.scale(charScale, charScale);
    ctx.translate(-state.headX, -state.headY);
    if (state.mood === 'tail_propeller') {
      this.drawTailPropellerPose(ctx, state);
    } else {
      this.drawHippoBack(ctx, state);
      this.drawHippoCharacter(ctx, state, width, charScale);
    }
    ctx.restore();

    // 5. Foreground sunlit gravel curb, glossy brown tubular railing & clean bottom patio
    this.drawPatioFloor(ctx, width, height, railY, state);
    this.drawBrownRailing(ctx, width, railY, isPortrait, state);

    // 6. Small lip/chin overlap right over top edge of rail for authentic photo-1.jpg depth!
    if (state.mood !== 'tail_propeller') {
      this.drawRailingChinOverlap(ctx, railY, charScale, state);
      if ((state.stuffedItems?.length ?? 0) >= 2) {
        this.drawChinSlapActionBadge(ctx, width, railY, charScale, state);
      }
    }

    // 7. Front atmospheric FX (fever confetti, mood overlays, vacuum speed lines, thought bubble)
    if (state.isFever) {
      this.drawFeverConfetti(ctx, width, railY, state);
    }
    if (state.mood === 'vacuum_inhale') {
      ctx.save();
      ctx.translate(state.headX, state.headY);
      ctx.scale(charScale, charScale);
      ctx.translate(-state.headX, -state.headY);
      this.drawVacuumForegroundLines(ctx, state);
      ctx.restore();
    }
    if (state.craving !== 'any' && state.mood !== 'tail_propeller') {
      this.drawCravingBubble(ctx, width, isPortrait, charScale, state);
    }

    // 8. Umbrella Shield popping up in front of player perspective!
    if (state.umbrellaActive) {
      this.drawUmbrellaShield(ctx, width, railY, charScale, state);
    }

    ctx.restore();
  }

  private drawSkyAndFeverRays(
    ctx: CanvasRenderingContext2D,
    width: number,
    pondTopY: number,
    charScale: number,
    state: HippoRenderState
  ): void {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, pondTopY + 1);
    if (state.isFever) {
      skyGrad.addColorStop(0, '#ffdf6b');
      skyGrad.addColorStop(0.5, '#ffae42');
      skyGrad.addColorStop(1, '#ff6b9d');
    } else {
      skyGrad.addColorStop(0, '#66b8d9');
      skyGrad.addColorStop(0.55, '#9ed7e5');
      skyGrad.addColorStop(1, '#d8ecd1');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, pondTopY + 26);

    // Warm sunlit hazy clouds distributed cleanly across 0..width
    ctx.fillStyle = state.isFever ? 'rgba(255, 250, 210, 0.55)' : 'rgba(255, 255, 245, 0.65)';
    const cloudSpan = width + 240;
    const cloudCount = width < 680 ? 3 : 4;
    const cloudSpacing = cloudSpan / cloudCount;
    const drift = (state.time * 8) % cloudSpan;
    const maxCloudY = Math.max(42, pondTopY - 62);
    for (let i = 0; i < cloudCount; i++) {
      const cx = ((i * cloudSpacing + drift) % cloudSpan) - 120;
      const cy = Math.min(maxCloudY, 38 + (i % 2) * 20);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 28, cy + 5, 36, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 30, cy + 4, 42, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden spinning pachinko sunburst rays in Fever Time!
    if (state.isFever) {
      const rayRadius = Math.max(720, Math.hypot(width, pondTopY + 340));
      ctx.save();
      ctx.translate(state.headX, state.headY - 25 * charScale);
      ctx.rotate(state.time * 0.55);
      const numRays = 20;
      for (let i = 0; i < numRays; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 248, 160, 0.34)' : 'rgba(255, 110, 180, 0.22)';
        const a0 = (i / numRays) * Math.PI * 2;
        const a1 = ((i + 0.52) / numRays) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, rayRadius, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawBoulders(ctx: CanvasRenderingContext2D, width: number, pondTopY: number): void {
    const offsetY = pondTopY - 154;

    // Dark cave shadow crevice behind boulders
    ctx.fillStyle = '#383d32';
    ctx.fillRect(0, Math.max(0, pondTopY - 58), width, 86);

    const tiles = width > 960 ? Math.ceil(width / 960) : 1;
    ctx.save();
    ctx.translate(0, offsetY);

    for (let t = 0; t < tiles; t++) {
      ctx.save();
      if (t > 0) ctx.translate(t * 960, 0);

      for (const b of this.boulders) {
        // Main rock face
        ctx.beginPath();
        ctx.moveTo(b.points[0][0], b.points[0][1]);
        for (let i = 1; i < b.points.length; i++) {
          ctx.lineTo(b.points[i][0], b.points[i][1]);
        }
        ctx.closePath();
        ctx.fillStyle = b.shade;
        ctx.fill();

        // Sunlit upper plane
        ctx.beginPath();
        ctx.moveTo(b.topHighlight[0][0], b.topHighlight[0][1]);
        for (let i = 1; i < b.topHighlight.length; i++) {
          ctx.lineTo(b.topHighlight[i][0], b.topHighlight[i][1]);
        }
        ctx.closePath();
        ctx.fillStyle = b.color;
        ctx.fill();

        // Crisp subtle comic boulder outline
        ctx.beginPath();
        ctx.moveTo(b.points[0][0], b.points[0][1]);
        for (let i = 1; i < b.points.length; i++) {
          ctx.lineTo(b.points[i][0], b.points[i][1]);
        }
        ctx.closePath();
        ctx.strokeStyle = 'rgba(35, 31, 36, 0.72)';
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Mossy cap glint
        ctx.beginPath();
        ctx.moveTo(b.points[0][0] + 4, b.points[0][1] + 2);
        ctx.lineTo(b.points[1][0], b.points[1][1] + 2);
        ctx.lineTo(b.points[2][0] - 4, b.points[2][1] + 3);
        ctx.strokeStyle = 'rgba(235, 240, 210, 0.45)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  private drawFoliageCanopy(
    ctx: CanvasRenderingContext2D,
    width: number,
    pondTopY: number,
    state: HippoRenderState
  ): void {
    const windPush = state.activeEvent === 'wind_gust' ? (state.windDir ?? 1) * (8 + Math.sin(state.time * 9) * 3) : 0;
    const sway = Math.sin(state.time * 1.1) * 3 + windPush;
    const canopyDrop = Math.min(44, Math.max(0, (pondTopY - 154) * 0.5));

    // Deep jungle bush band across very top
    ctx.fillStyle = '#264b2e';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, 74 + canopyDrop);
    for (let x = width; x >= -40; x -= 64) {
      const dip = 66 + canopyDrop + Math.sin(x * 0.045) * 18 + Math.cos(x * 0.11) * 9;
      ctx.quadraticCurveTo(x - 32 + sway, dip + 18, x - 64, dip - 8);
    }
    ctx.closePath();
    ctx.fill();

    // Mid bright sunlit leaves evenly distributed across 0..width
    const leafCount = Math.max(12, Math.ceil((width + 64) / 54));
    for (let i = 0; i < leafCount; i++) {
      const lx = i * 54 - 12 + Math.sin(state.time * 0.9 + i) * 3 + windPush * 0.65;
      const ly = 26 + canopyDrop * 0.78 + (i % 3) * 18;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(i * 1.7 + state.time * 0.7) * 0.25 + windPush * 0.028);
      ctx.fillStyle = i % 2 === 0 ? '#407542' : '#659e4f';
      ctx.strokeStyle = '#1e3823';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 16, 0.2 * (i % 2 === 0 ? 1 : -1), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawLanterns(
    ctx: CanvasRenderingContext2D,
    width: number,
    pondTopY: number,
    state: HippoRenderState
  ): void {
    const canopyDrop = Math.min(44, Math.max(0, (pondTopY - 154) * 0.5));
    const fracs =
      width < 680
        ? [0.08, 0.2, 0.32, 0.68, 0.8, 0.92]
        : [64 / 960, 152 / 960, 248 / 960, 355 / 960, 608 / 960, 712 / 960, 810 / 960, 898 / 960];
    const rainbow = ['#ff3b6b', '#ff9f1c', '#ffe600', '#06d6a0', '#3a86ff', '#c77dff', '#ff5ea8', '#38d9a9'];
    const windTilt =
      state.activeEvent === 'wind_gust' ? -(state.windDir ?? 1) * (0.28 + Math.sin(state.time * 11) * 0.09) : 0;

    for (let i = 0; i < fracs.length; i++) {
      const x = Math.round(fracs[i] * width);
      const yBase = 68 + canopyDrop + (i % 2) * 12;
      const swing =
        Math.sin(state.time * (state.isFever ? 4.2 : 1.7) + i * 0.9) * (state.isFever ? 0.16 : 0.06) + windTilt;

      ctx.save();
      ctx.translate(x, yBase - 30);
      ctx.rotate(swing);

      // String
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 26);
      ctx.stroke();

      const bodyColor = state.isFever ? rainbow[(i + Math.floor(state.time * 4)) % rainbow.length] : '#e4372d';

      // Fever glow halo
      if (state.isFever) {
        const g = ctx.createRadialGradient(0, 38, 4, 0, 38, 30);
        g.addColorStop(0, bodyColor);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 38, 30, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tiny festive lantern body (inspired by red ornaments in photo-1.jpg!)
      ctx.fillStyle = bodyColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      roundedRectPath(ctx, -10, 25, 20, 26, 8);
      ctx.fill();
      ctx.stroke();

      // Inner warm highlight
      ctx.fillStyle = 'rgba(255, 235, 165, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-3, 35, 3.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rib lines
      ctx.strokeStyle = 'rgba(35,31,36,0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-9, 34);
      ctx.lineTo(9, 34);
      ctx.moveTo(-9, 42);
      ctx.lineTo(9, 42);
      ctx.stroke();

      // Gold top/bottom caps + tassel
      ctx.fillStyle = '#f5be41';
      ctx.fillRect(-7, 23, 14, 4);
      ctx.fillRect(-7, 49, 14, 4);
      ctx.strokeStyle = '#f5be41';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 53);
      ctx.lineTo(0, 62);
      ctx.stroke();

      ctx.restore();
    }
  }

  private drawPond(
    ctx: CanvasRenderingContext2D,
    width: number,
    pondTopY: number,
    railY: number,
    isPortrait: boolean,
    state: HippoRenderState
  ): void {
    const pondBottomY = railY - 6;
    const pondH = Math.max(120, pondBottomY - pondTopY);

    // Rich olive-emerald zoo water (inspired by photo-1.jpg!)
    const pondGrad = ctx.createLinearGradient(0, pondTopY - 2, 0, pondBottomY);
    pondGrad.addColorStop(0, '#96a667');
    pondGrad.addColorStop(0.28, '#778f56');
    pondGrad.addColorStop(0.68, '#557249');
    pondGrad.addColorStop(1, '#395238');
    ctx.fillStyle = pondGrad;
    ctx.fillRect(0, pondTopY, width, pondH + 8);

    // Subtle mossy stone rim under boulders
    ctx.fillStyle = 'rgba(42, 54, 34, 0.45)';
    ctx.fillRect(0, pondTopY, width, 12);

    // Animated caustic olive-gold ripples
    ctx.save();
    const rowStep = (pondH - 44) / 8;
    const segCount = width < 680 ? 4 : 6;
    const wrapSpan = width + 180;
    const segSpacing = wrapSpan / segCount;
    for (let row = 0; row < 9; row++) {
      const y = pondTopY + 22 + row * rowStep;
      const amp = 2 + row * 0.4;
      const speed = 1.2 + (row % 3) * 0.35;
      ctx.strokeStyle = row % 2 === 0 ? 'rgba(232, 244, 186, 0.25)' : 'rgba(180, 212, 142, 0.18)';
      ctx.lineWidth = 2 + row * 0.35;
      ctx.lineCap = 'round';
      for (let seg = 0; seg < segCount; seg++) {
        const rawX =
          seg * segSpacing + state.time * (18 + row * 4) * (row % 2 === 0 ? 1 : -0.7);
        const x0 = (((rawX % wrapSpan) + wrapSpan) % wrapSpan) - 90;
        const w = 52 + (seg % 3) * 28 + row * 6;
        const yy = y + Math.sin(state.time * speed + seg + row) * amp;
        ctx.beginPath();
        ctx.moveTo(x0, yy);
        ctx.quadraticCurveTo(x0 + w * 0.5, yy - 3.5, x0 + w, yy);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Lily pads & pink lotus tucked cleanly near left/right pond edges on portrait
    const offsetY = pondTopY - 154;
    const pads = isPortrait || width < 700
      ? [
          { x: 56, y: pondTopY + pondH * 0.62, rx: 32, ry: 12, rot: 0.12, hasLotus: true },
          { x: 88, y: pondTopY + pondH * 0.78, rx: 21, ry: 8, rot: -0.2, hasLotus: false },
          { x: width - 64, y: pondTopY + pondH * 0.58, rx: 34, ry: 12, rot: -0.1, hasLotus: false },
          { x: width - 78, y: pondTopY + pondH * 0.76, rx: 24, ry: 9, rot: 0.25, hasLotus: true },
        ]
      : [
          { x: 112, y: 312 + offsetY, rx: 38, ry: 14, rot: 0.12, hasLotus: true },
          { x: 174, y: 332 + offsetY, rx: 24, ry: 9, rot: -0.2, hasLotus: false },
          { x: width - 108, y: 298 + offsetY, rx: 40, ry: 14, rot: -0.1, hasLotus: false },
          { x: width - 154, y: 344 + offsetY, rx: 28, ry: 10, rot: 0.25, hasLotus: true },
        ];
    for (const p of pads) {
      const bob = Math.sin(state.time * 1.9 + p.x * 0.03) * 2;
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.rotate(p.rot);
      ctx.fillStyle = '#4e8a43';
      ctx.strokeStyle = '#254220';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.ellipse(0, 0, p.rx, p.ry, 0, 0.22, Math.PI * 2 - 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lighter vein highlight
      ctx.strokeStyle = '#82bf67';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-p.rx * 0.65, 0);
      ctx.lineTo(0, 0);
      ctx.lineTo(-p.rx * 0.2, -p.ry * 0.6);
      ctx.stroke();

      if (p.hasLotus) {
        ctx.fillStyle = '#ff9ebb';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        for (let a = -2; a <= 2; a++) {
          ctx.beginPath();
          ctx.ellipse(a * 4.5, -5 - Math.abs(a) * -1, 5.5, 9, a * 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(0, -4, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawZooSign(
    ctx: CanvasRenderingContext2D,
    width: number,
    pondTopY: number,
    isPortrait: boolean,
    state: HippoRenderState
  ): void {
    const compact = isPortrait || width < 700;
    const x = compact ? 12 : 60;
    const y = compact ? pondTopY - 46 : pondTopY - 6;
    const signScale = compact ? 0.72 : 1.0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(signScale, signScale);

    // Subtle rattle during vacuum or tail hazard!
    if (state.mood === 'vacuum_inhale' || state.mood === 'tail_propeller') {
      ctx.translate(Math.sin(state.time * 42) * 2.5, Math.cos(state.time * 38) * 1.5);
    }

    // Wooden post
    ctx.fillStyle = '#6c472c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillRect(62, 66, 18, 86);
    ctx.strokeRect(62, 66, 18, 86);

    // Slight jaunty angle
    ctx.translate(71, 40);
    ctx.rotate(-0.04);

    // Drop shadow
    ctx.fillStyle = 'rgba(20, 32, 18, 0.28)';
    roundedRectPath(ctx, -68, -32, 144, 78, 10);
    ctx.fill();

    // Warm carved wood sign plaque
    const wood = ctx.createLinearGradient(0, -38, 0, 42);
    wood.addColorStop(0, '#c8925c');
    wood.addColorStop(1, '#9c6839');
    ctx.fillStyle = wood;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    roundedRectPath(ctx, -72, -38, 144, 78, 10);
    ctx.fill();
    ctx.stroke();

    // Inner cream painted board
    ctx.fillStyle = '#fff5dc';
    ctx.strokeStyle = '#6c472c';
    ctx.lineWidth = 2;
    roundedRectPath(ctx, -62, -28, 124, 58, 6);
    ctx.fill();
    ctx.stroke();

    // Corner brass bolts
    ctx.fillStyle = '#e5b241';
    for (const bx of [-55, 55]) {
      for (const by of [-21, 23]) {
        ctx.beginPath();
        ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Japanese zoo placard lettering
    ctx.fillStyle = '#332218';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 22px "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif';
    ctx.fillText('カバ太郎', 0, -8);

    ctx.fillStyle = '#8b3e2f';
    ctx.font = '800 13px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('1,800kg', 0, 12);

    ctx.fillStyle = '#c1272d';
    ctx.font = '700 9px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('※血の汗注意', 0, 24);

    ctx.restore();
  }

  private drawRubberDucky(
    ctx: CanvasRenderingContext2D,
    width: number,
    pondTopY: number,
    isPortrait: boolean,
    state: HippoRenderState
  ): void {
    const isPanic = state.mood === 'tail_propeller' || state.mood === 'vacuum_inhale';
    const compact = isPortrait || width < 700;
    const baseX = compact
      ? isPanic
        ? state.mood === 'vacuum_inhale'
          ? width - 86 + Math.sin(state.time * 18) * 10
          : width - 52 + Math.sin(state.time * 22) * 6
        : width - 64 + Math.sin(state.time * 0.8) * 10
      : isPanic
        ? state.mood === 'vacuum_inhale'
          ? 250 + Math.sin(state.time * 18) * 14
          : 155 + Math.sin(state.time * 22) * 8
        : 215 + Math.sin(state.time * 0.8) * 18;
    const baseY =
      pondTopY + (compact ? 94 : 78) + Math.sin(state.time * (isPanic ? 11 : 2.6)) * (isPanic ? 7 : 3);
    const tilt = isPanic ? (state.mood === 'vacuum_inhale' ? 0.55 : -0.45) : Math.sin(state.time * 2.1) * 0.08;

    ctx.save();
    ctx.translate(baseX, baseY);
    if (compact) ctx.scale(-0.92, 0.92); // Face inward toward Kaba-taro from the right edge
    ctx.rotate(tilt);

    // Water ripple oval around ducky
    ctx.strokeStyle = 'rgba(240, 250, 210, 0.58)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 11, 24 + Math.sin(state.time * 5) * 3, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Body
    ctx.fillStyle = '#ffe033';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(-2, 4, 17, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute wing
    ctx.fillStyle = '#ffd000';
    ctx.beginPath();
    ctx.ellipse(-4, 5, 8.5, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#ffe84d';
    ctx.beginPath();
    ctx.arc(10, -8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orange bill
    ctx.fillStyle = '#ff7b29';
    ctx.beginPath();
    ctx.ellipse(20, -6, 6.5, 3.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye (panicked wide white circle during hazards!)
    if (isPanic) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(13, -10, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(13.5, -10, 1.5, 0, Math.PI * 2);
      ctx.fill();
      // Little flying sweat drop
      ctx.fillStyle = '#8be9fd';
      ctx.beginPath();
      ctx.ellipse(-4, -20, 3, 5, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(13, -10, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(13.7, -10.8, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawHippoBack(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    const breath = Math.sin(state.time * 1.9) * 4;
    const bx = state.headX + 188;
    const by = state.headY - 12 + breath;

    ctx.save();
    // Water meniscus ring around back
    ctx.strokeStyle = 'rgba(232, 245, 200, 0.52)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(bx + 15, by + 62, 165, 26, 0.08, 0, Math.PI * 2);
    ctx.stroke();

    // Huge shiny wet grey-brown hippo back arching behind his head (photo-1.jpg!)
    const backGrad = ctx.createRadialGradient(bx - 18, by - 58, 12, bx + 18, by - 10, 195);
    backGrad.addColorStop(0, '#a6a0a0');
    backGrad.addColorStop(0.28, '#7c7371');
    backGrad.addColorStop(0.72, '#574e4d');
    backGrad.addColorStop(1, '#3b3332');

    ctx.fillStyle = backGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx - 140, by + 76);
    ctx.bezierCurveTo(bx - 128, by - 98, bx + 98, by - 134, bx + 186, by + 18);
    ctx.quadraticCurveTo(bx + 195, by + 64, bx + 170, by + 78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wet sky specular sheen across spine
    ctx.fillStyle = 'rgba(230, 242, 250, 0.34)';
    ctx.beginPath();
    ctx.ellipse(bx + 16, by - 52, 88, 22, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Subtle blood sweat sheen if high
    if (state.bloodSweatLevel > 25) {
      const a = clamp((state.bloodSweatLevel - 25) / 100, 0, 0.42);
      ctx.fillStyle = `rgba(220, 48, 36, ${a})`;
      ctx.beginPath();
      ctx.ellipse(bx + 4, by - 46, 76, 20, -0.04, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawShoujoBackdrop(
    ctx: CanvasRenderingContext2D,
    width: number,
    railY: number,
    charScale: number,
    state: HippoRenderState
  ): void {
    ctx.save();
    const glowY = state.headY - 20 * charScale;
    const glowR = 390 * charScale;
    const g = ctx.createRadialGradient(state.headX, glowY, 40 * charScale, state.headX, glowY, glowR);
    g.addColorStop(0, 'rgba(255, 228, 244, 0.85)');
    g.addColorStop(0.55, 'rgba(255, 166, 208, 0.46)');
    g.addColorStop(1, 'rgba(255, 192, 220, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(state.headX, glowY, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Floating cherry blossom petals across full dynamic viewport width
    const wrapW = width + 40;
    const maxPy = Math.max(240, railY + 8);
    for (const p of this.shoujoPetals) {
      const scaledX = (p.x / LOGICAL_W) * width;
      const rawPx = scaledX + state.time * 24 + Math.sin(state.time * 2 + p.phase) * 28;
      const px = (((rawPx % wrapW) + wrapW) % wrapW) - 20;
      const py = (p.y + state.time * p.speed) % maxPy;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(state.time * p.rotSpeed + p.phase);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawVacuumBackAura(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    ctx.save();
    const pulse = 1 + Math.sin(state.time * 18) * 0.08;
    const g = ctx.createRadialGradient(state.headX, state.headY + 12, 60, state.headX, state.headY + 12, 330 * pulse);
    g.addColorStop(0, 'rgba(255, 38, 20, 0.85)');
    g.addColorStop(0.45, 'rgba(190, 12, 28, 0.55)');
    g.addColorStop(1, 'rgba(80, 0, 20, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(state.headX, state.headY + 12, 330 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawHippoCharacter(
    ctx: CanvasRenderingContext2D,
    state: HippoRenderState,
    viewW: number,
    charScale: number
  ): void {
    const mood = state.mood;
    const t = state.time;
    const open = clamp(state.mouthOpenAmount, 0, 1);

    const isTrackingActive = Boolean(
      state.isTrackingPointer &&
        state.eyeTargetX !== undefined &&
        state.eyeTargetY !== undefined &&
        (mood === 'idle' || mood === 'mouth_open')
    );
    const isScaredTracking = Boolean(isTrackingActive && state.isScaredOfPointer);
    const isEagerTracking = Boolean(isTrackingActive && !state.isScaredOfPointer);

    // Mood-driven whole-head motion & squash/stretch
    let jx = Math.sin(t * 2.2) * 1.6;
    let jy = Math.sin(t * 2.8) * 3.5;
    let scaleX = 1 + Math.sin(t * 2.8) * 0.014;
    let scaleY = 1 - Math.sin(t * 2.8) * 0.014;
    let rot = 0;

    if (mood === 'tiny_seed_stare') {
      // Dramatic unimpressed lean-in close-up resting heavy over the brown rail!
      scaleX = 1.09;
      scaleY = 1.06;
      jy = 20;
      if (state.tinySeedStreak >= 3) {
        jx = Math.sin(t * 58) * 2.5;
        jy += Math.cos(t * 52) * 1.5;
      }
    } else if (mood === 'sour_pucker') {
      jx = Math.sin(t * 78) * 4.2;
      jy = Math.cos(t * 71) * 3.8;
      scaleX = 0.84;
      scaleY = 0.92;
      rot = Math.sin(t * 52) * 0.04;
    } else if (mood === 'chewing_happy') {
      const chew = Math.sin(t * 15);
      scaleX = 1.03 + chew * 0.035;
      scaleY = 0.98 - chew * 0.03;
      jy = Math.abs(chew) * 4;
      rot = Math.sin(t * 7.5) * 0.03;
    } else if (mood === 'spicy_fire') {
      jx = Math.sin(t * 54) * 3.2;
      jy = -6 + Math.cos(t * 48) * 2.5;
      scaleX = 1.03;
      scaleY = 1.03;
    } else if (mood === 'rock_bonk') {
      rot = -0.14 + Math.sin(t * 8) * 0.03;
      jy = 12;
      jx = Math.sin(t * 28) * 2;
    } else if (mood === 'balloon_shock') {
      jy = -12 + Math.sin(t * 24) * 2;
      scaleX = 1.05;
      scaleY = 1.04;
    } else if (mood === 'shoujo_sparkle') {
      scaleX = 0.97;
      scaleY = 1.03;
      jy = -4 + Math.sin(t * 3.2) * 3;
    } else if (mood === 'phone_burp') {
      scaleX = 1.07 + Math.sin(t * 6) * 0.02;
      scaleY = 0.99;
      jy = 2;
    } else if (mood === 'vacuum_inhale') {
      jx = Math.sin(t * 64) * 2.8;
      jy = Math.cos(t * 60) * 2.2;
      scaleX = 1.09;
      scaleY = 1.06;
    } else if (mood === 'fake_closed') {
      rot = Math.sin(t * 18) * 0.015;
      jy = 5;
      scaleX = 1.04;
      scaleY = 0.96;
    }

    // Rapid panicked horizontal head-shake jitter when player holds a scary trap item!
    if (isScaredTracking) {
      jx += Math.sin(t * 48) * 7;
      rot += Math.sin(t * 48) * 0.025;
    }

    ctx.save();
    ctx.translate(state.headX + jx, state.headY + jy);
    ctx.rotate(rot);
    ctx.scale(scaleX, scaleY);

    // 1. Thick neck & rosy side folds rising from the pond behind head
    this.drawNeckAndCheeks(ctx, state);

    // Persistent Chaos Prop: Glowing swallowed smartphone shining through lower pink throat/neck skin!
    if (this.hasChaosProp(state, 'glowing_phone_belly')) {
      this.drawGlowingPhoneBellyProp(ctx, state);
    }

    // Compute smooth skull/brow lift when hippo yawns wide so snout never crowds eyes!
    const skullLift = mood === 'sour_pucker' ? 0 : open * 24;

    // 2. Ears perched behind eye ridges
    ctx.save();
    ctx.translate(0, -skullLift * 0.9);
    this.drawEars(ctx, state);
    ctx.restore();

    // 3. Broad hooded brow / forehead cranium
    ctx.save();
    ctx.translate(0, -skullLift * 0.85);
    this.drawForehead(ctx, state);
    ctx.restore();

    // 3b. Persistent Crown Chaos Props: Watermelon Samurai Helmet & 3-Tier Goose-Egg Bump (`三段たんこぶ`)
    const hasHelmet = this.hasChaosProp(state, 'watermelon_helmet');
    const hasHeadBump = this.hasChaosProp(state, 'head_bump_bandage');
    if (hasHelmet || hasHeadBump) {
      ctx.save();
      ctx.translate(0, -skullLift * 0.88);
      if (hasHelmet) {
        this.drawWatermelonHelmetProp(ctx, state);
      }
      if (hasHeadBump) {
        this.drawHeadBumpBandageProp(ctx, state, hasHelmet);
      }
      ctx.restore();
    }

    // 4. Special mouth & snout branch for sour pucker vs normal/expressive snout (+ stuffed cheeks & rubber stretch)
    if (mood === 'sour_pucker') {
      this.drawSourPuckeredSnout(ctx, state);
    } else {
      this.drawMouthAndSnout(ctx, state, open, isEagerTracking);
    }

    // 4b. Egyptian Plover Bird Dentist perched on Kaba-taro's lower left tusk/lip!
    if (state.activeEvent === 'plover_bird') {
      this.drawPloverBirdDentist(ctx, state);
    }

    // 5. Eyes (drawn cleanly above upper snout ridge for every single mood!)
    ctx.save();
    ctx.translate(0, -skullLift);
    this.drawEyes(ctx, state, charScale, skullLift);
    ctx.restore();

    // 6. Red "blood sweat" glistening droplets (`血の汗`)
    if (state.bloodSweatLevel > 2 || mood === 'spicy_fire' || mood === 'vacuum_inhale') {
      this.drawBloodSweat(ctx, state, skullLift);
    }

    // 7. Mood-specific comedy FX overlays attached directly to Kaba-taro!
    this.drawMoodOverlays(ctx, state, viewW, charScale);

    ctx.restore();
  }

  private drawGlowingPhoneBellyProp(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    const t = state.time;
    const isBuzzing = Math.sin(t * 2.6) > -0.25;
    const vibX = isBuzzing ? Math.sin(t * 56) * 2.4 : 0;
    const vibY = isBuzzing ? Math.cos(t * 50) * 1.6 : 0;

    ctx.save();
    ctx.translate(64 + vibX, 110 + vibY);

    // Subsurface neon-cyan x-ray glow diffusing through his pink lower throat fold
    const glow = ctx.createRadialGradient(0, 0, 5, 0, 0, 54);
    glow.addColorStop(0, 'rgba(72, 255, 228, 0.72)');
    glow.addColorStop(0.48, 'rgba(34, 211, 238, 0.34)');
    glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 54, 0, Math.PI * 2);
    ctx.fill();

    // Tilted glowing neon-cyan smartphone silhouette shining through skin
    ctx.save();
    ctx.rotate(0.32);
    ctx.fillStyle = 'rgba(8, 125, 148, 0.56)';
    ctx.strokeStyle = 'rgba(153, 255, 244, 0.92)';
    ctx.lineWidth = 2.6;
    roundedRectPath(ctx, -14, -24, 28, 48, 6);
    ctx.fill();
    ctx.stroke();

    // Lit cyan screen inside belly
    ctx.fillStyle = 'rgba(182, 255, 248, 0.76)';
    roundedRectPath(ctx, -10.5, -18, 21, 35, 3);
    ctx.fill();

    // Tiny incoming-call / heart notification glyph on the glowing screen
    this.drawHeart(ctx, 0, -2, 5.2, '#ff4d8d');

    // Warm rosy skin veil over top so it looks genuinely embedded under his pink skin
    ctx.fillStyle = 'rgba(214, 118, 126, 0.22)';
    roundedRectPath(ctx, -15, -25, 30, 50, 6);
    ctx.fill();
    ctx.restore();

    // Vibrating comic ring waves `(( 📱 ))` outside his throat skin
    if (isBuzzing) {
      ctx.strokeStyle = 'rgba(125, 255, 242, 0.88)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        for (let ring = 0; ring < 2; ring++) {
          const rr = 26 + ring * 9 + ((t * 18) % 5);
          const aMid = side < 0 ? Math.PI + 0.15 : 0.15;
          ctx.beginPath();
          ctx.arc(0, 0, rr, aMid - 0.52, aMid + 0.52);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  private drawWatermelonHelmetProp(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    const t = state.time;
    ctx.save();
    ctx.translate(-5, -128);
    ctx.rotate(-0.11 + Math.sin(t * 2.6) * 0.018);

    const rx = 106;
    const ry = 70;

    // Hollowed-out green half-watermelon dome worn upside-down like a goofy samurai helmet!
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 4, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(0, -10, -rx, 4);
    ctx.closePath();

    const rindGrad = ctx.createRadialGradient(-28, -38, 10, 0, -12, rx * 1.1);
    rindGrad.addColorStop(0, '#74c69d');
    rindGrad.addColorStop(0.45, '#2d9348');
    rindGrad.addColorStop(1, '#1b4332');
    ctx.fillStyle = rindGrad;
    ctx.fill();

    // Clip bold dark-green jagged tiger stripes strictly inside the helmet dome
    ctx.clip();
    ctx.strokeStyle = '#0b2b18';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    for (const stripeX of [-72, -36, 0, 36, 72]) {
      ctx.beginPath();
      ctx.moveTo(stripeX * 0.55, -ry - 6);
      ctx.quadraticCurveTo(stripeX * 0.92 + Math.sin(stripeX) * 6, -ry * 0.45, stripeX * 1.05, 14);
      ctx.stroke();
    }

    // Glossy sunlit helmet dome shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-38, -36, 28, 11, -0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp outer helmet dome ink stroke
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 4, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Pale green inner rind band + juicy pink watermelon pulp rim resting across his brow
    ctx.fillStyle = '#e9f5db';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-rx - 3, 4);
    ctx.quadraticCurveTo(0, -15, rx + 3, 4);
    ctx.quadraticCurveTo(0, 2, -rx - 3, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath();
    ctx.moveTo(-rx + 4, 2);
    ctx.quadraticCurveTo(0, -19, rx - 4, 2);
    ctx.quadraticCurveTo(0, -7, -rx + 4, 2);
    ctx.closePath();
    ctx.fill();

    // Little goofy top stem pigtail sticking out of the upside-down watermelon crown!
    ctx.strokeStyle = '#2b580c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(2, -ry + 4);
    ctx.quadraticCurveTo(10, -ry - 14, 20, -ry - 8);
    ctx.stroke();

    // Two glossy black watermelon seeds + pink juice drops stuck comically onto his forehead!
    for (const [seedX, seedY, seedRot] of [
      [-26, 15, 0.25],
      [32, 21, -0.34],
    ]) {
      ctx.save();
      ctx.translate(seedX, seedY);
      ctx.rotate(seedRot);
      ctx.fillStyle = 'rgba(255, 77, 109, 0.42)';
      ctx.beginPath();
      ctx.arc(0, 2, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1b191c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.2, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(-1.2, -2, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawHeadBumpBandageProp(
    ctx: CanvasRenderingContext2D,
    state: HippoRenderState,
    aboveHelmet: boolean
  ): void {
    const t = state.time;
    const pulse = 1 + Math.sin(t * 11) * 0.068;

    ctx.save();
    ctx.translate(aboveHelmet ? 28 : 22, aboveHelmet ? -192 : -136);
    ctx.rotate(0.14);
    ctx.scale(pulse, pulse);

    // Tall 3-tier pulsing pink anime goose-egg bump (`三段たんこぶ`)!
    const tiers: Array<{ y: number; rx: number; ry: number }> = [
      { y: 0, rx: 26, ry: 18 },
      { y: -21, rx: 20, ry: 15 },
      { y: -40, rx: 14, ry: 12.5 },
    ];
    for (const tier of tiers) {
      const g = ctx.createRadialGradient(-tier.rx * 0.3, tier.y - tier.ry * 0.3, 2, 0, tier.y, tier.rx * 1.2);
      g.addColorStop(0, '#ffd6e0');
      g.addColorStop(0.45, '#ff5d8f');
      g.addColorStop(1, '#c9184a');
      ctx.fillStyle = g;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, tier.y, tier.rx, tier.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy throbbing highlight
      ctx.fillStyle = 'rgba(255, 245, 248, 0.62)';
      ctx.beginPath();
      ctx.ellipse(-tier.rx * 0.34, tier.y - tier.ry * 0.32, tier.rx * 0.28, tier.ry * 0.22, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // White `✕` cross band-aid stuck onto the goose-egg bump!
    ctx.save();
    ctx.translate(4, -22);
    for (const ang of [-0.76, 0.76]) {
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = '#fff9f2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      roundedRectPath(ctx, -14, -4, 28, 8, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#f3e8dc';
    ctx.strokeStyle = 'rgba(35, 31, 36, 0.45)';
    ctx.lineWidth = 1.4;
    roundedRectPath(ctx, -4.5, -4.5, 9, 9, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Comic throbbing heat ticks beside the top bump
    ctx.strokeStyle = '#ff2a55';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(20, -48);
    ctx.lineTo(29, -54);
    ctx.moveTo(22, -39);
    ctx.lineTo(32, -41);
    ctx.stroke();

    ctx.restore();
  }

  private drawNeckAndCheeks(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    const isSpicy = state.mood === 'spicy_fire';
    const isVacuum = state.mood === 'vacuum_inhale';

    // Thick hippo neck connecting down toward the railing
    const neckGrad = ctx.createLinearGradient(-150, -40, 150, 120);
    if (isSpicy) {
      neckGrad.addColorStop(0, '#c84232');
      neckGrad.addColorStop(0.5, '#e8684e');
      neckGrad.addColorStop(1, '#a62a20');
    } else if (isVacuum) {
      neckGrad.addColorStop(0, '#6a2c38');
      neckGrad.addColorStop(0.5, '#8c3d4a');
      neckGrad.addColorStop(1, '#4f1e29');
    } else {
      neckGrad.addColorStop(0, '#966b64');
      neckGrad.addColorStop(0.5, '#bf857d');
      neckGrad.addColorStop(1, '#8c5e58');
    }

    ctx.fillStyle = neckGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-142, -55);
    ctx.bezierCurveTo(-185, 2, -196, 86, -158, 152);
    ctx.lineTo(158, 152);
    ctx.bezierCurveTo(196, 86, 185, 2, 142, -55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wrinkled rosy-pink inner cheek folds (photo-1.jpg iconic texture!)
    ctx.strokeStyle = isSpicy ? 'rgba(130, 20, 10, 0.45)' : 'rgba(115, 58, 56, 0.36)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      for (let w = 0; w < 4; w++) {
        ctx.beginPath();
        const wy = -28 + w * 20;
        ctx.moveTo(side * (126 + w * 4), wy);
        ctx.quadraticCurveTo(side * (152 + w * 3), wy + 12, side * (138 + w * 5), wy + 24);
        ctx.stroke();
      }
    }
  }

  private drawEars(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    const mood = state.mood;
    const isSpicy = mood === 'spicy_fire';
    const isShock = mood === 'balloon_shock';
    const isScared = Boolean(
      state.isTrackingPointer &&
        state.isScaredOfPointer &&
        (mood === 'idle' || mood === 'mouth_open')
    );
    const baseTwitch = isScared
      ? Math.sin(state.time * 54) * 0.22
      : mood === 'idle' || mood === 'mouth_open'
        ? Math.sin(state.time * 4.5) * 0.08
        : 0;

    for (const side of [-1, 1]) {
      ctx.save();
      const ex = side * (isShock ? 156 : 138);
      const ey = -114 + (isShock ? -8 : 0);
      ctx.translate(ex, ey);
      const earRot =
        side * (isShock ? 0.85 : isSpicy ? 0.6 : isScared ? 0.68 : mood === 'tiny_seed_stare' ? 0.25 : 0.35) +
        side * baseTwitch;
      ctx.rotate(earRot);

      // Cute tiny rounded hippo ear
      ctx.fillStyle = isSpicy ? '#d94836' : '#85706a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, -14, 18, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rosy pink inner ear
      ctx.fillStyle = isSpicy ? '#ff8b4f' : '#e6a39c';
      ctx.beginPath();
      ctx.ellipse(0, -12, 10, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Spicy fire/steam puff shooting from ears!
      if (isSpicy) {
        const flameH = 26 + Math.sin(state.time * 32 + side) * 9;
        ctx.fillStyle = '#ff922b';
        ctx.strokeStyle = '#d9480f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, -28);
        ctx.quadraticCurveTo(0, -28 - flameH, 10, -28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff3bf';
        ctx.beginPath();
        ctx.moveTo(-5, -28);
        ctx.quadraticCurveTo(0, -28 - flameH * 0.62, 5, -28);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawForehead(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    const isSpicy = state.mood === 'spicy_fire';
    const isVacuum = state.mood === 'vacuum_inhale';
    const isShoujo = state.mood === 'shoujo_sparkle';

    // Broad fleshy domed cranium with raised hippo eye mounds
    const headGrad = ctx.createLinearGradient(0, -155, 0, -40);
    if (isSpicy) {
      headGrad.addColorStop(0, '#c92a2a');
      headGrad.addColorStop(0.55, '#e8590c');
      headGrad.addColorStop(1, '#fa7a5a');
    } else if (isVacuum) {
      headGrad.addColorStop(0, '#4a1b24');
      headGrad.addColorStop(0.6, '#7a333f');
      headGrad.addColorStop(1, '#5d2630');
    } else if (isShoujo) {
      headGrad.addColorStop(0, '#9c8b8d');
      headGrad.addColorStop(0.55, '#d6aeb0');
      headGrad.addColorStop(1, '#f5cacd');
    } else {
      headGrad.addColorStop(0, '#786e68');
      headGrad.addColorStop(0.45, '#9d827a');
      headGrad.addColorStop(1, '#d3958e');
    }

    ctx.fillStyle = headGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-142, -26);
    ctx.bezierCurveTo(-150, -108, -118, -148, -78, -138);
    ctx.quadraticCurveTo(-50, -132, -34, -116);
    ctx.quadraticCurveTo(0, -124, 34, -116);
    ctx.quadraticCurveTo(50, -132, 78, -138);
    ctx.bezierCurveTo(118, -148, 150, -108, 142, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle wet sky sheen on brow domes
    ctx.fillStyle = 'rgba(235, 245, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(-74, -116, 26, 10, -0.25, 0, Math.PI * 2);
    ctx.ellipse(74, -116, 26, 10, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Subtle wrinkled horizontal skin creases between eyes
    ctx.strokeStyle = 'rgba(55, 36, 34, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, -104);
    ctx.quadraticCurveTo(0, -98, 26, -104);
    ctx.moveTo(-20, -93);
    ctx.quadraticCurveTo(0, -88, 20, -93);
    ctx.stroke();
  }

  private drawMouthAndSnout(
    ctx: CanvasRenderingContext2D,
    state: HippoRenderState,
    rawOpen: number,
    isEagerTracking: boolean
  ): void {
    const mood = state.mood;
    const isFakeClosed = mood === 'fake_closed';
    const isVacuum = mood === 'vacuum_inhale';
    const isChewing = mood === 'chewing_happy';
    const isTiny = mood === 'tiny_seed_stare';
    const isPhone = mood === 'phone_burp';
    const isBonk = mood === 'rock_bonk';
    const isShock = mood === 'balloon_shock';

    let open = rawOpen;
    if (isFakeClosed) open = 0.02;
    else if (isTiny) open = Math.min(open, 0.1);
    else if (isVacuum) open = 1.0;
    else if (isChewing) open = 0.16 + Math.abs(Math.sin(state.time * 15)) * 0.18;
    else if (isPhone) open = 0.34 + Math.sin(state.time * 8) * 0.05;
    else if (isBonk) open = 0.42;
    else if (isShock) open = 0.56;
    else if (mood === 'shoujo_sparkle') open = Math.max(0.18, open * 0.4);
    else if (mood === 'spicy_fire') open = 0.88 + Math.sin(state.time * 28) * 0.08;

    const stuffedItems: ItemId[] = state.stuffedItems ?? [];
    const stuffLevel = clamp(state.cheekStuffLevel ?? stuffedItems.length, 0, 4);
    const visualOpen = stuffLevel > 0 && !isFakeClosed ? Math.max(open, 0.24 + stuffLevel * 0.04) : open;

    const stretchX = clamp(state.snoutStretchX ?? 0, -85, 85);
    const stretchY = clamp(state.snoutStretchY ?? 0, -75, 75);
    const stretchMag = Math.hypot(stretchX, stretchY);

    // 0. Enormous Ballooning Hamster-Hippo Cheek Pouches when stuffed (`cheekStuffLevel = 1..4`)!
    if (stuffLevel > 0) {
      this.drawStuffedCheekPouches(ctx, state, stuffLevel, visualOpen, stretchX, stretchY);
    }

    // 0b. Comic Super Mario 64 rubber face stretch tension lines when snout is pulled!
    if (stretchMag > 8) {
      this.drawSnoutStretchLines(ctx, stretchX, stretchY, state.time);
    }

    const mouthTopY = -10 - visualOpen * 24;
    const mouthBotY = 48 + visualOpen * 72;
    const mouthHalfW = 122 + visualOpen * 16 + stuffLevel * 4;

    // 1. Deep cavernous mouth cavity (behind upper snout & lower jaw, following elastic jaw stretch)
    if (visualOpen > 0.05) {
      ctx.save();
      ctx.translate(stretchX * 0.65, stretchY * 0.65);
      ctx.rotate(stretchX * 0.0014);

      ctx.beginPath();
      ctx.ellipse(
        0,
        (mouthTopY + mouthBotY) * 0.5 + 4,
        mouthHalfW,
        (mouthBotY - mouthTopY) * 0.58 + 14,
        0,
        0,
        Math.PI * 2
      );

      if (isVacuum) {
        const vGrad = ctx.createRadialGradient(
          0,
          (mouthTopY + mouthBotY) * 0.5,
          10,
          0,
          (mouthTopY + mouthBotY) * 0.5,
          mouthHalfW
        );
        vGrad.addColorStop(0, '#05020a');
        vGrad.addColorStop(0.55, '#19061f');
        vGrad.addColorStop(0.84, '#6b1433');
        vGrad.addColorStop(1, '#c94c6d');
        ctx.fillStyle = vGrad;
      } else {
        const mGrad = ctx.createRadialGradient(
          0,
          (mouthTopY + mouthBotY) * 0.5 - 6,
          12,
          0,
          (mouthTopY + mouthBotY) * 0.5,
          mouthHalfW
        );
        mGrad.addColorStop(0, '#4a1223');
        mGrad.addColorStop(0.5, '#9e334e');
        mGrad.addColorStop(0.84, '#e37388');
        mGrad.addColorStop(1, '#f4a2ab');
        ctx.fillStyle = mGrad;
      }
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Clip interior details strictly inside mouth opening
      ctx.clip();

      if (isVacuum) {
        // Swirling black-hole vortex rings!
        ctx.save();
        ctx.translate(0, (mouthTopY + mouthBotY) * 0.5);
        for (let i = 0; i < 6; i++) {
          const prog = (state.time * 2.2 + i / 6) % 1;
          const rr = (1 - prog) * mouthHalfW * 1.15;
          ctx.strokeStyle =
            i % 2 === 0 ? `rgba(255, 120, 160, ${prog * 0.9})` : `rgba(255, 255, 255, ${prog * 0.75})`;
          ctx.lineWidth = 3 + (1 - prog) * 3;
          ctx.beginPath();
          ctx.ellipse(0, 0, rr, rr * 0.72, state.time * 4 + i, 0, Math.PI * 1.65);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        // Dangling wiggling uvula
        const uvSwing = Math.sin(state.time * 9) * 5;
        ctx.fillStyle = '#d95370';
        ctx.strokeStyle = '#68192b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-13, mouthTopY + 18);
        ctx.quadraticCurveTo(uvSwing, mouthTopY + 52, 13, mouthTopY + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Fleshy pink tongue
        const tongueW = 86;
        const tongueY = mouthBotY - 22 + (mood === 'spicy_fire' ? Math.sin(state.time * 26) * 6 : 0);
        const tGrad = ctx.createLinearGradient(0, tongueY - 26, 0, tongueY + 26);
        tGrad.addColorStop(0, mood === 'spicy_fire' ? '#ff6b6b' : '#f795a4');
        tGrad.addColorStop(1, '#c94c63');
        ctx.fillStyle = tGrad;
        ctx.strokeStyle = '#752336';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, tongueY, tongueW, 24 + visualOpen * 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tongue crease highlight
        ctx.strokeStyle = 'rgba(255, 232, 236, 0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, tongueY - 14);
        ctx.lineTo(0, tongueY + 14);
        ctx.stroke();

        // Colorful crammed food chunks jammed inside his cheeks & mouth!
        if (stuffedItems.length > 0) {
          this.drawStuffedFoodChunks(ctx, stuffedItems, mouthTopY, mouthBotY, state.time);
        }

        // Subtle glowing mouth target ring when wide open (`mouth_open` or `closeup_frenzy`)
        const isFrenzy = state.activeEvent === 'closeup_frenzy';
        if ((mood === 'mouth_open' && visualOpen >= 0.45) || isFrenzy) {
          const pulse = 1 + Math.sin(state.time * (isFrenzy ? 13 : 8)) * (isFrenzy ? 0.09 : 0.06);
          ctx.save();
          ctx.translate(0, (mouthTopY + mouthBotY) * 0.5 + 8);
          ctx.scale(pulse, pulse);
          ctx.setLineDash([12, 9]);
          ctx.lineDashOffset = -state.time * (isFrenzy ? 44 : 28);
          ctx.strokeStyle = isFrenzy ? 'rgba(255, 212, 59, 0.94)' : 'rgba(255, 246, 180, 0.85)';
          ctx.lineWidth = isFrenzy ? 4.4 : 3.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, 56, 36, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Glistening saliva strands near corners when wide open
        if (visualOpen > 0.55 && mood !== 'phone_burp') {
          ctx.strokeStyle = 'rgba(255, 248, 252, 0.65)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-mouthHalfW + 18, mouthTopY + 16);
          ctx.quadraticCurveTo(-mouthHalfW + 30, (mouthTopY + mouthBotY) * 0.5, -mouthHalfW + 20, mouthBotY - 10);
          ctx.moveTo(mouthHalfW - 18, mouthTopY + 16);
          ctx.quadraticCurveTo(mouthHalfW - 30, (mouthTopY + mouthBotY) * 0.5, mouthHalfW - 20, mouthBotY - 10);
          ctx.stroke();
        }
      }

      // Phone green glow radiating from throat!
      if (isPhone) {
        const pg = ctx.createRadialGradient(
          0,
          (mouthTopY + mouthBotY) * 0.5,
          6,
          0,
          (mouthTopY + mouthBotY) * 0.5,
          110
        );
        pg.addColorStop(0, 'rgba(130, 255, 200, 0.92)');
        pg.addColorStop(0.5, 'rgba(40, 220, 145, 0.45)');
        pg.addColorStop(1, 'rgba(40, 220, 145, 0)');
        ctx.fillStyle = pg;
        ctx.fillRect(-140, -60, 280, 220);
      }

      ctx.restore();
    }

    // 2. Lower Jaw & Rosy Lip Rim + Chunky Peg Tusks (following elastic jaw stretch)
    const jawY = 44 + visualOpen * 70;
    ctx.save();
    ctx.translate(stretchX * 0.65, stretchY * 0.65);
    ctx.rotate(stretchX * 0.0014);
    this.drawLowerJaw(ctx, state, jawY, visualOpen);
    ctx.restore();

    // 3. Upper Huge Wet Bristly Snout (the star of photo-1.jpg, squishily stretchable!)
    const snoutCenterY = -12 - visualOpen * 24;
    this.drawUpperSnout(ctx, state, snoutCenterY, visualOpen, stretchX, stretchY);

    // 4. Glossy swinging translucent drool strands (`ヨダレ`) when staring eagerly at food in hand!
    if (isEagerTracking) {
      this.drawEagerDroolStrands(ctx, state, jawY, stretchX, stretchY);
    }
  }

  private drawStuffedCheekPouches(
    ctx: CanvasRenderingContext2D,
    state: HippoRenderState,
    stuffLevel: number,
    open: number,
    stretchX: number,
    stretchY: number
  ): void {
    const t = state.time;
    const frac = clamp(stuffLevel / 4, 0.25, 1);
    // Scales up to 2.3x wider at level 4 for huge cartoon hamster-hippo cheek pouches!
    const widthMul = 1 + frac * 1.3;
    const pouchRx = 33 * widthMul;
    const pouchRy = 34 + stuffLevel * 9;
    const baseOffsetX = 114 + stuffLevel * 18;
    const baseY = 30 + open * 24;
    const trembleSpeed = 12 + stuffLevel * 11;
    const trembleAmp = stuffLevel >= 3 ? (stuffLevel - 2) * 2.4 : 0.7;

    ctx.save();
    ctx.translate(stretchX * 0.72, stretchY * 0.72);

    for (const side of [-1, 1]) {
      const wobbleX = Math.sin(t * trembleSpeed + side * 1.3) * trembleAmp;
      const wobbleY = Math.cos(t * (trembleSpeed * 0.85) + side) * (trembleAmp * 0.75);
      const cx = side * baseOffsetX + wobbleX;
      const cy = baseY + wobbleY;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(side * (0.12 + frac * 0.08));

      // Stretched fleshy rosy-grey balloon cheek skin gradient
      const pouchGrad = ctx.createRadialGradient(-side * pouchRx * 0.22, -pouchRy * 0.28, 6, 0, 0, pouchRx * 1.18);
      pouchGrad.addColorStop(0, '#ffd6de');
      pouchGrad.addColorStop(0.38, '#e88d96');
      pouchGrad.addColorStop(0.76, '#9c6e69');
      pouchGrad.addColorStop(1, '#5e4644');

      ctx.fillStyle = pouchGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, pouchRx, pouchRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vivid rosy-pink overstuffed pressure blush on the outer bulge
      const blushAlpha = 0.26 + frac * 0.42 + (stuffLevel >= 3 ? Math.sin(t * 18) * 0.08 : 0);
      ctx.fillStyle = `rgba(255, 68, 118, ${clamp(blushAlpha, 0.2, 0.78)})`;
      ctx.beginPath();
      ctx.ellipse(side * pouchRx * 0.16, 4, pouchRx * 0.62, pouchRy * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glossy water-balloon specular stretch sheen!
      ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
      ctx.beginPath();
      ctx.ellipse(side * pouchRx * 0.22, -pouchRy * 0.42, pouchRx * 0.42, pouchRy * 0.18, side * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(side * pouchRx * 0.48, -pouchRy * 0.22, 4.5 + frac * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Inner cheek pinch crease where pouch balloons out from his jaw
      ctx.strokeStyle = 'rgba(72, 32, 38, 0.55)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-side * pouchRx * 0.55, 0, pouchRy * 0.55, side < 0 ? -0.7 : Math.PI - 0.7, side < 0 ? 0.7 : Math.PI + 0.7);
      ctx.stroke();

      // Level 3–4 critical overstuff trembling pressure lines & flying sweat drops!
      if (stuffLevel >= 3) {
        const pulseOut = 8 + Math.abs(Math.sin(t * 26 + side)) * 6;
        ctx.strokeStyle = stuffLevel >= 4 ? '#ff3b6b' : '#ffe066';
        ctx.lineWidth = 3.4;
        for (let arcIdx = 0; arcIdx < 2; arcIdx++) {
          const rr = pouchRx + pulseOut + arcIdx * 8;
          const aCenter = side < 0 ? Math.PI : 0;
          ctx.beginPath();
          ctx.arc(0, 0, rr, aCenter - 0.42, aCenter + 0.42);
          ctx.stroke();
        }

        // Tiny panicked pressure sweat bead popping off bulging cheek
        const dropPhase = (t * 3.2 + (side < 0 ? 0 : 0.5)) % 1;
        ctx.fillStyle = '#74c0fc';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(
          side * (pouchRx + 14 + dropPhase * 18),
          -pouchRy * 0.55 - dropPhase * 10,
          3.8,
          6.2,
          side * 0.45,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  private drawStuffedFoodChunks(
    ctx: CanvasRenderingContext2D,
    stuffedItems: ItemId[],
    mouthTopY: number,
    mouthBotY: number,
    time: number
  ): void {
    const midY = (mouthTopY + mouthBotY) * 0.5;
    const slots: Array<{ x: number; y: number; rot: number; scale: number }> = [
      { x: -64, y: mouthBotY - 24, rot: -0.34, scale: 1.05 },
      { x: 64, y: mouthBotY - 24, rot: 0.32, scale: 1.05 },
      { x: -26, y: midY + 10, rot: 0.2, scale: 0.98 },
      { x: 28, y: midY + 8, rot: -0.24, scale: 1.02 },
    ];

    ctx.save();
    const count = Math.min(stuffedItems.length, slots.length);
    for (let i = 0; i < count; i++) {
      const slot = slots[i];
      const bob = Math.sin(time * 11 + i * 1.7) * 2.5;
      this.drawStuffedFoodSingleChunk(ctx, stuffedItems[i], slot.x, slot.y + bob, slot.rot, slot.scale);
    }
    ctx.restore();
  }

  private drawStuffedFoodSingleChunk(
    ctx: CanvasRenderingContext2D,
    itemId: ItemId,
    x: number,
    y: number,
    rot: number,
    chunkScale: number
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(chunkScale, chunkScale);

    if (itemId === 'watermelon') {
      // Big red-and-green striped watermelon wedge jammed sideways!
      ctx.fillStyle = '#2b9348';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 27, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(0, -1, 21, 0, Math.PI);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = INK;
      for (const seedX of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.ellipse(seedX, 8, 2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (itemId === 'cabbage') {
      // Ruffled bright green cabbage leaves & crisp white ribs!
      ctx.fillStyle = '#51cf66';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-8, 2, 16, 0, Math.PI * 2);
      ctx.arc(9, 0, 15, 0, Math.PI * 2);
      ctx.arc(0, -8, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#e9fac8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(0, -8);
      ctx.moveTo(0, 2);
      ctx.lineTo(-9, -4);
      ctx.moveTo(0, 2);
      ctx.lineTo(9, -3);
      ctx.stroke();
    } else if (itemId === 'pumpkin') {
      // Chunky ribbed orange kabocha pumpkin slice!
      ctx.fillStyle = '#ff922b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#2b8a3e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0.25, Math.PI - 0.25);
      ctx.stroke();

      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.ellipse(0, -3, 15, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (itemId === 'onigiri') {
      // Plump white rice-ball triangle with crisp dark nori seaweed wrap!
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -21);
      ctx.quadraticCurveTo(23, 8, 18, 16);
      ctx.lineTo(-18, 16);
      ctx.quadraticCurveTo(-23, 8, 0, -21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#212529';
      ctx.fillRect(-10, 1, 20, 15);
    } else if (itemId === 'golden_melon') {
      // Sparkling golden melon chunk!
      ctx.fillStyle = '#ffd43b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#fff9db';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.lineTo(14, 6);
      ctx.moveTo(-14, 6);
      ctx.lineTo(14, -6);
      ctx.stroke();
    } else {
      // Fallback colorful treat chunk for any other item ID
      ctx.fillStyle = '#ff8787';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 19, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawSnoutStretchLines(
    ctx: CanvasRenderingContext2D,
    stretchX: number,
    stretchY: number,
    time: number
  ): void {
    const pullAng = Math.atan2(stretchY, stretchX);
    const mag = Math.hypot(stretchX, stretchY);
    const intensity = clamp((mag - 8) / 55, 0.15, 1);

    ctx.save();
    // Taut elastic skin tension streaks anchoring back toward face center
    ctx.strokeStyle = `rgba(255, 243, 191, ${0.45 + intensity * 0.45})`;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (const perp of [-1, 0, 1]) {
      const normalX = -Math.sin(pullAng) * perp * 68;
      const normalY = Math.cos(pullAng) * perp * 44;
      ctx.beginPath();
      ctx.moveTo(normalX * 0.85, normalY * 0.85);
      ctx.quadraticCurveTo(
        normalX + stretchX * 0.45,
        normalY + stretchY * 0.45,
        normalX + stretchX * 0.92,
        normalY + stretchY * 0.92
      );
      ctx.stroke();
    }

    // Comic rubber bounce arcs (`ビヨ〜ン!`) vibrating around pulled snout rim
    const rimX = stretchX + Math.cos(pullAng) * 148;
    const rimY = -12 + stretchY + Math.sin(pullAng) * 68;
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 3.6;
    for (let ring = 0; ring < 2; ring++) {
      const rr = 18 + ring * 10 + Math.sin(time * 28 + ring) * 3;
      ctx.beginPath();
      ctx.arc(rimX, rimY, rr, pullAng - 0.65, pullAng + 0.65);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawEagerDroolStrands(
    ctx: CanvasRenderingContext2D,
    state: HippoRenderState,
    jawY: number,
    stretchX: number,
    stretchY: number
  ): void {
    const t = state.time;
    const aimBias =
      state.eyeTargetX !== undefined ? clamp((state.eyeTargetX - state.headX) * 0.055, -14, 14) : 0;

    ctx.save();
    for (const side of [-1, 1]) {
      const cornerX = side * 96 + stretchX * 0.68;
      const cornerY = jawY - 8 + stretchY * 0.68;
      const strandLen = (side < 0 ? 52 : 40) + Math.sin(t * 5.8 + (side < 0 ? 0 : 1.9)) * 11;
      const swingX = aimBias + Math.sin(t * 6.4 + side * 1.4) * 6;
      const tipX = cornerX + swingX;
      const tipY = cornerY + strandLen;

      // Translucent glossy aqua-white drool strand (`ヨダレ`)
      const droolGrad = ctx.createLinearGradient(cornerX, cornerY, tipX, tipY + 10);
      droolGrad.addColorStop(0, 'rgba(215, 248, 255, 0.55)');
      droolGrad.addColorStop(0.65, 'rgba(186, 242, 255, 0.85)');
      droolGrad.addColorStop(1, 'rgba(125, 224, 252, 0.94)');

      ctx.fillStyle = droolGrad;
      ctx.strokeStyle = 'rgba(56, 152, 196, 0.82)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cornerX - 5.5, cornerY);
      ctx.quadraticCurveTo(cornerX - 3 + swingX * 0.45, cornerY + strandLen * 0.55, tipX - 5.5, tipY - 4);
      ctx.arc(tipX, tipY, 6.2, Math.PI, 0, true);
      ctx.quadraticCurveTo(cornerX + 3 + swingX * 0.45, cornerY + strandLen * 0.55, cornerX + 5.5, cornerY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crisp white wet highlight along strand & plump bottom droplet
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cornerX - 1.5, cornerY + 6);
      ctx.quadraticCurveTo(cornerX + swingX * 0.45 - 1.5, cornerY + strandLen * 0.52, tipX - 2, tipY - 2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tipX - 2, tipY + 1, 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Secondary tiny dripping bead falling below main drool strand
      const dripCycle = (t * 2.1 + (side < 0 ? 0.15 : 0.65)) % 1;
      ctx.fillStyle = `rgba(165, 238, 255, ${(1 - dripCycle) * 0.85})`;
      ctx.beginPath();
      ctx.ellipse(tipX + swingX * 0.15, tipY + 10 + dripCycle * 22, 2.8, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawPloverBirdDentist(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    const t = state.time;
    const anchor = this.getPloverBirdLocalAnchor(state);
    const peckWave = Math.sin(t * 15);
    const peck = Math.max(0, peckWave);
    const hopY = -Math.abs(Math.sin(t * 7.5)) * 2.5;

    ctx.save();
    ctx.translate(anchor.x, anchor.y + hopY);

    // Tiny orange bird feet gripping Kaba-taro's lower left tusk/lip
    ctx.strokeStyle = '#e8590c';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 10);
    ctx.lineTo(-7, 18);
    ctx.moveTo(-7, 18);
    ctx.lineTo(-12, 20);
    ctx.moveTo(-7, 18);
    ctx.lineTo(-3, 20);
    ctx.moveTo(4, 10);
    ctx.lineTo(5, 18);
    ctx.moveTo(5, 18);
    ctx.lineTo(1, 20);
    ctx.moveTo(5, 18);
    ctx.lineTo(9, 20);
    ctx.stroke();

    // Pecking body + head group leaning right toward the left tusk (`ツンツン♪`)
    ctx.save();
    ctx.rotate(0.12 + peck * 0.36);

    // Cute stubby tail feathers
    ctx.fillStyle = '#495057';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.lineTo(-27, -5);
    ctx.lineTo(-24, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chubby golden-yellow Plover body (`コチドリ`)
    const bodyGrad = ctx.createRadialGradient(-4, -4, 3, 0, 2, 22);
    bodyGrad.addColorStop(0, '#fff3bf');
    bodyGrad.addColorStop(0.5, '#ffd43b');
    bodyGrad.addColorStop(1, '#f08c00');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(-2, 2, 17, 13.5, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fluffy cream breast & iconic dark Egyptian Plover chest band
    ctx.fillStyle = '#fff9db';
    ctx.beginPath();
    ctx.ellipse(5, 4, 10, 8.5, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2d42';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(2, -1, 11, -0.2, 1.15);
    ctx.stroke();

    // Fluttering little wing
    ctx.fillStyle = '#fab005';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-5, 2, 9.5, 5.8, -0.28 - peck * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Adorable round chubby bird head
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(9, -11, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute miniature dentist head-mirror strap & shiny silver reflector disc!
    ctx.strokeStyle = '#343a40';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(9, -11, 11.2, Math.PI * 1.12, Math.PI * 1.92);
    ctx.stroke();
    ctx.fillStyle = '#e9ecef';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(16, -20, 4.8, 3.4, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sharp orange dentist beak bobbing right onto the tusk
    ctx.fillStyle = '#ff6b00';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(19, -13);
    ctx.lineTo(30, -10);
    ctx.lineTo(19, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright bead eye + rosy cheek dot
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(12.5, -12, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(13.3, -12.8, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 107, 107, 0.65)';
    ctx.beginPath();
    ctx.arc(9.5, -8, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Tooth-cleaning sparkle stars popping where beak cleans tusk + `"ツンツン♪"` note!
    const starScale = 0.65 + peck * 0.65;
    this.drawFourPointStar(ctx, 27, -4, 7.5 * starScale, '#74c0fc');
    this.drawFourPointStar(ctx, 21, -18, 6 * (0.7 + Math.sin(t * 11) * 0.3), '#fff9db');

    ctx.font = '900 12px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = INK;
    ctx.strokeText('ツンツン♪', -4, -30);
    ctx.fillStyle = '#fff3bf';
    ctx.fillText('ツンツン♪', -4, -30);

    ctx.restore();
  }

  private drawLowerJaw(ctx: CanvasRenderingContext2D, state: HippoRenderState, jawY: number, open: number): void {
    const isSpicy = state.mood === 'spicy_fire';
    const isVacuum = state.mood === 'vacuum_inhale';
    const isFakeClosed = state.mood === 'fake_closed';
    const isChewing = state.mood === 'chewing_happy';
    const stuffedItems: ItemId[] = state.stuffedItems ?? [];

    ctx.save();

    // Lower curved tusks sticking UP out of lower jaw (framed inside mouth!)
    if (open > 0.1) {
      const tuskSpecs = [
        { x: -72, h: 36, w: 14, ang: -0.22 },
        { x: 72, h: 36, w: 14, ang: 0.22 },
        { x: -34, h: 24, w: 10, ang: -0.05 },
        { x: 34, h: 24, w: 10, ang: 0.05 },
      ];
      for (const tk of tuskSpecs) {
        ctx.save();
        ctx.translate(tk.x, jawY - 10);
        ctx.rotate(tk.ang);
        const tg = ctx.createLinearGradient(-tk.w, 0, tk.w, -tk.h);
        tg.addColorStop(0, '#d8c59e');
        tg.addColorStop(0.55, '#fff8e8');
        tg.addColorStop(1, '#ffffff');
        ctx.fillStyle = tg;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-tk.w * 0.72, 4);
        ctx.quadraticCurveTo(-tk.w * 0.65, -tk.h * 0.9, 0, -tk.h);
        ctx.quadraticCurveTo(tk.w * 0.65, -tk.h * 0.9, tk.w * 0.72, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Sparkle diamond glint on tusks during shoujo transformation!
        if (state.mood === 'shoujo_sparkle') {
          this.drawFourPointStar(ctx, 2, -tk.h * 0.55, 8 + Math.sin(state.time * 12 + tk.x) * 3, '#fff9db');
        }
        ctx.restore();
      }

      // Extra crammed food corners peeking hilariously out between his lower tusks!
      if (stuffedItems.length > 0) {
        const leftItem = stuffedItems[0];
        this.drawStuffedFoodSingleChunk(ctx, leftItem, -92, jawY - 18, -0.52, 0.72);
        if (stuffedItems.length >= 2) {
          this.drawStuffedFoodSingleChunk(ctx, stuffedItems[1], 92, jawY - 18, 0.52, 0.72);
        }
      }

      // Dirty teeth crumbs (green cabbage leaf & orange pumpkin mash!)
      if (state.hasDirtyTeeth) {
        this.drawDirtyTeethCrumbs(ctx, jawY - 22, state.time);
      }
    }

    // Main fleshy lower jaw slab
    const jawHalfW = isChewing ? 138 : isFakeClosed ? 134 : 126 + open * 8;
    const jawGrad = ctx.createLinearGradient(0, jawY - 18, 0, jawY + 46);
    if (isSpicy) {
      jawGrad.addColorStop(0, '#ff8e72');
      jawGrad.addColorStop(0.45, '#c94232');
      jawGrad.addColorStop(1, '#7a1f16');
    } else if (isVacuum) {
      jawGrad.addColorStop(0, '#9e4758');
      jawGrad.addColorStop(0.5, '#662834');
      jawGrad.addColorStop(1, '#3b151e');
    } else {
      jawGrad.addColorStop(0, '#f2aba8');
      jawGrad.addColorStop(0.32, '#8b7772');
      jawGrad.addColorStop(1, '#4d4440');
    }

    ctx.fillStyle = jawGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-jawHalfW, jawY - 12);
    ctx.bezierCurveTo(-jawHalfW - 6, jawY + 34, -jawHalfW * 0.62, jawY + 52, 0, jawY + 50);
    ctx.bezierCurveTo(jawHalfW * 0.62, jawY + 52, jawHalfW + 6, jawY + 34, jawHalfW, jawY - 12);
    ctx.quadraticCurveTo(0, jawY + 8, -jawHalfW, jawY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft glossy wet chin lip highlight
    ctx.fillStyle = 'rgba(255, 224, 228, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, jawY + 8, jawHalfW * 0.52, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute/smug lower bristles
    ctx.strokeStyle = '#ebe3ce';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = -5; i <= 5; i++) {
      const bx = i * 18;
      const by = jawY + 26 + (Math.abs(i) % 2) * 5;
      ctx.fillStyle = '#2e2623';
      ctx.beginPath();
      ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + i * 0.9, by + 9);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawDirtyTeethCrumbs(ctx: CanvasRenderingContext2D, y: number, time: number): void {
    // Chunky orange kabocha pumpkin specks & green cabbage leaf stuck to tusks
    ctx.save();
    // Green cabbage shred on left big tusk
    ctx.fillStyle = '#62b346';
    ctx.strokeStyle = '#234a1c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-76, y - 14);
    ctx.lineTo(-61, y - 10);
    ctx.lineTo(-66, y + 6);
    ctx.lineTo(-81, y + 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Orange pumpkin mash blob on center-right tusk
    ctx.fillStyle = '#ff8811';
    ctx.strokeStyle = '#662b00';
    ctx.beginPath();
    ctx.arc(34, y - 4, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tiny green speck on right big tusk
    ctx.fillStyle = '#73c950';
    ctx.beginPath();
    ctx.ellipse(72, y - 12, 6, 4, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle green stink wiggle lines
    ctx.strokeStyle = 'rgba(128, 214, 72, 0.78)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const sx of [-70, 56]) {
      ctx.beginPath();
      for (let k = 0; k <= 6; k++) {
        const py = y - 24 - k * 4.5;
        const px = sx + Math.sin(time * 6 + k * 1.1 + sx) * 4;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawUpperSnout(
    ctx: CanvasRenderingContext2D,
    state: HippoRenderState,
    cy: number,
    open: number,
    stretchX: number,
    stretchY: number
  ): void {
    const mood = state.mood;
    const isSpicy = mood === 'spicy_fire';
    const isVacuum = mood === 'vacuum_inhale';
    const isFakeClosed = mood === 'fake_closed';
    const isChewing = mood === 'chewing_happy';
    const isTiny = mood === 'tiny_seed_stare';
    const isPhone = mood === 'phone_burp';
    const hasSoot = this.hasChaosProp(state, 'soot_snout');

    const halfW = isChewing ? 152 : isTiny ? 152 : isFakeClosed ? 142 : 140;
    const halfH = isTiny ? 62 : 56 - open * 12;

    const stretchScaleX = 1 + Math.abs(stretchX) * 0.0022 - Math.abs(stretchY) * 0.0009;
    const stretchScaleY = 1 + Math.abs(stretchY) * 0.0024 - Math.abs(stretchX) * 0.0008;

    ctx.save();
    ctx.translate(stretchX, cy + stretchY);
    ctx.rotate(stretchX * 0.0022);
    ctx.scale(stretchScaleX, stretchScaleY);

    // Subtle upper stubby side tusks peeking when mouth wide open
    if (open > 0.38) {
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#f5ecd4';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(side * 86, halfH - 12);
        ctx.quadraticCurveTo(side * 90, halfH + 10, side * 96, halfH + 18);
        ctx.quadraticCurveTo(side * 106, halfH + 8, side * 104, halfH - 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Massive boxy rounded hippo snout (photo-1.jpg iconic silhouette!)
    const snoutGrad = ctx.createRadialGradient(-28, -28, 12, 0, 8, halfW * 1.15);
    if (isSpicy) {
      snoutGrad.addColorStop(0, '#ff8f5c');
      snoutGrad.addColorStop(0.5, '#d94836');
      snoutGrad.addColorStop(1, '#8c1f16');
    } else if (isVacuum) {
      snoutGrad.addColorStop(0, '#964754');
      snoutGrad.addColorStop(0.55, '#5c2630');
      snoutGrad.addColorStop(1, '#33121a');
    } else {
      snoutGrad.addColorStop(0, '#968a82');
      snoutGrad.addColorStop(0.42, '#6f655e');
      snoutGrad.addColorStop(0.84, '#504843');
      snoutGrad.addColorStop(1, '#3d3632');
    }

    ctx.fillStyle = snoutGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-halfW + 22, -halfH);
    ctx.bezierCurveTo(-halfW - 14, -halfH + 12, -halfW - 18, halfH - 10, -halfW + 24, halfH + 6);
    if (isFakeClosed) {
      // Smug clamped grin arc!
      ctx.quadraticCurveTo(-halfW * 0.45, halfH + 18, 0, halfH + 8);
      ctx.quadraticCurveTo(halfW * 0.45, halfH + 18, halfW - 24, halfH + 6);
    } else if (isChewing) {
      const puff = Math.sin(state.time * 15) * 4;
      ctx.quadraticCurveTo(0, halfH + 22 + puff, halfW - 24, halfH + 6);
    } else if (isTiny) {
      // Flat completely unimpressed lip!
      ctx.lineTo(halfW - 24, halfH + 6);
    } else {
      ctx.quadraticCurveTo(0, halfH + (open > 0.25 ? -4 : 14), halfW - 24, halfH + 6);
    }
    ctx.bezierCurveTo(halfW + 18, halfH - 10, halfW + 14, -halfH + 12, halfW - 22, -halfH);
    ctx.quadraticCurveTo(0, -halfH - 12, -halfW + 22, -halfH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft green underside reflection during phone_burp
    if (isPhone) {
      const g = ctx.createLinearGradient(0, halfH - 28, 0, halfH + 8);
      g.addColorStop(0, 'rgba(72, 245, 168, 0)');
      g.addColorStop(1, 'rgba(72, 245, 168, 0.42)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, halfH - 8, halfW * 0.8, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wet sky-blue glistening specular reflection patches (photo-1.jpg hallmark!)
    ctx.fillStyle = 'rgba(232, 244, 252, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-44, -22, 42, 16, -0.22, 0, Math.PI * 2);
    ctx.ellipse(48, -18, 28, 12, 0.26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-62, -28, 14, 5, -0.28, 0, Math.PI * 2);
    ctx.fill();

    // Dozens of deterministic stiff pale bristles & dimpled pores!
    this.drawSnoutBristles(ctx, halfW, halfH, mood === 'tiny_seed_stare' ? 1.15 : 1);

    // Persistent Chaos Prop: Charred comic black soot blast-rings around both nostrils!
    if (hasSoot) {
      this.drawSootSnoutBlastRings(ctx, halfW, halfH);
    }

    // Upturned rosy-pink hippo nostrils on top of snout (photo-1.jpg signature!)
    this.drawNostrils(ctx, state, halfW, halfH);

    // Persistent Chaos Prop: Two lazy curling grey smoke wisps rising from charred nostrils!
    if (hasSoot && !isSpicy) {
      this.drawSootSnoutSmokeWisps(ctx, halfW, halfH, state.time);
    }

    // Smug grin dimple corners for fake_closed
    if (isFakeClosed) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * (halfW - 30), halfH - 2);
        ctx.quadraticCurveTo(side * (halfW - 14), halfH + 8, side * (halfW - 6), halfH - 12);
        ctx.stroke();
      }
      // Subtle comic sparkle/X on mouth seal
      ctx.fillStyle = '#fff59d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, halfH + 8, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#d62828';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-4, halfH + 4);
      ctx.lineTo(4, halfH + 12);
      ctx.moveTo(4, halfH + 4);
      ctx.lineTo(-4, halfH + 12);
      ctx.stroke();
    }

    // Comic swelling bump (`たんこぶ`) on snout for rock_bonk!
    if (mood === 'rock_bonk') {
      const pulse = 1 + Math.sin(state.time * 10) * 0.08;
      ctx.save();
      ctx.translate(-34, -halfH + 4);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ff6b6b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 24, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(18, 12, 0, 10);
      ctx.quadraticCurveTo(-18, 12, -24, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffc9c9';
      ctx.beginPath();
      ctx.ellipse(-7, -10, 7, 4, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Tiny subtle rosy blush ovals for shoujo or happy chewing
    if (mood === 'chewing_happy' || mood === 'shoujo_sparkle') {
      for (const side of [-1, 1]) {
        const bx = side * (halfW - 34);
        const by = 14;
        ctx.fillStyle = mood === 'shoujo_sparkle' ? 'rgba(255, 118, 165, 0.56)' : 'rgba(255, 128, 145, 0.45)';
        ctx.beginPath();
        ctx.ellipse(bx, by, 26, 13, side * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(219, 55, 96, 0.65)';
        ctx.lineWidth = 1.8;
        for (let l = -1; l <= 1; l++) {
          ctx.beginPath();
          ctx.moveTo(bx + l * 7 - 3, by + 5);
          ctx.lineTo(bx + l * 7 + 3, by - 5);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  private drawSootSnoutBlastRings(ctx: CanvasRenderingContext2D, halfW: number, halfH: number): void {
    ctx.save();
    for (const side of [-1, 1]) {
      const nx = side * (halfW * 0.44);
      const ny = -halfH * 0.62;

      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(side * -0.18);

      // Soft charred charcoal blast halo around nostril
      const sootGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 48);
      sootGrad.addColorStop(0, 'rgba(18, 16, 18, 0.88)');
      sootGrad.addColorStop(0.58, 'rgba(32, 28, 30, 0.62)');
      sootGrad.addColorStop(1, 'rgba(32, 28, 30, 0)');
      ctx.fillStyle = sootGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 48, 31, 0, 0, Math.PI * 2);
      ctx.fill();

      // Comic starburst ash streaks radiating from blast
      ctx.strokeStyle = 'rgba(22, 19, 21, 0.72)';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + side * 0.2;
        const r0 = 24;
        const r1 = 36 + (i % 2) * 10;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.62);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.65);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Extra powdery ash smudge speckles across center snout bridge
    ctx.fillStyle = 'rgba(26, 22, 24, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, -halfH * 0.42, 26, 10, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawSootSnoutSmokeWisps(
    ctx: CanvasRenderingContext2D,
    halfW: number,
    halfH: number,
    time: number
  ): void {
    ctx.save();
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      const nx = side * (halfW * 0.44);
      const ny = -halfH * 0.62 - 8;

      // Lazy curling grey cartoon smoke wisp rising above each scorched nostril
      const smokeGrad = ctx.createLinearGradient(nx, ny, nx + side * 18, ny - 64);
      smokeGrad.addColorStop(0, 'rgba(185, 190, 198, 0.72)');
      smokeGrad.addColorStop(0.6, 'rgba(218, 223, 230, 0.46)');
      smokeGrad.addColorStop(1, 'rgba(235, 238, 242, 0)');
      ctx.strokeStyle = smokeGrad;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) {
        const frac = k / 8;
        const wy = ny - frac * 62;
        const wx = nx + side * frac * 12 + Math.sin(time * 2.8 + frac * 4.5 + side) * (5 + frac * 7);
        if (k === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawSnoutBristles(ctx: CanvasRenderingContext2D, halfW: number, halfH: number, lenMul: number): void {
    ctx.lineCap = 'round';
    for (const b of this.bristles) {
      const x = b.nx * (halfW * 0.86);
      const y = b.ny * (halfH * 0.82);

      // Dark dimpled pore pit
      ctx.fillStyle = '#2d2420';
      ctx.beginPath();
      ctx.ellipse(x, y, 2.3, 1.8, b.angle, 0, Math.PI * 2);
      ctx.fill();

      // Stiff short pale cream bristle sticking out of pore
      const len = b.len * lenMul;
      const ex = x + Math.cos(b.angle) * len;
      const ey = y + Math.sin(b.angle) * len * 0.88;
      ctx.strokeStyle = b.shade > 0.45 ? '#f2ebd6' : '#d5c9af';
      ctx.lineWidth = b.shade > 0.72 ? 2.1 : 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + ex) * 0.5 + b.curve * 0.3, (y + ey) * 0.5 - 2, ex, ey);
      ctx.stroke();
    }
  }

  private drawNostrils(ctx: CanvasRenderingContext2D, state: HippoRenderState, halfW: number, halfH: number): void {
    const mood = state.mood;
    const isSpicy = mood === 'spicy_fire';
    const hasSoot = this.hasChaosProp(state, 'soot_snout');
    const twitch = clamp(state.nostrilTwitch ?? 0, 0, 1);
    const isTwitching = twitch > 0.05;

    const baseFlare =
      isSpicy
        ? 1.28 + Math.sin(state.time * 24) * 0.14
        : mood === 'vacuum_inhale'
          ? 1.32
          : mood === 'mouth_open'
            ? 1.08
            : 1 + Math.sin(state.time * 2.2) * 0.05;
    const flare = isTwitching
      ? baseFlare * (1 + twitch * 0.34 + Math.sin(state.time * 58) * 0.13 * twitch)
      : baseFlare;

    for (const side of [-1, 1]) {
      const twitchJx = isTwitching ? Math.sin(state.time * 64 + side * 1.7) * 3.5 * twitch : 0;
      const twitchJy = isTwitching ? Math.cos(state.time * 56 + side) * 2.5 * twitch : 0;
      const nx = side * (halfW * 0.44) + twitchJx;
      const ny = -halfH * 0.62 + twitchJy;

      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(side * -0.18);
      ctx.scale(flare, flare);

      // Outer fleshy nostril hood (flushes bright rosy-crimson when pre-sneeze twitching!)
      ctx.fillStyle = isTwitching ? '#e03131' : isSpicy ? '#c93424' : hasSoot ? '#342e2d' : '#584e49';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 27, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rosy pink inner nostril lining (super vivid in photo-1.jpg!)
      ctx.fillStyle = isTwitching ? '#ff758f' : isSpicy ? '#ff8b3d' : '#e68e8a';
      ctx.beginPath();
      ctx.ellipse(0, 1, 20, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Deep dark nostril cavity
      ctx.fillStyle = isSpicy ? '#5c1400' : '#4a2323';
      ctx.beginPath();
      ctx.ellipse(0, 2, 12, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wet lip sheen along bottom rim
      ctx.strokeStyle = 'rgba(255, 224, 220, 0.52)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 2, 19, 8.5, 0, 0.2, Math.PI - 0.2);
      ctx.stroke();

      // Roaring flame jets shooting out of nostrils for spicy_fire!
      if (isSpicy) {
        const len = 82 + Math.sin(state.time * 36 + side * 2) * 18;
        ctx.save();
        ctx.rotate(side * 0.45);
        const fGrad = ctx.createLinearGradient(0, 0, side * 14, -len);
        fGrad.addColorStop(0, '#fff9db');
        fGrad.addColorStop(0.35, '#ffd43b');
        fGrad.addColorStop(0.7, '#ff6b00');
        fGrad.addColorStop(1, 'rgba(220, 30, 10, 0.15)');
        ctx.fillStyle = fGrad;
        ctx.strokeStyle = '#c92a2a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.bezierCurveTo(-24, -len * 0.45, -10 + side * 18, -len * 0.9, side * 12, -len);
        ctx.bezierCurveTo(22 + side * 10, -len * 0.72, 22, -len * 0.35, 14, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (mood === 'idle' && Math.sin(state.time * 1.4) > 0.75) {
        // Gentle cute breath puff
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.beginPath();
        ctx.arc(side * 6, -14 - ((state.time * 18) % 16), 6 + ((state.time * 12) % 8), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // Pre-sneeze tickle zigzags & comic `"ムズムズ…"` floating above vibrating nostrils!
    if (isTwitching) {
      ctx.save();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const side of [-1, 1]) {
        const zx = side * (halfW * 0.46);
        const zy = -halfH * 0.62 - 22;
        ctx.beginPath();
        ctx.moveTo(zx - side * 10, zy + 4);
        ctx.lineTo(zx - side * 3, zy - 7);
        ctx.lineTo(zx + side * 3, zy + 1);
        ctx.lineTo(zx + side * 12, zy - 11);
        ctx.stroke();
      }

      const txtJx = Math.sin(state.time * 48) * 2.2;
      ctx.font = '900 15px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.strokeText('ムズムズ…!', txtJx, -halfH - 16);
      ctx.fillStyle = '#ff8787';
      ctx.fillText('ムズムズ…!', txtJx, -halfH - 16);
      ctx.restore();
    }
  }

  private drawSourPuckeredSnout(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    const stuffLevel = clamp(state.cheekStuffLevel ?? state.stuffedItems?.length ?? 0, 0, 4);
    const stretchX = clamp(state.snoutStretchX ?? 0, -85, 85);
    const stretchY = clamp(state.snoutStretchY ?? 0, -75, 75);

    if (stuffLevel > 0) {
      this.drawStuffedCheekPouches(ctx, state, stuffLevel, 0, stretchX, stretchY);
    }

    // Hilarious imploded umeboshi (*) wrinkled star snout!
    ctx.save();
    ctx.translate(stretchX, 18 + stretchY);

    // Shriveled inward pink-grey cheek skin
    const pGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 96);
    pGrad.addColorStop(0, '#c77a78');
    pGrad.addColorStop(0.65, '#8f7b72');
    pGrad.addColorStop(1, '#584e48');
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 96, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Radial pinch wrinkles pulling EVERYTHING toward the center!
    ctx.strokeStyle = '#332422';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    const rays = 12;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2 + Math.sin(state.time * 32 + i) * 0.05;
      const r0 = 10;
      const r1 = i % 2 === 0 ? 78 : 54;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.7);
      ctx.quadraticCurveTo(
        Math.cos(a + 0.14) * (r0 + r1) * 0.5,
        Math.sin(a + 0.14) * (r0 + r1) * 0.35,
        Math.cos(a) * r1,
        Math.sin(a) * r1 * 0.65
      );
      ctx.stroke();
    }

    // Center dark umeboshi asterisk mouth hole!
    ctx.fillStyle = '#3b1520';
    ctx.beginPath();
    ctx.arc(0, 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2b5aa';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 2, 15, 0, Math.PI * 2);
    ctx.stroke();

    // Clumped pale bristles bunched awkwardly around wrinkles
    ctx.strokeStyle = '#f0e7ce';
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const bx = Math.cos(a) * 62;
      const by = Math.sin(a) * 40;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a) * 9, by + Math.sin(a) * 7);
      ctx.stroke();
    }

    // Neon sour yellow lightning bolts radiating out!
    ctx.strokeStyle = '#fff000';
    ctx.lineWidth = 4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 102, -32);
      ctx.lineTo(side * 130, -48);
      ctx.lineTo(side * 122, -30);
      ctx.lineTo(side * 154, -44);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(side * 108, 12);
      ctx.lineTo(side * 138, 18);
      ctx.lineTo(side * 126, 26);
      ctx.lineTo(side * 156, 36);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawEyes(
    ctx: CanvasRenderingContext2D,
    state: HippoRenderState,
    charScale: number,
    skullLift: number
  ): void {
    const mood = state.mood;
    const isTrackingActive = Boolean(
      state.isTrackingPointer &&
        state.eyeTargetX !== undefined &&
        state.eyeTargetY !== undefined &&
        (mood === 'idle' || mood === 'mouth_open')
    );
    const isScaredTracking = Boolean(isTrackingActive && state.isScaredOfPointer);
    const isEagerTracking = Boolean(isTrackingActive && !state.isScaredOfPointer);
    const isBlinking =
      !isTrackingActive &&
      (mood === 'idle' || mood === 'mouth_open') &&
      Math.sin(state.time * 0.9) > 0.96;

    for (const side of [-1, 1]) {
      const ex = side * 80;
      const ey = mood === 'tiny_seed_stare' ? -102 : -106;
      ctx.save();
      ctx.translate(ex, ey);

      if (mood === 'chewing_happy') {
        // Blissful curved ^ ^ anime eyes!
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 10, 17, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else if (mood === 'sour_pucker') {
        // Spinning dizzy spiral eyes (@_@)!
        ctx.fillStyle = '#fff8dc';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        const spin = state.time * 12 * side;
        for (let a = 0; a < Math.PI * 4.5; a += 0.25) {
          const r = a * 1.05;
          const px = Math.cos(a + spin) * r;
          const py = Math.sin(a + spin) * r;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      } else if (mood === 'rock_bonk') {
        // Dizzy X eyes!
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-13, -11);
        ctx.lineTo(13, 11);
        ctx.moveTo(13, -11);
        ctx.lineTo(-13, 11);
        ctx.stroke();
      } else if (mood === 'shoujo_sparkle') {
        // Enormous 1990s Shojo Manga sparkling jewel eyes!
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Deep violet-indigo sparkling gradient iris
        const ig = ctx.createLinearGradient(0, -18, 0, 18);
        ig.addColorStop(0, '#2e1065');
        ig.addColorStop(0.55, '#7e22ce');
        ig.addColorStop(1, '#f472b6');
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.ellipse(0, 2, 16, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp dark pupil
        ctx.fillStyle = '#180628';
        ctx.beginPath();
        ctx.ellipse(0, 2, 7.5, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Huge twin anime specular highlights + twinkling 4-point star
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(-6, -6, 6, 7.5, -0.25, 0, Math.PI * 2);
        ctx.ellipse(6, 7, 3.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        this.drawFourPointStar(ctx, 7, -8, 6.5 + Math.sin(state.time * 10) * 1.5, '#fffde7');

        // Lush curled manga eyelashes!
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.arc(0, 0, 22, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(side * 16, -15);
        ctx.lineTo(side * 27, -23);
        ctx.moveTo(side * 21, -8);
        ctx.lineTo(side * 30, -13);
        ctx.stroke();
      } else if (mood === 'tiny_seed_stare') {
        // ICONIC photo-1.jpg EXTREME DEADPAN JUDGMENTAL SIDE-EYE!
        ctx.fillStyle = '#f8f3ee';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(0, 4, 19, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Dark judgmental pupil shifted HARD sideways!
        ctx.fillStyle = '#1b1414';
        ctx.beginPath();
        ctx.ellipse(9, 4, 6.2, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(11, 2, 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Heavy hooded fleshy upper eyelid cutting across the top HALF of the eye!
        ctx.fillStyle = '#9c7870';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.ellipse(0, -1, 21, 12, side * 0.08, Math.PI, Math.PI * 2);
        ctx.lineTo(-21, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Heavy annoyed lower eye bag
        ctx.strokeStyle = 'rgba(65, 38, 36, 0.55)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 8, 16, 0.25, Math.PI - 0.25);
        ctx.stroke();
      } else if (mood === 'vacuum_inhale') {
        // Furious glowing crimson eyes with flame trail!
        ctx.fillStyle = '#1c0508';
        ctx.strokeStyle = '#ff2a2a';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(0, 2, 20, 14, side * -0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowColor = '#ff1a1a';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#ff4d4d';
        ctx.beginPath();
        ctx.arc(0, 2, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff59d';
        ctx.beginPath();
        ctx.arc(0, 2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Angled crimson brow ridge
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(side * -22, -4);
        ctx.lineTo(side * 24, -18);
        ctx.stroke();
      } else if (mood === 'spicy_fire' || mood === 'balloon_shock') {
        // Popped wide comic bug-eyes with pinpoint pupils!
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.arc(0, -2, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = mood === 'spicy_fire' ? '#d92626' : INK;
        ctx.beginPath();
        ctx.arc(0, -2, 4.5, 0, Math.PI * 2);
        ctx.fill();

        if (mood === 'spicy_fire') {
          ctx.strokeStyle = 'rgba(255, 45, 45, 0.72)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-19, -2);
          ctx.lineTo(-10, -1);
          ctx.moveTo(19, 3);
          ctx.lineTo(10, 1);
          ctx.stroke();
        }
      } else if (mood === 'phone_burp') {
        // Guilty panicked eyes glancing down at throat!
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(0, 8, 5.5, 0, Math.PI * 2);
        ctx.fill();
        // Worried angled brows
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(side * -18, -14);
        ctx.lineTo(side * 16, -24);
        ctx.stroke();
      } else if (isBlinking) {
        // Cute calm blink
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-16, 4);
        ctx.quadraticCurveTo(0, 10, 16, 4);
        ctx.stroke();
      } else if (isScaredTracking) {
        // Panicked bug-eyed terror staring at trap in player's hand with trembling pinprick pupils!
        const eyeWorldX = state.headX + ex * charScale;
        const eyeWorldY = state.headY + (ey - skullLift) * charScale;
        const dx = state.eyeTargetX! - eyeWorldX;
        const dy = state.eyeTargetY! - eyeWorldY;
        const dist = Math.hypot(dx, dy);
        const inv = dist > 1 ? 1 / dist : 0;
        const reach = clamp(dist / (180 * charScale), 0, 1);

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 19.5, 18.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const pX = dx * inv * 6.8 * reach + Math.sin(state.time * 74 + side * 1.9) * 1.6;
        const pY = dy * inv * 5.6 * reach + Math.cos(state.time * 68 + side) * 1.5;

        // Trembling shock iris ring + tiny pinprick pupil
        ctx.strokeStyle = 'rgba(77, 171, 247, 0.58)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(pX, pY, 5.4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(pX, pY, 2.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pX + 0.9, pY - 0.9, 1, 0, Math.PI * 2);
        ctx.fill();

        // High panicked worried eyebrows
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(side * -18, -22);
        ctx.lineTo(side * 19, -12);
        ctx.stroke();
      } else if (isEagerTracking) {
        // Real-time food-tracking eager wide eyes with starry appetite highlights!
        const eyeWorldX = state.headX + ex * charScale;
        const eyeWorldY = state.headY + (ey - skullLift) * charScale;
        const dx = state.eyeTargetX! - eyeWorldX;
        const dy = state.eyeTargetY! - eyeWorldY;
        const dist = Math.hypot(dx, dy);
        const inv = dist > 1 ? 1 / dist : 0;
        const reach = clamp(dist / (170 * charScale), 0, 1);

        ctx.fillStyle = '#fffdf9';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(0, 1, 18.5, 16.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const lookX = dx * inv * 7.2 * reach;
        const lookY = 1 + dy * inv * 5.4 * reach;
        const pupilR = 8.8 + Math.sin(state.time * 10) * 0.4;

        ctx.fillStyle = '#241a18';
        ctx.beginPath();
        ctx.arc(lookX, lookY, pupilR, 0, Math.PI * 2);
        ctx.fill();

        // Twin glossy shine dots + twinkling 4-point starry appetite highlight!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(lookX + 3.2, lookY + 2.8, 1.9, 0, Math.PI * 2);
        ctx.fill();
        this.drawFourPointStar(
          ctx,
          lookX - 2.6,
          lookY - 2.8,
          4.8 + Math.sin(state.time * 12) * 1.1,
          '#fff9db'
        );

        // Lifted excited upper eyelid
        ctx.fillStyle = '#a87d76';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, -7, 18.5, 6.8, side * 0.08, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Default chill hooded eyes (`idle`, `mouth_open`, `fake_closed`) + subtle rubber-pull glance
        const stretchX = state.snoutStretchX ?? 0;
        const stretchY = state.snoutStretchY ?? 0;
        const eyeH = mood === 'mouth_open' ? 16 : mood === 'fake_closed' ? 10 : 13;
        ctx.fillStyle = '#fffdf8';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 2, 17, eyeH, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const lookX = (mood === 'fake_closed' ? 6 : 0) + clamp(stretchX * 0.07, -4.5, 4.5);
        const lookY = (mood === 'mouth_open' ? 1 : 2) + clamp(stretchY * 0.06, -3.5, 4);
        ctx.fillStyle = '#241a18';
        ctx.beginPath();
        ctx.arc(lookX, lookY, mood === 'mouth_open' ? 8.2 : 6.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(lookX + 2.5, lookY - 2.5, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Warm fleshy hooded lid echoing photo-1.jpg
        ctx.fillStyle = '#a87d76';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(0, -3, 19, 10, side * (mood === 'fake_closed' ? -0.22 : 0.1), Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (mood === 'fake_closed') {
          // Mischievous slanted eyebrows!
          ctx.strokeStyle = INK;
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(side * -22, -8);
          ctx.lineTo(side * 16, -20);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  private drawBloodSweat(ctx: CanvasRenderingContext2D, state: HippoRenderState, skullLift: number): void {
    const level = clamp(
      Math.max(
        state.bloodSweatLevel,
        state.mood === 'spicy_fire' ? 82 : state.mood === 'vacuum_inhale' ? 100 : 0
      ),
      0,
      100
    );
    const activeCount = Math.ceil((level / 100) * this.sweatPores.length);
    const intensity = level / 100;

    ctx.save();

    // Reddish glistening blush sheen across forehead at higher sweat levels
    if (intensity > 0.35) {
      const g = ctx.createRadialGradient(0, -90 - skullLift * 0.85, 12, 0, -90 - skullLift * 0.85, 130);
      g.addColorStop(0, `rgba(225, 32, 32, ${(intensity - 0.35) * 0.38})`);
      g.addColorStop(1, 'rgba(225, 32, 32, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, -90 - skullLift * 0.85, 130, 56, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < activeCount; i++) {
      const p = this.sweatPores[i];
      if (state.mood === 'sour_pucker' && p.zone === 'snout') continue;
      let baseX = 0;
      let baseY = 0;
      if (p.zone === 'forehead') {
        baseX = p.nx * 110;
        baseY = -124 - skullLift * 0.85 + p.ny * 30;
      } else if (p.zone === 'snout') {
        baseX = p.nx * 118;
        baseY = -22 - skullLift * 0.9 + p.ny * 36;
      } else {
        baseX = p.nx * 144;
        baseY = -18 + p.ny * 62;
      }

      const cycle = ((state.time * p.speed + p.phase) % 2.4) / 2.4;
      const dripDist = cycle * (12 + intensity * 38);
      const r = p.size * (3.8 + intensity * 4.4);
      const dy = baseY + dripDist;

      // Crimson-orange glistening blood sweat drop (`血の汗`!)
      const dropGrad = ctx.createRadialGradient(baseX - r * 0.3, dy - r * 0.2, 0.5, baseX, dy, r * 1.4);
      dropGrad.addColorStop(0, '#ff8f52');
      dropGrad.addColorStop(0.42, '#f02920');
      dropGrad.addColorStop(1, '#8c0d14');

      ctx.fillStyle = dropGrad;
      ctx.beginPath();
      ctx.moveTo(baseX, dy - r * 1.7);
      ctx.bezierCurveTo(baseX + r * 1.2, dy - r * 0.2, baseX + r, dy + r * 1.1, baseX, dy + r);
      ctx.bezierCurveTo(baseX - r, dy + r * 1.1, baseX - r * 1.2, dy - r * 0.2, baseX, dy - r * 1.7);
      ctx.closePath();
      ctx.fill();

      // Glossy specular dot on droplet
      ctx.fillStyle = 'rgba(255, 240, 232, 0.85)';
      ctx.beginPath();
      ctx.arc(baseX - r * 0.28, dy + r * 0.1, Math.max(1.2, r * 0.28), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawMoodOverlays(
    ctx: CanvasRenderingContext2D,
    state: HippoRenderState,
    viewW: number,
    charScale: number
  ): void {
    const mood = state.mood;
    const t = state.time;

    if (mood === 'tiny_seed_stare') {
      // Gloomy blue vertical anime forehead lines (`||||`)!
      ctx.save();
      const lines = [-112, -96, -80, -48, -32, -16, 16, 32, 48, 80, 96, 112];
      for (let i = 0; i < lines.length; i++) {
        const lx = lines[i];
        const len = 46 + (i % 3) * 14 + (state.tinySeedStreak >= 2 ? 12 : 0);
        const lg = ctx.createLinearGradient(lx, -142, lx, -142 + len);
        lg.addColorStop(0, 'rgba(32, 58, 128, 0.88)');
        lg.addColorStop(1, 'rgba(72, 118, 200, 0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(lx, -142);
        ctx.lineTo(lx, -142 + len);
        ctx.stroke();
      }

      // Anger vein (`💢`) if streak >= 2!
      if (state.tinySeedStreak >= 2) {
        this.drawAngerVein(ctx, 112, -138, 1 + Math.sin(t * 14) * 0.14);
      }

      // Microscopic 1mm sprout sitting comically on his giant lower lip + zoom circle callout!
      const sx = -16;
      const sy = 54;
      ctx.fillStyle = '#48b836';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy - 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(sx - 3, sy - 7, 3.2, 1.8, -0.5, 0, Math.PI * 2);
      ctx.ellipse(sx + 3, sy - 7, 3.2, 1.8, 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Dashed white-red comic callout line pointing to magnifying zoom circle (clamped inside viewW!)
      const maxZx = (viewW - 58 * charScale - state.headX) / (charScale * 1.09);
      const zx = Math.min(178, maxZx);
      const zy = 14;
      ctx.save();
      ctx.setLineDash([7, 5]);
      ctx.strokeStyle = '#ff3b3b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx + 6, sy - 6);
      ctx.lineTo(zx - 46, zy + 20);
      ctx.stroke();
      ctx.restore();

      // Zoom ring around the lip sprout
      ctx.strokeStyle = '#ff3b3b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(sx, sy - 5, 11, 0, Math.PI * 2);
      ctx.stroke();

      // Magnifying glass zoom bubble!
      ctx.save();
      ctx.translate(zx, zy);
      ctx.fillStyle = '#fffdf2';
      ctx.strokeStyle = '#ff3b3b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 50, 0, Math.PI * 2);
      ctx.stroke();

      // Zoomed tiny sprout inside magnifier
      ctx.fillStyle = '#d6f5c9';
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#2b7a1f';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.quadraticCurveTo(2, 2, 0, -8);
      ctx.stroke();

      ctx.fillStyle = '#5ee03f';
      ctx.strokeStyle = '#204d16';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(-9, -10, 9.5, 5, -0.42, 0, Math.PI * 2);
      ctx.ellipse(9, -10, 9.5, 5, 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // "1mm" comic badge label
      ctx.fillStyle = '#ff2a2a';
      ctx.font = '900 18px "Hiragino Kaku Gothic ProN", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('1mm', 0, 28);
      ctx.restore();

      ctx.restore();
    } else if (mood === 'chewing_happy') {
      // Floating pink hearts & munch puffs!
      for (let i = 0; i < 4; i++) {
        const cycle = (t * 0.9 + i * 0.25) % 1;
        const hx = (i % 2 === 0 ? -1 : 1) * (128 + i * 16) + Math.sin(t * 4 + i) * 10;
        const hy = -40 - cycle * 110;
        ctx.save();
        ctx.globalAlpha = 1 - cycle;
        this.drawHeart(ctx, hx, hy, 12 + (i % 2) * 5, '#ff5d8f');
        ctx.restore();
      }
      // Subtle comic munch arcs next to cheeks
      ctx.strokeStyle = '#fff59d';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const pop = Math.sin(t * 15) * 4;
        ctx.beginPath();
        ctx.moveTo(side * (162 + pop), 10);
        ctx.lineTo(side * (178 + pop), 2);
        ctx.moveTo(side * (165 + pop), 26);
        ctx.lineTo(side * (182 + pop), 28);
        ctx.stroke();
      }
    } else if (mood === 'fake_closed') {
      // Little mischievous chuckle tremble lines
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const dy = Math.sin(t * 20 + side) * 3;
        ctx.beginPath();
        ctx.arc(side * 166, -10 + dy, 12, side < 0 ? 1.8 : -1.2, side < 0 ? 4.4 : 1.2);
        ctx.stroke();
      }
    } else if (mood === 'shoujo_sparkle') {
      // Big shimmering 4-point diamond stars orbiting head!
      const starPos: Array<[number, number, number]> = [
        [-164, -96, 16],
        [168, -108, 18],
        [-178, 12, 13],
        [182, 8, 14],
        [0, -168, 15],
      ];
      for (let i = 0; i < starPos.length; i++) {
        const [sx, sy, sr] = starPos[i];
        const sc = 0.72 + Math.sin(t * 8 + i * 1.4) * 0.35;
        this.drawFourPointStar(ctx, sx, sy, sr * sc, '#fff9db');
      }
    } else if (mood === 'phone_burp') {
      // Floating translucent smartphone + "👍 6K" social bubble burping out!
      const floatY = -((t * 36) % 70);
      ctx.save();
      ctx.translate(18 + Math.sin(t * 6) * 8, 10 + floatY);
      ctx.globalAlpha = 0.92;
      ctx.rotate(Math.sin(t * 5) * 0.14);

      // Tiny glossy black smartphone silhouette
      ctx.fillStyle = '#181a1f';
      ctx.strokeStyle = '#7bf5be';
      ctx.lineWidth = 2.6;
      roundedRectPath(ctx, -17, -30, 34, 60, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4ad69b';
      ctx.fillRect(-13, -23, 26, 44);
      ctx.fillStyle = '#fff';
      ctx.font = '900 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LIVE', 0, -8);
      ctx.fillText('👍6K', 0, 10);
      ctx.restore();

      // Tiny floating heart/comment bubbles
      for (let i = 0; i < 3; i++) {
        const cy = 22 - ((t * 55 + i * 32) % 96);
        const cx = -36 + i * 34 + Math.sin(t * 4 + i) * 6;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        this.drawHeart(ctx, cx, cy, 5.5, i === 1 ? '#4dabf7' : '#ff4d6d');
      }
    } else if (mood === 'rock_bonk') {
      // Orbiting spinning stars & baby chicks above his dizzy head!
      for (let i = 0; i < 4; i++) {
        const a = t * 4.6 + (i * Math.PI) / 2;
        const ox = Math.cos(a) * 102;
        const oy = -168 + Math.sin(a) * 20;
        if (i % 2 === 0) {
          this.drawFivePointStar(ctx, ox, oy, 12, '#ffe033');
        } else {
          // Cute tiny yellow baby chick!
          ctx.save();
          ctx.translate(ox, oy);
          ctx.fillStyle = '#fff176';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ff9100';
          ctx.beginPath();
          ctx.moveTo(8, -1);
          ctx.lineTo(14, 1);
          ctx.lineTo(8, 3);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(3, -2, 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    } else if (mood === 'balloon_shock') {
      // Expanding white rubber smoke puffs + colorful confetti popping from mouth!
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + t * 0.8;
        const dist = 54 + ((t * 50 + i * 16) % 58);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * dist * 1.4, 34 + Math.sin(ang) * dist * 0.65, 16 + (i % 2) * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const c of this.balloonConfetti) {
        const cy = (t * c.speed + c.y) % 1;
        const cx = c.x * (75 + cy * 150);
        const py = 24 - cy * 140 + cy * cy * 110;
        ctx.save();
        ctx.translate(cx, py);
        ctx.rotate(t * c.rotSpeed + c.phase);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size * 0.5, -c.size * 0.3, c.size, c.size * 0.6);
        ctx.restore();
      }
    } else if (mood === 'spicy_fire') {
      // Rising wavy heat shimmer lines above head
      ctx.strokeStyle = 'rgba(255, 145, 45, 0.78)';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      for (const hx of [-110, -52, 0, 52, 110]) {
        ctx.beginPath();
        for (let k = 0; k <= 7; k++) {
          const py = -148 - k * 8;
          const px = hx + Math.sin(t * 14 + k * 0.9 + hx) * 7;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    // Comic "イヤイヤ!!" curved shake lines & frantic blue sweat drops beside ears when scared of held trap item
    const isScaredTracking = Boolean(
      state.isTrackingPointer &&
        state.isScaredOfPointer &&
        state.eyeTargetX !== undefined &&
        state.eyeTargetY !== undefined &&
        (mood === 'idle' || mood === 'mouth_open')
    );
    if (isScaredTracking) {
      ctx.save();
      const shakeJx = Math.sin(t * 52) * 3.5;

      // Curved panic shake arcs outside both ears
      ctx.strokeStyle = '#74c0fc';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        for (let ring = 0; ring < 2; ring++) {
          const rx = side * (174 + ring * 16) + shakeJx * 0.6;
          const ry = -118;
          ctx.beginPath();
          const aMid = side < 0 ? Math.PI : 0;
          ctx.arc(rx, ry, 18 + ring * 7, aMid - 0.58, aMid + 0.58);
          ctx.stroke();
        }

        // Frantic flying blue anime sweat drops shooting outward from temples
        for (let d = 0; d < 2; d++) {
          const dropPhase = (t * 3.8 + d * 0.5 + (side < 0 ? 0 : 0.25)) % 1;
          const dx = side * (154 + dropPhase * 42);
          const dy = -132 + d * 24 - dropPhase * 22 + dropPhase * dropPhase * 34;
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(side * (0.45 + dropPhase * 0.35));
          ctx.globalAlpha = 1 - dropPhase * 0.7;
          ctx.fillStyle = '#4dabf7';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.bezierCurveTo(6, -1, 5.5, 7, 0, 7);
          ctx.bezierCurveTo(-5.5, 7, -6, -1, 0, -8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Comic "イヤイヤ!!" callout beside right ear (clamped safely inside viewport)
      const labelWorldMaxX = (viewW - 58 * charScale - state.headX) / charScale;
      const lx = Math.min(188, labelWorldMaxX);
      ctx.translate(lx + shakeJx, -158 + Math.cos(t * 44) * 2.5);
      ctx.rotate(0.14);
      ctx.font = '900 18px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = INK;
      ctx.strokeText('イヤイヤ!!', 0, 0);
      ctx.fillStyle = '#a5d8ff';
      ctx.fillText('イヤイヤ!!', 0, 0);
      ctx.restore();
    }
  }

  private drawTailPropellerPose(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    const cx = state.headX;
    const cy = state.headY + 34;
    const t = state.time;
    const prog = clamp(state.tailHazardProgress, 0, 1);

    ctx.save();

    // Pulsing danger warning halo behind giant hippo butt!
    const pulse = 1 + Math.sin(t * (10 + prog * 18)) * 0.1;
    const aura = ctx.createRadialGradient(cx, cy - 10, 60, cx, cy - 10, 290 * pulse);
    aura.addColorStop(0, `rgba(255, 59, 48, ${0.35 + prog * 0.4})`);
    aura.addColorStop(0.55, `rgba(255, 204, 0, ${0.22 + prog * 0.28})`);
    aura.addColorStop(1, 'rgba(255, 59, 48, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 290 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Mischievous peeking head glancing back over right shoulder!
    ctx.save();
    ctx.translate(cx + 126, cy - 118);
    ctx.rotate(0.24 + Math.sin(t * 9) * 0.05);
    ctx.fillStyle = '#8b7772';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 52, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little ear
    ctx.beginPath();
    ctx.ellipse(42, -36, 12, 18, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Sly side-eye smirk!
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(-18, -8, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-22, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-40, 14);
    ctx.quadraticCurveTo(-18, 28, -2, 10);
    ctx.stroke();
    ctx.restore();

    // Thick rear hippo legs behind the railing
    const buttWiggleX = Math.sin(t * (16 + prog * 28)) * (5 + prog * 9);
    const buttWiggleY = Math.cos(t * (14 + prog * 22)) * (2 + prog * 5);

    ctx.save();
    ctx.translate(cx + buttWiggleX, cy + buttWiggleY);

    ctx.fillStyle = '#574e4b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    for (const side of [-1, 1]) {
      roundedRectPath(ctx, side < 0 ? -136 : 56, 36, 80, 105, 32);
      ctx.fill();
      ctx.stroke();
    }

    // MASSIVE shiny glistening hippo BUTT!
    const buttGrad = ctx.createRadialGradient(-38, -58, 18, 0, 0, 195);
    buttGrad.addColorStop(0, '#aba29f');
    buttGrad.addColorStop(0.32, '#7d7370');
    buttGrad.addColorStop(0.75, '#544a47');
    buttGrad.addColorStop(1, '#362f2c');

    ctx.fillStyle = buttGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-162, 34);
    ctx.bezierCurveTo(-178, -94, -84, -150, 0, -138);
    ctx.bezierCurveTo(84, -150, 178, -94, 162, 34);
    ctx.quadraticCurveTo(80, 108, 0, 74);
    ctx.quadraticCurveTo(-80, 108, -162, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy twin hippo butt specular highlights!
    ctx.fillStyle = 'rgba(235, 245, 255, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-68, -52, 42, 24, -0.35, 0, Math.PI * 2);
    ctx.ellipse(68, -52, 42, 24, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Center butt cleft crease
    ctx.strokeStyle = '#332927';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -110);
    ctx.lineTo(0, 70);
    ctx.stroke();

    // FURIOUSLY BLUR-SPINNING PROPELLER TAIL!
    const spinSpeed = 24 + prog * 44;
    const tailY = -12;

    // Motion blur vortex disc
    const discR = 64 + prog * 44;
    ctx.fillStyle = `rgba(145, 118, 72, ${0.28 + prog * 0.25})`;
    ctx.beginPath();
    ctx.ellipse(0, tailY, discR, discR * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();

    // Concentric spinning motion streaks
    ctx.strokeStyle = `rgba(255, 244, 190, ${0.5 + prog * 0.35})`;
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i++) {
      const a0 = t * spinSpeed * 0.55 + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(0, tailY, discR * (0.65 + (i % 2) * 0.26), a0, a0 + 1.05);
      ctx.stroke();
    }

    // Flying water/mud arcs flinging outward!
    for (let i = 0; i < 10; i++) {
      const a = t * spinSpeed * 0.4 + (i * Math.PI * 2) / 10;
      const d = discR + 12 + ((t * 160 + i * 23) % 52);
      ctx.fillStyle = i % 2 === 0 ? '#7c5d33' : '#90aa62';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * d, tailY + Math.sin(a) * d, 9 + prog * 5, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tail rotor blade swinging rapidly in 360° blur
    ctx.save();
    ctx.translate(0, tailY);
    for (let b = 0; b < 3; b++) {
      ctx.save();
      ctx.rotate(t * spinSpeed + b * 0.32);
      ctx.globalAlpha = b === 0 ? 1 : 0.42 - b * 0.12;
      ctx.fillStyle = '#5c4b43';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(-10, -discR * 0.88);
      ctx.quadraticCurveTo(0, -discR * 1.02, 10, -discR * 0.88);
      ctx.lineTo(7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tufted bristle tip
      ctx.fillStyle = '#2d2420';
      ctx.beginPath();
      ctx.ellipse(0, -discR * 0.9, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Tail root hub
    ctx.fillStyle = '#8b7772';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // end butt wiggle

    // Escalating comic DANGER `!` triangle sign above rump!
    const warnY = cy - 178 + Math.sin(t * 18) * 6;
    ctx.save();
    ctx.translate(cx, warnY);
    const wScale = 0.95 + prog * 0.3 + Math.sin(t * 20) * 0.08;
    ctx.scale(wScale, wScale);
    ctx.fillStyle = prog > 0.55 ? '#ff2a2a' : '#ffcc00';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(36, 26);
    ctx.lineTo(-36, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = prog > 0.55 ? '#fff' : INK;
    ctx.font = '900 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 4);
    ctx.restore();

    // Comic rotor sound text (`ブーーーン!`)
    ctx.save();
    ctx.translate(cx - 170, cy - 115 + Math.sin(t * 22) * 5);
    ctx.rotate(-0.18);
    ctx.font = '900 28px "Hiragino Kaku Gothic ProN", sans-serif';
    ctx.lineWidth = 7;
    ctx.strokeStyle = INK;
    ctx.strokeText('ブーーーン!', 0, 0);
    ctx.fillStyle = '#ffe033';
    ctx.fillText('ブーーーン!', 0, 0);
    ctx.restore();

    ctx.restore();
  }

  private drawPatioFloor(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    railY: number,
    state: HippoRenderState
  ): void {
    const gutterY = railY + 2;
    const gravelY = railY + 6;
    const curbY = railY + 16;
    const patioTopY = curbY + 18;
    const patioH = Math.max(80, height - patioTopY);

    // Dark concrete gutter strip tucked cleanly behind/below the tubular rail
    ctx.fillStyle = '#6f6557';
    ctx.fillRect(0, gutterY, width, 30);

    // Warm sunlit gravel edge behind curb
    ctx.fillStyle = '#8b806d';
    ctx.fillRect(0, gravelY, width, 12);
    ctx.fillStyle = 'rgba(255, 242, 210, 0.25)';
    for (let x = 22; x < width; x += 48) {
      ctx.beginPath();
      ctx.arc(x, gravelY + 5 + (x % 3) * 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Concrete curb lip right beneath the rail posts
    const curbGrad = ctx.createLinearGradient(0, curbY, 0, patioTopY + 2);
    curbGrad.addColorStop(0, '#c2b299');
    curbGrad.addColorStop(1, '#8c7e6a');
    ctx.fillStyle = curbGrad;
    ctx.fillRect(0, curbY, width, 18);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, curbY);
    ctx.lineTo(width, curbY);
    ctx.moveTo(0, patioTopY);
    ctx.lineTo(width, patioTopY);
    ctx.stroke();

    // Clean warm sunlit stone patio all the way to bottom `height` (no gaps on tall portrait screens!)
    const patioGrad = ctx.createLinearGradient(0, patioTopY, 0, height);
    if (state.isFever) {
      patioGrad.addColorStop(0, '#ffe4a8');
      patioGrad.addColorStop(1, '#f4c078');
    } else {
      patioGrad.addColorStop(0, '#e9d9be');
      patioGrad.addColorStop(1, '#d3bc98');
    }
    ctx.fillStyle = patioGrad;
    ctx.fillRect(0, patioTopY, width, patioH);

    // Very subtle tile seams for warm grounded perspective
    ctx.strokeStyle = 'rgba(130, 102, 72, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let ty = patioTopY + 68; ty < height; ty += 84) {
      ctx.moveTo(0, ty);
      ctx.lineTo(width, ty);
    }
    for (let x = -80; x <= width + 80; x += 120) {
      ctx.moveTo(x, patioTopY);
      ctx.lineTo(x + (x - width / 2) * 0.22 * (patioH / 134), height);
    }
    ctx.stroke();

    // Soft cast shadow of the railing onto the patio
    const shGrad = ctx.createLinearGradient(0, patioTopY, 0, patioTopY + 26);
    shGrad.addColorStop(0, 'rgba(62, 42, 24, 0.28)');
    shGrad.addColorStop(1, 'rgba(62, 42, 24, 0)');
    ctx.fillStyle = shGrad;
    ctx.fillRect(0, patioTopY, width, 26);
  }

  private drawBrownRailing(
    ctx: CanvasRenderingContext2D,
    width: number,
    railY: number,
    isPortrait: boolean,
    _state: HippoRenderState
  ): void {
    ctx.save();

    const mainThickness = isPortrait ? 24 : RAIL_THICKNESS;
    const leftPostX = Math.round(width * 0.12);
    const rightPostX = Math.round(width * 0.88);
    const sideBackY = railY - 32;

    // Side angled brace pipes echoing photo-1.jpg's tubular steel zoo railing!
    const drawPipe = (x1: number, y1: number, x2: number, y2: number, thickness: number) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const len = Math.hypot(x2 - x1, y2 - y1);
      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(ang);
      const pg = ctx.createLinearGradient(0, -thickness / 2, 0, thickness / 2);
      pg.addColorStop(0, '#5a331d');
      pg.addColorStop(0.22, '#c89470');
      pg.addColorStop(0.38, '#a06441');
      pg.addColorStop(0.75, '#6c3e24');
      pg.addColorStop(1, '#3b1e10');
      ctx.fillStyle = pg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      roundedRectPath(ctx, -thickness * 0.2, -thickness / 2, len + thickness * 0.4, thickness, thickness * 0.45);
      ctx.fill();
      ctx.stroke();

      // Glossy metallic specular highlight line
      ctx.strokeStyle = 'rgba(255, 232, 210, 0.65)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4, -thickness * 0.24);
      ctx.lineTo(len - 4, -thickness * 0.24);
      ctx.stroke();
      ctx.restore();
    };

    // Vertical mounting posts anchored down onto concrete curb
    for (const px of [leftPostX, rightPostX]) {
      const postGrad = ctx.createLinearGradient(px - 14, 0, px + 14, 0);
      postGrad.addColorStop(0, '#3e2112');
      postGrad.addColorStop(0.32, '#aa6f4b');
      postGrad.addColorStop(0.7, '#6f4026');
      postGrad.addColorStop(1, '#381c0e');
      ctx.fillStyle = postGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.fillRect(px - 14, railY, 28, 30);
      ctx.strokeRect(px - 14, railY, 28, 30);

      // Anchor flange plate
      ctx.fillStyle = '#5c341f';
      roundedRectPath(ctx, px - 24, railY + 24, 48, 11, 3);
      ctx.fill();
      ctx.stroke();
    }

    // Main horizontal glossy brown tubular front zoo rail!
    drawPipe(-14, railY, width + 14, railY, mainThickness);

    // Subtle angled corner perspective rails right & left (echoing photo-1.jpg!)
    drawPipe(leftPostX, railY + 2, -20, sideBackY, isPortrait ? 20 : 22);
    drawPipe(rightPostX, railY + 2, width + 20, sideBackY, isPortrait ? 20 : 22);

    // Welded rounded joint collars at intersections
    const collarR = isPortrait ? 15 : 17;
    for (const px of [leftPostX, rightPostX]) {
      const cg = ctx.createRadialGradient(px - 4, railY - 5, 2, px, railY, 20);
      cg.addColorStop(0, '#d8aa86');
      cg.addColorStop(0.45, '#8c5334');
      cg.addColorStop(1, '#442414');
      ctx.fillStyle = cg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, railY, collarR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawRailingChinOverlap(
    ctx: CanvasRenderingContext2D,
    railY: number,
    charScale: number,
    state: HippoRenderState
  ): void {
    // Authentic photo-1.jpg touch: wet contact shadow + glossy moisture droplets on top of brown rail!
    const open = clamp(state.mouthOpenAmount, 0, 1);
    const restingLow =
      state.mood === 'idle' ||
      state.mood === 'tiny_seed_stare' ||
      state.mood === 'fake_closed' ||
      open > 0.55;
    if (!restingLow) return;

    const railTop = railY - 13 * charScale;
    ctx.save();
    // Wet shadow cast onto top of the brown tubular pipe directly under Kaba-taro's jaw
    ctx.fillStyle = 'rgba(35, 18, 12, 0.36)';
    ctx.beginPath();
    ctx.ellipse(state.headX, railTop + 8 * charScale, 96 * charScale, 8.5 * charScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle glistening saliva/water beads on the rail top edge
    ctx.fillStyle = 'rgba(235, 248, 255, 0.42)';
    for (const dx of [-42, -8, 26, 54]) {
      ctx.beginPath();
      ctx.ellipse(
        state.headX + dx * charScale,
        railTop + 5 * charScale,
        4.5 * charScale,
        2 * charScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.restore();
  }

  private drawChinSlapActionBadge(
    ctx: CanvasRenderingContext2D,
    width: number,
    railY: number,
    charScale: number,
    state: HippoRenderState
  ): void {
    const count = state.stuffedItems?.length ?? 0;
    if (count < 2) return;

    const multTable: Record<number, number> = {
      2: 1.5,
      3: 2.1,
      4: 3.0,
    };
    const mult = multTable[count] ?? Number((1 + (count - 1) * 0.55).toFixed(1));
    const isCritical = count >= 4;
    const t = state.time;

    const pulse = 1 + Math.sin(t * (isCritical ? 16 : 11)) * (isCritical ? 0.1 : 0.065);
    const bounceY = Math.sin(t * 9) * 4 * charScale;
    const badgeScale = charScale * pulse;
    const bw = 186;
    const bh = 36;
    const halfClampedW = (bw * 0.5 + 8) * charScale;
    const bx = clamp(
      state.headX + clamp(state.snoutStretchX ?? 0, -60, 60) * 0.45 * charScale,
      halfClampedW,
      Math.max(halfClampedW, width - halfClampedW)
    );
    const by = railY + 2 * charScale + bounceY;

    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(badgeScale, badgeScale);
    ctx.rotate(Math.sin(t * 7) * 0.03);

    // Bold drop shadow
    ctx.fillStyle = 'rgba(20, 14, 18, 0.36)';
    roundedRectPath(ctx, -bw * 0.5 + 3, -bh * 0.5 + 4, bw, bh, 18);
    ctx.fill();

    // Vibrant golden-orange (or flashing hot-crimson at 4/4 critical!) comic pill
    const pillGrad = ctx.createLinearGradient(0, -bh * 0.5, 0, bh * 0.5);
    if (isCritical) {
      pillGrad.addColorStop(0, '#ff6b6b');
      pillGrad.addColorStop(1, '#d62828');
    } else {
      pillGrad.addColorStop(0, '#fff3bf');
      pillGrad.addColorStop(0.45, '#ffd43b');
      pillGrad.addColorStop(1, '#ff922b');
    }
    ctx.fillStyle = pillGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    roundedRectPath(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 18);
    ctx.fill();
    ctx.stroke();

    // Crisp inner top specular streak
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-bw * 0.38, -bh * 0.3);
    ctx.lineTo(bw * 0.38, -bh * 0.3);
    ctx.stroke();

    // Tiny upward pointer triangle aiming right at Kaba-taro's bulging chin/cheeks
    ctx.fillStyle = isCritical ? '#ff6b6b' : '#fff3bf';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9, -bh * 0.5 + 1);
    ctx.lineTo(0, -bh * 0.5 - 10);
    ctx.lineTo(9, -bh * 0.5 + 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Language-independent comic icon + exact GameEngine Mega Gulp multiplier!
    const label = `👆 GULP! ×${mult.toFixed(1)}`;
    ctx.font = '900 18px "Hiragino Kaku Gothic ProN", "Yu Gothic", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.strokeText(label, 0, 1);
    ctx.fillStyle = isCritical ? '#fff9db' : '#ffffff';
    ctx.fillText(label, 0, 1);

    ctx.restore();
  }

  private drawFeverConfetti(
    ctx: CanvasRenderingContext2D,
    width: number,
    railY: number,
    state: HippoRenderState
  ): void {
    const maxY = Math.max(260, railY + 23);
    ctx.save();
    for (const c of this.feverConfetti) {
      const scaledX = (c.x / LOGICAL_W) * width;
      const x = (((scaledX + Math.sin(state.time * 2.5 + c.phase) * 32) % width) + width) % width;
      const y = (c.y + state.time * c.speed) % maxY;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(state.time * c.rotSpeed + c.phase);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size * 0.5, -c.size * 0.3, c.size, c.size * 0.6);
      ctx.restore();
    }
    ctx.restore();
  }

  private drawVacuumForegroundLines(ctx: CanvasRenderingContext2D, state: HippoRenderState): void {
    const tx = state.headX;
    const ty = state.headY + 26;
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + Math.sin(state.time * 8 + i) * 0.04;
      const phase = (state.time * 3.4 + i * 0.21) % 1;
      const rOuter = 490 - phase * 330;
      const rInner = Math.max(92, rOuter - 120);
      ctx.strokeStyle = i % 2 === 0 ? `rgba(255, 255, 255, ${0.75 * (1 - phase)})` : `rgba(255, 70, 70, ${0.85 * (1 - phase)})`;
      ctx.lineWidth = 3.5 + (1 - phase) * 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx + Math.cos(a) * rOuter, ty + Math.sin(a) * rOuter * 0.72);
      ctx.lineTo(tx + Math.cos(a) * rInner, ty + Math.sin(a) * rInner * 0.72);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawCravingBubble(
    ctx: CanvasRenderingContext2D,
    width: number,
    isPortrait: boolean,
    charScale: number,
    state: HippoRenderState
  ): void {
    const bob = Math.sin(state.time * 3.6) * 5;
    const bubbleScale = isPortrait ? 0.82 : 1.0;
    const flipRight = !isPortrait && state.headX < 370;
    const dir = flipRight ? 1 : -1;
    const rawBx = state.headX + dir * 248 * charScale;
    const rawBy = state.headY - 128 * charScale + bob;
    const bx = clamp(rawBx, 64, width - 64);
    const by = Math.max(isPortrait ? 78 : 54, rawBy);

    // Anchor trailing thought puffs smoothly between bubble and Kaba-taro's brow
    const targetX = state.headX + dir * 110 * charScale;
    const targetY = state.headY - 94 * charScale;

    ctx.save();
    if (isPortrait && state.aimingTrap) {
      ctx.globalAlpha = 0.25;
    }
    for (const [frac, r] of [
      [0.42, 10 * bubbleScale],
      [0.64, 6.5 * bubbleScale],
    ]) {
      const px = bx + (targetX - bx) * frac;
      const py = by + (targetY - by) * frac;
      ctx.fillStyle = '#fffdf5';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Main comic thought cloud
    ctx.translate(bx, by);
    ctx.scale(bubbleScale, bubbleScale);
    ctx.fillStyle = '#fffdf5';
    ctx.strokeStyle = state.craving === 'tiny_diet' ? '#2fb344' : state.craving === 'toothbrush' ? '#228be6' : '#e8590c';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 50, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 40, 0, 0, Math.PI * 2);
    ctx.stroke();

    this.drawCravingIcon(ctx, state.craving, state.time);
    ctx.restore();
  }

  private drawCravingIcon(ctx: CanvasRenderingContext2D, craving: CravingType, time: number): void {
    if (craving === 'big_food') {
      // Cute mini striped watermelon slice
      ctx.save();
      ctx.translate(0, 4);
      ctx.fillStyle = '#2f9e44';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -6, 26, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(0, -6, 20, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = INK;
      for (const sx of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.arc(sx, 2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (craving === 'tiny_diet') {
      // Glowing tiny green sprout with sparkles!
      ctx.save();
      ctx.strokeStyle = '#2b8a3e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.quadraticCurveTo(2, 2, 0, -6);
      ctx.stroke();
      ctx.fillStyle = '#51cf66';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-9, -7, 9, 5, -0.45, 0, Math.PI * 2);
      ctx.ellipse(9, -7, 9, 5, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const s = 6 + Math.sin(time * 8) * 1.8;
      this.drawFourPointStar(ctx, -20, -14, s, '#fcc419');
      this.drawFourPointStar(ctx, 20, 8, s * 0.85, '#fcc419');
      ctx.restore();
    } else if (craving === 'toothbrush') {
      // Pastel toothbrush with shiny cyan foam sparkles!
      ctx.save();
      ctx.rotate(-0.55);
      ctx.fillStyle = '#4dabf7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      roundedRectPath(ctx, -24, -4, 48, 9, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      roundedRectPath(ctx, 10, -16, 14, 12, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#74c0fc';
      ctx.beginPath();
      ctx.arc(17, -17, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      this.drawFourPointStar(ctx, -18, -14, 6 + Math.sin(time * 9) * 1.6, '#74c0fc');
      this.drawFourPointStar(ctx, 20, 10, 5.5, '#ffd43b');
    }
  }

  private drawUmbrellaShield(
    ctx: CanvasRenderingContext2D,
    width: number,
    railY: number,
    charScale: number,
    state: HippoRenderState
  ): void {
    // Bold colorful Japanese wagasa / vinyl zoo umbrella shield popping right in front of the player!
    const t = state.time;
    const r = 178;
    const maxPad = r * charScale + 12;
    const ux = maxPad <= width - maxPad ? clamp(state.headX, maxPad, width - maxPad) : width * 0.5;
    const uy = railY - 10 * charScale;

    ctx.save();
    ctx.translate(ux, uy + Math.sin(t * 14) * 3);
    ctx.scale(charScale, charScale);

    // Comic cyan/gold shield barrier arc halo
    ctx.strokeStyle = `rgba(116, 242, 255, ${0.55 + Math.sin(t * 18) * 0.25})`;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, 0, r + 14, Math.PI * 1.06, Math.PI * 1.94);
    ctx.stroke();

    // Wooden handle shaft tucked cleanly below
    ctx.fillStyle = '#8d5524';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.fillRect(-7, -10, 14, 72);
    ctx.strokeRect(-7, -10, 14, 72);

    // Vibrant radial striped canopy panels (wagasa inspired!)
    const panelColors = ['#e63946', '#fff8e7', '#ffb703', '#2a9d8f', '#fff8e7', '#e63946'];
    const segs = panelColors.length;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(r * 0.4, -22, 0, -8);
    ctx.quadraticCurveTo(-r * 0.4, -22, -r, 0);
    ctx.closePath();
    ctx.clip();

    for (let i = 0; i < segs; i++) {
      const a0 = Math.PI + (i / segs) * Math.PI;
      const a1 = Math.PI + ((i + 1) / segs) * Math.PI;
      ctx.fillStyle = panelColors[i];
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.arc(0, -10, r + 16, a0, a1);
      ctx.closePath();
      ctx.fill();

      // Bamboo rib spoke line
      ctx.strokeStyle = 'rgba(35, 31, 36, 0.55)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(Math.cos(a0) * (r + 12), -10 + Math.sin(a0) * (r + 12));
      ctx.stroke();
    }

    // Translucent glossy dome highlight
    const sheen = ctx.createRadialGradient(-48, -110, 10, -20, -60, r);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0.12)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(-r, -r, r * 2, r);
    ctx.restore();

    // Crisp outer sumi-ink dome outline
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(r * 0.4, -22, 0, -8);
    ctx.quadraticCurveTo(-r * 0.4, -22, -r, 0);
    ctx.closePath();
    ctx.stroke();

    // Top golden finial knob
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -r - 4, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Comic blocking sparkles!
    const spPos: Array<[number, number, number]> = [
      [-124, -126, 18],
      [130, -118, 16],
      [0, -r - 24, 14],
    ];
    for (let i = 0; i < spPos.length; i++) {
      const [sx, sy, sr] = spPos[i];
      this.drawFourPointStar(ctx, sx, sy, sr * (0.78 + Math.sin(t * 16 + i * 2) * 0.25), '#fff9db');
    }

    ctx.restore();
  }

  private drawFourPointStar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    color: string
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rr = i % 2 === 0 ? r : r * 0.3;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawFivePointStar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    color: string
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? r : r * 0.45;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.65);
    ctx.bezierCurveTo(-s * 1.1, s * 0.05, -s * 0.9, -s * 0.9, 0, -s * 0.3);
    ctx.bezierCurveTo(s * 0.9, -s * 0.9, s * 1.1, s * 0.05, 0, s * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawAngerVein(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#ff2a2a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.quadraticCurveTo(-2, -2, -12, 12);
    ctx.moveTo(12, -12);
    ctx.quadraticCurveTo(2, -2, 12, 12);
    ctx.moveTo(-12, -12);
    ctx.quadraticCurveTo(0, -2, 12, -12);
    ctx.moveTo(-12, 12);
    ctx.quadraticCurveTo(0, 2, 12, 12);
    ctx.stroke();
    ctx.restore();
  }
}

export type { HippoMood };
