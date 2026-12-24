import type {
  CravingType,
  GameMode,
  HippoMood,
  HudSnapshot,
  ItemId,
  Language,
} from '../types';
import { getEncyclopediaMeta, getUiText } from '../i18n/locales';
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
}

type ZookeeperReaction = 'calm' | 'happy' | 'shock' | 'panic';

interface ChromeCopy {
  brandLabel: string;
  stageShort: string;
  stageSelectLabel: string;
  highScoreLabel: string;
  menuShort: string;
  liveTvBadge: string;
  paletteTitle: string;
  feverLabel: string;
  umbrellaKeyHint: string;
  umbrellaAlertText: string;
  stageClearTitle: string;
  gameOverTitle: string;
  rankLabel: string;
  unlockedLabel: string;
  prDisasterRank: string;
  encyclopediaTitle: string;
  closeLabel: string;
  lockedHintPrefix: string;
  refBadge: string;
  trapTooltip: string;
  hidePalette: string;
  showPalette: string;
  memeBottomNote: string;
}

const CHROME_COPY: Record<Language, ChromeCopy> = {
  zh: {
    brandLabel: 'LIVE 爆笑河馬TV',
    stageShort: '關卡',
    stageSelectLabel: '關卡',
    highScoreLabel: '最高紀錄',
    menuShort: '選單',
    liveTvBadge: '河馬TV',
    paletteTitle: '自由投餵道具箱',
    feverLabel: 'FEVER ×2',
    umbrellaKeyHint: 'SPACE',
    umbrellaAlertText: '尻尾警報！快撐傘！',
    stageClearTitle: '爆笑通關！收視率爆燈！',
    gameOverTitle: '炎上不可避！謝罪記者會！',
    rankLabel: '評價',
    unlockedLabel: '圖鑑解鎖',
    prDisasterRank: '炎上!',
    encyclopediaTitle: 'カバ太郎顏藝圖鑑',
    closeLabel: '關閉',
    lockedHintPrefix: '提示：',
    refBadge: 'Tiny Seed? Sweating Blood?',
    trapTooltip: '整人陷阱道具',
    hidePalette: '收起',
    showPalette: '道具',
    memeBottomNote: '爆笑！喂河馬大作戰 • Kaba-taro Theater',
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
    umbrellaKeyHint: 'SPACE',
    umbrellaAlertText: '尻尾警報！傘を構えろ！',
    stageClearTitle: '大爆笑クリア！視聴率100%！',
    gameOverTitle: '炎上不可避！謝罪会見じゃ！',
    rankLabel: 'ランク',
    unlockedLabel: '図鑑',
    prDisasterRank: '炎上!',
    encyclopediaTitle: 'カバ太郎 顔芸図鑑',
    closeLabel: '閉じる',
    lockedHintPrefix: 'ヒント：',
    refBadge: 'Tiny Seed? Sweating Blood?',
    trapTooltip: 'ドッキリ罠',
    hidePalette: '隠す',
    showPalette: '道具',
    memeBottomNote: 'カバ太郎のエサやり劇場 • バラエティ生中継',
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
    umbrellaKeyHint: 'SPACE',
    umbrellaAlertText: 'TAIL ALERT! UMBRELLA!',
    stageClearTitle: 'VIRAL HIT! STAGE CLEAR!',
    gameOverTitle: 'PR DISASTER! APOLOGY BOW!',
    rankLabel: 'RANK',
    unlockedLabel: 'FACES',
    prDisasterRank: 'VIRAL!',
    encyclopediaTitle: 'Kaba-taro Face Encyclopedia',
    closeLabel: 'Close',
    lockedHintPrefix: 'Hint: ',
    refBadge: 'Tiny Seed? Sweating Blood?',
    trapTooltip: 'Prank item',
    hidePalette: 'Hide',
    showPalette: 'Items',
    memeBottomNote: 'Feed Kaba-taro • Live Zoo Variety Broadcast',
  },
};

const STAGE_THRESHOLDS: Record<number, number> = {
  1: 1500,
  2: 3200,
  3: 5500,
};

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

function computeRank(snapshot: HudSnapshot): { label: string; isDisaster: boolean } {
  if (snapshot.phase === 'game_over') {
    return { label: CHROME_COPY[snapshot.lang].prDisasterRank, isDisaster: true };
  }
  const target = STAGE_THRESHOLDS[snapshot.stageNumber] ?? 1500;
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
  private readonly callbacks: HudCallbacks;

  private selectedStage = 1;
  private encyclopediaOpen = false;
  private sandboxCollapsed = false;

  // Cached state for minimal DOM updates (never rebuild whole tree at 60fps)
  private lastLang: Language | null = null;
  private lastPhase: HudSnapshot['phase'] | null = null;
  private lastMode: GameMode | null = null;
  private lastStage = -1;
  private lastScore = -1;
  private lastHighScore = -1;
  private lastCombo = -1;
  private lastTimeDisplay = '';
  private lastSatisfaction = -1;
  private lastBloodSweat = -1;
  private lastCraving: CravingType | null = null;
  private lastMood: HippoMood | null = null;
  private lastZookeeperReaction: ZookeeperReaction | null = null;
  private lastZookeeperLine = '';
  private lastTelopMain = '';
  private lastTelopSub = '';
  private lastMuted: boolean | null = null;
  private lastFever = false;
  private lastFeverSec = -1;
  private lastTailHazard = false;
  private lastUmbrella = false;
  private lastUnlockedKey = '';
  private lastEncyclopediaRenderKey = '';

  // Structural DOM refs
  private brandChip!: HTMLElement;
  private brandText!: HTMLElement;
  private menuBtn!: HTMLButtonElement;
  private statsGroup!: HTMLElement;
  private stagePill!: HTMLElement;
  private timerPill!: HTMLElement;
  private scoreLabelEl!: HTMLElement;
  private scoreValueEl!: HTMLElement;
  private comboBadge!: HTMLElement;
  private satisfactionLabelEl!: HTMLElement;
  private satisfactionValEl!: HTMLElement;
  private satisfactionFill!: HTMLElement;
  private bloodMeter!: HTMLElement;
  private bloodLabelEl!: HTMLElement;
  private bloodValEl!: HTMLElement;
  private bloodFill!: HTMLElement;
  private cravingChip!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private langBtns!: Record<Language, HTMLButtonElement>;

  private stageOverlay!: HTMLElement;
  private feverBanner!: HTMLElement;
  private feverText!: HTMLElement;
  private wipeBox!: HTMLElement;
  private wipeBadge!: HTMLElement;
  private zookeeperAvatar!: HTMLElement;
  private zookeeperLineEl!: HTMLElement;

  private sandboxDrawer!: HTMLElement;
  private sandboxTitle!: HTMLElement;
  private sandboxToggleBtn!: HTMLButtonElement;
  private sandboxItemBtns = new Map<ItemId, { btn: HTMLButtonElement; nameEl: HTMLElement }>();
  private sandboxFooter!: HTMLElement;

  private umbrellaBtn!: HTMLButtonElement;
  private umbrellaIcon!: HTMLElement;
  private umbrellaLabel!: HTMLElement;
  private umbrellaKeycap!: HTMLElement;
  private captureMemeBtn!: HTMLButtonElement;

  private titleOverlay!: HTMLElement;
  private titleRefBadge!: HTMLElement;
  private titleHighScoreBadge!: HTMLElement;
  private titleH1!: HTMLElement;
  private titleSubtitle!: HTMLElement;
  private startVarietyBtn!: HTMLButtonElement;
  private startEndlessBtn!: HTMLButtonElement;
  private startSandboxBtn!: HTMLButtonElement;
  private stageSelectorLabel!: HTMLElement;
  private stageNumBtns: HTMLButtonElement[] = [];
  private encyclopediaBtn!: HTMLButtonElement;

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
  private resultActionsRow!: HTMLElement;
  private nextStageBtn!: HTMLButtonElement;
  private retryBtn!: HTMLButtonElement;
  private menuEndBtn!: HTMLButtonElement;

  private encyclopediaBackdrop!: HTMLElement;
  private encyclopediaTitle!: HTMLElement;
  private encyclopediaCount!: HTMLElement;
  private closeEncyclopediaBtn!: HTMLButtonElement;
  private encyclopediaGrid!: HTMLElement;

  private shutterFlash!: HTMLElement;

  constructor(
    rootEl: HTMLElement,
    canvasEl: HTMLCanvasElement,
    callbacks: HudCallbacks
  ) {
    this.rootEl = rootEl;
    this.canvasEl = canvasEl;
    this.callbacks = callbacks;
    this.buildDom();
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
    this.menuBtn.addEventListener('click', () => {
      this.encyclopediaOpen = false;
      this.callbacks.onReturnToTitle();
    });
    topLeft.append(this.brandChip, this.menuBtn);

    // Center live gameplay stats
    this.statsGroup = el('div', 'top-bar-stats is-hidden');
    this.stagePill = el('div', 'hud-pill hud-pill-stage', 'ST.1');
    this.timerPill = el('div', 'hud-pill hud-pill-timer', '60s');

    const scorePill = el('div', 'hud-pill hud-pill-score');
    this.scoreLabelEl = el('span', 'hud-score-label');
    this.scoreValueEl = el('span', 'hud-score-value', '0');
    this.comboBadge = el('span', 'combo-badge is-hidden', 'x2');
    scorePill.append(this.scoreLabelEl, this.scoreValueEl, this.comboBadge);

    const satMeter = el('div', 'hud-meter');
    const satHead = el('div', 'hud-meter-head');
    this.satisfactionLabelEl = el('span');
    this.satisfactionValEl = el('span', undefined, '0%');
    satHead.append(this.satisfactionLabelEl, this.satisfactionValEl);
    const satTrack = el('div', 'hud-meter-track');
    this.satisfactionFill = el('div', 'hud-meter-fill satisfaction');
    satTrack.appendChild(this.satisfactionFill);
    satMeter.append(satHead, satTrack);

    this.bloodMeter = el('div', 'hud-meter hud-meter-blood');
    const bloodHead = el('div', 'hud-meter-head');
    this.bloodLabelEl = el('span');
    this.bloodValEl = el('span', undefined, '0%');
    bloodHead.append(this.bloodLabelEl, this.bloodValEl);
    const bloodTrack = el('div', 'hud-meter-track');
    this.bloodFill = el('div', 'hud-meter-fill blood-sweat');
    bloodTrack.appendChild(this.bloodFill);
    this.bloodMeter.append(bloodHead, bloodTrack);

    this.cravingChip = el('div', 'craving-chip');

    this.statsGroup.append(
      this.stagePill,
      this.timerPill,
      scorePill,
      satMeter,
      this.bloodMeter,
      this.cravingChip
    );

    // Right utility controls (always visible!)
    const topRight = el('div', 'top-bar-right');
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

    topRight.append(this.muteBtn, langGroup);
    topBar.append(topLeft, this.statsGroup, topRight);

    // 2. CANVAS STAGE OVERLAY (matches #game-canvas dimensions)
    this.stageOverlay = el('div', 'canvas-stage-overlay');

    // Fever Banner
    this.feverBanner = el('div', 'fever-banner is-hidden');
    this.feverText = el('span', undefined, '🌈 FEVER ×2');
    this.feverBanner.appendChild(this.feverText);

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
      this.sandboxCollapsed = !this.sandboxCollapsed;
      this.sandboxDrawer.classList.toggle('is-collapsed', this.sandboxCollapsed);
      const lang = this.lastLang ?? 'zh';
      this.sandboxToggleBtn.textContent = this.sandboxCollapsed
        ? CHROME_COPY[lang].showPalette
        : CHROME_COPY[lang].hidePalette;
      this.feverBanner.classList.toggle(
        'shift-right',
        this.lastMode === 'sandbox' && !this.sandboxCollapsed
      );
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
      itemBtn.addEventListener('click', () => this.callbacks.onSandboxPickItem(itemId));
      this.sandboxItemBtns.set(itemId, { btn: itemBtn, nameEl: nameSpan });
      sbGrid.appendChild(itemBtn);
    }

    this.sandboxFooter = el('div', 'sandbox-footer');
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

    // Title Overlay (semi-transparent warm comic frame leaving Kaba-taro peeking alive!)
    this.titleOverlay = el('section', 'title-overlay');
    const titleHeader = el('div', 'title-header-group');
    const badgesRow = el('div', 'title-badges-row');
    this.titleRefBadge = el('span', 'ref-badge', 'Tiny Seed? Sweating Blood?');
    this.titleHighScoreBadge = el('span', 'highscore-badge', 'BEST 0');
    badgesRow.append(this.titleRefBadge, this.titleHighScoreBadge);

    this.titleH1 = el('h1', 'title-h1');
    this.titleSubtitle = el('p', 'title-subtitle');
    titleHeader.append(badgesRow, this.titleH1, this.titleSubtitle);

    const actionsDock = el('div', 'title-actions-dock');
    const modeRow = el('div', 'mode-buttons-row');
    this.startVarietyBtn = el('button', 'comic-btn btn-vermilion mode-btn');
    this.startVarietyBtn.id = 'btn-start-variety';
    this.startVarietyBtn.type = 'button';
    this.startVarietyBtn.addEventListener('click', () => {
      this.callbacks.onStartGame('variety', this.selectedStage);
    });

    this.startEndlessBtn = el('button', 'comic-btn btn-yuzu mode-btn');
    this.startEndlessBtn.id = 'btn-start-endless';
    this.startEndlessBtn.type = 'button';
    this.startEndlessBtn.addEventListener('click', () => {
      this.callbacks.onStartGame('endless');
    });

    this.startSandboxBtn = el('button', 'comic-btn btn-matcha mode-btn');
    this.startSandboxBtn.id = 'btn-start-sandbox';
    this.startSandboxBtn.type = 'button';
    this.startSandboxBtn.addEventListener('click', () => {
      this.callbacks.onStartGame('sandbox');
    });

    modeRow.append(this.startVarietyBtn, this.startEndlessBtn, this.startSandboxBtn);

    const secondaryRow = el('div', 'title-secondary-row');
    const stageSelector = el('div', 'stage-selector');
    this.stageSelectorLabel = el('span', 'stage-chip-label');
    stageSelector.appendChild(this.stageSelectorLabel);
    for (const num of [1, 2, 3]) {
      const sBtn = el('button', 'stage-num-btn', String(num));
      sBtn.type = 'button';
      if (num === this.selectedStage) sBtn.classList.add('is-selected');
      sBtn.addEventListener('click', () => {
        this.selectedStage = num;
        for (let i = 0; i < this.stageNumBtns.length; i++) {
          this.stageNumBtns[i].classList.toggle('is-selected', i + 1 === num);
        }
      });
      this.stageNumBtns.push(sBtn);
      stageSelector.appendChild(sBtn);
    }

    this.encyclopediaBtn = el('button', 'comic-btn btn-cream');
    this.encyclopediaBtn.id = 'btn-encyclopedia';
    this.encyclopediaBtn.type = 'button';
    this.encyclopediaBtn.addEventListener('click', () => {
      this.encyclopediaOpen = true;
      this.encyclopediaBackdrop.classList.remove('is-hidden');
      this.renderEncyclopedia(this.lastLang ?? 'zh', this.lastUnlockedKey ? (this.lastUnlockedKey.split(',') as HippoMood[]) : []);
    });

    secondaryRow.append(stageSelector, this.encyclopediaBtn);
    actionsDock.append(modeRow, secondaryRow);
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
      this.resultActionsRow
    );
    this.resultBackdrop.appendChild(resultCard);

    // Face Encyclopedia Modal (13 HippoMood cards)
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

    this.encyclopediaGrid = el('div', 'encyclopedia-grid');
    encModal.append(encHeader, this.encyclopediaGrid);
    this.encyclopediaBackdrop.appendChild(encModal);

    // Camera shutter flash layer
    this.shutterFlash = el('div', 'shutter-flash');

    this.stageOverlay.append(
      this.feverBanner,
      this.wipeBox,
      this.sandboxDrawer,
      this.umbrellaBtn,
      this.titleOverlay,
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

    this.rootEl.append(topBar, this.stageOverlay, telopBar);
  }

  private closeEncyclopedia(): void {
    this.encyclopediaOpen = false;
    this.encyclopediaBackdrop.classList.add('is-hidden');
  }

  private retriggerAnim(node: HTMLElement, className: string): void {
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  }

  private applyLanguage(lang: Language): void {
    const ui = getUiText(lang);
    const chrome = CHROME_COPY[lang];

    this.brandText.textContent = chrome.brandLabel;
    this.menuBtn.textContent = `🏠 ${chrome.menuShort}`;
    this.scoreLabelEl.textContent = ui.scoreLabel;
    this.satisfactionLabelEl.textContent = ui.satisfactionLabel;
    this.bloodLabelEl.textContent = ui.bloodSweatLabel;
    this.wipeBadge.textContent = chrome.liveTvBadge;

    this.sandboxTitle.textContent = chrome.paletteTitle;
    this.sandboxToggleBtn.textContent = this.sandboxCollapsed
      ? chrome.showPalette
      : chrome.hidePalette;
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
    this.startVarietyBtn.textContent = ui.startVariety;
    this.startEndlessBtn.textContent = ui.startEndless;
    this.startSandboxBtn.textContent = ui.startSandbox;
    this.stageSelectorLabel.textContent = chrome.stageSelectLabel;
    this.encyclopediaBtn.textContent = ui.encyclopediaBtn;

    this.resultScoreLabel.textContent = ui.scoreLabel;
    this.resultHighLabel.textContent = chrome.highScoreLabel;
    this.resultUnlockedLabel.textContent = chrome.unlockedLabel;
    this.nextStageBtn.textContent = ui.nextStage;
    this.retryBtn.textContent = ui.retry;
    this.menuEndBtn.textContent = ui.backToMenu;

    this.encyclopediaTitle.textContent = chrome.encyclopediaTitle;
    this.closeEncyclopediaBtn.textContent = `✕ ${chrome.closeLabel}`;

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

    this.encyclopediaCount.textContent = `${unlockedSet.size} / ${metaList.length}`;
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
      this.brandChip.classList.toggle('is-hidden', isPlaying);

      this.wipeBox.classList.toggle('is-hidden', !isPlaying);
      this.sandboxDrawer.classList.toggle('is-hidden', !(isPlaying && isSandbox));
      this.umbrellaBtn.classList.toggle('is-hidden', !isPlaying);
      this.titleOverlay.classList.toggle('is-hidden', !isTitle);
      this.resultBackdrop.classList.toggle('is-hidden', !isResult);

      if (!isTitle && !isResult && this.encyclopediaOpen) {
        this.closeEncyclopedia();
      }
    }

    if (langChanged || snapshot.stageNumber !== this.lastStage || modeChanged) {
      this.stagePill.textContent =
        snapshot.mode === 'sandbox'
          ? 'SANDBOX'
          : snapshot.mode === 'endless'
            ? 'ENDLESS'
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

    // Score & high score
    const scoreChanged = snapshot.score !== this.lastScore;
    if (scoreChanged) {
      this.scoreValueEl.textContent = snapshot.score.toLocaleString();
      this.lastScore = snapshot.score;
    }
    if (langChanged || snapshot.highScore !== this.lastHighScore) {
      this.titleHighScoreBadge.textContent = `${chrome.highScoreLabel} ${snapshot.highScore.toLocaleString()}`;
      this.lastHighScore = snapshot.highScore;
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

    // Fever banner & frame glow
    const feverSec = Math.max(0, Math.ceil(snapshot.feverTimeLeft));
    if (
      snapshot.isFever !== this.lastFever ||
      feverSec !== this.lastFeverSec ||
      modeChanged ||
      phaseChanged ||
      langChanged
    ) {
      const showFever = isPlaying && snapshot.isFever;
      this.stageOverlay.classList.toggle('is-fever', showFever);
      this.feverBanner.classList.toggle('is-hidden', !showFever);
      this.feverBanner.classList.toggle(
        'shift-right',
        showFever && isSandbox && !this.sandboxCollapsed
      );
      if (showFever) {
        this.feverText.textContent = `🌈 ${chrome.feverLabel} ${feverSec}s`;
      }
      this.lastFever = snapshot.isFever;
      this.lastFeverSec = feverSec;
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
      // ui.umbrellaBtn already includes ☂️ and (Space); only show extra icon/keycap during alert
      this.umbrellaIcon.classList.toggle('is-hidden', !isAlert);
      this.umbrellaKeycap.classList.toggle('is-hidden', !isAlert);
      this.umbrellaLabel.textContent = snapshot.tailHazardActive
        ? chrome.umbrellaAlertText
        : ui.umbrellaBtn;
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

    // Unlocked moods & Encyclopedia refresh
    const unlockedKey = snapshot.unlockedMoods.slice().sort().join(',');
    const unlockedChanged = unlockedKey !== this.lastUnlockedKey;
    if (unlockedChanged) {
      this.lastUnlockedKey = unlockedKey;
    }
    if (this.encyclopediaOpen && (langChanged || unlockedChanged)) {
      this.renderEncyclopedia(snapshot.lang, snapshot.unlockedMoods);
    }

    // Result Modal Content
    if (isResult && (phaseChanged || langChanged || scoreChanged || unlockedChanged)) {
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
      this.nextStageBtn.classList.toggle(
        'is-hidden',
        !(isClear && snapshot.mode === 'variety' && snapshot.stageNumber < 3)
      );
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
