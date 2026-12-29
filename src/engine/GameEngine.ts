import { SoundEngine } from '../audio/SoundEngine';
import { GagEffects } from '../effects/GagEffects';
import { BystanderRenderer } from '../hippo/BystanderRenderer';
import { HippoRenderer } from '../hippo/HippoRenderer';
import {
  ALL_COSTUME_IDS,
  COSTUME_PRICES,
  ShowtimeOverlayRenderer,
} from '../hippo/ShowtimeOverlayRenderer';
import {
  ALL_ACHIEVEMENT_IDS,
  getAchievementCatalog,
  getAirSmashTag,
  getBystanderSpeech,
  getDanmakuComments,
  getDirectorCardTag,
  getDirectorMissionCopy,
  getGagVoiceLine,
  getReactionCopy,
  getUiText,
} from '../i18n/locales';
import { drawItemIcon, ITEM_CATALOG } from '../items/ItemCatalog';
import type {
  AchievementId,
  BystanderRenderState,
  ChaosPropId,
  CostumeId,
  CravingType,
  DanmakuCategory,
  DirectorMissionKind,
  DirectorMissionSnapshot,
  GameMode,
  GameSettings,
  HippoMood,
  HippoRenderState,
  HudSnapshot,
  InfluencerPose,
  ItemDefinition,
  ItemId,
  Language,
  MicroEventKind,
  MvpGagId,
  NpcId,
  StageConfig,
  StageRank,
  TanakaPose,
  ThrownItem,
  TraySlot,
} from '../types';
import { HudController } from '../ui/HudController';
import { getEndlessConfig, getStageConfig, pickWeightedItemId, STAGES } from './stages';

const FEVER_DURATION_SEC = 8.0;
const TAIL_HAZARD_WINDOW_SEC = 1.6;
const SCRUB_WINDOW_SEC = 2.5;
const TRAP_HINT_DURATION_SEC = 5.0;
const MICRO_EVENT_INTERVAL_SEC = 13.0;
const MICRO_EVENT_DURATION_SEC = 6.5;
const AUTO_SWALLOW_SEC = 4.6;
const WIND_ACCEL_X = 340;
const MISSION_INITIAL_COOLDOWN_SEC = 1.8;
const CLIMAX_WINDOW_SEC = 12.0;
const HITSTOP_DURATION_SEC = 0.045;
const IDLE_DANMAKU_INTERVAL_SEC = 4.5;

const MVP_GAG_PRIORITY: Record<MvpGagId, number> = {
  burn_tanaka_wig: 100,
  steal_influencer_phone: 95,
  harisen_air_save: 90,
  overstuff_gatling: 85,
  tiny_seed_snipe: 80,
  nostril_sneeze_blast: 75,
  hamster_mega_gulp: 70,
  collateral_bystander: 60,
  sparkle_heartthrob: 50,
  rookie_feeder: 0,
};

interface DirectorMissionDef {
  kind: DirectorMissionKind;
  duration: number;
  rewardScore: number;
  requiredItem?: ItemId;
}

const DIRECTOR_MISSIONS: readonly DirectorMissionDef[] = [
  { kind: 'burn_tanaka_wig', duration: 14, rewardScore: 750, requiredItem: 'wasabi' },
  { kind: 'feed_influencer_phone', duration: 14, rewardScore: 800, requiredItem: 'smartphone' },
  { kind: 'stuff_cheek_gulp', duration: 16, rewardScore: 850 },
  { kind: 'sneeze_blast_npc', duration: 13, rewardScore: 700 },
  { kind: 'tiny_seed_rage', duration: 13, rewardScore: 650, requiredItem: 'tiny_seed' },
  { kind: 'pelt_bystander', duration: 12, rewardScore: 650 },
  { kind: 'sour_lemon_face', duration: 13, rewardScore: 650, requiredItem: 'lemon' },
  { kind: 'sparkle_dentist', duration: 13, rewardScore: 700, requiredItem: 'toothbrush' },
];

const MICRO_EVENT_ROTATION: readonly MicroEventKind[] = [
  'plover_bird',
  'wind_gust',
  'closeup_frenzy',
];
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
const VALID_COSTUME_SET = new Set<string>(ALL_COSTUME_IDS);
const VALID_RANK_SET = new Set<string>(['S', 'A', 'B', 'C']);
const VALID_ACHIEVEMENT_SET = new Set<string>(ALL_ACHIEVEMENT_IDS);
const RANK_ORDER: Record<StageRank, number> = { S: 4, A: 3, B: 2, C: 1 };
const INTRO_DURATION_SEC = 1.2;
const INTRO_CLAP_PROGRESS = 0.28;
const ACHIEVEMENT_TOAST_SEC = 3.2;
const DEFAULT_SETTINGS: GameSettings = {
  bgmEnabled: true,
  sfxEnabled: true,
  voiceEnabled: true,
  danmakuEnabled: true,
};

interface SaveData {
  highScore: number;
  unlockedMoods: HippoMood[];
  coins?: number;
  unlockedCostumes?: CostumeId[];
  equippedCostume?: CostumeId;
  stageBestRanks?: Partial<Record<number, StageRank>>;
  unlockedAchievements?: AchievementId[];
  settings?: GameSettings;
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

interface LaunchSolution {
  startX: number;
  startY: number;
  vx: number;
  vy: number;
  g: number;
  flightTime: number;
  reticleX: number;
  reticleY: number;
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
  private readonly bystanders: BystanderRenderer;
  private readonly showtime: ShowtimeOverlayRenderer;
  private readonly sound: SoundEngine;
  private readonly effects: GagEffects;
  private readonly hud: HudController;
  private resizeObserver: ResizeObserver | null = null;

  // Responsive logical viewport
  private logicalW = 960;
  private logicalH = 600;
  private isPortrait = false;
  private dpr = 1;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private disposed = false;

  // Persistent save
  private highScore = 0;
  private unlockedMoods = new Set<HippoMood>(['idle']);
  private coins = 0;
  private unlockedCostumes = new Set<CostumeId>(['none']);
  private equippedCostume: CostumeId = 'none';
  private stageBestRanks: Partial<Record<number, StageRank>> = {};
  private unlockedAchievements = new Set<AchievementId>();
  private settings: GameSettings = { ...DEFAULT_SETTINGS };

  // Session state
  private lang: Language = 'zh';
  private mode: GameMode = 'variety';
  private phase: HudSnapshot['phase'] = 'title';
  private isPaused = false;
  private stageNumber = 1;
  private stageConfig: StageConfig = getStageConfig(1);
  private elapsedModeSec = 0;
  private timeLeft = 60;
  private score = 0;
  private combo = 0;
  private satisfaction = 65;
  private bloodSweat = 10;
  private clearedNoticeShown = false;

  // Onboarding coach & card feedback state
  private successfulThrows = 0;
  private trapDisposalHintShown = false;
  private trapHintElapsed = 0;
  private tapHintTimer = 0;
  private tapHintSlotIndex = -1;
  private slotBounceTimers: [number, number, number] = [0, 0, 0];
  private sandboxHighlightTimer = 0;
  private sandboxHighlightSlot = -1;

  // Hippo mood, movement & gags
  private headOffsetX = 0;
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
  private airborneOverPond = new Set<number>();
  private readonly nonSmashableUids = new Set<number>();
  private readonly smashedUids = new Set<number>();
  private traySlots: TraySlot[] = [];
  private beltScroll = 0;
  private floatingPops: FloatingPop[] = [];
  private drag: DragState | null = null;
  private pendingTimeouts: number[] = [];

  // Direction B: Eye-tracking dodge, cheek-stuffing, chaos props & toy hippo touch
  private scaredDodgeOffset = 0;
  private stuffedItems: ItemId[] = [];
  private autoSwallowTimer = 0;
  private watermelonEatCount = 0;
  private chaosProps = new Set<ChaosPropId>();
  private phoneBellyBuzzTimer = 5.5;
  private nostrilTwitch = 0;
  private nostrilGaspTimer = 0;
  private nostrilPokeCount = 0;
  private snoutPullPointerId: number | null = null;
  private snoutPullStartX = 0;
  private snoutPullStartY = 0;
  private snoutStretchX = 0;
  private snoutStretchY = 0;
  private snoutStretchVx = 0;
  private snoutStretchVy = 0;

  // Direction C: 4th-wall screen squeegee wiping & 13s variety micro-events
  private wipingPointerId: number | null = null;
  private wipeSfxCooldown = 0;
  private activeEvent: MicroEventKind = 'none';
  private eventTimeLeft = 0;
  private microEventCooldown = MICRO_EVENT_INTERVAL_SEC;
  private nextMicroEventIdx = 0;
  private windDir = 0;

  // Direction A: Bystander Victim NPCs & 8-Mission Director Kanpe Scheduler
  private tanakaPose: TanakaPose = 'idle';
  private tanakaTimer = 0;
  private tanakaSpeech = '';
  private influencerPose: InfluencerPose = 'idle';
  private influencerTimer = 0;
  private influencerSpeech = '';
  private viewerCountK = 6.0;
  private directorMission: DirectorMissionSnapshot | null = null;
  private missionsCleared = 0;
  private missionCooldown = MISSION_INITIAL_COOLDOWN_SEC;
  private missionResultTimer = 0;
  private lastMissionKind: DirectorMissionKind | null = null;

  // v5.0: Golden Prime-Time Special state
  private runCoinsEarned = 0;
  private isClimax = false;
  private climaxTriggered = false;
  private peakRatingPct = 14.0;
  private mvpGag: MvpGagId = 'rookie_feeder';
  private hitstopTimer = 0;
  private idleDanmakuTimer = 1.8;

  // v6.0: Commercial Retail Edition state
  private introTimer = 0;
  private introClapPlayed = false;
  private feverGauge = 0;
  private recentAchievement: { id: AchievementId; coins: number } | null = null;
  private achievementToastTimer = 0;
  private totalWipes = 0;
  private totalBlocks = 0;
  private totalMissionsClearedSession = 0;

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
  private readonly onVisibilityChangeBound = (): void => this.handleVisibilityChange();
  private readonly onBlurBound = (): void => this.handleWindowBlur();

  constructor(canvasEl: HTMLCanvasElement, uiRootEl: HTMLElement) {
    this.canvas = canvasEl;
    const context = canvasEl.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;

    this.hippo = new HippoRenderer();
    this.bystanders = new BystanderRenderer();
    this.showtime = new ShowtimeOverlayRenderer();
    this.sound = new SoundEngine();
    this.effects = new GagEffects();

    this.loadSave();
    this.applySettingsToSound();

    this.hud = new HudController(uiRootEl, canvasEl, {
      onStartGame: (mode, stageNumber) => this.startGame(mode, stageNumber),
      onReturnToTitle: () => this.returnToTitle(),
      onNextStage: () => this.nextStage(),
      onSelectLanguage: (lang) => this.setLanguage(lang),
      onToggleMute: () => this.toggleMute(),
      onTriggerUmbrella: () => this.triggerUmbrella(),
      onSandboxPickItem: (itemId) => this.sandboxLaunchItem(itemId),
      onCaptureMeme: () => this.captureMeme(),
      onSetPaused: (paused) => this.setPaused(paused),
      onSelectCostume: (costumeId) => this.selectCostume(costumeId),
      onUpdateSettings: (patch) => this.updateSettings(patch),
    });

    this.applyCopyForMood('idle');
    this.handleResize();
    this.initTrays();
    this.bindEvents();
    this.pushHudSnapshot(true);

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  // Dynamic responsive geometry getters
  private get baseHeadX(): number {
    return this.logicalW * 0.5;
  }

  private get baseHeadY(): number {
    if (this.phase === 'title' && this.isPortrait) {
      return Math.round(this.logicalH * 0.39);
    }
    return this.isPortrait ? Math.round(this.logicalH * 0.35) : 285;
  }

  private get trapZoneY(): number {
    return this.headY - (this.isPortrait ? 48 : 36);
  }

  private get trapZonePositions(): readonly [number, number] {
    const leftX = this.isPortrait ? 64 : 115;
    return [leftX, this.logicalW - leftX];
  }

  private get headX(): number {
    const safeLimit = this.isPortrait ? 136 : 240;
    const dodge = this.activeEvent === 'closeup_frenzy' ? 0 : this.scaredDodgeOffset;
    const clampedOffset = Math.max(-safeLimit, Math.min(safeLimit, this.headOffsetX + dodge));
    return this.baseHeadX + clampedOffset;
  }

  private get headY(): number {
    return this.baseHeadY;
  }

  private get jawTargetRadius(): number {
    return this.isPortrait ? 76 : 88;
  }

  private get beltTopY(): number {
    return this.isPortrait ? this.logicalH - 166 : this.logicalH - 134;
  }

  private get trayY(): number {
    return this.isPortrait ? this.logicalH - 86 : this.logicalH - 85;
  }

  private get trayW(): number {
    return this.isPortrait ? 158 : 192;
  }

  private get trayH(): number {
    return this.isPortrait ? 132 : 92;
  }

  private get beltSpan(): number {
    return this.isPortrait ? 660 : 1140;
  }

  private get stationaryTrayX(): readonly [number, number, number] {
    return this.isPortrait ? [94, 270, 446] : [215, 480, 745];
  }

  private get pondWaterY(): number {
    return this.headY + (this.isPortrait ? 128 : 122);
  }

  private get baseGravity(): number {
    return this.isPortrait ? 1850 : 1050;
  }

  public destroy(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.clearPendingTimeouts();
    this.sound.stopBgm();
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('blur', this.onBlurBound);
    document.removeEventListener('visibilitychange', this.onVisibilityChangeBound);
    this.canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    window.removeEventListener('pointercancel', this.onPointerUpBound);
  }

  public handleResize(): void {
    const prevPortrait = this.isPortrait;
    const prevSpan = this.beltSpan;

    const rect = this.canvas.getBoundingClientRect();
    const hasRect = rect.width > 0 && rect.height > 0;
    const w = hasRect ? rect.width : window.innerWidth;
    const h = hasRect ? rect.height : window.innerHeight;

    this.isPortrait = h > w * 1.02;

    if (this.isPortrait) {
      this.logicalW = 540;
      const aspect = w > 0 ? h / w : 1.65;
      this.logicalH = Math.round(Math.max(680, Math.min(1080, 540 * aspect)));
    } else {
      this.logicalW = 960;
      const aspect = w > 0 ? h / w : 600 / 960;
      this.logicalH = Math.round(Math.max(540, Math.min(720, 960 * aspect)));
    }

    if (this.isPortrait !== prevPortrait && this.traySlots.length > 0 && prevSpan > 0) {
      const ratio = this.beltSpan / prevSpan;
      this.beltScroll = (this.beltScroll * ratio) % this.beltSpan;
      for (const slot of this.traySlots) {
        slot.conveyorOffset *= ratio;
      }
      this.drag = null;
      this.wipingPointerId = null;
      this.snoutPullPointerId = null;
    }

    this.dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const targetW = Math.round(this.logicalW * this.dpr);
    const targetH = Math.round(this.logicalH * this.dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  public setPaused(paused: boolean): void {
    if (this.isPaused === paused) return;
    this.isPaused = paused;
    if (paused) {
      this.drag = null;
      this.wipingPointerId = null;
      this.snoutPullPointerId = null;
    }
    this.lastTimestamp = performance.now();
    this.pushHudSnapshot(true);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('blur', this.onBlurBound);
    document.addEventListener('visibilitychange', this.onVisibilityChangeBound);
    this.canvas.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound);
    window.addEventListener('pointercancel', this.onPointerUpBound);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.canvas);
    }
  }

  private handleVisibilityChange(): void {
    if (document.hidden && this.phase === 'playing' && !this.isPaused) {
      this.setPaused(true);
    }
  }

  private handleWindowBlur(): void {
    if (this.phase === 'playing' && !this.isPaused) {
      this.setPaused(true);
    }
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
      if (typeof parsed.coins === 'number' && Number.isFinite(parsed.coins)) {
        this.coins = Math.max(0, Math.floor(parsed.coins));
      }
      this.unlockedCostumes.add('none');
      if (Array.isArray(parsed.unlockedCostumes)) {
        for (const c of parsed.unlockedCostumes) {
          if (typeof c === 'string' && VALID_COSTUME_SET.has(c)) {
            this.unlockedCostumes.add(c as CostumeId);
          }
        }
      }
      if (
        typeof parsed.equippedCostume === 'string' &&
        VALID_COSTUME_SET.has(parsed.equippedCostume) &&
        this.unlockedCostumes.has(parsed.equippedCostume as CostumeId)
      ) {
        this.equippedCostume = parsed.equippedCostume as CostumeId;
      } else {
        this.equippedCostume = 'none';
      }
      if (
        parsed.stageBestRanks &&
        typeof parsed.stageBestRanks === 'object' &&
        !Array.isArray(parsed.stageBestRanks)
      ) {
        const nextRanks: Partial<Record<number, StageRank>> = {};
        for (const [key, val] of Object.entries(parsed.stageBestRanks)) {
          const stageNum = Number(key);
          if (
            Number.isInteger(stageNum) &&
            stageNum >= 1 &&
            stageNum <= STAGES.length &&
            typeof val === 'string' &&
            VALID_RANK_SET.has(val)
          ) {
            nextRanks[stageNum] = val as StageRank;
          }
        }
        this.stageBestRanks = nextRanks;
      }
      if (Array.isArray(parsed.unlockedAchievements)) {
        for (const ach of parsed.unlockedAchievements) {
          if (typeof ach === 'string' && VALID_ACHIEVEMENT_SET.has(ach)) {
            this.unlockedAchievements.add(ach as AchievementId);
          }
        }
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        this.settings = {
          bgmEnabled:
            typeof parsed.settings.bgmEnabled === 'boolean' ? parsed.settings.bgmEnabled : true,
          sfxEnabled:
            typeof parsed.settings.sfxEnabled === 'boolean' ? parsed.settings.sfxEnabled : true,
          voiceEnabled:
            typeof parsed.settings.voiceEnabled === 'boolean' ? parsed.settings.voiceEnabled : true,
          danmakuEnabled:
            typeof parsed.settings.danmakuEnabled === 'boolean'
              ? parsed.settings.danmakuEnabled
              : true,
        };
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
        coins: this.coins,
        unlockedCostumes: Array.from(this.unlockedCostumes),
        equippedCostume: this.equippedCostume,
        stageBestRanks: { ...this.stageBestRanks },
        unlockedAchievements: Array.from(this.unlockedAchievements),
        settings: { ...this.settings },
      };
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota / privacy errors.
    }
  }

  private applySettingsToSound(): void {
    this.sound.setBgmEnabled(this.settings.bgmEnabled);
    this.sound.setSfxEnabled(this.settings.sfxEnabled);
    this.sound.setVoiceEnabled(this.settings.voiceEnabled);
  }

  private updateSettings(patch: Partial<GameSettings>): void {
    this.sound.unlock();
    this.settings = {
      bgmEnabled:
        typeof patch.bgmEnabled === 'boolean' ? patch.bgmEnabled : this.settings.bgmEnabled,
      sfxEnabled:
        typeof patch.sfxEnabled === 'boolean' ? patch.sfxEnabled : this.settings.sfxEnabled,
      voiceEnabled:
        typeof patch.voiceEnabled === 'boolean' ? patch.voiceEnabled : this.settings.voiceEnabled,
      danmakuEnabled:
        typeof patch.danmakuEnabled === 'boolean'
          ? patch.danmakuEnabled
          : this.settings.danmakuEnabled,
    };
    this.applySettingsToSound();
    this.persistSave();
    this.pushHudSnapshot(true);
  }

  private awardCoins(amount: number): void {
    const delta = Math.floor(amount);
    if (delta <= 0) return;
    this.coins += delta;
    this.runCoinsEarned += delta;
    this.persistSave();
  }

  private unlockAchievement(id: AchievementId): void {
    if (this.unlockedAchievements.has(id)) return;
    const catalog = getAchievementCatalog(this.lang);
    const meta = catalog.find((item) => item.id === id);
    const rewardCoins = meta?.rewardCoins ?? 100;

    this.unlockedAchievements.add(id);
    this.awardCoins(rewardCoins);
    this.sound.playSfx('achievement');
    this.triggerHaptic([18, 16, 26]);
    this.recentAchievement = { id, coins: rewardCoins };
    this.achievementToastTimer = ACHIEVEMENT_TOAST_SEC;
    this.persistSave();
    this.pushHudSnapshot(true);
  }

  private activateFever(): void {
    const hx = this.headX;
    const hy = this.headY;
    this.feverGauge = 0;
    this.isFever = true;
    this.feverTimeLeft = FEVER_DURATION_SEC;
    this.tailHazardActive = false;
    this.tailHazardTimer = 0;
    this.tailHazardProgress = 0;
    this.endMicroEvent();
    this.sound.playSfx('fever');
    this.sound.startBgm('fever');
    this.burstDanmaku('climax_fever', 3, true);
    this.effects.triggerParticles('sparkles', hx, hy + 20);
    this.effects.triggerScreenShake(10, 0.4);
    this.triggerHaptic([24, 20, 32]);
    const feverText =
      this.lang === 'zh'
        ? '黃金狂熱 FEVER!!'
        : this.lang === 'ja'
          ? '黄金フィーバー突入!!'
          : 'GOLDEN FEVER x2!!';
    this.effects.triggerMangaImpact(feverText, 'fever', hx, hy - 82);
    this.setMood('shoujo_sparkle', 1.8);
    this.telopMain = feverText;
  }

  private chargeFeverGauge(amount: number): void {
    if (this.phase !== 'playing' || this.isFever || amount <= 0) return;
    this.feverGauge = Math.min(100, this.feverGauge + amount);
    if (this.feverGauge >= 100) {
      this.activateFever();
    }
  }

  private selectCostume(costumeId: CostumeId): void {
    if (!VALID_COSTUME_SET.has(costumeId)) return;
    this.sound.unlock();
    if (this.unlockedCostumes.has(costumeId)) {
      this.equippedCostume = costumeId;
      this.sound.playSfx('sparkle');
      this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'costume_equip'), 'hype');
      this.effects.triggerParticles('sparkles', this.headX, this.headY - 52);
      this.burstDanmaku('idle_chat', 2, true);
      if (costumeId !== 'none') {
        this.unlockAchievement('fashion_hippo');
      }
      this.persistSave();
      this.pushHudSnapshot(true);
      return;
    }

    const price = COSTUME_PRICES[costumeId] ?? 0;
    if (this.coins < price) {
      this.sound.playSfx('chin');
      return;
    }

    this.coins -= price;
    this.unlockedCostumes.add(costumeId);
    this.equippedCostume = costumeId;
    this.sound.playSfx('fever');
    this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'costume_equip'), 'hype');
    this.effects.triggerParticles('sparkles', this.headX, this.headY - 52);
    this.burstDanmaku('climax_fever', 3, true);
    if (costumeId !== 'none') {
      this.unlockAchievement('fashion_hippo');
    }
    this.persistSave();
    this.pushHudSnapshot(true);
  }

  private recordMvpGag(gag: MvpGagId): void {
    if (MVP_GAG_PRIORITY[gag] > MVP_GAG_PRIORITY[this.mvpGag]) {
      this.mvpGag = gag;
    }
  }

  private updatePeakRating(): void {
    const target = Math.max(1, this.mode === 'variety' ? this.stageConfig.targetScore : 5000);
    const scoreRatio = Math.min(1.1, this.score / target);
    const current =
      14.0 +
      scoreRatio * 52.0 +
      Math.min(18.0, this.combo * 2.2) +
      (this.isFever ? 14.0 : 0) +
      (this.isClimax ? 10.0 : 0) +
      (this.satisfaction / 100) * 12.0;
    const clamped = Math.max(14.0, Math.min(100.0, current));
    if (clamped > this.peakRatingPct) {
      this.peakRatingPct = Math.round(clamped * 10) / 10;
    }
  }

  private triggerHaptic(pattern: number | number[]): void {
    if (this.sound.isMuted()) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore unsupported or blocked haptics.
    }
  }

  private burstDanmaku(category: DanmakuCategory, count = 2, highlight = false): void {
    const pool = getDanmakuComments(this.lang, category);
    if (!pool || pool.length === 0) return;
    const available = [...pool];
    const spawns = Math.min(count, available.length);
    for (let i = 0; i < spawns; i++) {
      const idx = Math.floor(Math.random() * available.length);
      const line = available.splice(idx, 1)[0];
      if (line) {
        this.showtime.spawnDanmaku(line, highlight, this.logicalW);
      }
    }
  }

  private unlockMood(mood: HippoMood): void {
    if (!this.unlockedMoods.has(mood)) {
      this.unlockedMoods.add(mood);
      this.persistSave();
    }
  }

  private isTrapForCurrentState(def: ItemDefinition | undefined): boolean {
    if (!def) return false;
    return def.isTrap || (def.id === 'tiny_seed' && this.craving !== 'tiny_diet');
  }

  private resetComedyState(): void {
    this.scaredDodgeOffset = 0;
    this.stuffedItems = [];
    this.autoSwallowTimer = 0;
    this.watermelonEatCount = 0;
    this.chaosProps.clear();
    this.phoneBellyBuzzTimer = 5.5;
    this.nostrilTwitch = 0;
    this.nostrilGaspTimer = 0;
    this.nostrilPokeCount = 0;
    this.snoutPullPointerId = null;
    this.snoutStretchX = 0;
    this.snoutStretchY = 0;
    this.snoutStretchVx = 0;
    this.snoutStretchVy = 0;
    this.wipingPointerId = null;
    this.wipeSfxCooldown = 0;
    this.activeEvent = 'none';
    this.eventTimeLeft = 0;
    this.microEventCooldown = MICRO_EVENT_INTERVAL_SEC;
    this.windDir = 0;
    this.effects.setWindEffect(0);

    // Direction A: Bystander Victim NPCs & Director Kanpe Missions
    this.tanakaPose = 'idle';
    this.tanakaTimer = 0;
    this.tanakaSpeech = '';
    this.influencerPose = 'idle';
    this.influencerTimer = 0;
    this.influencerSpeech = '';
    this.viewerCountK = 6.0;
    this.directorMission = null;
    this.missionsCleared = 0;
    this.missionCooldown = MISSION_INITIAL_COOLDOWN_SEC;
    this.missionResultTimer = 0;
    this.lastMissionKind = null;
  }

  private startGame(mode: GameMode, stageNumber?: number): void {
    this.sound.unlock();
    this.clearPendingTimeouts();
    this.effects.reset();
    this.showtime.reset();
    this.resetComedyState();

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
    this.isPaused = false;
    this.elapsedModeSec = 0;
    this.score = 0;
    this.combo = 0;
    this.satisfaction = 70;
    this.bloodSweat = 8;
    this.clearedNoticeShown = false;

    this.runCoinsEarned = 0;
    this.isClimax = false;
    this.climaxTriggered = false;
    this.sound.setClimaxTempo(false);
    this.peakRatingPct = 14.0;
    this.mvpGag = 'rookie_feeder';
    this.hitstopTimer = 0;
    this.idleDanmakuTimer = 1.6;
    this.feverGauge = 0;
    this.introTimer = mode === 'variety' ? INTRO_DURATION_SEC : 0;
    this.introClapPlayed = false;

    this.successfulThrows = 0;
    this.trapDisposalHintShown = false;
    this.trapHintElapsed = 0;
    this.tapHintTimer = 0;
    this.tapHintSlotIndex = -1;
    this.slotBounceTimers = [0, 0, 0];
    this.sandboxHighlightTimer = 0;
    this.sandboxHighlightSlot = -1;

    this.headOffsetX = 0;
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
    this.airborneOverPond.clear();
    this.nonSmashableUids.clear();
    this.smashedUids.clear();
    this.floatingPops = [];
    this.drag = null;
    this.beltScroll = 0;
    this.initTrays();

    this.setMood('mouth_open', 999);
    this.burstDanmaku('idle_chat', 2, false);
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
    this.showtime.reset();
    this.resetComedyState();
    this.sound.setClimaxTempo(false);
    this.sound.stopBgm();
    this.phase = 'title';
    this.isPaused = false;
    this.headOffsetX = 0;
    this.isFever = false;
    this.feverTimeLeft = 0;
    this.feverGauge = 0;
    this.introTimer = 0;
    this.introClapPlayed = false;
    this.isClimax = false;
    this.climaxTriggered = false;
    this.hitstopTimer = 0;
    this.idleDanmakuTimer = 1.8;
    this.tailHazardActive = false;
    this.tailHazardProgress = 0;
    this.umbrellaActive = false;
    this.umbrellaVisualTimer = 0;
    this.thrownItems = [];
    this.airborneOverPond.clear();
    this.nonSmashableUids.clear();
    this.smashedUids.clear();
    this.floatingPops = [];
    this.drag = null;
    this.tapHintTimer = 0;
    this.sandboxHighlightTimer = 0;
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
    if (this.tanakaTimer > 0 && this.tanakaPose !== 'idle') {
      this.tanakaSpeech = getBystanderSpeech(this.lang, 'tanaka', this.tanakaPose);
    }
    if (this.influencerTimer > 0 && this.influencerPose !== 'idle') {
      this.influencerSpeech = getBystanderSpeech(this.lang, 'influencer', this.influencerPose);
    }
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

    const centerSlot = this.traySlots[1];
    if (!centerSlot) return;

    centerSlot.def = def;
    centerSlot.cooldown = 0;
    this.slotBounceTimers[1] = 0.65;
    this.sandboxHighlightSlot = 1;
    this.sandboxHighlightTimer = 3.2;
    this.tapHintSlotIndex = -1;
    this.tapHintTimer = 0;

    this.sound.playSfx('boing');
    this.pushHudSnapshot(true);
  }

  private triggerUmbrella(): void {
    this.sound.unlock();
    if (this.phase !== 'playing' || this.isPaused) return;

    const hx = this.headX;
    const hy = this.headY;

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
      this.effects.triggerParticles('sparkles', hx, hy + 10);
      const shieldText =
        this.lang === 'zh' ? '完美防禦!!' : this.lang === 'ja' ? 'ナイスガード!!' : 'NICE BLOCK!!';
      this.effects.triggerMangaImpact(shieldText, 'happy', hx, hy - 55);
      this.spawnPop(`+${gained}`, hx, hy - 95, '#2ecc71');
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
      this.triggerNpc('tanaka', 'mud_splashed', 2.2);
      this.scheduleNextTailHazard();
      this.totalBlocks += 1;
      if (this.totalBlocks >= 3) {
        this.unlockAchievement('umbrella_master');
      }
    } else {
      this.sound.playSfx('boing');
      const testText =
        this.lang === 'zh' ? '開遮待機！' : this.lang === 'ja' ? '傘オープン！' : 'UMBRELLA UP!';
      this.spawnPop(testText, hx, hy + 115, '#00a8e8');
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
    const initialIds: ItemId[] = ['tiny_seed', 'watermelon', 'cabbage'];
    this.traySlots = initialIds.map((id, idx) => ({
      slotIndex: idx,
      def: ITEM_CATALOG[id],
      cooldown: 0,
      conveyorOffset: idx * (this.beltSpan / 3),
    }));
  }

  private refillSlot(slot: TraySlot): void {
    const used = new Set<ItemId>();
    for (const s of this.traySlots) {
      if (s.slotIndex !== slot.slotIndex) used.add(s.def.id);
    }

    let bias: { itemId: ItemId; multiplier: number } | undefined;
    const missionItem =
      this.directorMission?.status === 'active' ? this.directorMission.requiredItem : undefined;
    if (missionItem && !used.has(missionItem)) {
      bias = { itemId: missionItem, multiplier: 6.0 };
    } else if (this.hasDirtyTeeth && !used.has('toothbrush')) {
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
    if (!slot) return this.stationaryTrayX[slotIndex] ?? this.baseHeadX;
    if (this.stageConfig.conveyorSpeed <= 0) {
      return this.stationaryTrayX[slotIndex] ?? this.baseHeadX;
    }
    const span = this.beltSpan;
    const margin = this.isPortrait ? 60 : 90;
    const raw = (slot.conveyorOffset - this.beltScroll) % span;
    const wrapped = raw < 0 ? raw + span : raw;
    return wrapped - margin;
  }

  private getLogicalPoint(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? this.logicalW / rect.width : 1;
    const scaleY = rect.height > 0 ? this.logicalH / rect.height : 1;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  private hitTestTray(x: number, y: number): number {
    const halfH = this.trayH / 2 + 16;
    const halfW = this.trayW / 2 + 8;
    if (y < this.trayY - halfH || y > this.trayY + halfH) return -1;
    for (let i = 0; i < this.traySlots.length; i++) {
      const tx = this.getTrayX(i);
      if (Math.abs(x - tx) <= halfW) {
        return i;
      }
    }
    return -1;
  }

  private capturePointerSafely(pointerId: number): void {
    if (this.canvas.setPointerCapture) {
      try {
        this.canvas.setPointerCapture(pointerId);
      } catch {
        // Ignore synthetic pointer events without active capture ID.
      }
    }
  }

  private performScreenWipe(x: number, y: number, isMove: boolean): void {
    if (!this.effects.hasScreenMess()) return;
    const wiped = this.effects.wipeScreenAt(x, y, this.logicalW, this.logicalH);
    if ((isMove || wiped > 0) && this.wipeSfxCooldown <= 0) {
      this.sound.playSfx('squeak_wipe');
      this.wipeSfxCooldown = 0.18;
    }
    if (wiped > 0) {
      const gained = this.addScore(30 * wiped);
      this.totalWipes += wiped;
      this.effects.triggerParticles('sparkles', x, y);
      this.spawnPop(`+${gained} ✨`, x, y - 18, '#38bdf8');
      if (this.totalWipes >= 3) {
        this.unlockAchievement('squeaky_cleaner');
      }
      if (!this.effects.hasScreenMess()) {
        this.sound.playSfx('sparkle');
        this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'screen_clean'), 'hype');
        const cleanMsg =
          this.lang === 'zh'
            ? '✨ 鏡頭抹乾淨晒!'
            : this.lang === 'ja'
              ? '✨ レンズピッカピカ!'
              : '✨ LENS SQUEAKY CLEAN!';
        this.spawnPop(cleanMsg, this.logicalW * 0.5, this.headY - 92, '#ffd60a');
        this.pushHudSnapshot(true);
      }
    }
  }

  private spawnOutwardSpitItems(ids: readonly ItemId[], originX: number, originY: number): void {
    const total = Math.max(1, ids.length);
    for (let idx = 0; idx < ids.length; idx++) {
      const def = ITEM_CATALOG[ids[idx]] ?? ITEM_CATALOG.watermelon;
      const spread = total === 1 ? 0 : (idx / (total - 1) - 0.5) * 1.7;
      const speed = 380 + (idx % 2) * 75;
      const uid = this.nextUid++;
      this.nonSmashableUids.add(uid);
      this.thrownItems.push({
        uid,
        def,
        x: originX + spread * 16,
        y: originY,
        vx: Math.sin(spread) * speed,
        vy: -340 - Math.cos(spread) * 150,
        scale: 0.96,
        rotation: spread * 0.4,
        vRot: (idx % 2 === 0 ? 1 : -1) * 13.5,
        bounced: true,
        consumed: false,
      });
    }
  }

  private getBystanderRenderState(): BystanderRenderState {
    const railY = Math.round(this.headY + 147 * (this.isPortrait ? 0.86 : 1.0));
    return {
      tanakaPose: this.tanakaPose,
      tanakaTimer: this.tanakaTimer,
      tanakaSpeech: this.tanakaSpeech,
      influencerPose: this.influencerPose,
      influencerTimer: this.influencerTimer,
      influencerSpeech: this.influencerSpeech,
      viewerCountK: this.viewerCountK,
      isPortrait: this.isPortrait,
      isFever: this.isFever,
      railY,
      time: this.time,
    };
  }

  private triggerNpc(npc: NpcId, pose: TanakaPose | InfluencerPose, durationSec = 2.8): void {
    const speech = getBystanderSpeech(this.lang, npc, pose);
    if (npc === 'tanaka') {
      this.tanakaPose = pose as TanakaPose;
      this.tanakaTimer = durationSec;
      this.tanakaSpeech = speech;
    } else {
      this.influencerPose = pose as InfluencerPose;
      this.influencerTimer = durationSec;
      this.influencerSpeech = speech;
      if (pose === 'phone_stolen' || pose === 'viral_hype') {
        this.viewerCountK = 99.9;
      } else if (pose === 'mud_splashed') {
        this.viewerCountK = 2.4;
      }
    }
  }

  private ensureMissionItemOnDeck(requiredItem: ItemId): void {
    if (this.traySlots.length === 0) return;
    if (this.traySlots.some((s) => s.def.id === requiredItem)) return;

    const isCravedId = (id: ItemId): boolean =>
      (this.craving === 'toothbrush' && id === 'toothbrush') ||
      (this.craving === 'tiny_diet' && id === 'tiny_seed') ||
      id === 'golden_melon';

    const notDragged = this.traySlots.filter((s) => this.drag?.slotIndex !== s.slotIndex);
    const pool = notDragged.length > 0 ? notDragged : this.traySlots;
    const nonCraved = pool.filter((s) => !isCravedId(s.def.id));
    const pickPool = nonCraved.length > 0 ? nonCraved : pool;
    const target = pickPool[Math.floor(Math.random() * pickPool.length)] ?? pickPool[0];
    if (!target) return;

    target.def = ITEM_CATALOG[requiredItem];
    target.cooldown = 0;
    this.slotBounceTimers[target.slotIndex] = 0.65;
  }

  private startNextDirectorMission(): void {
    const pool = DIRECTOR_MISSIONS.filter((m) => m.kind !== this.lastMissionKind);
    const def = pool[Math.floor(Math.random() * pool.length)] ?? DIRECTOR_MISSIONS[0];
    this.lastMissionKind = def.kind;
    this.directorMission = {
      kind: def.kind,
      timeLeft: def.duration,
      duration: def.duration,
      rewardScore: def.rewardScore,
      progress: 0,
      goal: 1,
      requiredItem: def.requiredItem,
      status: 'active',
    };
    if (def.requiredItem) {
      this.ensureMissionItemOnDeck(def.requiredItem);
    }
    const copy = getDirectorMissionCopy(this.lang, def.kind);
    this.sound.playSfx('hyoshigi');
    this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'mission_new'), 'hype');
    this.spawnPop(`${copy.badge} ${copy.title}`, this.logicalW * 0.5, this.headY - 118, '#ffd60a');
    this.pushHudSnapshot(true);
  }

  private notifyMissionEvent(kind: DirectorMissionKind): void {
    if (this.phase !== 'playing') return;
    const m = this.directorMission;
    if (!m || m.status !== 'active' || m.kind !== kind) return;
    m.progress = Math.min(m.goal, m.progress + 1);
    if (m.progress >= m.goal) {
      this.completeDirectorMission();
    } else {
      this.pushHudSnapshot(true);
    }
  }

  private completeDirectorMission(): void {
    const m = this.directorMission;
    if (!m || m.status !== 'active') return;
    m.status = 'cleared';
    m.progress = m.goal;
    this.missionResultTimer = 1.8;
    this.missionCooldown = 3.2;
    this.missionsCleared += 1;

    const gained = this.addScore(m.rewardScore);
    this.awardCoins(80);
    this.satisfaction = Math.min(100, this.satisfaction + 12);
    this.bloodSweat = Math.max(0, this.bloodSweat - 12);
    this.viewerCountK = 99.9;
    this.hitstopTimer = HITSTOP_DURATION_SEC;
    this.triggerHaptic([20, 18, 30]);
    this.burstDanmaku('mission_clear', 3, true);

    // Keep any fresh slapstick victim pose visible during the CLEAR banner before cheering!
    if (this.tanakaPose === 'idle' || this.tanakaPose === 'cheering') {
      this.triggerNpc('tanaka', 'cheering', 2.4);
    } else {
      const prevTanaka = this.tanakaPose;
      this.schedule(1800, () => {
        if (this.phase === 'playing' && this.tanakaPose === prevTanaka) {
          this.triggerNpc('tanaka', 'cheering', 1.8);
        }
      });
    }
    if (this.influencerPose === 'idle' || this.influencerPose === 'viral_hype') {
      this.triggerNpc('influencer', 'viral_hype', 2.4);
    } else {
      const prevInfluencer = this.influencerPose;
      this.schedule(1800, () => {
        if (this.phase === 'playing' && this.influencerPose === prevInfluencer) {
          this.triggerNpc('influencer', 'viral_hype', 1.8);
        }
      });
    }

    this.sound.playSfx('audience_laugh');
    this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'mission_clear'), 'hype');
    this.effects.triggerParticles('sparkles', this.headX, this.headY - 12);
    const copy = getDirectorMissionCopy(this.lang, m.kind);
    const clearBanner = `${copy.clearShout} +${gained}`;
    this.effects.triggerMangaImpact(clearBanner, 'fever', this.headX, this.headY - 82);
    this.spawnPop(clearBanner, this.logicalW * 0.5, this.headY - 116, '#ffd60a');
    this.telopMain = clearBanner;
    this.totalMissionsClearedSession += 1;
    if (this.totalMissionsClearedSession >= 5) {
      this.unlockAchievement('director_pet');
    }
    this.chargeFeverGauge(35);
    this.pushHudSnapshot(true);
  }

  private triggerPondSplash(
    item: ThrownItem,
    rawX: number,
    rawY: number,
    ui: ReturnType<typeof getUiText>,
  ): void {
    const splashX = Math.max(36, Math.min(this.logicalW - 36, rawX));
    const splashY = Math.min(rawY, this.beltTopY - 35);
    this.effects.triggerParticles('water_splash', splashX, splashY);
    item.consumed = true;

    if (this.isTrapForCurrentState(item.def) && this.mode !== 'sandbox') {
      const gained = this.addScore(50);
      this.awardCoins(15);
      this.combo += 1;
      this.successfulThrows += 1;
      this.trapDisposalHintShown = true;
      this.bloodSweat = Math.max(0, this.bloodSweat - 6);
      this.sound.playSfx('shield_ok');
      const bonusLabel = ui.pondSafeBonus.replace('+50', `+${gained}`);
      this.spawnPop(bonusLabel, splashX, Math.max(92, splashY - 40), '#00d4ff');
      this.telopMain = bonusLabel;
      this.chargeFeverGauge(10);
    } else if (!this.isTrapForCurrentState(item.def)) {
      this.sound.playSfx('boing');
      if (!this.isFever && this.mode !== 'sandbox') {
        this.combo = 0;
      }
      this.spawnPop(ui.pondMissFood, splashX, Math.max(92, splashY - 36), '#38bdf8');
    }
  }

  private handleNostrilPoke(px: number, py: number): void {
    this.nostrilTwitch = 1.0;
    this.nostrilPokeCount += 1;
    if (this.nostrilPokeCount >= 2) {
      this.triggerGiantSneeze(false);
      return;
    }
    this.sound.playSfx('boing');
    this.nostrilGaspTimer = 2.5;
    this.mood = 'mouth_open';
    this.moodTimer = 999;
    if (this.phase === 'title') {
      this.titleMoodTimer = 2.6;
    }
    const gaspText =
      this.lang === 'zh'
        ? '👃 痕呀…哈…!'
        : this.lang === 'ja'
          ? '👃 ムズムズ…ハッ…!'
          : '👃 TICKLE... AH...!';
    this.spawnPop(gaspText, px, py - 24, '#ffd60a');
    this.pushHudSnapshot(true);
  }

  private triggerGiantSneeze(fromBirdPeck: boolean): void {
    this.nostrilPokeCount = 0;
    this.nostrilGaspTimer = 0;
    this.nostrilTwitch = 1.0;

    const hx = this.headX;
    const hy = this.headY;

    this.sound.playSfx('sneeze');
    if (this.phase === 'title') {
      this.effects.triggerScreenShake(12, 0.38);
      this.effects.triggerParticles('water_splash', hx, hy - 10);
      this.effects.triggerParticles('sparkles', hx, hy - 18);
      const toySneezeLabel =
        this.lang === 'zh'
          ? '🤧 哈啾!!'
          : this.lang === 'ja'
            ? '🤧 ハクション!!'
            : '🤧 ACHOO!!';
      this.spawnPop(toySneezeLabel, hx, hy - 96, '#ffd60a');
      this.mood = 'balloon_shock';
      this.titleMoodTimer = 1.1;
      return;
    }

    if (fromBirdPeck) {
      this.sound.playSfx('audience_laugh');
    }
    this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'sneeze'), 'tsukkomi');
    this.effects.addScreenSplatter('sneeze_snot', 0.48, 0.38);
    this.effects.triggerScreenShake(15, 0.45);
    this.effects.triggerParticles('water_splash', hx, hy - 10);

    if (this.stuffedItems.length > 0) {
      this.spawnOutwardSpitItems(this.stuffedItems, hx, hy + 20);
      this.stuffedItems = [];
      this.autoSwallowTimer = 0;
    }

    const gained = this.addScore(150);
    this.bloodSweat = Math.max(0, this.bloodSweat - 8);
    const sneezeLabel =
      this.lang === 'zh'
        ? `🤧 噴嚏大爆發! +${gained}`
        : this.lang === 'ja'
          ? `🤧 大クシャミ爆発! +${gained}`
          : `🤧 GIANT SNEEZE! +${gained}`;
    this.effects.triggerMangaImpact(sneezeLabel, 'tsukkomi', hx, hy - 76);
    this.spawnPop(sneezeLabel, hx, hy - 106, '#a3e635');
    this.telopMain = sneezeLabel;
    this.setMood('balloon_shock', 1.1);
    this.triggerNpc('tanaka', 'sneeze_blown', 3.2);
    this.burstDanmaku('sneeze_mess', 2, true);
    this.recordMvpGag('nostril_sneeze_blast');
    this.unlockAchievement('sneeze_typhoon');
    this.notifyMissionEvent('sneeze_blast_npc');
    this.pushHudSnapshot(true);
  }

  private executeMegaGulp(manualSlap: boolean): void {
    if (this.stuffedItems.length === 0) return;
    const count = this.stuffedItems.length;
    const manualMultTable: Record<number, number> = {
      1: 1.0,
      2: 1.5,
      3: 2.1,
      4: 3.0,
    };
    const mult = manualSlap ? (manualMultTable[count] ?? 3.0) : 0.8;

    let stackBase = 0;
    for (const id of this.stuffedItems) {
      stackBase += Math.round((ITEM_CATALOG[id]?.baseScore ?? 180) * 0.65);
    }

    this.stuffedItems = [];
    this.autoSwallowTimer = 0;

    if (manualSlap) {
      this.combo += 1;
    }
    const gained = this.addScore(Math.round(stackBase * mult));
    this.satisfaction = Math.min(100, this.satisfaction + count * (manualSlap ? 4 : 2));
    this.bloodSweat = Math.max(0, this.bloodSweat - count * (manualSlap ? 3 : 1));

    const hx = this.headX;
    const hy = this.headY;
    this.sound.playSfx('mega_gulp');

    const isManualMegaGulp = count >= 2 && manualSlap;
    if (isManualMegaGulp) {
      this.awardCoins(50);
      this.hitstopTimer = HITSTOP_DURATION_SEC;
      this.triggerHaptic([16, 16, 24]);
      this.burstDanmaku('mega_gulp', 3, true);
      this.recordMvpGag('hamster_mega_gulp');
      this.sound.playSfx('audience_laugh');
      this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'mega_gulp'), 'hype');
      this.effects.triggerParticles('sparkles', hx, hy + 16);
      this.effects.triggerScreenShake(8 + count * 2, 0.35);
      this.effects.triggerMangaImpact(`ゴクンッ!! ×${mult}`, 'fever', hx, hy - 78);
      const gulpPop =
        this.lang === 'zh'
          ? `ゴクンッ!! 大吞 ×${mult} +${gained}`
          : this.lang === 'ja'
            ? `ゴクンッ!! 丸呑み ×${mult} +${gained}`
            : `MEGA GULP ×${mult}! +${gained}`;
      this.spawnPop(gulpPop, hx, hy - 108, '#ffd60a');
      this.telopMain = gulpPop;
      this.triggerNpc('tanaka', 'cheering', 2.4);
      this.triggerNpc('influencer', 'viral_hype', 2.4);
      if (count >= 4) {
        this.unlockAchievement('hamster_gulp_4');
      }
      this.notifyMissionEvent('stuff_cheek_gulp');
    } else {
      this.spawnPop(`+${gained}`, hx, hy - 96, '#2ecc71');
    }

    this.setMood('chewing_happy', this.activeEvent === 'closeup_frenzy' ? 0.42 : 0.95);
    if (isManualMegaGulp) {
      this.chargeFeverGauge(25);
    }
    this.pushHudSnapshot(true);
  }

  private handlePointerDown(e: PointerEvent): void {
    this.sound.unlock();
    if (this.phase === 'title') {
      const pt = this.getLogicalPoint(e.clientX, e.clientY);
      const state = this.getRenderState();
      if (this.mood !== 'tail_propeller') {
        const nostril = this.hippo.getNostrilHitbox(state);
        const nostrilR = nostril.radius + 10;
        const hitLeft = Math.hypot(pt.x - nostril.leftX, pt.y - nostril.y) <= nostrilR;
        const hitRight = Math.hypot(pt.x - nostril.rightX, pt.y - nostril.y) <= nostrilR;
        if (hitLeft || hitRight) {
          this.capturePointerSafely(e.pointerId);
          this.handleNostrilPoke(pt.x, pt.y);
          return;
        }
        const snout = this.hippo.getSnoutBounceZone(state);
        if (Math.hypot(pt.x - snout.x, pt.y - snout.y) <= snout.radius * 1.2) {
          this.capturePointerSafely(e.pointerId);
          this.snoutPullPointerId = e.pointerId;
          this.snoutPullStartX = pt.x;
          this.snoutPullStartY = pt.y;
          this.snoutStretchVx = 0;
          this.snoutStretchVy = 0;
          this.mood = 'mouth_open';
          this.titleMoodTimer = 2.6;
        }
      }
      return;
    }
    if (this.phase !== 'playing' || this.isPaused || this.introTimer > 0) return;

    const pt = this.getLogicalPoint(e.clientX, e.clientY);
    const hx = this.headX;
    const hy = this.headY;

    const hitIdx = this.hitTestTray(pt.x, pt.y);
    if (hitIdx >= 0) {
      const slot = this.traySlots[hitIdx];
      if (slot.cooldown > 0) return;

      const edgePad = this.isPortrait ? 64 : 90;
      const originX = Math.max(edgePad, Math.min(this.logicalW - edgePad, this.getTrayX(hitIdx)));
      this.drag = {
        slotIndex: hitIdx,
        originX,
        originY: this.trayY,
        startX: pt.x,
        startY: pt.y,
        currX: pt.x,
        currY: pt.y,
        moved: false,
        pointerId: e.pointerId,
      };
      this.capturePointerSafely(e.pointerId);
      return;
    }

    // Upper stage interactions (Harisen mid-air smash save, 4th-wall squeegee & direct hippo touch)
    if (pt.y < this.beltTopY - 12) {
      // 0. Mid-Air Harisen Paper-Fan Smash Save! (checked BEFORE screen wipe / snout pull)
      for (const item of this.thrownItems) {
        if (
          item.consumed ||
          !item.bounced ||
          this.nonSmashableUids.has(item.uid) ||
          item.def.isTrap ||
          item.y >= this.beltTopY - 20
        ) {
          continue;
        }
        const smashR = Math.max(72, item.def.radius + 36);
        if (Math.hypot(pt.x - item.x, pt.y - item.y) <= smashR) {
          const flightTime = 0.24;
          const g = this.getEffectiveGravity(item.def);
          const windAx = this.activeEvent === 'wind_gust' ? this.windDir * WIND_ACCEL_X : 0;
          item.vx = (hx - item.x - 0.5 * windAx * flightTime * flightTime) / flightTime;
          item.vy = (hy + 22 - item.y - 0.5 * g * flightTime * flightTime) / flightTime;
          item.vRot = (item.x < hx ? 1 : -1) * 18;
          item.bounced = false;
          this.smashedUids.add(item.uid);

          this.mood = 'mouth_open';
          this.mouthOpenAmount = 1.0;
          this.effects.triggerHarisenSlap(item.x, item.y);
          this.effects.triggerScreenShake(9, 0.25);
          this.hitstopTimer = HITSTOP_DURATION_SEC;
          this.triggerHaptic([18, 20, 28]);
          this.sound.playSfx('hyoshigi');
          this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'harisen_save'), 'hype');
          const gained = this.addScore(300);
          this.awardCoins(50);
          this.burstDanmaku('harisen_save', 3, true);
          this.recordMvpGag('harisen_air_save');
          this.spawnPop(`+${gained} ⚡!`, item.x, item.y - 26, '#ffd60a');
          this.unlockAchievement('harisen_savior');
          this.chargeFeverGauge(28);
          this.pushHudSnapshot(true);
          return;
        }
      }

      this.wipingPointerId = e.pointerId;
      this.capturePointerSafely(e.pointerId);
      if (this.effects.hasScreenMess()) {
        this.performScreenWipe(pt.x, pt.y, false);
      }

      // 1. Toothbrush rapid-click scrub bonus window
      if (this.scrubTimer > 0) {
        const dx = pt.x - hx;
        const dy = pt.y - (hy + 12);
        const scrubR = this.isPortrait ? 132 : 150;
        if (dx * dx + dy * dy <= scrubR * scrubR) {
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

      const state = this.getRenderState();

      // 2. Nostril Poke -> pre-sneeze gasp on 1st poke, GIANT SNEEZE on 2nd poke!
      if (this.mood !== 'tail_propeller') {
        const nostril = this.hippo.getNostrilHitbox(state);
        const nostrilR = nostril.radius + 10;
        const hitLeft = Math.hypot(pt.x - nostril.leftX, pt.y - nostril.y) <= nostrilR;
        const hitRight = Math.hypot(pt.x - nostril.rightX, pt.y - nostril.y) <= nostrilR;
        if (hitLeft || hitRight) {
          this.handleNostrilPoke(pt.x, pt.y);
          return;
        }

        // 3. Chin / Bulging Cheek Slap -> MEGA GULP!
        if (this.stuffedItems.length >= 1) {
          const chin = this.hippo.getChinSlapZone(state);
          if (Math.hypot(pt.x - chin.x, pt.y - chin.y) <= chin.radius + 12) {
            this.executeMegaGulp(true);
            return;
          }
        }

        // 4. Squishy Rubber Snout Pull
        const snout = this.hippo.getSnoutBounceZone(state);
        if (Math.hypot(pt.x - snout.x, pt.y - snout.y) <= snout.radius * 1.2) {
          this.snoutPullPointerId = e.pointerId;
          this.snoutPullStartX = pt.x;
          this.snoutPullStartY = pt.y;
          this.snoutStretchVx = 0;
          this.snoutStretchVy = 0;
          if (this.mood === 'idle') {
            this.setMood('mouth_open', 999);
          }
        }
      }
    }
  }

  private handlePointerMove(e: PointerEvent): void {
    if (this.isPaused) {
      this.drag = null;
      this.wipingPointerId = null;
      this.snoutPullPointerId = null;
      return;
    }

    if (this.drag && e.pointerId === this.drag.pointerId) {
      const pt = this.getLogicalPoint(e.clientX, e.clientY);
      this.drag.currX = pt.x;
      this.drag.currY = pt.y;
      const dist = Math.hypot(pt.x - this.drag.startX, pt.y - this.drag.startY);
      if (dist > 14) {
        this.drag.moved = true;
      }
      return;
    }

    if (this.phase !== 'playing' && this.phase !== 'title') return;
    if (this.wipingPointerId !== e.pointerId && this.snoutPullPointerId !== e.pointerId) return;

    const pt = this.getLogicalPoint(e.clientX, e.clientY);

    if (this.wipingPointerId === e.pointerId && this.effects.hasScreenMess()) {
      this.performScreenWipe(pt.x, pt.y, true);
    }

    if (this.snoutPullPointerId === e.pointerId) {
      const dx = pt.x - this.snoutPullStartX;
      const dy = pt.y - this.snoutPullStartY;
      this.snoutStretchX = Math.max(-72, Math.min(72, dx * 0.65));
      this.snoutStretchY = Math.max(-58, Math.min(58, dy * 0.65));
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (this.wipingPointerId === e.pointerId) {
      this.wipingPointerId = null;
    }
    if (this.snoutPullPointerId === e.pointerId) {
      this.snoutPullPointerId = null;
      if (Math.hypot(this.snoutStretchX, this.snoutStretchY) > 10) {
        this.sound.playSfx('boing');
      }
    }

    if (!this.drag || e.pointerId !== this.drag.pointerId) return;
    const d = this.drag;
    this.drag = null;

    const slot = this.traySlots[d.slotIndex];
    if (!slot || slot.cooldown > 0 || this.phase !== 'playing' || this.isPaused || this.introTimer > 0) {
      return;
    }

    const dist = Math.hypot(d.currX - d.startX, d.currY - d.startY);
    if (!d.moved || dist < 24) {
      // Unified aim-and-throw: tapping alone never auto-aims into the mouth!
      this.sound.playSfx('boing');
      this.slotBounceTimers[d.slotIndex] = 0.5;
      this.tapHintTimer = 2.4;
      this.tapHintSlotIndex = d.slotIndex;
      return;
    }

    const launch = this.computeDragLaunch(d, slot.def);
    this.launchItemWithVelocity(slot.def, launch.startX, launch.startY, launch.vx, launch.vy);
    this.tapHintTimer = 0;
    this.tapHintSlotIndex = -1;
    if (d.slotIndex === this.sandboxHighlightSlot) {
      this.sandboxHighlightTimer = 0;
      this.sandboxHighlightSlot = -1;
    }
    slot.cooldown = this.activeEvent === 'closeup_frenzy' ? 0.12 : 0.52;
    this.refillSlot(slot);
  }

  private getEffectiveGravity(def: ItemDefinition): number {
    const base = this.baseGravity;
    if (def.id === 'balloon') return base * 0.46;
    if (def.id === 'rock') return base * 1.25;
    return base;
  }

  private computeDragLaunch(d: DragState, def: ItemDefinition): LaunchSolution {
    const dx = d.currX - d.startX;
    const dy = d.currY - d.startY;
    const startX = d.originX;
    const startY = d.originY - 12;
    const g = this.getEffectiveGravity(def);
    const mouthY = this.headY + 24;
    const climbToMouth = Math.max(120, startY - mouthY);

    let targetX: number;
    let peakY: number;

    if (dy < -20) {
      // Natural mobile upward flick/drag toward desired spot
      const upDist = Math.min(340, -dy);
      const fullSwipeDist = this.isPortrait ? 250 : 175;
      const upFrac = Math.min(1, Math.max(0, (upDist - 20) / fullSwipeDist));
      const horizGain = this.isPortrait ? 1.15 : 1.18;
      targetX = startX + dx * horizGain;

      // Scales from low forward toss (~52% climb) through mouth arc (~112%) up to high lob (~135%)
      const peakLift = climbToMouth * (0.56 + upFrac * 0.84);
      peakY = Math.max(28, startY - peakLift);
    } else if (dy >= 20) {
      // Classic pull-back slingshot
      const downDist = Math.min(180, dy);
      const fullPullDist = this.isPortrait ? 78 : 102;
      const downFrac = Math.min(1, Math.max(0, (downDist - 20) / fullPullDist));
      const horizGain = this.isPortrait ? 2.15 : 2.35;
      targetX = startX - dx * horizGain;

      const peakLift = climbToMouth * (0.58 + downFrac * 0.8);
      peakY = Math.max(28, startY - peakLift);
    } else {
      // Shallow sideways flick (handy for sweeping a trap straight off into the pond)
      targetX = startX + dx * 1.45;
      peakY = Math.max(36, mouthY - 22);
    }

    targetX = Math.max(34, Math.min(this.logicalW - 34, targetX));

    // Solve exact ballistic trajectory through apex peakY landing at targetY
    const apexY = Math.min(peakY, startY - 38);
    const targetY = apexY <= mouthY - 4 ? mouthY : apexY;
    const hUp = Math.max(18, startY - apexY);
    const hDown = Math.max(0, targetY - apexY);

    const vy = -Math.sqrt(2 * g * hUp);
    const tUp = -vy / g;
    const tDown = Math.sqrt((2 * hDown) / g);
    const flightTime = Math.max(0.28, tUp + tDown);
    const vx = (targetX - startX) / flightTime;
    const windAx = this.activeEvent === 'wind_gust' ? this.windDir * WIND_ACCEL_X : 0;

    return {
      startX,
      startY,
      vx,
      vy,
      g,
      flightTime,
      reticleX: startX + vx * flightTime + 0.5 * windAx * flightTime * flightTime,
      reticleY: startY + vy * flightTime + 0.5 * g * flightTime * flightTime,
    };
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.repeat) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'm' || e.key === 'M') {
      this.toggleMute();
      return;
    }

    if (e.key === 'Escape' && this.phase === 'playing') {
      e.preventDefault();
      this.setPaused(!this.isPaused);
      return;
    }

    if (this.phase !== 'playing' || this.isPaused) return;

    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      this.triggerUmbrella();
    }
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
    const climaxMult = this.isClimax ? 1.5 : 1;
    const finalDelta = Math.round(baseDelta * comboMult * feverMult * climaxMult);
    this.score = Math.max(0, this.score + finalDelta);
    this.updatePeakRating();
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
    const clampedX = Math.max(82, Math.min(this.logicalW - 82, x));
    const clampedY = Math.max(46, Math.min(this.beltTopY - 24, y));
    this.floatingPops.push({
      text,
      x: clampedX,
      y: clampedY,
      vy: -78,
      life: 0,
      maxLife: 1.05,
      color,
    });
  }

  private handleChewableFoodCatch(
    def: ItemDefinition,
    perfectMult: number,
    eventMult: number,
  ): void {
    const hx = this.headX;
    const hy = this.headY;
    const mouthX = hx;
    const mouthY = hy + 20;

    if (this.stuffedItems.length < 4) {
      this.stuffedItems.push(def.id);
      this.autoSwallowTimer = AUTO_SWALLOW_SEC;
      this.combo += 1;

      const biteScore = Math.round(def.baseScore * 0.45 * perfectMult * eventMult);
      const gained = this.addScore(biteScore);
      this.awardCoins(20);
      this.burstDanmaku('good_food', 1, false);
      this.satisfaction = Math.min(100, this.satisfaction + def.satisfactionDelta);
      this.bloodSweat = Math.max(0, this.bloodSweat + def.bloodSweatDelta);

      if (def.id === 'watermelon') {
        this.watermelonEatCount += 1;
        if (this.watermelonEatCount >= 2) {
          this.chaosProps.add('watermelon_helmet');
        }
      }
      if (def.id === 'pumpkin' || def.id === 'cabbage') {
        this.hasDirtyTeeth = true;
        this.craving = 'toothbrush';
        this.cravingTimer = 14;
      }

      this.sound.playSfx('chomp');
      this.effects.triggerParticles(
        def.id === 'watermelon' ? 'watermelon_juice' : 'sparkles',
        mouthX,
        mouthY,
      );
      const copy = getReactionCopy(this.lang, 'chewing_happy');
      this.effects.triggerMangaImpact(copy.mangaFx, 'happy', hx + 16, hy - 70);

      const count = this.stuffedItems.length;
      const popLabel =
        count >= 2
          ? this.lang === 'zh'
            ? `+${gained} (${count}/4 拍下巴吞!)`
            : this.lang === 'ja'
              ? `+${gained} (${count}/4 アゴ叩き!)`
              : `+${gained} (${count}/4 TAP CHIN!)`
          : `+${gained}`;
      this.spawnPop(popLabel, hx, hy - 98, count >= 3 ? '#ffd60a' : '#2ecc71');

      this.unlockMood('chewing_happy');
      this.mood = 'mouth_open';
      this.moodTimer = 999;
      this.telopMain = copy.telop;
      this.telopSub = copy.sub;
      this.zookeeperLine = copy.zookeeper;
      this.chargeFeverGauge(12);
      return;
    }

    // 5th item crammed before swallowing -> OVERSTUFF GATLING SPIT-OUT!!
    const allFive: ItemId[] = [...this.stuffedItems, def.id];
    this.stuffedItems = [];
    this.autoSwallowTimer = 0;
    if (!this.isFever) {
      this.combo = 0;
    }
    this.bloodSweat = Math.min(100, this.bloodSweat + 14);

    this.sound.playSfx('spit_gatling');
    this.sound.speakGagVoice(
      this.lang,
      getGagVoiceLine(this.lang, 'overstuff_spit'),
      'panic',
    );
    this.sound.playSfx('audience_laugh');

    this.spawnOutwardSpitItems(allFive, mouthX, mouthY);
    this.effects.triggerParticles('watermelon_juice', mouthX, mouthY);
    this.effects.triggerScreenShake(16, 0.55);
    this.effects.addScreenSplatter('melon_juice', 0.38, 0.42);
    this.effects.addScreenSplatter('cabbage_leaf', 0.62, 0.48);

    const spitText =
      this.lang === 'zh'
        ? '塞爆機關槍噴射!!'
        : this.lang === 'ja'
          ? '詰めすぎガトリング噴射!!'
          : 'OVERSTUFF GATLING SPIT!!';
    this.effects.triggerMangaImpact(spitText, 'tsukkomi', hx, hy - 74);
    this.spawnPop(spitText, hx, hy - 104, '#ff9f1c');
    this.triggerNpc('tanaka', 'sneeze_blown', 2.8);
    this.triggerNpc('influencer', 'bonked', 2.6);
    this.burstDanmaku('sneeze_mess', 2, true);
    this.recordMvpGag('overstuff_gatling');
    this.setMood('balloon_shock', 1.2);
    this.telopMain = spitText;
  }

  private awardPrankJackpot(hx: number, hy: number): void {
    this.stuffedItems = [];
    this.autoSwallowTimer = 0;
    this.combo += 1;
    this.successfulThrows += 1;
    const gained = this.addScore(220);
    this.awardCoins(35);
    this.bloodSweat = Math.min(100, this.bloodSweat + 16);
    this.satisfaction = Math.min(100, this.satisfaction + 4);

    this.sound.playSfx('audience_laugh');
    this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'prank_hit'), 'hype');

    const prankText =
      this.lang === 'zh'
        ? `🔥 整蠱神回! +${gained}`
        : this.lang === 'ja'
          ? `🔥 ドッキリ神回! +${gained}`
          : `🔥 PRANK JACKPOT! +${gained}`;
    this.spawnPop(prankText, hx, hy - 108, '#ffd60a');
    this.chargeFeverGauge(18);
  }

  private handleItemConsumption(item: ThrownItem, isPerfect: boolean): void {
    const def = item.def;
    const sandbox = this.mode === 'sandbox';
    const ui = getUiText(this.lang);
    item.consumed = true;

    const hx = this.headX;
    const hy = this.headY;
    const mouthX = hx;
    const mouthY = hy + 20;

    const isPositiveFood = !this.isTrapForCurrentState(def);
    const perfectMult = isPerfect && isPositiveFood ? 1.5 : 1.0;
    const eventMult = this.activeEvent === 'plover_bird' && isPositiveFood ? 1.5 : 1.0;

    if (isPositiveFood) {
      this.successfulThrows += 1;
    }

    if (this.activeEvent === 'wind_gust' && def.id !== 'rock') {
      const windGained = this.addScore(200);
      const windLabel =
        this.lang === 'zh'
          ? `🌪️ 逆風神投! +${windGained}`
          : this.lang === 'ja'
            ? `🌪️ 逆風神ショット! +${windGained}`
            : `🌪️ WIND SNIPE! +${windGained}`;
      this.spawnPop(windLabel, hx, hy - (this.isPortrait ? 148 : 154), '#38bdf8');
    }

    if (isPerfect && isPositiveFood) {
      this.hitstopTimer = HITSTOP_DURATION_SEC;
      this.triggerHaptic([14, 10, 18]);
      this.effects.triggerParticles('sparkles', mouthX, mouthY - 10);
      this.spawnPop(ui.perfectHit, hx, hy - (this.isPortrait ? 132 : 138), '#ffd60a');
    }

    if (def.id === 'tiny_seed') {
      if (this.craving === 'tiny_diet') {
        // God-tier diet craving combo!
        this.tinySeedStreak = 0;
        this.combo += 1;
        this.craving = 'big_food';
        this.cravingTimer = 11;
        const gained = this.addScore(Math.round(1000 * perfectMult * eventMult));
        this.awardCoins(20);
        this.burstDanmaku('good_food', 2, true);
        this.recordMvpGag('sparkle_heartthrob');
        this.bloodSweat = Math.max(0, this.bloodSweat - 38);
        this.satisfaction = Math.min(100, this.satisfaction + 26);

        const copy = getReactionCopy(this.lang, 'tiny_seed_stare', { isDietBonus: true });
        this.sound.playSfx('hyoshigi');
        this.sound.playSfx('audience_laugh');
        this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'diet_bonus'), 'hype');
        this.schedule(180, () => this.sound.playSfx('sparkle'));
        this.effects.triggerFreezeZoom(0.55, hx, hy);
        this.effects.triggerParticles('sparkles', mouthX, mouthY);
        this.effects.triggerMangaImpact(copy.mangaFx, 'fever', hx, hy - 72);
        this.spawnPop(`+${gained} DIET!`, hx, hy - 104, '#ffd60a');

        this.mood = 'shoujo_sparkle';
        this.moodTimer = 2.0;
        this.unlockMood('tiny_seed_stare');
        this.unlockMood('shoujo_sparkle');
        this.telopMain = copy.telop;
        this.telopSub = copy.sub;
        this.zookeeperLine = copy.zookeeper;
        this.unlockAchievement('diet_miracle');
        this.chargeFeverGauge(isPerfect ? 22 : 12);
        return;
      }

      // Ultimate 1mm Tiny Seed Record-Scratch Awkward Crow Silence & Lens Spit-Back!
      this.unlockAchievement('first_tiny_seed');
      this.tinySeedStreak += 1;
      const streakCount = this.tinySeedStreak;
      const willEruptRage = streakCount >= 3;
      if (willEruptRage) {
        this.tinySeedStreak = 0;
      }
      this.combo = 0;

      // 1. Record Scratch & Dead BGM Silence!
      this.sound.pauseBgmForGag(1.8, true);

      // 2. Schedule 260ms: Awkward Crow Caw (カァー…)!
      this.schedule(260, () => {
        if (this.phase !== 'playing') return;
        this.sound.playSfx('crow_caw');
        this.spawnPop('カァー… 🐦‍⬛', this.headX + 74, this.headY - 88, '#cbd5e1');
      });

      // 3. Freeze-zoom (0.85s) on tiny_seed_stare deadpan side-eye!
      this.effects.triggerFreezeZoom(0.85, hx, hy);
      const pity = this.addScore(def.baseScore);
      this.spawnPop(`+${pity}`, hx + 62, hy - 56, '#94a3b8');

      this.bloodSweat = Math.min(100, this.bloodSweat + def.bloodSweatDelta + streakCount * 12);
      if (!sandbox) {
        this.satisfaction = Math.max(0, this.satisfaction + def.satisfactionDelta);
      }
      this.effects.triggerParticles('blood_sweat', hx, hy - 36);
      const stareCopy = getReactionCopy(this.lang, 'tiny_seed_stare', {
        tinySeedStreak: streakCount,
      });
      this.effects.triggerMangaImpact(stareCopy.mangaFx, 'void', hx, hy - 72);
      this.setMood('tiny_seed_stare', willEruptRage ? 0.9 : 2.1, {
        tinySeedStreak: streakCount,
      });

      // 4. Schedule 780ms: The Spit-Back Punchline onto camera glass (+ 3-seed vacuum rage)!
      this.schedule(780, () => {
        if (this.phase !== 'playing') return;
        this.sound.playSfx('hyoshigi');
        this.sound.speakGagVoice(
          this.lang,
          getGagVoiceLine(this.lang, 'tiny_seed'),
          'tsukkomi',
        );
        this.sound.playSfx('audience_laugh');
        this.effects.triggerHarisenSlap(this.headX + 60, this.headY - 8);
        this.effects.triggerScreenShake(9, 0.35);
        this.effects.addScreenSplatter('seed_crack', 0.5 + (Math.random() - 0.5) * 0.16, 0.42);
        this.triggerNpc('influencer', 'seed_sniped', 3.0);
        this.burstDanmaku('tiny_seed', 2, true);
        this.recordMvpGag('tiny_seed_snipe');
        this.notifyMissionEvent('tiny_seed_rage');

        if (willEruptRage) {
          this.bloodSweat = 100;
          if (!sandbox) {
            this.satisfaction = Math.max(0, this.satisfaction - 18);
          }
          this.effects.triggerParticles('blood_sweat', this.headX, this.headY - 28);
          this.effects.triggerScreenShake(15, 0.55);
          const rageCopy = getReactionCopy(this.lang, 'vacuum_inhale', {
            tinySeedStreak: streakCount,
          });
          this.effects.triggerMangaImpact(
            rageCopy.mangaFx,
            'danger',
            this.headX,
            this.headY - 75,
          );
          this.setMood('vacuum_inhale', 2.0, { tinySeedStreak: streakCount });
          this.vacuumBloodResetPending = true;
        }
        this.pushHudSnapshot(true);
      });
      return;
    }

    // Any non-seed resets tinySeedStreak
    this.tinySeedStreak = 0;

    switch (def.id) {
      case 'watermelon':
      case 'cabbage':
      case 'pumpkin':
      case 'onigiri': {
        this.handleChewableFoodCatch(def, perfectMult, eventMult);
        break;
      }

      case 'toothbrush': {
        const wasDirty = this.hasDirtyTeeth || this.chaosProps.has('soot_snout');
        this.hasDirtyTeeth = false;
        this.chaosProps.delete('soot_snout');
        if (this.craving === 'toothbrush') {
          this.craving = 'big_food';
          this.cravingTimer = 12;
        }
        this.combo += 1;
        this.scrubTimer = SCRUB_WINDOW_SEC;
        const gained = this.addScore(
          Math.round((def.baseScore + (wasDirty ? 250 : 60)) * perfectMult * eventMult),
        );
        this.awardCoins(20);
        this.burstDanmaku('good_food', 2, true);
        this.recordMvpGag('sparkle_heartthrob');
        this.satisfaction = Math.min(
          100,
          this.satisfaction + def.satisfactionDelta + (wasDirty ? 8 : 0),
        );
        this.bloodSweat = Math.max(0, this.bloodSweat + def.bloodSweatDelta);
        this.sound.playSfx('sparkle');
        this.effects.triggerParticles('sparkles', mouthX, mouthY);
        const copy = getReactionCopy(this.lang, 'shoujo_sparkle');
        this.effects.triggerMangaImpact(copy.mangaFx, 'happy', hx, hy - 76);
        this.spawnPop(`+${gained} ✨`, hx, hy - 102, '#00a8e8');
        this.setMood('shoujo_sparkle', 2.0);
        this.notifyMissionEvent('sparkle_dentist');
        this.chargeFeverGauge(12);
        break;
      }

      case 'wasabi': {
        this.chaosProps.add('soot_snout');
        this.awardPrankJackpot(hx, hy);
        this.sound.playSfx('fire');
        this.schedule(420, () => {
          if (this.phase === 'playing') {
            this.sound.speakGagVoice(
              this.lang,
              getGagVoiceLine(this.lang, 'spicy_fire'),
              'panic',
            );
          }
        });
        this.effects.triggerParticles('fire', mouthX, mouthY - 14);
        this.effects.triggerParticles('blood_sweat', mouthX, mouthY - 40);
        this.effects.triggerScreenShake(12, 0.45);
        const copy = getReactionCopy(this.lang, 'spicy_fire');
        this.effects.triggerMangaImpact(copy.mangaFx, 'danger', hx, hy - 72);
        this.setMood('spicy_fire', 1.75);
        this.triggerNpc('tanaka', 'wig_burned', 3.4);
        this.burstDanmaku('wig_burned', 3, true);
        this.recordMvpGag('burn_tanaka_wig');
        this.unlockAchievement('tanaka_bald');
        this.notifyMissionEvent('burn_tanaka_wig');
        break;
      }

      case 'lemon': {
        this.awardPrankJackpot(hx, hy);
        this.sound.playSfx('sour');
        this.schedule(420, () => {
          if (this.phase === 'playing') {
            this.sound.speakGagVoice(
              this.lang,
              getGagVoiceLine(this.lang, 'sour_pucker'),
              'tsukkomi',
            );
          }
        });
        this.effects.triggerScreenShake(9, 0.4);
        const copy = getReactionCopy(this.lang, 'sour_pucker');
        this.effects.triggerMangaImpact(copy.mangaFx, 'tsukkomi', hx, hy - 70);
        this.setMood('sour_pucker', 1.65);
        this.notifyMissionEvent('sour_lemon_face');
        break;
      }

      case 'smartphone': {
        this.chaosProps.add('glowing_phone_belly');
        this.phoneBellyBuzzTimer = 5.5;
        this.awardPrankJackpot(hx, hy);
        this.sound.playSfx('phone_panic');
        this.effects.triggerParticles('likes_6k', mouthX, mouthY - 22);
        this.effects.triggerScreenShake(8, 0.35);
        const copy = getReactionCopy(this.lang, 'phone_burp');
        this.effects.triggerMangaImpact(copy.mangaFx, 'fever', hx, hy - 72);
        this.setMood('phone_burp', 1.9);
        this.viewerCountK = 99.9;
        this.triggerNpc('influencer', 'phone_stolen', 3.8);
        this.burstDanmaku('phone_stolen', 3, true);
        this.recordMvpGag('steal_influencer_phone');
        this.unlockAchievement('influencer_99k');
        this.notifyMissionEvent('feed_influencer_phone');
        break;
      }

      case 'rock': {
        item.consumed = false;
        item.bounced = true;
        item.vx = (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 140);
        item.vy = -340;
        item.vRot = 12;
        this.stuffedItems = [];
        this.autoSwallowTimer = 0;
        this.chaosProps.add('head_bump_bandage');
        if (!this.isFever) this.combo = 0;
        this.bloodSweat = Math.min(100, this.bloodSweat + def.bloodSweatDelta);
        if (!sandbox) {
          this.score = Math.max(0, this.score - 80);
          this.satisfaction = Math.max(0, this.satisfaction - 10);
        }
        this.sound.playSfx('bonk');
        this.sound.pauseBgmForGag(0.85, false);
        this.sound.playSfx('audience_gasp');
        this.effects.triggerHarisenSlap(hx - 52, hy - 5);
        this.effects.triggerScreenShake(18, 0.55);
        const copy = getReactionCopy(this.lang, 'rock_bonk');
        this.effects.triggerMangaImpact(copy.mangaFx, 'tsukkomi', hx, hy - 76);
        this.spawnPop(sandbox ? 'BONK!' : 'BONK! -80', hx, hy - 105, '#ff4136');
        this.setMood('rock_bonk', 1.65);
        break;
      }

      case 'balloon': {
        this.awardPrankJackpot(hx, hy);
        this.sound.playSfx('pop');
        this.effects.triggerParticles('sparkles', mouthX, mouthY + 8);
        this.effects.triggerScreenShake(11, 0.35);
        const copy = getReactionCopy(this.lang, 'balloon_shock');
        this.effects.triggerMangaImpact(copy.mangaFx, 'tsukkomi', hx, hy - 72);
        this.setMood('balloon_shock', 1.5);
        break;
      }

      case 'golden_melon': {
        this.combo += 1;
        const gained = this.addScore(Math.round(def.baseScore * perfectMult * eventMult));
        this.awardCoins(20);
        this.recordMvpGag('sparkle_heartthrob');
        this.satisfaction = Math.min(100, this.satisfaction + def.satisfactionDelta);
        this.bloodSweat = Math.max(0, this.bloodSweat - 32);
        this.activateFever();
        this.spawnPop(`+${gained} FEVER!`, hx, hy - 108, '#ffd60a');
        break;
      }
    }

    if (isPerfect && isPositiveFood) {
      this.chargeFeverGauge(10);
    }
  }

  private isScaredEvasionActive(): boolean {
    if (
      this.isFever ||
      this.activeEvent === 'closeup_frenzy' ||
      this.stuffedItems.length > 0 ||
      this.nostrilGaspTimer > 0
    ) {
      return false;
    }
    const dragDef = this.drag ? this.traySlots[this.drag.slotIndex]?.def : undefined;
    if (dragDef?.isTrap) return true;
    return this.thrownItems.some((it) => !it.bounced && !it.consumed && it.def.isTrap);
  }

  private getRenderState(): HippoRenderState {
    const dragSlotDef = this.drag ? this.traySlots[this.drag.slotIndex]?.def : undefined;
    const movedSlotDef = this.drag?.moved ? dragSlotDef : undefined;
    const incomingTrap = !this.drag
      ? this.thrownItems.find((it) => !it.bounced && !it.consumed && it.def.isTrap)
      : undefined;

    const isTrackingPointer = Boolean(this.drag || incomingTrap);
    const eyeTargetX = this.drag ? this.drag.currX : incomingTrap ? incomingTrap.x : undefined;
    const eyeTargetY = this.drag ? this.drag.currY : incomingTrap ? incomingTrap.y : undefined;
    const isScaredOfPointer = this.drag ? Boolean(dragSlotDef?.isTrap) : Boolean(incomingTrap);

    return {
      mood: this.mood,
      moodTimer: this.moodTimer,
      mouthOpenAmount: this.mouthOpenAmount,
      headX: this.headX,
      headY: this.headY,
      jawTargetRadius: this.jawTargetRadius,
      bloodSweatLevel: this.bloodSweat,
      hasDirtyTeeth: this.hasDirtyTeeth,
      craving: this.craving,
      tailHazardProgress: this.tailHazardProgress,
      umbrellaActive: this.umbrellaActive,
      isFever: this.isFever,
      tinySeedStreak: this.tinySeedStreak,
      time: this.time,
      isPortrait: this.isPortrait,
      aimingTrap: Boolean(this.drag?.moved && this.isTrapForCurrentState(movedSlotDef)),
      eyeTargetX,
      eyeTargetY,
      isTrackingPointer,
      isScaredOfPointer,
      stuffedItems: [...this.stuffedItems],
      cheekStuffLevel: this.stuffedItems.length,
      snoutStretchX: this.snoutStretchX,
      snoutStretchY: this.snoutStretchY,
      nostrilTwitch: this.nostrilTwitch,
      chaosProps: Array.from(this.chaosProps),
      activeEvent: this.activeEvent,
      windDir: this.windDir,
      equippedCostume: this.equippedCostume,
      isClimax: this.isClimax,
      danmakuEnabled: this.settings.danmakuEnabled,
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
      targetScore: this.stageConfig.targetScore,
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
      isPaused: this.isPaused,
      telopMain: this.telopMain,
      telopSub: this.telopSub,
      zookeeperLine: this.zookeeperLine,
      muted: this.sound.isMuted(),
      unlockedMoods: Array.from(this.unlockedMoods),
      activeEvent: this.activeEvent,
      eventTimeLeft: Math.max(0, this.eventTimeLeft),
      stuffedCount: this.stuffedItems.length,
      hasScreenMess: this.effects.hasScreenMess(),
      directorMission: this.directorMission ? { ...this.directorMission } : null,
      missionsCleared: this.missionsCleared,
      coins: this.coins,
      runCoinsEarned: this.runCoinsEarned,
      equippedCostume: this.equippedCostume,
      unlockedCostumes: Array.from(this.unlockedCostumes),
      isClimax: this.isClimax,
      peakRatingPct: this.peakRatingPct,
      mvpGag: this.mvpGag,
      feverGauge: Math.max(0, Math.min(100, Math.round(this.feverGauge))),
      stageBestRanks: { ...this.stageBestRanks },
      unlockedAchievements: Array.from(this.unlockedAchievements),
      recentAchievement: this.recentAchievement ? { ...this.recentAchievement } : null,
      settings: { ...this.settings },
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

  private startNextMicroEvent(): void {
    const chosen = MICRO_EVENT_ROTATION[this.nextMicroEventIdx % MICRO_EVENT_ROTATION.length];
    this.nextMicroEventIdx += 1;
    this.activeEvent = chosen;
    this.eventTimeLeft = MICRO_EVENT_DURATION_SEC;
    this.microEventCooldown = MICRO_EVENT_INTERVAL_SEC;

    if (chosen === 'plover_bird') {
      this.windDir = 0;
      this.effects.setWindEffect(0);
      this.sound.playSfx('sparkle');
      const msg =
        this.lang === 'zh'
          ? '🐦 牙醫小鳥登場! 餵食 ×1.5!'
          : this.lang === 'ja'
            ? '🐦 歯医者ドリ登場! スコア ×1.5!'
            : '🐦 PLOVER BIRD! FOOD ×1.5!';
      this.spawnPop(msg, this.headX, this.headY - 116, '#ffd60a');
      this.telopMain = msg;
    } else if (chosen === 'wind_gust') {
      this.windDir = Math.random() < 0.5 ? -1 : 1;
      this.effects.setWindEffect(this.windDir);
      this.sound.playSfx('boing');
      const arrow = this.windDir > 0 ? '➡️' : '⬅️';
      const msg =
        this.lang === 'zh'
          ? `🌪️ 妖風突襲 ${arrow} 逆風神投 +200!`
          : this.lang === 'ja'
            ? `🌪️ 強風注意 ${arrow} 逆風神ショット +200!`
            : `🌪️ WIND GUST ${arrow} +200 BONUS!`;
      this.spawnPop(msg, this.headX, this.headY - 116, '#38bdf8');
      this.telopMain = msg;
    } else if (chosen === 'closeup_frenzy') {
      this.windDir = 0;
      this.effects.setWindEffect(0);
      this.mood = 'mouth_open';
      this.moodTimer = 999;
      for (const s of this.traySlots) {
        s.cooldown = Math.min(s.cooldown, 0.12);
      }
      this.sound.playSfx('hyoshigi');
      const msg =
        this.lang === 'zh'
          ? '🎥 特寫狂食! 連塞4舊拍下巴吞!'
          : this.lang === 'ja'
            ? '🎥 ドアップ爆食い! 4連続詰め込め!'
            : '🎥 CLOSE-UP FRENZY! STUFF 4 & SLAP CHIN!';
      this.effects.triggerMangaImpact(msg, 'fever', this.headX, this.headY - 82);
      this.telopMain = msg;
    }
    this.pushHudSnapshot(true);
  }

  private endMicroEvent(): void {
    if (this.activeEvent === 'none' && this.windDir === 0) return;
    this.activeEvent = 'none';
    this.eventTimeLeft = 0;
    this.windDir = 0;
    this.effects.setWindEffect(0);
    this.microEventCooldown = MICRO_EVENT_INTERVAL_SEC;
    this.pushHudSnapshot(true);
  }

  private update(dt: number): void {
    if (this.isPaused) return;

    if (this.achievementToastTimer > 0) {
      this.achievementToastTimer = Math.max(0, this.achievementToastTimer - dt);
      if (this.achievementToastTimer <= 0) {
        this.recentAchievement = null;
        this.pushHudSnapshot(true);
      }
    }

    this.time += dt;
    this.effects.update(dt);
    this.showtime.update(dt, this.logicalW);

    if (this.phase === 'title' || this.phase === 'playing') {
      this.idleDanmakuTimer -= dt;
      if (this.idleDanmakuTimer <= 0) {
        this.idleDanmakuTimer = IDLE_DANMAKU_INTERVAL_SEC * (0.85 + Math.random() * 0.3);
        this.burstDanmaku('idle_chat', 1, false);
      }
    }

    // Update bounce, wipe & nostril timers
    for (let i = 0; i < 3; i++) {
      if (this.slotBounceTimers[i] > 0) {
        this.slotBounceTimers[i] = Math.max(0, this.slotBounceTimers[i] - dt);
      }
    }
    if (this.tapHintTimer > 0) {
      this.tapHintTimer = Math.max(0, this.tapHintTimer - dt);
      if (this.tapHintTimer <= 0) this.tapHintSlotIndex = -1;
    }
    if (this.sandboxHighlightTimer > 0) {
      this.sandboxHighlightTimer = Math.max(0, this.sandboxHighlightTimer - dt);
      if (this.sandboxHighlightTimer <= 0) this.sandboxHighlightSlot = -1;
    }
    if (this.wipeSfxCooldown > 0) {
      this.wipeSfxCooldown = Math.max(0, this.wipeSfxCooldown - dt);
    }
    if (this.nostrilTwitch > 0) {
      this.nostrilTwitch = Math.max(0, this.nostrilTwitch - dt * 2.2);
    }
    if (this.nostrilGaspTimer > 0) {
      this.nostrilGaspTimer = Math.max(0, this.nostrilGaspTimer - dt);
    }

    // Spring snap-back oscillation for squishy rubber snout pull
    if (
      this.snoutPullPointerId === null &&
      (Math.abs(this.snoutStretchX) > 0.1 ||
        Math.abs(this.snoutStretchY) > 0.1 ||
        Math.abs(this.snoutStretchVx) > 0.5 ||
        Math.abs(this.snoutStretchVy) > 0.5)
    ) {
      const k = 260;
      const damp = 14;
      this.snoutStretchVx += (-k * this.snoutStretchX - damp * this.snoutStretchVx) * dt;
      this.snoutStretchVy += (-k * this.snoutStretchY - damp * this.snoutStretchVy) * dt;
      this.snoutStretchX += this.snoutStretchVx * dt;
      this.snoutStretchY += this.snoutStretchVy * dt;
      if (
        Math.abs(this.snoutStretchX) < 0.15 &&
        Math.abs(this.snoutStretchY) < 0.15 &&
        Math.abs(this.snoutStretchVx) < 1 &&
        Math.abs(this.snoutStretchVy) < 1
      ) {
        this.snoutStretchX = 0;
        this.snoutStretchY = 0;
        this.snoutStretchVx = 0;
        this.snoutStretchVy = 0;
      }
    }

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
      this.headOffsetX = Math.sin(this.time * 0.85) * 18;
      if (this.nostrilGaspTimer <= 0 && this.snoutPullPointerId === null) {
        this.titleMoodTimer -= dt;
        if (this.titleMoodTimer <= 0) {
          this.titleMoodTimer = 2.4 + Math.random() * 1.4;
          this.mood = this.mood === 'mouth_open' ? 'idle' : 'mouth_open';
        }
      }
      this.updateMouthLerp(dt);
      return;
    }

    if (this.phase !== 'playing') {
      this.updateMouthLerp(dt);
      return;
    }

    // 1.2s TV Clapperboard Episode Intro (keeps countdown, throws & hazards paused)
    if (this.introTimer > 0) {
      this.introTimer = Math.max(0, this.introTimer - dt);
      const progress = Math.max(0, Math.min(1, 1 - this.introTimer / INTRO_DURATION_SEC));
      if (!this.introClapPlayed && progress >= INTRO_CLAP_PROGRESS) {
        this.introClapPlayed = true;
        this.sound.playSfx('clapperboard');
      }
      this.updateMouthLerp(dt);
      return;
    }

    // Brief 45ms impact hitstop (particles, pops & Danmaku keep animating!)
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.updateMouthLerp(dt);
      return;
    }

    // Freeze-zoom pauses gameplay physics for dramatic kabuki punchlines
    if (this.effects.isFrozen()) {
      this.updateMouthLerp(dt);
      return;
    }

    this.elapsedModeSec += dt;

    // Scared dodge offset while player aims a trap card without baiting Kaba-taro
    const dragSlotDef = this.drag ? this.traySlots[this.drag.slotIndex]?.def : undefined;
    if (dragSlotDef?.isTrap && this.isScaredEvasionActive()) {
      this.scaredDodgeOffset = Math.sin(this.time * 9) * 32;
    } else if (Math.abs(this.scaredDodgeOffset) > 0.1) {
      this.scaredDodgeOffset += (0 - this.scaredDodgeOffset) * Math.min(1, dt * 8);
      if (Math.abs(this.scaredDodgeOffset) < 0.15) this.scaredDodgeOffset = 0;
    }

    // Smooth swimming / bobbing along the railing (locked centered during closeup_frenzy!)
    if (this.activeEvent === 'closeup_frenzy') {
      this.headOffsetX += (0 - this.headOffsetX) * Math.min(1, dt * 10);
    } else if (this.mode === 'sandbox') {
      this.headOffsetX = Math.sin(this.time * 0.85) * 18;
    } else if (this.mood !== 'tail_propeller') {
      const amp = this.stageConfig.hippoMoveAmp * (this.isPortrait ? 0.56 : 1.0);
      this.headOffsetX = Math.sin(this.elapsedModeSec * this.stageConfig.hippoMoveSpeed) * amp;
    }

    // Trap disposal onboarding coach countdown once a trap is visible on deck
    if (
      this.successfulThrows >= 1 &&
      !this.trapDisposalHintShown &&
      !this.drag?.moved &&
      !this.tailHazardActive &&
      this.traySlots.some((s) => s.def.isTrap)
    ) {
      this.trapHintElapsed += dt;
      if (this.trapHintElapsed >= TRAP_HINT_DURATION_SEC) {
        this.trapDisposalHintShown = true;
      }
    }

    if (this.mode === 'endless') {
      this.stageConfig = getEndlessConfig(this.elapsedModeSec);
      this.stageNumber = this.stageConfig.stageNumber;
    } else if (this.mode === 'variety') {
      this.timeLeft -= dt;
      const nowClimax = this.timeLeft > 0 && this.timeLeft <= CLIMAX_WINDOW_SEC;
      if (nowClimax && !this.climaxTriggered) {
        this.climaxTriggered = true;
        this.isClimax = true;
        this.sound.setClimaxTempo(true);
        this.sound.playSfx('fever');
        this.sound.speakGagVoice(this.lang, getGagVoiceLine(this.lang, 'climax_rush'), 'hype');
        this.burstDanmaku('climax_fever', 4, true);
        this.effects.triggerScreenShake(8, 0.35);
        this.triggerHaptic([30, 30, 45]);
        const climaxText =
          this.lang === 'zh'
            ? '🔥 最後12秒！收視 ×1.5!'
            : this.lang === 'ja'
              ? '🔥 ラスト12秒！視聴率 ×1.5!'
              : '🔥 FINAL 12s! ×1.5 CLIMAX!';
        this.effects.triggerMangaImpact(climaxText, 'fever', this.headX, this.headY - 82);
        this.telopMain = climaxText;
        this.pushHudSnapshot(true);
      }
      if (!this.clearedNoticeShown && this.score >= this.stageConfig.targetScore) {
        this.clearedNoticeShown = true;
        this.sound.playSfx('sparkle');
        const msg =
          this.lang === 'zh'
            ? '達標啦!! 繼續狂衝高分!'
            : this.lang === 'ja'
              ? 'ノルマ達成!! さらに伸ばせ!'
              : 'TARGET CLEARED!! KEEP GOING!';
        this.effects.triggerMangaImpact(msg, 'fever', this.headX, this.headY - 84);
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

    // Cheek-stuffing auto-swallow countdown
    if (this.stuffedItems.length > 0 && !this.tailHazardActive) {
      this.autoSwallowTimer -= dt;
      if (this.autoSwallowTimer <= 0) {
        this.executeMegaGulp(false);
      }
    }

    // Persistent glowing phone belly buzzes viral +6K bubble every 5.5s
    if (this.chaosProps.has('glowing_phone_belly')) {
      this.phoneBellyBuzzTimer -= dt;
      if (this.phoneBellyBuzzTimer <= 0) {
        this.phoneBellyBuzzTimer = 5.5;
        this.effects.triggerParticles('likes_6k', this.headX, this.headY + 86);
        this.spawnPop('📱 +6K!', this.headX, this.headY + 54, '#38bdf8');
      }
    }

    // Fever countdown
    if (this.isFever) {
      this.feverTimeLeft -= dt;
      if (this.feverTimeLeft <= 0) {
        this.isFever = false;
        this.feverTimeLeft = 0;
        this.sound.startBgm('zoo');
      }
    }

    // 13-Second Escalating Micro-Events in Variety & Endless modes
    if (this.mode === 'variety' || this.mode === 'endless') {
      if (this.activeEvent !== 'none') {
        if (this.isFever || this.tailHazardActive) {
          this.endMicroEvent();
        } else {
          this.eventTimeLeft -= dt;
          if (this.eventTimeLeft <= 0) {
            this.endMicroEvent();
          }
        }
      } else if (!this.isFever && !this.tailHazardActive) {
        this.microEventCooldown -= dt;
        if (this.microEventCooldown <= 0) {
          this.startNextMicroEvent();
        }
      }
    }

    // Flanking bystander NPC timers & live viewer counter drift
    if (this.tanakaTimer > 0) {
      this.tanakaTimer -= dt;
      if (this.tanakaTimer <= 0) {
        this.tanakaTimer = 0;
        this.tanakaPose = 'idle';
        this.tanakaSpeech = '';
      }
    }
    if (this.influencerTimer > 0) {
      this.influencerTimer -= dt;
      if (this.influencerTimer <= 0) {
        this.influencerTimer = 0;
        this.influencerPose = 'idle';
        this.influencerSpeech = '';
      }
    }
    if (this.influencerPose === 'idle' && Math.abs(this.viewerCountK - 6.0) > 0.05) {
      if (this.viewerCountK > 6.0) {
        this.viewerCountK = Math.max(6.0, this.viewerCountK - dt * 8.5);
      } else {
        this.viewerCountK = Math.min(6.0, this.viewerCountK + dt * 1.4);
      }
    }

    // 8-Mission Variety Director Kanpe Cue-Card scheduler (variety, endless & sandbox!)
    if (this.directorMission === null) {
      this.missionCooldown -= dt;
      if (this.missionCooldown <= 0) {
        this.startNextDirectorMission();
      }
    } else if (this.directorMission.status === 'active') {
      this.directorMission.timeLeft = Math.max(0, this.directorMission.timeLeft - dt);
      if (this.directorMission.timeLeft <= 0) {
        this.directorMission.status = 'failed';
        this.missionResultTimer = 1.8;
        this.missionCooldown = 3.0;
        this.sound.playSfx('chin');
        this.pushHudSnapshot(true);
      }
    } else {
      this.missionResultTimer -= dt;
      this.missionCooldown -= dt;
      if (this.missionResultTimer <= 0) {
        this.directorMission = null;
        this.pushHudSnapshot(true);
      }
    }

    // Conveyor belt scroll & tray cooldowns
    if (this.stageConfig.conveyorSpeed > 0) {
      this.beltScroll = (this.beltScroll + this.stageConfig.conveyorSpeed * dt) % this.beltSpan;
    }
    const cdRate = this.isClimax ? 1.6 : 1.0;
    for (const slot of this.traySlots) {
      if (slot.cooldown > 0) {
        slot.cooldown = Math.max(0, slot.cooldown - dt * cdRate);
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
          // Missed umbrella! Mud mosaic censorship + 2 4th-wall mud splatters on glass!
          this.tailHazardActive = false;
          this.tailHazardTimer = 0;
          this.tailHazardProgress = 0;
          this.combo = 0;
          this.satisfaction = Math.max(0, this.satisfaction - 16);
          this.bloodSweat = Math.min(100, this.bloodSweat + 20);
          this.sound.playSfx('splat');
          this.sound.playSfx('audience_gasp');
          this.sound.speakGagVoice(
            this.lang,
            getGagVoiceLine(this.lang, 'screen_dirty'),
            'panic',
          );
          this.effects.triggerParticles('mud_mosaic', this.logicalW / 2, this.logicalH / 2);
          this.effects.addScreenSplatter('mud_blob', 0.36, 0.45);
          this.effects.addScreenSplatter('mud_blob', 0.64, 0.52);
          this.effects.triggerScreenShake(16, 0.55);
          this.viewerCountK = 2.4;
          this.triggerNpc('tanaka', 'mud_splashed', 3.4);
          this.triggerNpc('influencer', 'mud_splashed', 3.4);
          this.burstDanmaku('tail_mud', 3, true);
          this.mood = 'mouth_open';
          this.moodTimer = 0;
          this.scheduleNextTailHazard();
        }
      } else {
        this.tailHazardCooldown -= dt;
        if (this.tailHazardCooldown <= 0) {
          this.endMicroEvent();
          this.tailHazardActive = true;
          this.tailHazardTimer = TAIL_HAZARD_WINDOW_SEC;
          this.tailHazardProgress = 0;
          this.umbrellaActive = false;
          this.sound.playSfx('siren');
          this.sound.speakGagVoice(
            this.lang,
            getGagVoiceLine(this.lang, 'tail_alert'),
            'panic',
          );
          this.setMood('tail_propeller', TAIL_HAZARD_WINDOW_SEC + 0.15);
          const copy = getReactionCopy(this.lang, 'tail_propeller');
          this.effects.triggerMangaImpact(copy.mangaFx, 'danger', this.headX, this.headY - 75);
        }
      }
    }

    // Mood decay back to inviting mouth_open / idle cycle
    const keepMouthOpen =
      this.isFever ||
      this.activeEvent === 'closeup_frenzy' ||
      this.stuffedItems.length > 0 ||
      this.nostrilGaspTimer > 0;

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
      if (keepMouthOpen) {
        this.mood = 'mouth_open';
      } else {
        this.mouthCycleTimer -= dt;
        if (this.mouthCycleTimer <= 0) {
          if (this.mood === 'mouth_open' && Math.random() < 0.24) {
            this.mood = 'idle';
            this.mouthCycleTimer = 1.0;
          } else {
            this.mood = 'mouth_open';
            this.mouthCycleTimer = 3.0 + Math.random() * 1.4;
          }
        }
      }
    }

    this.updateMouthLerp(dt);
    this.updateThrownItems(dt);
    this.updatePeakRating();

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
        if (
          this.isFever ||
          this.activeEvent === 'closeup_frenzy' ||
          this.stuffedItems.length > 0 ||
          this.nostrilGaspTimer > 0
        ) {
          target = 1.0;
        } else if (this.phase === 'playing' && this.isScaredEvasionActive()) {
          target = 0.28 + Math.max(0, Math.sin(this.time * 7)) * 0.26;
        } else {
          target = 0.96;
        }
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
        if (this.phase === 'playing' && this.isScaredEvasionActive()) {
          target = 0.28 + Math.max(0, Math.sin(this.time * 7)) * 0.26;
        } else {
          target = 0.38 + Math.sin(this.time * 2.2) * 0.14;
        }
        break;
    }
    const rate = Math.min(1, dt * 11);
    this.mouthOpenAmount += (target - this.mouthOpenAmount) * rate;
  }

  private updateThrownItems(dt: number): void {
    const state = this.getRenderState();
    const mouth = this.hippo.getMouthHitbox(state);
    const snout = this.hippo.getSnoutBounceZone(state);
    const birdHitbox =
      this.activeEvent === 'plover_bird' ? this.hippo.getPloverBirdHitbox(state) : null;
    const ui = getUiText(this.lang);
    const hx = this.headX;
    const hy = this.headY;
    const windAx = this.activeEvent === 'wind_gust' ? this.windDir * WIND_ACCEL_X : 0;

    for (let i = this.thrownItems.length - 1; i >= 0; i--) {
      const item = this.thrownItems[i];
      const g = this.getEffectiveGravity(item.def);
      if (!item.bounced) {
        item.vx += windAx * dt;
      }
      item.vy += g * dt;
      item.x += item.vx * dt;
      item.y += item.vy * dt;
      item.rotation += item.vRot * dt;

      if (item.y < this.pondWaterY) {
        this.airborneOverPond.add(item.uid);
      }

      if (!item.bounced && !item.consumed) {
        const distMouth = Math.hypot(item.x - mouth.x, item.y - mouth.y);
        const distSnout = Math.hypot(item.x - snout.x, item.y - snout.y);

        // Startled Plover Bird nose-peck sneeze!
        if (
          birdHitbox &&
          Math.hypot(item.x - birdHitbox.x, item.y - birdHitbox.y) <=
            birdHitbox.radius + item.def.radius * 0.55
        ) {
          item.bounced = true;
          item.vx = (item.x < hx ? -1 : 1) * 210;
          item.vy = -300;
          item.vRot = 11;
          this.endMicroEvent();
          this.triggerGiantSneeze(true);
          continue;
        }

        // Allow fake-out close gag only for non-traps when not baited, stuffed, fever, or closeup_frenzy
        const canTriggerFakeOut =
          !this.isFever &&
          !this.tailHazardActive &&
          this.activeEvent !== 'closeup_frenzy' &&
          this.stuffedItems.length === 0 &&
          this.nostrilGaspTimer <= 0 &&
          !this.smashedUids.has(item.uid) &&
          !item.def.isTrap &&
          item.def.id !== 'tiny_seed' &&
          item.def.id !== 'toothbrush' &&
          item.def.id !== 'golden_melon' &&
          (this.mood === 'mouth_open' || this.mood === 'idle') &&
          item.vy > -120 &&
          distMouth <= mouth.radius + item.def.radius * 0.65;

        const isBaitedOpen =
          this.stuffedItems.length > 0 ||
          this.nostrilGaspTimer > 0 ||
          this.isFever ||
          this.activeEvent === 'closeup_frenzy';

        if (canTriggerFakeOut && Math.random() < this.stageConfig.fakeOutChance) {
          item.bounced = true;
          item.vx = (item.x < hx ? -1 : 1) * (170 + Math.random() * 110);
          item.vy = -310;
          item.vRot = 10;
          this.sound.playSfx('boing');
          const copy = getReactionCopy(this.lang, 'fake_closed');
          this.effects.triggerMangaImpact(copy.mangaFx, 'tsukkomi', hx, hy - 68);
          this.setMood('fake_closed', 0.95);
        } else if (
          this.mood === 'fake_closed' &&
          distSnout <= snout.radius + item.def.radius * 0.55
        ) {
          item.bounced = true;
          item.vx = (item.x < hx ? -1 : 1) * (160 + Math.random() * 120);
          item.vy = -290;
          item.vRot = -9;
          this.sound.playSfx('boing');
          const copy = getReactionCopy(this.lang, 'fake_closed');
          this.effects.triggerMangaImpact(copy.mangaFx, 'tsukkomi', hx, hy - 68);
        } else if (
          this.mood === 'tail_propeller' &&
          distSnout <= snout.radius + item.def.radius * 0.5
        ) {
          item.bounced = true;
          item.vx = (Math.random() < 0.5 ? -1 : 1) * 200;
          item.vy = -260;
          this.sound.playSfx('boing');
        } else if (
          item.def.id === 'rock' &&
          distMouth <= mouth.radius + item.def.radius * 0.72
        ) {
          this.handleItemConsumption(item, false);
        } else if (item.def.isTrap) {
          if (
            (mouth.isOpen || isBaitedOpen) &&
            distMouth <= mouth.radius + item.def.radius * 0.72
          ) {
            const isPerfect = distMouth <= mouth.radius * 0.48;
            this.handleItemConsumption(item, isPerfect);
          } else if (
            !mouth.isOpen &&
            !isBaitedOpen &&
            distSnout <= snout.radius + item.def.radius * 0.55
          ) {
            item.bounced = true;
            item.vx = (item.x < hx ? -1 : 1) * (175 + Math.random() * 110);
            item.vy = -290;
            item.vRot = -10;
            this.sound.playSfx('boing');
            const dodgeText =
              this.lang === 'zh'
                ? '閉嘴閃開!'
                : this.lang === 'ja'
                  ? '口閉じ回避!'
                  : 'MOUTH SHUT!';
            this.spawnPop(dodgeText, hx, hy - 86, '#94a3b8');
          }
        } else if (
          (mouth.isOpen ||
            isBaitedOpen ||
            item.def.id === 'tiny_seed' ||
            item.def.id === 'toothbrush') &&
          distMouth <= mouth.radius + item.def.radius * 0.72
        ) {
          const isPerfect = distMouth <= mouth.radius * 0.48;
          this.handleItemConsumption(item, isPerfect);
        }

        // Raised pond trap disposal ring check (skipped during pelt_bystander so traps can bonk NPCs!)
        if (!item.bounced && !item.consumed && this.isTrapForCurrentState(item.def) && item.vy > 0) {
          const isPeltMission =
            this.directorMission?.status === 'active' &&
            this.directorMission.kind === 'pelt_bystander';
          if (!isPeltMission) {
            const [leftZoneX, rightZoneX] = this.trapZonePositions;
            const zoneY = this.trapZoneY;
            const zoneR = this.isPortrait ? 48 : 54;
            const inTrapRing =
              Math.hypot(item.x - leftZoneX, item.y - zoneY) <= zoneR ||
              Math.hypot(item.x - rightZoneX, item.y - zoneY) <= zoneR;
            if (inTrapRing) {
              this.triggerPondSplash(item, item.x, zoneY, ui);
            }
          }
        }

        // Direct hit on flanking bystander victim NPCs (Zookeeper Tanaka & Streamer 6K-Chan)!
        if (!item.bounced && !item.consumed) {
          const hitboxes = this.bystanders.getHitboxes(
            this.logicalW,
            this.logicalH,
            this.getBystanderRenderState(),
          );
          for (const hb of hitboxes) {
            if (Math.hypot(item.x - hb.x, item.y - hb.y) <= hb.radius + item.def.radius * 0.55) {
              item.bounced = true;
              item.vx = (hb.id === 'tanaka' ? -1 : 1) * (190 + Math.random() * 90);
              item.vy = -310;
              item.vRot = hb.id === 'tanaka' ? -11 : 11;
              const gained = this.addScore(120);
              const bonkLabel =
                this.lang === 'zh'
                  ? `誤中副車! +${gained}`
                  : this.lang === 'ja'
                    ? `流れ弾直撃! +${gained}`
                    : `COLLATERAL BONK! +${gained}`;
              this.spawnPop(bonkLabel, hb.x, hb.y - hb.radius - 16, '#fb7185');
              this.triggerNpc(hb.id, 'bonked', 2.8);
              this.sound.playSfx('bonk');
              this.sound.playSfx('audience_laugh');
              this.sound.speakGagVoice(
                this.lang,
                getGagVoiceLine(this.lang, 'npc_hit'),
                'tsukkomi',
              );
              this.effects.triggerScreenShake(7, 0.25);
              this.recordMvpGag('collateral_bystander');
              this.notifyMissionEvent('pelt_bystander');
              break;
            }
          }
        }

        // Pond splash check: item clears railing and misses into pond water or flies out left/right over the pond
        if (!item.bounced && !item.consumed) {
          const fellInPond =
            this.airborneOverPond.has(item.uid) && item.vy > 0 && item.y >= this.pondWaterY;
          const flewOffOverPond =
            (item.x < 12 || item.x > this.logicalW - 12) && item.y < this.beltTopY - 20;

          if (fellInPond || flewOffOverPond) {
            this.triggerPondSplash(item, item.x, item.y, ui);
          }
        }
      }

      if (
        item.consumed ||
        item.y > this.logicalH + 100 ||
        item.x < -140 ||
        item.x > this.logicalW + 140
      ) {
        this.airborneOverPond.delete(item.uid);
        this.nonSmashableUids.delete(item.uid);
        this.smashedUids.delete(item.uid);
        this.thrownItems.splice(i, 1);
      }
    }
  }

  private finishRun(outcome: 'stage_clear' | 'game_over'): void {
    this.phase = outcome;
    this.isPaused = false;
    this.drag = null;
    this.wipingPointerId = null;
    this.snoutPullPointerId = null;
    this.introTimer = 0;
    this.introClapPlayed = false;
    this.isClimax = false;
    this.climaxTriggered = false;
    this.sound.setClimaxTempo(false);
    this.hitstopTimer = 0;
    this.tailHazardActive = false;
    this.tailHazardProgress = 0;
    this.directorMission = null;
    this.endMicroEvent();
    this.sound.stopBgm();
    if (outcome === 'stage_clear') {
      if (this.mode !== 'sandbox') {
        this.awardCoins(120);
      }
      if (this.mode === 'variety') {
        const ratio = this.score / Math.max(1, this.stageConfig.targetScore);
        const rank: StageRank =
          ratio >= 1.65 ? 'S' : ratio >= 1.25 ? 'A' : ratio >= 0.95 ? 'B' : 'C';
        const prevRank = this.stageBestRanks[this.stageNumber];
        if (!prevRank || RANK_ORDER[rank] > RANK_ORDER[prevRank]) {
          this.stageBestRanks[this.stageNumber] = rank;
          this.persistSave();
        }
        if (rank === 'S') {
          this.unlockAchievement('s_rank_legend');
        }
      }
      this.sound.playSfx('stage_clear');
      this.effects.triggerParticles('sparkles', this.headX, this.headY - 30);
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
    ctx.clearRect(0, 0, this.logicalW, this.logicalH);

    // Camera transform (screen shake + dramatic freeze zoom!)
    ctx.save();
    this.effects.applyCameraTransform(ctx, this.logicalW, this.logicalH);

    const state = this.getRenderState();
    this.hippo.renderScene(ctx, this.logicalW, this.logicalH, state);
    this.showtime.renderHippoCostume(ctx, this.logicalW, this.logicalH, state);

    // Flanking bystander victim NPCs (Zookeeper Tanaka & Streamer Influencer 6K-Chan)
    if (this.phase === 'playing') {
      this.bystanders.renderBystanders(
        ctx,
        this.logicalW,
        this.logicalH,
        this.getBystanderRenderState(),
      );
    }

    // Pulsing pond drop zones & mouth warning when aiming a trap
    if (this.phase === 'playing' && state.aimingTrap) {
      this.renderTrapDisposalZones(ctx);
    }

    // Render flying items (+ pulsing Harisen smash target ring on bounced food items!)
    for (const item of this.thrownItems) {
      if (
        this.phase === 'playing' &&
        !item.consumed &&
        item.bounced &&
        !this.nonSmashableUids.has(item.uid) &&
        !item.def.isTrap &&
        item.y < this.beltTopY - 20
      ) {
        this.showtime.renderBouncedSmashRing(
          ctx,
          item.x,
          item.y,
          item.def.radius,
          this.time,
          getAirSmashTag(this.lang),
        );
      }
      drawItemIcon(
        ctx,
        item.def.id,
        item.x,
        item.y,
        item.def.radius * item.scale,
        item.rotation,
      );
    }

    // Bottom feeding conveyor / trays, coach overlay & slingshot aim
    if (this.phase === 'playing') {
      this.renderConveyorAndTrays(ctx);
      this.renderCoachOverlay(ctx);
      this.renderDragAim(ctx);
    }

    // Floating score / reaction pops
    this.renderFloatingPops(ctx);

    ctx.restore();

    // Sweeping Golden Climax spotlights & live NicoNico/TikTok Danmaku comments
    this.showtime.renderSpotlightsAndDanmaku(ctx, this.logicalW, this.logicalH, state);

    // Screen-space variety show overlays (speed lines, harisen fan, mosaic censor, manga text)
    this.effects.renderOverlays(ctx, this.logicalW, this.logicalH);

    // 1.2s TV Clapperboard Episode Intro overlay
    if (this.introTimer > 0 && this.phase === 'playing') {
      const ui = getUiText(this.lang);
      const stageTag = this.stageNumber >= 4 ? 'ST.SP' : `ST.${this.stageNumber}`;
      const stageTitle = ui.stageTitles[this.stageNumber]?.name ?? stageTag;
      const goalText = `${ui.targetLabel} ${this.stageConfig.targetScore.toLocaleString()}`;
      const progress = Math.max(0, Math.min(1, 1 - this.introTimer / INTRO_DURATION_SEC));
      this.showtime.renderClapperboardIntro(
        ctx,
        this.logicalW,
        this.logicalH,
        progress,
        stageTag,
        stageTitle,
        goalText,
      );
    }
  }

  private renderTrapDisposalZones(ctx: CanvasRenderingContext2D): void {
    const pulse = 1 + Math.sin(this.time * 10) * 0.08;
    const zoneY = this.trapZoneY;
    const badgeText =
      this.lang === 'zh' ? '💦 棄置 +50' : this.lang === 'ja' ? '💦 捨てる +50' : '💦 DUMP +50';
    const positions = this.trapZonePositions;

    ctx.save();
    for (const zx of positions) {
      ctx.save();
      ctx.translate(zx, zoneY);
      ctx.scale(pulse, pulse);

      // Soft pulsing halo ring
      ctx.fillStyle = 'rgba(0, 212, 255, 0.25)';
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, this.isPortrait ? 44 : 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // High-contrast badge pill
      const pillW = this.isPortrait ? 94 : 104;
      const pillH = 26;
      ctx.fillStyle = '#0e7490';
      this.roundRectPath(ctx, -pillW / 2, -pillH / 2, pillW, pillH, 13);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = '900 12px "Hiragino Maru Gothic ProN", "PingFang TC", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, 0, 1, pillW - 10);
      ctx.restore();
    }

    // Mouth danger warning ❌ badge
    ctx.save();
    ctx.translate(this.headX, this.headY - (this.isPortrait ? 56 : 64));
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.92)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✕', 0, 1);
    ctx.restore();

    ctx.restore();
  }

  private renderConveyorAndTrays(ctx: CanvasRenderingContext2D): void {
    const ui = getUiText(this.lang);
    const beltTopY = this.beltTopY;
    const trayY = this.trayY;
    const trayW = this.trayW;
    const trayH = this.trayH;

    // Belt base bar
    ctx.save();
    ctx.fillStyle = this.stageConfig.conveyorSpeed > 0 ? '#2b303a' : '#8b5e3c';
    ctx.fillRect(0, beltTopY, this.logicalW, this.logicalH - beltTopY);

    // Top comic rim
    ctx.fillStyle = this.stageConfig.conveyorSpeed > 0 ? '#ffd60a' : '#d4a373';
    ctx.fillRect(0, beltTopY, this.logicalW, 8);
    ctx.strokeStyle = '#181c28';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, beltTopY);
    ctx.lineTo(this.logicalW, beltTopY);
    ctx.stroke();

    // Animated conveyor chevrons when moving
    if (this.stageConfig.conveyorSpeed > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, beltTopY + 8, this.logicalW, this.logicalH - beltTopY - 8);
      ctx.clip();
      const offset = -(this.beltScroll % 48);
      ctx.fillStyle = 'rgba(255, 214, 10, 0.2)';
      for (let x = offset - 48; x < this.logicalW + 48; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, beltTopY + 12);
        ctx.lineTo(x + 22, beltTopY + 12);
        ctx.lineTo(x + 6, this.logicalH);
        ctx.lineTo(x - 16, this.logicalH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else {
      // Wooden counter plank grain lines
      ctx.strokeStyle = 'rgba(24, 28, 40, 0.18)';
      ctx.lineWidth = 2;
      for (let y = beltTopY + 26; y < this.logicalH; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.logicalW, y);
        ctx.stroke();
      }
    }

    if (this.isFever) {
      ctx.fillStyle = `hsl(${(this.time * 240) % 360}, 95%, 62%)`;
      ctx.fillRect(0, beltTopY, this.logicalW, 8);
    }

    const trapPillText =
      this.lang === 'zh' ? '⚠️陷阱!' : this.lang === 'ja' ? '⚠️罠!' : '⚠️TRAP!';

    // Draw the 3 tray cards
    for (let i = 0; i < this.traySlots.length; i++) {
      const slot = this.traySlots[i];
      const tx = this.getTrayX(i);
      if (tx < -trayW || tx > this.logicalW + trayW) continue;

      const isDragged = this.drag?.slotIndex === i && this.drag.moved;
      const def = slot.def;
      const isCraved =
        (this.craving === 'toothbrush' && def.id === 'toothbrush') ||
        (this.craving === 'tiny_diet' && def.id === 'tiny_seed') ||
        def.id === 'golden_melon';
      const isSandboxHighlight =
        this.sandboxHighlightTimer > 0 && this.sandboxHighlightSlot === i;
      const isDirectorCue =
        this.directorMission?.status === 'active' &&
        this.directorMission.requiredItem === def.id;

      const bounceT = this.slotBounceTimers[i];
      const bounceOffsetY =
        bounceT > 0 ? -Math.abs(Math.sin(bounceT * 18)) * 12 * (bounceT / 0.65) : 0;
      const bounceScale =
        bounceT > 0 ? 1 + Math.sin(bounceT * 18) * 0.06 * (bounceT / 0.65) : 1;

      const x0 = tx - trayW / 2;
      const y0 = trayY - trayH / 2;

      if (isDragged) {
        ctx.save();
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = '#ffd60a';
        ctx.lineWidth = 3;
        this.roundRectPath(ctx, x0, y0, trayW, trayH, 14);
        ctx.fillStyle = 'rgba(24, 28, 40, 0.25)';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        continue;
      }

      ctx.save();
      ctx.translate(tx, trayY + bounceOffsetY);
      ctx.scale(bounceScale, bounceScale);
      ctx.translate(-tx, -trayY);

      // Hard comic offset drop shadow
      ctx.fillStyle = '#181c28';
      this.roundRectPath(ctx, x0 + 4, y0 + 4, trayW, trayH, 14);
      ctx.fill();

      // Card body
      ctx.fillStyle = isSandboxHighlight
        ? '#fef08a'
        : isDirectorCue
          ? '#fff1f2'
          : isCraved
            ? '#fff9db'
            : '#fff6e0';
      this.roundRectPath(ctx, x0, y0, trayW, trayH, 14);
      ctx.fill();

      // Accent header strip along bottom rim
      ctx.save();
      this.roundRectPath(ctx, x0, y0, trayW, trayH, 14);
      ctx.clip();
      ctx.fillStyle = def.accentColor;
      ctx.fillRect(x0, y0 + trayH - 10, trayW, 10);
      ctx.restore();

      // Thick comic border (glowing vermilion/gold for Director cue, gold for craved/sandbox)
      if (isDirectorCue) {
        ctx.save();
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 14 + Math.sin(this.time * 10) * 5;
        ctx.strokeStyle = Math.sin(this.time * 12) > 0 ? '#dc2626' : '#f59e0b';
        ctx.lineWidth = 5;
        this.roundRectPath(ctx, x0, y0, trayW, trayH, 14);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = isSandboxHighlight ? '#f59e0b' : isCraved ? '#ff9f1c' : '#181c28';
        ctx.lineWidth = isSandboxHighlight || isCraved ? 4.5 : 3;
        this.roundRectPath(ctx, x0, y0, trayW, trayH, 14);
        ctx.stroke();
      }

      // Trap / Craving top-right corner badge
      if (def.isTrap) {
        ctx.fillStyle = '#ff4136';
        this.roundRectPath(ctx, x0 + trayW - 28, y0 + 7, 20, 20, 10);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', x0 + trayW - 18, y0 + 18);
      } else if (isCraved) {
        ctx.fillStyle = '#2ecc71';
        this.roundRectPath(ctx, x0 + trayW - 30, y0 + 7, 22, 20, 10);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', x0 + trayW - 19, y0 + 17);
      }

      const label = ui.itemNames[def.id] ?? def.id;
      const tagText = def.isTrap
        ? trapPillText
        : def.id === 'golden_melon'
          ? 'FEVER!'
          : def.id === 'tiny_seed' && this.craving === 'tiny_diet'
            ? '+1000!'
            : def.baseScore > 0
              ? `+${def.baseScore}`
              : 'GAG!';

      const bob = Math.sin(this.time * 4 + i * 1.4) * (isCraved ? 2.8 : 1.0);

      if (this.isPortrait) {
        // Clean vertical stack for mobile portrait cards (big icon, full readable title, bottom pill)
        drawItemIcon(ctx, def.id, tx, trayY - 26 + bob, 30, 0);

        ctx.fillStyle = '#181c28';
        ctx.font =
          '900 15px "Hiragino Maru Gothic ProN", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, tx, trayY + 20, trayW - 14);

        const pillW = def.isTrap ? 72 : 66;
        const pillH = 20;
        ctx.fillStyle = def.isTrap ? '#fee2e2' : isCraved ? '#dcfce7' : '#f1f5f9';
        this.roundRectPath(ctx, tx - pillW / 2, trayY + 34, pillW, pillH, 10);
        ctx.fill();
        ctx.strokeStyle = def.isTrap ? '#ef4444' : isCraved ? '#22c55e' : '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = def.isTrap ? '#d90429' : isCraved ? '#15803d' : '#475569';
        ctx.font = '800 11.5px "Hiragino Maru Gothic ProN", "PingFang TC", system-ui, sans-serif';
        ctx.fillText(tagText, tx, trayY + 44, pillW - 6);
      } else {
        // Spacious horizontal layout for desktop landscape cards
        drawItemIcon(ctx, def.id, tx - 46, trayY - 2 + bob, 28, 0);

        ctx.fillStyle = '#181c28';
        ctx.font =
          '900 15px "Hiragino Maru Gothic ProN", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, tx - 6, trayY - 10, trayW / 2 - 4);

        ctx.fillStyle = def.isTrap ? '#d90429' : isCraved ? '#198754' : '#57606f';
        ctx.font = '800 12px "Hiragino Maru Gothic ProN", "PingFang TC", system-ui, sans-serif';
        ctx.fillText(tagText, tx - 6, trayY + 14, trayW / 2 - 6);
      }

      // Cooldown dim overlay
      if (slot.cooldown > 0) {
        ctx.save();
        this.roundRectPath(ctx, x0, y0, trayW, trayH, 14);
        ctx.clip();
        const maxCd = this.activeEvent === 'closeup_frenzy' ? 0.12 : 0.52;
        const ratio = Math.min(1, slot.cooldown / maxCd);
        ctx.fillStyle = 'rgba(24, 28, 40, 0.45)';
        ctx.fillRect(x0, y0, trayW, trayH * ratio);
        ctx.restore();
      }

      // Floating Director Kanpe pill on top edge of required item card
      if (isDirectorCue) {
        const cueTag = getDirectorCardTag(this.lang);
        const tagW = this.isPortrait ? 104 : 112;
        const tagH = 22;
        const tagX = tx - tagW / 2;
        const tagY = y0 - tagH * 0.56;
        ctx.save();
        ctx.fillStyle = '#181c28';
        this.roundRectPath(ctx, tagX + 2, tagY + 2, tagW, tagH, 11);
        ctx.fill();
        ctx.fillStyle = '#dc2626';
        this.roundRectPath(ctx, tagX, tagY, tagW, tagH, 11);
        ctx.fill();
        ctx.strokeStyle = '#ffd60a';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 11px "Hiragino Maru Gothic ProN", "PingFang TC", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cueTag, tx, tagY + tagH / 2 + 0.5, tagW - 10);
        ctx.restore();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  private renderCoachOverlay(ctx: CanvasRenderingContext2D): void {
    if (this.drag?.moved || this.tailHazardActive) return;
    const ui = getUiText(this.lang);

    // 1. Tap-without-drag gentle reminder
    if (this.tapHintTimer > 0 && this.tapHintSlotIndex >= 0) {
      const tx = Math.max(76, Math.min(this.logicalW - 76, this.getTrayX(this.tapHintSlotIndex)));
      this.drawSwipeHandGuide(ctx, tx, this.trayY - 18, this.headX, this.headY + 28, '#22c55e');
      this.drawCoachBannerPill(ctx, ui.tapNeedDragHint, '#fffbeb', '#f59e0b', '#78350f');
      return;
    }

    // 2. Sandbox item loaded prompt
    if (this.sandboxHighlightTimer > 0 && this.sandboxHighlightSlot >= 0) {
      const slot = this.traySlots[this.sandboxHighlightSlot];
      const tx = this.getTrayX(this.sandboxHighlightSlot);
      if (slot && this.isTrapForCurrentState(slot.def)) {
        this.drawTrapPondArrows(ctx, tx, this.trayY - this.trayH / 2 + 4);
        this.drawCoachBannerPill(ctx, ui.coachTossTrap, '#ecfeff', '#06b6d4', '#164e63');
      } else {
        this.drawSwipeHandGuide(ctx, tx, this.trayY - 18, this.headX, this.headY + 28, '#22c55e');
        this.drawCoachBannerPill(ctx, ui.coachSwipeFood, '#f0fdf4', '#22c55e', '#14532d');
      }
      return;
    }

    // 3. First throw: show glowing upward swipe hand from center tray (or safe food slot) into mouth
    if (this.successfulThrows < 1) {
      const centerSlot = this.traySlots[1];
      const safeIdx =
        centerSlot && !this.isTrapForCurrentState(centerSlot.def)
          ? 1
          : this.traySlots.findIndex((s) => !this.isTrapForCurrentState(s.def));
      const coachIdx = safeIdx >= 0 ? safeIdx : 1;
      const tx = this.getTrayX(coachIdx);
      this.drawSwipeHandGuide(ctx, tx, this.trayY - 18, this.headX, this.headY + 28, '#22c55e');
      this.drawCoachBannerPill(ctx, ui.coachSwipeFood, '#f0fdf4', '#22c55e', '#14532d');
      return;
    }

    // 4. First trap sighting after player learned to throw: curved cyan pond-disposal arrows
    if (this.successfulThrows >= 1 && !this.trapDisposalHintShown) {
      const trapIdx = this.traySlots.findIndex((s) => s.def.isTrap);
      if (trapIdx >= 0) {
        const tx = this.getTrayX(trapIdx);
        this.drawTrapPondArrows(ctx, tx, this.trayY - this.trayH / 2 + 4);
        this.drawCoachBannerPill(ctx, ui.coachTossTrap, '#ecfeff', '#06b6d4', '#164e63');
      }
    }
  }

  private drawSwipeHandGuide(
    ctx: CanvasRenderingContext2D,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    color: string,
  ): void {
    const cycle = (this.time * 1.1) % 1;
    const ease = 1 - Math.pow(1 - cycle, 2.2);
    const handX = fromX + (toX - fromX) * ease * 0.72;
    const handY = fromY + (toY - fromY) * ease * 0.72;

    ctx.save();
    // Pulsing dotted arrow line
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -this.time * 42;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.quadraticCurveTo(
      (fromX + toX) * 0.5,
      fromY + (toY - fromY) * 0.58 - 18,
      toX,
      toY + 12,
    );
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving glowing finger icon
    const alpha = cycle < 0.8 ? 1 : Math.max(0, (1 - cycle) / 0.2);
    ctx.globalAlpha = alpha;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.font = '34px "Apple Color Emoji", "Segoe UI Emoji", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('👆', handX, handY);
    ctx.restore();
  }

  private drawTrapPondArrows(ctx: CanvasRenderingContext2D, fromX: number, fromY: number): void {
    const targets = this.trapZonePositions;
    const targetY = this.trapZoneY + 12;

    ctx.save();
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 7]);
    ctx.lineDashOffset = -this.time * 46;

    for (const tx of targets) {
      const ctrlX = fromX + (tx - fromX) * 0.28;
      const ctrlY = Math.min(fromY, targetY) + 40;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tx, targetY);
      ctx.stroke();

      // Arrowhead triangle
      ctx.save();
      ctx.setLineDash([]);
      ctx.fillStyle = '#00d4ff';
      ctx.strokeStyle = '#083344';
      ctx.lineWidth = 2;
      ctx.translate(tx, targetY);
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawCoachBannerPill(
    ctx: CanvasRenderingContext2D,
    text: string,
    bgColor: string,
    borderColor: string,
    textColor: string,
  ): void {
    const pillY = this.beltTopY - 26;
    const maxW = this.logicalW - 24;
    ctx.save();
    ctx.font = '900 14px "Hiragino Maru Gothic ProN", "PingFang TC", system-ui, sans-serif';
    const measured = Math.min(maxW - 28, ctx.measureText(text).width);
    const pillW = Math.min(maxW, Math.max(190, measured + 30));
    const pillH = 32;
    const x0 = this.logicalW / 2 - pillW / 2;
    const y0 = pillY - pillH / 2;

    ctx.fillStyle = '#181c28';
    this.roundRectPath(ctx, x0 + 3, y0 + 3, pillW, pillH, 16);
    ctx.fill();

    ctx.fillStyle = bgColor;
    this.roundRectPath(ctx, x0, y0, pillW, pillH, 16);
    ctx.fill();

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, this.logicalW / 2, pillY + 0.5, pillW - 18);
    ctx.restore();
  }

  private renderDragAim(ctx: CanvasRenderingContext2D): void {
    if (!this.drag || !this.drag.moved) return;
    const slot = this.traySlots[this.drag.slotIndex];
    if (!slot) return;

    const launch = this.computeDragLaunch(this.drag, slot.def);
    const state = this.getRenderState();
    const mouth = this.hippo.getMouthHitbox(state);
    const aimingTrap = this.isTrapForCurrentState(slot.def);

    // Clamp held visual icon safely inside canvas bounds; cap upward rubber-band stretch at 75px
    const dragDy = this.drag.currY - this.drag.startY;
    let rawHoldX = this.drag.currX;
    let rawHoldY = this.drag.currY;
    if (dragDy < -20) {
      const pullX = rawHoldX - this.drag.originX;
      const pullY = rawHoldY - this.drag.originY;
      const pullDist = Math.hypot(pullX, pullY);
      if (pullDist > 75) {
        const scale = 75 / pullDist;
        rawHoldX = this.drag.originX + pullX * scale;
        rawHoldY = this.drag.originY + pullY * scale;
      }
    }
    const holdX = Math.max(24, Math.min(this.logicalW - 24, rawHoldX));
    const holdY = Math.max(40, Math.min(this.logicalH - 24, rawHoldY));
    const anchorSpread = this.isPortrait ? 44 : 58;

    // Classify bullseye reticle color
    const distMouth = Math.hypot(launch.reticleX - mouth.x, launch.reticleY - mouth.y);
    const isInMouth = distMouth <= mouth.radius + slot.def.radius * 0.72;
    const [leftZoneX, rightZoneX] = this.trapZonePositions;
    const trapZoneY = this.trapZoneY;
    const trapZoneR = this.isPortrait ? 48 : 54;
    const isPeltMission =
      this.directorMission?.status === 'active' &&
      this.directorMission.kind === 'pelt_bystander';
    const nearTrapRing =
      Math.hypot(launch.reticleX - leftZoneX, launch.reticleY - trapZoneY) <= trapZoneR + 12 ||
      Math.hypot(launch.reticleX - rightZoneX, launch.reticleY - trapZoneY) <= trapZoneR + 12;
    const isPondSafe =
      aimingTrap &&
      !isPeltMission &&
      (nearTrapRing ||
        ((launch.reticleX < this.headX - mouth.radius - 20 ||
          launch.reticleX > this.headX + mouth.radius + 20) &&
          launch.reticleY <= this.pondWaterY));

    const reticleColor = isPondSafe
      ? '#00d4ff'
      : isInMouth && !aimingTrap
        ? '#2ecc71'
        : isInMouth && aimingTrap
          ? '#ff4136'
          : '#ff9f1c';

    ctx.save();

    // Twin elastic slingshot bands anchored to the tray card
    ctx.strokeStyle = '#181c28';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.drag.originX - anchorSpread, this.drag.originY - 8);
    ctx.lineTo(holdX, holdY);
    ctx.lineTo(this.drag.originX + anchorSpread, this.drag.originY - 8);
    ctx.stroke();

    ctx.strokeStyle = aimingTrap ? '#00d4ff' : '#ff4136';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.drag.originX - anchorSpread, this.drag.originY - 8);
    ctx.lineTo(holdX, holdY);
    ctx.lineTo(this.drag.originX + anchorSpread, this.drag.originY - 8);
    ctx.stroke();

    // 14 bright comic WYSIWYG trajectory dots matching exact updateThrownItems kinematics
    const dotCount = 14;
    const windAx = this.activeEvent === 'wind_gust' ? this.windDir * WIND_ACCEL_X : 0;
    for (let step = 1; step <= dotCount; step++) {
      const t = (launch.flightTime * step) / dotCount;
      const px = launch.startX + launch.vx * t + 0.5 * windAx * t * t;
      const py = launch.startY + launch.vy * t + 0.5 * launch.g * t * t;
      if (py < -20 || py > this.logicalH + 10) break;
      const r = Math.max(3.2, 7.2 - step * 0.28);
      ctx.fillStyle = step % 2 === 0 ? '#ffd60a' : reticleColor;
      ctx.strokeStyle = '#181c28';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Glowing bullseye landing reticle near mouth/pond plane
    const pulse = 1 + Math.sin(this.time * 12) * 0.1;
    ctx.save();
    ctx.translate(launch.reticleX, launch.reticleY);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = `${reticleColor}33`;
    ctx.strokeStyle = reticleColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#181c28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '20px "Apple Color Emoji", "Segoe UI Emoji", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isPondSafe ? '💦' : '🎯', 0, 1);
    ctx.restore();

    if (isPondSafe) {
      ctx.save();
      ctx.fillStyle = '#0e7490';
      this.roundRectPath(ctx, launch.reticleX - 30, launch.reticleY - 46, 60, 20, 10);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💦 +50', launch.reticleX, launch.reticleY - 36);
      ctx.restore();
    }

    // Held item following pointer pull
    drawItemIcon(ctx, slot.def.id, holdX, holdY, slot.def.radius * 1.12, 0);

    ctx.restore();
  }

  private renderFloatingPops(ctx: CanvasRenderingContext2D): void {
    if (this.floatingPops.length === 0) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = this.isPortrait ? 21 : 24;
    ctx.font = `900 ${fontSize}px "Hiragino Maru Gothic ProN", "PingFang TC", system-ui, sans-serif`;
    for (const p of this.floatingPops) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#181c28';
      ctx.strokeText(p.text, p.x, p.y, this.logicalW - 24);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y, this.logicalW - 24);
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
