import type { ItemDefinition, ItemId } from '../types';

export const ALL_ITEM_IDS: ItemId[] = [
  'tiny_seed',
  'watermelon',
  'cabbage',
  'pumpkin',
  'wasabi',
  'lemon',
  'toothbrush',
  'smartphone',
  'rock',
  'onigiri',
  'balloon',
  'golden_melon',
];

export const ITEM_CATALOG: Record<ItemId, ItemDefinition> = {
  tiny_seed: {
    id: 'tiny_seed',
    emoji: '🌱',
    radius: 22,
    weight: 0.25,
    baseScore: 50,
    satisfactionDelta: 2,
    bloodSweatDelta: 18,
    isTrap: false,
    reactionMood: 'tiny_seed_stare',
    sfxKey: 'chin',
    accentColor: '#56c449',
  },
  watermelon: {
    id: 'watermelon',
    emoji: '🍉',
    radius: 30,
    weight: 1.15,
    baseScore: 250,
    satisfactionDelta: 18,
    bloodSweatDelta: -6,
    isTrap: false,
    reactionMood: 'chewing_happy',
    sfxKey: 'chomp',
    accentColor: '#ff4d6d',
  },
  cabbage: {
    id: 'cabbage',
    emoji: '🥬',
    radius: 27,
    weight: 0.85,
    baseScore: 160,
    satisfactionDelta: 12,
    bloodSweatDelta: -4,
    isTrap: false,
    reactionMood: 'chewing_happy',
    sfxKey: 'chomp',
    accentColor: '#70c167',
  },
  pumpkin: {
    id: 'pumpkin',
    emoji: '🎃',
    radius: 29,
    weight: 1.3,
    baseScore: 220,
    satisfactionDelta: 16,
    bloodSweatDelta: -5,
    isTrap: false,
    reactionMood: 'chewing_happy',
    sfxKey: 'chomp',
    accentColor: '#ff8c24',
  },
  wasabi: {
    id: 'wasabi',
    emoji: '🟢',
    radius: 23,
    weight: 0.5,
    baseScore: -120,
    satisfactionDelta: -14,
    bloodSweatDelta: 32,
    isTrap: true,
    reactionMood: 'spicy_fire',
    sfxKey: 'fire',
    accentColor: '#73e628',
  },
  lemon: {
    id: 'lemon',
    emoji: '🍋',
    radius: 23,
    weight: 0.65,
    baseScore: -80,
    satisfactionDelta: -10,
    bloodSweatDelta: 16,
    isTrap: true,
    reactionMood: 'sour_pucker',
    sfxKey: 'sour',
    accentColor: '#ffe135',
  },
  toothbrush: {
    id: 'toothbrush',
    emoji: '🪥',
    radius: 26,
    weight: 0.55,
    baseScore: 200,
    satisfactionDelta: 15,
    bloodSweatDelta: -22,
    isTrap: false,
    reactionMood: 'shoujo_sparkle',
    sfxKey: 'sparkle',
    accentColor: '#57d5f5',
  },
  smartphone: {
    id: 'smartphone',
    emoji: '📱',
    radius: 25,
    weight: 0.7,
    baseScore: -150,
    satisfactionDelta: -16,
    bloodSweatDelta: 25,
    isTrap: true,
    reactionMood: 'phone_burp',
    sfxKey: 'phone_panic',
    accentColor: '#2f3542',
  },
  rock: {
    id: 'rock',
    emoji: '🪨',
    radius: 28,
    weight: 2.1,
    baseScore: -200,
    satisfactionDelta: -18,
    bloodSweatDelta: 22,
    isTrap: true,
    reactionMood: 'rock_bonk',
    sfxKey: 'bonk',
    accentColor: '#8a9099',
  },
  onigiri: {
    id: 'onigiri',
    emoji: '🍙',
    radius: 25,
    weight: 0.7,
    baseScore: 190,
    satisfactionDelta: 14,
    bloodSweatDelta: -14,
    isTrap: false,
    reactionMood: 'chewing_happy',
    sfxKey: 'chomp',
    accentColor: '#f4f1ea',
  },
  balloon: {
    id: 'balloon',
    emoji: '🎈',
    radius: 29,
    weight: 0.2,
    baseScore: -110,
    satisfactionDelta: -12,
    bloodSweatDelta: 20,
    isTrap: true,
    reactionMood: 'balloon_shock',
    sfxKey: 'pop',
    accentColor: '#e94560',
  },
  golden_melon: {
    id: 'golden_melon',
    emoji: '👑',
    radius: 30,
    weight: 1.1,
    baseScore: 600,
    satisfactionDelta: 30,
    bloodSweatDelta: -35,
    isTrap: false,
    reactionMood: 'shoujo_sparkle',
    sfxKey: 'fever',
    accentColor: '#ffd43b',
  },
};

const INK = '#231f24';

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string,
  stroke = INK,
  lineWidth = 1.2
): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * rad;
    const py = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawTinySeed(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  // Magnifying glass handle protruding bottom-right
  ctx.save();
  ctx.translate(r * 0.45, r * 0.45);
  ctx.rotate(Math.PI / 4);
  traceRoundedRect(ctx, r * 0.05, -r * 0.14, r * 0.56, r * 0.28, r * 0.12);
  ctx.fillStyle = '#c26e3c';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke();
  // Grip highlight
  ctx.fillStyle = '#e39a68';
  traceRoundedRect(ctx, r * 0.14, -r * 0.08, r * 0.34, r * 0.08, r * 0.04);
  ctx.fill();
  ctx.restore();

  // Giant comic callout magnifying circle
  const glassR = r * 0.78;
  const lensGrad = ctx.createRadialGradient(-r * 0.22, -r * 0.24, r * 0.08, 0, 0, glassR);
  lensGrad.addColorStop(0, '#ffffff');
  lensGrad.addColorStop(0.65, '#eefbe8');
  lensGrad.addColorStop(1, '#c7ecc2');

  ctx.beginPath();
  ctx.arc(0, 0, glassR, 0, Math.PI * 2);
  ctx.fillStyle = lensGrad;
  ctx.fill();

  // Dashed outer callout ring
  ctx.save();
  ctx.setLineDash([Math.max(3, r * 0.17), Math.max(2, r * 0.11)]);
  ctx.strokeStyle = '#d9381e';
  ctx.lineWidth = lw * 0.95;
  ctx.beginPath();
  ctx.arc(0, 0, glassR + lw * 0.9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Crisp ink lens rim
  ctx.beginPath();
  ctx.arc(0, 0, glassR, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 1.1;
  ctx.stroke();

  // Inner metallic sheen arc
  ctx.beginPath();
  ctx.arc(0, 0, glassR * 0.76, -Math.PI * 0.88, -Math.PI * 0.45);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = Math.max(1.8, r * 0.11);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Subtle crosshair targeting the microscopic sprout
  ctx.save();
  ctx.strokeStyle = 'rgba(217, 56, 30, 0.45)';
  ctx.lineWidth = Math.max(1, r * 0.04);
  ctx.beginPath();
  ctx.moveTo(-r * 0.45, r * 0.08);
  ctx.lineTo(-r * 0.18, r * 0.08);
  ctx.moveTo(r * 0.18, r * 0.08);
  ctx.lineTo(r * 0.45, r * 0.08);
  ctx.moveTo(0, -r * 0.34);
  ctx.lineTo(0, -r * 0.12);
  ctx.stroke();
  ctx.restore();

  // Comically minuscule seed & ~2px green sprout right at center!
  const seedDotR = Math.max(1.4, r * 0.055);
  ctx.beginPath();
  ctx.ellipse(0, r * 0.14, seedDotR * 1.35, seedDotR * 0.95, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7c5333';
  ctx.fill();

  const stemH = Math.max(2.2, r * 0.13);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.12);
  ctx.quadraticCurveTo(r * 0.02, r * 0.05, 0, r * 0.12 - stemH);
  ctx.strokeStyle = '#2d9e27';
  ctx.lineWidth = Math.max(1.4, r * 0.05);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Tiny twin sprout leaves
  const leafR = Math.max(1.6, r * 0.075);
  ctx.fillStyle = '#5ee846';
  ctx.beginPath();
  ctx.ellipse(-leafR * 0.9, r * 0.12 - stemH, leafR, leafR * 0.55, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(leafR * 0.9, r * 0.12 - stemH, leafR, leafR * 0.55, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Crisp "1mm" comic badge pill at bottom-ish center
  const badgeW = r * 0.98;
  const badgeH = r * 0.44;
  const badgeY = r * 0.3;
  traceRoundedRect(ctx, -badgeW / 2, badgeY, badgeW, badgeH, badgeH / 2);
  ctx.fillStyle = '#ffdf2b';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.3, lw * 0.8);
  ctx.stroke();

  ctx.fillStyle = '#c81e1e';
  ctx.font = `900 ${Math.max(8, Math.round(r * 0.34))}px "Arial Black", "Hiragino Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1mm', 0, badgeY + badgeH / 2 + 0.5);
}

function drawWatermelon(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  // Dramatic tilted juicy wedge — clearly distinct from the round balloon!
  ctx.save();
  ctx.rotate(-0.22);
  ctx.translate(0, -r * 0.12);

  // Outer dark green rind crescent
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0.06 * Math.PI, 0.94 * Math.PI);
  ctx.closePath();
  const rindGrad = ctx.createRadialGradient(0, 0, r * 0.72, 0, 0, r * 0.98);
  rindGrad.addColorStop(0, '#5ad45d');
  rindGrad.addColorStop(0.55, '#1e8a36');
  rindGrad.addColorStop(1, '#125c22');
  ctx.fillStyle = rindGrad;
  ctx.fill();

  // Darker rind stripes along bottom edge
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#0e4519';
  ctx.lineWidth = Math.max(2, r * 0.11);
  for (let i = -3; i <= 3; i++) {
    const sx = i * r * 0.28;
    ctx.beginPath();
    ctx.moveTo(sx, r * 0.65);
    ctx.quadraticCurveTo(sx + r * 0.06, r * 0.84, sx - r * 0.02, r * 1.02);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp white pith ring
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.8, 0.05 * Math.PI, 0.95 * Math.PI);
  ctx.closePath();
  ctx.fillStyle = '#f5fbe7';
  ctx.fill();

  // Lush crimson-pink flesh
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0.04 * Math.PI, 0.96 * Math.PI);
  ctx.closePath();
  const fleshGrad = ctx.createLinearGradient(0, 0, 0, r * 0.75);
  fleshGrad.addColorStop(0, '#ff6d83');
  fleshGrad.addColorStop(0.5, '#ff3556');
  fleshGrad.addColorStop(1, '#d9163a');
  ctx.fillStyle = fleshGrad;
  ctx.fill();

  // Juicy specular streak
  ctx.beginPath();
  ctx.moveTo(-r * 0.56, r * 0.14);
  ctx.lineTo(-r * 0.18, r * 0.14);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.lineWidth = Math.max(2, r * 0.1);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Cute teardrop watermelon seeds
  const seeds: Array<[number, number, number]> = [
    [-0.36, 0.34, -0.35],
    [-0.13, 0.26, -0.1],
    [0.14, 0.28, 0.15],
    [0.37, 0.36, 0.35],
    [-0.22, 0.52, -0.18],
    [0.02, 0.54, 0],
    [0.24, 0.5, 0.2],
  ];
  ctx.fillStyle = '#241a1d';
  for (const [sx, sy, ang] of seeds) {
    ctx.save();
    ctx.translate(sx * r, sy * r);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.055, r * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Sumi-ink outer outline
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0.06 * Math.PI, 0.94 * Math.PI);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Floating juice droplet for extra mouth-watering punch
  ctx.beginPath();
  ctx.moveTo(r * 0.68, -r * 0.16);
  ctx.quadraticCurveTo(r * 0.84, -r * 0.02, r * 0.72, r * 0.08);
  ctx.quadraticCurveTo(r * 0.6, 0.0, r * 0.68, -r * 0.16);
  ctx.fillStyle = '#ff4766';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.2, lw * 0.65);
  ctx.stroke();

  ctx.restore();
}

function drawCabbage(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  // Back curly outer leaves
  const outerLeafColors = ['#4ea843', '#60bd53', '#429639'];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.44, r * 0.56, r * 0.44, 0, 0, Math.PI * 2);
    ctx.fillStyle = outerLeafColors[i % outerLeafColors.length];
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.95;
    ctx.stroke();
    ctx.restore();
  }

  // Main plump inner matcha ball
  const coreGrad = ctx.createRadialGradient(-r * 0.22, -r * 0.26, r * 0.1, 0, 0, r * 0.76);
  coreGrad.addColorStop(0, '#eefcbe');
  coreGrad.addColorStop(0.45, '#b6e676');
  coreGrad.addColorStop(1, '#68bd4d');
  ctx.beginPath();
  ctx.arc(0, r * 0.02, r * 0.7, 0, Math.PI * 2);
  ctx.fillStyle = coreGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Layered cabbage leaf arcs & crisp pale veins
  ctx.strokeStyle = '#edf8c8';
  ctx.lineWidth = Math.max(1.6, r * 0.09);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-r * 0.14, r * 0.16, r * 0.46, -Math.PI * 0.95, -Math.PI * 0.1);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(r * 0.22, r * 0.14, r * 0.42, -Math.PI * 0.9, -Math.PI * 0.05);
  ctx.stroke();

  ctx.strokeStyle = '#2d6e26';
  ctx.lineWidth = Math.max(1.2, lw * 0.6);
  ctx.beginPath();
  ctx.arc(0, r * 0.18, r * 0.4, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, r * 0.56);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r * 0.28, -r * 0.18);
  ctx.moveTo(0, r * 0.56);
  ctx.quadraticCurveTo(r * 0.2, r * 0.14, r * 0.28, -r * 0.22);
  ctx.strokeStyle = '#f6ffda';
  ctx.lineWidth = Math.max(1.5, r * 0.075);
  ctx.stroke();

  // Fresh specular dewdrop
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, -r * 0.24, r * 0.15, r * 0.08, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fill();
}

function drawPumpkin(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  // Curly green kabocha vine tendril
  ctx.beginPath();
  ctx.moveTo(r * 0.08, -r * 0.62);
  ctx.bezierCurveTo(r * 0.42, -r * 0.98, r * 0.68, -r * 0.58, r * 0.46, -r * 0.42);
  ctx.strokeStyle = '#3c8f2f';
  ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Sturdy woody stem
  ctx.beginPath();
  ctx.moveTo(-r * 0.12, -r * 0.48);
  ctx.quadraticCurveTo(-r * 0.1, -r * 0.86, r * 0.06, -r * 0.92);
  ctx.lineTo(r * 0.2, -r * 0.84);
  ctx.quadraticCurveTo(r * 0.12, -r * 0.68, r * 0.14, -r * 0.48);
  ctx.closePath();
  ctx.fillStyle = '#5c4b23';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Side outer ribs
  const ribGrad = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.72);
  ribGrad.addColorStop(0, '#ffae34');
  ribGrad.addColorStop(0.55, '#f26f13');
  ribGrad.addColorStop(1, '#b84208');

  ctx.fillStyle = ribGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;

  ctx.beginPath();
  ctx.ellipse(-r * 0.44, r * 0.12, r * 0.46, r * 0.62, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(r * 0.44, r * 0.12, r * 0.46, r * 0.62, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner mid ribs
  const midGrad = ctx.createLinearGradient(0, -r * 0.54, 0, r * 0.75);
  midGrad.addColorStop(0, '#ffc857');
  midGrad.addColorStop(0.5, '#ff811c');
  midGrad.addColorStop(1, '#cf4d0a');

  ctx.fillStyle = midGrad;
  ctx.beginPath();
  ctx.ellipse(-r * 0.22, r * 0.14, r * 0.34, r * 0.65, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(r * 0.22, r * 0.14, r * 0.34, r * 0.65, 0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Center plump rib
  const centerGrad = ctx.createRadialGradient(-r * 0.08, -r * 0.12, r * 0.08, 0, r * 0.15, r * 0.68);
  centerGrad.addColorStop(0, '#ffe082');
  centerGrad.addColorStop(0.42, '#ff9824');
  centerGrad.addColorStop(1, '#d9570b');
  ctx.beginPath();
  ctx.ellipse(0, r * 0.16, r * 0.28, r * 0.66, 0, 0, Math.PI * 2);
  ctx.fillStyle = centerGrad;
  ctx.fill();
  ctx.stroke();

  // Glossy specular shine
  ctx.beginPath();
  ctx.ellipse(-r * 0.12, -r * 0.16, r * 0.11, r * 0.24, 0.12, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-r * 0.52, -r * 0.1, r * 0.08, r * 0.16, 0.28, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.fill();
}

function drawWasabi(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  // Cute wavy fiery comic heat lines around peak!
  ctx.strokeStyle = '#ff411c';
  ctx.lineWidth = Math.max(1.6, r * 0.085);
  ctx.lineCap = 'round';
  const waveXs = [-0.46, 0, 0.46];
  for (let i = 0; i < waveXs.length; i++) {
    const wx = waveXs[i] * r;
    const baseY = i === 1 ? -r * 0.58 : -r * 0.36;
    ctx.beginPath();
    ctx.moveTo(wx, baseY);
    ctx.bezierCurveTo(wx - r * 0.12, baseY - r * 0.16, wx + r * 0.12, baseY - r * 0.28, wx, baseY - r * 0.4);
    ctx.stroke();
  }

  // Tiny dark soy-dish base platter for variety-show contrast
  ctx.beginPath();
  ctx.ellipse(0, r * 0.56, r * 0.78, r * 0.26, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#363b45';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Swirled bright neon-green wasabi mountain
  const wasabiGrad = ctx.createRadialGradient(-r * 0.18, -r * 0.08, r * 0.08, 0, r * 0.15, r * 0.85);
  wasabiGrad.addColorStop(0, '#dcff68');
  wasabiGrad.addColorStop(0.5, '#76e827');
  wasabiGrad.addColorStop(1, '#309614');

  ctx.beginPath();
  ctx.moveTo(-r * 0.62, r * 0.52);
  ctx.quadraticCurveTo(-r * 0.68, r * 0.1, -r * 0.34, -r * 0.02);
  ctx.quadraticCurveTo(-r * 0.44, -r * 0.32, -r * 0.12, -r * 0.38);
  ctx.quadraticCurveTo(0.06 * r, -r * 0.62, r * 0.18, -r * 0.46);
  ctx.quadraticCurveTo(r * 0.1, -r * 0.28, r * 0.3, -r * 0.14);
  ctx.quadraticCurveTo(r * 0.62, r * 0.0, r * 0.58, r * 0.32);
  ctx.quadraticCurveTo(r * 0.66, r * 0.5, r * 0.54, r * 0.56);
  ctx.quadraticCurveTo(0, r * 0.66, -r * 0.62, r * 0.52);
  ctx.closePath();
  ctx.fillStyle = wasabiGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Expressive swirl ridges
  ctx.strokeStyle = '#257011';
  ctx.lineWidth = Math.max(1.3, lw * 0.72);
  ctx.beginPath();
  ctx.moveTo(-r * 0.38, r * 0.32);
  ctx.quadraticCurveTo(0, r * 0.42, r * 0.38, r * 0.24);
  ctx.moveTo(-r * 0.24, r * 0.04);
  ctx.quadraticCurveTo(r * 0.06, r * 0.12, r * 0.26, -r * 0.04);
  ctx.stroke();

  // Neon highlight stipples (grated texture!)
  ctx.fillStyle = 'rgba(255, 255, 200, 0.78)';
  const specks: Array<[number, number]> = [
    [-0.22, 0.24],
    [-0.08, -0.14],
    [0.14, 0.16],
    [-0.18, 0.4],
    [0.02, 0.08],
    [0.06, -0.3],
    [0.32, 0.36],
  ];
  for (const [sx, sy] of specks) {
    ctx.beginPath();
    ctx.arc(sx * r, sy * r, Math.max(1.2, r * 0.045), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLemon(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  // Electric sour zigzag sparkles outside!
  ctx.strokeStyle = '#ff9800';
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const drawZap = (ox: number, oy: number, dir: number) => {
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + dir * r * 0.16, oy - r * 0.14);
    ctx.lineTo(ox + dir * r * 0.04, oy - r * 0.18);
    ctx.lineTo(ox + dir * r * 0.22, oy - r * 0.34);
    ctx.stroke();
  };
  drawZap(r * 0.56, -r * 0.34, 1);
  drawZap(-r * 0.58, r * 0.46, -1);

  ctx.save();
  ctx.rotate(-0.42);

  // Cute citrus leaf
  ctx.beginPath();
  ctx.moveTo(r * 0.52, -r * 0.18);
  ctx.quadraticCurveTo(r * 0.88, -r * 0.52, r * 0.94, -r * 0.12);
  ctx.quadraticCurveTo(r * 0.72, r * 0.02, r * 0.52, -r * 0.18);
  ctx.fillStyle = '#48b83d';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.9;
  ctx.stroke();

  // Iconic lemon silhouette with knobby ends
  ctx.beginPath();
  ctx.moveTo(-r * 0.9, 0);
  ctx.bezierCurveTo(-r * 0.84, -r * 0.26, -r * 0.62, -r * 0.58, 0, -r * 0.58);
  ctx.bezierCurveTo(r * 0.62, -r * 0.58, r * 0.84, -r * 0.26, r * 0.9, 0);
  ctx.bezierCurveTo(r * 0.84, r * 0.26, r * 0.62, r * 0.58, 0, r * 0.58);
  ctx.bezierCurveTo(-r * 0.62, r * 0.58, -r * 0.84, r * 0.26, -r * 0.9, 0);
  ctx.closePath();

  const lemGrad = ctx.createRadialGradient(-r * 0.22, -r * 0.24, r * 0.08, 0, r * 0.06, r * 0.9);
  lemGrad.addColorStop(0, '#fffb9e');
  lemGrad.addColorStop(0.45, '#ffe52b');
  lemGrad.addColorStop(1, '#e8ae00');
  ctx.fillStyle = lemGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Citrus dimple pores
  ctx.fillStyle = '#d49400';
  const dimples: Array<[number, number]> = [
    [0.24, 0.22],
    [0.42, 0.14],
    [0.12, 0.34],
    [-0.28, 0.26],
    [-0.44, 0.12],
    [0.32, -0.06],
    [-0.08, 0.22],
    [0.02, 0.42],
  ];
  for (const [dx, dy] of dimples) {
    ctx.beginPath();
    ctx.arc(dx * r, dy * r, Math.max(1.1, r * 0.042), 0, Math.PI * 2);
    ctx.fill();
  }

  // Big glossy crescent highlight
  ctx.beginPath();
  ctx.ellipse(-r * 0.18, -r * 0.24, r * 0.36, r * 0.12, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fill();

  ctx.restore();
}

function drawToothbrush(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  ctx.save();
  ctx.rotate(-0.62);

  // Oversized pastel zoo toothbrush handle
  const handleGrad = ctx.createLinearGradient(0, -r * 0.16, 0, r * 0.22);
  handleGrad.addColorStop(0, '#72e3ff');
  handleGrad.addColorStop(0.6, '#39b8e6');
  handleGrad.addColorStop(1, '#1e8bb8');
  traceRoundedRect(ctx, -r * 0.96, -r * 0.02, r * 1.9, r * 0.28, r * 0.14);
  ctx.fillStyle = handleGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Cute coral anti-slip grip stripes
  ctx.fillStyle = '#ff7d9b';
  for (let i = 0; i < 3; i++) {
    traceRoundedRect(ctx, -r * 0.68 + i * r * 0.22, r * 0.04, r * 0.12, r * 0.16, r * 0.05);
    ctx.fill();
  }

  // Chunky white bristle block on right end
  traceRoundedRect(ctx, r * 0.28, -r * 0.44, r * 0.58, r * 0.44, r * 0.08);
  ctx.fillStyle = '#f8fdff';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.9;
  ctx.stroke();

  // Bristle divider lines
  ctx.strokeStyle = '#9dd9ed';
  ctx.lineWidth = Math.max(1.1, r * 0.045);
  for (let i = 1; i <= 4; i++) {
    const bx = r * 0.28 + (r * 0.58 * i) / 5;
    ctx.beginPath();
    ctx.moveTo(bx, -r * 0.42);
    ctx.lineTo(bx, -r * 0.02);
    ctx.stroke();
  }

  // Swirling mint-cyan & white toothpaste ribbon
  ctx.beginPath();
  ctx.moveTo(r * 0.24, -r * 0.42);
  ctx.bezierCurveTo(r * 0.22, -r * 0.72, r * 0.64, -r * 0.74, r * 0.88, -r * 0.52);
  ctx.quadraticCurveTo(r * 0.98, -r * 0.44, r * 0.84, -r * 0.36);
  ctx.quadraticCurveTo(r * 0.55, -r * 0.3, r * 0.24, -r * 0.42);
  ctx.closePath();
  ctx.fillStyle = '#75f5df';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.85;
  ctx.stroke();

  // Glossy white toothpaste stripe
  ctx.beginPath();
  ctx.moveTo(r * 0.34, -r * 0.48);
  ctx.quadraticCurveTo(r * 0.58, -r * 0.64, r * 0.78, -r * 0.5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();

  // Foamy floating bubbles!
  const bubbles: Array<[number, number, number]> = [
    [-0.14, -0.58, 0.2],
    [-0.48, -0.26, 0.15],
    [0.54, -0.54, 0.14],
    [0.24, -0.78, 0.11],
  ];
  for (const [bx, by, br] of bubbles) {
    ctx.beginPath();
    ctx.arc(bx * r, by * r, br * r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(210, 250, 255, 0.9)';
    ctx.fill();
    ctx.strokeStyle = '#2596be';
    ctx.lineWidth = Math.max(1.2, lw * 0.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc((bx - br * 0.3) * r, (by - br * 0.3) * r, br * r * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}

function drawSmartphone(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  ctx.save();
  ctx.rotate(-0.14);

  const pw = r * 1.12;
  const ph = r * 1.72;

  // Glossy obsidian body
  traceRoundedRect(ctx, -pw / 2, -ph / 2, pw, ph, r * 0.22);
  ctx.fillStyle = '#1d2026';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 1.1;
  ctx.stroke();

  // Green zoo pond screen (parodying photo-1.jpg!)
  const sw = pw * 0.84;
  const sh = ph * 0.86;
  traceRoundedRect(ctx, -sw / 2, -sh / 2, sw, sh, r * 0.12);
  const screenGrad = ctx.createLinearGradient(0, -sh / 2, 0, sh / 2);
  screenGrad.addColorStop(0, '#4f6343');
  screenGrad.addColorStop(0.32, '#819152');
  screenGrad.addColorStop(0.7, '#647544');
  screenGrad.addColorStop(1, '#4a3d39');
  ctx.fillStyle = screenGrad;
  ctx.fill();

  // Mini boulders & tiny hippo snout silhouette on screen
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#6f786b';
  ctx.beginPath();
  ctx.arc(-sw * 0.28, -sh * 0.34, r * 0.24, 0, Math.PI * 2);
  ctx.arc(sw * 0.25, -sh * 0.32, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  // Cute mini pink-grey snout
  ctx.fillStyle = '#a38982';
  ctx.beginPath();
  ctx.ellipse(-sw * 0.08, sh * 0.14, sw * 0.42, sh * 0.24, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a4a8';
  ctx.beginPath();
  ctx.ellipse(sw * 0.12, sh * 0.18, sw * 0.24, sh * 0.1, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Brown zoo railing line
  ctx.strokeStyle = '#734a36';
  ctx.lineWidth = Math.max(2.2, r * 0.13);
  ctx.beginPath();
  ctx.moveTo(-sw * 0.6, sh * 0.28);
  ctx.lineTo(sw * 0.6, sh * 0.44);
  ctx.stroke();

  // Dynamic glass reflection diagonal slash
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.moveTo(-sw * 0.5, -sh * 0.48);
  ctx.lineTo(0, -sh * 0.48);
  ctx.lineTo(-sw * 0.5, sh * 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Dynamic Island notch
  traceRoundedRect(ctx, -r * 0.18, -sh / 2 + r * 0.06, r * 0.36, r * 0.1, r * 0.05);
  ctx.fillStyle = '#0f1014';
  ctx.fill();

  ctx.restore();

  // Floating viral "👍 6K" badge inspired by photo-1.jpg!
  const bw = r * 1.18;
  const bh = r * 0.48;
  const bx = r * 0.12;
  const by = -r * 0.58;
  traceRoundedRect(ctx, bx - bw / 2, by - bh / 2, bw, bh, bh / 2);
  ctx.fillStyle = '#ff3b5c';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.5, r * 0.07);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.max(8, Math.round(r * 0.3))}px "Arial Black", "Hiragino Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('👍6K', bx, by + 0.5);
}

function drawRock(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  // Heavy angular faceted zoo boulder
  ctx.beginPath();
  ctx.moveTo(-r * 0.78, r * 0.42);
  ctx.lineTo(-r * 0.86, -r * 0.18);
  ctx.lineTo(-r * 0.38, -r * 0.7);
  ctx.lineTo(r * 0.36, -r * 0.66);
  ctx.lineTo(r * 0.86, -r * 0.08);
  ctx.lineTo(r * 0.72, r * 0.58);
  ctx.lineTo(-r * 0.12, r * 0.76);
  ctx.closePath();
  ctx.fillStyle = '#7e8691';
  ctx.fill();

  // Top lighter bevel facet
  ctx.beginPath();
  ctx.moveTo(-r * 0.86, -r * 0.18);
  ctx.lineTo(-r * 0.38, -r * 0.7);
  ctx.lineTo(r * 0.36, -r * 0.66);
  ctx.lineTo(r * 0.24, -r * 0.1);
  ctx.lineTo(-r * 0.42, -r * 0.02);
  ctx.closePath();
  ctx.fillStyle = '#aeb6bf';
  ctx.fill();

  // Bottom-right dark shadow plane
  ctx.beginPath();
  ctx.moveTo(r * 0.24, -r * 0.1);
  ctx.lineTo(r * 0.86, -r * 0.08);
  ctx.lineTo(r * 0.72, r * 0.58);
  ctx.lineTo(-r * 0.12, r * 0.76);
  ctx.lineTo(r * 0.02, r * 0.18);
  ctx.closePath();
  ctx.fillStyle = '#575f69';
  ctx.fill();

  // Comic outer outline + inner facet cracks
  ctx.beginPath();
  ctx.moveTo(-r * 0.78, r * 0.42);
  ctx.lineTo(-r * 0.86, -r * 0.18);
  ctx.lineTo(-r * 0.38, -r * 0.7);
  ctx.lineTo(r * 0.36, -r * 0.66);
  ctx.lineTo(r * 0.86, -r * 0.08);
  ctx.lineTo(r * 0.72, r * 0.58);
  ctx.lineTo(-r * 0.12, r * 0.76);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 1.1;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.strokeStyle = '#3b414a';
  ctx.lineWidth = Math.max(1.2, lw * 0.6);
  ctx.beginPath();
  ctx.moveTo(-r * 0.42, -r * 0.02);
  ctx.lineTo(r * 0.24, -r * 0.1);
  ctx.lineTo(r * 0.02, r * 0.18);
  ctx.lineTo(-r * 0.12, r * 0.76);
  ctx.stroke();

  // Rock grain speckles
  ctx.fillStyle = '#404752';
  for (const [gx, gy] of [
    [-0.42, 0.34],
    [-0.24, 0.48],
    [0.42, 0.22],
    [0.24, 0.44],
    [-0.18, -0.32],
  ]) {
    ctx.beginPath();
    ctx.arc(gx * r, gy * r, Math.max(1.2, r * 0.045), 0, Math.PI * 2);
    ctx.fill();
  }

  // Glossy hard-rock edge shine
  ctx.beginPath();
  ctx.moveTo(-r * 0.62, -r * 0.22);
  ctx.lineTo(-r * 0.34, -r * 0.54);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = Math.max(1.8, r * 0.085);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Iconic manga anger vein (💢) in top-right!
  ctx.save();
  ctx.translate(r * 0.44, -r * 0.42);
  const vs = r * 0.18;
  ctx.strokeStyle = '#e62e2e';
  ctx.lineWidth = Math.max(1.8, r * 0.09);
  ctx.lineCap = 'round';
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx * vs * 0.32, cy * vs * 1.15);
    ctx.quadraticCurveTo(cx * vs * 0.25, cy * vs * 0.25, cx * vs * 1.15, cy * vs * 0.32);
    ctx.stroke();
  }
  ctx.restore();
}

function drawOnigiri(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  // Rounded plump Japanese triangle rice ball
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.76);
  ctx.bezierCurveTo(r * 0.38, -r * 0.76, r * 0.94, r * 0.18, r * 0.86, r * 0.54);
  ctx.bezierCurveTo(r * 0.78, r * 0.78, -r * 0.78, r * 0.78, -r * 0.86, r * 0.54);
  ctx.bezierCurveTo(-r * 0.94, r * 0.18, -r * 0.38, -r * 0.76, 0, -r * 0.76);
  ctx.closePath();

  const riceGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.24, r * 0.08, 0, r * 0.1, r * 0.96);
  riceGrad.addColorStop(0, '#ffffff');
  riceGrad.addColorStop(0.75, '#f6f2e8');
  riceGrad.addColorStop(1, '#dfd6c5');
  ctx.fillStyle = riceGrad;
  ctx.fill();

  // Crisp dark nori seaweed wrap clipped cleanly to bottom
  ctx.save();
  ctx.clip();
  traceRoundedRect(ctx, -r * 0.44, r * 0.14, r * 0.88, r * 0.68, r * 0.12);
  ctx.fillStyle = '#243025';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.75;
  ctx.stroke();
  // Subtle nori texture highlight
  ctx.fillStyle = 'rgba(130, 170, 120, 0.25)';
  ctx.fillRect(-r * 0.34, r * 0.22, r * 0.16, r * 0.42);
  ctx.restore();

  // Rice grain ovals
  ctx.fillStyle = 'rgba(215, 205, 190, 0.65)';
  for (const [rx, ry, ra] of [
    [-0.24, -0.22, 0.4],
    [0.24, -0.18, -0.35],
    [0.02, -0.44, 0.1],
    [-0.5, 0.22, -0.2],
    [0.5, 0.24, 0.25],
  ]) {
    ctx.save();
    ctx.translate(rx * r, ry * r);
    ctx.rotate(ra);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.085, r * 0.048, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Adorable rosy blush cheeks & tiny smile on rice!
  ctx.fillStyle = 'rgba(255, 145, 165, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, r * 0.02, r * 0.14, r * 0.08, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.34, r * 0.02, r * 0.14, r * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-r * 0.2, -r * 0.08, Math.max(1.5, r * 0.065), 0, Math.PI * 2);
  ctx.arc(r * 0.2, -r * 0.08, Math.max(1.5, r * 0.065), 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.3, r * 0.055);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -r * 0.08, r * 0.1, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  // Outer crisp sumi-ink outline
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.76);
  ctx.bezierCurveTo(r * 0.38, -r * 0.76, r * 0.94, r * 0.18, r * 0.86, r * 0.54);
  ctx.bezierCurveTo(r * 0.78, r * 0.78, -r * 0.78, r * 0.78, -r * 0.86, r * 0.54);
  ctx.bezierCurveTo(-r * 0.94, r * 0.18, -r * 0.38, -r * 0.76, 0, -r * 0.76);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke();
}

function drawBalloon(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  // Trailing curly string (dead giveaway upon closer look!)
  ctx.beginPath();
  ctx.moveTo(0, r * 0.62);
  ctx.bezierCurveTo(r * 0.24, r * 0.76, -r * 0.26, r * 0.88, r * 0.16, r * 1.02);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(2.6, lw * 1.25);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.2, lw * 0.55);
  ctx.stroke();

  // Tied rubber knot
  ctx.beginPath();
  ctx.moveTo(-r * 0.14, r * 0.64);
  ctx.lineTo(0, r * 0.44);
  ctx.lineTo(r * 0.14, r * 0.64);
  ctx.closePath();
  ctx.fillStyle = '#248f3d';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.85;
  ctx.stroke();

  // Deceptive watermelon-striped glossy balloon body
  const bx = 0;
  const by = -r * 0.14;
  ctx.beginPath();
  ctx.ellipse(bx, by, r * 0.74, r * 0.68, 0, 0, Math.PI * 2);
  const bGrad = ctx.createRadialGradient(-r * 0.26, by - r * 0.24, r * 0.08, bx, by, r * 0.82);
  bGrad.addColorStop(0, '#85f06e');
  bGrad.addColorStop(0.5, '#34b542');
  bGrad.addColorStop(1, '#146624');
  ctx.fillStyle = bGrad;
  ctx.fill();

  // Jagged watermelon stripes clipped inside rubber balloon
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#0f4719';
  ctx.lineWidth = Math.max(2.2, r * 0.12);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const offset of [-0.42, 0, 0.42]) {
    ctx.beginPath();
    ctx.moveTo(offset * r * 0.6, by - r * 0.72);
    ctx.lineTo(offset * r * 1.1 - r * 0.08, by - r * 0.34);
    ctx.lineTo(offset * r * 1.2 + r * 0.08, by);
    ctx.lineTo(offset * r * 1.0 - r * 0.06, by + r * 0.36);
    ctx.lineTo(offset * r * 0.6, by + r * 0.72);
    ctx.stroke();
  }
  // Tiny subtle crimson warning sheen at very bottom rim (hinting at trick!)
  ctx.fillStyle = 'rgba(255, 70, 95, 0.18)';
  ctx.fillRect(-r, by + r * 0.44, r * 2, r * 0.3);
  ctx.restore();

  // Extra glossy synthetic-rubber curved specular highlight!
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, by - r * 0.24, r * 0.22, r * 0.11, -0.58, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-r * 0.44, by - r * 0.02, r * 0.065, 0, Math.PI * 2);
  ctx.fill();

  // Sumi-ink outer outline
  ctx.beginPath();
  ctx.ellipse(bx, by, r * 0.74, r * 0.68, 0, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke();
}

function drawGoldenMelon(ctx: CanvasRenderingContext2D, r: number, lw: number): void {
  // Subtle golden radial halo behind crown melon
  const halo = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.08);
  halo.addColorStop(0, 'rgba(255, 232, 102, 0.65)');
  halo.addColorStop(1, 'rgba(255, 210, 40, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, r * 0.04, r * 1.08, 0, Math.PI * 2);
  ctx.fill();

  // Classic T-stem beneath crown
  ctx.strokeStyle = '#915c13';
  ctx.lineWidth = Math.max(2.4, r * 0.11);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.56);
  ctx.lineTo(0, -r * 0.78);
  ctx.moveTo(-r * 0.24, -r * 0.74);
  ctx.lineTo(r * 0.24, -r * 0.74);
  ctx.stroke();

  // Gleaming 24K golden musk melon sphere
  const melonR = r * 0.68;
  const melonY = r * 0.12;
  const goldGrad = ctx.createRadialGradient(-r * 0.22, melonY - r * 0.24, r * 0.06, 0, melonY, melonR);
  goldGrad.addColorStop(0, '#fff9b3');
  goldGrad.addColorStop(0.36, '#ffd43b');
  goldGrad.addColorStop(0.76, '#f59f00');
  goldGrad.addColorStop(1, '#c27100');

  ctx.beginPath();
  ctx.arc(0, melonY, melonR, 0, Math.PI * 2);
  ctx.fillStyle = goldGrad;
  ctx.fill();

  // Crisp raised crown-melon diamond mesh pattern clipped inside sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, melonY, melonR - 1, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 249, 204, 0.85)';
  ctx.lineWidth = Math.max(1.2, r * 0.055);
  const step = r * 0.34;
  for (let d = -r * 1.4; d <= r * 1.4; d += step) {
    ctx.beginPath();
    ctx.moveTo(d - r, melonY - r);
    ctx.lineTo(d + r, melonY + r);
    ctx.moveTo(d + r, melonY - r);
    ctx.lineTo(d - r, melonY + r);
    ctx.stroke();
  }
  // Specular metallic sheen
  ctx.beginPath();
  ctx.ellipse(-r * 0.24, melonY - r * 0.24, r * 0.24, r * 0.13, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, melonY, melonR, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke();

  // Tiny ornate royal crown perched jauntily on top!
  ctx.save();
  ctx.translate(r * 0.1, -r * 0.56);
  ctx.rotate(0.14);
  const cw = r * 0.68;
  const ch = r * 0.38;
  ctx.beginPath();
  ctx.moveTo(-cw / 2, ch / 2);
  ctx.lineTo(-cw / 2 - r * 0.06, -ch / 2);
  ctx.lineTo(-cw * 0.2, 0);
  ctx.lineTo(0, -ch * 0.72);
  ctx.lineTo(cw * 0.2, 0);
  ctx.lineTo(cw / 2 + r * 0.06, -ch / 2);
  ctx.lineTo(cw / 2, ch / 2);
  ctx.closePath();
  ctx.fillStyle = '#ffe03b';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.2, lw * 0.72);
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Crown ruby jewel
  ctx.beginPath();
  ctx.arc(0, ch * 0.14, Math.max(1.6, r * 0.075), 0, Math.PI * 2);
  ctx.fillStyle = '#ff2a5f';
  ctx.fill();
  ctx.restore();

  // Twinkling 4-point star sparkles
  drawFourPointStar(ctx, -r * 0.68, -r * 0.42, r * 0.22, r * 0.07, '#fff9a6', INK, Math.max(1, lw * 0.5));
  drawFourPointStar(ctx, r * 0.74, r * 0.04, r * 0.18, r * 0.055, '#ffffff', INK, Math.max(1, lw * 0.45));
}

export function drawItemIcon(
  ctx: CanvasRenderingContext2D,
  itemId: ItemId,
  x: number,
  y: number,
  radius: number,
  rotation = 0
): void {
  const r = Math.max(6, radius);
  const lw = Math.max(1.4, r * 0.088);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (itemId) {
    case 'tiny_seed':
      drawTinySeed(ctx, r, lw);
      break;
    case 'watermelon':
      drawWatermelon(ctx, r, lw);
      break;
    case 'cabbage':
      drawCabbage(ctx, r, lw);
      break;
    case 'pumpkin':
      drawPumpkin(ctx, r, lw);
      break;
    case 'wasabi':
      drawWasabi(ctx, r, lw);
      break;
    case 'lemon':
      drawLemon(ctx, r, lw);
      break;
    case 'toothbrush':
      drawToothbrush(ctx, r, lw);
      break;
    case 'smartphone':
      drawSmartphone(ctx, r, lw);
      break;
    case 'rock':
      drawRock(ctx, r, lw);
      break;
    case 'onigiri':
      drawOnigiri(ctx, r, lw);
      break;
    case 'balloon':
      drawBalloon(ctx, r, lw);
      break;
    case 'golden_melon':
      drawGoldenMelon(ctx, r, lw);
      break;
  }

  ctx.restore();
}
