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
  | 'squeak_wipe'
  | 'clapperboard'
  | 'achievement';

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
  equippedCostume?: CostumeId;
  isClimax?: boolean;
  danmakuEnabled?: boolean;
}

export type StageRank = 'S' | 'A' | 'B' | 'C';

export type AchievementId =
  | 'first_tiny_seed'
  | 'diet_miracle'
  | 'tanaka_bald'
  | 'influencer_99k'
  | 'hamster_gulp_4'
  | 'harisen_savior'
  | 'sneeze_typhoon'
  | 'squeaky_cleaner'
  | 'umbrella_master'
  | 'director_pet'
  | 'fashion_hippo'
  | 's_rank_legend';

export interface GameSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  danmakuEnabled: boolean;
}

export type CostumeId =
  | 'none'
  | 'school_cap'
  | 'chonmage'
  | 'maid_headband'
  | 'gold_chain'
  | 'king_crown';

export type DanmakuCategory =
  | 'idle_chat'
  | 'good_food'
  | 'tiny_seed'
  | 'wig_burned'
  | 'phone_stolen'
  | 'mega_gulp'
  | 'harisen_save'
  | 'sneeze_mess'
  | 'tail_mud'
  | 'mission_clear'
  | 'climax_fever';

export type MvpGagId =
  | 'burn_tanaka_wig'
  | 'steal_influencer_phone'
  | 'tiny_seed_snipe'
  | 'harisen_air_save'
  | 'hamster_mega_gulp'
  | 'nostril_sneeze_blast'
  | 'overstuff_gatling'
  | 'collateral_bystander'
  | 'sparkle_heartthrob'
  | 'rookie_feeder';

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

export type NpcId = 'tanaka' | 'influencer';

export type TanakaPose =
  | 'idle'
  | 'wig_burned'
  | 'sneeze_blown'
  | 'bonked'
  | 'mud_splashed'
  | 'cheering';

export type InfluencerPose =
  | 'idle'
  | 'phone_stolen'
  | 'seed_sniped'
  | 'bonked'
  | 'mud_splashed'
  | 'viral_hype';

export interface BystanderRenderState {
  tanakaPose: TanakaPose;
  tanakaTimer: number;
  tanakaSpeech: string;
  influencerPose: InfluencerPose;
  influencerTimer: number;
  influencerSpeech: string;
  viewerCountK: number;
  isPortrait: boolean;
  isFever: boolean;
  railY: number;
  time: number;
}

export type DirectorMissionKind =
  | 'burn_tanaka_wig'
  | 'feed_influencer_phone'
  | 'stuff_cheek_gulp'
  | 'sneeze_blast_npc'
  | 'tiny_seed_rage'
  | 'pelt_bystander'
  | 'sour_lemon_face'
  | 'sparkle_dentist';

export interface DirectorMissionSnapshot {
  kind: DirectorMissionKind;
  timeLeft: number;
  duration: number;
  rewardScore: number;
  progress: number;
  goal: number;
  requiredItem?: ItemId;
  status: 'active' | 'cleared' | 'failed';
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
  directorMission?: DirectorMissionSnapshot | null;
  missionsCleared?: number;
  coins?: number;
  runCoinsEarned?: number;
  equippedCostume?: CostumeId;
  unlockedCostumes?: CostumeId[];
  isClimax?: boolean;
  peakRatingPct?: number;
  mvpGag?: MvpGagId;
  feverGauge?: number;
  stageBestRanks?: Partial<Record<number, StageRank>>;
  unlockedAchievements?: AchievementId[];
  recentAchievement?: { id: AchievementId; coins: number } | null;
  settings?: GameSettings;
}
