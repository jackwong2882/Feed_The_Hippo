import type { BystanderRenderState, InfluencerPose, NpcId, TanakaPose } from '../types';

export interface BystanderHitbox {
  id: NpcId;
  x: number;
  y: number;
  radius: number;
}

const INK = '#181c28';
const COMIC_FONT =
  '"Hiragino Maru Gothic ProN", "Hiragino Kaku Gothic ProN", "PingFang TC", "Noto Sans TC", "Noto Sans JP", system-ui, sans-serif';

interface AnchorMetrics {
  tanakaX: number;
  influencerX: number;
  y: number;
  scale: number;
  hitRadius: number;
  hitCy: number;
}

interface MudBlock {
  x: number;
  y: number;
  s: number;
  c: string;
}

const MUD_PALETTE = ['#3e2514', '#5a3820', '#754c29', '#8b5e34', '#4d2f1a'] as const;

const TANAKA_MUD_BLOCKS: readonly MudBlock[] = [
  { x: -16, y: -96, s: 7, c: MUD_PALETTE[1] },
  { x: -9, y: -98, s: 6, c: MUD_PALETTE[0] },
  { x: -2, y: -93, s: 7, c: MUD_PALETTE[2] },
  { x: 6, y: -95, s: 6, c: MUD_PALETTE[1] },
  { x: 11, y: -88, s: 6, c: MUD_PALETTE[3] },
  { x: -18, y: -84, s: 7, c: MUD_PALETTE[0] },
  { x: -12, y: -74, s: 7, c: MUD_PALETTE[2] },
  { x: -5, y: -76, s: 6, c: MUD_PALETTE[4] },
  { x: 9, y: -74, s: 7, c: MUD_PALETTE[1] },
  { x: 15, y: -68, s: 6, c: MUD_PALETTE[0] },
  { x: -16, y: -58, s: 6, c: MUD_PALETTE[3] },
  { x: 4, y: -58, s: 7, c: MUD_PALETTE[2] },
  { x: -18, y: -38, s: 8, c: MUD_PALETTE[1] },
  { x: -10, y: -34, s: 7, c: MUD_PALETTE[0] },
  { x: -2, y: -28, s: 8, c: MUD_PALETTE[2] },
  { x: 8, y: -36, s: 8, c: MUD_PALETTE[4] },
  { x: 14, y: -26, s: 6, c: MUD_PALETTE[3] },
  { x: -14, y: -18, s: 7, c: MUD_PALETTE[2] },
  { x: -4, y: -14, s: 7, c: MUD_PALETTE[1] },
  { x: 7, y: -16, s: 7, c: MUD_PALETTE[0] },
  { x: -30, y: -76, s: 6, c: MUD_PALETTE[1] },
  { x: -26, y: -68, s: 6, c: MUD_PALETTE[2] },
];

const INFLUENCER_MUD_BLOCKS: readonly MudBlock[] = [
  { x: -15, y: -88, s: 7, c: MUD_PALETTE[1] },
  { x: -7, y: -91, s: 6, c: MUD_PALETTE[2] },
  { x: 3, y: -89, s: 7, c: MUD_PALETTE[0] },
  { x: 11, y: -82, s: 6, c: MUD_PALETTE[3] },
  { x: -17, y: -72, s: 6, c: MUD_PALETTE[4] },
  { x: -10, y: -64, s: 6, c: MUD_PALETTE[1] },
  { x: 9, y: -66, s: 7, c: MUD_PALETTE[2] },
  { x: 15, y: -58, s: 6, c: MUD_PALETTE[0] },
  { x: -14, y: -44, s: 7, c: MUD_PALETTE[2] },
  { x: -4, y: -42, s: 7, c: MUD_PALETTE[0] },
  { x: 8, y: -40, s: 7, c: MUD_PALETTE[1] },
  { x: -16, y: -16, s: 7, c: MUD_PALETTE[4] },
  { x: 6, y: -14, s: 7, c: MUD_PALETTE[2] },
  { x: -37, y: -89, s: 6, c: MUD_PALETTE[1] },
  { x: -26, y: -93, s: 6, c: MUD_PALETTE[0] },
  { x: -32, y: -75, s: 6, c: MUD_PALETTE[3] },
];

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w * 0.5, h * 0.5);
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

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string,
  stroke?: string,
  strokeWidth = 1.6
): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(0, 0.35);
  ctx.bezierCurveTo(-0.55, -0.05, -1.0, -0.6, -0.48, -0.92);
  ctx.bezierCurveTo(-0.18, -1.1, 0, -0.82, 0, -0.64);
  ctx.bezierCurveTo(0, -0.82, 0.18, -1.1, 0.48, -0.92);
  ctx.bezierCurveTo(1.0, -0.6, 0.55, -0.05, 0, 0.35);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.22;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawSpiral(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  maxR: number,
  phase: number,
  color: string,
  lineWidth: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(phase);
  ctx.beginPath();
  const turns = 2.15;
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const ang = u * turns * Math.PI * 2;
    const r = u * maxR;
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawSmokePuff(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  alpha: number,
  tint = '#b8bec9'
): void {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.fillStyle = tint;
  ctx.strokeStyle = 'rgba(24, 28, 40, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.28, cy - r * 0.28, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMudMosaic(
  ctx: CanvasRenderingContext2D,
  blocks: readonly MudBlock[],
  time: number,
  dripAnchors: ReadonlyArray<{ x: number; y: number; len: number; phase: number }>
): void {
  ctx.save();
  // Pixelated variety-show brown mud mosaic blocks
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    ctx.fillStyle = b.c;
    ctx.fillRect(b.x, b.y, b.s, b.s);
    if (i % 2 === 0) {
      ctx.strokeStyle = 'rgba(24, 28, 40, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(b.x, b.y, b.s, b.s);
    }
    if (b.c === MUD_PALETTE[2] || b.c === MUD_PALETTE[3]) {
      ctx.fillStyle = 'rgba(255, 232, 200, 0.25)';
      ctx.fillRect(b.x + 1, b.y + 1, 2, 2);
    }
  }

  // Slow animated dripping mud globs
  for (const d of dripAnchors) {
    const cycle = (time * 0.55 + d.phase) % 1;
    const dropLen = d.len * (0.55 + Math.sin(cycle * Math.PI) * 0.65);
    ctx.fillStyle = '#4e2f19';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(d.x - 2.6, d.y);
    ctx.lineTo(d.x + 2.6, d.y);
    ctx.lineTo(d.x + 2.2, d.y + dropLen - 2.5);
    ctx.arc(d.x, d.y + dropLen, 3.2, -0.35, Math.PI + 0.35, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 224, 185, 0.38)';
    ctx.beginPath();
    ctx.arc(d.x - 0.9, d.y + dropLen - 0.6, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGooseEggBump(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  scale = 1
): void {
  const pulse = 1 + Math.sin(time * 12) * 0.1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale * pulse);

  const grad = ctx.createRadialGradient(-3, -12, 2, 0, -8, 16);
  grad.addColorStop(0, '#ff9eb0');
  grad.addColorStop(0.55, '#ff4d6d');
  grad.addColorStop(1, '#b91c3c');

  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.bezierCurveTo(-13, -12, -8, -22, 0, -22);
  ctx.bezierCurveTo(8, -22, 13, -12, 11, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy cartoon highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-4, -12, 2.8, 5, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Throbbing red comic arcs
  const throbAlpha = 0.55 + Math.sin(time * 16) * 0.4;
  ctx.strokeStyle = `rgba(255, 62, 85, ${throbAlpha.toFixed(2)})`;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -10, 17, -Math.PI * 0.82, -Math.PI * 0.56);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -10, 17, -Math.PI * 0.44, -Math.PI * 0.18);
  ctx.stroke();

  ctx.restore();
}

function drawTinyChick(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  flip = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);

  // Wing flap
  const flap = Math.sin(time * 18) * 0.4;
  ctx.fillStyle = '#ffe047';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.2, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wing
  ctx.save();
  ctx.translate(-2, 0.5);
  ctx.rotate(flap);
  ctx.beginPath();
  ctx.ellipse(-1.5, 0, 3.3, 2, -0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#ffc926';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Beak
  ctx.fillStyle = '#ff8a1e';
  ctx.beginPath();
  ctx.moveTo(5.6, -1.6);
  ctx.lineTo(9.4, 0);
  ctx.lineTo(5.6, 1.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eye dot
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(3.1, -1.3, 1.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPomPom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  time: number,
  phase: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(time * 14 + phase) * 0.25);

  const spikes = 14;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const rad = i % 2 === 0 ? r + (i % 4 === 0 ? 3 : 0.8) : r * 0.52;
    const ang = (i * Math.PI) / spikes;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(-2, -2, 2, 0, 0, r + 3);
  grad.addColorStop(0, '#fff7a8');
  grad.addColorStop(0.55, '#ffd23f');
  grad.addColorStop(1, '#ff9819');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Inner metallic tinsel streaks
  ctx.strokeStyle = '#fff9d6';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + time * 1.5 + phase;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 3, Math.sin(a) * 3);
    ctx.lineTo(Math.cos(a) * (r * 0.72), Math.sin(a) * (r * 0.72));
    ctx.stroke();
  }

  ctx.restore();
}

function drawVectorFlame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
  seed: number
): void {
  const flicker = 1 + Math.sin(time * 22 + seed) * 0.14;
  const sway = Math.sin(time * 15 + seed * 1.7) * 2.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale * flicker);

  // Outer crimson-orange lick
  ctx.beginPath();
  ctx.moveTo(-7, 2);
  ctx.quadraticCurveTo(-9, -9, sway - 1, -19);
  ctx.quadraticCurveTo(9, -8, 7, 2);
  ctx.quadraticCurveTo(0, 6, -7, 2);
  ctx.closePath();
  ctx.fillStyle = '#ff541f';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Mid amber flame
  ctx.beginPath();
  ctx.moveTo(-4.5, 1.5);
  ctx.quadraticCurveTo(-5, -5.5, sway * 0.6, -13);
  ctx.quadraticCurveTo(5.2, -5.5, 4.5, 1.5);
  ctx.closePath();
  ctx.fillStyle = '#ffad1f';
  ctx.fill();

  // Hot yellow core
  ctx.beginPath();
  ctx.moveTo(-2.4, 1);
  ctx.quadraticCurveTo(-2, -3.5, sway * 0.3, -7.5);
  ctx.quadraticCurveTo(2.4, -3.5, 2.4, 1);
  ctx.closePath();
  ctx.fillStyle = '#fff68f';
  ctx.fill();

  ctx.restore();
}

function drawWarningTriangle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.56);
  ctx.lineTo(size * 0.56, size * 0.44);
  ctx.lineTo(-size * 0.56, size * 0.44);
  ctx.closePath();
  ctx.fillStyle = '#ffd43b';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Exclamation bar
  ctx.fillStyle = INK;
  ctx.fillRect(-1, -size * 0.24, 2, size * 0.36);
  ctx.beginPath();
  ctx.arc(0, size * 0.24, 1.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawImpactStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  rotation: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR * (i % 4 === 0 ? 1.08 : 0.9) : innerR;
    const ang = (i * Math.PI) / points;
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#ffe047';
  ctx.fill();
  ctx.strokeStyle = '#ff5a1f';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Inner bright core
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = (i % 2 === 0 ? outerR : innerR) * 0.46;
    const ang = (i * Math.PI) / points;
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#fffde6';
  ctx.fill();
  ctx.restore();
}

function wrapTextTwoLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (ctx.measureText(cleaned).width <= maxWidth) return [cleaned];

  const lines: string[] = [];
  let remaining = cleaned;
  const hasSpaces = remaining.includes(' ');

  while (remaining.length > 0 && lines.length < 2) {
    if (lines.length === 1) {
      let line = remaining;
      if (ctx.measureText(line).width > maxWidth) {
        while (line.length > 1 && ctx.measureText(`${line}…`).width > maxWidth) {
          line = line.slice(0, -1).trimEnd();
        }
        line = `${line}…`;
      }
      lines.push(line);
      break;
    }

    if (ctx.measureText(remaining).width <= maxWidth) {
      lines.push(remaining);
      break;
    }

    let splitIdx = 1;
    let lastSpace = -1;
    for (let i = 1; i <= remaining.length; i++) {
      const slice = remaining.slice(0, i);
      if (ctx.measureText(slice).width > maxWidth) {
        break;
      }
      splitIdx = i;
      if (remaining[i - 1] === ' ') {
        lastSpace = i - 1;
      }
    }

    if (hasSpaces && lastSpace > 0 && lastSpace >= splitIdx * 0.5) {
      lines.push(remaining.slice(0, lastSpace).trimEnd());
      remaining = remaining.slice(lastSpace + 1).trimStart();
    } else {
      lines.push(remaining.slice(0, splitIdx).trimEnd());
      remaining = remaining.slice(splitIdx).trimStart();
    }
  }

  return lines;
}

export class BystanderRenderer {
  private computeAnchors(width: number, state: BystanderRenderState): AnchorMetrics {
    const inset = state.isPortrait ? 56 : 128;
    const y = state.railY + (state.isPortrait ? 18 : 14);
    const scale = state.isPortrait ? 0.8 : 0.96;
    const hitRadius = state.isPortrait ? 40 : 48;
    return {
      tanakaX: inset,
      influencerX: width - inset,
      y,
      scale,
      hitRadius,
      hitCy: y - 56 * scale,
    };
  }

  getHitboxes(
    width: number,
    height: number,
    state: BystanderRenderState
  ): [BystanderHitbox, BystanderHitbox] {
    void height;
    const a = this.computeAnchors(width, state);
    return [
      { id: 'tanaka', x: a.tanakaX, y: a.hitCy, radius: a.hitRadius },
      { id: 'influencer', x: a.influencerX, y: a.hitCy, radius: a.hitRadius },
    ];
  }

  renderBystanders(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: BystanderRenderState
  ): void {
    void height;
    const a = this.computeAnchors(width, state);

    // Draw Left NPC — 飼育員田中 (Zookeeper Tanaka)
    ctx.save();
    ctx.translate(a.tanakaX, a.y);
    ctx.scale(a.scale, a.scale);
    this.drawTanaka(ctx, state.tanakaPose, state.time, state.isFever);
    ctx.restore();

    // Draw Right NPC — 直播網紅 6K-Chan (Streamer Influencer)
    ctx.save();
    ctx.translate(a.influencerX, a.y);
    ctx.scale(a.scale, a.scale);
    this.drawInfluencer(
      ctx,
      state.influencerPose,
      state.viewerCountK,
      state.time,
      state.isFever
    );
    ctx.restore();

    // Comic speech bubbles rendered above characters so text never clips or hides
    if (state.tanakaTimer > 0 && state.tanakaSpeech.trim().length > 0) {
      const topOffset =
        state.tanakaPose === 'wig_burned'
          ? 142
          : state.tanakaPose === 'bonked' || state.tanakaPose === 'sneeze_blown'
            ? 128
            : state.tanakaPose === 'cheering'
              ? 126
              : 112;
      this.drawSpeechBubble(
        ctx,
        width,
        a.tanakaX,
        a.y - topOffset * a.scale,
        state.tanakaSpeech,
        state.isPortrait,
        state.time,
        0
      );
    }

    if (state.influencerTimer > 0 && state.influencerSpeech.trim().length > 0) {
      const topOffset =
        state.influencerPose === 'seed_sniped'
          ? 144
          : state.influencerPose === 'viral_hype'
            ? 136
            : 126;
      this.drawSpeechBubble(
        ctx,
        width,
        a.influencerX,
        a.y - topOffset * a.scale,
        state.influencerSpeech,
        state.isPortrait,
        state.time,
        1.7
      );
    }
  }

  private drawTanaka(
    ctx: CanvasRenderingContext2D,
    pose: TanakaPose,
    time: number,
    isFever: boolean
  ): void {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Grounded shadow sitting on railing anchor
    ctx.save();
    ctx.fillStyle = 'rgba(24, 28, 40, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, -1, 27, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (isFever && pose !== 'sneeze_blown') {
      this.drawFeverAura(ctx, 0, -52, 46, time);
    }

    if (pose === 'sneeze_blown') {
      this.drawTanakaSneezeBlown(ctx, time);
      return;
    }

    // Pose-specific body transforms (squash/stretch, vibration, bouncing)
    let tx = 0;
    let ty = 0;
    let sx = 1;
    let sy = 1;
    let rot = 0;

    switch (pose) {
      case 'idle': {
        const beat = isFever ? time * 7.5 : time * 2.8;
        ty = Math.sin(beat) * (isFever ? -3.4 : -1.8);
        sy = 1 + Math.sin(beat) * 0.025;
        sx = 1 - Math.sin(beat) * 0.02;
        rot = Math.sin(beat * 0.5) * 0.025;
        break;
      }
      case 'wig_burned': {
        tx = Math.sin(time * 42) * 2.4;
        ty = Math.cos(time * 36) * 0.9;
        sx = 1.03;
        sy = 0.97;
        rot = Math.sin(time * 28) * 0.04;
        break;
      }
      case 'bonked': {
        sx = 1.06;
        sy = 0.91;
        rot = Math.sin(time * 3.8) * 0.085;
        break;
      }
      case 'mud_splashed': {
        sx = 1.03;
        sy = 0.93;
        tx = Math.sin(time * 16) * 0.6;
        rot = -0.04;
        break;
      }
      case 'cheering': {
        const hop = Math.abs(Math.sin(time * 9));
        ty = -hop * 10;
        sy = 0.94 + hop * 0.12;
        sx = 1.06 - hop * 0.09;
        rot = Math.sin(time * 9) * 0.06;
        break;
      }
    }

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(rot);
    ctx.scale(sx, sy);

    // Back bamboo broom (drawn behind left shoulder for idle/mud_splashed/wig_burned/bonked)
    if (pose !== 'cheering') {
      const broomSway =
        pose === 'idle'
          ? Math.sin(time * (isFever ? 8 : 3.2)) * 0.14
          : pose === 'mud_splashed'
            ? -0.35
            : -0.18;
      this.drawBambooBroom(ctx, -23, -24, broomSway, pose === 'wig_burned');
    }

    // Back orbiting chicks/stars behind bump for 'bonked'
    if (pose === 'bonked') {
      this.drawBonkedOrbit(ctx, 0, -96, time, 'back');
    }

    // Green zookeeper uniform torso
    this.drawTanakaTorso(ctx, pose);

    // Arms & props
    if (pose === 'cheering') {
      this.drawTanakaCheeringArms(ctx, time);
    } else if (pose === 'wig_burned') {
      this.drawTanakaShockArms(ctx, time);
    } else {
      this.drawTanakaStandardArms(ctx, pose, time);
    }

    // Neck
    ctx.fillStyle = pose === 'wig_burned' ? '#7b6355' : '#ffd5b4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    traceRoundedRect(ctx, -6.5, -51, 13, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Head base
    this.drawTanakaHead(ctx, pose, time);

    // Front orbiting chicks/stars over bump for 'bonked'
    if (pose === 'bonked') {
      this.drawBonkedOrbit(ctx, 0, -96, time, 'front');
    }

    // Mud mosaic splatter overlay across uniform, face, hat, broom
    if (pose === 'mud_splashed') {
      drawMudMosaic(ctx, TANAKA_MUD_BLOCKS, time, [
        { x: -12, y: -88, len: 14, phase: 0.1 },
        { x: 14, y: -84, len: 12, phase: 0.45 },
        { x: -2, y: -50, len: 11, phase: 0.78 },
        { x: -24, y: -64, len: 10, phase: 0.3 },
      ]);
    }

    // Cheering sparkles
    if (pose === 'cheering') {
      const s1 = 0.7 + Math.sin(time * 12) * 0.35;
      const s2 = 0.7 + Math.cos(time * 11) * 0.35;
      drawFourPointStar(ctx, -38, -104, 6.5 * s1, 2.3 * s1, '#fff68f', INK, 1.3);
      drawFourPointStar(ctx, 37, -100, 6 * s2, 2.2 * s2, '#ffd23f', INK, 1.3);
      drawFourPointStar(ctx, 0, -116, 5.5 * s1, 2 * s1, '#ff9f1c', INK, 1.2);
    }

    ctx.restore();
  }

  private drawTanakaTorso(ctx: CanvasRenderingContext2D, pose: TanakaPose): void {
    ctx.save();

    // Shirt body
    const g = ctx.createLinearGradient(-22, -46, 22, 0);
    if (pose === 'wig_burned') {
      g.addColorStop(0, '#36413b');
      g.addColorStop(0.55, '#2b332e');
      g.addColorStop(1, '#1d2220');
    } else {
      g.addColorStop(0, '#449e6b');
      g.addColorStop(0.65, '#2f7a52');
      g.addColorStop(1, '#1e5438');
    }

    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-21, 0);
    ctx.lineTo(-19, -35);
    ctx.quadraticCurveTo(-18, -46, -8, -46);
    ctx.lineTo(8, -46);
    ctx.quadraticCurveTo(18, -46, 19, -35);
    ctx.lineTo(21, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Uniform collar flaps
    ctx.fillStyle = pose === 'wig_burned' ? '#404c45' : '#3a8c5f';
    ctx.beginPath();
    ctx.moveTo(-10, -45);
    ctx.lineTo(-3, -36);
    ctx.lineTo(-11, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, -45);
    ctx.lineTo(3, -36);
    ctx.lineTo(11, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center placket + brass buttons
    ctx.beginPath();
    ctx.moveTo(0, -37);
    ctx.lineTo(0, -6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = pose === 'wig_burned' ? '#9e8238' : '#f5c742';
    for (const by of [-30, -20, -11]) {
      ctx.beginPath();
      ctx.arc(0, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Flap pocket on left chest + gold-yellow name tag
    ctx.fillStyle = pose === 'wig_burned' ? '#2c3530' : '#266544';
    traceRoundedRect(ctx, 4, -30, 12, 11, 2);
    ctx.fill();
    ctx.stroke();

    // Name tag ("田中")
    ctx.fillStyle = '#fff5b8';
    traceRoundedRect(ctx, -15, -31, 13, 8.5, 2);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `900 5.5px ${COMIC_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('田中', -8.5, -26.5);

    // Khaki belt at base
    ctx.fillStyle = '#7e5d3a';
    ctx.lineWidth = 2.2;
    ctx.fillRect(-20.5, -6, 41, 6);
    ctx.strokeRect(-20.5, -6, 41, 6);
    ctx.fillStyle = '#f5c742';
    ctx.fillRect(-4.5, -6.5, 9, 7);
    ctx.strokeRect(-4.5, -6.5, 9, 7);

    // Soot patches for burned wig
    if (pose === 'wig_burned') {
      ctx.fillStyle = 'rgba(18, 18, 22, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-8, -20, 7, 4.5, 0.3, 0, Math.PI * 2);
      ctx.ellipse(9, -15, 6, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawTanakaStandardArms(
    ctx: CanvasRenderingContext2D,
    pose: TanakaPose,
    time: number
  ): void {
    const sleeveColor = pose === 'wig_burned' ? '#2c3530' : '#2f7a52';
    const skinColor = pose === 'wig_burned' ? '#7b6355' : '#ffd5b4';

    // Outer arm gripping bamboo broom
    ctx.save();
    ctx.fillStyle = sleeveColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-18, -36);
    ctx.quadraticCurveTo(-29, -30, -25, -20);
    ctx.lineTo(-17, -23);
    ctx.quadraticCurveTo(-20, -28, -14, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(-23, -24, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Inner arm holding clipboard
    ctx.save();
    const bob = pose === 'idle' ? Math.sin(time * 2.8 + 0.8) * 1.6 : 0;
    ctx.translate(22, -22 + bob);
    ctx.rotate(pose === 'mud_splashed' ? 0.35 : -0.14);

    // Clipboard board
    ctx.fillStyle = '#a06a3f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    traceRoundedRect(ctx, -6, -12, 16, 20, 2.5);
    ctx.fill();
    ctx.stroke();

    // White paper checklist
    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(-3.5, -8.5, 11, 14);
    ctx.strokeStyle = 'rgba(24, 28, 40, 0.45)';
    ctx.lineWidth = 1.2;
    for (const ly of [-5, -1.5, 2]) {
      ctx.beginPath();
      ctx.moveTo(-2, ly);
      ctx.lineTo(6, ly);
      ctx.stroke();
    }

    // Metallic clip
    ctx.fillStyle = '#c9d1dc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-1, -13.5, 6, 4.2);
    ctx.strokeRect(-1, -13.5, 6, 4.2);

    // Hand
    ctx.fillStyle = skinColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-5, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawTanakaShockArms(ctx: CanvasRenderingContext2D, time: number): void {
    const tremor = Math.sin(time * 38) * 2;
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;

    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.fillStyle = '#2b332e';
      ctx.beginPath();
      ctx.moveTo(17, -36);
      ctx.lineTo(29, -56 + tremor * dir);
      ctx.lineTo(22, -60 + tremor * dir);
      ctx.lineTo(13, -40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#7b6355';
      ctx.beginPath();
      ctx.arc(26, -59 + tremor * dir, 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawTanakaCheeringArms(ctx: CanvasRenderingContext2D, time: number): void {
    const wave = Math.sin(time * 16) * 0.2;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 16, -38);
      ctx.rotate(dir * (0.28 + wave * dir));

      // Raised arm
      ctx.fillStyle = '#2f7a52';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      traceRoundedRect(ctx, dir === -1 ? -8 : -2, -28, 10, 30, 5);
      ctx.fill();
      ctx.stroke();

      // Hand
      ctx.fillStyle = '#ffd5b4';
      ctx.beginPath();
      ctx.arc(dir * 2.5, -28, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Fluffy golden pom-pom!
      drawPomPom(ctx, dir * 5, -36, 12.5, time, dir === -1 ? 0 : 1.4);
      ctx.restore();
    }
  }

  private drawBambooBroom(
    ctx: CanvasRenderingContext2D,
    hx: number,
    hy: number,
    angle: number,
    scorched: boolean
  ): void {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle);

    // Handle shaft
    ctx.fillStyle = scorched ? '#4e4238' : '#b88a4a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    traceRoundedRect(ctx, -3, -46, 6, 68, 3);
    ctx.fill();
    ctx.stroke();

    // Bristle head pointing upward like sweeping/waving
    ctx.fillStyle = scorched ? '#574a39' : '#e6be6a';
    ctx.beginPath();
    ctx.moveTo(-4, -39);
    ctx.lineTo(-14, -64);
    ctx.lineTo(-6, -61);
    ctx.lineTo(-1, -67);
    ctx.lineTo(5, -61);
    ctx.lineTo(13, -64);
    ctx.lineTo(4, -39);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Binding twine band
    ctx.fillStyle = '#c94c38';
    ctx.fillRect(-5.5, -45, 11, 5);
    ctx.strokeRect(-5.5, -45, 11, 5);

    ctx.restore();
  }

  private drawTanakaHead(ctx: CanvasRenderingContext2D, pose: TanakaPose, time: number): void {
    const isBaldVisible = pose === 'wig_burned' || pose === 'bonked';
    const skinBase = pose === 'wig_burned' ? '#8c6f5c' : '#ffd5b4';
    const skinShade = pose === 'wig_burned' ? '#5e4b40' : '#ebb089';

    ctx.save();
    ctx.translate(0, -69);

    // Ears
    ctx.fillStyle = skinBase;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 21, 1, 5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Main face/skull silhouette
    const hg = ctx.createRadialGradient(-5, -8, 3, 0, 0, 25);
    if (pose === 'wig_burned') {
      hg.addColorStop(0, '#c7b09e');
      hg.addColorStop(0.55, '#82685a');
      hg.addColorStop(1, '#4f4038');
    } else {
      hg.addColorStop(0, '#ffe8d2');
      hg.addColorStop(0.75, skinBase);
      hg.addColorStop(1, skinShade);
    }
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soot charcoal smudge across burned face
    if (pose === 'wig_burned') {
      ctx.fillStyle = 'rgba(20, 18, 22, 0.56)';
      ctx.beginPath();
      ctx.ellipse(-6, 6, 9, 6, -0.2, 0, Math.PI * 2);
      ctx.ellipse(9, 4, 7.5, 5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(1, 14, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Side hair tufts when bald crown exposed (classic oyaji comedy silhouette!)
    if (isBaldVisible) {
      ctx.fillStyle = '#1f2433';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 18, -7);
        ctx.quadraticCurveTo(dir * 23, -2, dir * 19, 3);
        ctx.lineTo(dir * 17, -1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Mirror-bright gleaming bald head shine oval + sparkle glint!
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.ellipse(-6, -13, 6.5, 3.6, -0.42, 0, Math.PI * 2);
      ctx.fill();

      if (pose === 'wig_burned') {
        const glint = 0.72 + Math.sin(time * 10) * 0.36;
        drawFourPointStar(ctx, -8, -14, 8.5 * glint, 2.2 * glint, '#ffffff', '#ffe047', 1.2);
      }
    }

    // Rosy cheek blush
    if (pose === 'idle' || pose === 'cheering') {
      ctx.fillStyle = 'rgba(255, 112, 130, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-11.5, 6, 4.5, 2.6, 0, 0, Math.PI * 2);
      ctx.ellipse(11.5, 6, 4.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyes & eyebrows per pose
    this.drawTanakaExpression(ctx, pose, time);

    // Headgear / Toupee logic per pose
    if (pose === 'idle' || pose === 'mud_splashed' || pose === 'cheering') {
      // Neat black toupee peeking cleanly under green zookeeper cap
      this.drawToupee(ctx, 0, -14, 0, false, time);
      this.drawZookeeperCap(ctx, 0, -21, 0);
    } else if (pose === 'wig_burned') {
      // Flaming black toupee blasting upward with curling smoke!
      const bob = Math.sin(time * 9) * 3.5;
      const tilt = Math.sin(time * 12) * 0.16;

      // Smoke puffs curling above flame
      for (let i = 0; i < 3; i++) {
        const u = (time * 1.15 + i * 0.33) % 1;
        const sx = Math.sin(time * 5 + i * 2) * 7 + (u - 0.3) * 10;
        const sy = -54 - u * 20;
        drawSmokePuff(ctx, sx, sy, 4.5 + u * 4.5, (1 - u) * 0.85, i === 0 ? '#5c5f69' : '#8f96a3');
      }

      this.drawToupee(ctx, 2, -45 + bob, tilt, true, time);
    } else if (pose === 'bonked') {
      // Tall pulsing pink goose-egg bump on exposed bald crown
      drawGooseEggBump(ctx, 2, -19, time, 1.05);
      // Popped flying toupee floating off-left!
      const wigY = -44 + Math.sin(time * 7) * 4;
      this.drawToupee(ctx, -26, wigY, -0.45 + Math.sin(time * 5) * 0.12, false, time);
    }

    ctx.restore();
  }

  private drawTanakaExpression(
    ctx: CanvasRenderingContext2D,
    pose: TanakaPose,
    time: number
  ): void {
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (pose) {
      case 'idle': {
        // Warm smiling eyes
        ctx.fillStyle = INK;
        for (const ex of [-7.5, 7.5]) {
          ctx.beginPath();
          ctx.arc(ex, -1, 2.7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(ex - 0.9, -2, 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = INK;
        }
        // Friendly arched brows
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-11.5, -7);
        ctx.quadraticCurveTo(-7.5, -9.5, -4, -7.2);
        ctx.moveTo(4, -7.2);
        ctx.quadraticCurveTo(7.5, -9.5, 11.5, -7);
        ctx.stroke();
        // Cheerful smile
        ctx.beginPath();
        ctx.arc(0, 5.5, 6.2, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        break;
      }
      case 'wig_burned': {
        // Shocked hollow white eyes with trembling pinpoint pupils
        const jitter = Math.sin(time * 48) * 0.8;
        ctx.lineWidth = 2.2;
        for (const ex of [-8, 8]) {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(ex, -1, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(ex + jitter, -1, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        // Screaming zigzag mouth
        ctx.fillStyle = '#2d141c';
        ctx.beginPath();
        ctx.ellipse(0, 11, 7.5, 5.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.fillRect(-5, 6.8, 10, 2.5);
        // Sweat drop
        ctx.fillStyle = '#6ad1ff';
        ctx.beginPath();
        ctx.moveTo(15, -11);
        ctx.quadraticCurveTo(19, -4, 15, -2.5);
        ctx.quadraticCurveTo(11, -4, 15, -11);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'bonked': {
        // Left eye spiral, right eye bold X
        drawSpiral(ctx, -8, -1, 5.2, time * 7, INK, 2);
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(4, -5);
        ctx.lineTo(12, 3);
        ctx.moveTo(12, -5);
        ctx.lineTo(4, 3);
        ctx.stroke();
        // Dizzy wavy mouth
        ctx.lineWidth = 2.3;
        ctx.fillStyle = '#b9384d';
        ctx.beginPath();
        ctx.ellipse(0, 11, 5.5, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'mud_splashed': {
        // Defeated drooping inverted-V eyebrows
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-12.5, -5.5);
        ctx.lineTo(-4, -9.5);
        ctx.moveTo(12.5, -5.5);
        ctx.lineTo(4, -9.5);
        ctx.stroke();
        // Half-lidded tired eyes
        ctx.fillStyle = '#fff';
        for (const ex of [-8, 8]) {
          ctx.beginPath();
          ctx.arc(ex, 0.5, 3.6, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(ex, 1.5, 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
        }
        // Wavy defeated frown
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-7, 12);
        ctx.quadraticCurveTo(-3.5, 9, 0, 11.5);
        ctx.quadraticCurveTo(3.5, 14, 7, 10.5);
        ctx.stroke();
        break;
      }
      case 'cheering': {
        // Joyful thick ^ ^ eyes
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-12, 0.5);
        ctx.quadraticCurveTo(-8, -6.5, -4, 0.5);
        ctx.moveTo(4, 0.5);
        ctx.quadraticCurveTo(8, -6.5, 12, 0.5);
        ctx.stroke();
        // Huge open happy D mouth
        ctx.fillStyle = '#d9385a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8.5, 6);
        ctx.lineTo(8.5, 6);
        ctx.arc(0, 6, 8.5, 0, Math.PI, false);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff8fab';
        ctx.beginPath();
        ctx.ellipse(0, 11.5, 4.8, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'sneeze_blown': {
        break;
      }
    }
  }

  private drawToupee(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rot: number,
    onFire: boolean,
    time: number
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Classic neatly-combed detachable black toupee (カツラ)
    ctx.fillStyle = '#1b202e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.bezierCurveTo(-20, -10, -8, -14, 0, -12);
    ctx.bezierCurveTo(10, -15, 21, -9, 18, 2);
    ctx.quadraticCurveTo(6, -1, 0, 1);
    ctx.quadraticCurveTo(-8, -2, -18, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy comic hair highlight band
    ctx.strokeStyle = onFire ? '#6e5245' : '#5e6b91';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-11, -6);
    ctx.quadraticCurveTo(-2, -9.5, 10, -6);
    ctx.stroke();

    if (onFire) {
      drawVectorFlame(ctx, -10, -9, 0.72, time, 0.4);
      drawVectorFlame(ctx, 1, -11, 0.96, time, 2.1);
      drawVectorFlame(ctx, 11, -8, 0.78, time, 3.8);
    }

    ctx.restore();
  }

  private drawZookeeperCap(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rot: number
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Cap crown
    ctx.fillStyle = '#266946';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-17, 5);
    ctx.bezierCurveTo(-18, -10, -10, -13, 0, -13);
    ctx.bezierCurveTo(10, -13, 18, -10, 17, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Darker curved brim
    ctx.fillStyle = '#18442e';
    ctx.beginPath();
    ctx.ellipse(2, 6, 20, 5.2, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gold emblem badge
    ctx.fillStyle = '#ffd23f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -3.5, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8b5e1a';
    ctx.beginPath();
    ctx.arc(0, -3.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawTanakaSneezeBlown(ctx: CanvasRenderingContext2D, time: number): void {
    const wobble = Math.sin(time * 20) * 0.1;
    const kickA = Math.sin(time * 24) * 10;
    const kickB = -kickA;

    ctx.save();

    // Spinning wind swirls sweeping across Tanaka
    for (let i = 0; i < 3; i++) {
      const cy = -24 - i * 30;
      const sx = Math.sin(time * 14 + i * 2) * 8;
      ctx.save();
      ctx.translate(sx, cy);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(130, 224, 255, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-34, 6);
      ctx.bezierCurveTo(-18, -12, 16, 12, 34, -8);
      ctx.stroke();
      ctx.restore();
    }

    // Flying bamboo broom tumbling overhead-left (compact & centered around handle midpoint)
    ctx.save();
    ctx.translate(-32, -88 + Math.sin(time * 12) * 5);
    ctx.rotate(time * 9);
    ctx.scale(0.68, 0.68);
    this.drawBambooBroom(ctx, 0, 26, 0, false);
    ctx.restore();

    // Knocked-off cap & toupee tumbling overhead-right
    this.drawZookeeperCap(ctx, 30, -96 + Math.cos(time * 11) * 5, time * 7);
    this.drawToupee(ctx, 20, -108 + Math.sin(time * 10) * 4, -time * 6, false, time);

    // Upside-down Zookeeper body ("ズコーッ！" wipeout!)
    ctx.save();
    ctx.translate(0, -44);
    ctx.rotate(wobble);

    // Flailing legs & kicking brown zookeeper boots pointing UP in the air!
    const drawBootLeg = (lx: number, kick: number) => {
      ctx.save();
      ctx.translate(lx, -6);
      ctx.rotate(kick * 0.032);
      // Khaki trouser leg
      ctx.fillStyle = '#8b7355';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      traceRoundedRect(ctx, -7, -40, 14, 40, 5);
      ctx.fill();
      ctx.stroke();
      // Chunky brown zookeeper boot
      ctx.fillStyle = '#4e2f19';
      ctx.beginPath();
      ctx.moveTo(-8, -36);
      ctx.lineTo(12, -36);
      ctx.quadraticCurveTo(15, -45, 7, -47);
      ctx.lineTo(-8, -47);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Boot tread highlight
      ctx.strokeStyle = '#9d6c45';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -45);
      ctx.lineTo(6, -45);
      ctx.stroke();
      ctx.restore();
    };

    drawBootLeg(-10, kickA);
    drawBootLeg(10, kickB);

    // Upside-down green shirt torso
    ctx.fillStyle = '#2f7a52';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    traceRoundedRect(ctx, -20, -14, 40, 34, 8);
    ctx.fill();
    ctx.stroke();

    // Belt around waist (near top since inverted)
    ctx.fillStyle = '#7e5d3a';
    ctx.fillRect(-19, -12, 38, 6);
    ctx.strokeRect(-19, -12, 38, 6);

    // Flailing splayed arms
    ctx.fillStyle = '#2f7a52';
    ctx.save();
    ctx.rotate(Math.sin(time * 22) * 0.25);
    traceRoundedRect(ctx, -37, 4, 18, 9, 4);
    ctx.fill();
    ctx.stroke();
    traceRoundedRect(ctx, 19, 4, 18, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd5b4';
    ctx.beginPath();
    ctx.arc(-38, 8.5, 4.8, 0, Math.PI * 2);
    ctx.arc(38, 8.5, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Inverted panicked head jammed near bottom (never drops below y+6 -> keeps clear of beltTopY!)
    ctx.save();
    ctx.translate(0, 29);
    ctx.rotate(Math.PI);
    ctx.fillStyle = '#ffd5b4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Panicked > < eyes
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(-4, -1);
    ctx.lineTo(-10, 2);
    ctx.moveTo(10, -4);
    ctx.lineTo(4, -1);
    ctx.lineTo(10, 2);
    ctx.stroke();
    // Screaming O mouth
    ctx.fillStyle = '#b9384d';
    ctx.beginPath();
    ctx.arc(0, 7, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Comic slip-fall motion arcs near kicking boots
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-20, -48, 9, Math.PI * 0.9, Math.PI * 1.45);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(20, -48, 9, -Math.PI * 0.45, Math.PI * 0.1);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  private drawBonkedOrbit(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    time: number,
    layer: 'back' | 'front'
  ): void {
    const items: ReadonlyArray<{ offset: number; kind: 'chick' | 'star' }> = [
      { offset: 0, kind: 'chick' },
      { offset: Math.PI * 0.5, kind: 'star' },
      { offset: Math.PI, kind: 'chick' },
      { offset: Math.PI * 1.5, kind: 'star' },
    ];

    for (const item of items) {
      const ang = time * 4.4 + item.offset;
      const depth = Math.sin(ang);
      if ((layer === 'back' && depth >= 0) || (layer === 'front' && depth < 0)) {
        continue;
      }
      const px = cx + Math.cos(ang) * 32;
      const py = cy + depth * 9;
      if (item.kind === 'chick') {
        drawTinyChick(ctx, px, py, time, Math.sin(ang + 0.4) >= 0 ? 1 : -1);
      } else {
        drawFourPointStar(ctx, px, py, 6.2, 2.5, '#ffe047', INK, 1.4);
      }
    }
  }

  private drawInfluencer(
    ctx: CanvasRenderingContext2D,
    pose: InfluencerPose,
    viewerCountK: number,
    time: number,
    isFever: boolean
  ): void {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Grounded contact shadow
    ctx.save();
    ctx.fillStyle = 'rgba(24, 28, 40, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, -1, 26, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (isFever) {
      this.drawFeverAura(ctx, 0, -52, 46, time);
    }

    let tx = 0;
    let ty = 0;
    let sx = 1;
    let sy = 1;
    let rot = 0;

    switch (pose) {
      case 'idle': {
        const beat = isFever ? time * 7.5 : time * 3.1;
        ty = Math.sin(beat) * (isFever ? -3.4 : -2);
        rot = Math.sin(beat * 0.5) * -0.025;
        break;
      }
      case 'phone_stolen': {
        tx = Math.sin(time * 40) * 1.9;
        ty = Math.cos(time * 34) * 1.1;
        rot = -0.14 + Math.sin(time * 24) * 0.025;
        break;
      }
      case 'seed_sniped': {
        sx = 0.96;
        sy = 1.03;
        tx = Math.sin(time * 30) * 0.8;
        break;
      }
      case 'bonked': {
        sx = 1.06;
        sy = 0.92;
        rot = 0.08 + Math.sin(time * 4) * 0.05;
        break;
      }
      case 'mud_splashed': {
        sx = 1.02;
        sy = 0.95;
        tx = Math.sin(time * 18) * 0.6;
        break;
      }
      case 'viral_hype': {
        const hop = Math.abs(Math.sin(time * 10));
        ty = -hop * 11;
        sy = 0.93 + hop * 0.13;
        sx = 1.07 - hop * 0.09;
        rot = Math.sin(time * 10) * -0.05;
        break;
      }
    }

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(rot);
    ctx.scale(sx, sy);

    // Selfie stick + LED ring light on inner left side pointing toward Kaba-taro
    this.drawSelfieStickRig(ctx, pose, time);

    // Stylish casual torso
    this.drawInfluencerTorso(ctx, pose);

    // Arms
    this.drawInfluencerArms(ctx, pose, time);

    // Neck
    ctx.fillStyle = '#ffe0cc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    traceRoundedRect(ctx, -6, -50, 12, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Head, hair/afro & expression
    this.drawInfluencerHead(ctx, pose, time);

    // Twin anime waterfall tear streams reaching desperately toward Kaba-taro's belly!
    if (pose === 'phone_stolen') {
      this.drawWaterfallTears(ctx, time);
    }

    // Mud mosaic blocks on outfit, face & ring light
    if (pose === 'mud_splashed') {
      drawMudMosaic(ctx, INFLUENCER_MUD_BLOCKS, time, [
        { x: -12, y: -62, len: 12, phase: 0.2 },
        { x: 10, y: -60, len: 13, phase: 0.6 },
        { x: -34, y: -70, len: 10, phase: 0.35 },
      ]);
      // Yellow-and-black "⚠️ BAN危機" censorship hazard banner!
      this.drawBanCensorBar(ctx, 0, -28);
    }

    // Viral hype camera flashes, floating hearts & stars
    if (pose === 'viral_hype') {
      this.drawViralHypeFx(ctx, time);
    }

    // Floating live viewer badge (unscaled back up neatly so text stays super crisp)
    ctx.restore();
    this.drawLiveBadge(ctx, 6, -110, pose, viewerCountK, time);
  }

  private drawInfluencerTorso(ctx: CanvasRenderingContext2D, pose: InfluencerPose): void {
    ctx.save();

    // Cropped coral-pink zip hoodie
    const g = ctx.createLinearGradient(-20, -45, 20, 0);
    g.addColorStop(0, '#ff85b3');
    g.addColorStop(0.65, '#ff5c96');
    g.addColorStop(1, '#d93870');
    ctx.fillStyle = g;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-19, 0);
    ctx.lineTo(-18, -34);
    ctx.quadraticCurveTo(-16, -45, -7, -45);
    ctx.lineTo(7, -45);
    ctx.quadraticCurveTo(16, -45, 18, -34);
    ctx.lineTo(19, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner white tee
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-7, -44);
    ctx.lineTo(7, -44);
    ctx.lineTo(8, 0);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mint zipper trim & cute star tee graphic
    ctx.strokeStyle = '#38d9c0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-7.5, -42);
    ctx.lineTo(-7.5, -2);
    ctx.moveTo(7.5, -42);
    ctx.lineTo(7.5, -2);
    ctx.stroke();

    drawFourPointStar(ctx, 0, -24, 5.2, 2.2, '#ffe047', INK, 1.3);

    // Crossbody mini-bag strap
    ctx.strokeStyle = '#252c3e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(12, -43);
    ctx.lineTo(-14, -4);
    ctx.stroke();

    // Tiny soot marks if seed sniped
    if (pose === 'seed_sniped') {
      ctx.fillStyle = 'rgba(24, 20, 24, 0.36)';
      ctx.beginPath();
      ctx.ellipse(-9, -30, 5, 3.5, 0.2, 0, Math.PI * 2);
      ctx.ellipse(9, -15, 6, 3.5, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawInfluencerArms(
    ctx: CanvasRenderingContext2D,
    pose: InfluencerPose,
    time: number
  ): void {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;

    // Inner (left) arm: holds selfie stick or reaches desperately toward Kaba-taro!
    if (pose === 'phone_stolen') {
      const reach = Math.sin(time * 18) * 3;
      ctx.fillStyle = '#ff6b9d';
      ctx.beginPath();
      ctx.moveTo(-16, -35);
      ctx.lineTo(-34 - reach, -42);
      ctx.lineTo(-36 - reach, -34);
      ctx.lineTo(-18, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe0cc';
      ctx.beginPath();
      ctx.arc(-37 - reach, -38, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Holding selfie stick grip
      ctx.fillStyle = '#ff6b9d';
      ctx.beginPath();
      ctx.moveTo(-15, -35);
      ctx.lineTo(-24, -27);
      ctx.lineTo(-18, -20);
      ctx.lineTo(-11, -29);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe0cc';
      ctx.beginPath();
      ctx.arc(-20, -28, 4.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Outer (right) arm: peace sign, panic wave, or viral hype bounce!
    if (pose === 'viral_hype' || pose === 'idle') {
      const wave = pose === 'viral_hype' ? Math.sin(time * 14) * 0.28 : Math.sin(time * 3.5) * 0.08;
      ctx.save();
      ctx.translate(16, -36);
      ctx.rotate(pose === 'viral_hype' ? -0.45 + wave : 0.1 + wave);
      ctx.fillStyle = '#ff6b9d';
      traceRoundedRect(ctx, -3, -24, 9.5, 25, 4.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe0cc';
      ctx.beginPath();
      ctx.arc(2, -25, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute peace sign V fingers!
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.lineTo(-3, -36);
      ctx.moveTo(3.5, -28);
      ctx.lineTo(6.5, -36);
      ctx.stroke();
      ctx.restore();
    } else if (pose === 'phone_stolen') {
      // Clutching cheek/air in horror
      ctx.fillStyle = '#ff6b9d';
      ctx.beginPath();
      ctx.moveTo(15, -35);
      ctx.lineTo(27, -46);
      ctx.lineTo(22, -52);
      ctx.lineTo(12, -39);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe0cc';
      ctx.beginPath();
      ctx.arc(25, -49, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ff6b9d';
      ctx.beginPath();
      ctx.moveTo(16, -35);
      ctx.quadraticCurveTo(25, -28, 22, -16);
      ctx.lineTo(14, -18);
      ctx.quadraticCurveTo(17, -26, 12, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe0cc';
      ctx.beginPath();
      ctx.arc(19, -16, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawSelfieStickRig(
    ctx: CanvasRenderingContext2D,
    pose: InfluencerPose,
    time: number
  ): void {
    ctx.save();
    ctx.translate(-20, -28);
    const tilt =
      pose === 'bonked'
        ? -0.68
        : pose === 'seed_sniped'
          ? -0.32
          : pose === 'phone_stolen'
            ? -0.25 + Math.sin(time * 28) * 0.05
            : pose === 'viral_hype'
              ? -0.14 + Math.sin(time * 10) * 0.07
              : -0.16;
    ctx.rotate(tilt);

    // Handle grip
    ctx.fillStyle = '#242b3d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    traceRoundedRect(ctx, -3.5, -6, 7, 15, 3);
    ctx.fill();
    ctx.stroke();

    // Telescopic silver shaft
    ctx.fillStyle = '#d3dbe8';
    ctx.fillRect(-2, -52, 4, 48);
    ctx.strokeRect(-2, -52, 4, 48);

    // Ring light mount center
    const rx = 0;
    const ry = -56;
    const ringR = 13.5;

    if (pose === 'viral_hype') {
      // Rainbow glowing ring light!
      const halo = ctx.createRadialGradient(rx, ry, ringR - 4, rx, ry, ringR + 10);
      const hue = (time * 180) % 360;
      halo.addColorStop(0, `hsla(${hue}, 100%, 70%, 0.65)`);
      halo.addColorStop(1, `hsla(${(hue + 120) % 360}, 100%, 60%, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(rx, ry, ringR + 10, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 6; i++) {
        const a0 = (i * Math.PI) / 3 + time * 3.5;
        ctx.strokeStyle = `hsl(${(i * 60 + time * 200) % 360}, 95%, 62%)`;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(rx, ry, ringR, a0, a0 + Math.PI / 3 + 0.05);
        ctx.stroke();
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rx, ry, ringR + 3.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx, ry, ringR - 3.2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Warm white LED halo glow (dim/flickering if cracked/empty)
      const isFlicker =
        (pose === 'seed_sniped' || pose === 'bonked') && Math.sin(time * 28) > 0.25;
      if (pose !== 'mud_splashed' && !isFlicker) {
        const glow = ctx.createRadialGradient(rx, ry, ringR - 3, rx, ry, ringR + 8);
        glow.addColorStop(0, 'rgba(255, 252, 224, 0.52)');
        glow.addColorStop(1, 'rgba(255, 252, 224, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(rx, ry, ringR + 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // LED ring body
      ctx.lineWidth = 6.2;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      if (pose === 'seed_sniped') {
        ctx.arc(rx, ry, ringR, 0.35, Math.PI * 1.9);
      } else {
        ctx.arc(rx, ry, ringR, 0, Math.PI * 2);
      }
      ctx.stroke();

      ctx.lineWidth = 3.6;
      ctx.strokeStyle =
        pose === 'mud_splashed'
          ? '#6f4a2d'
          : isFlicker
            ? '#9aa3b2'
            : pose === 'phone_stolen'
              ? '#e7ecf5'
              : '#fffde8';
      ctx.beginPath();
      if (pose === 'seed_sniped') {
        ctx.arc(rx, ry, ringR, 0.35, Math.PI * 1.9);
      } else {
        ctx.arc(rx, ry, ringR, 0, Math.PI * 2);
      }
      ctx.stroke();
    }

    // Center clamp: EMPTY if phone_stolen, otherwise mounted smartphone with tiny hippo face!
    if (pose === 'phone_stolen') {
      // Gaping empty spring clamp jaws!
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.fillStyle = '#3d4559';
      ctx.fillRect(rx - 9.5, ry - 4, 3.5, 8);
      ctx.strokeRect(rx - 9.5, ry - 4, 3.5, 8);
      ctx.fillRect(rx + 6, ry - 4, 3.5, 8);
      ctx.strokeRect(rx + 6, ry - 4, 3.5, 8);
      ctx.beginPath();
      ctx.moveTo(rx - 6, ry);
      ctx.lineTo(rx + 6, ry);
      ctx.stroke();

      // Dashed ghost outline of missing phone
      ctx.save();
      ctx.setLineDash([2.5, 2.5]);
      ctx.strokeStyle = 'rgba(255, 65, 95, 0.9)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(rx - 5.5, ry - 9.5, 11, 19);
      ctx.restore();

      // Tiny panic "??" next to empty clamp
      ctx.fillStyle = '#ff2a55';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.6;
      ctx.font = `900 10px ${COMIC_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText('!?', rx - 15, ry - 14);
      ctx.fillText('!?', rx - 15, ry - 14);
    } else {
      // Mounted smartphone showing cute tiny purple hippo face!
      ctx.fillStyle = '#202636';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      traceRoundedRect(ctx, rx - 6.5, ry - 10.5, 13, 21, 2.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#314468';
      ctx.fillRect(rx - 4.8, ry - 8, 9.6, 15.5);

      // Tiny hippo face on screen
      ctx.fillStyle = '#9c83a6';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 0.5, 3.7, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(rx - 1.4, ry - 0.6, 0.65, 0, Math.PI * 2);
      ctx.arc(rx + 1.4, ry - 0.6, 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cracked lightning sparks on LED ring light!
    if (pose === 'seed_sniped') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(rx + 8, ry - 13);
      ctx.lineTo(rx + 4, ry - 7);
      ctx.lineTo(rx + 10, ry - 4);
      ctx.stroke();

      // Snapping electric sparks
      const sparkOn = Math.floor(time * 14) % 2 === 0;
      ctx.strokeStyle = sparkOn ? '#fff14f' : '#48e5ff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(rx + 11, ry - 11);
      ctx.lineTo(rx + 17, ry - 16);
      ctx.lineTo(rx + 14, ry - 9);
      ctx.lineTo(rx + 21, ry - 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rx - 12, ry - 8);
      ctx.lineTo(rx - 19, ry - 12);
      ctx.lineTo(rx - 16, ry - 4);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawInfluencerHead(
    ctx: CanvasRenderingContext2D,
    pose: InfluencerPose,
    time: number
  ): void {
    ctx.save();
    ctx.translate(0, -68);

    // Hair behind face (normal chestnut bob OR blasted smoking dandelion afro!)
    if (pose === 'seed_sniped') {
      this.drawDandelionAfro(ctx, time);
    } else {
      ctx.fillStyle = '#6c3b2d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, -2, 23.5, Math.PI * 0.72, Math.PI * 2.28);
      ctx.quadraticCurveTo(25, 18, 17, 21);
      ctx.lineTo(-17, 21);
      ctx.quadraticCurveTo(-25, 18, -23.5, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Face
    const fg = ctx.createRadialGradient(-5, -6, 3, 0, 0, 23);
    fg.addColorStop(0, '#fff0e4');
    fg.addColorStop(0.78, '#ffe0cc');
    fg.addColorStop(1, '#f0baa0');
    ctx.fillStyle = fg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 1, 19.5, 20.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soot smear for seed_sniped
    if (pose === 'seed_sniped') {
      ctx.fillStyle = 'rgba(30, 22, 22, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-8, 6, 6.5, 3.8, -0.3, 0, Math.PI * 2);
      ctx.ellipse(8, -10, 5.5, 3, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pink blush cheeks
    if (pose === 'idle' || pose === 'viral_hype') {
      ctx.fillStyle = 'rgba(255, 108, 152, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-11, 6.5, 4.4, 2.4, 0, 0, Math.PI * 2);
      ctx.ellipse(11, 6.5, 4.4, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sweeping front bangs + cute hairclips (when not afro'd)
    if (pose !== 'seed_sniped') {
      ctx.fillStyle = '#7c4535';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-19.5, -2);
      ctx.bezierCurveTo(-18, -22, 18, -22, 19.5, -2);
      ctx.quadraticCurveTo(13, -10, 8, -4);
      ctx.quadraticCurveTo(3, -12, -1, -3);
      ctx.quadraticCurveTo(-8, -12, -13, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy anime hair shine arc
      ctx.strokeStyle = 'rgba(255, 224, 198, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -5, 13, -Math.PI * 0.78, -Math.PI * 0.24);
      ctx.stroke();

      // Twin pastel hairclips
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.fillStyle = '#ffe047';
      traceRoundedRect(ctx, 8, -11, 8, 3.2, 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4de2f7';
      traceRoundedRect(ctx, 9, -7, 7, 3, 1.5);
      ctx.fill();
      ctx.stroke();

      // Cute bouncing ahoge strand
      const ahogeSway = Math.sin(time * 5.2) * 3;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-1, -18);
      ctx.quadraticCurveTo(-6 + ahogeSway, -28, 5 + ahogeSway, -24);
      ctx.stroke();
    }

    // Expressions
    this.drawInfluencerExpression(ctx, pose, time);

    // Microscopic 1mm green sprout sticking onto her cheek/forehead!
    if (pose === 'seed_sniped') {
      this.drawMicroSprout(ctx, 11, 3, time);
    }

    // Bonked impact star & forehead bump!
    if (pose === 'bonked') {
      drawGooseEggBump(ctx, 7, -17, time, 0.78);
      drawImpactStarburst(ctx, -17, -18, 12.5, 5.5, 7, time * 1.4);
    }

    ctx.restore();
  }

  private drawDandelionAfro(ctx: CanvasRenderingContext2D, time: number): void {
    // Rising curling smoke puffs from blasted frizzy afro!
    for (let i = 0; i < 3; i++) {
      const u = (time * 0.95 + i * 0.34) % 1;
      const sx = Math.sin(time * 3.8 + i * 2.1) * 8 + (i - 1) * 9;
      const sy = -34 - u * 18;
      drawSmokePuff(ctx, sx, sy, 4 + u * 4, (1 - u) * 0.75, '#7f8491');
    }

    // Giant puffy dandelion-cloud frizz silhouette
    ctx.fillStyle = '#3c2d29';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    const puffs = 14;
    ctx.beginPath();
    for (let i = 0; i < puffs; i++) {
      const ang = (i * Math.PI * 2) / puffs;
      const cx = Math.cos(ang) * 23;
      const cy = -4 + Math.sin(ang) * 21;
      const r = i % 2 === 0 ? 11.5 : 9.2;
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // Solid inner cloud mass
    ctx.beginPath();
    ctx.ellipse(0, -4, 24, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ash/dust frizz highlights
    ctx.fillStyle = '#634d46';
    ctx.beginPath();
    ctx.arc(-11, -15, 7, 0, Math.PI * 2);
    ctx.arc(7, -18, 6, 0, Math.PI * 2);
    ctx.fill();

    // Stray zigzag frizz hairs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    for (const [fx, fy, dx, dy] of [
      [-28, -14, -7, -6],
      [27, -16, 7, -6],
      [-2, -31, 3, -7],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + dx * 0.5, fy + dy * 0.3 + 2);
      ctx.lineTo(fx + dx, fy + dy);
      ctx.stroke();
    }
  }

  private drawMicroSprout(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const sway = Math.sin(time * 8) * 0.14;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.55 + sway);

    // Subtle red comic highlight circle so players spot the hilarious 1mm sprout immediately!
    ctx.strokeStyle = 'rgba(255, 56, 92, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -6, 9.5, 0, Math.PI * 2);
    ctx.stroke();

    // Curved tiny stem
    ctx.strokeStyle = '#2d8a1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-1, -4, 0, -7);
    ctx.stroke();

    // Microscopic bright neon-green leaves
    ctx.fillStyle = '#73f244';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(-3.6, -7.8, 3.8, 2.1, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(3.6, -7.8, 3.8, 2.1, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  private drawInfluencerExpression(
    ctx: CanvasRenderingContext2D,
    pose: InfluencerPose,
    time: number
  ): void {
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (pose) {
      case 'idle': {
        // Left eye: glossy anime sparkle eye
        ctx.fillStyle = '#2d1c2e';
        ctx.beginPath();
        ctx.ellipse(-7.5, 0.5, 3.4, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(-8.5, -1, 1.4, 0, Math.PI * 2);
        ctx.fill();
        // Right eye: cute wink!
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(4, 1);
        ctx.quadraticCurveTo(8, -4.5, 11.5, 1);
        ctx.stroke();
        // Cute cat smile
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-5, 9);
        ctx.quadraticCurveTo(-2.5, 12.2, 0, 9.2);
        ctx.quadraticCurveTo(2.5, 12.2, 5, 9);
        ctx.stroke();
        break;
      }
      case 'phone_stolen': {
        // Pale blue horror shadow lines on upper forehead
        ctx.strokeStyle = 'rgba(72, 134, 214, 0.6)';
        ctx.lineWidth = 1.6;
        for (const lx of [-10, -5, 0, 5, 10]) {
          ctx.beginPath();
          ctx.moveTo(lx, -14);
          ctx.lineTo(lx, -6);
          ctx.stroke();
        }
        ctx.strokeStyle = INK;

        // Horrified trembling wide white eyes with pinpoint pupils
        const j = Math.sin(time * 42) * 0.7;
        ctx.lineWidth = 2.2;
        for (const ex of [-7.5, 7.5]) {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.ellipse(ex, 0.5, 4.8, 5.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(ex + j, 0.8, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
        // Huge horrified screaming mouth
        ctx.fillStyle = '#8b1e3f';
        ctx.beginPath();
        ctx.moveTo(-9, 7.5);
        ctx.lineTo(9, 7.5);
        ctx.lineTo(7, 17.5);
        ctx.lineTo(-7, 17.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.fillRect(-6.5, 8.2, 13, 2.5);
        ctx.fillStyle = '#ff7b9c';
        ctx.beginPath();
        ctx.ellipse(0, 15.2, 4.5, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'seed_sniped': {
        // Stunned deadpan dot eyes
        ctx.lineWidth = 2;
        for (const ex of [-7.5, 7.5]) {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(ex, 1, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(ex, 1, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
        // Quivering tiny wavy line mouth
        ctx.beginPath();
        ctx.moveTo(-5, 11);
        ctx.quadraticCurveTo(-2.5, 9.5, 0, 11);
        ctx.quadraticCurveTo(2.5, 12.5, 5, 11);
        ctx.stroke();
        break;
      }
      case 'bonked': {
        // Startled pinched > < eyes
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-11, -3);
        ctx.lineTo(-4.5, 0.5);
        ctx.lineTo(-11, 4);
        ctx.moveTo(11, -3);
        ctx.lineTo(4.5, 0.5);
        ctx.lineTo(11, 4);
        ctx.stroke();
        // Grimacing teeth box
        ctx.fillStyle = '#fff';
        ctx.lineWidth = 2;
        traceRoundedRect(ctx, -6, 8.5, 12, 5.5, 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-6, 11.2);
        ctx.lineTo(6, 11.2);
        ctx.stroke();
        break;
      }
      case 'mud_splashed': {
        // Wide mortified pupils + tiny clenched frown
        ctx.lineWidth = 2;
        for (const ex of [-7.5, 7.5]) {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.ellipse(ex, 0.5, 4.4, 4.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(ex, 1, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-6, 12.5);
        ctx.quadraticCurveTo(0, 8.5, 6, 12.5);
        ctx.stroke();
        break;
      }
      case 'viral_hype': {
        // Star-filled sparkling anime eyes!
        drawFourPointStar(ctx, -7.5, 0.5, 5.8, 2.2, '#ffe047', INK, 1.4);
        drawFourPointStar(ctx, 7.5, 0.5, 5.8, 2.2, '#ffe047', INK, 1.4);
        // Ecstatic wide open laugh mouth
        ctx.fillStyle = '#e03165';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8, 7.5);
        ctx.lineTo(8, 7.5);
        ctx.arc(0, 7.5, 8, 0, Math.PI, false);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff99bb';
        ctx.beginPath();
        ctx.ellipse(0, 12.5, 4.4, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
  }

  private drawWaterfallTears(ctx: CanvasRenderingContext2D, time: number): void {
    // Classic anime twin waterfall tear streams (滝涙) blasting leftward toward Kaba-taro!
    ctx.save();
    for (const [ex, ey, spreadY] of [
      [-8, -67, 0],
      [7, -67, 10],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(ex, ey - 3);
      ctx.bezierCurveTo(
        ex - 36,
        ey - 10 + spreadY * 0.4,
        ex - 78,
        ey - 2 + spreadY,
        ex - 110,
        ey + 36 + spreadY
      );
      ctx.lineTo(ex - 96, ey + 42 + spreadY);
      ctx.bezierCurveTo(
        ex - 70,
        ey + 10 + spreadY,
        ex - 34,
        ey + 4 + spreadY * 0.4,
        ex,
        ey + 5
      );
      ctx.closePath();

      const tg = ctx.createLinearGradient(ex, ey, ex - 110, ey + 40);
      tg.addColorStop(0, '#9be7ff');
      tg.addColorStop(0.5, '#42b8ff');
      tg.addColorStop(1, 'rgba(66, 184, 255, 0.25)');
      ctx.fillStyle = tg;
      ctx.fill();
      ctx.strokeStyle = '#1b6ca8';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Animated scrolling white foam streaks inside the waterfall
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 9]);
      ctx.lineDashOffset = time * 130;
      ctx.beginPath();
      ctx.moveTo(ex - 4, ey + 1);
      ctx.bezierCurveTo(
        ex - 36,
        ey - 3 + spreadY * 0.4,
        ex - 74,
        ey + 4 + spreadY,
        ex - 102,
        ey + 38 + spreadY
      );
      ctx.stroke();
      ctx.restore();
    }

    // Splashing tear droplets at the end of the streams
    for (let i = 0; i < 4; i++) {
      const phase = (time * 3.2 + i * 0.25) % 1;
      const dx = -104 - Math.cos(i * 1.4) * (4 + phase * 14);
      const dy = -28 + Math.sin(i * 2.1) * (4 + phase * 12);
      ctx.fillStyle = `rgba(145, 232, 255, ${(1 - phase).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.2 * (1 - phase * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBanCensorBar(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    const w = 78;
    const h = 21;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.08);

    // Hard shadow
    ctx.fillStyle = 'rgba(24, 28, 40, 0.45)';
    ctx.fillRect(-w / 2 + 2.5, -h / 2 + 2.5, w, h);

    // Yellow hazard background
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(-w / 2, -h / 2, w, h);

    // Diagonal black caution stripes clipped to bar
    ctx.save();
    ctx.beginPath();
    ctx.rect(-w / 2, -h / 2, w, h);
    ctx.clip();
    ctx.fillStyle = INK;
    for (let sx = -w / 2 - 12; sx < w / 2 + 12; sx += 11) {
      ctx.beginPath();
      ctx.moveTo(sx, h / 2);
      ctx.lineTo(sx + 5, h / 2);
      ctx.lineTo(sx + 13, -h / 2);
      ctx.lineTo(sx + 8, -h / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Solid black label center box
    ctx.fillStyle = INK;
    ctx.fillRect(-w / 2 + 7, -h / 2 + 2.5, w - 14, h - 5);

    // Crisp outer ink frame
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-w / 2, -h / 2, w, h);

    // Vector warning triangle + bold "BAN危機"
    drawWarningTriangle(ctx, -23, 0, 11);
    ctx.fillStyle = '#ffd43b';
    ctx.font = `900 10.5px ${COMIC_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('BAN危機', -15, 0.5);

    ctx.restore();
  }

  private drawViralHypeFx(ctx: CanvasRenderingContext2D, time: number): void {
    // Periodic camera shutter flashes!
    const flashSpots: ReadonlyArray<{ x: number; y: number; phase: number }> = [
      { x: -34, y: -96, phase: 0 },
      { x: 32, y: -88, phase: 1.7 },
      { x: 26, y: -40, phase: 3.1 },
    ];
    for (const spot of flashSpots) {
      const wave = Math.sin(time * 9 + spot.phase);
      if (wave > 0.35) {
        const s = (wave - 0.35) / 0.65;
        drawFourPointStar(
          ctx,
          spot.x,
          spot.y,
          12 * s + 2,
          2.6 * s + 1,
          '#ffffff',
          '#7ef2ff',
          1.4
        );
      }
    }

    // Floating hearts & stars rising around her
    for (let i = 0; i < 4; i++) {
      const u = (time * 0.85 + i * 0.25) % 1;
      const hx = (i % 2 === 0 ? -1 : 1) * (20 + Math.sin(u * Math.PI * 2 + i) * 7);
      const hy = -58 - u * 48;
      ctx.save();
      ctx.globalAlpha = 1 - u * 0.8;
      if (i % 2 === 0) {
        drawHeart(ctx, hx, hy, 5.5, '#ff5c8a');
      } else {
        drawFourPointStar(ctx, hx, hy, 5.5, 2.2, '#ffd23f', INK, 1.2);
      }
      ctx.restore();
    }
  }

  private drawLiveBadge(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    pose: InfluencerPose,
    viewerCountK: number,
    time: number
  ): void {
    const isStolen = pose === 'phone_stolen';
    const isHype = pose === 'viral_hype';
    const isMud = pose === 'mud_splashed';
    const displayCount = isStolen && viewerCountK < 99.9 ? 99.9 : viewerCountK;
    const countText = `${displayCount.toFixed(1)}K`;

    const padRight = isStolen ? 16 : 6;
    ctx.save();
    ctx.font = `900 10.5px ${COMIC_FONT}`;
    const textW = ctx.measureText(countText).width;
    const badgeW = 19 + textW + padRight;
    const badgeH = 18;
    const x = cx - badgeW * 0.5;
    const y = cy - badgeH * 0.5;

    // Hard offset drop shadow
    ctx.fillStyle = INK;
    traceRoundedRect(ctx, x + 2, y + 2, badgeW, badgeH, 9);
    ctx.fill();

    // Pill background
    ctx.fillStyle = isStolen ? '#3b0b18' : isMud ? '#3a2d24' : '#181c28';
    traceRoundedRect(ctx, x, y, badgeW, badgeH, 9);
    ctx.fill();

    // Pill border (flashing crimson / rainbow / crisp white)
    if (isHype) {
      ctx.strokeStyle = `hsl(${(time * 220) % 360}, 95%, 65%)`;
      ctx.lineWidth = 2.4;
    } else if (isStolen) {
      ctx.strokeStyle = Math.sin(time * 18) > 0 ? '#ff3b5c' : '#ffe047';
      ctx.lineWidth = 2.4;
    } else {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
    }
    ctx.stroke();

    // Pulsing vector red live dot
    const dotPulse = 0.65 + Math.sin(time * 8) * 0.35;
    ctx.fillStyle = isMud ? `rgba(180, 120, 70, ${dotPulse.toFixed(2)})` : `rgba(255, 45, 70, ${dotPulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x + 9.5, cy, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Viewer counter text
    ctx.fillStyle = isStolen ? '#ffe047' : '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(countText, x + 16, cy + 0.5);

    // Crisp vector flame icon when skyrocketing on phone_stolen!
    if (isStolen) {
      drawVectorFlame(ctx, x + badgeW - 9, cy + 4.5, 0.42, time, 1.2);
    }

    ctx.restore();
  }

  private drawFeverAura(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    time: number
  ): void {
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r);
    const alpha = 0.16 + Math.sin(time * 8) * 0.08;
    g.addColorStop(0, `rgba(255, 224, 71, ${alpha.toFixed(2)})`);
    g.addColorStop(1, 'rgba(255, 224, 71, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawSpeechBubble(
    ctx: CanvasRenderingContext2D,
    viewportWidth: number,
    anchorX: number,
    bottomY: number,
    rawText: string,
    isPortrait: boolean,
    time: number,
    phase: number
  ): void {
    ctx.save();

    const fontSize = isPortrait ? 11.5 : 12.5;
    const lineHeight = fontSize * 1.28;
    const padX = isPortrait ? 9 : 11;
    const padY = isPortrait ? 6 : 7;
    const maxTextW = Math.min(isPortrait ? 148 : 200, Math.max(84, viewportWidth - 40));

    ctx.font = `900 ${fontSize}px ${COMIC_FONT}`;
    const lines = wrapTextTwoLines(ctx, rawText, maxTextW);
    if (lines.length === 0) {
      ctx.restore();
      return;
    }

    let maxMeasuredW = 0;
    for (const line of lines) {
      const w = ctx.measureText(line).width;
      if (w > maxMeasuredW) maxMeasuredW = w;
    }

    const bubbleW = Math.max(48, Math.ceil(maxMeasuredW + padX * 2));
    const bubbleH = Math.ceil(lines.length * lineHeight + padY * 2);
    const tailH = 9;
    const floatY = Math.sin(time * 5 + phase) * 1.5;

    // Strictly clamp horizontally within [8, viewportWidth - 8] (leaving room for hard 3px shadow)
    const minLeft = 8;
    const maxLeft = Math.max(minLeft, viewportWidth - 8 - bubbleW - 3);
    const bubbleX = clamp(anchorX - bubbleW * 0.5, minLeft, maxLeft);
    const bubbleY = Math.max(8, bottomY - tailH - bubbleH + floatY);

    // Clamp pointer tail along straight bottom edge so it never detaches from bubble
    const tailTipX = clamp(anchorX, bubbleX + 12, bubbleX + bubbleW - 12);
    const tailBaseL = clamp(tailTipX - 6.5, bubbleX + 9, bubbleX + bubbleW - 22);
    const tailBaseR = clamp(tailBaseL + 13, bubbleX + 22, bubbleX + bubbleW - 9);
    const bBottom = bubbleY + bubbleH;
    const radius = 11;

    const traceBubble = (ox: number, oy: number) => {
      const x = bubbleX + ox;
      const y = bubbleY + oy;
      const b = bBottom + oy;
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + bubbleW - radius, y);
      ctx.quadraticCurveTo(x + bubbleW, y, x + bubbleW, y + radius);
      ctx.lineTo(x + bubbleW, b - radius);
      ctx.quadraticCurveTo(x + bubbleW, b, x + bubbleW - radius, b);
      ctx.lineTo(tailBaseR + ox, b);
      ctx.lineTo(tailTipX + ox, b + tailH);
      ctx.lineTo(tailBaseL + ox, b);
      ctx.lineTo(x + radius, b);
      ctx.quadraticCurveTo(x, b, x, b - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    };

    // Crisp hard comic drop shadow
    ctx.fillStyle = INK;
    traceBubble(3, 3);
    ctx.fill();

    // Solid white comic speech bubble with thick sumi-ink outline
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    traceBubble(0, 0);
    ctx.fill();
    ctx.stroke();

    // Centered bold text
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textCenterX = bubbleX + bubbleW * 0.5;
    for (let i = 0; i < lines.length; i++) {
      const lineY = bubbleY + padY + lineHeight * (i + 0.5);
      ctx.fillText(lines[i], textCenterX, lineY + 0.5);
    }

    ctx.restore();
  }
}
