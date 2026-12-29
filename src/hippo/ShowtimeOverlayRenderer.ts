import type { CostumeId, HippoRenderState } from '../types';

export const COSTUME_PRICES: Record<CostumeId, number> = {
  none: 0,
  school_cap: 250,
  chonmage: 450,
  maid_headband: 650,
  gold_chain: 900,
  king_crown: 1400,
};

export const ALL_COSTUME_IDS: readonly CostumeId[] = [
  'none',
  'school_cap',
  'chonmage',
  'maid_headband',
  'gold_chain',
  'king_crown',
];

const INK = '#181c28';
const COMIC_FONT =
  '"Hiragino Maru Gothic ProN", "Hiragino Kaku Gothic ProN", "PingFang TC", "Noto Sans TC", "Noto Sans JP", system-ui, sans-serif';
const DANMAKU_LANES = [20, 42, 64] as const;
const PORTRAIT_DANMAKU_LANES = [110, 131, 152] as const;
const MAX_DANMAKU = 14;

interface DanmakuComment {
  text: string;
  highlight: boolean;
  accentColor: '#ffd60a' | '#ff75b5';
  lane: 0 | 1 | 2;
  x: number;
  speed: number;
  estWidth: number;
  measuredWidth: number;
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

function estimateTextWidth(text: string, highlight: boolean): number {
  let w = 0;
  for (const ch of text) {
    w += ch.charCodeAt(0) > 0x2e80 ? 17.5 : 10.2;
  }
  return w + (highlight ? 24 : 8);
}

function quadPoint(
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p1x: number,
  p1y: number,
  u: number
): [number, number] {
  const inv = 1 - u;
  return [
    inv * inv * p0x + 2 * inv * u * cx + u * u * p1x,
    inv * inv * p0y + 2 * inv * u * cy + u * u * p1y,
  ];
}

function quadTangentAngle(
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p1x: number,
  p1y: number,
  u: number
): number {
  const dx = 2 * (1 - u) * (cx - p0x) + 2 * u * (p1x - cx);
  const dy = 2 * (1 - u) * (cy - p0y) + 2 * u * (p1y - cy);
  return Math.atan2(dy, dx);
}

export class ShowtimeOverlayRenderer {
  private comments: DanmakuComment[] = [];
  private spawnCounter = 0;
  private lastLogicalW = 960;

  reset(): void {
    this.comments = [];
    this.spawnCounter = 0;
  }

  update(dt: number, logicalW: number): void {
    if (logicalW > 0) {
      this.lastLogicalW = logicalW;
    }
    const safeDt = Math.max(0, Math.min(dt, 0.1));
    if (this.comments.length === 0) return;

    const maxRight = this.lastLogicalW + 280;
    const alive: DanmakuComment[] = [];
    for (const c of this.comments) {
      c.x -= c.speed * safeDt;
      const w = Math.max(c.measuredWidth, c.estWidth);
      if (c.x + w > -96 && c.x < maxRight) {
        alive.push(c);
      }
    }
    this.comments = alive;
  }

  spawnDanmaku(text: string, highlight = false, logicalW = 960): void {
    const trimmed = text.trim();
    if (!trimmed) return;

    const baseW = logicalW > 0 ? logicalW : this.lastLogicalW;
    if (baseW > 0) {
      this.lastLogicalW = baseW;
    }

    if (this.comments.length >= MAX_DANMAKU) {
      this.comments.shift();
    }

    const spawnX = baseW + 24;
    const lane = this.pickLeastCrowdedLane(spawnX);

    const seed = ++this.spawnCounter;
    const jitter = ((seed * 37) % 100) / 100;
    const speed = highlight ? 130 + jitter * 45 : 95 + jitter * 45;
    const accentColor: '#ffd60a' | '#ff75b5' = seed % 2 === 0 ? '#ffd60a' : '#ff75b5';

    this.comments.push({
      text: trimmed,
      highlight,
      accentColor,
      lane,
      x: spawnX,
      speed,
      estWidth: estimateTextWidth(trimmed, highlight),
      measuredWidth: 0,
    });
  }

  renderSpotlightsAndDanmaku(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: HippoRenderState
  ): void {
    if (state.isClimax || state.isFever) {
      this.drawStudioSpotlights(ctx, width, height, state);
    }
    if (this.comments.length > 0 && state.danmakuEnabled !== false) {
      this.drawDanmakuComments(ctx, width, height, state);
    }
  }

  renderHippoCostume(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: HippoRenderState
  ): void {
    const costume = state.equippedCostume;
    if (state.mood === 'tail_propeller' || !costume || costume === 'none') {
      return;
    }

    const isPortrait = Boolean(state.isPortrait || height > width * 1.02);
    const charScale = isPortrait ? 0.86 : 1.0;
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

    // Exact whole-head motion & squash/stretch replicated from HippoRenderer.ts
    let jx = Math.sin(t * 2.2) * 1.6;
    let jy = Math.sin(t * 2.8) * 3.5;
    let scaleX = 1 + Math.sin(t * 2.8) * 0.014;
    let scaleY = 1 - Math.sin(t * 2.8) * 0.014;
    let rot = 0;

    if (mood === 'tiny_seed_stare') {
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

    if (isScaredTracking) {
      jx += Math.sin(t * 48) * 7;
      rot += Math.sin(t * 48) * 0.025;
    }

    const skullLift = mood === 'sour_pucker' ? 0 : open * 24;
    const jawDrop = mood === 'sour_pucker' ? 0 : Math.min(open * 8, 8);
    const eyeY = (mood === 'tiny_seed_stare' ? -102 : -106) - skullLift;

    ctx.save();
    ctx.translate(state.headX, state.headY);
    ctx.scale(charScale, charScale);
    ctx.translate(-state.headX, -state.headY);
    ctx.translate(state.headX + jx, state.headY + jy);
    ctx.rotate(rot);
    ctx.scale(scaleX, scaleY);

    switch (costume) {
      case 'school_cap':
        this.drawSchoolCap(ctx, skullLift, t);
        break;
      case 'chonmage':
        this.drawChonmage(ctx, skullLift, t);
        break;
      case 'maid_headband':
        this.drawMaidNeckChoker(ctx, jawDrop, t);
        this.drawMaidHeadband(ctx, skullLift, t);
        break;
      case 'gold_chain':
        this.drawGoldChain(ctx, jawDrop, t);
        this.drawBrowSunglasses(ctx, eyeY, t);
        break;
      case 'king_crown':
        this.drawErmineCollar(ctx, jawDrop, t);
        this.drawKingCrown(ctx, skullLift, t);
        break;
    }

    ctx.restore();
  }

  renderBouncedSmashRing(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    time: number,
    label: string
  ): void {
    const pulse = 0.5 + 0.5 * Math.sin(time * 14);
    const ringR = Math.max(18, radius) + 14 + pulse * 5;
    const rot = time * 2.8;

    ctx.save();
    ctx.translate(x, y);

    // Outer translucent vermilion-gold bloom halo
    ctx.strokeStyle = `rgba(255, 88, 34, ${0.24 + pulse * 0.16})`;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Dark ink halo under primary ring for crisp separation against any sky/pond backdrop
    ctx.strokeStyle = 'rgba(24, 28, 40, 0.72)';
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Primary pulsing vermilion target ring
    ctx.strokeStyle = pulse > 0.5 ? '#ff3b30' : '#ff6b1a';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Inner counter-rotating dashed golden ring
    ctx.save();
    ctx.rotate(-rot * 0.7);
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(12, ringR - 6), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 4 rotating comic crosshair ticks pointing inward
    ctx.save();
    ctx.rotate(rot);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.translate(ringR + 2, 0);

      ctx.fillStyle = '#ffd60a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(4, -5.5);
      ctx.lineTo(1.5, 0);
      ctx.lineTo(4, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff3b30';
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-1, -2.5);
      ctx.lineTo(-1, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();

    // Crisp yellow comic pill badge placed above (or below if near top edge)
    const trimmedLabel = label.trim();
    if (trimmedLabel) {
      ctx.save();
      ctx.font = `900 13px ${COMIC_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(trimmedLabel).width;
      const pillW = tw + 18;
      const pillH = 24;
      const bob = Math.sin(time * 16) * 2;
      const placeBelow = y - ringR - pillH - 8 < 8;
      const py = placeBelow ? y + ringR + pillH * 0.5 + 8 - bob : y - ringR - pillH * 0.5 - 8 + bob;
      const px = x - pillW * 0.5;
      const topY = py - pillH * 0.5;

      // Hard comic drop shadow
      ctx.fillStyle = INK;
      roundedRectPath(ctx, px, topY + 2.5, pillW, pillH, pillH * 0.5);
      ctx.fill();

      // Vibrant yellow pill gradient
      const pg = ctx.createLinearGradient(0, topY, 0, topY + pillH);
      pg.addColorStop(0, '#fff066');
      pg.addColorStop(0.55, '#ffd60a');
      pg.addColorStop(1, '#ff9f1c');
      ctx.fillStyle = pg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      roundedRectPath(ctx, px, topY, pillW, pillH, pillH * 0.5);
      ctx.fill();
      ctx.stroke();

      // Crisp dark ink label
      ctx.fillStyle = INK;
      ctx.fillText(trimmedLabel, x, py + 0.5);
      ctx.restore();
    }
  }

  renderClapperboardIntro(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    progress: number,
    stageTag: string,
    stageTitle: string,
    goalText: string
  ): void {
    if (width <= 0 || height <= 0 || progress >= 1) return;

    const p = clamp(progress, 0, 1);
    const fadeOut = p > 0.78 ? 1 - (p - 0.78) / 0.22 : 1;
    const easedFade = fadeOut * fadeOut * (3 - 2 * fadeOut);
    if (easedFade <= 0.004) return;

    const isPortrait = height > width * 1.02;
    const boardW = isPortrait ? Math.min(420, width * 0.82) : Math.min(400, width * 0.48);
    const boardH = Math.round(boardW * (isPortrait ? 0.62 : 0.56));
    const barH = Math.round(boardH * 0.145);
    const left = -boardW * 0.5;
    const bodyTop = -boardH * 0.5 + barH;
    const bodyH = boardH - barH;
    const centerX = width * 0.5;
    const centerY = height * (isPortrait ? 0.52 : 0.58);

    // Hinged upper arm opens to -0.36 rad over 0..0.24, snaps shut to 0 rad at 0.28
    let armAngle = 0;
    if (p < 0.24) {
      const u = p / 0.24;
      armAngle = -0.36 * (0.55 + 0.45 * Math.sin(u * Math.PI * 0.5));
    } else if (p < 0.28) {
      const u = (p - 0.24) / 0.04;
      armAngle = -0.36 * (1 - u * u);
    }

    // Pop-in, snap recoil bounce at 0.28, and smooth lift-out from 0.78..1.0
    let scaleX = 1;
    let scaleY = 1;
    let offsetY = 0;
    let tilt = 0;
    if (p < 0.12) {
      const u = p / 0.12;
      const overshoot = 1 + Math.sin(u * Math.PI) * 0.045;
      const s = (0.86 + 0.14 * (1 - (1 - u) * (1 - u))) * overshoot;
      scaleX = s;
      scaleY = s;
      offsetY = (1 - u) * (1 - u) * 24;
    } else if (p >= 0.28 && p < 0.48) {
      const u = (p - 0.28) / 0.2;
      const decay = Math.exp(-u * 5.2);
      offsetY = Math.sin(u * Math.PI * 2.5) * decay * 9;
      tilt = Math.sin(u * Math.PI * 2) * decay * 0.028;
      const sq = Math.exp(-u * 8) * 0.036;
      scaleX = 1 + sq;
      scaleY = 1 - sq;
    }
    if (p > 0.78) {
      const exitT = 1 - fadeOut;
      const exitScale = 1 - exitT * 0.06;
      scaleX *= exitScale;
      scaleY *= exitScale;
      offsetY -= exitT * 18;
    }

    ctx.save();

    // Translucent dark studio backdrop fading out from 0.78..1.0
    ctx.fillStyle = `rgba(11, 15, 28, ${0.62 * easedFade})`;
    ctx.fillRect(0, 0, width, height);

    // Subtle warm studio spotlight pool behind the slate
    const glowR = Math.max(boardW, boardH) * 0.92;
    const bgGlow = ctx.createRadialGradient(centerX, centerY, boardW * 0.14, centerX, centerY, glowR);
    bgGlow.addColorStop(0, `rgba(255, 224, 102, ${0.22 * easedFade})`);
    bgGlow.addColorStop(0.55, `rgba(56, 217, 232, ${0.08 * easedFade})`);
    bgGlow.addColorStop(1, 'rgba(11, 15, 28, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, width, height);

    // Comic impact rays radiating behind the board right after clapper snap
    if (p >= 0.28 && p < 0.54) {
      const rayU = (p - 0.28) / 0.26;
      const rayAlpha = (1 - rayU) * 0.45 * easedFade;
      const rayCount = 16;
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.strokeStyle = `rgba(255, 224, 102, ${rayAlpha})`;
      ctx.lineCap = 'round';
      for (let i = 0; i < rayCount; i++) {
        const ang = (i / rayCount) * Math.PI * 2 + 0.12;
        const inner = boardW * (0.44 + rayU * 0.14);
        const outer = boardW * (0.72 + rayU * 0.34) + (i % 2 === 0 ? 22 : 0);
        ctx.lineWidth = i % 2 === 0 ? 4.5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        ctx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Main comic film-slate transform
    ctx.save();
    ctx.globalAlpha = easedFade;
    ctx.translate(centerX, centerY + offsetY);
    ctx.rotate(tilt);
    ctx.scale(scaleX, scaleY);

    // Hard comic drop shadow under slate body & lower clapper bar
    ctx.fillStyle = 'rgba(8, 10, 18, 0.72)';
    roundedRectPath(ctx, left + 7, bodyTop - barH + 9, boardW, boardH, 14);
    ctx.fill();

    // Lower stationary striped clapper bar
    this.drawStripedClapperBar(ctx, left, bodyTop - barH, boardW, barH, false, 6);

    // Main slate body
    const bodyGrad = ctx.createLinearGradient(0, bodyTop, 0, bodyTop + bodyH);
    bodyGrad.addColorStop(0, '#252c42');
    bodyGrad.addColorStop(0.55, '#191e2e');
    bodyGrad.addColorStop(1, '#111521');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.6;
    roundedRectPath(ctx, left, bodyTop, boardW, bodyH, 10);
    ctx.fill();
    ctx.stroke();

    // Subtle glossy diagonal sheen clipped to slate body
    ctx.save();
    roundedRectPath(ctx, left + 2.5, bodyTop + 2.5, boardW - 5, bodyH - 5, 8);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.beginPath();
    ctx.moveTo(left + boardW * 0.14, bodyTop);
    ctx.lineTo(left + boardW * 0.42, bodyTop);
    ctx.lineTo(left + boardW * 0.18, bodyTop + bodyH);
    ctx.lineTo(left - boardW * 0.1, bodyTop + bodyH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Inner chalk border trim
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.6;
    roundedRectPath(ctx, left + 8, bodyTop + 8, boardW - 16, bodyH - 16, 6);
    ctx.stroke();

    // Top metadata header row: bold yellow stageTag badge + studio ON AIR indicator
    const padX = 18;
    const headerTop = bodyTop + 12;
    const headerH = Math.round(bodyH * 0.22);
    const headerMidY = headerTop + headerH * 0.5;
    const tagText = stageTag.trim() || 'ST.1';

    ctx.save();
    const tagFontSize = isPortrait ? 18 : 17;
    ctx.font = `900 ${tagFontSize}px ${COMIC_FONT}`;
    const tagMeasured = ctx.measureText(tagText).width;
    const tagW = Math.min(boardW * 0.48, Math.max(76, tagMeasured + 24));
    const tagH = Math.max(28, headerH - 4);
    const tagY = headerMidY - tagH * 0.5;

    const tagGrad = ctx.createLinearGradient(0, tagY, 0, tagY + tagH);
    tagGrad.addColorStop(0, '#fff366');
    tagGrad.addColorStop(0.55, '#ffd60a');
    tagGrad.addColorStop(1, '#f59f00');
    ctx.fillStyle = tagGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    roundedRectPath(ctx, left + padX, tagY, tagW, tagH, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagText, left + padX + tagW * 0.5, headerMidY + 0.5, tagW - 12);

    // Subtle TV studio REC/ON AIR chalk stamp on the right
    const rightX = left + boardW - padX;
    ctx.font = `800 ${isPortrait ? 12 : 11}px ${COMIC_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillText('ON AIR', rightX, headerMidY + 0.5);
    const onAirW = ctx.measureText('ON AIR').width;
    ctx.fillStyle = p >= 0.28 ? '#ff3b30' : '#ffd60a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(rightX - onAirW - 10, headerMidY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Chalk horizontal divider below header row
    const divY = headerTop + headerH + 6;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(left + padX, divY);
    ctx.lineTo(left + boardW - padX, divY);
    ctx.stroke();

    // Center wrapped white stageTitle
    const goalBandH = Math.round(bodyH * 0.22);
    const goalY = bodyTop + bodyH - 14 - goalBandH;
    const titleAreaTop = divY + 8;
    const titleAreaBottom = goalY - 10;
    const titleAreaH = Math.max(40, titleAreaBottom - titleAreaTop);
    const titleMaxW = boardW - padX * 2 - 8;
    const cleanTitle = stageTitle.trim();

    if (cleanTitle) {
      ctx.save();
      let titleFont = isPortrait ? 25 : 23;
      let lines: string[] = [];
      for (;;) {
        ctx.font = `900 ${titleFont}px ${COMIC_FONT}`;
        lines = this.wrapSlateText(ctx, cleanTitle, titleMaxW, 2);
        const maxLineW = lines.reduce((acc, line) => Math.max(acc, ctx.measureText(line).width), 0);
        if (titleFont <= 16 || (maxLineW <= titleMaxW && lines.length <= 2)) break;
        titleFont -= 1;
      }
      const lineStep = titleFont * 1.24;
      const startY = titleAreaTop + titleAreaH * 0.5 - ((lines.length - 1) * lineStep) * 0.5;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      lines.forEach((line, idx) => {
        const ly = startY + idx * lineStep;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.6;
        ctx.strokeText(line, 0, ly, titleMaxW);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(line, 0, ly, titleMaxW);
      });
      ctx.restore();
    }

    // Bottom cyan/gold goalText banner inside slate body
    const cleanGoal = goalText.trim();
    if (cleanGoal) {
      ctx.save();
      const gx = left + padX;
      const gw = boardW - padX * 2;
      const gMidY = goalY + goalBandH * 0.5;

      const borderGrad = ctx.createLinearGradient(gx, goalY, gx + gw, goalY);
      borderGrad.addColorStop(0, '#38d9e8');
      borderGrad.addColorStop(0.5, '#72efdd');
      borderGrad.addColorStop(1, '#ffd60a');

      ctx.fillStyle = 'rgba(12, 18, 34, 0.85)';
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = 2.2;
      roundedRectPath(ctx, gx, goalY, gw, goalBandH, 8);
      ctx.fill();
      ctx.stroke();

      let goalFont = isPortrait ? 16 : 15;
      const goalMaxW = gw - 20;
      ctx.font = `900 ${goalFont}px ${COMIC_FONT}`;
      while (goalFont > 11 && ctx.measureText(cleanGoal).width > goalMaxW) {
        goalFont -= 1;
        ctx.font = `900 ${goalFont}px ${COMIC_FONT}`;
      }

      const textGrad = ctx.createLinearGradient(gx + 10, goalY, gx + gw - 10, goalY);
      textGrad.addColorStop(0, '#72efdd');
      textGrad.addColorStop(0.55, '#ffffff');
      textGrad.addColorStop(1, '#ffd60a');

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.strokeText(cleanGoal, 0, gMidY + 0.5, goalMaxW);
      ctx.fillStyle = textGrad;
      ctx.fillText(cleanGoal, 0, gMidY + 0.5, goalMaxW);
      ctx.restore();
    }

    // Hinged upper rotating clapper arm pivoting from left hinge bolt
    ctx.save();
    ctx.translate(left, bodyTop - barH);
    ctx.rotate(armAngle);
    this.drawStripedClapperBar(ctx, 0, -barH, boardW, barH, true, 7);
    ctx.restore();

    // Brushed metallic hinge plate + 3 rivets at left corner
    ctx.save();
    const plateW = Math.round(barH * 1.18);
    const plateH = Math.round(barH * 1.32);
    ctx.fillStyle = '#3b4259';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(left - 2, bodyTop + plateH * 0.36);
    ctx.lineTo(left - 2, bodyTop - barH - 4);
    ctx.lineTo(left + plateW * 0.72, bodyTop - barH - 4);
    ctx.lineTo(left + plateW, bodyTop + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const rivets: Array<[number, number]> = [
      [left + 10, bodyTop - barH + 8],
      [left + 10, bodyTop - 6],
      [left + plateW * 0.56, bodyTop - 8],
    ];
    for (const [rx, ry] of rivets) {
      ctx.fillStyle = '#e5ebf5';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rx, ry, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Golden starburst + "ACTION!!" comic stamp right when clapper snaps shut (progress >= 0.28)
    if (p >= 0.28) {
      const snapU = clamp((p - 0.28) / 0.32, 0, 1);
      const impactX = left + boardW * 0.84;
      const impactY = bodyTop - barH;

      if (snapU < 1) {
        // Expanding crisp gold impact ring
        const ringAlpha = (1 - snapU) * 0.85;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 240, 102, ${ringAlpha})`;
        ctx.lineWidth = 4.5 * (1 - snapU * 0.55);
        ctx.beginPath();
        ctx.arc(impactX, impactY, 16 + snapU * 58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Spiky golden comic starburst
        const starAlpha = 1 - snapU * snapU;
        const starScale = 0.65 + (1 - (1 - snapU) * (1 - snapU)) * 0.65;
        this.drawComicStarburst(ctx, impactX, impactY, 54 * starScale, 24 * starScale, 12, starAlpha);
      }

      // Comic "ACTION!!" stamp badge popping across the right clapper seam
      const popU = clamp((p - 0.28) / 0.1, 0, 1);
      const stampScale = popU < 1 ? 0.45 + 0.68 * Math.sin(popU * Math.PI * 0.72) : 1.0;
      ctx.save();
      ctx.translate(left + boardW * 0.72, bodyTop - barH * 0.45);
      ctx.rotate(-0.11);
      ctx.scale(stampScale, stampScale);

      const stampText = 'ACTION!!';
      ctx.font = `900 ${isPortrait ? 24 : 22}px ${COMIC_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const sw = ctx.measureText(stampText).width + 24;
      const sh = isPortrait ? 34 : 32;

      // Hard ink offset shadow + gold-rimmed red stamp backing
      ctx.fillStyle = INK;
      roundedRectPath(ctx, -sw * 0.5 + 3, -sh * 0.5 + 4, sw, sh, 8);
      ctx.fill();

      const stampGrad = ctx.createLinearGradient(0, -sh * 0.5, 0, sh * 0.5);
      stampGrad.addColorStop(0, '#ff6b35');
      stampGrad.addColorStop(0.55, '#ff3b30');
      stampGrad.addColorStop(1, '#c91c3a');
      ctx.fillStyle = stampGrad;
      ctx.strokeStyle = '#fff366';
      ctx.lineWidth = 3.2;
      roundedRectPath(ctx, -sw * 0.5, -sh * 0.5, sw, sh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundedRectPath(ctx, -sw * 0.5 - 1.5, -sh * 0.5 - 1.5, sw + 3, sh + 3, 9.5);
      ctx.stroke();

      ctx.lineJoin = 'round';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.strokeText(stampText, 0, 1);
      ctx.fillStyle = '#fff366';
      ctx.fillText(stampText, 0, 1);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  private drawStripedClapperBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    isTopArm: boolean,
    stripeCount: number
  ): void {
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, 5);
    ctx.fillStyle = '#181c28';
    ctx.fill();

    ctx.save();
    roundedRectPath(ctx, x, y, w, h, 5);
    ctx.clip();

    const step = w / stripeCount;
    const skew = h * 0.62 * (isTopArm ? 1 : -1);
    ctx.fillStyle = '#f8f9fc';
    for (let i = -1; i <= stripeCount; i++) {
      const sx = x + i * step + step * 0.28;
      const sw = step * 0.46;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx + sw, y);
      ctx.lineTo(sx + sw + skew, y + h);
      ctx.lineTo(sx + skew, y + h);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle edge gleam along upper arm
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(x, y, w, h * 0.22);
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    roundedRectPath(ctx, x, y, w, h, 5);
    ctx.stroke();
    ctx.restore();
  }

  private drawComicStarburst(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    outerR: number,
    innerR: number,
    points: number,
    alpha: number
  ): void {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(0.18);

    const buildPath = (scale: number): void => {
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const r = (i % 2 === 0 ? outerR : innerR) * scale;
        const ang = (i * Math.PI) / points;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
    };

    const starGrad = ctx.createRadialGradient(0, 0, innerR * 0.2, 0, 0, outerR);
    starGrad.addColorStop(0, '#ffffff');
    starGrad.addColorStop(0.45, '#fff366');
    starGrad.addColorStop(1, '#ff9f1c');

    buildPath(1);
    ctx.fillStyle = starGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();

    buildPath(0.5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.fill();
    ctx.restore();
  }

  private wrapSlateText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    maxLines: number
  ): string[] {
    if (ctx.measureText(text).width <= maxWidth) {
      return [text];
    }

    const useWords = text.includes(' ');
    const tokens = useWords ? text.split(/\s+/).filter(Boolean) : Array.from(text);
    const joiner = useWords ? ' ' : '';
    const lines: string[] = [];
    let current = '';

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const candidate = current ? `${current}${joiner}${token}` : token;
      if (ctx.measureText(candidate).width <= maxWidth || !current) {
        current = candidate;
      } else {
        lines.push(current);
        current = token;
        if (lines.length === maxLines - 1) {
          const rest = tokens.slice(i).join(joiner);
          let truncated = rest;
          if (ctx.measureText(truncated).width > maxWidth) {
            while (truncated.length > 1 && ctx.measureText(`${truncated}…`).width > maxWidth) {
              truncated = truncated.slice(0, -1);
            }
            truncated = `${truncated}…`;
          }
          lines.push(truncated);
          return lines;
        }
      }
    }

    if (current) {
      lines.push(current);
    }
    return lines.slice(0, maxLines);
  }

  private pickLeastCrowdedLane(spawnX: number): 0 | 1 | 2 {
    const counts = [0, 0, 0];
    const rightmost = [-Infinity, -Infinity, -Infinity];
    for (const c of this.comments) {
      counts[c.lane] += 1;
      const w = Math.max(c.measuredWidth, c.estWidth);
      const edge = c.x + w;
      if (edge > rightmost[c.lane]) {
        rightmost[c.lane] = edge;
      }
    }

    const lanes: Array<0 | 1 | 2> = [0, 1, 2];
    const clearThreshold = spawnX - 36;
    const clearLanes = lanes.filter((l) => rightmost[l] < clearThreshold);
    const pool = clearLanes.length > 0 ? clearLanes : lanes;

    let best: 0 | 1 | 2 = pool[0];
    for (let i = 1; i < pool.length; i++) {
      const candidate = pool[i];
      if (clearLanes.length > 0) {
        if (
          counts[candidate] < counts[best] ||
          (counts[candidate] === counts[best] && rightmost[candidate] < rightmost[best])
        ) {
          best = candidate;
        }
      } else if (rightmost[candidate] < rightmost[best]) {
        best = candidate;
      }
    }
    return best;
  }

  private drawStudioSpotlights(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: HippoRenderState
  ): void {
    const t = state.time;
    const isFever = state.isFever;
    const beamLen = Math.max(height * 1.35, Math.hypot(width, height) * 0.92);
    const pulse = 0.5 + 0.5 * Math.sin(t * 6.5);

    const beams: Array<{ ax: number; angle: number; topW: number; botW: number; phase: number }> = [
      {
        ax: width * 0.14,
        angle: -0.34 + Math.sin(t * 1.45 + 0.4) * 0.24,
        topW: 20,
        botW: 118,
        phase: 0,
      },
      {
        ax: width * 0.5,
        angle: Math.sin(t * 1.1 + 1.8) * 0.26,
        topW: 28,
        botW: 146,
        phase: 1.9,
      },
      {
        ax: width * 0.86,
        angle: 0.34 + Math.sin(t * 1.6 + 3.1) * 0.24,
        topW: 20,
        botW: 118,
        phase: 3.7,
      },
    ];

    ctx.save();
    for (const b of beams) {
      const localPulse = 0.82 + 0.18 * Math.sin(t * 5.2 + b.phase);
      const topAlpha = (isFever ? 0.3 : 0.24) * localPulse;
      const midAlpha = (isFever ? 0.15 : 0.12) * localPulse;

      ctx.save();
      ctx.translate(b.ax, -16);
      ctx.rotate(b.angle);

      const grad = ctx.createLinearGradient(0, 0, 0, beamLen);
      grad.addColorStop(0, `rgba(255, 244, 178, ${topAlpha})`);
      grad.addColorStop(0.32, `rgba(255, 214, 72, ${midAlpha})`);
      grad.addColorStop(0.75, `rgba(255, 176, 46, ${midAlpha * 0.45})`);
      grad.addColorStop(1, 'rgba(255, 164, 32, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-b.topW, 0);
      ctx.lineTo(b.topW, 0);
      ctx.lineTo(b.botW, beamLen);
      ctx.lineTo(-b.botW, beamLen);
      ctx.closePath();
      ctx.fill();

      // Pulsing rim gleam along cone edges
      const rimGrad = ctx.createLinearGradient(0, 0, 0, beamLen * 0.85);
      rimGrad.addColorStop(0, `rgba(255, 250, 214, ${(0.42 + pulse * 0.2) * localPulse})`);
      rimGrad.addColorStop(0.45, `rgba(255, 218, 92, ${(0.18 + pulse * 0.08) * localPulse})`);
      rimGrad.addColorStop(1, 'rgba(255, 214, 10, 0)');
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-b.topW, 0);
      ctx.lineTo(-b.botW, beamLen * 0.85);
      ctx.moveTo(b.topW, 0);
      ctx.lineTo(b.botW, beamLen * 0.85);
      ctx.stroke();

      // Subtle glowing fixture flare at top edge
      const flare = ctx.createRadialGradient(0, 14, 2, 0, 14, b.topW * 1.65);
      flare.addColorStop(0, 'rgba(255, 255, 232, 0.72)');
      flare.addColorStop(0.5, 'rgba(255, 218, 90, 0.28)');
      flare.addColorStop(1, 'rgba(255, 196, 40, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(0, 14, b.topW * 1.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();
  }

  private drawDanmakuComments(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: HippoRenderState
  ): void {
    const isPortrait = Boolean(state.isPortrait || height > width * 1.02);
    const lanes = isPortrait ? PORTRAIT_DANMAKU_LANES : DANMAKU_LANES;
    const fontSize = isPortrait ? 15 : 17;

    ctx.save();
    ctx.font = `900 ${fontSize}px ${COMIC_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    for (const c of this.comments) {
      const y = lanes[c.lane];
      const textW = ctx.measureText(c.text).width;
      c.measuredWidth = textW + (c.highlight ? 20 : 6);

      if (c.highlight) {
        const padX = 9;
        const pillH = fontSize + 6;
        const rx = c.x - padX;
        const ry = y - pillH * 0.5;
        const rw = textW + padX * 2;

        ctx.fillStyle = 'rgba(24, 28, 40, 0.44)';
        ctx.strokeStyle =
          c.accentColor === '#ffd60a' ? 'rgba(255, 214, 10, 0.85)' : 'rgba(255, 117, 181, 0.88)';
        ctx.lineWidth = 1.6;
        roundedRectPath(ctx, rx, ry, rw, pillH, pillH * 0.5);
        ctx.fill();
        ctx.stroke();
      }

      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.strokeText(c.text, c.x, y);

      ctx.fillStyle = c.highlight ? c.accentColor : '#ffffff';
      ctx.fillText(c.text, c.x, y);
    }

    ctx.restore();
  }

  private drawSchoolCap(ctx: CanvasRenderingContext2D, skullLift: number, t: number): void {
    const y = -134 - skullLift;
    ctx.save();
    ctx.translate(0, y);
    ctx.rotate(-0.02 + Math.sin(t * 2.5) * 0.015);

    // Subtle ivory elastic chinstrap hints curving down behind the brow sides (clear of eyes!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 102, 2);
      ctx.quadraticCurveTo(side * 124, 24, side * 126, 62);
      ctx.stroke();
    }
    ctx.strokeStyle = '#f8f9fa';
    ctx.lineWidth = 2.4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 102, 2);
      ctx.quadraticCurveTo(side * 124, 24, side * 126, 62);
      ctx.stroke();
    }

    // Main bright yellow Japanese kindergarten bucket hat dome
    const domeGrad = ctx.createLinearGradient(-40, -76, 40, 6);
    domeGrad.addColorStop(0, '#fff366');
    domeGrad.addColorStop(0.5, '#ffd43b');
    domeGrad.addColorStop(1, '#e89b00');
    ctx.fillStyle = domeGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-90, -6);
    ctx.bezierCurveTo(-88, -56, -56, -78, 0, -78);
    ctx.bezierCurveTo(56, -78, 88, -56, 90, -6);
    ctx.quadraticCurveTo(0, 6, -90, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vertical stitched panel lines across crown
    ctx.strokeStyle = '#c27803';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    for (const px of [-46, 0, 46]) {
      ctx.beginPath();
      ctx.moveTo(px * 0.36, -76);
      ctx.quadraticCurveTo(px * 0.9, -46, px * 1.15, -4);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Top yellow cloth crown button
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, -78, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Specular sunlight sheen on upper-left dome
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-34, -52, 22, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Hatband groove seam
    ctx.strokeStyle = '#c27803';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-88, -14);
    ctx.quadraticCurveTo(0, -4, 88, -14);
    ctx.stroke();

    // Flared stitched bucket hat brim curving neatly across brow mounds
    ctx.fillStyle = '#b87600';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-108, 4);
    ctx.quadraticCurveTo(-52, -4, 0, 8);
    ctx.quadraticCurveTo(52, -4, 108, 4);
    ctx.quadraticCurveTo(54, 11, 0, 11);
    ctx.quadraticCurveTo(-54, 11, -108, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const brimGrad = ctx.createLinearGradient(0, -10, 0, 10);
    brimGrad.addColorStop(0, '#ffd43b');
    brimGrad.addColorStop(0.6, '#ffea5c');
    brimGrad.addColorStop(1, '#f0a800');
    ctx.fillStyle = brimGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-90, -8);
    ctx.lineTo(-110, 4);
    ctx.quadraticCurveTo(-52, -4, 0, 8);
    ctx.quadraticCurveTo(52, -4, 110, 4);
    ctx.lineTo(90, -8);
    ctx.quadraticCurveTo(0, 2, -90, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dashed brim stitching arcs
    ctx.strokeStyle = '#b86b00';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(-98, -1);
    ctx.quadraticCurveTo(-46, -8, 0, 2);
    ctx.quadraticCurveTo(46, -8, 98, -1);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cute tulip-shaped yellow name badge (`名札`: "かばたろう")
    ctx.save();
    ctx.translate(18, -32);
    ctx.rotate(0.11);

    // Tiny green tulip leaf/stem base
    ctx.fillStyle = '#40c057';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-6, 13, 8, 3.8, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(6, 13, 8, 3.8, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3-petal tulip silhouette with rosy red edge
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = '#e03131';
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, 2);
    ctx.quadraticCurveTo(-24, -14, -12, -16);
    ctx.lineTo(-6, -9);
    ctx.lineTo(0, -18);
    ctx.lineTo(6, -9);
    ctx.lineTo(12, -16);
    ctx.quadraticCurveTo(24, -14, 22, 2);
    ctx.quadraticCurveTo(18, 13, 0, 14);
    ctx.quadraticCurveTo(-18, 13, -22, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner crisp ink outline + white name label pill
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    roundedRectPath(ctx, -20, -4, 40, 13, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = `900 7.2px ${COMIC_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('かばたろう', 0, 3);
    ctx.restore();

    ctx.restore();
  }

  private drawChonmage(ctx: CanvasRenderingContext2D, skullLift: number, t: number): void {
    const y = -124 - skullLift;
    const bob = Math.sin(t * 3.1) * 0.025;
    ctx.save();
    ctx.translate(0, y);

    // Glossy Edo black hair wings flanking the shaved pate (`鬢`)
    const hairGrad = ctx.createLinearGradient(0, -68, 0, 6);
    hairGrad.addColorStop(0, '#3a4157');
    hairGrad.addColorStop(0.45, '#191d28');
    hairGrad.addColorStop(1, '#0e1118');

    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-104, 6);
    ctx.bezierCurveTo(-114, -44, -76, -68, 0, -66);
    ctx.bezierCurveTo(76, -68, 114, -44, 104, 6);
    ctx.quadraticCurveTo(84, -4, 72, -16);
    ctx.quadraticCurveTo(0, -24, -72, -16);
    ctx.quadraticCurveTo(-84, -4, -104, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Shaved blue-grey samurai pate (`月代` / sakayaki)
    const pateGrad = ctx.createRadialGradient(-16, -42, 4, 0, -28, 72);
    pateGrad.addColorStop(0, '#d5e0ea');
    pateGrad.addColorStop(0.55, '#96adc2');
    pateGrad.addColorStop(1, '#687e94');
    ctx.fillStyle = pateGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, -34, 68, 28, 0, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(0, -14, -67, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy comedic bald pate sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.beginPath();
    ctx.ellipse(-22, -44, 22, 8, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(8, -48, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Anime blue-white sheen strokes along hair wings
    ctx.strokeStyle = 'rgba(186, 208, 255, 0.55)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-88, -28);
    ctx.quadraticCurveTo(-84, -14, -76, -6);
    ctx.moveTo(88, -28);
    ctx.quadraticCurveTo(84, -14, 76, -6);
    ctx.stroke();

    // Small open folding fan accent (`扇子`) tucked into right hair wing
    ctx.save();
    ctx.translate(74, -30);
    ctx.rotate(0.42 + bob * 1.4);
    const fanR = 34;
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, fanR, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crimson rising-sun arc on folding fan
    ctx.fillStyle = '#e03131';
    ctx.beginPath();
    ctx.arc(0, -18, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Bamboo rib spokes + pivot rivet
    ctx.strokeStyle = '#7c4d12';
    ctx.lineWidth = 1.4;
    for (let k = 0; k <= 4; k++) {
      const a = -Math.PI * 0.85 + (k / 4) * Math.PI * 0.7;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * fanR, Math.sin(a) * fanR);
      ctx.stroke();
    }
    ctx.fillStyle = '#5c3a10';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Iconic topknot base stem rising behind the pate (`ちょんまげ`)
    ctx.save();
    ctx.translate(0, -56);
    ctx.rotate(bob);

    ctx.fillStyle = '#181c28';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.quadraticCurveTo(-12, -16, -9, -28);
    ctx.lineTo(9, -28);
    ctx.quadraticCurveTo(12, -16, 14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Folded forward lacquered topknot sweeping forward over the bald pate!
    const knotGrad = ctx.createLinearGradient(0, -48, 0, 42);
    knotGrad.addColorStop(0, '#3e4760');
    knotGrad.addColorStop(0.5, '#191d29');
    knotGrad.addColorStop(1, '#0d0f16');
    ctx.fillStyle = knotGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, -24);
    ctx.bezierCurveTo(-14, -46, 14, -46, 10, -24);
    ctx.bezierCurveTo(16, -8, 18, 22, 11, 44);
    ctx.lineTo(-11, 44);
    ctx.bezierCurveTo(-18, 22, -16, -8, -9, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy white anime sheen stripe along the topknot curve
    ctx.strokeStyle = 'rgba(208, 222, 255, 0.65)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.quadraticCurveTo(-7, 6, -4, 34);
    ctx.stroke();

    // Crisp white paper cord wrap (`元結` / motoyui)
    for (const ry of [-22, -17, -12]) {
      ctx.fillStyle = '#fff9ec';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundedRectPath(ctx, -13, ry, 26, 5.5, 2.5);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  }

  private drawMaidHeadband(ctx: CanvasRenderingContext2D, skullLift: number, t: number): void {
    const y = -130 - skullLift;
    const flutter = Math.sin(t * 4.2) * 0.04;
    ctx.save();
    ctx.translate(0, y);

    // Tall Akihabara scalloped white lace frill arch behind velvet band
    const frillGrad = ctx.createLinearGradient(0, -68, 0, -4);
    frillGrad.addColorStop(0, '#ffffff');
    frillGrad.addColorStop(0.7, '#f7f3ff');
    frillGrad.addColorStop(1, '#e1d7f5');
    ctx.fillStyle = frillGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.lineJoin = 'round';

    ctx.beginPath();
    const lobes = 11;
    for (let i = 0; i <= lobes; i++) {
      const u = i / lobes;
      const a = Math.PI * 1.06 + u * Math.PI * 0.88;
      const bx = Math.cos(a) * 102;
      const by = Math.sin(a) * 56 + 4;
      if (i === 0) {
        ctx.moveTo(bx, by);
      } else {
        const prevA = Math.PI * 1.06 + ((i - 1) / lobes) * Math.PI * 0.88;
        const midA = (prevA + a) * 0.5;
        const ox = Math.cos(midA) * 124;
        const oy = Math.sin(midA) * 76 + 2;
        ctx.quadraticCurveTo(ox, oy, bx, by);
      }
    }
    ctx.quadraticCurveTo(0, -24, -100, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pleated lace shadow lines + tiny eyelet dots
    ctx.strokeStyle = 'rgba(130, 112, 168, 0.45)';
    ctx.lineWidth = 1.6;
    for (let i = 1; i < lobes; i++) {
      const a = Math.PI * 1.06 + (i / lobes) * Math.PI * 0.88;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 90, Math.sin(a) * 44 + 4);
      ctx.lineTo(Math.cos(a) * 111, Math.sin(a) * 63 + 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#d7cdf0';
    for (let i = 0; i < lobes; i++) {
      const midA = Math.PI * 1.06 + ((i + 0.5) / lobes) * Math.PI * 0.88;
      ctx.beginPath();
      ctx.arc(Math.cos(midA) * 109, Math.sin(midA) * 62 + 3, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Curved dark velvet headband body
    ctx.fillStyle = '#251f30';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-102, -2);
    ctx.quadraticCurveTo(0, -58, 102, -2);
    ctx.lineTo(94, 4);
    ctx.quadraticCurveTo(0, -38, -94, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle velvet plum gloss ribbon across top band
    ctx.strokeStyle = 'rgba(182, 160, 218, 0.36)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-70, -10);
    ctx.quadraticCurveTo(0, -44, 70, -10);
    ctx.stroke();

    // Tiny pink temple bows on both ends
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 94, 2);
      ctx.rotate(side * 0.35 + side * flutter);
      ctx.fillStyle = '#ff6ea9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(-7, 0, 7, 4.5, -0.25, 0, Math.PI * 2);
      ctx.ellipse(7, 0, 7, 4.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd6e7';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Hero pink satin bow perched squarely on top!
    ctx.save();
    ctx.translate(0, -38);
    ctx.rotate(flutter * 0.7);

    // Fluttering satin bow tails
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#f03e84';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(side * 4, 4);
      ctx.quadraticCurveTo(side * 20, 18, side * 24, 30);
      ctx.lineTo(side * 12, 24);
      ctx.lineTo(side * 6, 31);
      ctx.quadraticCurveTo(side * 6, 16, 0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Plump left & right satin bow loops
    const bowGrad = ctx.createLinearGradient(0, -20, 0, 16);
    bowGrad.addColorStop(0, '#ffa8cd');
    bowGrad.addColorStop(0.5, '#ff5fa2');
    bowGrad.addColorStop(1, '#d62f74');
    ctx.fillStyle = bowGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(side * 18, -24, side * 42, -16, side * 38, 2);
      ctx.bezierCurveTo(side * 40, 18, side * 14, 16, 0, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy satin crease gleam
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(side * 19, -6, 9, 4, side * -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bowGrad;
    }

    // Center bow knot + tiny gold heart sparkle
    ctx.fillStyle = '#ff4d8d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundedRectPath(ctx, -9, -8, 18, 17, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff0f6';
    ctx.beginPath();
    ctx.arc(-2.5, -3, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  private drawMaidNeckChoker(ctx: CanvasRenderingContext2D, jawDrop: number, t: number): void {
    const cy = 114 + jawDrop * 0.6;
    const p0x = -128;
    const p0y = 88;
    const p1x = 128;
    const p1y = 88;

    ctx.save();
    // Delicate black/white lace ruffle loops under choker
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    for (let i = 0; i <= 12; i++) {
      const u = 0.05 + (i / 12) * 0.9;
      const [lx, ly] = quadPoint(p0x, p0y, 0, cy + 12, p1x, p1y, u);
      ctx.beginPath();
      ctx.arc(lx, ly + 6, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Curved dark velvet neck choker band
    ctx.strokeStyle = INK;
    ctx.lineWidth = 17;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.quadraticCurveTo(0, cy + 12, p1x, p1y);
    ctx.stroke();

    ctx.strokeStyle = '#251f30';
    ctx.lineWidth = 11.5;
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.quadraticCurveTo(0, cy + 12, p1x, p1y);
    ctx.stroke();

    // Subtle rose-gold center stitch line
    ctx.strokeStyle = '#ff85b3';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(p0x + 12, p0y + 1);
    ctx.quadraticCurveTo(0, cy + 11, p1x - 12, p1y + 1);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rosy heart bell pendant hanging at throat center
    const [bx, by] = quadPoint(p0x, p0y, 0, cy + 12, p1x, p1y, 0.5);
    ctx.save();
    ctx.translate(bx, by + 13);
    ctx.rotate(Math.sin(t * 6) * 0.08);

    // Gold hanging jump ring
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -10, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Heart bell body with golden bezel
    const heartGrad = ctx.createRadialGradient(-4, -3, 2, 0, 2, 16);
    heartGrad.addColorStop(0, '#ffc2dc');
    heartGrad.addColorStop(0.55, '#ff4d94');
    heartGrad.addColorStop(1, '#c2185b');
    ctx.fillStyle = heartGrad;
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-17, 2, -17, -12, -7, -12);
    ctx.bezierCurveTo(-2, -12, 0, -7, 0, -5);
    ctx.bezierCurveTo(0, -7, 2, -12, 7, -12);
    ctx.bezierCurveTo(17, -12, 17, 2, 0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cute bell keyhole slit & specular star
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 1, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-1.1, 1, 2.2, 6);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-5.5, -4, 3.2, 2.2, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  private drawBrowSunglasses(ctx: CanvasRenderingContext2D, eyeY: number, t: number): void {
    ctx.save();
    ctx.translate(0, eyeY);

    // Side temple arms tucking outward behind brow mounds
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 114, -10);
      ctx.lineTo(side * 134, -4);
      ctx.stroke();
    }

    // Double sleek gold bridge connecting left & right shades across forehead saddle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-48, -10);
    ctx.quadraticCurveTo(0, -18, 48, -10);
    ctx.stroke();
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-48, -10);
    ctx.quadraticCurveTo(0, -18, 48, -10);
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.quadraticCurveTo(0, -8, 46, 0);
    ctx.stroke();
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.quadraticCurveTo(0, -8, 46, 0);
    ctx.stroke();

    // Sleek angled black sunglasses frames with translucent dark lenses so eyes peek through!
    const sweep = ((t * 0.55) % 1) * 90 - 45;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 80, 0);
      ctx.rotate(side * -0.06);

      const framePath = (): void => {
        ctx.beginPath();
        ctx.moveTo(-36, -18);
        ctx.lineTo(36, -18);
        ctx.quadraticCurveTo(40, -16, 38, -2);
        ctx.bezierCurveTo(36, 20, 22, 24, 0, 24);
        ctx.bezierCurveTo(-22, 24, -36, 20, -38, -2);
        ctx.quadraticCurveTo(-40, -16, -36, -18);
        ctx.closePath();
      };

      // Translucent smoked lens tint so funny eyes remain clearly readable
      ctx.save();
      framePath();
      const lg = ctx.createLinearGradient(0, -18, 0, 24);
      lg.addColorStop(0, 'rgba(12, 16, 28, 0.62)');
      lg.addColorStop(0.55, 'rgba(24, 28, 48, 0.5)');
      lg.addColorStop(1, 'rgba(42, 46, 70, 0.44)');
      ctx.fillStyle = lg;
      ctx.fill();

      ctx.clip();
      // Traveling glossy comic reflection streaks across lens
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.moveTo(sweep - 18, -24);
      ctx.lineTo(sweep - 2, -24);
      ctx.lineTo(sweep - 24, 28);
      ctx.lineTo(sweep - 40, 28);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 244, 179, 0.28)';
      ctx.beginPath();
      ctx.moveTo(-26, -24);
      ctx.lineTo(-16, -24);
      ctx.lineTo(-34, 28);
      ctx.lineTo(-44, 28);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Chunky black outer frame + gold corner rivets
      framePath();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.4;
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.strokeStyle = '#d49a00';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(side * 30, -12, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }

  private drawGoldChain(ctx: CanvasRenderingContext2D, jawDrop: number, t: number): void {
    const cy = 114 + jawDrop * 0.55;
    const p0x = -136;
    const p0y = 88;
    const p1x = 136;
    const p1y = 88;

    ctx.save();
    // 13 chunky interlocking 24K Cuban-link chain segments draped over lower neck
    const linkCount = 13;
    for (let i = 0; i < linkCount; i++) {
      const u = 0.04 + (i / (linkCount - 1)) * 0.92;
      const [lx, ly] = quadPoint(p0x, p0y, 0, cy + 12, p1x, p1y, u);
      const ang = quadTangentAngle(p0x, p0y, 0, cy + 12, p1x, p1y, u);

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang + (i % 2 === 0 ? 0.14 : -0.14));

      const linkGrad = ctx.createLinearGradient(0, -10, 0, 10);
      linkGrad.addColorStop(0, '#fff3a8');
      linkGrad.addColorStop(0.45, '#ffd43b');
      linkGrad.addColorStop(1, '#c97a00');

      ctx.fillStyle = linkGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      roundedRectPath(ctx, -14, -9.5, 28, 19, 8.5);
      ctx.fill();
      ctx.stroke();

      // Inner dark slot giving chunky Cuban-link volume
      ctx.fillStyle = '#7a4900';
      roundedRectPath(ctx, -6.5, -3.5, 13, 7, 3);
      ctx.fill();

      // Tiny metallic shine bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(-4, -6, 6, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Giant spinning-gleam "1800KG" hippo boss medallion!
    const [mx, my] = quadPoint(p0x, p0y, 0, cy + 12, p1x, p1y, 0.5);
    ctx.save();
    ctx.translate(mx, my + 12);
    ctx.rotate(Math.sin(t * 3.5) * 0.05);

    // Thick gold bail clasp connecting chain to medallion
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundedRectPath(ctx, -9, -29, 18, 15, 5);
    ctx.fill();
    ctx.stroke();

    // Outer thick 24K fluted medallion bezel
    const outerGrad = ctx.createLinearGradient(-38, -22, 38, 22);
    outerGrad.addColorStop(0, '#fff6b8');
    outerGrad.addColorStop(0.38, '#ffd43b');
    outerGrad.addColorStop(0.75, '#f09c00');
    outerGrad.addColorStop(1, '#9c5a00');

    ctx.fillStyle = outerGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 41, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iced-out diamond studs ringing the medallion bezel
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const sx = Math.cos(a) * 34;
      const sy = Math.sin(a) * 18;
      const glint = 0.6 + 0.4 * Math.sin(t * 8 + i * 1.1);
      ctx.fillStyle = glint > 0.85 ? '#ffffff' : '#d8f5ff';
      ctx.strokeStyle = '#6c7a89';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Inner gleaming medallion plate with rotating/sweeping specular gleam!
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 29.5, 14.5, 0, 0, Math.PI * 2);
    const faceGrad = ctx.createRadialGradient(-8, -6, 2, 0, 0, 34);
    faceGrad.addColorStop(0, '#fff9cc');
    faceGrad.addColorStop(0.5, '#ffcb1f');
    faceGrad.addColorStop(1, '#cf7d00');
    ctx.fillStyle = faceGrad;
    ctx.fill();
    ctx.clip();

    const gleamX = Math.sin(t * 2.8) * 38;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.beginPath();
    ctx.moveTo(gleamX - 10, -24);
    ctx.lineTo(gleamX + 4, -24);
    ctx.lineTo(gleamX - 14, 24);
    ctx.lineTo(gleamX - 28, 24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#8a5200';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 29.5, 14.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Embossed bold "1800KG" stamp!
    ctx.font = `900 13px ${COMIC_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255, 248, 200, 0.9)';
    ctx.fillText('1800KG', 0.8, 1.8);
    ctx.fillStyle = INK;
    ctx.fillText('1800KG', 0, 0.6);

    // Twinkling bling star sparkles on medallion corners
    this.drawFourPointStar(ctx, -33, -15, 7 + Math.sin(t * 9) * 2.5, '#fffde7');
    this.drawFourPointStar(ctx, 35, 13, 6 + Math.cos(t * 11) * 2, '#fff9b0');

    ctx.restore();
    ctx.restore();
  }

  private drawKingCrown(ctx: CanvasRenderingContext2D, skullLift: number, t: number): void {
    const y = -132 - skullLift;
    ctx.save();
    ctx.translate(0, y + Math.sin(t * 2.4) * 2);
    ctx.rotate(-0.02 + Math.sin(t * 1.9) * 0.015);

    // Opulent crimson velvet royal cushion dome behind the golden crown points
    const velvetGrad = ctx.createRadialGradient(-20, -48, 8, 0, -28, 92);
    velvetGrad.addColorStop(0, '#f03e5f');
    velvetGrad.addColorStop(0.55, '#b81434');
    velvetGrad.addColorStop(1, '#5e0619');
    ctx.fillStyle = velvetGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-78, -8);
    ctx.bezierCurveTo(-86, -54, -46, -74, 0, -68);
    ctx.bezierCurveTo(46, -74, 86, -54, 78, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle velvet gold stitched arch line
    ctx.strokeStyle = 'rgba(255, 214, 74, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.quadraticCurveTo(-18, -42, -24, -14);
    ctx.moveTo(0, -68);
    ctx.quadraticCurveTo(18, -42, 24, -14);
    ctx.stroke();
    ctx.setLineDash([]);

    // Iconic 24K golden 5-prong royal crown silhouette
    const goldGrad = ctx.createLinearGradient(-96, -80, 96, 10);
    goldGrad.addColorStop(0, '#fff5a8');
    goldGrad.addColorStop(0.32, '#ffd43b');
    goldGrad.addColorStop(0.68, '#f09f00');
    goldGrad.addColorStop(1, '#b56800');

    ctx.fillStyle = goldGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-90, -2);
    ctx.lineTo(-104, -56);
    ctx.lineTo(-56, -26);
    ctx.lineTo(-42, -72);
    ctx.lineTo(-18, -28);
    ctx.lineTo(0, -88);
    ctx.lineTo(18, -28);
    ctx.lineTo(42, -72);
    ctx.lineTo(56, -26);
    ctx.lineTo(104, -56);
    ctx.lineTo(90, -2);
    ctx.quadraticCurveTo(0, 8, -90, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular sunlit sheen along left crown facets
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.beginPath();
    ctx.moveTo(-78, -10);
    ctx.lineTo(-92, -46);
    ctx.lineTo(-68, -32);
    ctx.lineTo(-58, -6);
    ctx.closePath();
    ctx.fill();

    // Royal pearl tips on side prongs + miniature golden cross-orb finial on center spire
    const tips: Array<[number, number]> = [
      [-104, -58],
      [-42, -74],
      [42, -74],
      [104, -58],
    ];
    for (const [tx, ty] of tips) {
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(tx, ty, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tx - 2.2, ty - 2.4, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center spire finial cross-orb (`globus cruciger`)
    ctx.save();
    ctx.translate(0, -96);
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 6, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.fillRect(-3, -10, 6, 12);
    ctx.strokeRect(-3, -10, 6, 12);
    ctx.fillRect(-7, -7, 14, 5);
    ctx.strokeRect(-7, -7, 14, 5);
    ctx.restore();

    // Heavy royal band rim trim + beaded pearl edge
    ctx.fillStyle = '#ffcb1f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-90, -18);
    ctx.quadraticCurveTo(0, -8, 90, -18);
    ctx.lineTo(90, -2);
    ctx.quadraticCurveTo(0, 8, -90, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Studded ruby, emerald & sapphire royal jewels across the gold band
    const jewels: Array<{ x: number; y: number; rx: number; ry: number; color: string; shine: string }> = [
      { x: 0, y: -7, rx: 10.5, ry: 8.5, color: '#ff1e56', shine: '#ffc2d1' },
      { x: -38, y: -8, rx: 7.5, ry: 6.5, color: '#12b886', shine: '#b2f2bb' },
      { x: 38, y: -8, rx: 7.5, ry: 6.5, color: '#12b886', shine: '#b2f2bb' },
      { x: -72, y: -10, rx: 6.2, ry: 5.5, color: '#228be6', shine: '#a5d8ff' },
      { x: 72, y: -10, rx: 6.2, ry: 5.5, color: '#228be6', shine: '#a5d8ff' },
    ];
    for (const j of jewels) {
      ctx.fillStyle = j.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(j.x, j.y - j.ry);
      ctx.lineTo(j.x + j.rx, j.y);
      ctx.lineTo(j.x, j.y + j.ry);
      ctx.lineTo(j.x - j.rx, j.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = j.shine;
      ctx.beginPath();
      ctx.moveTo(j.x - j.rx * 0.25, j.y - j.ry * 0.55);
      ctx.lineTo(j.x + j.rx * 0.28, j.y - j.ry * 0.12);
      ctx.lineTo(j.x - j.rx * 0.4, j.y - j.ry * 0.05);
      ctx.closePath();
      ctx.fill();
    }

    // Center prong bonus ruby diamond
    ctx.fillStyle = '#ff1e56';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(8, -42);
    ctx.lineTo(0, -28);
    ctx.lineTo(-8, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pulsing golden star sparkles around crown
    this.drawFourPointStar(ctx, -64, -76, 8 + Math.sin(t * 7.2) * 2.5, '#fff9b0');
    this.drawFourPointStar(ctx, 68, -70, 7 + Math.cos(t * 8.1) * 2.2, '#ffffff');
    this.drawFourPointStar(ctx, 20, -104, 6 + Math.sin(t * 9.4 + 1) * 2, '#ffe066');

    ctx.restore();
  }

  private drawErmineCollar(ctx: CanvasRenderingContext2D, jawDrop: number, t: number): void {
    const cy = 112 + jawDrop * 0.5;
    const p0x = -138;
    const p0y = 86;
    const p1x = 138;
    const p1y = 86;

    ctx.save();
    // Rich crimson royal cape band behind the fluffy ermine trim
    ctx.strokeStyle = INK;
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.quadraticCurveTo(0, cy + 16, p1x, p1y);
    ctx.stroke();

    ctx.strokeStyle = '#c91c3a';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.quadraticCurveTo(0, cy + 16, p1x, p1y);
    ctx.stroke();

    // Fluffy scalloped white ermine fur puffs draped across lower neck
    const puffCount = 11;
    for (let i = 0; i < puffCount; i++) {
      const u = i / (puffCount - 1);
      const [px, py] = quadPoint(p0x, p0y + 4, 0, cy + 18, p1x, p1y + 4, u);
      const r = i === 0 || i === puffCount - 1 ? 14 : 16.5;

      const puffGrad = ctx.createRadialGradient(px - 3, py - 5, 2, px, py, r);
      puffGrad.addColorStop(0, '#ffffff');
      puffGrad.addColorStop(0.75, '#f2f4f8');
      puffGrad.addColorStop(1, '#d3dae6');

      ctx.fillStyle = puffGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(px, py + 4, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Classic regal black ermine tail flecks on alternate puffs
      if (i % 2 === 1) {
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(px, py + 2);
        ctx.quadraticCurveTo(px - 3.6, py + 9, px, py + 13);
        ctx.quadraticCurveTo(px + 3.6, py + 9, px, py + 2);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Center royal golden-ruby clasp brooch
    const [cx, midY] = quadPoint(p0x, p0y, 0, cy + 14, p1x, p1y, 0.5);
    ctx.save();
    ctx.translate(cx, midY - 1);
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e61e4d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    this.drawFourPointStar(ctx, -4, -3, 3.5 + Math.sin(t * 7) * 1, '#fff5f7');
    ctx.restore();

    ctx.restore();
  }

  private drawFourPointStar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    color: string
  ): void {
    const inner = r * 0.3;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(inner, -inner);
    ctx.lineTo(r, 0);
    ctx.lineTo(inner, inner);
    ctx.lineTo(0, r);
    ctx.lineTo(-inner, inner);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-inner, -inner);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
