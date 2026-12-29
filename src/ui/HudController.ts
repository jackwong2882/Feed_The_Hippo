import type {
  AchievementId,
  CostumeId,
  CravingType,
  DirectorMissionKind,
  DirectorMissionSnapshot,
  GameMode,
  GameSettings,
  HippoMood,
  HudSnapshot,
  ItemId,
  Language,
  MvpGagId,
  StageRank,
} from '../types';
import {
  getAchievementCatalog,
  getCostumeCatalog,
  getDirectorMissionCopy,
  getEncyclopediaMeta,
  getMvpGagTitle,
  getRetailUiCopy,
  getUiText,
} from '../i18n/locales';
import { ALL_ITEM_IDS, ITEM_CATALOG } from '../items/ItemCatalog';

export interface HudCallbacks {
  onStartGame: (mode: GameMode, stageNumber?: number) => void;
  onReturnToTitle: () => void;
  onNextStage: () => void;
  onSelectLanguage: (lang: Language) => void;
  onToggleMute: () => void;
  onTriggerUmbrella: () => void;
  onSandboxPickItem: (itemId: ItemId) => void;
  onCaptureMeme: () => void;
  onSetPaused: (paused: boolean) => void;
  onSelectCostume: (costumeId: CostumeId) => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
}

const GUIDE_SEEN_KEY = 'kaba_taro_guide_seen_v2';

type ZookeeperReaction = 'calm' | 'happy' | 'shock' | 'panic';

type ActiveMicroEvent = 'plover_bird' | 'wind_gust' | 'closeup_frenzy';

interface ChromeCopy {
  brandLabel: string;
  stageShort: string;
  stageSelectLabel: string;
  highScoreLabel: string;
  menuShort: string;
  liveTvBadge: string;
  paletteTitle: string;
  feverLabel: string;
  climaxBanner: string;
  umbrellaKeyHint: string;
  umbrellaAlertText: string;
  stageClearTitle: string;
  gameOverTitle: string;
  rankLabel: string;
  unlockedLabel: string;
  peakRatingLabel: string;
  coinsEarnedLabel: string;
  mvpGagLabel: string;
  prDisasterRank: string;
  encyclopediaTitle: string;
  wardrobeBtn: string;
  wardrobeTitle: string;
  wardrobeFree: string;
  wardrobeEquipped: string;
  wardrobeEquip: string;
  wardrobeUnlockSuffix: string;
  closeLabel: string;
  lockedHintPrefix: string;
  refBadge: string;
  trapTooltip: string;
  hidePalette: string;
  showPalette: string;
  pickItemsCollapsed: string;
  memeBottomNote: string;
  helpAria: string;
  microEvents: Record<ActiveMicroEvent, string>;
  screenWipePrompt: string;
}

const CHROME_COPY: Record<Language, ChromeCopy> = {
  zh: {
    brandLabel: 'LIVE 爆笑河馬TV',
    stageShort: 'ST.',
    stageSelectLabel: '關卡',
    highScoreLabel: '最高紀錄',
    menuShort: '選單',
    liveTvBadge: '河馬TV',
    paletteTitle: '自由投餵道具箱',
    feverLabel: 'FEVER ×2',
    climaxBanner: '🔥 LAST 12s! 收視 ×1.5 衝刺!',
    umbrellaKeyHint: 'SPACE',
    umbrellaAlertText: '快開遮擋住！',
    stageClearTitle: '爆笑通關！收視率爆燈！',
    gameOverTitle: '炎上不可避！謝罪記者會！',
    rankLabel: '評價',
    unlockedLabel: '圖鑑解鎖',
    peakRatingLabel: '最高收視',
    coinsEarnedLabel: '本局金幣',
    mvpGagLabel: 'MVP 爆笑獎',
    prDisasterRank: '炎上!',
    encyclopediaTitle: 'カバ太郎顏藝圖鑑',
    wardrobeBtn: '🎭 換裝室',
    wardrobeTitle: '🎭 卡巴太郎換裝室',
    wardrobeFree: '免費',
    wardrobeEquipped: '已穿戴 ✓',
    wardrobeEquip: '穿戴',
    wardrobeUnlockSuffix: '解鎖',
    closeLabel: '關閉',
    lockedHintPrefix: '提示：',
    refBadge: 'Tiny Seed? Sweating Blood?',
    trapTooltip: '整人陷阱道具',
    hidePalette: '收起',
    showPalette: '道具',
    pickItemsCollapsed: '🧪 揀道具 (12)',
    memeBottomNote: '爆笑！喂河馬大作戰 • Kaba-taro Theater',
    helpAria: '玩法教學',
    microEvents: {
      plover_bird: '🦷 小鳥清牙亂入！小心唔好擲中雀仔 (×1.5分)',
      wind_gust: '🌪️ 怪風吹襲！計準風向神投 (+200)',
      closeup_frenzy: '🎬 大特寫狂塞時間！塞爆腮幫拍下巴吞！',
    },
    screenWipePrompt: '🧽 個芒污糟晒！用手指抹乾淨 (+30)！',
  },
  ja: {
    brandLabel: 'LIVE 河馬TV特番',
    stageShort: 'ST.',
    stageSelectLabel: 'ステージ',
    highScoreLabel: 'ハイスコア',
    menuShort: 'MENU',
    liveTvBadge: '河馬TV',
    paletteTitle: '実験エサ道具箱',
    feverLabel: 'FEVER ×2',
    climaxBanner: '🔥 ラスト12秒！視聴率 ×1.5!',
    umbrellaKeyHint: 'SPACE',
    umbrellaAlertText: '尻尾警報！傘！',
    stageClearTitle: '大爆笑クリア！視聴率100%！',
    gameOverTitle: '炎上不可避！謝罪会見じゃ！',
    rankLabel: 'ランク',
    unlockedLabel: '図鑑',
    peakRatingLabel: '最高視聴率',
    coinsEarnedLabel: '獲得コイン',
    mvpGagLabel: 'MVP 爆笑賞',
    prDisasterRank: '炎上!',
    encyclopediaTitle: 'カバ太郎 顔芸図鑑',
    wardrobeBtn: '🎭 着せ替え',
    wardrobeTitle: '🎭 カバ太郎 着せ替え室',
    wardrobeFree: '無料',
    wardrobeEquipped: '装着中 ✓',
    wardrobeEquip: '着る',
    wardrobeUnlockSuffix: '解放',
    closeLabel: '閉じる',
    lockedHintPrefix: 'ヒント：',
    refBadge: 'Tiny Seed? Sweating Blood?',
    trapTooltip: 'ドッキリ罠',
    hidePalette: '隠す',
    showPalette: '道具',
    pickItemsCollapsed: '🧪 道具を選ぶ (12)',
    memeBottomNote: 'カバ太郎のエサやり劇場 • バラエティ生中継',
    helpAria: '遊び方ガイド',
    microEvents: {
      plover_bird: '🦷 小鳥の歯医者乱入！鳥に当てるな (×1.5)',
      wind_gust: '🌪️ 強風注意！風を読んで投げろ (+200)',
      closeup_frenzy: '🎬 ドアップ大食いタイム！頬に詰めてアゴを叩け！',
    },
    screenWipePrompt: '🧽 画面ベチャベチャ！指でこすって拭け (+30)！',
  },
  en: {
    brandLabel: 'LIVE HIPPO TV',
    stageShort: 'ST.',
    stageSelectLabel: 'Stage',
    highScoreLabel: 'BEST',
    menuShort: 'Menu',
    liveTvBadge: 'HIPPO TV',
    paletteTitle: 'Sandbox Pantry',
    feverLabel: 'FEVER ×2',
    climaxBanner: '🔥 FINAL 12s! ×1.5 RUSH!',
    umbrellaKeyHint: 'SPACE',
    umbrellaAlertText: 'TAIL ALERT! SHIELD!',
    stageClearTitle: 'VIRAL HIT! STAGE CLEAR!',
    gameOverTitle: 'PR DISASTER! APOLOGY BOW!',
    rankLabel: 'RANK',
    unlockedLabel: 'FACES',
    peakRatingLabel: 'PEAK RATING',
    coinsEarnedLabel: 'COINS',
    mvpGagLabel: 'MVP GAG',
    prDisasterRank: 'VIRAL!',
    encyclopediaTitle: 'Kaba-taro Face Encyclopedia',
    wardrobeBtn: '🎭 Wardrobe',
    wardrobeTitle: '🎭 Kaba-taro Wardrobe',
    wardrobeFree: 'FREE',
    wardrobeEquipped: 'EQUIPPED ✓',
    wardrobeEquip: 'EQUIP',
    wardrobeUnlockSuffix: 'UNLOCK',
    closeLabel: 'Close',
    lockedHintPrefix: 'Hint: ',
    refBadge: 'Tiny Seed? Sweating Blood?',
    trapTooltip: 'Prank item',
    hidePalette: 'Hide',
    showPalette: 'Items',
    pickItemsCollapsed: '🧪 Pick Item (12)',
    memeBottomNote: 'Feed Kaba-taro • Live Zoo Variety Broadcast',
    helpAria: 'How to Play',
    microEvents: {
      plover_bird: "🦷 Bird Dentist! Don't hit the bird (×1.5)",
      wind_gust: '🌪️ Crazy Wind! Curve your throw (+200)',
      closeup_frenzy: '🎬 Stuffing Frenzy! Cram cheeks & slap chin!',
    },
    screenWipePrompt: '🧽 Dirty Screen! Rub with finger to wipe (+30)!',
  },
};

const STAGE_THRESHOLDS: Record<number, number> = {
  1: 1500,
  2: 3200,
  3: 5500,
  4: 8500,
};

function buildGuideStepSvg(stepIndex: number): string {
  switch (stepIndex) {
    case 0:
      // Step 1: Finger + upward dotted green arc into open pink hippo mouth (PERFECT x1.5)
      return `<svg viewBox="0 0 116 74" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="116" height="74" rx="10" fill="#e8f9ee"/>
        <ellipse cx="78" cy="24" rx="26" ry="17" fill="#9b8e93" stroke="#181c28" stroke-width="2.4"/>
        <ellipse cx="78" cy="28" rx="19" ry="11" fill="#ff7aa2" stroke="#181c28" stroke-width="2"/>
        <ellipse cx="78" cy="31" rx="11" ry="6" fill="#c9264b"/>
        <rect x="65" y="18" width="5" height="5" rx="1.5" fill="#fff" stroke="#181c28" stroke-width="1.4"/>
        <rect x="86" y="18" width="5" height="5" rx="1.5" fill="#fff" stroke="#181c28" stroke-width="1.4"/>
        <path d="M27 57 Q40 24 72 28" fill="none" stroke="#1d9a52" stroke-width="3.2" stroke-dasharray="5 5" stroke-linecap="round"/>
        <polygon points="75,28 66,22 67,33" fill="#2ecc71" stroke="#181c28" stroke-width="1.4"/>
        <rect x="13" y="51" width="28" height="17" rx="5" fill="#fffaf0" stroke="#181c28" stroke-width="2"/>
        <circle cx="27" cy="59" r="6" fill="#ff4136" stroke="#181c28" stroke-width="1.6"/>
        <path d="M21 59 A6 6 0 0 0 33 59 Z" fill="#2ecc71"/>
        <circle cx="34" cy="64" r="5" fill="#ffd8b5" stroke="#181c28" stroke-width="1.6"/>
        <rect x="33" y="54" width="5" height="11" rx="2.5" fill="#ffd8b5" stroke="#181c28" stroke-width="1.5" transform="rotate(-14 35 59)"/>
        <rect x="66" y="45" width="44" height="17" rx="8.5" fill="#ffd60a" stroke="#181c28" stroke-width="1.8"/>
        <text x="88" y="57" text-anchor="middle" font-size="9.5" font-weight="900" fill="#181c28" font-family="system-ui,sans-serif">x1.5!</text>
      </svg>`;
    case 1:
      // Step 2: Watermelon into mouth vs Red ! Smartphone tossed sideways into blue water waves (+50)
      return `<svg viewBox="0 0 116 74" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="116" height="74" rx="10" fill="#fff8e1"/>
        <line x1="56" y1="6" x2="56" y2="68" stroke="#181c28" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.4"/>
        <ellipse cx="28" cy="21" rx="18" ry="11" fill="#ff7aa2" stroke="#181c28" stroke-width="2"/>
        <path d="M28 48 L28 31" stroke="#1d9a52" stroke-width="3" stroke-linecap="round"/>
        <polygon points="28,26 22,34 34,34" fill="#2ecc71" stroke="#181c28" stroke-width="1.2"/>
        <circle cx="28" cy="54" r="10" fill="#2ecc71" stroke="#181c28" stroke-width="2"/>
        <path d="M20 53 A8 8 0 0 0 36 53 Z" fill="#ff4136"/>
        <circle cx="14" cy="39" r="7" fill="#2ecc71" stroke="#181c28" stroke-width="1.5"/>
        <path d="M11 39 L13.5 41.5 L17.5 36.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
        <rect x="64" y="47" width="46" height="21" rx="6" fill="#00a8e8" stroke="#181c28" stroke-width="1.8"/>
        <path d="M67 55 Q74 50 81 55 T95 55 T107 55" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
        <rect x="65" y="16" width="14" height="21" rx="3" fill="#2c3e50" stroke="#181c28" stroke-width="2"/>
        <rect x="68" y="19" width="8" height="12" rx="1" fill="#8ecae6"/>
        <circle cx="80" cy="14" r="6.5" fill="#ff4136" stroke="#181c28" stroke-width="1.6"/>
        <text x="80" y="18" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">!</text>
        <path d="M81 26 Q98 25 99 45" fill="none" stroke="#0077a8" stroke-width="2.8" stroke-dasharray="4 3" stroke-linecap="round"/>
        <polygon points="99,50 94,42 104,42" fill="#00a8e8" stroke="#181c28" stroke-width="1.2"/>
        <rect x="70" y="57" width="34" height="12" rx="6" fill="#fffaf0" stroke="#181c28" stroke-width="1.5"/>
        <text x="87" y="66" text-anchor="middle" font-size="8.5" font-weight="900" fill="#0077a8" font-family="system-ui,sans-serif">+50</text>
      </svg>`;
    case 2:
      // Step 3: Thought bubble with sprout +1000 & sparkling toothbrush vs crimson sweat drop
      return `<svg viewBox="0 0 116 74" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="116" height="74" rx="10" fill="#f3f0ff"/>
        <rect x="8" y="8" width="56" height="33" rx="12" fill="#fff" stroke="#181c28" stroke-width="2"/>
        <circle cx="24" cy="46" r="4" fill="#fff" stroke="#181c28" stroke-width="1.6"/>
        <path d="M22 31 L22 21" stroke="#2ecc71" stroke-width="2.8" stroke-linecap="round"/>
        <ellipse cx="18" cy="20" rx="5" ry="3.2" fill="#2ecc71" stroke="#181c28" stroke-width="1.4" transform="rotate(-28 18 20)"/>
        <ellipse cx="26" cy="20" rx="5" ry="3.2" fill="#6ee78f" stroke="#181c28" stroke-width="1.4" transform="rotate(28 26 20)"/>
        <text x="45" y="29" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1d9a52" font-family="system-ui,sans-serif">+1000</text>
        <g transform="translate(68,14) rotate(-25)">
          <rect x="2" y="14" width="38" height="7" rx="3.5" fill="#00a8e8" stroke="#181c28" stroke-width="1.8"/>
          <rect x="26" y="7" width="12" height="8" rx="1.5" fill="#fff" stroke="#181c28" stroke-width="1.6"/>
          <line x1="29" y1="8" x2="29" y2="14" stroke="#0077a8" stroke-width="1.2"/>
          <line x1="32" y1="8" x2="32" y2="14" stroke="#0077a8" stroke-width="1.2"/>
          <line x1="35" y1="8" x2="35" y2="14" stroke="#0077a8" stroke-width="1.2"/>
        </g>
        <path d="M101 13 L103 18 L108 20 L103 22 L101 27 L99 22 L94 20 L99 18 Z" fill="#ffd60a" stroke="#181c28" stroke-width="1.3"/>
        <ellipse cx="32" cy="58" rx="20" ry="11" fill="#9b8e93" stroke="#181c28" stroke-width="2"/>
        <circle cx="25" cy="56" r="2.2" fill="#181c28"/>
        <circle cx="39" cy="56" r="2.2" fill="#181c28"/>
        <path d="M79 44 C73 53 71 58 79 65 C87 58 85 53 79 44 Z" fill="#ff3b30" stroke="#181c28" stroke-width="2"/>
        <circle cx="77" cy="55" r="2" fill="#ffd6d6"/>
        <text x="98" y="59" text-anchor="middle" font-size="9" font-weight="900" fill="#c1121f" font-family="system-ui,sans-serif">RAGE!</text>
      </svg>`;
    default:
      // Step 4: Spinning hippo tail warning blocked by striped umbrella shield
      return `<svg viewBox="0 0 116 74" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="116" height="74" rx="10" fill="#fff0f0"/>
        <ellipse cx="26" cy="46" rx="18" ry="15" fill="#8c8287" stroke="#181c28" stroke-width="2.2"/>
        <path d="M36 42 Q49 36 44 50" fill="none" stroke="#181c28" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M40 31 A14 14 0 0 1 48 53" fill="none" stroke="#ff4136" stroke-width="2.4" stroke-dasharray="4 3"/>
        <polygon points="24,10 13,29 35,29" fill="#ffd60a" stroke="#181c28" stroke-width="2" stroke-linejoin="round"/>
        <text x="24" y="25.5" text-anchor="middle" font-size="11.5" font-weight="900" fill="#181c28" font-family="system-ui,sans-serif">!</text>
        <path d="M49 36 L60 36" stroke="#c9261d" stroke-width="2.6" stroke-dasharray="3 3"/>
        <path d="M51 44 L61 44" stroke="#c9261d" stroke-width="2.6" stroke-dasharray="3 3"/>
        <path d="M62 45 C64 20 104 20 106 45 Z" fill="#ff4136" stroke="#181c28" stroke-width="2.4"/>
        <path d="M74 45 C75 23 93 23 94 45 Z" fill="#ffd60a" stroke="#181c28" stroke-width="2"/>
        <line x1="84" y1="22" x2="84" y2="62" stroke="#181c28" stroke-width="3" stroke-linecap="round"/>
        <path d="M84 62 Q84 68 78 68" fill="none" stroke="#181c28" stroke-width="3" stroke-linecap="round"/>
        <rect x="64" y="8" width="42" height="14" rx="7" fill="#2ecc71" stroke="#181c28" stroke-width="1.6"/>
        <text x="85" y="18" text-anchor="middle" font-size="8.5" font-weight="900" fill="#181c28" font-family="system-ui,sans-serif">SAFE!</text>
      </svg>`;
  }
}

function getZookeeperReaction(mood: HippoMood, bloodSweat: number): ZookeeperReaction {
  if (
    mood === 'phone_burp' ||
    mood === 'tail_propeller' ||
    mood === 'vacuum_inhale' ||
    bloodSweat >= 85
  ) {
    return 'panic';
  }
  if (
    mood === 'tiny_seed_stare' ||
    mood === 'spicy_fire' ||
    mood === 'sour_pucker' ||
    mood === 'rock_bonk' ||
    mood === 'balloon_shock'
  ) {
    return 'shock';
  }
  if (mood === 'chewing_happy' || mood === 'shoujo_sparkle') {
    return 'happy';
  }
  return 'calm';
}

function buildZookeeperSvg(reaction: ZookeeperReaction): string {
  const bg =
    reaction === 'panic'
      ? '#ffd6d6'
      : reaction === 'shock'
        ? '#fff3b0'
        : reaction === 'happy'
          ? '#d8f3dc'
          : '#dff6ff';

  const sweat =
    reaction === 'panic' || reaction === 'shock'
      ? `<path d="M10 15 Q7 22 10 25 Q13 22 10 15Z" fill="#00a8e8" stroke="#181c28" stroke-width="1.5"/>
         <path d="M39 14 Q36 20 39 23 Q42 20 39 14Z" fill="#00a8e8" stroke="#181c28" stroke-width="1.5"/>`
      : '';

  const eyes =
    reaction === 'happy'
      ? `<path d="M17 25 Q20 21 23 25" fill="none" stroke="#181c28" stroke-width="2.2" stroke-linecap="round"/>
         <path d="M27 25 Q30 21 33 25" fill="none" stroke="#181c28" stroke-width="2.2" stroke-linecap="round"/>`
      : reaction === 'panic'
        ? `<circle cx="20" cy="24" r="3.6" fill="#fff" stroke="#181c28" stroke-width="1.8"/>
           <circle cx="20" cy="24" r="1.2" fill="#181c28"/>
           <circle cx="30" cy="24" r="3.6" fill="#fff" stroke="#181c28" stroke-width="1.8"/>
           <circle cx="30" cy="24" r="1.2" fill="#181c28"/>`
        : reaction === 'shock'
          ? `<circle cx="20" cy="24" r="3.2" fill="#fff" stroke="#181c28" stroke-width="1.8"/>
             <circle cx="20" cy="24" r="1.3" fill="#181c28"/>
             <circle cx="30" cy="24" r="3.2" fill="#fff" stroke="#181c28" stroke-width="1.8"/>
             <circle cx="30" cy="24" r="1.3" fill="#181c28"/>
             <path d="M16 19 L23 20" stroke="#181c28" stroke-width="1.8" stroke-linecap="round"/>
             <path d="M34 19 L27 20" stroke="#181c28" stroke-width="1.8" stroke-linecap="round"/>`
          : `<circle cx="20" cy="24" r="2" fill="#181c28"/>
             <circle cx="30" cy="24" r="2" fill="#181c28"/>`;

  const mouth =
    reaction === 'happy'
      ? `<path d="M19 30 Q25 36 31 30 Z" fill="#ff4136" stroke="#181c28" stroke-width="1.8"/>`
      : reaction === 'panic'
        ? `<ellipse cx="25" cy="32" rx="4.8" ry="3.8" fill="#181c28"/>
           <path d="M21 31 Q25 29 29 31" stroke="#fff" stroke-width="1.2" fill="none"/>`
        : reaction === 'shock'
          ? `<ellipse cx="25" cy="32" rx="3.4" ry="4.2" fill="#ff4136" stroke="#181c28" stroke-width="1.8"/>`
          : `<path d="M20 31 Q25 35 30 31" fill="none" stroke="#181c28" stroke-width="2" stroke-linecap="round"/>`;

  const panicHands =
    reaction === 'panic'
      ? `<rect x="11" y="34" width="7" height="11" rx="3.5" fill="#ffd8b5" stroke="#181c28" stroke-width="1.8" transform="rotate(-14 14 39)"/>
         <rect x="32" y="34" width="7" height="11" rx="3.5" fill="#ffd8b5" stroke="#181c28" stroke-width="1.8" transform="rotate(14 35 39)"/>`
      : '';

  return `<svg viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="50" height="50" fill="${bg}"/>
    <path d="M8 50 Q10 38 25 38 Q40 38 42 50 Z" fill="#2ecc71" stroke="#181c28" stroke-width="2"/>
    <path d="M22 39 L25 46 L28 39" fill="#ffd60a" stroke="#181c28" stroke-width="1.5"/>
    <circle cx="25" cy="26" r="11.5" fill="#ffd8b5" stroke="#181c28" stroke-width="2"/>
    <circle cx="17" cy="28.5" r="2.2" fill="#ff9f9f" opacity="0.65"/>
    <circle cx="33" cy="28.5" r="2.2" fill="#ff9f9f" opacity="0.65"/>
    <path d="M12 20 Q13 10 25 10 Q37 10 38 20 Z" fill="#228b4d" stroke="#181c28" stroke-width="2"/>
    <rect x="11" y="18" width="28" height="4" rx="2" fill="#186036" stroke="#181c28" stroke-width="1.8"/>
    <circle cx="25" cy="14.5" r="3" fill="#ffd60a" stroke="#181c28" stroke-width="1.4"/>
    ${eyes}
    ${mouth}
    ${sweat}
    ${panicHands}
  </svg>`;
}

function buildCostumeSvg(costumeId: CostumeId): string {
  // Base comic Kaba-taro head bust inside 116x80 viewBox (zero external assets!)
  const bgMap: Record<CostumeId, string> = {
    none: '#eef8f0',
    school_cap: '#fff8d6',
    chonmage: '#e8f1f8',
    maid_headband: '#ffeef6',
    gold_chain: '#fff1d0',
    king_crown: '#fce8ec',
  };
  const bg = bgMap[costumeId] ?? '#eef8f0';

  const baseHead = `
    <rect width="116" height="80" rx="10" fill="${bg}"/>
    <circle cx="38" cy="27" r="7" fill="#9b8e93" stroke="#181c28" stroke-width="2"/>
    <circle cx="38" cy="27" r="3.2" fill="#f7a8b8"/>
    <circle cx="78" cy="27" r="7" fill="#9b8e93" stroke="#181c28" stroke-width="2"/>
    <circle cx="78" cy="27" r="3.2" fill="#f7a8b8"/>
    <ellipse cx="58" cy="48" rx="28" ry="22" fill="#9b8e93" stroke="#181c28" stroke-width="2.4"/>
    <ellipse cx="58" cy="57" rx="23" ry="13" fill="#b4a3a8" stroke="#181c28" stroke-width="2"/>
    <ellipse cx="48" cy="55" rx="3.2" ry="2.4" fill="#181c28"/>
    <ellipse cx="68" cy="55" rx="3.2" ry="2.4" fill="#181c28"/>
    <circle cx="46" cy="41" r="3.2" fill="#181c28"/>
    <circle cx="45" cy="40" r="1.1" fill="#fff"/>
    <circle cx="70" cy="41" r="3.2" fill="#181c28"/>
    <circle cx="69" cy="40" r="1.1" fill="#fff"/>
    <path d="M48 63 Q58 68 68 63" fill="none" stroke="#181c28" stroke-width="2" stroke-linecap="round"/>
  `;

  let accessory = '';
  switch (costumeId) {
    case 'none':
      accessory = `
        <path d="M23 19 L25 24 L30 26 L25 28 L23 33 L21 28 L16 26 L21 24 Z" fill="#ffd60a" stroke="#181c28" stroke-width="1.3"/>
        <circle cx="91" cy="24" r="3.2" fill="#7ee8a2" stroke="#181c28" stroke-width="1.3"/>
        <path d="M93 36 L94.5 39 L98 40.5 L94.5 42 L93 45 L91.5 42 L88 40.5 L91.5 39 Z" fill="#ffd60a" stroke="#181c28" stroke-width="1.1"/>
      `;
      break;
    case 'school_cap':
      accessory = `
        <path d="M27 32 L33 55" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <path d="M89 32 L83 55" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <path d="M31 28 Q35 8 58 8 Q81 8 85 28 Z" fill="#ffd60a" stroke="#181c28" stroke-width="2.4"/>
        <path d="M58 8 Q50 18 47 28" fill="none" stroke="#e0ae00" stroke-width="1.6"/>
        <path d="M58 8 Q66 18 69 28" fill="none" stroke="#e0ae00" stroke-width="1.6"/>
        <ellipse cx="58" cy="29" rx="33" ry="7.5" fill="#ffdf33" stroke="#181c28" stroke-width="2.4"/>
        <circle cx="58" cy="8" r="3" fill="#ffdf33" stroke="#181c28" stroke-width="1.6"/>
        <path d="M52 20 L54 15 L58 18 L62 15 L64 20 Q58 24 52 20 Z" fill="#ff6b6b" stroke="#181c28" stroke-width="1.3"/>
        <rect x="49" y="19" width="18" height="4.5" rx="2" fill="#fffdf5" stroke="#181c28" stroke-width="1.2"/>
      `;
      break;
    case 'chonmage':
      accessory = `
        <path d="M32 32 Q31 12 58 12 Q85 12 84 32 Q72 26 58 26 Q44 26 32 32 Z" fill="#b7c6d4" stroke="#181c28" stroke-width="2.1"/>
        <path d="M29 31 Q30 22 39 20 L40 31 Q34 32 29 31 Z" fill="#1b202e" stroke="#181c28" stroke-width="2"/>
        <path d="M87 31 Q86 22 77 20 L76 31 Q82 32 87 31 Z" fill="#1b202e" stroke="#181c28" stroke-width="2"/>
        <path d="M58 15 C74 15 74 5 64 5 C53 5 46 11 49 20 C51 24 57 25 60 22" fill="#1b202e" stroke="#181c28" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="52" y="14" width="12" height="4.2" rx="2" fill="#fffdf5" stroke="#181c28" stroke-width="1.4" transform="rotate(-12 58 16)"/>
        <g transform="translate(86,12) rotate(18)">
          <path d="M12 22 L0 6 A18 18 0 0 1 24 6 Z" fill="#ff4136" stroke="#181c28" stroke-width="1.8"/>
          <path d="M12 22 L5 5 A18 18 0 0 1 19 5 Z" fill="#ffd60a" stroke="#181c28" stroke-width="1.2"/>
          <line x1="12" y1="22" x2="12" y2="3" stroke="#181c28" stroke-width="1.2"/>
        </g>
      `;
      break;
    case 'maid_headband':
      accessory = `
        <path d="M27 31 Q30 14 58 14 Q86 14 89 31" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>
        <path d="M27 31 Q30 14 58 14 Q86 14 89 31" fill="none" stroke="#181c28" stroke-width="2.2" stroke-dasharray="6 4"/>
        <path d="M29 31 Q33 17 58 17 Q83 17 87 31" fill="none" stroke="#262030" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="38" cy="18" r="5" fill="#fff" stroke="#181c28" stroke-width="1.6"/>
        <circle cx="48" cy="14" r="5" fill="#fff" stroke="#181c28" stroke-width="1.6"/>
        <circle cx="68" cy="14" r="5" fill="#fff" stroke="#181c28" stroke-width="1.6"/>
        <circle cx="78" cy="18" r="5" fill="#fff" stroke="#181c28" stroke-width="1.6"/>
        <polygon points="58,15 47,9 47,21" fill="#ff75b5" stroke="#181c28" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="58,15 69,9 69,21" fill="#ff75b5" stroke="#181c28" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="58" cy="15" r="4" fill="#ff3b8d" stroke="#181c28" stroke-width="1.6"/>
        <path d="M35 67 Q58 75 81 67" fill="none" stroke="#262030" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M58 68 C54 64 49 69 58 76 C67 69 62 64 58 68 Z" fill="#ff4d94" stroke="#181c28" stroke-width="1.6"/>
        <circle cx="58" cy="72" r="2.2" fill="#ffd60a" stroke="#181c28" stroke-width="1.2"/>
      `;
      break;
    case 'gold_chain':
      accessory = `
        <path d="M34 38 L55 36 L54 46 Q43 49 35 44 Z" fill="#181c28" fill-opacity="0.88" stroke="#ffd60a" stroke-width="1.6"/>
        <path d="M82 38 L61 36 L62 46 Q73 49 81 44 Z" fill="#181c28" fill-opacity="0.88" stroke="#ffd60a" stroke-width="1.6"/>
        <line x1="55" y1="39" x2="61" y2="39" stroke="#ffd60a" stroke-width="2.2"/>
        <path d="M38 40 L45 38" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
        <path d="M64 40 L71 38" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
        <path d="M31 61 Q58 78 85 61" fill="none" stroke="#181c28" stroke-width="8.5" stroke-linecap="round"/>
        <path d="M31 61 Q58 78 85 61" fill="none" stroke="#ffd60a" stroke-width="5" stroke-dasharray="6 3" stroke-linecap="round"/>
        <circle cx="58" cy="69" r="9.5" fill="#ffd60a" stroke="#181c28" stroke-width="2.2"/>
        <circle cx="58" cy="69" r="6.8" fill="#ffb703" stroke="#181c28" stroke-width="1.2"/>
        <text x="58" y="72" text-anchor="middle" font-size="6.4" font-weight="900" fill="#181c28" font-family="system-ui,sans-serif">1800</text>
        <path d="M92 17 L94 22 L99 24 L94 26 L92 31 L90 26 L85 24 L90 22 Z" fill="#ffd60a" stroke="#181c28" stroke-width="1.2"/>
      `;
      break;
    case 'king_crown':
      accessory = `
        <path d="M36 28 Q38 14 58 14 Q78 14 80 28 Z" fill="#c1121f" stroke="#181c28" stroke-width="2"/>
        <polygon points="34,30 31,11 45,21 58,5 71,21 85,11 82,30" fill="#ffd60a" stroke="#181c28" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="33" y="25" width="50" height="7.5" rx="3" fill="#ffbe0b" stroke="#181c28" stroke-width="2"/>
        <circle cx="31" cy="10" r="3" fill="#ffd60a" stroke="#181c28" stroke-width="1.5"/>
        <circle cx="58" cy="5" r="3.6" fill="#ffd60a" stroke="#181c28" stroke-width="1.5"/>
        <circle cx="85" cy="10" r="3" fill="#ffd60a" stroke="#181c28" stroke-width="1.5"/>
        <circle cx="44" cy="28.5" r="2.7" fill="#00a8e8" stroke="#181c28" stroke-width="1.2"/>
        <circle cx="58" cy="28.5" r="3" fill="#ff4136" stroke="#181c28" stroke-width="1.2"/>
        <circle cx="72" cy="28.5" r="2.7" fill="#2ecc71" stroke="#181c28" stroke-width="1.2"/>
        <path d="M32 67 Q40 62 48 68 Q58 63 68 68 Q76 62 84 67 Q74 77 58 77 Q42 77 32 67 Z" fill="#fffdf8" stroke="#181c28" stroke-width="2"/>
        <circle cx="42" cy="70.5" r="1.7" fill="#181c28"/>
        <circle cx="58" cy="72" r="1.7" fill="#181c28"/>
        <circle cx="74" cy="70.5" r="1.7" fill="#181c28"/>
        <path d="M19 16 L21 20 L25 22 L21 24 L19 28 L17 24 L13 22 L17 20 Z" fill="#ffd60a" stroke="#181c28" stroke-width="1.1"/>
      `;
      break;
  }

  return `<svg viewBox="0 0 116 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${baseHead}${accessory}</svg>`;
}

function computeRank(snapshot: HudSnapshot): { label: string; isDisaster: boolean } {
  if (snapshot.phase === 'game_over') {
    return { label: CHROME_COPY[snapshot.lang].prDisasterRank, isDisaster: true };
  }
  const target =
    snapshot.targetScore > 0
      ? snapshot.targetScore
      : (STAGE_THRESHOLDS[snapshot.stageNumber] ?? 1500);
  const ratio = snapshot.score / Math.max(1, target);
  if (ratio >= 1.65) return { label: 'S', isDisaster: false };
  if (ratio >= 1.25) return { label: 'A', isDisaster: false };
  if (ratio >= 0.95) return { label: 'B', isDisaster: false };
  return { label: 'C', isDisaster: false };
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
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

export class HudController {
  private readonly rootEl: HTMLElement;
  private readonly canvasEl: HTMLCanvasElement;
  private readonly appEl: HTMLElement | null;
  private readonly callbacks: HudCallbacks;

  private selectedStage = 1;
  private encyclopediaOpen = false;
  private guideOpen = false;
  private wardrobeOpen = false;
  private pauseOpen = false;
  private collectionTab: 'faces' | 'achievements' = 'faces';
  private sandboxCollapsed = false;
  private pendingStart: { mode: GameMode; stage?: number } | null = null;
  private isAppPaused = false;
  private lastSnapshotPaused = false;

  // Cached state for minimal DOM updates (never rebuild whole tree at 60fps)
  private lastLang: Language | null = null;
  private lastPhase: HudSnapshot['phase'] | null = null;
  private lastMode: GameMode | null = null;
  private lastStage = -1;
  private lastScore = -1;
  private lastTargetScore = -1;
  private lastHighScore = -1;
  private lastCoins = -1;
  private lastRunCoinsEarned = -1;
  private lastEquippedCostume: CostumeId = 'none';
  private lastUnlockedCostumesKey = 'none';
  private lastUnlockedCostumesList: CostumeId[] = ['none'];
  private lastWardrobeRenderKey = '';
  private lastClimax = false;
  private lastPeakRatingPct = -1;
  private lastMvpGag: MvpGagId = 'rookie_feeder';
  private lastCombo = -1;
  private lastTimeDisplay = '';
  private lastSatisfaction = -1;
  private lastBloodSweat = -1;
  private lastFeverGaugePct = -1;
  private lastStageRanksKey = '';
  private lastCraving: CravingType | null = null;
  private lastMood: HippoMood | null = null;
  private lastZookeeperReaction: ZookeeperReaction | null = null;
  private lastZookeeperLine = '';
  private lastTelopMain = '';
  private lastTelopSub = '';
  private lastMuted: boolean | null = null;
  private lastFever = false;
  private lastFeverSec = -1;
  private lastActiveEvent: ActiveMicroEvent | 'none' = 'none';
  private lastEventSec = -1;
  private lastHasScreenMess: boolean | null = null;
  private lastTailHazard = false;
  private lastUmbrella = false;
  private lastUnlockedKey = '';
  private lastEncyclopediaRenderKey = '';
  private lastUnlockedAchievementsKey = '';
  private lastUnlockedAchievementsList: AchievementId[] = [];
  private lastAchievementsRenderKey = '';
  private lastRecentAchievementKey = '';
  private lastSettings: GameSettings = {
    bgmEnabled: true,
    sfxEnabled: true,
    voiceEnabled: true,
    danmakuEnabled: true,
  };
  private lastSettingsKey = '';
  private lastKanpeKey = '';
  private lastKanpeKind: DirectorMissionKind | null = null;
  private lastKanpeStatus: DirectorMissionSnapshot['status'] | null = null;
  private lastKanpePct = -1;

  // Structural DOM refs
  private brandChip!: HTMLElement;
  private brandText!: HTMLElement;
  private menuBtn!: HTMLButtonElement;
  private menuBtnText!: HTMLElement;
  private pauseBtn!: HTMLButtonElement;
  private statsGroup!: HTMLElement;
  private stagePill!: HTMLElement;
  private timerPill!: HTMLElement;
  private scoreLabelEl!: HTMLElement;
  private scoreValueEl!: HTMLElement;
  private scoreTargetEl!: HTMLElement;
  private scoreProgressFill!: HTMLElement;
  private comboBadge!: HTMLElement;
  private satisfactionLabelEl!: HTMLElement;
  private satisfactionValEl!: HTMLElement;
  private satisfactionFill!: HTMLElement;
  private bloodMeter!: HTMLElement;
  private bloodLabelEl!: HTMLElement;
  private bloodValEl!: HTMLElement;
  private bloodFill!: HTMLElement;
  private feverPill!: HTMLElement;
  private feverLabelEl!: HTMLElement;
  private feverValEl!: HTMLElement;
  private feverFill!: HTMLElement;
  private cravingChip!: HTMLElement;
  private helpBtn!: HTMLButtonElement;
  private muteBtn!: HTMLButtonElement;
  private langBtns!: Record<Language, HTMLButtonElement>;

  private stageOverlay!: HTMLElement;
  private stageTopLeftStack!: HTMLElement;
  private kanpeCard!: HTMLElement;
  private kanpeBadgeEl!: HTMLElement;
  private kanpeRewardEl!: HTMLElement;
  private kanpeTimerEl!: HTMLElement;
  private kanpeInstructionEl!: HTMLElement;
  private kanpeProgressFill!: HTMLElement;
  private kanpeStampEl!: HTMLElement;
  private feverBanner!: HTMLElement;
  private feverText!: HTMLElement;
  private climaxBanner!: HTMLElement;
  private microEventBanner!: HTMLElement;
  private microEventTitleEl!: HTMLElement;
  private microEventTimerEl!: HTMLElement;
  private screenWipePill!: HTMLElement;
  private achievementToast!: HTMLElement;
  private wipeBox!: HTMLElement;
  private wipeBadge!: HTMLElement;
  private zookeeperAvatar!: HTMLElement;
  private zookeeperLineEl!: HTMLElement;

  private sandboxDrawer!: HTMLElement;
  private sandboxTitle!: HTMLElement;
  private sandboxToggleBtn!: HTMLButtonElement;
  private sandboxItemBtns = new Map<ItemId, { btn: HTMLButtonElement; nameEl: HTMLElement }>();
  private sandboxFooter!: HTMLElement;
  private sandboxWardrobeBtn!: HTMLButtonElement;

  private umbrellaBtn!: HTMLButtonElement;
  private umbrellaIcon!: HTMLElement;
  private umbrellaLabel!: HTMLElement;
  private umbrellaKeycap!: HTMLElement;
  private captureMemeBtn!: HTMLButtonElement;

  private titleOverlay!: HTMLElement;
  private titleRefBadge!: HTMLElement;
  private titleHighScoreBadge!: HTMLElement;
  private titleCoinsBadge!: HTMLElement;
  private titleH1!: HTMLElement;
  private titleSubtitle!: HTMLElement;
  private titleGoalBanner!: HTMLElement;
  private startVarietyBtn!: HTMLButtonElement;
  private startEndlessBtn!: HTMLButtonElement;
  private startSandboxBtn!: HTMLButtonElement;
  private stageSelectorLabel!: HTMLElement;
  private stageNumBtns: HTMLButtonElement[] = [];
  private stageRankBadges: HTMLElement[] = [];
  private howToPlayBtn!: HTMLButtonElement;
  private encyclopediaBtn!: HTMLButtonElement;
  private wardrobeBtn!: HTMLButtonElement;

  private telopPlate!: HTMLElement;
  private telopMainEl!: HTMLElement;
  private telopSubEl!: HTMLElement;

  private resultBackdrop!: HTMLElement;
  private resultBannerTag!: HTMLElement;
  private resultRankStamp!: HTMLElement;
  private resultTitle!: HTMLElement;
  private resultScoreLabel!: HTMLElement;
  private resultScoreVal!: HTMLElement;
  private resultHighLabel!: HTMLElement;
  private resultHighVal!: HTMLElement;
  private resultUnlockedLabel!: HTMLElement;
  private resultUnlockedVal!: HTMLElement;
  private resultPeakRatingLabel!: HTMLElement;
  private resultPeakRatingVal!: HTMLElement;
  private resultCoinsLabel!: HTMLElement;
  private resultCoinsVal!: HTMLElement;
  private resultMvpLabel!: HTMLElement;
  private resultMvpVal!: HTMLElement;
  private resultActionsRow!: HTMLElement;
  private nextStageBtn!: HTMLButtonElement;
  private retryBtn!: HTMLButtonElement;
  private menuEndBtn!: HTMLButtonElement;

  private encyclopediaBackdrop!: HTMLElement;
  private encyclopediaTitle!: HTMLElement;
  private encyclopediaCount!: HTMLElement;
  private closeEncyclopediaBtn!: HTMLButtonElement;
  private tabFacesBtn!: HTMLButtonElement;
  private tabAchievementsBtn!: HTMLButtonElement;
  private encyclopediaGrid!: HTMLElement;
  private achievementsGrid!: HTMLElement;

  private pauseBackdrop!: HTMLElement;
  private pauseTitleEl!: HTMLElement;
  private resumeBtn!: HTMLButtonElement;
  private pauseRestartBtn!: HTMLButtonElement;
  private pauseQuitBtn!: HTMLButtonElement;
  private settingToggleBtns!: Record<
    keyof GameSettings,
    { btn: HTMLButtonElement; labelEl: HTMLElement; stateEl: HTMLElement }
  >;

  private wardrobeBackdrop!: HTMLElement;
  private wardrobeTitleEl!: HTMLElement;
  private wardrobeCoinsPill!: HTMLElement;
  private closeWardrobeBtn!: HTMLButtonElement;
  private wardrobeGrid!: HTMLElement;

  private guideModalBackdrop!: HTMLElement;
  private guideTitleEl!: HTMLElement;
  private guideSubtitleEl!: HTMLElement;
  private guideStepCards: Array<{
    badgeEl: HTMLElement;
    titleEl: HTMLElement;
    bodyEl: HTMLElement;
  }> = [];
  private closeGuideBtn!: HTMLButtonElement;
  private guideXBtn!: HTMLButtonElement;

  private shutterFlash!: HTMLElement;

  constructor(
    rootEl: HTMLElement,
    canvasEl: HTMLCanvasElement,
    callbacks: HudCallbacks
  ) {
    this.rootEl = rootEl;
    this.canvasEl = canvasEl;
    this.appEl = rootEl.closest('#app') ?? document.getElementById('app');
    this.callbacks = callbacks;
    this.buildDom();
  }

  private isCompactViewport(): boolean {
    return window.innerWidth <= 820 || window.innerHeight > window.innerWidth;
  }

  private hasSeenGuide(): boolean {
    try {
      return localStorage.getItem(GUIDE_SEEN_KEY) === '1';
    } catch {
      return false;
    }
  }

  private markGuideSeen(): void {
    try {
      localStorage.setItem(GUIDE_SEEN_KEY, '1');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  private syncPauseState(phaseOverride?: HudSnapshot['phase']): void {
    const activePhase = phaseOverride ?? this.lastPhase;
    const shouldPause =
      activePhase === 'playing' &&
      (this.guideOpen || this.encyclopediaOpen || this.wardrobeOpen || this.pauseOpen);
    if (shouldPause !== this.isAppPaused) {
      this.isAppPaused = shouldPause;
      this.callbacks.onSetPaused(shouldPause);
    }
  }

  private syncTopLeftStackClasses(isSandboxOverride?: boolean): void {
    const isSandbox = isSandboxOverride ?? this.lastMode === 'sandbox';
    const isSandboxOpen = isSandbox && !this.sandboxCollapsed;
    this.stageTopLeftStack.classList.toggle('shift-below-sandbox', isSandbox);
    this.stageTopLeftStack.classList.toggle('is-sandbox-open', isSandboxOpen);
    this.stageTopLeftStack.classList.toggle(
      'is-sandbox-collapsed',
      isSandbox && this.sandboxCollapsed
    );
    this.wipeBox.classList.toggle('hide-for-sandbox', isSandboxOpen);
  }

  private setSandboxCollapsed(collapsed: boolean): void {
    this.sandboxCollapsed = collapsed;
    this.sandboxDrawer.classList.toggle('is-collapsed', this.sandboxCollapsed);
    const lang = this.lastLang ?? 'zh';
    this.sandboxToggleBtn.textContent = this.sandboxCollapsed
      ? CHROME_COPY[lang].pickItemsCollapsed
      : CHROME_COPY[lang].hidePalette;
    this.syncTopLeftStackClasses();
  }

  private buildDom(): void {
    this.rootEl.innerHTML = '';

    // 1. TOP TV BROADCAST BAR
    const topBar = el('header', 'tv-top-bar');

    const topLeft = el('div', 'top-bar-left');
    this.brandChip = el('div', 'show-brand-chip');
    this.brandChip.appendChild(el('span', 'show-brand-dot'));
    this.brandText = el('span', 'show-brand-text', CHROME_COPY.zh.brandLabel);
    this.brandChip.appendChild(this.brandText);

    this.menuBtn = el('button', 'comic-btn icon-btn is-hidden');
    this.menuBtn.id = 'btn-menu';
    this.menuBtn.type = 'button';
    this.menuBtn.setAttribute('aria-label', 'Menu');
    const menuIcon = el('span', undefined, '🏠');
    this.menuBtnText = el('span', 'menu-btn-text', CHROME_COPY.zh.menuShort);
    this.menuBtn.append(menuIcon, this.menuBtnText);
    this.menuBtn.addEventListener('click', () => {
      if (this.lastPhase === 'playing') {
        this.openPauseModal();
        return;
      }
      this.pendingStart = null;
      this.closeEncyclopedia();
      this.closeWardrobe();
      this.pauseOpen = false;
      this.pauseBackdrop.classList.add('is-hidden');
      if (this.guideOpen) {
        this.guideOpen = false;
        this.guideModalBackdrop.classList.add('is-hidden');
      }
      this.syncPauseState('title');
      this.callbacks.onReturnToTitle();
    });

    this.pauseBtn = el('button', 'comic-btn icon-btn pause-icon-btn is-hidden');
    this.pauseBtn.id = 'btn-pause';
    this.pauseBtn.type = 'button';
    this.pauseBtn.setAttribute('aria-label', 'Pause');
    this.pauseBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5" fill="#181c28"/><rect x="14" y="4" width="5" height="16" rx="1.5" fill="#181c28"/></svg>';
    this.pauseBtn.addEventListener('click', () => {
      if (this.pauseOpen) {
        this.closePauseModal();
      } else {
        this.openPauseModal();
      }
    });
    topLeft.append(this.brandChip, this.menuBtn, this.pauseBtn);

    // Center live gameplay stats (1 row on desktop, clean 2-row flex layout on mobile via display: contents)
    this.statsGroup = el('div', 'top-bar-stats is-hidden');

    const statsRowMain = el('div', 'stats-row-main');
    this.stagePill = el('div', 'hud-pill hud-pill-stage', 'ST.1');
    this.timerPill = el('div', 'hud-pill hud-pill-timer', '60s');

    const scorePill = el('div', 'hud-pill hud-pill-score');
    this.scoreProgressFill = el('div', 'hud-score-progress-fill');
    this.scoreLabelEl = el('span', 'hud-score-label');
    this.scoreValueEl = el('span', 'hud-score-value', '0');
    this.scoreTargetEl = el('span', 'hud-score-target is-hidden', '/ 1,500');
    this.comboBadge = el('span', 'combo-badge is-hidden', 'x2');
    scorePill.append(
      this.scoreProgressFill,
      this.scoreLabelEl,
      this.scoreValueEl,
      this.scoreTargetEl,
      this.comboBadge
    );
    statsRowMain.append(this.stagePill, this.timerPill, scorePill);

    const statsRowMeters = el('div', 'stats-row-meters');
    const satMeter = el('div', 'hud-meter');
    const satHead = el('div', 'hud-meter-head');
    const satLabelWrap = el('span', 'hud-meter-label-wrap');
    satLabelWrap.appendChild(el('span', undefined, '😋'));
    this.satisfactionLabelEl = el('span', 'hud-meter-label-text');
    satLabelWrap.appendChild(this.satisfactionLabelEl);
    this.satisfactionValEl = el('span', undefined, '0%');
    satHead.append(satLabelWrap, this.satisfactionValEl);
    const satTrack = el('div', 'hud-meter-track');
    this.satisfactionFill = el('div', 'hud-meter-fill satisfaction');
    satTrack.appendChild(this.satisfactionFill);
    satMeter.append(satHead, satTrack);

    this.bloodMeter = el('div', 'hud-meter hud-meter-blood');
    const bloodHead = el('div', 'hud-meter-head');
    const bloodLabelWrap = el('span', 'hud-meter-label-wrap');
    bloodLabelWrap.appendChild(el('span', undefined, '💢'));
    this.bloodLabelEl = el('span', 'hud-meter-label-text');
    bloodLabelWrap.appendChild(this.bloodLabelEl);
    this.bloodValEl = el('span', undefined, '0%');
    bloodHead.append(bloodLabelWrap, this.bloodValEl);
    const bloodTrack = el('div', 'hud-meter-track');
    this.bloodFill = el('div', 'hud-meter-fill blood-sweat');
    bloodTrack.appendChild(this.bloodFill);
    this.bloodMeter.append(bloodHead, bloodTrack);

    this.feverPill = el('div', 'hud-meter hud-fever-pill');
    const feverHead = el('div', 'hud-meter-head');
    const feverLabelWrap = el('span', 'hud-meter-label-wrap');
    feverLabelWrap.appendChild(el('span', undefined, '🔥'));
    this.feverLabelEl = el('span', 'hud-meter-label-text', 'FEVER');
    feverLabelWrap.appendChild(this.feverLabelEl);
    this.feverValEl = el('span', undefined, '0%');
    feverHead.append(feverLabelWrap, this.feverValEl);
    const feverTrack = el('div', 'hud-meter-track hud-fever-track');
    this.feverFill = el('div', 'hud-meter-fill hud-fever-fill');
    feverTrack.appendChild(this.feverFill);
    this.feverPill.append(feverHead, feverTrack);

    this.cravingChip = el('div', 'craving-chip');
    statsRowMeters.append(satMeter, this.bloodMeter, this.feverPill, this.cravingChip);

    this.statsGroup.append(statsRowMain, statsRowMeters);

    // Right utility controls (always visible!)
    const topRight = el('div', 'top-bar-right');
    this.helpBtn = el('button', 'comic-btn icon-btn help-icon-btn', '❓');
    this.helpBtn.id = 'btn-help';
    this.helpBtn.type = 'button';
    this.helpBtn.setAttribute('aria-label', CHROME_COPY.zh.helpAria);
    this.helpBtn.addEventListener('click', () => {
      if (this.guideOpen) {
        this.closeGuide();
      } else {
        this.pendingStart = null;
        this.openGuide();
      }
    });

    this.muteBtn = el('button', 'comic-btn icon-btn', '🔊');
    this.muteBtn.id = 'btn-mute';
    this.muteBtn.type = 'button';
    this.muteBtn.setAttribute('aria-label', 'Toggle audio mute');
    this.muteBtn.addEventListener('click', () => this.callbacks.onToggleMute());

    const langGroup = el('div', 'lang-group');
    const langDefs: Array<{ lang: Language; id: string; label: string }> = [
      { lang: 'zh', id: 'btn-lang-zh', label: '中' },
      { lang: 'ja', id: 'btn-lang-ja', label: '日' },
      { lang: 'en', id: 'btn-lang-en', label: 'EN' },
    ];
    this.langBtns = {} as Record<Language, HTMLButtonElement>;
    for (const def of langDefs) {
      const btn = el('button', 'lang-btn', def.label);
      btn.id = def.id;
      btn.type = 'button';
      btn.addEventListener('click', () => this.callbacks.onSelectLanguage(def.lang));
      this.langBtns[def.lang] = btn;
      langGroup.appendChild(btn);
    }

    topRight.append(this.helpBtn, this.muteBtn, langGroup);
    topBar.append(topLeft, this.statsGroup, topRight);

    // 2. CANVAS STAGE OVERLAY (matches #game-canvas dimensions)
    this.stageOverlay = el('div', 'canvas-stage-overlay');

    // Top-Left Safe Stack (.stage-top-left-stack): keeps Kanpe & banners strictly clear of .tv-wipe
    this.stageTopLeftStack = el('div', 'stage-top-left-stack');

    // Japanese TV AD Spiral-Bound Kanpe Cue-Card (.kanpe-card)
    this.kanpeCard = el('aside', 'kanpe-card is-hidden');
    this.kanpeCard.setAttribute('aria-live', 'polite');

    const kanpeHeader = el('div', 'kanpe-header');
    this.kanpeBadgeEl = el('span', 'kanpe-badge');
    const kanpeMeta = el('div', 'kanpe-meta');
    this.kanpeRewardEl = el('span', 'kanpe-reward');
    this.kanpeTimerEl = el('span', 'kanpe-timer', '0s');
    kanpeMeta.append(this.kanpeRewardEl, this.kanpeTimerEl);
    kanpeHeader.append(this.kanpeBadgeEl, kanpeMeta);

    this.kanpeInstructionEl = el('div', 'kanpe-instruction');

    const kanpeProgressTrack = el('div', 'kanpe-progress-track');
    this.kanpeProgressFill = el('div', 'kanpe-progress-fill');
    kanpeProgressTrack.appendChild(this.kanpeProgressFill);

    this.kanpeStampEl = el('div', 'kanpe-hanamaru-stamp is-hidden');

    this.kanpeCard.append(
      kanpeHeader,
      this.kanpeInstructionEl,
      kanpeProgressTrack,
      this.kanpeStampEl
    );

    // Fever Banner
    this.feverBanner = el('div', 'fever-banner is-hidden');
    this.feverText = el('span', undefined, '🌈 FEVER ×2');
    this.feverBanner.appendChild(this.feverText);

    // Final-12s Golden Climax Banner (.climax-banner)
    this.climaxBanner = el('div', 'climax-banner is-hidden', CHROME_COPY.zh.climaxBanner);

    // Live Micro-Event Flash Banner (.micro-event-banner)
    this.microEventBanner = el('div', 'micro-event-banner is-hidden');
    this.microEventTitleEl = el('span', 'micro-event-title');
    this.microEventTimerEl = el('span', 'micro-event-timer', '0s');
    this.microEventBanner.append(this.microEventTitleEl, this.microEventTimerEl);

    // 4th-Wall Screen Squeegee Wipe Prompt (.screen-wipe-pill)
    this.screenWipePill = el('div', 'screen-wipe-pill is-hidden');

    this.stageTopLeftStack.append(
      this.kanpeCard,
      this.feverBanner,
      this.climaxBanner,
      this.microEventBanner,
      this.screenWipePill
    );

    // Live TV Zookeeper Wipe (top-right corner)
    this.wipeBox = el('aside', 'tv-wipe is-hidden');
    const wipeHeader = el('div', 'tv-wipe-header');
    const livePill = el('span', 'wipe-live-pill');
    livePill.appendChild(el('span', 'wipe-live-dot'));
    livePill.appendChild(el('span', undefined, 'LIVE'));
    this.wipeBadge = el('span', undefined, '河馬TV');
    wipeHeader.append(livePill, this.wipeBadge);

    const wipeBody = el('div', 'tv-wipe-body');
    this.zookeeperAvatar = el('div', 'zookeeper-avatar mood-calm');
    this.zookeeperAvatar.innerHTML = buildZookeeperSvg('calm');
    this.zookeeperLineEl = el('div', 'zookeeper-line');
    wipeBody.append(this.zookeeperAvatar, this.zookeeperLineEl);
    this.wipeBox.append(wipeHeader, wipeBody);

    // Sandbox 12-item palette drawer (left-upper safe area)
    this.sandboxDrawer = el('aside', 'sandbox-drawer is-hidden');
    const sbHeader = el('div', 'sandbox-header');
    this.sandboxTitle = el('span', 'sandbox-title');
    this.sandboxToggleBtn = el('button', 'comic-btn sandbox-toggle-btn');
    this.sandboxToggleBtn.type = 'button';
    this.sandboxToggleBtn.addEventListener('click', () => {
      this.setSandboxCollapsed(!this.sandboxCollapsed);
    });
    sbHeader.append(this.sandboxTitle, this.sandboxToggleBtn);

    const sbGrid = el('div', 'sandbox-grid');
    for (const itemId of ALL_ITEM_IDS) {
      const def = ITEM_CATALOG[itemId];
      const itemBtn = el('button', 'sandbox-item-btn');
      itemBtn.type = 'button';
      itemBtn.dataset.itemId = itemId;
      const emojiSpan = el('span', 'sandbox-item-emoji', def.emoji);
      const nameSpan = el('span', 'sandbox-item-name', itemId);
      itemBtn.append(emojiSpan, nameSpan);
      if (def.isTrap) {
        const dot = el('span', 'sandbox-trap-dot');
        itemBtn.appendChild(dot);
      }
      itemBtn.addEventListener('click', () => {
        this.callbacks.onSandboxPickItem(itemId);
        if (this.isCompactViewport()) {
          this.setSandboxCollapsed(true);
        }
      });
      this.sandboxItemBtns.set(itemId, { btn: itemBtn, nameEl: nameSpan });
      sbGrid.appendChild(itemBtn);
    }

    this.sandboxFooter = el('div', 'sandbox-footer');
    this.sandboxWardrobeBtn = el('button', 'comic-btn btn-coral sandbox-wardrobe-btn');
    this.sandboxWardrobeBtn.type = 'button';
    this.sandboxWardrobeBtn.addEventListener('click', () => {
      this.openWardrobe();
    });
    this.sandboxFooter.appendChild(this.sandboxWardrobeBtn);
    this.sandboxDrawer.append(sbHeader, sbGrid, this.sandboxFooter);

    // Single reusable #btn-capture-meme button (moved between sandbox & result card so ID stays unique!)
    this.captureMemeBtn = el('button', 'comic-btn btn-cyan');
    this.captureMemeBtn.id = 'btn-capture-meme';
    this.captureMemeBtn.type = 'button';
    this.captureMemeBtn.addEventListener('click', () => this.callbacks.onCaptureMeme());

    // Tail Propeller Umbrella QTE Button
    this.umbrellaBtn = el('button', 'umbrella-btn is-hidden');
    this.umbrellaBtn.id = 'btn-umbrella-shield';
    this.umbrellaBtn.type = 'button';
    this.umbrellaIcon = el('span', undefined, '☂️');
    this.umbrellaLabel = el('span', 'umbrella-label');
    this.umbrellaKeycap = el('span', 'umbrella-keycap', 'SPACE');
    this.umbrellaBtn.append(this.umbrellaIcon, this.umbrellaLabel, this.umbrellaKeycap);
    this.umbrellaBtn.addEventListener('click', () => this.callbacks.onTriggerUmbrella());

    // Title Overlay (leaves Kaba-taro peeking alive in center!)
    this.titleOverlay = el('section', 'title-overlay');
    const titleHeader = el('div', 'title-header-group');
    const badgesRow = el('div', 'title-badges-row');
    this.titleRefBadge = el('span', 'ref-badge', 'Tiny Seed? Sweating Blood?');
    this.titleHighScoreBadge = el('span', 'highscore-badge', 'BEST 0');
    this.titleCoinsBadge = el('span', 'coins-badge', '🪙 0');
    badgesRow.append(this.titleRefBadge, this.titleHighScoreBadge, this.titleCoinsBadge);

    this.titleH1 = el('h1', 'title-h1');
    this.titleSubtitle = el('p', 'title-subtitle');
    this.titleGoalBanner = el('p', 'title-goal-banner');
    titleHeader.append(badgesRow, this.titleH1, this.titleSubtitle, this.titleGoalBanner);

    const actionsDock = el('div', 'title-actions-dock');
    const primaryRow = el('div', 'title-primary-row');
    this.startVarietyBtn = el('button', 'comic-btn btn-vermilion mode-btn mode-btn-primary');
    this.startVarietyBtn.id = 'btn-start-variety';
    this.startVarietyBtn.type = 'button';
    this.startVarietyBtn.addEventListener('click', () => {
      if (!this.hasSeenGuide()) {
        this.pendingStart = { mode: 'variety', stage: this.selectedStage };
        this.openGuide();
        return;
      }
      this.callbacks.onStartGame('variety', this.selectedStage);
    });

    const stageSelector = el('div', 'stage-selector');
    this.stageSelectorLabel = el('span', 'stage-chip-label');
    stageSelector.appendChild(this.stageSelectorLabel);
    this.stageNumBtns = [];
    this.stageRankBadges = [];
    for (const num of [1, 2, 3, 4]) {
      const isSp = num === 4;
      const sBtn = el('button', isSp ? 'stage-num-btn is-sp' : 'stage-num-btn');
      sBtn.type = 'button';
      const numLabel = el('span', 'stage-num-label', isSp ? 'SP' : String(num));
      const rankBadge = el('span', 'stage-rank-badge is-hidden');
      sBtn.append(numLabel, rankBadge);
      if (num === this.selectedStage) sBtn.classList.add('is-selected');
      sBtn.addEventListener('click', () => {
        this.selectedStage = num;
        for (let i = 0; i < this.stageNumBtns.length; i++) {
          this.stageNumBtns[i].classList.toggle('is-selected', i + 1 === num);
        }
      });
      this.stageNumBtns.push(sBtn);
      this.stageRankBadges.push(rankBadge);
      stageSelector.appendChild(sBtn);
    }
    primaryRow.append(this.startVarietyBtn, stageSelector);

    const submodesRow = el('div', 'title-submodes-row');
    this.startEndlessBtn = el('button', 'comic-btn btn-yuzu mode-btn');
    this.startEndlessBtn.id = 'btn-start-endless';
    this.startEndlessBtn.type = 'button';
    this.startEndlessBtn.addEventListener('click', () => {
      if (!this.hasSeenGuide()) {
        this.pendingStart = { mode: 'endless' };
        this.openGuide();
        return;
      }
      this.callbacks.onStartGame('endless');
    });

    this.startSandboxBtn = el('button', 'comic-btn btn-matcha mode-btn');
    this.startSandboxBtn.id = 'btn-start-sandbox';
    this.startSandboxBtn.type = 'button';
    this.startSandboxBtn.addEventListener('click', () => {
      this.callbacks.onStartGame('sandbox');
    });
    submodesRow.append(this.startEndlessBtn, this.startSandboxBtn);

    const secondaryRow = el('div', 'title-secondary-row');
    this.howToPlayBtn = el('button', 'comic-btn guide-btn-highlight');
    this.howToPlayBtn.id = 'btn-how-to-play';
    this.howToPlayBtn.type = 'button';
    this.howToPlayBtn.addEventListener('click', () => {
      this.pendingStart = null;
      this.openGuide();
    });

    this.encyclopediaBtn = el('button', 'comic-btn btn-cream');
    this.encyclopediaBtn.id = 'btn-encyclopedia';
    this.encyclopediaBtn.type = 'button';
    this.encyclopediaBtn.addEventListener('click', () => {
      this.openEncyclopedia();
    });

    this.wardrobeBtn = el('button', 'comic-btn btn-coral wardrobe-btn-highlight');
    this.wardrobeBtn.id = 'btn-wardrobe';
    this.wardrobeBtn.type = 'button';
    this.wardrobeBtn.addEventListener('click', () => {
      this.openWardrobe();
    });

    secondaryRow.append(this.howToPlayBtn, this.encyclopediaBtn, this.wardrobeBtn);
    actionsDock.append(primaryRow, submodesRow, secondaryRow);
    this.titleOverlay.append(titleHeader, actionsDock);

    // Stage Clear / Game Over Modal
    this.resultBackdrop = el('div', 'result-backdrop is-hidden');
    const resultCard = el('div', 'modal-card');
    this.resultBannerTag = el('span', 'result-banner-tag');
    this.resultRankStamp = el('div', 'result-rank-stamp', 'A');
    this.resultTitle = el('h2', 'result-title');

    const statsGrid = el('div', 'result-stats-grid');
    const makeStatBox = (cls: string): { box: HTMLElement; label: HTMLElement; val: HTMLElement } => {
      const box = el('div', `result-stat-box ${cls}`);
      const label = el('div', 'result-stat-label');
      const val = el('div', 'result-stat-val', '0');
      box.append(label, val);
      return { box, label, val };
    };
    const scoreStat = makeStatBox('stat-score');
    const highStat = makeStatBox('stat-high');
    const unlockedStat = makeStatBox('stat-unlocked');
    this.resultScoreLabel = scoreStat.label;
    this.resultScoreVal = scoreStat.val;
    this.resultHighLabel = highStat.label;
    this.resultHighVal = highStat.val;
    this.resultUnlockedLabel = unlockedStat.label;
    this.resultUnlockedVal = unlockedStat.val;
    statsGrid.append(scoreStat.box, highStat.box, unlockedStat.box);

    // Post-Show TV Ratings, Coins Earned & MVP Gag Trophy Row
    const highlightsRow = el('div', 'result-highlights-row');
    const makeHighlight = (cls: string, initial: string): { box: HTMLElement; label: HTMLElement; val: HTMLElement } => {
      const box = el('div', `result-highlight-chip ${cls}`);
      const label = el('div', 'result-highlight-label');
      const val = el('div', 'result-highlight-val', initial);
      box.append(label, val);
      return { box, label, val };
    };
    const ratingHi = makeHighlight('chip-rating', '📺 0.0%');
    const coinsHi = makeHighlight('chip-coins', '+🪙 0');
    const mvpHi = makeHighlight('chip-mvp', '🏆 -');
    this.resultPeakRatingLabel = ratingHi.label;
    this.resultPeakRatingVal = ratingHi.val;
    this.resultCoinsLabel = coinsHi.label;
    this.resultCoinsVal = coinsHi.val;
    this.resultMvpLabel = mvpHi.label;
    this.resultMvpVal = mvpHi.val;
    highlightsRow.append(ratingHi.box, coinsHi.box, mvpHi.box);

    this.resultActionsRow = el('div', 'result-actions-row');
    this.nextStageBtn = el('button', 'comic-btn btn-matcha');
    this.nextStageBtn.id = 'btn-next-stage';
    this.nextStageBtn.type = 'button';
    this.nextStageBtn.addEventListener('click', () => this.callbacks.onNextStage());

    this.retryBtn = el('button', 'comic-btn btn-vermilion');
    this.retryBtn.id = 'btn-retry';
    this.retryBtn.type = 'button';
    this.retryBtn.addEventListener('click', () => {
      const mode = this.lastMode ?? 'variety';
      const stg = mode === 'variety' ? Math.max(1, this.lastStage) : undefined;
      this.callbacks.onStartGame(mode, stg);
    });

    this.menuEndBtn = el('button', 'comic-btn btn-cream');
    this.menuEndBtn.id = 'btn-menu-end';
    this.menuEndBtn.type = 'button';
    this.menuEndBtn.addEventListener('click', () => this.callbacks.onReturnToTitle());

    this.resultActionsRow.append(this.nextStageBtn, this.retryBtn, this.menuEndBtn);
    resultCard.append(
      this.resultBannerTag,
      this.resultRankStamp,
      this.resultTitle,
      statsGrid,
      highlightsRow,
      this.resultActionsRow
    );
    this.resultBackdrop.appendChild(resultCard);

    // Face Encyclopedia & Achievements 2-Tab Collection Book Modal
    this.encyclopediaBackdrop = el('div', 'encyclopedia-backdrop is-hidden');
    this.encyclopediaBackdrop.addEventListener('click', (evt) => {
      if (evt.target === this.encyclopediaBackdrop) {
        this.closeEncyclopedia();
      }
    });
    const encModal = el('div', 'encyclopedia-modal');
    const encHeader = el('div', 'encyclopedia-header');
    const encTitleWrap = el('div', 'encyclopedia-title-wrap');
    this.encyclopediaTitle = el('h2', 'encyclopedia-title');
    this.encyclopediaCount = el('span', 'encyclopedia-count', '0 / 13');
    encTitleWrap.append(this.encyclopediaTitle, this.encyclopediaCount);

    this.closeEncyclopediaBtn = el('button', 'comic-btn btn-vermilion icon-btn');
    this.closeEncyclopediaBtn.id = 'btn-close-encyclopedia';
    this.closeEncyclopediaBtn.type = 'button';
    this.closeEncyclopediaBtn.addEventListener('click', () => this.closeEncyclopedia());
    encHeader.append(encTitleWrap, this.closeEncyclopediaBtn);

    const collectionTabs = el('div', 'collection-tabs');
    collectionTabs.setAttribute('role', 'tablist');
    this.tabFacesBtn = el('button', 'comic-btn collection-tab-btn is-active');
    this.tabFacesBtn.id = 'btn-tab-faces';
    this.tabFacesBtn.type = 'button';
    this.tabFacesBtn.setAttribute('role', 'tab');
    this.tabFacesBtn.setAttribute('aria-selected', 'true');
    this.tabFacesBtn.addEventListener('click', () => this.setCollectionTab('faces'));

    this.tabAchievementsBtn = el('button', 'comic-btn collection-tab-btn');
    this.tabAchievementsBtn.id = 'btn-tab-achievements';
    this.tabAchievementsBtn.type = 'button';
    this.tabAchievementsBtn.setAttribute('role', 'tab');
    this.tabAchievementsBtn.setAttribute('aria-selected', 'false');
    this.tabAchievementsBtn.addEventListener('click', () => this.setCollectionTab('achievements'));
    collectionTabs.append(this.tabFacesBtn, this.tabAchievementsBtn);

    this.encyclopediaGrid = el('div', 'encyclopedia-grid');
    this.achievementsGrid = el('div', 'achievements-grid is-hidden');
    encModal.append(encHeader, collectionTabs, this.encyclopediaGrid, this.achievementsGrid);
    this.encyclopediaBackdrop.appendChild(encModal);

    // Pause & Granular Settings Modal (mounted directly in #ui-root to avoid stage overflow clipping)
    this.pauseBackdrop = el('div', 'pause-backdrop is-hidden');
    this.pauseBackdrop.id = 'pause-modal';
    this.pauseBackdrop.setAttribute('role', 'dialog');
    this.pauseBackdrop.setAttribute('aria-modal', 'true');
    this.pauseBackdrop.addEventListener('click', (evt) => {
      if (evt.target === this.pauseBackdrop) {
        this.closePauseModal();
      }
    });
    const pauseModal = el('div', 'pause-modal');
    const pauseHeader = el('div', 'pause-header');
    this.pauseTitleEl = el('h2', 'pause-title');
    pauseHeader.appendChild(this.pauseTitleEl);

    const settingsGrid = el('div', 'pause-settings-grid');
    const settingDefs: Array<{ key: keyof GameSettings; id: string; icon: string }> = [
      { key: 'bgmEnabled', id: 'btn-toggle-bgm', icon: '🎵' },
      { key: 'sfxEnabled', id: 'btn-toggle-sfx', icon: '🔊' },
      { key: 'voiceEnabled', id: 'btn-toggle-voice', icon: '🗣️' },
      { key: 'danmakuEnabled', id: 'btn-toggle-danmaku', icon: '💬' },
    ];
    this.settingToggleBtns = {} as Record<
      keyof GameSettings,
      { btn: HTMLButtonElement; labelEl: HTMLElement; stateEl: HTMLElement }
    >;
    for (const def of settingDefs) {
      const btn = el('button', 'comic-btn setting-toggle-btn is-on');
      btn.id = def.id;
      btn.type = 'button';
      btn.setAttribute('aria-pressed', 'true');
      const labelWrap = el('span', 'setting-toggle-label-wrap');
      const iconEl = el('span', 'setting-toggle-icon', def.icon);
      const labelEl = el('span', 'setting-toggle-label');
      labelWrap.append(iconEl, labelEl);
      const stateEl = el('span', 'setting-toggle-pill', 'ON');
      btn.append(labelWrap, stateEl);
      btn.addEventListener('click', () => this.handleToggleSetting(def.key));
      this.settingToggleBtns[def.key] = { btn, labelEl, stateEl };
      settingsGrid.appendChild(btn);
    }

    const pauseActions = el('div', 'pause-actions-stack');
    this.resumeBtn = el('button', 'comic-btn btn-matcha pause-action-btn');
    this.resumeBtn.id = 'btn-resume';
    this.resumeBtn.type = 'button';
    this.resumeBtn.addEventListener('click', () => this.closePauseModal());

    this.pauseRestartBtn = el('button', 'comic-btn btn-yuzu pause-action-btn');
    this.pauseRestartBtn.id = 'btn-pause-restart';
    this.pauseRestartBtn.type = 'button';
    this.pauseRestartBtn.addEventListener('click', () => {
      const mode = this.lastMode ?? 'variety';
      const stg = mode === 'variety' ? Math.max(1, this.lastStage) : undefined;
      this.pauseOpen = false;
      this.pauseBackdrop.classList.add('is-hidden');
      this.isAppPaused = false;
      this.lastSnapshotPaused = false;
      this.callbacks.onSetPaused(false);
      this.callbacks.onStartGame(mode, stg);
    });

    this.pauseQuitBtn = el('button', 'comic-btn btn-vermilion pause-action-btn');
    this.pauseQuitBtn.id = 'btn-pause-quit';
    this.pauseQuitBtn.type = 'button';
    this.pauseQuitBtn.addEventListener('click', () => {
      this.pendingStart = null;
      this.closeEncyclopedia();
      this.closeWardrobe();
      this.pauseOpen = false;
      this.pauseBackdrop.classList.add('is-hidden');
      if (this.guideOpen) {
        this.guideOpen = false;
        this.guideModalBackdrop.classList.add('is-hidden');
      }
      this.lastSnapshotPaused = false;
      this.syncPauseState('title');
      this.callbacks.onReturnToTitle();
    });

    pauseActions.append(this.resumeBtn, this.pauseRestartBtn, this.pauseQuitBtn);
    pauseModal.append(pauseHeader, settingsGrid, pauseActions);
    this.pauseBackdrop.appendChild(pauseModal);

    // Costume Wardrobe Modal (mounted directly in #ui-root to avoid stage overflow clipping)
    this.wardrobeBackdrop = el('div', 'wardrobe-backdrop is-hidden');
    this.wardrobeBackdrop.id = 'wardrobe-modal';
    this.wardrobeBackdrop.setAttribute('role', 'dialog');
    this.wardrobeBackdrop.setAttribute('aria-modal', 'true');
    this.wardrobeBackdrop.addEventListener('click', (evt) => {
      if (evt.target === this.wardrobeBackdrop) {
        this.closeWardrobe();
      }
    });
    const wardrobeModal = el('div', 'wardrobe-modal');
    const wardrobeHeader = el('div', 'wardrobe-header');
    const wardrobeTitleWrap = el('div', 'wardrobe-title-wrap');
    this.wardrobeTitleEl = el('h2', 'wardrobe-title', CHROME_COPY.zh.wardrobeTitle);
    this.wardrobeCoinsPill = el('span', 'coins-badge wardrobe-coins-pill', '🪙 0');
    wardrobeTitleWrap.append(this.wardrobeTitleEl, this.wardrobeCoinsPill);

    this.closeWardrobeBtn = el('button', 'comic-btn btn-vermilion icon-btn wardrobe-close-btn');
    this.closeWardrobeBtn.id = 'btn-close-wardrobe';
    this.closeWardrobeBtn.type = 'button';
    this.closeWardrobeBtn.addEventListener('click', () => this.closeWardrobe());
    wardrobeHeader.append(wardrobeTitleWrap, this.closeWardrobeBtn);

    this.wardrobeGrid = el('div', 'wardrobe-grid');
    wardrobeModal.append(wardrobeHeader, this.wardrobeGrid);
    this.wardrobeBackdrop.appendChild(wardrobeModal);

    // Visual 4-Panel "How to Play" Comic Guide Modal (mounted directly in #ui-root to avoid stage overflow clipping)
    this.guideModalBackdrop = el('div', 'guide-backdrop is-hidden');
    this.guideModalBackdrop.id = 'how-to-play-modal';
    this.guideModalBackdrop.setAttribute('role', 'dialog');
    this.guideModalBackdrop.setAttribute('aria-modal', 'true');
    this.guideModalBackdrop.addEventListener('click', (evt) => {
      if (evt.target === this.guideModalBackdrop) {
        this.closeGuide();
      }
    });

    const guideModal = el('div', 'guide-modal');
    const guideHeader = el('div', 'guide-header');
    const guideTitleWrap = el('div', 'guide-title-wrap');
    this.guideTitleEl = el('h2', 'guide-title');
    this.guideSubtitleEl = el('p', 'guide-subtitle');
    guideTitleWrap.append(this.guideTitleEl, this.guideSubtitleEl);

    this.guideXBtn = el('button', 'comic-btn btn-vermilion guide-x-btn', '✕');
    this.guideXBtn.type = 'button';
    this.guideXBtn.setAttribute('aria-label', CHROME_COPY.zh.closeLabel);
    this.guideXBtn.addEventListener('click', () => this.closeGuide());
    guideHeader.append(guideTitleWrap, this.guideXBtn);

    const guideGrid = el('div', 'guide-grid');
    this.guideStepCards = [];
    for (let i = 0; i < 4; i++) {
      const card = el('article', 'guide-step-card');
      const head = el('div', 'guide-step-head');
      const badgeEl = el('span', 'guide-step-badge', `STEP ${i + 1}`);
      const titleEl = el('h3', 'guide-step-title');
      head.append(badgeEl, titleEl);

      const illus = el('div', 'guide-step-illus');
      illus.innerHTML = buildGuideStepSvg(i);

      const bodyEl = el('p', 'guide-step-body');
      card.append(head, illus, bodyEl);
      guideGrid.appendChild(card);
      this.guideStepCards.push({ badgeEl, titleEl, bodyEl });
    }

    const guideFooter = el('div', 'guide-footer');
    this.closeGuideBtn = el('button', 'comic-btn btn-matcha guide-start-btn');
    this.closeGuideBtn.id = 'btn-close-guide';
    this.closeGuideBtn.type = 'button';
    this.closeGuideBtn.addEventListener('click', () => this.closeGuide());
    guideFooter.appendChild(this.closeGuideBtn);

    guideModal.append(guideHeader, guideGrid, guideFooter);
    this.guideModalBackdrop.appendChild(guideModal);

    // Non-blocking Achievement Unlock Toast (below modals)
    this.achievementToast = el('div', 'achievement-toast is-hidden');
    this.achievementToast.setAttribute('role', 'status');
    this.achievementToast.setAttribute('aria-live', 'polite');

    // Camera shutter flash layer
    this.shutterFlash = el('div', 'shutter-flash');

    this.stageOverlay.append(
      this.stageTopLeftStack,
      this.wipeBox,
      this.sandboxDrawer,
      this.umbrellaBtn,
      this.titleOverlay,
      this.achievementToast,
      this.resultBackdrop,
      this.encyclopediaBackdrop,
      this.shutterFlash
    );

    // 3. BOTTOM VARIETY SHOW TELOP (sits cleanly BELOW #game-canvas!)
    const telopBar = el('footer', 'tv-telop-bar');
    this.telopPlate = el('div', 'telop-plate');
    this.telopMainEl = el('div', 'telop-main');
    this.telopSubEl = el('div', 'telop-sub');
    this.telopPlate.append(this.telopMainEl, this.telopSubEl);
    telopBar.appendChild(this.telopPlate);

    this.rootEl.append(
      topBar,
      this.stageOverlay,
      telopBar,
      this.pauseBackdrop,
      this.wardrobeBackdrop,
      this.guideModalBackdrop
    );
  }

  public openPauseModal(): void {
    if (this.lastPhase !== null && this.lastPhase !== 'playing') return;
    if (this.guideOpen) {
      this.guideOpen = false;
      this.guideModalBackdrop.classList.add('is-hidden');
    }
    if (this.encyclopediaOpen) {
      this.encyclopediaOpen = false;
      this.encyclopediaBackdrop.classList.add('is-hidden');
    }
    if (this.wardrobeOpen) {
      this.wardrobeOpen = false;
      this.wardrobeBackdrop.classList.add('is-hidden');
    }
    this.pauseOpen = true;
    this.pauseBackdrop.classList.remove('is-hidden');
    this.updateSettingsToggleUi(this.lastLang ?? 'zh', this.lastSettings);
    this.syncPauseState();
  }

  private closePauseModal(): void {
    if (!this.pauseOpen) return;
    this.pauseOpen = false;
    this.pauseBackdrop.classList.add('is-hidden');
    this.syncPauseState();
  }

  private handleToggleSetting(key: keyof GameSettings): void {
    const nextVal = !this.lastSettings[key];
    this.lastSettings = { ...this.lastSettings, [key]: nextVal };
    this.lastSettingsKey = `${this.lastSettings.bgmEnabled ? 1 : 0}${this.lastSettings.sfxEnabled ? 1 : 0}${this.lastSettings.voiceEnabled ? 1 : 0}${this.lastSettings.danmakuEnabled ? 1 : 0}`;
    this.updateSettingsToggleUi(this.lastLang ?? 'zh', this.lastSettings);
    this.callbacks.onUpdateSettings({ [key]: nextVal });
  }

  private updateSettingsToggleUi(lang: Language, settings: GameSettings): void {
    const retail = getRetailUiCopy(lang);
    const labelMap: Record<keyof GameSettings, string> = {
      bgmEnabled: retail.bgmToggle,
      sfxEnabled: retail.sfxToggle,
      voiceEnabled: retail.voiceToggle,
      danmakuEnabled: retail.danmakuToggle,
    };
    for (const key of ['bgmEnabled', 'sfxEnabled', 'voiceEnabled', 'danmakuEnabled'] as const) {
      const refs = this.settingToggleBtns[key];
      const on = settings[key];
      refs.labelEl.textContent = labelMap[key].replace(/^[^\p{L}\p{N}]+\s*/u, '');
      refs.stateEl.textContent = on ? 'ON' : 'OFF';
      refs.btn.classList.toggle('is-on', on);
      refs.btn.classList.toggle('is-off', !on);
      refs.btn.setAttribute('aria-pressed', String(on));
    }
  }

  private setCollectionTab(tab: 'faces' | 'achievements'): void {
    this.collectionTab = tab;
    const isFaces = tab === 'faces';
    this.tabFacesBtn.classList.toggle('is-active', isFaces);
    this.tabFacesBtn.setAttribute('aria-selected', String(isFaces));
    this.tabAchievementsBtn.classList.toggle('is-active', !isFaces);
    this.tabAchievementsBtn.setAttribute('aria-selected', String(!isFaces));
    this.encyclopediaGrid.classList.toggle('is-hidden', !isFaces);
    this.achievementsGrid.classList.toggle('is-hidden', isFaces);
    const lang = this.lastLang ?? 'zh';
    if (!isFaces) {
      this.renderAchievements(lang, this.lastUnlockedAchievementsList);
    }
    this.updateCollectionHeaderCount(lang);
  }

  private updateCollectionHeaderCount(lang: Language): void {
    const unlockedMoodsCount = this.lastUnlockedKey ? this.lastUnlockedKey.split(',').length : 0;
    const totalMoods = getEncyclopediaMeta(lang).length;
    const unlockedAchCount = this.lastUnlockedAchievementsList.length;
    const totalAch = getAchievementCatalog(lang).length;
    const chrome = CHROME_COPY[lang];
    const retail = getRetailUiCopy(lang);
    this.encyclopediaTitle.textContent =
      this.collectionTab === 'faces' ? chrome.encyclopediaTitle : retail.tabAchievements;
    this.tabFacesBtn.textContent = `${retail.tabFaces} (${unlockedMoodsCount}/${totalMoods})`;
    this.tabAchievementsBtn.textContent = `${retail.tabAchievements} (${unlockedAchCount}/${totalAch})`;
    this.encyclopediaCount.textContent =
      this.collectionTab === 'faces'
        ? `${unlockedMoodsCount} / ${totalMoods}`
        : `${unlockedAchCount} / ${totalAch}`;
  }

  private openEncyclopedia(): void {
    if (this.guideOpen) {
      this.guideOpen = false;
      this.guideModalBackdrop.classList.add('is-hidden');
    }
    if (this.wardrobeOpen) {
      this.wardrobeOpen = false;
      this.wardrobeBackdrop.classList.add('is-hidden');
    }
    if (this.pauseOpen) {
      this.pauseOpen = false;
      this.pauseBackdrop.classList.add('is-hidden');
    }
    this.encyclopediaOpen = true;
    this.encyclopediaBackdrop.classList.remove('is-hidden');
    const lang = this.lastLang ?? 'zh';
    this.renderEncyclopedia(
      lang,
      this.lastUnlockedKey ? (this.lastUnlockedKey.split(',') as HippoMood[]) : []
    );
    this.renderAchievements(lang, this.lastUnlockedAchievementsList);
    this.setCollectionTab(this.collectionTab);
    this.syncPauseState();
  }

  private closeEncyclopedia(): void {
    if (!this.encyclopediaOpen) return;
    this.encyclopediaOpen = false;
    this.encyclopediaBackdrop.classList.add('is-hidden');
    this.syncPauseState();
  }

  private openWardrobe(): void {
    if (this.guideOpen) {
      this.guideOpen = false;
      this.guideModalBackdrop.classList.add('is-hidden');
    }
    if (this.encyclopediaOpen) {
      this.encyclopediaOpen = false;
      this.encyclopediaBackdrop.classList.add('is-hidden');
    }
    if (this.pauseOpen) {
      this.pauseOpen = false;
      this.pauseBackdrop.classList.add('is-hidden');
    }
    this.wardrobeOpen = true;
    this.wardrobeBackdrop.classList.remove('is-hidden');
    this.renderWardrobe(
      this.lastLang ?? 'zh',
      Math.max(0, this.lastCoins),
      this.lastEquippedCostume,
      this.lastUnlockedCostumesList
    );
    this.syncPauseState();
  }

  private closeWardrobe(): void {
    if (!this.wardrobeOpen) return;
    this.wardrobeOpen = false;
    this.wardrobeBackdrop.classList.add('is-hidden');
    this.syncPauseState();
  }

  private openGuide(): void {
    if (this.encyclopediaOpen) {
      this.encyclopediaOpen = false;
      this.encyclopediaBackdrop.classList.add('is-hidden');
    }
    if (this.wardrobeOpen) {
      this.wardrobeOpen = false;
      this.wardrobeBackdrop.classList.add('is-hidden');
    }
    if (this.pauseOpen) {
      this.pauseOpen = false;
      this.pauseBackdrop.classList.add('is-hidden');
    }
    this.guideOpen = true;
    this.guideModalBackdrop.classList.remove('is-hidden');
    this.syncPauseState();
  }

  private closeGuide(): void {
    this.markGuideSeen();
    this.guideOpen = false;
    this.guideModalBackdrop.classList.add('is-hidden');
    const pending = this.pendingStart;
    this.pendingStart = null;
    this.syncPauseState();
    if (pending) {
      this.callbacks.onStartGame(pending.mode, pending.stage);
    }
  }

  private retriggerAnim(node: HTMLElement, className: string): void {
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  }

  private applyLanguage(lang: Language): void {
    const ui = getUiText(lang);
    const chrome = CHROME_COPY[lang];
    const retail = getRetailUiCopy(lang);

    this.brandText.textContent = chrome.brandLabel;
    this.menuBtnText.textContent = chrome.menuShort;
    this.menuBtn.setAttribute('aria-label', chrome.menuShort);
    this.pauseBtn.setAttribute('aria-label', retail.pauseTitle);
    this.pauseBtn.title = retail.pauseTitle;
    this.helpBtn.setAttribute('aria-label', chrome.helpAria);
    this.helpBtn.title = chrome.helpAria;
    this.scoreLabelEl.textContent = ui.scoreLabel;
    this.satisfactionLabelEl.textContent = ui.satisfactionLabel;
    this.bloodLabelEl.textContent = ui.bloodSweatLabel;
    this.feverLabelEl.textContent = 'FEVER';
    this.wipeBadge.textContent = chrome.liveTvBadge;
    this.climaxBanner.textContent = chrome.climaxBanner;

    this.sandboxTitle.textContent = chrome.paletteTitle;
    this.sandboxToggleBtn.textContent = this.sandboxCollapsed
      ? chrome.pickItemsCollapsed
      : chrome.hidePalette;
    this.sandboxWardrobeBtn.textContent = chrome.wardrobeBtn;
    for (const itemId of ALL_ITEM_IDS) {
      const entry = this.sandboxItemBtns.get(itemId);
      if (!entry) continue;
      entry.nameEl.textContent = ui.itemNames[itemId];
      entry.btn.title = ITEM_CATALOG[itemId].isTrap
        ? `${ui.itemNames[itemId]} (${chrome.trapTooltip})`
        : ui.itemNames[itemId];
    }

    this.captureMemeBtn.textContent = ui.screenshotBtn;
    this.titleRefBadge.textContent = chrome.refBadge;
    this.titleH1.textContent = ui.gameTitle;
    this.titleSubtitle.textContent = ui.subtitle;
    this.titleGoalBanner.textContent = ui.goalBanner;
    this.startVarietyBtn.textContent = ui.startVariety;
    this.startEndlessBtn.textContent = ui.startEndless;
    this.startSandboxBtn.textContent = ui.startSandbox;
    this.stageSelectorLabel.textContent = chrome.stageSelectLabel;
    this.howToPlayBtn.textContent = ui.howToPlayBtn;
    this.encyclopediaBtn.textContent = ui.encyclopediaBtn;
    this.wardrobeBtn.textContent = chrome.wardrobeBtn;

    this.resultScoreLabel.textContent = ui.scoreLabel;
    this.resultHighLabel.textContent = chrome.highScoreLabel;
    this.resultUnlockedLabel.textContent = chrome.unlockedLabel;
    this.resultPeakRatingLabel.textContent = chrome.peakRatingLabel;
    this.resultCoinsLabel.textContent = chrome.coinsEarnedLabel;
    this.resultMvpLabel.textContent = chrome.mvpGagLabel;
    this.nextStageBtn.textContent = ui.nextStage;
    this.retryBtn.textContent = ui.retry;
    this.menuEndBtn.textContent = ui.backToMenu;

    this.encyclopediaTitle.textContent = chrome.encyclopediaTitle;
    this.closeEncyclopediaBtn.textContent = `✕ ${chrome.closeLabel}`;
    this.updateCollectionHeaderCount(lang);

    this.pauseTitleEl.textContent = retail.pauseTitle;
    this.resumeBtn.textContent = retail.resumeBtn;
    this.pauseRestartBtn.textContent = retail.restartBtn;
    this.pauseQuitBtn.textContent = retail.quitBtn;
    this.updateSettingsToggleUi(lang, this.lastSettings);

    this.wardrobeTitleEl.textContent = chrome.wardrobeTitle;
    this.closeWardrobeBtn.textContent = `✕ ${chrome.closeLabel}`;

    this.guideTitleEl.textContent = ui.guideTitle;
    this.guideSubtitleEl.textContent = ui.guideSubtitle;
    this.guideXBtn.setAttribute('aria-label', chrome.closeLabel);
    this.closeGuideBtn.textContent = ui.guideStartBtn;
    for (let i = 0; i < this.guideStepCards.length; i++) {
      const step = ui.guideSteps[i];
      if (!step) continue;
      this.guideStepCards[i].badgeEl.textContent = step.badge;
      this.guideStepCards[i].titleEl.textContent = step.title;
      this.guideStepCards[i].bodyEl.textContent = step.body;
    }

    for (const key of ['zh', 'ja', 'en'] as const) {
      this.langBtns[key].classList.toggle('is-active', key === lang);
    }
  }

  private renderEncyclopedia(lang: Language, unlockedMoods: HippoMood[]): void {
    const key = `${lang}|${unlockedMoods.slice().sort().join(',')}`;
    if (key === this.lastEncyclopediaRenderKey) return;
    this.lastEncyclopediaRenderKey = key;

    const chrome = CHROME_COPY[lang];
    const unlockedSet = new Set<HippoMood>(unlockedMoods);
    const metaList = getEncyclopediaMeta(lang);

    this.encyclopediaGrid.innerHTML = '';

    for (const entry of metaList) {
      const isUnlocked = unlockedSet.has(entry.mood);
      const card = el('article', isUnlocked ? 'mood-card' : 'mood-card is-locked');
      const top = el('div', 'mood-card-top');
      const badge = el('div', 'mood-card-badge', isUnlocked ? entry.badge : '???');
      const name = el('div', 'mood-card-name', isUnlocked ? entry.name : '???');
      top.append(badge, name);

      const desc = el(
        'p',
        'mood-card-desc',
        isUnlocked ? entry.description : `${chrome.lockedHintPrefix}${entry.hint}`
      );
      card.append(top, desc);
      this.encyclopediaGrid.appendChild(card);
    }
  }

  private renderAchievements(lang: Language, unlockedIds: AchievementId[]): void {
    const key = `${lang}|${unlockedIds.slice().sort().join(',')}`;
    if (key === this.lastAchievementsRenderKey) return;
    this.lastAchievementsRenderKey = key;

    const unlockedSet = new Set<AchievementId>(unlockedIds);
    const catalog = getAchievementCatalog(lang);
    this.achievementsGrid.innerHTML = '';

    for (const entry of catalog) {
      const isUnlocked = unlockedSet.has(entry.id);
      const card = el(
        'article',
        isUnlocked ? 'achievement-card is-unlocked' : 'achievement-card is-locked'
      );
      const top = el('div', 'achievement-card-top');
      const iconEl = el('span', 'achievement-card-icon', entry.icon);
      const rewardEl = el(
        'span',
        isUnlocked ? 'achievement-reward-badge is-unlocked' : 'achievement-reward-badge',
        isUnlocked ? `✓ +🪙 ${entry.rewardCoins}` : `+🪙 ${entry.rewardCoins}`
      );
      top.append(iconEl, rewardEl);

      const nameEl = el('h3', 'achievement-card-name', entry.name);
      const descEl = el('p', 'achievement-card-desc', entry.desc);
      card.append(top, nameEl, descEl);
      this.achievementsGrid.appendChild(card);
    }
  }

  private renderWardrobe(
    lang: Language,
    coins: number,
    equippedCostume: CostumeId,
    unlockedCostumes: CostumeId[]
  ): void {
    const safeCoins = Math.max(0, Math.floor(coins));
    const unlockedSet = new Set<CostumeId>(unlockedCostumes);
    unlockedSet.add('none');
    const unlockedKey = Array.from(unlockedSet).sort().join(',');
    const key = `${lang}|${safeCoins}|${equippedCostume}|${unlockedKey}`;
    if (key === this.lastWardrobeRenderKey) return;
    this.lastWardrobeRenderKey = key;

    const chrome = CHROME_COPY[lang];
    this.wardrobeCoinsPill.textContent = `🪙 ${safeCoins.toLocaleString()}`;
    this.wardrobeGrid.innerHTML = '';

    const catalog = getCostumeCatalog(lang);
    for (const item of catalog) {
      const isUnlocked = item.price === 0 || unlockedSet.has(item.id);
      const isEquipped = equippedCostume === item.id;
      const canAfford = safeCoins >= item.price;

      const cardClasses = ['costume-card'];
      if (isEquipped) cardClasses.push('is-equipped');
      else if (!isUnlocked) cardClasses.push('is-locked');

      const card = el('article', cardClasses.join(' '));
      const top = el('div', 'costume-card-top');
      const priceLabel = item.price === 0 ? chrome.wardrobeFree : `🪙 ${item.price}`;
      const priceBadge = el(
        'span',
        item.price === 0 ? 'costume-price-badge is-free' : 'costume-price-badge',
        priceLabel
      );
      const iconBadge = el('span', 'costume-icon-badge', item.icon);
      top.append(iconBadge, priceBadge);

      const illus = el('div', 'costume-illus');
      illus.innerHTML = buildCostumeSvg(item.id);

      const name = el('h3', 'costume-name', item.name);
      const desc = el('p', 'costume-desc', item.desc);

      const actionBtn = el('button', 'comic-btn wardrobe-action-btn');
      actionBtn.type = 'button';
      if (isEquipped) {
        actionBtn.classList.add('btn-matcha', 'is-equipped');
        actionBtn.textContent = chrome.wardrobeEquipped;
      } else if (isUnlocked) {
        actionBtn.classList.add('btn-cyan');
        actionBtn.textContent = chrome.wardrobeEquip;
      } else if (canAfford) {
        actionBtn.classList.add('btn-yuzu');
        actionBtn.textContent = `🪙 ${item.price} ${chrome.wardrobeUnlockSuffix}`;
      } else {
        actionBtn.classList.add('is-locked-btn', 'is-locked-cant-afford');
        actionBtn.textContent = `🪙 ${item.price} ${chrome.wardrobeUnlockSuffix}`;
        actionBtn.disabled = true;
        actionBtn.setAttribute('aria-disabled', 'true');
      }

      actionBtn.addEventListener('click', () => {
        if (actionBtn.disabled) return;
        this.callbacks.onSelectCostume(item.id);
      });

      card.append(top, illus, name, desc, actionBtn);
      this.wardrobeGrid.appendChild(card);
    }
  }

  public sync(snapshot: HudSnapshot): void {
    const langChanged = snapshot.lang !== this.lastLang;
    const phaseChanged = snapshot.phase !== this.lastPhase;
    const modeChanged = snapshot.mode !== this.lastMode;
    const ui = getUiText(snapshot.lang);
    const chrome = CHROME_COPY[snapshot.lang];

    if (langChanged) {
      this.applyLanguage(snapshot.lang);
      this.lastLang = snapshot.lang;
    }

    const isPlaying = snapshot.phase === 'playing';
    const isTitle = snapshot.phase === 'title';
    const isResult = snapshot.phase === 'stage_clear' || snapshot.phase === 'game_over';
    const isSandbox = snapshot.mode === 'sandbox';

    if (phaseChanged) {
      this.appEl?.classList.toggle('is-title', isTitle);
      if (isPlaying && this.encyclopediaOpen) {
        this.encyclopediaOpen = false;
        this.encyclopediaBackdrop.classList.add('is-hidden');
      }
      if ((isPlaying || isResult) && this.wardrobeOpen) {
        this.wardrobeOpen = false;
        this.wardrobeBackdrop.classList.add('is-hidden');
      }
      if (!isPlaying && this.pauseOpen) {
        this.pauseOpen = false;
        this.pauseBackdrop.classList.add('is-hidden');
      }
      this.syncPauseState(snapshot.phase);
    }

    // Keep #btn-capture-meme unique while placing it in the active context container
    if (phaseChanged || modeChanged) {
      if (isPlaying && isSandbox) {
        this.sandboxFooter.appendChild(this.captureMemeBtn);
      } else if (isResult) {
        // Insert before menuEndBtn for balanced button order
        this.resultActionsRow.insertBefore(this.captureMemeBtn, this.menuEndBtn);
      }
      this.captureMemeBtn.classList.toggle('is-hidden', !(isResult || (isPlaying && isSandbox)));
    }

    if (phaseChanged || modeChanged) {
      this.statsGroup.classList.toggle('is-hidden', !isPlaying);
      this.menuBtn.classList.toggle('is-hidden', !isPlaying);
      this.pauseBtn.classList.toggle('is-hidden', !isPlaying);
      this.brandChip.classList.toggle('is-hidden', isPlaying);

      this.wipeBox.classList.toggle('is-hidden', !isPlaying);
      this.sandboxDrawer.classList.toggle('is-hidden', !(isPlaying && isSandbox));
      this.syncTopLeftStackClasses(isSandbox);
      this.umbrellaBtn.classList.toggle('is-hidden', !isPlaying);
      this.titleOverlay.classList.toggle('is-hidden', !isTitle);
      this.resultBackdrop.classList.toggle('is-hidden', !isResult);
    }

    // Synchronize Pause modal automatically with GameEngine's isPaused (e.g. Escape / visibilitychange / blur)
    if (isPlaying) {
      const noOtherModalOpen = !this.guideOpen && !this.encyclopediaOpen && !this.wardrobeOpen;
      if (snapshot.isPaused && !this.pauseOpen && noOtherModalOpen) {
        this.pauseOpen = true;
        this.isAppPaused = true;
        this.pauseBackdrop.classList.remove('is-hidden');
        this.updateSettingsToggleUi(snapshot.lang, this.lastSettings);
      } else if (!snapshot.isPaused && this.lastSnapshotPaused && this.pauseOpen) {
        this.pauseOpen = false;
        this.isAppPaused = false;
        this.pauseBackdrop.classList.add('is-hidden');
      }
    }
    this.lastSnapshotPaused = snapshot.isPaused;

    // Granular Settings sync
    if (snapshot.settings) {
      const s = snapshot.settings;
      const sKey = `${s.bgmEnabled ? 1 : 0}${s.sfxEnabled ? 1 : 0}${s.voiceEnabled ? 1 : 0}${s.danmakuEnabled ? 1 : 0}`;
      if (sKey !== this.lastSettingsKey || langChanged) {
        this.lastSettings = { ...s };
        this.lastSettingsKey = sKey;
        this.updateSettingsToggleUi(snapshot.lang, this.lastSettings);
      }
    }

    // Stage selector mastery rank badges
    const ranks = snapshot.stageBestRanks;
    const ranksKey = [1, 2, 3, 4].map((n) => `${n}:${ranks?.[n] ?? ''}`).join('|');
    if (ranksKey !== this.lastStageRanksKey) {
      this.lastStageRanksKey = ranksKey;
      for (let i = 0; i < 4; i++) {
        const badgeEl = this.stageRankBadges[i];
        if (!badgeEl) continue;
        const rank: StageRank | undefined = ranks?.[i + 1];
        if (rank) {
          badgeEl.textContent = rank;
          badgeEl.className = `stage-rank-badge rank-${rank}`;
        } else {
          badgeEl.textContent = '';
          badgeEl.className = 'stage-rank-badge is-hidden';
        }
      }
    }

    if (langChanged || snapshot.stageNumber !== this.lastStage || modeChanged) {
      this.stagePill.textContent =
        snapshot.mode === 'sandbox'
          ? 'SANDBOX'
          : snapshot.mode === 'endless'
            ? 'ENDLESS'
            : snapshot.stageNumber === 4
              ? `${chrome.stageShort}SP`
              : `${chrome.stageShort}${snapshot.stageNumber}`;
    }

    // Timer
    const timeStr =
      snapshot.mode === 'sandbox' ? '∞' : `${Math.max(0, Math.ceil(snapshot.timeLeft))}s`;
    if (timeStr !== this.lastTimeDisplay) {
      this.timerPill.textContent = timeStr;
      this.lastTimeDisplay = timeStr;
    }
    this.timerPill.classList.toggle(
      'is-urgent',
      isPlaying && snapshot.mode !== 'sandbox' && snapshot.timeLeft <= 10
    );

    // Score, goal target & golden progress fill
    const scoreChanged = snapshot.score !== this.lastScore;
    const targetChanged = snapshot.targetScore !== this.lastTargetScore;
    if (scoreChanged || targetChanged || modeChanged || langChanged) {
      if (scoreChanged) {
        this.scoreValueEl.textContent = snapshot.score.toLocaleString();
        this.lastScore = snapshot.score;
      }
      const showTarget = snapshot.mode === 'variety' && snapshot.targetScore > 0;
      this.scoreTargetEl.classList.toggle('is-hidden', !showTarget);
      if (showTarget) {
        this.scoreTargetEl.textContent = `/ ${snapshot.targetScore.toLocaleString()}`;
        const pct = Math.max(0, Math.min(100, Math.round((snapshot.score / snapshot.targetScore) * 100)));
        this.scoreProgressFill.style.width = `${pct}%`;
      } else {
        this.scoreProgressFill.style.width = '0%';
      }
      this.lastTargetScore = snapshot.targetScore;
    }

    if (langChanged || snapshot.highScore !== this.lastHighScore) {
      this.titleHighScoreBadge.textContent = `${chrome.highScoreLabel} ${snapshot.highScore.toLocaleString()}`;
      this.lastHighScore = snapshot.highScore;
    }

    // Coins wallet & Costume Wardrobe state
    const coins = Math.max(0, Math.floor(snapshot.coins ?? 0));
    const coinsChanged = coins !== this.lastCoins;
    if (coinsChanged) {
      const formattedCoins = `🪙 ${coins.toLocaleString()}`;
      this.titleCoinsBadge.textContent = formattedCoins;
      this.wardrobeCoinsPill.textContent = formattedCoins;
      this.lastCoins = coins;
    }

    const equippedCostume: CostumeId = snapshot.equippedCostume ?? 'none';
    const equippedChanged = equippedCostume !== this.lastEquippedCostume;
    const rawUnlockedCostumes: CostumeId[] = snapshot.unlockedCostumes?.length
      ? snapshot.unlockedCostumes
      : ['none'];
    const unlockedCostumesSet = new Set<CostumeId>(rawUnlockedCostumes);
    unlockedCostumesSet.add('none');
    const unlockedCostumesList = Array.from(unlockedCostumesSet);
    const unlockedCostumesKey = unlockedCostumesList.slice().sort().join(',');
    const unlockedCostumesChanged = unlockedCostumesKey !== this.lastUnlockedCostumesKey;
    if (equippedChanged) {
      this.lastEquippedCostume = equippedCostume;
    }
    if (unlockedCostumesChanged) {
      this.lastUnlockedCostumesKey = unlockedCostumesKey;
      this.lastUnlockedCostumesList = unlockedCostumesList;
    }
    if (
      this.wardrobeOpen &&
      (langChanged || coinsChanged || equippedChanged || unlockedCostumesChanged)
    ) {
      this.renderWardrobe(snapshot.lang, coins, equippedCostume, unlockedCostumesList);
    }

    // Combo
    if (snapshot.combo !== this.lastCombo) {
      const showCombo = snapshot.combo >= 2;
      this.comboBadge.classList.toggle('is-hidden', !showCombo);
      if (showCombo) {
        this.comboBadge.textContent = `${snapshot.combo}x`;
        this.retriggerAnim(this.comboBadge, 'pop');
      }
      this.lastCombo = snapshot.combo;
    }

    // Satisfaction meter
    const satPct = Math.max(0, Math.min(100, Math.round(snapshot.satisfaction)));
    if (satPct !== this.lastSatisfaction) {
      this.satisfactionValEl.textContent = `${satPct}%`;
      this.satisfactionFill.style.width = `${satPct}%`;
      this.lastSatisfaction = satPct;
    }

    // Blood sweat meter
    const bsPct = Math.max(0, Math.min(100, Math.round(snapshot.bloodSweat)));
    if (bsPct !== this.lastBloodSweat) {
      this.bloodValEl.textContent = `${bsPct}%`;
      this.bloodFill.style.width = `${bsPct}%`;
      this.bloodMeter.classList.toggle('is-danger', bsPct >= 70);
      this.lastBloodSweat = bsPct;
    }

    // Skill Fever Gauge meter
    const feverPct = snapshot.isFever
      ? 100
      : Math.max(0, Math.min(100, Math.round(snapshot.feverGauge ?? 0)));
    if (feverPct !== this.lastFeverGaugePct || snapshot.isFever !== this.lastFever) {
      this.feverValEl.textContent = snapshot.isFever ? 'MAX!' : `${feverPct}%`;
      this.feverFill.style.width = `${feverPct}%`;
      this.feverPill.classList.toggle('is-fever-active', snapshot.isFever);
      this.lastFeverGaugePct = feverPct;
    }

    // Craving chip
    if (langChanged || snapshot.craving !== this.lastCraving) {
      this.cravingChip.textContent = ui.cravingLabels[snapshot.craving];
      this.cravingChip.className = `craving-chip craving-${snapshot.craving}`;
      this.lastCraving = snapshot.craving;
    }

    // Mute button
    if (snapshot.muted !== this.lastMuted) {
      this.muteBtn.textContent = snapshot.muted ? '🔇' : '🔊';
      this.muteBtn.setAttribute('aria-pressed', String(snapshot.muted));
      this.lastMuted = snapshot.muted;
    }

    // Japanese TV AD Spiral-Bound Kanpe Mission Cue-Card (.kanpe-card)
    const mission = isPlaying ? (snapshot.directorMission ?? null) : null;
    if (!mission) {
      if (this.lastKanpeKey !== '') {
        this.kanpeCard.classList.add('is-hidden');
        this.kanpeCard.classList.remove('is-cleared', 'is-failed', 'is-urgent');
        this.kanpeStampEl.classList.add('is-hidden');
        this.lastKanpeKey = '';
        this.lastKanpeKind = null;
        this.lastKanpeStatus = null;
        this.lastKanpePct = -1;
      }
    } else {
      const copy = getDirectorMissionCopy(snapshot.lang, mission.kind);
      const secLeft = Math.max(0, Math.ceil(mission.timeLeft));
      const isUrgent = mission.status === 'active' && mission.timeLeft <= 5;
      const pct =
        mission.duration > 0
          ? Math.max(0, Math.min(100, Math.round((mission.timeLeft / mission.duration) * 100)))
          : 0;
      const key = `${snapshot.lang}|${mission.kind}|${mission.status}|${secLeft}|${mission.rewardScore}|${mission.progress}|${mission.goal}|${isUrgent ? 1 : 0}`;
      if (pct !== this.lastKanpePct) {
        this.kanpeProgressFill.style.width = `${pct}%`;
        this.lastKanpePct = pct;
      }
      if (key !== this.lastKanpeKey) {
        const isNewCard = this.lastKanpeKey === '' || mission.kind !== this.lastKanpeKind;
        const justCleared = mission.status === 'cleared' && this.lastKanpeStatus !== 'cleared';

        this.kanpeCard.classList.remove('is-hidden');
        this.kanpeCard.classList.toggle('is-cleared', mission.status === 'cleared');
        this.kanpeCard.classList.toggle('is-failed', mission.status === 'failed');
        this.kanpeCard.classList.toggle('is-urgent', isUrgent);

        this.kanpeBadgeEl.textContent = copy.badge;
        this.kanpeRewardEl.textContent = `+${mission.rewardScore}`;
        this.kanpeTimerEl.textContent = `${secLeft}s`;
        const progressSuffix =
          mission.goal > 1 ? ` (${Math.min(mission.progress, mission.goal)}/${mission.goal})` : '';
        this.kanpeInstructionEl.textContent = `${copy.instruction}${progressSuffix}`;

        if (mission.status === 'cleared') {
          this.kanpeStampEl.textContent = `💮 ${copy.clearShout}`;
          this.kanpeStampEl.classList.remove('is-hidden');
          if (justCleared) {
            this.retriggerAnim(this.kanpeStampEl, 'slam');
          }
        } else {
          this.kanpeStampEl.classList.add('is-hidden');
          this.kanpeStampEl.classList.remove('slam');
        }

        if (isNewCard) {
          this.retriggerAnim(this.kanpeCard, 'kanpe-in');
        }

        this.lastKanpeKey = key;
        this.lastKanpeKind = mission.kind;
        this.lastKanpeStatus = mission.status;
      }
    }

    // Fever banner & frame glow
    const feverSec = Math.max(0, Math.ceil(snapshot.feverTimeLeft));
    const showFever = isPlaying && snapshot.isFever;
    const feverStateChanged = snapshot.isFever !== this.lastFever;
    if (
      feverStateChanged ||
      feverSec !== this.lastFeverSec ||
      modeChanged ||
      phaseChanged ||
      langChanged
    ) {
      this.stageOverlay.classList.toggle('is-fever', showFever);
      this.feverBanner.classList.toggle('is-hidden', !showFever);
      if (showFever) {
        this.feverText.textContent = `🌈 ${chrome.feverLabel} ${feverSec}s`;
      }
      this.lastFever = snapshot.isFever;
      this.lastFeverSec = feverSec;
    }

    // Final-12s Golden Climax Banner (.climax-banner)
    const showClimax = isPlaying && Boolean(snapshot.isClimax);
    if (showClimax !== this.lastClimax || phaseChanged || langChanged) {
      this.climaxBanner.classList.toggle('is-hidden', !showClimax);
      if (showClimax) {
        this.climaxBanner.textContent = chrome.climaxBanner;
      }
      this.lastClimax = showClimax;
    }

    // Live Micro-Event Flash Banner (.micro-event-banner)
    const rawEvent = snapshot.activeEvent;
    const activeEvent: ActiveMicroEvent | 'none' =
      rawEvent === 'plover_bird' || rawEvent === 'wind_gust' || rawEvent === 'closeup_frenzy'
        ? rawEvent
        : 'none';
    const eventSec = Math.max(0, Math.ceil(snapshot.eventTimeLeft ?? 0));
    const showMicroEvent = isPlaying && activeEvent !== 'none';
    const eventChanged = activeEvent !== this.lastActiveEvent;
    if (
      eventChanged ||
      eventSec !== this.lastEventSec ||
      phaseChanged ||
      langChanged
    ) {
      this.microEventBanner.classList.toggle('is-hidden', !showMicroEvent);
      if (showMicroEvent) {
        this.microEventBanner.classList.remove(
          'event-plover_bird',
          'event-wind_gust',
          'event-closeup_frenzy'
        );
        this.microEventBanner.classList.add(`event-${activeEvent}`);
        this.microEventTitleEl.textContent = chrome.microEvents[activeEvent];
        this.microEventTimerEl.textContent = `${eventSec}s`;
        if (eventChanged) {
          this.retriggerAnim(this.microEventBanner, 'pop');
        }
      }
      this.lastActiveEvent = activeEvent;
      this.lastEventSec = eventSec;
    }

    // 4th-Wall Screen Squeegee Wipe Prompt (.screen-wipe-pill)
    const showScreenWipe = isPlaying && snapshot.hasScreenMess === true;
    if (
      showScreenWipe !== this.lastHasScreenMess ||
      phaseChanged ||
      langChanged
    ) {
      this.screenWipePill.classList.toggle('is-hidden', !showScreenWipe);
      if (showScreenWipe) {
        this.screenWipePill.textContent = chrome.screenWipePrompt;
      }
      this.lastHasScreenMess = showScreenWipe;
    }

    // Non-blocking Achievement Unlock Toast (.achievement-toast)
    const recentAch = snapshot.recentAchievement ?? null;
    const recentAchKey = recentAch ? `${snapshot.lang}|${recentAch.id}|${recentAch.coins}` : '';
    if (recentAchKey !== this.lastRecentAchievementKey) {
      if (recentAch) {
        const retail = getRetailUiCopy(snapshot.lang);
        const achMeta = getAchievementCatalog(snapshot.lang).find((a) => a.id === recentAch.id);
        const achName = achMeta ? achMeta.name : recentAch.id;
        this.achievementToast.textContent = `${retail.achievementToastPrefix} ${achName} (+🪙 ${recentAch.coins.toLocaleString()})`;
        this.achievementToast.classList.remove('is-hidden');
        this.retriggerAnim(this.achievementToast, 'toast-pop');
      } else {
        this.achievementToast.classList.add('is-hidden');
        this.achievementToast.classList.remove('toast-pop');
      }
      this.lastRecentAchievementKey = recentAchKey;
    }

    // Live TV Zookeeper Wipe
    const reaction = getZookeeperReaction(snapshot.mood, snapshot.bloodSweat);
    if (reaction !== this.lastZookeeperReaction || snapshot.mood !== this.lastMood) {
      if (reaction !== this.lastZookeeperReaction) {
        this.zookeeperAvatar.innerHTML = buildZookeeperSvg(reaction);
        this.zookeeperAvatar.className = `zookeeper-avatar mood-${reaction}`;
        this.wipeBox.classList.remove('wipe-panic', 'wipe-shock');
        if (reaction === 'panic') {
          this.wipeBox.classList.add('wipe-panic');
        } else if (reaction === 'shock') {
          this.retriggerAnim(this.wipeBox, 'wipe-shock');
        }
        this.lastZookeeperReaction = reaction;
      }
      this.lastMood = snapshot.mood;
    }
    if (snapshot.zookeeperLine !== this.lastZookeeperLine) {
      this.zookeeperLineEl.textContent = snapshot.zookeeperLine;
      this.lastZookeeperLine = snapshot.zookeeperLine;
    }

    // Umbrella QTE button
    if (
      langChanged ||
      snapshot.tailHazardActive !== this.lastTailHazard ||
      snapshot.umbrellaActive !== this.lastUmbrella
    ) {
      const isAlert = snapshot.tailHazardActive && !snapshot.umbrellaActive;
      this.umbrellaBtn.classList.toggle('is-alert', isAlert);
      this.umbrellaBtn.classList.toggle('is-active', snapshot.umbrellaActive);
      const rawLabel = snapshot.tailHazardActive ? chrome.umbrellaAlertText : ui.umbrellaBtn;
      const cleanLabel = rawLabel.replace(/^☂️\s*/, '');
      this.umbrellaIcon.classList.remove('is-hidden');
      this.umbrellaKeycap.classList.toggle('is-hidden', !isAlert || this.isCompactViewport());
      this.umbrellaLabel.textContent = cleanLabel;
      this.umbrellaBtn.setAttribute('aria-label', rawLabel);
      this.umbrellaBtn.title = rawLabel;
      this.lastTailHazard = snapshot.tailHazardActive;
      this.lastUmbrella = snapshot.umbrellaActive;
    }

    // Bottom Variety Telop
    if (snapshot.telopMain !== this.lastTelopMain || snapshot.telopSub !== this.lastTelopSub) {
      this.telopMainEl.textContent = snapshot.telopMain;
      this.telopSubEl.textContent = snapshot.telopSub;
      this.lastTelopMain = snapshot.telopMain;
      this.lastTelopSub = snapshot.telopSub;
      this.retriggerAnim(this.telopPlate, 'pop');
    }

    // Unlocked moods & achievements + 2-Tab Collection Book refresh
    const unlockedKey = snapshot.unlockedMoods.slice().sort().join(',');
    const unlockedChanged = unlockedKey !== this.lastUnlockedKey;
    if (unlockedChanged) {
      this.lastUnlockedKey = unlockedKey;
    }
    const achList: AchievementId[] = snapshot.unlockedAchievements?.length
      ? snapshot.unlockedAchievements
      : [];
    const achKey = achList.slice().sort().join(',');
    const achChanged = achKey !== this.lastUnlockedAchievementsKey;
    if (achChanged) {
      this.lastUnlockedAchievementsKey = achKey;
      this.lastUnlockedAchievementsList = achList.slice();
    }
    if (langChanged || unlockedChanged || achChanged) {
      this.updateCollectionHeaderCount(snapshot.lang);
    }
    if (this.encyclopediaOpen) {
      if (langChanged || unlockedChanged) {
        this.renderEncyclopedia(snapshot.lang, snapshot.unlockedMoods);
      }
      if (langChanged || achChanged) {
        this.renderAchievements(snapshot.lang, this.lastUnlockedAchievementsList);
      }
    }

    // Result Modal Content
    const runCoinsEarned = Math.max(0, Math.floor(snapshot.runCoinsEarned ?? 0));
    const peakRatingPct = Math.max(0, Math.min(100, snapshot.peakRatingPct ?? 0));
    const mvpGag: MvpGagId = snapshot.mvpGag ?? 'rookie_feeder';
    const resultHighlightsChanged =
      runCoinsEarned !== this.lastRunCoinsEarned ||
      Math.abs(peakRatingPct - this.lastPeakRatingPct) >= 0.05 ||
      mvpGag !== this.lastMvpGag;

    if (
      isResult &&
      (phaseChanged || langChanged || scoreChanged || unlockedChanged || resultHighlightsChanged)
    ) {
      const isClear = snapshot.phase === 'stage_clear';
      const rank = computeRank(snapshot);
      this.resultBannerTag.textContent = isClear ? 'STAGE CLEAR' : 'GAME OVER';
      this.resultBannerTag.classList.toggle('is-clear', isClear);
      this.resultRankStamp.textContent = rank.label;
      this.resultRankStamp.classList.toggle('rank-fire', rank.isDisaster);
      this.resultTitle.textContent = isClear ? chrome.stageClearTitle : chrome.gameOverTitle;
      this.resultScoreVal.textContent = snapshot.score.toLocaleString();
      this.resultHighVal.textContent = snapshot.highScore.toLocaleString();
      this.resultUnlockedVal.textContent = `${snapshot.unlockedMoods.length} / 13`;
      this.resultPeakRatingVal.textContent = `📺 ${peakRatingPct.toFixed(1)}%`;
      this.resultCoinsVal.textContent = `+🪙 ${runCoinsEarned.toLocaleString()}`;
      this.resultMvpVal.textContent = `🏆 ${getMvpGagTitle(snapshot.lang, mvpGag)}`;
      this.nextStageBtn.classList.toggle(
        'is-hidden',
        !(isClear && snapshot.mode === 'variety' && snapshot.stageNumber < 4)
      );
      this.lastRunCoinsEarned = runCoinsEarned;
      this.lastPeakRatingPct = peakRatingPct;
      this.lastMvpGag = mvpGag;
    }

    this.lastPhase = snapshot.phase;
    this.lastMode = snapshot.mode;
    this.lastStage = snapshot.stageNumber;
  }

  public exportMemeScreenshot(canvasEl: HTMLCanvasElement, snapshot: HudSnapshot): void {
    // Fun camera shutter flash feedback
    if (this.canvasEl.width > 0) {
      this.retriggerAnim(this.shutterFlash, 'is-flashing');
    }

    const src = canvasEl || this.canvasEl;
    const outW = 960;
    const outH = 770;
    const headerH = 78;
    const footerH = 92;
    const gameH = outH - headerH - footerH; // 600 exact match!

    const out = document.createElement('canvas');
    out.width = outW;
    out.height = outH;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    const fontStack =
      '"Hiragino Maru Gothic ProN", "Yu Gothic", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", system-ui, sans-serif';

    // Background cream poster frame
    ctx.fillStyle = '#fff6e0';
    ctx.fillRect(0, 0, outW, outH);

    // Top viral caption bar (homage to photo-1.jpg!)
    ctx.fillStyle = '#181c28';
    ctx.fillRect(0, 0, outW, headerH);
    ctx.fillStyle = '#ff4136';
    ctx.fillRect(0, headerH - 6, outW, 6);

    ctx.font = `900 32px ${fontStack}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd60a';
    ctx.fillText('Tiny Seed For My Hippo 😂🌱', 24, headerH / 2 - 2);

    // Right pill: "Sweating blood?"
    const pillX = outW - 238;
    const pillY = 17;
    const pillW = 214;
    const pillH = 40;
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 20);
    ctx.fillStyle = '#c1121f';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffd60a';
    ctx.stroke();
    ctx.font = `900 20px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Sweating blood?', pillX + pillW / 2, pillY + pillH / 2 + 1);

    // Draw live game canvas snapshot
    try {
      ctx.drawImage(src, 0, headerH, outW, gameH);
    } catch {
      ctx.fillStyle = '#e6d5ad';
      ctx.fillRect(0, headerH, outW, gameH);
    }

    // Subtle photo-1.jpg style viral social rail on right side
    const railX = outW - 62;
    const socialStats = [
      { icon: '👍', count: '6K', y: headerH + 225 },
      { icon: '💬', count: '15', y: headerH + 305 },
      { icon: '↗', count: '6', y: headerH + 385 },
      { icon: '🔖', count: '123', y: headerH + 465 },
    ];
    for (const stat of socialStats) {
      ctx.save();
      ctx.fillStyle = 'rgba(24, 28, 40, 0.58)';
      drawRoundedRect(ctx, railX - 28, stat.y - 26, 56, 62, 14);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.stroke();

      ctx.font = `900 24px ${fontStack}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(stat.icon, railX, stat.y - 4);

      ctx.font = `900 14px ${fontStack}`;
      ctx.fillText(stat.count, railX, stat.y + 22);
      ctx.restore();
    }

    // Small creator watermark at bottom-left of image
    ctx.save();
    drawRoundedRect(ctx, 18, headerH + 16, 204, 34, 17);
    ctx.fillStyle = 'rgba(24, 28, 40, 0.72)';
    ctx.fill();
    ctx.font = `900 15px ${fontStack}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd60a';
    ctx.fillText(`● LIVE  SCORE ${snapshot.score.toLocaleString()}`, 32, headerH + 33);
    ctx.restore();

    // Bottom classic Japanese TV Telop bar
    const footY = headerH + gameH;
    ctx.fillStyle = '#181c28';
    ctx.fillRect(0, footY, outW, footerH);
    ctx.fillStyle = '#ff4136';
    ctx.fillRect(0, footY, 16, footerH);
    ctx.fillStyle = '#ffd60a';
    ctx.fillRect(outW - 16, footY, 16, footerH);

    const telopMain = snapshot.telopMain || CHROME_COPY[snapshot.lang].memeBottomNote;
    const telopSub = snapshot.telopSub || CHROME_COPY[snapshot.lang].memeBottomNote;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 32px ${fontStack}`;
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#c9261d';
    ctx.strokeText(telopMain, outW / 2, footY + 34, outW - 64);
    ctx.fillStyle = '#ffd60a';
    ctx.fillText(telopMain, outW / 2, footY + 34, outW - 64);

    ctx.font = `800 18px ${fontStack}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(telopSub, outW / 2, footY + 69, outW - 64);

    // Outer sumi-ink poster border
    ctx.strokeStyle = '#181c28';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, outW - 8, outH - 8);

    try {
      const dataUrl = out.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'kaba-taro-meme.png';
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // Silently ignore download restriction in sandboxed contexts
    }
  }
}
