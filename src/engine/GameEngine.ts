import { SoundEngine } from '../audio/SoundEngine';
import { GagEffects } from '../effects/GagEffects';
import { HippoRenderer } from '../hippo/HippoRenderer';
import { getReactionCopy, getUiText } from '../i18n/locales';
import { drawItemIcon, ITEM_CATALOG } from '../items/ItemCatalog';
import type {
  CravingType,
  GameMode,
  HippoMood,
  HippoRenderState,
  HudSnapshot,
  ItemDefinition,
  ItemId,
  Language,
  StageConfig,
  ThrownItem,
  TraySlot,
} from '../types';
import { HudController } from '../ui/HudController';
import { getEndlessConfig, getStageConfig, pickWeightedItemId, STAGES } from './stages';

const LOGICAL_W = 960;
const LOGICAL_H = 600;
const HEAD_X = 480;
const HEAD_Y = 285;
const TRAY_Y = 515;
const TRAY_W = 192;
const TRAY_H = 92;
const BELT_TOP_Y = 466;
const BELT_SPAN = 1140;
const STATIONARY_TRAY_X: readonly [number, number, number] = [215, 480, 745];
const GRAVITY = 1050;
const FEVER_DURATION_SEC = 8.0;
const TAIL_HAZARD_WINDOW_SEC = 1.6;
const SCRUB_WINDOW_SEC = 2.5;
const SAVE_KEY = 'kaba_taro_save_v1';

const ALL_MOODS: readonly HippoMood[] = [
  'idle',
  'mouth_open',
  'fake_closed',
  'chewing_happy',
  'tiny_seed_stare',
  'spicy_fire',
  'sour_pucker',
  'shoujo_sparkle',
  'phone_burp',
  'rock_bonk',
  'balloon_shock',
  'tail_propeller',
  'vacuum_inhale',
];
const VALID_MOOD_SET = new Set<string>(ALL_MOODS);

interface SaveData {
  highScore: number;
  unlockedMoods: HippoMood[];
}

interface DragState {
  slotIndex: number;
  originX: number;
  originY: number;
  startX: number;
  startY: number;
  currX: number;
  currY: number;
  moved: boolean;
  pointerId: number;
}

interface FloatingPop {
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export class GameEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly hippo: HippoRenderer;
  private readonly sound: SoundEngine;
  private readonly effects: GagEffects;
  private readonly hud: HudController;

  private dpr = 1;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private disposed = false;

  // Persistent save
  private highScore = 0;
  private unlockedMoods = new Set<HippoMood>(['idle']);

  // Session state
  private lang: Language = 'zh';
  private mode: GameMode = 'variety';
  private phase: HudSnapshot['phase'] = 'title';
  private stageNumber = 1;
  private stageConfig: StageConfig = getStageConfig(1);
  private elapsedModeSec = 0;
  private timeLeft = 60;
  private score = 0;
  private combo = 0;
  private satisfaction = 65;
  private bloodSweat = 10;
  private clearedNoticeShown = false;

  // Hippo mood & gags
  private mood: HippoMood = 'idle';
  private moodTimer = 0;
  private mouthOpenAmount = 0.45;
  private mouthCycleTimer = 1.6;
  private hasDirtyTeeth = false;
  private craving: CravingType = 'big_food';
  private cravingTimer = 12;
  private tinySeedStreak = 0;
  private vacuumBloodResetPending = false;
  private scrubTimer = 0;
  private scrubSfxCooldown = 0;

  // Fever
  private isFever = false;
  private feverTimeLeft = 0;

  // Tail propeller & umbrella
  private tailHazardCooldown = 14;
  private tailHazardActive = false;
  private tailHazardTimer = 0;
  private tailHazardProgress = 0;
  private umbrellaActive = false;
  private umbrellaVisualTimer = 0;

  // Copy shown in Variety Show telop & wipe
  private telopMain = '';
  private telopSub = '';
  private zookeeperLine = '';

  // Entities
  private nextUid = 1;
  private thrownItems: ThrownItem[] = [];
  private traySlots: TraySlot[] = [];
  private beltScroll = 0;
  private floatingPops: FloatingPop[] = [];
  private drag: DragState | null = null;
  private pendingTimeouts: number[] = [];

  // Visual clock
  private time = 0;
  private titleMoodTimer = 2.6;
  private lastHudPush = 0;

  // Bound event listeners
  private readonly onResizeBound = (): void => this.handleResize();
  private readonly onPointerDownBound = (e: PointerEvent): void => this.handlePointerDown(e);
  private readonly onPointerMoveBound = (e: PointerEvent): void => this.handlePointerMove(e);
  private readonly onPointerUpBound = (e: PointerEvent): void => this.handlePointerUp(e);
  private readonly onKeyDownBound = (e: KeyboardEvent): void => this.handleKeyDown(e);

  constructor(canvasEl: HTMLCanvasElement, uiRootEl: HTMLElement) {
    this.canvas = canvasEl;
    const context = canvasEl.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;

    this.hippo = new HippoRenderer();
    this.sound = new SoundEngine();
    this.effects = new GagEffects();

    this.loadSave();

    this.hud = new HudController(uiRootEl, canvasEl, {
      onStartGame: (mode, stageNumber) => this.startGame(mode, stageNumber),
      onReturnToTitle: () => this.returnToTitle(),
      onNextStage: () => this.nextStage(),
      onSelectLanguage: (lang) => this.setLanguage(lang),
      onToggleMute: () => this.toggleMute(),
      onTriggerUmbrella: () => this.triggerUmbrella(),
      onSandboxPickItem: (itemId) => this.sandboxLaunchItem(itemId),
      onCaptureMeme: () => this.captureMeme(),
    });

    this.applyCopyForMood('idle');
    this.initTrays();
    this.handleResize();
    this.bindEvents();
    this.pushHudSnapshot(true);

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  public destroy(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.clearPendingTimeouts();
    this.sound.stopBgm();
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    this.canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    window.removeEventListener('pointercancel', this.onPointerUpBound);
  }

  public handleResize(): void {
    this.dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const targetW = Math.round(LOGICAL_W * this.dpr);
    const targetH = Math.round(LOGICAL_H * this.dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    this.canvas.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound);
    window.addEventListener('pointercancel', this.onPointerUpBound);
  }

  private clearPendingTimeouts(): void {
    for (const id of this.pendingTimeouts) {
      window.clearTimeout(id);
    }
    this.pendingTimeouts = [];
  }

  private schedule(ms: number, fn: () => void): void {
    const id = window.setTimeout(() => {
      this.pendingTimeouts = this.pendingTimeouts.filter((t) => t !== id);
      if (!this.disposed) fn();
    }, ms);
    this.pendingTimeouts.push(id);
  }

  private loadSave(): void {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      if (typeof parsed.highScore === 'number' && Number.isFinite(parsed.highScore)) {
        this.highScore = Math.max(0, Math.floor(parsed.highScore));
      }
      if (Array.isArray(parsed.unlockedMoods)) {
        for (const m of parsed.unlockedMoods) {
          if (typeof m === 'string' && VALID_MOOD_SET.has(m)) {
            this.unlockedMoods.add(m as HippoMood);
          }
        }
      }
    } catch {
      // Ignore storage access errors in private/restricted browsers.
    }
  }

  private persistSave(): void {
    try {
      const data: SaveData = {
        highScore: this.highScore,
        unlockedMoods: Array.from(this.unlockedMoods),
      };
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota / privacy errors.
    }
  }

  private unlockMood(mood: HippoMood): void {
    if (!this.unlockedMoods.has(mood)) {
      this.unlockedMoods.add(mood);
      this.persistSave();
    }
  }

  private startGame(mode: GameMode, stageNumber?: number): void {
    this.sound.unlock();
    this.clearPendingTimeouts();
    this.effects.reset();

    this.mode = mode;
    this.stageNumber = stageNumber ?? 1;
    if (mode === 'variety') {
      this.stageConfig = getStageConfig(this.stageNumber);
      this.timeLeft = this.stageConfig.durationSec;
    } else if (mode === 'endless') {
      this.stageNumber = 1;
      this.stageConfig = getEndlessConfig(0);
      this.timeLeft = 9999;
    } else {
      this.stageNumber = 1;
      this.stageConfig = getStageConfig(1);
      this.timeLeft = 0;
    }

    this.phase = 'playing';
    this.elapsedModeSec = 0;
    this.score = 0;
    this.combo = 0;
    this.satisfaction = 70;
    this.bloodSweat = 8;
    this.clearedNoticeShown = false;

    this.hasDirtyTeeth = false;
    this.craving = 'big_food';
    this.cravingTimer = 11;
    this.tinySeedStreak = 0;
    this.vacuumBloodResetPending = false;
    this.scrubTimer = 0;
    this.scrubSfxCooldown = 0;

    this.isFever = false;
    this.feverTimeLeft = 0;

    this.tailHazardActive = false;
    this.tailHazardTimer = 0;
    this.tailHazardProgress = 0;
    this.tailHazardCooldown =
      this.stageConfig.tailHazardIntervalSec > 0
        ? this.stageConfig.tailHazardIntervalSec * 0.72
        : 999;
    this.umbrellaActive = false;
    this.umbrellaVisualTimer = 0;

    this.thrownItems = [];
    this.floatingPops = [];
    this.drag = null;
    this.beltScroll = 0;
    this.initTrays();

    this.setMood('mouth_open', 999);
    this.sound.startBgm('zoo');
    this.pushHudSnapshot(true);
  }

  private nextStage(): void {
    const next = Math.min(STAGES.length, this.stageNumber + 1);
    this.startGame('variety', next);
  }

  private returnToTitle(): void {
    this.clearPendingTimeouts();
    this.effects.reset();
    this.sound.stopBgm();
    this.phase = 'title';
    this.isFever = false;
    this.feverTimeLeft = 0;
    this.tailHazardActive = false;
    this.tailHazardProgress = 0;
    this.umbrellaActive = false;
    this.umbrellaVisualTimer = 0;
    this.thrownItems = [];
    this.floatingPops = [];
    this.drag = null;
    this.mood = 'idle';
    this.titleMoodTimer = 2.4;
    this.applyCopyForMood('idle');
    this.pushHudSnapshot(true);
  }

  private setLanguage(lang: Language): void {
    this.lang = lang;
    this.applyCopyForMood(this.mood, {
      tinySeedStreak: this.tinySeedStreak,
      isDietBonus: false,
    });
    this.pushHudSnapshot(true);
  }

  private toggleMute(): void {
    this.sound.unlock();
    this.sound.setMuted(!this.sound.isMuted());
    this.pushHudSnapshot(true);
  }

  private captureMeme(): void {
    this.hud.exportMemeScreenshot(this.canvas, this.buildSnapshot());
  }

  private sandboxLaunchItem(itemId: ItemId): void {
    if (this.phase !== 'playing' || this.mode !== 'sandbox') return;
    this.sound.unlock();
    const def = ITEM_CATALOG[itemId];
    if (!def) return;

    if (this.traySlots[1]) {
      this.traySlots[1].def = def;
      this.traySlots[1].cooldown = 0.22;
    }

    const startX = this.getTrayX(1);
    this.launchItem(def, startX, TRAY_Y - 12);
  }

  private triggerUmbrella(): void {
    this.sound.unlock();
    if (this.phase !== 'playing') return;

    this.umbrellaActive = true;
    this.umbrellaVisualTimer = 1.35;

    if (this.tailHazardActive) {
      this.tailHazardActive = false;
      this.tailHazardTimer = 0;
      this.tailHazardProgress = 0;
      this.combo += 1;
      const gained = this.addScore(300);
      this.satisfaction = Math.min(100, this.satisfaction + 12);
      this.bloodSweat = Math.max(0, this.bloodSweat - 10);

      this.sound.playSfx('shield_ok');
      this.effects.triggerParticles('sparkles', HEAD_X, HEAD_Y + 10);
      const shieldText =
        this.lang === 'zh' ? '完美防禦!!' : this.lang === 'ja' ? 'ナイスガード!!' : 'NICE BLOCK!!';
      this.effects.triggerMangaImpact(shieldText, 'happy', HEAD_X, HEAD_Y - 55);
      this.spawnPop(`+${gained}`, HEAD_X, HEAD_Y - 95, '#2ecc71');
      this.telopMain = shieldText;
      this.telopSub =
        this.lang === 'zh'
          ? '好彩開得切遮！河馬園長逃過一劫！'
          : this.lang === 'ja'
            ? '傘シールド成功！放送事故を回避！'
            : 'Umbrella Shield saved the TV broadcast!';
      this.zookeeperLine =
        this.lang === 'zh' ? '驚險萬分！' : this.lang === 'ja' ? 'セーフ！！' : 'SO CLOSE!';

      this.mood = 'mouth_open';
      this.moodTimer = 0;
      this.scheduleNextTailHazard();
    } else {
      this.sound.playSfx('boing');
      const testText =
        this.lang === 'zh' ? '開遮待機！' : this.lang === 'ja' ? '傘オープン！' : 'UMBRELLA UP!';
      this.spawnPop(testText, HEAD_X, HEAD_Y + 125, '#00a8e8');
    }
    this.pushHudSnapshot(true);
  }

  private scheduleNextTailHazard(): void {
    const interval = this.stageConfig.tailHazardIntervalSec;
    if (interval > 0) {
      this.tailHazardCooldown = interval * (0.85 + Math.random() * 0.3);
    } else {
      this.tailHazardCooldown = 999;
    }
  }

  private initTrays(): void {
    const initialIds: ItemId[] = ['watermelon', 'tiny_seed', 'cabbage'];
    this.traySlots = initialIds.map((id, idx) => ({
      slotIndex: idx,
      def: ITEM_CATALOG[id],
      cooldown: 0,
      conveyorOffset: idx * (BELT_SPAN / 3),
    }));
  }

  private refillSlot(slot: TraySlot): void {
    const used = new Set<ItemId>();
    for (const s of this.traySlots) {
      if (s.slotIndex !== slot.slotIndex) used.add(s.def.id);
    }

    let bias: { itemId: ItemId; multiplier: number } | undefined;
    if (this.hasDirtyTeeth && !used.has('toothbrush')) {
      bias = { itemId: 'toothbrush', multiplier: 5.5 };
    } else if (this.craving === 'tiny_diet' && !used.has('tiny_seed')) {
      bias = { itemId: 'tiny_seed', multiplier: 4.5 };
    } else if (this.isFever && !used.has('watermelon')) {
      bias = { itemId: 'watermelon', multiplier: 3.0 };
    }

    const chosenId = pickWeightedItemId(this.stageConfig.itemWeights, bias, used);
    slot.def = ITEM_CATALOG[chosenId];
  }

  private getTrayX(slotIndex: number): number {
    const slot = this.traySlots[slotIndex];
    if (!slot) return STATIONARY_TRAY_X[slotIndex] ?? 480;
    if (this.stageConfig.conveyorSpeed <= 0) {
      return STATIONARY_TRAY_X[slotIndex] ?? 480;
    }
    const raw = (slot.conveyorOffset - this.beltScroll) % BELT_SPAN;
    const wrapped = raw < 0 ? raw + BELT_SPAN : raw;
    return wrapped - 90;
  }

  private getLogicalPoint(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? LOGICAL_W / rect.width : 1;
    const scaleY = rect.height > 0 ? LOGICAL_H / rect.height : 1;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  private hitTestTray(x: number, y: number): number {
    if (y < TRAY_Y - TRAY_H / 2 - 14 || y > TRAY_Y + TRAY_H / 2 + 14) return -1;
    for (let i = 0; i < this.traySlots.length; i++) {
      const tx = this.getTrayX(i);
      if (Math.abs(x - tx) <= TRAY_W / 2 + 8) {
        return i;
      }
    }
    return -1;
  }

  private handlePointerDown(e: PointerEvent): void {
    this.sound.unlock();
    if (this.phase !== 'playing') return;

    const pt = this.getLogicalPoint(e.clientX, e.clientY);

    // Check toothbrush rapid-click scrub bonus window
    if (this.scrubTimer > 0) {
      const dx = pt.x - HEAD_X;
      const dy = pt.y - (HEAD_Y + 12);
      if (dx * dx + dy * dy <= 150 * 150) {
        const gained = this.addScore(40);
        this.satisfaction = Math.min(100, this.satisfaction + 1.5);
        this.bloodSweat = Math.max(0, this.bloodSweat - 1.5);
        this.effects.triggerParticles('sparkles', pt.x, pt.y);
        this.spawnPop(`+${gained} ✨`, pt.x, pt.y - 20, '#ffd60a');
        if (this.scrubSfxCooldown <= 0) {
          this.sound.playSfx('sparkle');
          this.scrubSfxCooldown = 0.16;
        }
        return;
      }
    }

    const hitIdx = this.hitTestTray(pt.x, pt.y);
    if (hitIdx >= 0) {
      const slot = this.traySlots[hitIdx];
      if (slot.cooldown > 0) return;

      const originX = Math.max(90, Math.min(LOGICAL_W - 90, this.getTrayX(hitIdx)));
      this.drag = {
        slotIndex: hitIdx,
        originX,
        originY: TRAY_Y,
        startX: pt.x,
        startY: pt.y,
        currX: pt.x,
        currY: pt.y,
        moved: false,
        pointerId: e.pointerId,
      };
      if (this.canvas.setPointerCapture) {
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events without active capture ID.
        }
      }
      return;
    }

    // Playful snout boop when clicking Kaba-taro casually outside scrub window
    const dx = pt.x - HEAD_X;
    const dy = pt.y - HEAD_Y;
    if (dx * dx + dy * dy <= 95 * 95 && this.mood === 'idle') {
      this.setMood('mouth_open', 999);
    }
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.drag || e.pointerId !== this.drag.pointerId) return;
    const pt = this.getLogicalPoint(e.clientX, e.clientY);
    this.drag.currX = pt.x;
    this.drag.currY = pt.y;
    const dist = Math.hypot(pt.x - this.drag.startX, pt.y - this.drag.startY);
    if (dist > 14) {
      this.drag.moved = true;
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.drag || e.pointerId !== this.drag.pointerId) return;
    const d = this.drag;
    this.drag = null;

    const slot = this.traySlots[d.slotIndex];
    if (!slot || slot.cooldown > 0 || this.phase !== 'playing') return;

    const dist = Math.hypot(d.currX - d.startX, d.currY - d.startY);
    if (!d.moved || dist < 24) {
      this.quickLobSlot(d.slotIndex);
      return;
    }

    const launch = this.computeDragLaunch(d);
    this.launchItemWithVelocity(slot.def, d.originX, d.originY - 10, launch.vx, launch.vy);
    slot.cooldown = 0.52;
    this.refillSlot(slot);
  }

  private computeDragLaunch(d: DragState): { vx: number; vy: number } {
    const dx = d.currX - d.startX;
    const dy = d.currY - d.startY;
    let vx: number;
    let vy: number;

    if (dy < -18) {
      // Intuitive upward flick toward pointer direction
      vx = dx * 3.8;
      vy = dy * 5.6 - 260;
    } else {
      // Classic pull-back slingshot
      vx = -dx * 4.9;
      vy = -Math.max(40, dy) * 6.0 - 240;
    }

    vx = Math.max(-720, Math.min(720, vx));
    vy = Math.max(-1080, Math.min(-460, vy));
    return { vx, vy };
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.repeat) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'm' || e.key === 'M') {
      this.toggleMute();
      return;
    }

    if (this.phase !== 'playing') return;

    if (e.key === '1') {
      this.sound.unlock();
      this.quickLobSlot(0);
    } else if (e.key === '2') {
      this.sound.unlock();
      this.quickLobSlot(1);
    } else if (e.key === '3') {
      this.sound.unlock();
      this.quickLobSlot(2);
    } else if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      this.triggerUmbrella();
    }
  }

  private quickLobSlot(slotIndex: number): void {
    const slot = this.traySlots[slotIndex];
    if (!slot || slot.cooldown > 0 || this.phase !== 'playing') return;

    const rawX = this.getTrayX(slotIndex);
    const startX = Math.max(84, Math.min(LOGICAL_W - 84, rawX));
    this.launchItem(slot.def, startX, TRAY_Y - 12);
    slot.cooldown = 0.45;
    this.refillSlot(slot);
  }

  private getEffectiveGravity(def: ItemDefinition): number {
    if (def.id === 'balloon') return GRAVITY * 0.46;
    if (def.id === 'rock') return GRAVITY * 1.25;
    return GRAVITY;
  }

  private launchItem(def: ItemDefinition, startX: number, startY: number): void {
    const targetX = HEAD_X + (Math.random() - 0.5) * 18;
    const targetY = HEAD_Y + 24;
    const flightTime = def.id === 'balloon' ? 0.72 : def.id === 'rock' ? 0.46 : 0.52;
    const g = this.getEffectiveGravity(def);
    const vx = (targetX - startX) / flightTime;
    const vy = (targetY - startY - 0.5 * g * flightTime * flightTime) / flightTime;
    this.launchItemWithVelocity(def, startX, startY, vx, vy);
  }

  private launchItemWithVelocity(
    def: ItemDefinition,
    startX: number,
    startY: number,
    vx: number,
    vy: number,
  ): void {
    this.sound.playSfx('throw');
    this.thrownItems.push({
      uid: this.nextUid++,
      def,
      x: startX,
      y: startY,
      vx,
      vy,
      scale: 1,
      rotation: 0,
      vRot: (Math.random() < 0.5 ? -1 : 1) * (def.id === 'rock' ? 4.5 : 6.2),
      bounced: false,
      consumed: false,
    });
  }

  private addScore(baseDelta: number): number {
    const comboMult = 1 + Math.min(1.0, Math.floor(this.combo / 3) * 0.15);
    const feverMult = this.isFever ? 2 : 1;
    const finalDelta = Math.round(baseDelta * comboMult * feverMult);
    this.score = Math.max(0, this.score + finalDelta);
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.persistSave();
    }
    return finalDelta;
  }

  private applyCopyForMood(
    mood: HippoMood,
    context?: { tinySeedStreak?: number; isDietBonus?: boolean },
  ): void {
    const copy = getReactionCopy(this.lang, mood, context);
    this.telopMain = copy.telop;
    this.telopSub = copy.sub;
    this.zookeeperLine = copy.zookeeper;
  }

  private setMood(
    mood: HippoMood,
    durationSec: number,
    context?: { tinySeedStreak?: number; isDietBonus?: boolean },
  ): void {
    this.mood = mood;
    this.moodTimer = durationSec;
    this.unlockMood(mood);
    this.applyCopyForMood(mood, context);
  }

  private spawnPop(text: string, x: number, y: number, color: string): void {
    this.floatingPops.push({
      text,
      x,
      y,
      vy: -78,
      life: 0,
      maxLife: 1.05,
      color,
    });
  }

  private handleItemConsumption(item: ThrownItem): void {
    const def = item.def;
    const sandbox = this.mode === 'sandbox';
    item.consumed = true;

    const mouthX = HEAD_X;
    const mouthY = HEAD_Y + 20;

    if (def.id === 'tiny_seed') {
      if (this.craving === 'tiny_diet') {
        // God-tier diet craving combo!
        this.tinySeedStreak = 0;
        this.combo += 1;
        this.craving = 'big_food';
        this.cravingTimer = 11;
        const gained = this.addScore(1000);
        this.bloodSweat = Math.max(0, this.bloodSweat - 38);
        this.satisfaction = Math.min(100, this.satisfaction + 26);

        const copy = getReactionCopy(this.lang, 'tiny_seed_stare', { isDietBonus: true });
        this.sound.playSfx('hyoshigi');
        this.schedule(180, () => this.sound.playSfx('sparkle'));
        this.effects.triggerFreezeZoom(0.55, HEAD_X, HEAD_Y);
        this.effects.triggerParticles('sparkles', mouthX, mouthY);
        this.effects.triggerMangaImpact(copy.mangaFx, 'fever', HEAD_X, HEAD_Y - 72);
        this.spawnPop(`+${gained} DIET!`, HEAD_X, HEAD_Y - 108, '#ffd60a');

        this.mood = 'shoujo_sparkle';
        this.moodTimer = 2.0;
        this.unlockMood('tiny_seed_stare');
        this.unlockMood('shoujo_sparkle');
        this.telopMain = copy.telop;
        this.telopSub = copy.sub;
        this.zookeeperLine = copy.zookeeper;
        return;
      }

      // Classic "Tiny Seed For My Hippo" Kabuki gag
      this.tinySeedStreak += 1;
      this.combo = 0;
      this.sound.playSfx('hyoshigi');
      this.schedule(220, () => this.sound.playSfx('chin'));
      this.effects.triggerFreezeZoom(0.65, HEAD_X, HEAD_Y);
      this.effects.triggerHarisenSlap(HEAD_X + 66, HEAD_Y - 8);
      this.effects.triggerScreenShake(7, 0.35);

      const pity = this.addScore(def.baseScore);
      this.spawnPop(`+${pity}`, HEAD_X + 68, HEAD_Y - 56, '#94a3b8');

      if (this.tinySeedStreak >= 3) {
        const streakCount = this.tinySeedStreak;
        this.bloodSweat = 100;
        if (!sandbox) {
          this.satisfaction = Math.max(0, this.satisfaction - 18);
        }
        this.effects.triggerParticles('blood_sweat', HEAD_X, HEAD_Y - 28);
        this.effects.triggerScreenShake(15, 0.55);
        const copy = getReactionCopy(this.lang, 'vacuum_inhale', { tinySeedStreak: streakCount });
        this.effects.triggerMangaImpact(copy.mangaFx, 'danger', HEAD_X, HEAD_Y - 75);
        this.setMood('vacuum_inhale', 2.0, { tinySeedStreak: streakCount });
        this.tinySeedStreak = 0;
        this.vacuumBloodResetPending = true;
      } else {
        this.bloodSweat = Math.min(100, this.bloodSweat + def.bloodSweatDelta + this.tinySeedStreak * 12);
        if (!sandbox) {
          this.satisfaction = Math.max(0, this.satisfaction + def.satisfactionDelta);
        }
        this.effects.triggerParticles('blood_sweat', HEAD_X, HEAD_Y - 36);
        const copy = getReactionCopy(this.lang, 'tiny_seed_stare', {
          tinySeedStreak: this.tinySeedStreak,
        });
        this.effects.triggerMangaImpact(copy.mangaFx, 'void', HEAD_X, HEAD_Y - 72);
        this.setMood('tiny_seed_stare', 1.9, { tinySeedStreak: this.tinySeedStreak });
      }
      return;
    }

    // Any non-seed resets tinySeedStreak
    this.tinySeedStreak = 0;

    switch (def.id) {
      case 'watermelon': {
        this.combo += 1;
        const gained = this.addScore(def.baseScore);
        this.satisfaction = Math.min(100, this.satisfaction + def.satisfactionDelta);
        this.bloodSweat = Math.max(0, this.bloodSweat + def.bloodSweatDelta);
        this.sound.playSfx('chomp');
        this.effects.triggerParticles('watermelon_juice', mouthX, mouthY);
        const copy = getReactionCopy(this.lang, 'chewing_happy');
        this.effects.triggerMangaImpact(copy.mangaFx, 'happy', HEAD_X + 18, HEAD_Y - 72);
        this.spawnPop(`+${gained}`, HEAD_X, HEAD_Y - 102, '#2ecc71');
        this.setMood('chewing_happy', 1.25);
        break;
      }

      case 'cabbage':
      case 'pumpkin': {
        this.combo += 1;
        const gained = this.addScore(def.baseScore);
        this.satisfaction = Math.min(100, this.satisfaction + def.satisfactionDelta);
        this.bloodSweat = Math.max(0, this.bloodSweat + def.bloodSweatDelta);
        this.hasDirtyTeeth = true;
        this.craving = 'toothbrush';
        this.cravingTimer = 14;
        this.sound.playSfx('chomp');
        this.effects.triggerParticles('sparkles', mouthX, mouthY);
        const copy = getReactionCopy(this.lang, 'chewing_happy');
        this.effects.triggerMangaImpact(copy.mangaFx, 'happy', HEAD_X, HEAD_Y - 68);
        this.spawnPop(`+${gained}`, HEAD_X, HEAD_Y - 100, '#ff9f1c');
        this.setMood('chewing_happy', 1.3);
        break;
      }

      case 'onigiri': {
        this.combo += 1;
        const gained = this.addScore(def.baseScore);
        this.satisfaction = Math.min(100, this.satisfaction + def.satisfactionDelta);
        this.bloodSweat = Math.max(0, this.bloodSweat + def.bloodSweatDelta);
        this.sound.playSfx('chomp');
        this.effects.triggerParticles('sparkles', mouthX, mouthY);
        const copy = getReactionCopy(this.lang, 'chewing_happy');
        this.effects.triggerMangaImpact(copy.mangaFx, 'happy', HEAD_X, HEAD_Y - 68);
        this.spawnPop(`+${gained}`, HEAD_X, HEAD_Y - 100, '#2ecc71');
        this.setMood('chewing_happy', 1.35);
        break;
      }

      case 'toothbrush': {
        const wasDirty = this.hasDirtyTeeth;
        this.hasDirtyTeeth = false;
        if (this.craving === 'toothbrush') {
          this.craving = 'big_food';
          this.cravingTimer = 12;
        }
        this.combo += 1;
        this.scrubTimer = SCRUB_WINDOW_SEC;
        const gained = this.addScore(def.baseScore + (wasDirty ? 250 : 60));
        this.satisfaction = Math.min(100, this.satisfaction + def.satisfactionDelta + (wasDirty ? 8 : 0));
        this.bloodSweat = Math.max(0, this.bloodSweat + def.bloodSweatDelta);
        this.sound.playSfx('sparkle');
        this.effects.triggerParticles('sparkles', mouthX, mouthY);
        const copy = getReactionCopy(this.lang, 'shoujo_sparkle');
        this.effects.triggerMangaImpact(copy.mangaFx, 'happy', HEAD_X, HEAD_Y - 76);
        this.spawnPop(`+${gained} ✨`, HEAD_X, HEAD_Y - 106, '#00a8e8');
        this.setMood('shoujo_sparkle', 2.0);
        break;
      }

      case 'wasabi': {
        if (!this.isFever) this.combo = 0;
        this.bloodSweat = Math.min(100, this.bloodSweat + def.bloodSweatDelta);
        if (!sandbox) {
          this.satisfaction = Math.max(0, this.satisfaction + def.satisfactionDelta);
        }
        this.sound.playSfx('fire');
        this.effects.triggerParticles('fire', mouthX, mouthY - 14);
        this.effects.triggerParticles('blood_sweat', mouthX, mouthY - 40);
        this.effects.triggerScreenShake(12, 0.45);
        const copy = getReactionCopy(this.lang, 'spicy_fire');
        this.effects.triggerMangaImpact(copy.mangaFx, 'danger', HEAD_X, HEAD_Y - 72);
        this.spawnPop('🔥', HEAD_X + 60, HEAD_Y - 82, '#ff4136');
        this.setMood('spicy_fire', 1.75);
        break;
      }

      case 'lemon': {
        if (!this.isFever) this.combo = 0;
        this.bloodSweat = Math.min(100, this.bloodSweat + def.bloodSweatDelta);
        if (!sandbox) {
          this.satisfaction = Math.max(0, this.satisfaction + def.satisfactionDelta);
        }
        this.sound.playSfx('sour');
        this.effects.triggerScreenShake(9, 0.4);
        const copy = getReactionCopy(this.lang, 'sour_pucker');
        this.effects.triggerMangaImpact(copy.mangaFx, 'tsukkomi', HEAD_X, HEAD_Y - 70);
        this.spawnPop('🍋!', HEAD_X + 55, HEAD_Y - 80, '#ffd60a');
        this.setMood('sour_pucker', 1.65);
        break;
      }

      case 'smartphone': {
        this.sound.playSfx('phone_panic');
        this.effects.triggerParticles('likes_6k', mouthX, mouthY - 22);
        this.effects.triggerScreenShake(8, 0.35);
        const copy = getReactionCopy(this.lang, 'phone_burp');
        if (this.isFever) {
          const gained = this.addScore(200);
          this.effects.triggerMangaImpact(copy.mangaFx, 'fever', HEAD_X, HEAD_Y - 72);
          this.spawnPop(`+${gained} 6K!`, HEAD_X, HEAD_Y - 102, '#ffd60a');
        } else {
          this.combo = 0;
          this.bloodSweat = Math.min(100, this.bloodSweat + def.bloodSweatDelta);
          if (!sandbox) {
            const penalty = def.baseScore < 0 ? def.baseScore : -150;
            this.score = Math.max(0, this.score + penalty);
            this.satisfaction = Math.max(0, this.satisfaction + def.satisfactionDelta);
          }
          this.effects.triggerMangaImpact(copy.mangaFx, 'danger', HEAD_X, HEAD_Y - 72);
          this.spawnPop('PR CRISIS!', HEAD_X, HEAD_Y - 102, '#ff4136');
        }
        this.setMood('phone_burp', 1.9);
        break;
      }

      case 'rock': {
        item.consumed = false;
        item.bounced = true;
        item.vx = (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 140);
        item.vy = -340;
        item.vRot = 12;
        if (!this.isFever) this.combo = 0;
        this.bloodSweat = Math.min(100, this.bloodSweat + def.bloodSweatDelta);
        if (!sandbox) {
          this.satisfaction = Math.max(0, this.satisfaction + def.satisfactionDelta);
        }
        this.sound.playSfx('bonk');
        this.effects.triggerHarisenSlap(HEAD_X - 55, HEAD_Y - 5);
        this.effects.triggerScreenShake(18, 0.55);
        const copy = getReactionCopy(this.lang, 'rock_bonk');
        this.effects.triggerMangaImpact(copy.mangaFx, 'tsukkomi', HEAD_X, HEAD_Y - 76);
        this.spawnPop('BONK!', HEAD_X, HEAD_Y - 105, '#ff4136');
        this.setMood('rock_bonk', 1.65);
        break;
      }

      case 'balloon': {
        if (!this.isFever) this.combo = 0;
        this.bloodSweat = Math.min(100, this.bloodSweat + def.bloodSweatDelta);
        if (!sandbox) {
          this.satisfaction = Math.max(0, this.satisfaction + def.satisfactionDelta);
        }
        this.sound.playSfx('pop');
        this.effects.triggerParticles('sparkles', mouthX, mouthY + 8);
        this.effects.triggerScreenShake(11, 0.35);
        const copy = getReactionCopy(this.lang, 'balloon_shock');
        this.effects.triggerMangaImpact(copy.mangaFx, 'tsukkomi', HEAD_X, HEAD_Y - 72);
        this.spawnPop('POP!', HEAD_X, HEAD_Y - 102, '#ff4136');
        this.setMood('balloon_shock', 1.5);
        break;
      }

      case 'golden_melon': {
        this.combo += 1;
        const gained = this.addScore(def.baseScore);
        this.satisfaction = Math.min(100, this.satisfaction + def.satisfactionDelta);
        this.bloodSweat = Math.max(0, this.bloodSweat - 32);
        this.isFever = true;
        this.feverTimeLeft = FEVER_DURATION_SEC;
        this.tailHazardActive = false;
        this.tailHazardTimer = 0;
        this.tailHazardProgress = 0;
        this.sound.playSfx('fever');
        this.sound.startBgm('fever');
        this.effects.triggerParticles('sparkles', mouthX, mouthY);
        this.effects.triggerScreenShake(10, 0.4);
        const feverText =
          this.lang === 'zh'
            ? '黃金狂熱 FEVER!!'
            : this.lang === 'ja'
              ? '黄金フィーバー突入!!'
              : 'GOLDEN FEVER x2!!';
        this.effects.triggerMangaImpact(feverText, 'fever', HEAD_X, HEAD_Y - 82);
        this.spawnPop(`+${gained} FEVER!`, HEAD_X, HEAD_Y - 115, '#ffd60a');
        this.setMood('shoujo_sparkle', 1.8);
        this.telopMain = feverText;
        break;
      }
    }
  }

  private getRenderState(): HippoRenderState {
    return {
      mood: this.mood,
      moodTimer: this.moodTimer,
      mouthOpenAmount: this.mouthOpenAmount,
      headX: HEAD_X,
      headY: HEAD_Y,
      jawTargetRadius: 88,
      bloodSweatLevel: this.bloodSweat,
      hasDirtyTeeth: this.hasDirtyTeeth,
      craving: this.craving,
      tailHazardProgress: this.tailHazardProgress,
      umbrellaActive: this.umbrellaActive,
      isFever: this.isFever,
      tinySeedStreak: this.tinySeedStreak,
      time: this.time,
    };
  }

  private buildSnapshot(): HudSnapshot {
    return {
      lang: this.lang,
      mode: this.mode,
      phase: this.phase,
      stageNumber: this.stageNumber,
      timeLeft: this.mode === 'variety' ? Math.max(0, this.timeLeft) : this.timeLeft,
      score: this.score,
      highScore: this.highScore,
      combo: this.combo,
      satisfaction: Math.max(0, Math.min(100, Math.round(this.satisfaction))),
      bloodSweat: Math.max(0, Math.min(100, Math.round(this.bloodSweat))),
      isFever: this.isFever,
      feverTimeLeft: Math.max(0, this.feverTimeLeft),
      mood: this.mood,
      craving: this.craving,
      tailHazardActive: this.tailHazardActive,
      umbrellaActive: this.umbrellaActive,
      telopMain: this.telopMain,
      telopSub: this.telopSub,
      zookeeperLine: this.zookeeperLine,
      muted: this.sound.isMuted(),
      unlockedMoods: Array.from(this.unlockedMoods),
    };
  }

  private pushHudSnapshot(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 50) return;
    this.lastHudPush = now;
    this.hud.sync(this.buildSnapshot());
  }

  private loop(ts: number): void {
    if (this.disposed) return;
    const rawDt = (ts - this.lastTimestamp) / 1000;
    this.lastTimestamp = ts;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    this.update(dt);
    this.render();
    this.pushHudSnapshot(false);

    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private update(dt: number): void {
    this.time += dt;
    this.effects.update(dt);

    // Update floating pops even during brief dramatic freezes
    for (let i = this.floatingPops.length - 1; i >= 0; i--) {
      const p = this.floatingPops[i];
      p.life += dt;
      p.y += p.vy * dt;
      p.vy *= 0.94;
      if (p.life >= p.maxLife) {
        this.floatingPops.splice(i, 1);
      }
    }

    if (this.phase === 'title') {
      this.titleMoodTimer -= dt;
      if (this.titleMoodTimer <= 0) {
        this.titleMoodTimer = 2.4 + Math.random() * 1.4;
        this.mood = this.mood === 'mouth_open' ? 'idle' : 'mouth_open';
      }
      this.updateMouthLerp(dt);
      return;
    }

    if (this.phase !== 'playing') {
      this.updateMouthLerp(dt);
      return;
    }

    // Freeze-zoom pauses gameplay physics for dramatic kabuki punchlines
    if (this.effects.isFrozen()) {
      this.updateMouthLerp(dt);
      return;
    }

    this.elapsedModeSec += dt;
    if (this.mode === 'endless') {
      this.stageConfig = getEndlessConfig(this.elapsedModeSec);
      this.stageNumber = this.stageConfig.stageNumber;
    } else if (this.mode === 'variety') {
      this.timeLeft -= dt;
      if (!this.clearedNoticeShown && this.score >= this.stageConfig.targetScore) {
        this.clearedNoticeShown = true;
        this.sound.playSfx('sparkle');
        const msg =
          this.lang === 'zh'
            ? '達標啦!! 繼續狂衝高分!'
            : this.lang === 'ja'
              ? 'ノルマ達成!! さらに伸ばせ!'
              : 'TARGET CLEARED!! KEEP GOING!';
        this.effects.triggerMangaImpact(msg, 'fever', HEAD_X, HEAD_Y - 84);
        this.telopMain = msg;
      }
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.finishRun(this.score >= this.stageConfig.targetScore ? 'stage_clear' : 'game_over');
        return;
      }
    }

    // Umbrella visual timer
    if (this.umbrellaVisualTimer > 0) {
      this.umbrellaVisualTimer -= dt;
      if (this.umbrellaVisualTimer <= 0) {
        this.umbrellaActive = false;
      }
    }

    // Scrub bonus window
    if (this.scrubTimer > 0) this.scrubTimer = Math.max(0, this.scrubTimer - dt);
    if (this.scrubSfxCooldown > 0) this.scrubSfxCooldown = Math.max(0, this.scrubSfxCooldown - dt);

    // Fever countdown
    if (this.isFever) {
      this.feverTimeLeft -= dt;
      if (this.feverTimeLeft <= 0) {
        this.isFever = false;
        this.feverTimeLeft = 0;
        this.sound.startBgm('zoo');
      }
    }

    // Conveyor belt scroll & tray cooldowns
    if (this.stageConfig.conveyorSpeed > 0) {
      this.beltScroll = (this.beltScroll + this.stageConfig.conveyorSpeed * dt) % BELT_SPAN;
    }
    for (const slot of this.traySlots) {
      if (slot.cooldown > 0) {
        slot.cooldown = Math.max(0, slot.cooldown - dt);
      }
    }

    // Ambient blood sweat gentle cooling when not under pressure
    if (this.bloodSweat > 10 && this.mood !== 'vacuum_inhale' && this.mood !== 'spicy_fire') {
      this.bloodSweat = Math.max(10, this.bloodSweat - dt * 1.4);
    }

    // Craving cycle
    if (!this.hasDirtyTeeth && !this.isFever) {
      this.cravingTimer -= dt;
      if (this.cravingTimer <= 0) {
        if (Math.random() < this.stageConfig.dietCravingChance && this.craving !== 'tiny_diet') {
          this.craving = 'tiny_diet';
          this.cravingTimer = 10.5;
        } else {
          this.craving = Math.random() < 0.7 ? 'big_food' : 'any';
          this.cravingTimer = 12;
        }
      }
    }

    // Tail Propeller Hazard
    if (this.stageConfig.tailHazardIntervalSec > 0 && this.mode !== 'sandbox' && !this.isFever) {
      if (this.tailHazardActive) {
        this.tailHazardTimer -= dt;
        this.tailHazardProgress = Math.max(
          0,
          Math.min(1, 1 - this.tailHazardTimer / TAIL_HAZARD_WINDOW_SEC),
        );
        if (this.tailHazardTimer <= 0) {
          // Missed umbrella! Mud mosaic censorship splatter!
          this.tailHazardActive = false;
          this.tailHazardTimer = 0;
          this.tailHazardProgress = 0;
          this.combo = 0;
          this.satisfaction = Math.max(0, this.satisfaction - 16);
          this.bloodSweat = Math.min(100, this.bloodSweat + 20);
          this.sound.playSfx('splat');
          this.effects.triggerParticles('mud_mosaic', LOGICAL_W / 2, LOGICAL_H / 2);
          this.effects.triggerScreenShake(16, 0.55);
          this.mood = 'mouth_open';
          this.moodTimer = 0;
          this.scheduleNextTailHazard();
        }
      } else {
        this.tailHazardCooldown -= dt;
        if (this.tailHazardCooldown <= 0) {
          this.tailHazardActive = true;
          this.tailHazardTimer = TAIL_HAZARD_WINDOW_SEC;
          this.tailHazardProgress = 0;
          this.umbrellaActive = false;
          this.sound.playSfx('siren');
          this.setMood('tail_propeller', TAIL_HAZARD_WINDOW_SEC + 0.15);
          const copy = getReactionCopy(this.lang, 'tail_propeller');
          this.effects.triggerMangaImpact(copy.mangaFx, 'danger', HEAD_X, HEAD_Y - 75);
        }
      }
    }

    // Mood decay back to inviting mouth_open / idle cycle
    if (this.moodTimer > 0 && this.mood !== 'mouth_open' && this.mood !== 'idle') {
      this.moodTimer -= dt;
      if (this.moodTimer <= 0) {
        if (this.vacuumBloodResetPending) {
          this.vacuumBloodResetPending = false;
          this.bloodSweat = 62;
        }
        if (!this.tailHazardActive) {
          this.mood = 'mouth_open';
          this.mouthCycleTimer = 3.2;
        }
      }
    } else if (!this.tailHazardActive) {
      this.mouthCycleTimer -= dt;
      if (this.mouthCycleTimer <= 0) {
        if (this.mood === 'mouth_open' && !this.isFever && Math.random() < 0.24) {
          this.mood = 'idle';
          this.mouthCycleTimer = 1.0;
        } else {
          this.mood = 'mouth_open';
          this.mouthCycleTimer = 3.0 + Math.random() * 1.4;
        }
      }
    }

    this.updateMouthLerp(dt);
    this.updateThrownItems(dt);

    // Check game over from satisfaction depletion (never in sandbox)
    if (this.mode !== 'sandbox' && this.satisfaction <= 0) {
      this.satisfaction = 0;
      this.finishRun('game_over');
    }
  }

  private updateMouthLerp(dt: number): void {
    let target = 0.5;
    switch (this.mood) {
      case 'mouth_open':
        target = this.isFever ? 1.0 : 0.96;
        break;
      case 'vacuum_inhale':
        target = 1.0;
        break;
      case 'spicy_fire':
      case 'phone_burp':
      case 'balloon_shock':
        target = 0.82;
        break;
      case 'rock_bonk':
        target = 0.45;
        break;
      case 'chewing_happy':
        target = 0.14 + Math.abs(Math.sin(this.time * 18)) * 0.28;
        break;
      case 'shoujo_sparkle':
        target = 0.32;
        break;
      case 'tiny_seed_stare':
        target = 0.22;
        break;
      case 'fake_closed':
      case 'sour_pucker':
      case 'tail_propeller':
        target = 0.0;
        break;
      case 'idle':
        target = 0.38 + Math.sin(this.time * 2.2) * 0.14;
        break;
    }
    const rate = Math.min(1, dt * 11);
    this.mouthOpenAmount += (target - this.mouthOpenAmount) * rate;
  }

  private updateThrownItems(dt: number): void {
    const state = this.getRenderState();
    const mouth = this.hippo.getMouthHitbox(state);
    const snout = this.hippo.getSnoutBounceZone(state);

    for (let i = this.thrownItems.length - 1; i >= 0; i--) {
      const item = this.thrownItems[i];
      const g = this.getEffectiveGravity(item.def);
      item.vy += g * dt;
      item.x += item.vx * dt;
      item.y += item.vy * dt;
      item.rotation += item.vRot * dt;

      if (!item.bounced && !item.consumed) {
        const distMouth = Math.hypot(item.x - mouth.x, item.y - mouth.y);
        const distSnout = Math.hypot(item.x - snout.x, item.y - snout.y);

        // Allow fake-out close gag only for non-traps outside fever and not during tail hazard
        const canTriggerFakeOut =
          !this.isFever &&
          !this.tailHazardActive &&
          !item.def.isTrap &&
          item.def.id !== 'tiny_seed' &&
          item.def.id !== 'toothbrush' &&
          item.def.id !== 'golden_melon' &&
          (this.mood === 'mouth_open' || this.mood === 'idle') &&
          item.vy > -120 &&
          distMouth <= mouth.radius + item.def.radius * 0.65;

        if (canTriggerFakeOut && Math.random() < this.stageConfig.fakeOutChance) {
          item.bounced = true;
          item.vx = (item.x < HEAD_X ? -1 : 1) * (170 + Math.random() * 110);
          item.vy = -310;
          item.vRot = 10;
          this.sound.playSfx('boing');
          const copy = getReactionCopy(this.lang, 'fake_closed');
          this.effects.triggerMangaImpact(copy.mangaFx, 'tsukkomi', HEAD_X, HEAD_Y - 68);
          this.setMood('fake_closed', 0.95);
        } else if (
          this.mood === 'fake_closed' &&
          distSnout <= snout.radius + item.def.radius * 0.55
        ) {
          item.bounced = true;
          item.vx = (item.x < HEAD_X ? -1 : 1) * (160 + Math.random() * 120);
          item.vy = -290;
          item.vRot = -9;
          this.sound.playSfx('boing');
          const copy = getReactionCopy(this.lang, 'fake_closed');
          this.effects.triggerMangaImpact(copy.mangaFx, 'tsukkomi', HEAD_X, HEAD_Y - 68);
        } else if (
          this.mood === 'tail_propeller' &&
          distSnout <= snout.radius + item.def.radius * 0.5
        ) {
          item.bounced = true;
          item.vx = (Math.random() < 0.5 ? -1 : 1) * 200;
          item.vy = -260;
          this.sound.playSfx('boing');
        } else if (
          (mouth.isOpen ||
            this.isFever ||
            item.def.id === 'tiny_seed' ||
            item.def.id === 'toothbrush' ||
            item.def.isTrap) &&
          distMouth <= mouth.radius + item.def.radius * 0.72
        ) {
          this.handleItemConsumption(item);
        }
      }

      if (item.consumed || item.y > LOGICAL_H + 100 || item.x < -140 || item.x > LOGICAL_W + 140) {
        this.thrownItems.splice(i, 1);
      }
    }
  }

  private finishRun(outcome: 'stage_clear' | 'game_over'): void {
    this.phase = outcome;
    this.drag = null;
    this.tailHazardActive = false;
    this.tailHazardProgress = 0;
    this.sound.stopBgm();
    if (outcome === 'stage_clear') {
      this.sound.playSfx('stage_clear');
      this.effects.triggerParticles('sparkles', HEAD_X, HEAD_Y - 30);
      this.mood = 'shoujo_sparkle';
      this.unlockMood('shoujo_sparkle');
      const clearText =
        this.lang === 'zh'
          ? '過關啦!!'
          : this.lang === 'ja'
            ? 'ステージクリア!!'
            : 'STAGE CLEAR!!';
      this.telopMain = clearText;
      this.telopSub =
        this.lang === 'zh'
          ? `得分 ${this.score} / 目標 ${this.stageConfig.targetScore}`
          : this.lang === 'ja'
            ? `スコア ${this.score} / 目標 ${this.stageConfig.targetScore}`
            : `Score ${this.score} / Target ${this.stageConfig.targetScore}`;
    } else {
      this.sound.playSfx('chin');
      this.mood = 'tiny_seed_stare';
      this.applyCopyForMood('tiny_seed_stare', { tinySeedStreak: 3 });
    }
    this.pushHudSnapshot(true);
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Camera transform (screen shake + dramatic freeze zoom!)
    ctx.save();
    this.effects.applyCameraTransform(ctx, LOGICAL_W, LOGICAL_H);

    const state = this.getRenderState();
    this.hippo.renderScene(ctx, LOGICAL_W, LOGICAL_H, state);

    // Render flying items
    for (const item of this.thrownItems) {
      drawItemIcon(
        ctx,
        item.def.id,
        item.x,
        item.y,
        item.def.radius * item.scale,
        item.rotation,
      );
    }

    // Bottom feeding conveyor / trays (shown during playing, clean patio on title)
    if (this.phase === 'playing') {
      this.renderConveyorAndTrays(ctx);
      this.renderDragAim(ctx);
    }

    // Floating score / reaction pops
    this.renderFloatingPops(ctx);

    ctx.restore();

    // Screen-space variety show overlays (speed lines, harisen fan, mosaic censor, manga text)
    this.effects.renderOverlays(ctx, LOGICAL_W, LOGICAL_H);
  }

  private renderConveyorAndTrays(ctx: CanvasRenderingContext2D): void {
    const ui = getUiText(this.lang);

    // Belt base bar
    ctx.save();
    ctx.fillStyle = this.stageConfig.conveyorSpeed > 0 ? '#2b303a' : '#8b5e3c';
    ctx.fillRect(0, BELT_TOP_Y, LOGICAL_W, LOGICAL_H - BELT_TOP_Y);

    // Top comic rim
    ctx.fillStyle = this.stageConfig.conveyorSpeed > 0 ? '#ffd60a' : '#d4a373';
    ctx.fillRect(0, BELT_TOP_Y, LOGICAL_W, 8);
    ctx.strokeStyle = '#181c28';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, BELT_TOP_Y);
    ctx.lineTo(LOGICAL_W, BELT_TOP_Y);
    ctx.stroke();

    // Animated conveyor chevrons when moving
    if (this.stageConfig.conveyorSpeed > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, BELT_TOP_Y + 8, LOGICAL_W, LOGICAL_H - BELT_TOP_Y - 8);
      ctx.clip();
      const offset = -(this.beltScroll % 48);
      ctx.fillStyle = 'rgba(255, 214, 10, 0.2)';
      for (let x = offset - 48; x < LOGICAL_W + 48; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, BELT_TOP_Y + 12);
        ctx.lineTo(x + 22, BELT_TOP_Y + 12);
        ctx.lineTo(x + 6, LOGICAL_H);
        ctx.lineTo(x - 16, LOGICAL_H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else {
      // Wooden counter plank grain lines
      ctx.strokeStyle = 'rgba(24, 28, 40, 0.18)';
      ctx.lineWidth = 2;
      for (let y = BELT_TOP_Y + 26; y < LOGICAL_H; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(LOGICAL_W, y);
        ctx.stroke();
      }
    }

    // Subtle feeder-rail signifier badge on moving belt
    if (this.isFever) {
      ctx.fillStyle = `hsl(${(this.time * 240) % 360}, 95%, 62%)`;
      ctx.fillRect(0, BELT_TOP_Y, LOGICAL_W, 8);
    }

    // Draw the 3 tray cards
    for (let i = 0; i < this.traySlots.length; i++) {
      const slot = this.traySlots[i];
      const tx = this.getTrayX(i);
      if (tx < -TRAY_W || tx > LOGICAL_W + TRAY_W) continue;

      const isDragged = this.drag?.slotIndex === i && this.drag.moved;
      const def = slot.def;
      const isCraved =
        (this.craving === 'toothbrush' && def.id === 'toothbrush') ||
        (this.craving === 'tiny_diet' && def.id === 'tiny_seed') ||
        def.id === 'golden_melon';

      const x0 = tx - TRAY_W / 2;
      const y0 = TRAY_Y - TRAY_H / 2;

      if (isDragged) {
        ctx.save();
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = '#ffd60a';
        ctx.lineWidth = 3;
        this.roundRectPath(ctx, x0, y0, TRAY_W, TRAY_H, 14);
        ctx.fillStyle = 'rgba(24, 28, 40, 0.25)';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        continue;
      }

      // Hard comic offset drop shadow
      ctx.fillStyle = '#181c28';
      this.roundRectPath(ctx, x0 + 4, y0 + 4, TRAY_W, TRAY_H, 14);
      ctx.fill();

      // Card body
      ctx.fillStyle = isCraved ? '#fff9db' : '#fff6e0';
      this.roundRectPath(ctx, x0, y0, TRAY_W, TRAY_H, 14);
      ctx.fill();

      // Accent header strip along bottom rim
      ctx.save();
      this.roundRectPath(ctx, x0, y0, TRAY_W, TRAY_H, 14);
      ctx.clip();
      ctx.fillStyle = def.accentColor;
      ctx.fillRect(x0, y0 + TRAY_H - 10, TRAY_W, 10);
      ctx.restore();

      // Thick comic border (glowing gold when craved!)
      ctx.strokeStyle = isCraved ? '#ff9f1c' : '#181c28';
      ctx.lineWidth = isCraved ? 4.5 : 3;
      this.roundRectPath(ctx, x0, y0, TRAY_W, TRAY_H, 14);
      ctx.stroke();

      // Key badge [1] / [2] / [3]
      ctx.fillStyle = '#181c28';
      this.roundRectPath(ctx, x0 + 8, y0 + 7, 22, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd60a';
      ctx.font = 'bold 13px "Hiragino Maru Gothic ProN", "PingFang TC", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x0 + 19, y0 + 18);

      // Trap warning pill
      if (def.isTrap) {
        ctx.fillStyle = '#ff4136';
        this.roundRectPath(ctx, x0 + TRAY_W - 28, y0 + 7, 20, 20, 10);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.fillText('!', x0 + TRAY_W - 18, y0 + 18);
      } else if (isCraved) {
        ctx.fillStyle = '#2ecc71';
        this.roundRectPath(ctx, x0 + TRAY_W - 30, y0 + 7, 22, 20, 10);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.fillText('★', x0 + TRAY_W - 19, y0 + 17);
      }

      // Rich vector comic item icon
      const bob = Math.sin(this.time * 4 + i * 1.4) * (isCraved ? 2.8 : 1.0);
      drawItemIcon(ctx, def.id, tx - 42, TRAY_Y - 2 + bob, 27, 0);

      // Item name label
      const label = ui.itemNames[def.id] ?? def.id;
      ctx.fillStyle = '#181c28';
      ctx.font = '900 15px "Hiragino Maru Gothic ProN", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tx - 4, TRAY_Y - 8, TRAY_W / 2 - 4);

      // Subtle score/type sub-tag
      const tagText = def.isTrap
        ? 'TRAP'
        : def.id === 'golden_melon'
          ? 'FEVER!'
          : def.id === 'tiny_seed' && this.craving === 'tiny_diet'
            ? '+1000!'
            : def.baseScore > 0
              ? `+${def.baseScore}`
              : 'GAG!';
      ctx.fillStyle = def.isTrap ? '#d90429' : isCraved ? '#198754' : '#57606f';
      ctx.font = '800 11px system-ui, sans-serif';
      ctx.fillText(tagText, tx - 4, TRAY_Y + 14);

      // Cooldown dim overlay
      if (slot.cooldown > 0) {
        ctx.save();
        this.roundRectPath(ctx, x0, y0, TRAY_W, TRAY_H, 14);
        ctx.clip();
        const ratio = Math.min(1, slot.cooldown / 0.52);
        ctx.fillStyle = 'rgba(24, 28, 40, 0.45)';
        ctx.fillRect(x0, y0, TRAY_W, TRAY_H * ratio);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  private renderDragAim(ctx: CanvasRenderingContext2D): void {
    if (!this.drag || !this.drag.moved) return;
    const slot = this.traySlots[this.drag.slotIndex];
    if (!slot) return;

    const launch = this.computeDragLaunch(this.drag);
    const g = this.getEffectiveGravity(slot.def);

    ctx.save();

    // Slingshot band line
    ctx.strokeStyle = '#ff4136';
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(this.drag.originX, this.drag.originY);
    ctx.lineTo(this.drag.currX, this.drag.currY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dotted parabolic trajectory arc preview
    const startX = this.drag.originX;
    const startY = this.drag.originY - 10;
    for (let step = 1; step <= 13; step++) {
      const t = step * 0.045;
      const px = startX + launch.vx * t;
      const py = startY + launch.vy * t + 0.5 * g * t * t;
      if (py < -20 || py > LOGICAL_H + 10) break;
      const r = Math.max(2.5, 6.5 - step * 0.3);
      ctx.fillStyle = step % 2 === 0 ? '#ffd60a' : '#ff4136';
      ctx.strokeStyle = '#181c28';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Held item following cursor
    drawItemIcon(ctx, slot.def.id, this.drag.currX, this.drag.currY, slot.def.radius * 1.12, 0);

    ctx.restore();
  }

  private renderFloatingPops(ctx: CanvasRenderingContext2D): void {
    if (this.floatingPops.length === 0) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const p of this.floatingPops) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.font = '900 24px "Hiragino Maru Gothic ProN", "PingFang TC", system-ui, sans-serif';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#181c28';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.restore();
  }

  private roundRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
