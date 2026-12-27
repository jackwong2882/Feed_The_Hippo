export type Language = 'zh' | 'ja' | 'en';
export type GameMode = 'variety' | 'endless' | 'sandbox';

export type HippoMood =
  | 'idle'
  | 'mouth_open'
  | 'fake_closed'
  | 'chewing_happy'
  | 'tiny_seed_stare'
  | 'spicy_fire'
  | 'sour_pucker'
  | 'shoujo_sparkle'
  | 'phone_burp'
  | 'rock_bonk'
  | 'balloon_shock'
  | 'tail_propeller'
  | 'vacuum_inhale';

export type CravingType = 'big_food' | 'tiny_diet' | 'toothbrush' | 'any';

export type ItemId =
  | 'tiny_seed'
  | 'watermelon'
  | 'cabbage'
  | 'pumpkin'
  | 'wasabi'
  | 'lemon'
  | 'toothbrush'
  | 'smartphone'
  | 'rock'
  | 'onigiri'
  | 'balloon'
  | 'golden_melon';

export type ChaosPropId =
  | 'watermelon_helmet'
  | 'head_bump_bandage'
  | 'glowing_phone_belly'
  | 'soot_snout';

export type MicroEventKind =
  | 'none'
  | 'plover_bird'
  | 'wind_gust'
  | 'closeup_frenzy';

export type ScreenSplatKind =
  | 'seed_crack'
  | 'melon_juice'
  | 'sneeze_snot'
  | 'cabbage_leaf'
  | 'mud_blob';

export type SfxKey =
  | 'throw'
  | 'chomp'
  | 'hyoshigi'
  | 'chin'
  | 'boing'
  | 'fire'
  | 'sour'
  | 'sparkle'
  | 'phone_panic'
  | 'bonk'
  | 'pop'
  | 'siren'
  | 'shield_ok'
  | 'splat'
  | 'fever'
  | 'stage_clear'
  | 'record_scratch'
  | 'crow_caw'
  | 'mega_gulp'
  | 'spit_gatling'
  | 'sneeze'
  | 'audience_laugh'
  | 'audience_gasp'
  | 'squeak_wipe';

export interface ItemDefinition {
  id: ItemId;
  emoji: string;
  radius: number;
  weight: number;
  baseScore: number;
  satisfactionDelta: number;
  bloodSweatDelta: number;
  isTrap: boolean;
  reactionMood: HippoMood;
  sfxKey: SfxKey;
  accentColor: string;
}

export interface ThrownItem {
  uid: number;
  def: ItemDefinition;
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  rotation: number;
  vRot: number;
  bounced: boolean;
  consumed: boolean;
}

export interface TraySlot {
  slotIndex: number;
  def: ItemDefinition;
  cooldown: number;
  conveyorOffset: number;
}

export interface HippoRenderState {
  mood: HippoMood;
  moodTimer: number;
  mouthOpenAmount: number;
  headX: number;
  headY: number;
  jawTargetRadius: number;
  bloodSweatLevel: number;
  hasDirtyTeeth: boolean;
  craving: CravingType;
  tailHazardProgress: number;
  umbrellaActive: boolean;
  isFever: boolean;
  tinySeedStreak: number;
  time: number;
  isPortrait?: boolean;
  aimingTrap?: boolean;
  eyeTargetX?: number;
  eyeTargetY?: number;
  isTrackingPointer?: boolean;
  isScaredOfPointer?: boolean;
  stuffedItems?: ItemId[];
  cheekStuffLevel?: number;
  snoutStretchX?: number;
  snoutStretchY?: number;
  nostrilTwitch?: number;
  chaosProps?: ChaosPropId[];
  activeEvent?: MicroEventKind;
  windDir?: number;
}

export interface StageConfig {
  stageNumber: number;
  durationSec: number;
  targetScore: number;
  itemWeights: Partial<Record<ItemId, number>>;
  fakeOutChance: number;
  tailHazardIntervalSec: number;
  conveyorSpeed: number;
  dietCravingChance: number;
  hippoMoveAmp: number;
  hippoMoveSpeed: number;
}

export interface HudSnapshot {
  lang: Language;
  mode: GameMode;
  phase: 'title' | 'playing' | 'stage_clear' | 'game_over';
  stageNumber: number;
  timeLeft: number;
  score: number;
  targetScore: number;
  highScore: number;
  combo: number;
  satisfaction: number;
  bloodSweat: number;
  isFever: boolean;
  feverTimeLeft: number;
  mood: HippoMood;
  craving: CravingType;
  tailHazardActive: boolean;
  umbrellaActive: boolean;
  isPaused: boolean;
  telopMain: string;
  telopSub: string;
  zookeeperLine: string;
  muted: boolean;
  unlockedMoods: HippoMood[];
  activeEvent?: MicroEventKind;
  eventTimeLeft?: number;
  stuffedCount?: number;
  hasScreenMess?: boolean;
}
