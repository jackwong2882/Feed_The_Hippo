import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');

function read(relPath) {
  const full = path.join(ROOT, relPath);
  assert.ok(fs.existsSync(full), `Missing expected file: ${relPath}`);
  return fs.readFileSync(full, 'utf8');
}

const HIPPO_MOODS = [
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

const ITEM_IDS = [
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

const SFX_KEYS = [
  'throw',
  'chomp',
  'hyoshigi',
  'chin',
  'boing',
  'fire',
  'sour',
  'sparkle',
  'phone_panic',
  'bonk',
  'pop',
  'siren',
  'shield_ok',
  'splat',
  'fever',
  'stage_clear',
];

const REQUIRED_DOM_IDS = [
  // Existing 12 required IDs
  'game-canvas',
  'ui-root',
  'btn-start-variety',
  'btn-start-endless',
  'btn-start-sandbox',
  'btn-lang-zh',
  'btn-lang-ja',
  'btn-lang-en',
  'btn-umbrella-shield',
  'btn-encyclopedia',
  'btn-capture-meme',
  'btn-mute',
  // New Wave-3 "How to Play" tutorial IDs
  'btn-how-to-play',
  'btn-help',
  'how-to-play-modal',
  'btn-close-guide',
  // Navigation & modal control IDs
  'app',
  'btn-close-encyclopedia',
  'btn-menu',
  'btn-next-stage',
  'btn-retry',
  'btn-menu-end',
];

const NEW_UI_TEXT_KEYS = [
  'goalBanner',
  'howToPlayBtn',
  'guideTitle',
  'guideSubtitle',
  'guideStartBtn',
  'guideSteps',
  'coachSwipeFood',
  'coachTossTrap',
  'tapNeedDragHint',
  'pondSafeBonus',
  'pondMissFood',
  'perfectHit',
  'targetLabel',
];

const results = [];
let failed = 0;

async function check(name, fn) {
  try {
    const detail = await fn();
    results.push({ ok: true, name, detail });
    console.log(`PASS: ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    failed += 1;
    results.push({ ok: false, name, detail: err.message });
    console.error(`FAIL: ${name} — ${err.message}`);
  }
}

// 1. dist/index.html and non-empty JS/CSS bundles in dist/assets/
await check('1. dist/index.html and non-empty JS/CSS bundles exist in dist/assets/', () => {
  const distHtml = read('dist/index.html');
  assert.ok(distHtml.trim().length > 0, 'dist/index.html is empty');

  const assetsDir = path.join(ROOT, 'dist', 'assets');
  assert.ok(fs.existsSync(assetsDir), 'dist/assets/ directory missing');
  const assets = fs.readdirSync(assetsDir);
  const jsFiles = assets.filter((f) => f.endsWith('.js'));
  const cssFiles = assets.filter((f) => f.endsWith('.css'));

  assert.ok(jsFiles.length > 0, 'No .js bundle found in dist/assets/');
  assert.ok(cssFiles.length > 0, 'No .css bundle found in dist/assets/');

  for (const f of [...jsFiles, ...cssFiles]) {
    const stat = fs.statSync(path.join(assetsDir, f));
    assert.ok(stat.size > 0, `Bundle ${f} is empty (0 bytes)`);
  }

  return `${jsFiles.join(', ')} | ${cssFiles.join(', ')}`;
});

// 2. All 13 HippoMood values across HippoRenderer.ts, locales.ts, and GameEngine.ts
await check('2. All 13 HippoMood values exist in HippoRenderer.ts, locales.ts, and GameEngine.ts', () => {
  const files = [
    'src/hippo/HippoRenderer.ts',
    'src/i18n/locales.ts',
    'src/engine/GameEngine.ts',
  ];
  const missing = [];
  for (const rel of files) {
    const content = read(rel);
    for (const mood of HIPPO_MOODS) {
      if (!content.includes(`'${mood}'`)) {
        missing.push(`${rel} missing '${mood}'`);
      }
    }
  }
  assert.equal(missing.length, 0, missing.join('; '));
  return `${HIPPO_MOODS.length} moods verified across ${files.length} files`;
});

// 3. All 12 ItemId values, all 16 SfxKey values, and 'water_splash' in GagEffects.ts
await check('3. All 12 ItemId values, 16 SfxKey values, and water_splash particle FX verified', () => {
  const catalog = read('src/items/ItemCatalog.ts');
  const locales = read('src/i18n/locales.ts');
  const sound = read('src/audio/SoundEngine.ts');
  const gag = read('src/effects/GagEffects.ts');
  const engine = read('src/engine/GameEngine.ts');
  const missing = [];

  for (const id of ITEM_IDS) {
    const reCatalog = new RegExp(`['"]?\\b${id}\\b['"]?\\s*:`);
    if (!reCatalog.test(catalog)) missing.push(`ItemCatalog.ts missing key ${id}`);
    if (!locales.includes(id)) missing.push(`locales.ts missing ${id}`);
  }

  const allItemIdsMatch = catalog.match(/export const ALL_ITEM_IDS[^=]*=\s*\[([\s\S]*?)\]/);
  assert.ok(allItemIdsMatch, 'Could not find ALL_ITEM_IDS array in ItemCatalog.ts');
  for (const id of ITEM_IDS) {
    if (!allItemIdsMatch[1].includes(`'${id}'`)) {
      missing.push(`ALL_ITEM_IDS missing '${id}'`);
    }
  }

  for (const key of NEW_UI_TEXT_KEYS) {
    const occurrences = (locales.match(new RegExp(`\\b${key}\\s*:`, 'g')) || []).length;
    // 1 in UiText interface + 3 in zh/ja/en UI_TEXT
    if (occurrences < 4) {
      missing.push(`locales.ts missing ${key} across UiText + zh/ja/en (found ${occurrences})`);
    }
  }

  for (const key of SFX_KEYS) {
    if (!sound.includes(`'${key}'`)) {
      missing.push(`SoundEngine.ts missing SFX '${key}'`);
    }
  }

  if (!gag.includes("'water_splash'")) {
    missing.push("GagEffects.ts missing 'water_splash'");
  }
  if (!engine.includes("'water_splash'")) {
    missing.push("GameEngine.ts does not trigger 'water_splash'");
  }

  assert.equal(missing.length, 0, missing.join('; '));
  return `${ITEM_IDS.length} items, ${SFX_KEYS.length} SFX keys, ${NEW_UI_TEXT_KEYS.length} new i18n keys & 'water_splash' verified`;
});

// 4. Required DOM IDs (including new tutorial IDs), zero duplicate IDs, and zero external CDN links
await check('4. All required DOM IDs exist with zero duplicates and zero external CDN links', () => {
  const html = read('index.html');
  const distHtml = read('dist/index.html');
  const hud = read('src/ui/HudController.ts');
  const css = read('src/ui/styles.css');

  // Collect static ID declarations across index.html and HudController.ts
  const idOccurrences = new Map();
  const bumpId = (id, source) => {
    const list = idOccurrences.get(id) ?? [];
    list.push(source);
    idOccurrences.set(id, list);
  };

  for (const m of html.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)) {
    bumpId(m[1], 'index.html');
  }
  // Match `.id = 'foo'` and `{ lang: '...', id: 'btn-lang-...' }` in HudController.ts
  for (const m of hud.matchAll(/\.id\s*=\s*['"]([^'"]+)['"]/g)) {
    bumpId(m[1], 'HudController.ts(.id=)');
  }
  for (const m of hud.matchAll(/\bid\s*:\s*['"]([^'"]+)['"]/g)) {
    bumpId(m[1], 'HudController.ts(id:)');
  }

  const missing = [];
  for (const id of REQUIRED_DOM_IDS) {
    if (!idOccurrences.has(id)) {
      missing.push(`#${id}`);
    }
  }
  assert.equal(missing.length, 0, `Missing DOM IDs: ${missing.join(', ')}`);

  const duplicates = [];
  for (const [id, sources] of idOccurrences.entries()) {
    if (sources.length > 1) {
      duplicates.push(`#${id} (${sources.join(', ')})`);
    }
  }
  assert.equal(duplicates.length, 0, `Duplicate DOM ID declarations: ${duplicates.join('; ')}`);

  // Verify 4 inline SVG comic illustrations are built for the How to Play guide
  const svgSteps = (hud.match(/<svg viewBox="0 0 116 74"/g) || []).length;
  assert.equal(svgSteps, 4, `Expected 4 custom guide step inline SVGs in HudController.ts, found ${svgSteps}`);

  // Zero external CDN links in index.html, dist/index.html, or styles.css
  for (const [name, content] of [
    ['index.html', html],
    ['dist/index.html', distHtml],
  ]) {
    const badTagRe = /<(script|link|img)\b[^>]*\b(src|href)\s*=\s*["']https?:\/\/[^"']+["'][^>]*>/gi;
    const matches = content.match(badTagRe) || [];
    assert.equal(matches.length, 0, `${name} contains external CDN tag(s): ${matches.join(', ')}`);
  }
  const externalCssUrls = css.match(/url\(\s*['"]?https?:\/\/[^)'"]+['"]?\s*\)/gi) || [];
  assert.equal(externalCssUrls.length, 0, `styles.css contains external URL(s): ${externalCssUrls.join(', ')}`);

  return `${REQUIRED_DOM_IDS.length} required IDs (${idOccurrences.size} unique total, 0 duplicates), 4 guide SVGs, 0 external CDN links`;
});

// 5. No auto-jump-on-click: quickLobSlot removed & tap-without-drag shows tapNeedDragHint
await check('5. No auto-jump-on-click: quickLobSlot removed & tap-without-drag shows tapNeedDragHint', () => {
  const engine = read('src/engine/GameEngine.ts');

  assert.ok(!engine.includes('quickLobSlot'), 'quickLobSlot must be completely removed from GameEngine.ts');

  // Ensure keyboard 1/2/3 auto-lob hotkeys are removed from handleKeyDown
  const keyDownMatch = engine.match(/private handleKeyDown\([\s\S]*?\n  \}/);
  assert.ok(keyDownMatch, 'Could not locate handleKeyDown in GameEngine.ts');
  assert.ok(
    !/['"][123]['"]/.test(keyDownMatch[0]) && !/Digit[123]/.test(keyDownMatch[0]),
    'handleKeyDown must not auto-lob slots via 1/2/3 hotkeys'
  );

  // Ensure handlePointerUp intercepts tap-without-drag (!d.moved || dist < 24) before launchItemWithVelocity
  const pointerUpMatch = engine.match(/private handlePointerUp\([\s\S]*?\n  \}/);
  assert.ok(pointerUpMatch, 'Could not locate handlePointerUp in GameEngine.ts');
  const pUp = pointerUpMatch[0];
  const tapGuardIdx = pUp.indexOf('!d.moved || dist < 24');
  const launchIdx = pUp.indexOf('launchItemWithVelocity');
  assert.ok(tapGuardIdx > 0, 'handlePointerUp must guard (!d.moved || dist < 24)');
  assert.ok(launchIdx > tapGuardIdx, 'tap guard must precede launchItemWithVelocity');

  const guardSlice = pUp.slice(tapGuardIdx, launchIdx);
  assert.ok(guardSlice.includes('tapHintTimer'), 'tap guard must activate tapHintTimer');
  assert.ok(guardSlice.includes('return;'), 'tap guard must return without launching item');

  // Ensure renderCoachOverlay displays ui.tapNeedDragHint when tapHintTimer > 0
  assert.ok(
    engine.includes('ui.tapNeedDragHint'),
    'GameEngine.ts must render ui.tapNeedDragHint when player taps without dragging'
  );

  // Ensure sandboxLaunchItem loads center tray slot instead of calling launchItemWithVelocity
  const sandboxMatch = engine.match(/private sandboxLaunchItem\([\s\S]*?\n  \}/);
  assert.ok(sandboxMatch, 'Could not locate sandboxLaunchItem in GameEngine.ts');
  assert.ok(
    !sandboxMatch[0].includes('launchItemWithVelocity') && sandboxMatch[0].includes('this.traySlots[1]'),
    'sandboxLaunchItem must load item into center traySlots[1] rather than auto-shooting'
  );

  return 'quickLobSlot & 1/2/3 auto-lob gone; tap guard returns early with tapNeedDragHint; sandbox loads center tray';
});

// 6. Mobile-first full-screen layout, uniform HippoRenderer, balanced save/restore, and safe tray clickability
await check('6. Mobile-first 100dvh layout, viewport-fit=cover, 540w portrait, uniform HippoRenderer & tray safety', () => {
  const html = read('index.html');
  const distHtml = read('dist/index.html');
  const css = read('src/ui/styles.css');
  const engine = read('src/engine/GameEngine.ts');
  const hippo = read('src/hippo/HippoRenderer.ts');

  // A. viewport-fit=cover in index.html & dist/index.html
  assert.match(html, /<meta[^>]+name=["']viewport["'][^>]+viewport-fit=cover/i, 'index.html missing viewport-fit=cover');
  assert.match(distHtml, /<meta[^>]+name=["']viewport["'][^>]+viewport-fit=cover/i, 'dist/index.html missing viewport-fit=cover');

  // B. CSS brace balance & 100dvh mobile full-screen layout rules
  let braceDepth = 0;
  let openBraces = 0;
  for (const ch of css) {
    if (ch === '{') {
      braceDepth += 1;
      openBraces += 1;
    } else if (ch === '}') {
      braceDepth -= 1;
      assert.ok(braceDepth >= 0, 'Unbalanced closing brace in styles.css');
    }
  }
  assert.equal(braceDepth, 0, `Unbalanced braces in styles.css (remaining depth=${braceDepth})`);

  const mobileMediaIdx = css.indexOf('@media (max-width: 820px), (max-aspect-ratio: 1/1)');
  assert.ok(mobileMediaIdx >= 0, 'Missing @media (max-width: 820px), (max-aspect-ratio: 1/1) mobile block in styles.css');
  const mobileCss = css.slice(mobileMediaIdx);

  const mobileAppBlock = mobileCss.match(/#app\s*\{([^}]*)\}/);
  assert.ok(mobileAppBlock, 'Missing #app rule inside mobile @media block');
  assert.match(mobileAppBlock[1], /position\s*:\s*fixed\b/, 'Mobile #app must use position: fixed');
  assert.match(mobileAppBlock[1], /height\s*:\s*100dvh\b/, 'Mobile #app must fill height: 100dvh');

  const mobileCanvasBlock = mobileCss.match(/#game-canvas\s*\{([^}]*)\}/);
  assert.ok(mobileCanvasBlock, 'Missing #game-canvas rule inside mobile @media block');
  assert.match(mobileCanvasBlock[1], /flex\s*:\s*1\b/, 'Mobile #game-canvas must set flex: 1');
  assert.match(mobileCanvasBlock[1], /height\s*:\s*100%/, 'Mobile #game-canvas must set height: 100%');
  assert.match(mobileCanvasBlock[1], /aspect-ratio\s*:\s*auto\b/, 'Mobile #game-canvas must unlock aspect-ratio: auto');

  // C. Portrait 540 logical width & ResizeObserver in GameEngine.ts
  assert.match(engine, /this\.logicalW\s*=\s*540\b/, 'GameEngine.ts must set this.logicalW = 540 in portrait');
  assert.match(engine, /this\.logicalW\s*=\s*960\b/, 'GameEngine.ts must set this.logicalW = 960 in landscape');
  assert.match(engine, /new\s+ResizeObserver\b/, 'GameEngine.ts must observe canvas resize via ResizeObserver');

  // D. Uniform non-stretched rendering in HippoRenderer.ts (no sx/sy viewport distortion!)
  assert.ok(
    !/\bsx\s*=\s*width\s*\/\s*960/.test(hippo) && !/\bheight\s*\/\s*600\b/.test(hippo),
    'HippoRenderer.ts still contains hardcoded sx=width/960 or sy=height/600 non-uniform scaling'
  );
  assert.ok(
    !/ctx\.scale\s*\(\s*sx\s*,\s*sy\s*\)/.test(hippo),
    'HippoRenderer.ts must not call non-uniform ctx.scale(sx, sy)'
  );
  assert.match(hippo, /charScale\s*=\s*isPortrait\s*\?\s*0\.86\s*:\s*1(?:\.0)?\b/, 'HippoRenderer.ts must use uniform charScale');

  // E. Balanced ctx.save() / ctx.restore() across all canvas files
  const canvasFiles = [
    'src/hippo/HippoRenderer.ts',
    'src/effects/GagEffects.ts',
    'src/engine/GameEngine.ts',
    'src/items/ItemCatalog.ts',
    'src/ui/HudController.ts',
  ];
  const saveSummary = [];
  for (const rel of canvasFiles) {
    const txt = read(rel);
    const saves = (txt.match(/\bctx\.save\s*\(/g) || []).length;
    const restores = (txt.match(/\bctx\.restore\s*\(/g) || []).length;
    assert.equal(saves, restores, `${rel} has unbalanced ctx.save (${saves}) vs ctx.restore (${restores})`);
    saveSummary.push(`${path.basename(rel)}:${saves}/${restores}`);
  }

  // F. Safe tray clickability: pointer-events: none pass-through & .umbrella-btn above tray hitzone
  for (const selector of ['#ui-root', '.canvas-stage-overlay', '.tv-top-bar', '.tv-telop-bar']) {
    const escaped = selector.replace('.', '\\.');
    const block = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
    assert.ok(block, `Missing ${selector} rule in styles.css`);
    assert.match(block[1], /pointer-events\s*:\s*none\b/, `${selector} must set pointer-events: none`);
  }

  // Desktop tray hitzone: logicalH = 600, trayY = 515, halfH = 92/2 + 16 = 62 => trayHitTopY = 453 (24.5% from bottom)
  const DESKTOP_TRAY_HIT_TOP_Y = 515 - (92 / 2 + 16); // 453
  const baseUmbBlock = css.match(/\.umbrella-btn\s*\{([^}]*)\}/);
  assert.ok(baseUmbBlock, 'Missing base .umbrella-btn rule in styles.css');
  const basePctMatch = baseUmbBlock[1].match(/bottom\s*:\s*(\d+(?:\.\d+)?)%/);
  assert.ok(basePctMatch, 'Desktop .umbrella-btn should use percentage bottom positioning');
  const desktopUmbY = 600 * (1 - Number(basePctMatch[1]) / 100);
  assert.ok(
    desktopUmbY <= DESKTOP_TRAY_HIT_TOP_Y,
    `Desktop .umbrella-btn bottom:${basePctMatch[1]}% overlaps tray hitzone (y=${desktopUmbY.toFixed(1)} > ${DESKTOP_TRAY_HIT_TOP_Y})`
  );

  // Mobile portrait tray hitzone across all portrait logical heights (680..1080):
  // trayY = logicalH - 86, halfH = 132/2 + 16 = 82 => trayHitTopY = logicalH - 168
  const mobileUmbBlock = mobileCss.match(/\.umbrella-btn\s*\{([^}]*)\}/);
  assert.ok(mobileUmbBlock, 'Missing mobile .umbrella-btn rule');
  const mobilePctMatch = mobileUmbBlock[1].match(/bottom\s*:\s*(\d+(?:\.\d+)?)%/);
  assert.ok(mobilePctMatch, 'Mobile .umbrella-btn should use percentage bottom positioning');
  const mobileBottomPct = Number(mobilePctMatch[1]);
  for (const logicalH of [680, 776, 896, 960, 1080]) {
    const trayHitTopY = logicalH - 168;
    const umbBottomY = logicalH * (1 - mobileBottomPct / 100);
    assert.ok(
      umbBottomY <= trayHitTopY,
      `Mobile .umbrella-btn bottom:${mobileBottomPct}% overlaps portrait tray hitzone at logicalH=${logicalH} (y=${umbBottomY.toFixed(1)} > ${trayHitTopY})`
    );
  }

  const mobileAlertBlock = mobileCss.match(/\.umbrella-btn\.is-alert\s*\{([^}]*)\}/);
  assert.ok(mobileAlertBlock, 'Missing mobile .umbrella-btn.is-alert rule');
  const alertPctMatch = mobileAlertBlock[1].match(/bottom\s*:\s*(\d+(?:\.\d+)?)%/);
  assert.ok(alertPctMatch, 'Mobile .umbrella-btn.is-alert should use percentage bottom positioning');
  const alertBottomPct = Number(alertPctMatch[1]);
  for (const logicalH of [680, 776, 896, 960, 1080]) {
    const trayHitTopY = logicalH - 168;
    const alertBottomY = logicalH * (1 - alertBottomPct / 100);
    assert.ok(
      alertBottomY <= trayHitTopY,
      `Mobile .umbrella-btn.is-alert bottom:${alertBottomPct}% overlaps portrait tray hitzone at logicalH=${logicalH} (y=${alertBottomY.toFixed(1)} > ${trayHitTopY})`
    );
  }

  // Mobile visual polish checks (#32):
  // 1) Portrait zoo sign elevated onto boulder bank (pondTopY - 46) & craving bubble 0.25 alpha fade on aimingTrap
  assert.match(hippo, /pondTopY\s*-\s*46\b/, 'HippoRenderer.ts should elevate portrait zoo sign to pondTopY - 46');
  assert.match(hippo, /ctx\.globalAlpha\s*=\s*0\.25\b/, 'HippoRenderer.ts should fade craving bubble when aimingTrap in portrait');
  // 2) Mobile non-alert .umbrella-btn compact circular 38px badge hiding .umbrella-label + 56px mobile guide SVGs
  assert.match(mobileUmbBlock[1], /width\s*:\s*38px\b/, 'Mobile non-alert .umbrella-btn should be 38px compact circular badge');
  assert.match(mobileCss, /\.umbrella-btn:not\(\.is-alert\)\s+\.umbrella-label[\s\S]*?display\s*:\s*none\b/, 'Mobile non-alert .umbrella-btn must hide .umbrella-label');
  assert.match(mobileCss, /\.guide-step-illus\s+svg\s*\{[^}]*height\s*:\s*56px\b/, 'Mobile guide step SVGs should use compact 56px height');
  // 3) Upward drag rubber-band capped at 75px & initial swipe coach clears after first hit
  assert.match(engine, /pullDist\s*>\s*75\b/, 'GameEngine.ts renderDragAim should cap upward band pull offset at 75px');
  assert.match(engine, /this\.successfulThrows\s*<\s*1\b/, 'GameEngine.ts should clear initial coachSwipeFood after 1st successful throw');

  // Sandbox drawer bounded height
  const sbBlocks = [...css.matchAll(/\.sandbox-drawer\s*\{([^}]*)\}/g)].map((m) => m[1]);
  assert.ok(
    sbBlocks.some((b) => /max-height\s*:/.test(b) && /overflow-y\s*:\s*auto\b/.test(b)),
    '.sandbox-drawer must cap max-height with overflow-y: auto'
  );

  return `100dvh + viewport-fit=cover OK, ${openBraces} CSS blocks balanced, 540w/960w uniform render + mobile polish OK (${saveSummary.join(', ')}), umbrella clears trays`;
});

// 7. End-to-end runtime smoke test of compiled production bundle (portrait + landscape + onboarding + tap vs drag)
await check('7. Runtime bundle simulation: portrait 540w, guide onboarding, tap hint vs drag throw & zero canvas leaks', async () => {
  let saveDepth = 0;
  const fillTexts = [];
  const noop = () => {};
  const grad = { addColorStop: noop };
  const mockCtx = new Proxy(
    {},
    {
      get(_t, prop) {
        if (prop === 'save') return () => { saveDepth += 1; };
        if (prop === 'restore') {
          return () => {
            saveDepth -= 1;
            if (saveDepth < 0) throw new Error('ctx.restore() underflow!');
          };
        }
        if (prop === 'scale') {
          return (sx, sy) => {
            const ratio = Math.abs(sx) / Math.max(1e-6, Math.abs(sy));
            if (ratio > 1.25 || ratio < 0.8) {
              throw new Error(`Non-uniform canvas distortion detected: ctx.scale(${sx}, ${sy})`);
            }
          };
        }
        if (prop === 'fillText') return (s) => { fillTexts.push(String(s)); };
        if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => grad;
        if (prop === 'measureText') return (s) => ({ width: String(s).length * 9 });
        return noop;
      },
      set() {
        return true;
      },
    }
  );

  let viewW = 390;
  let viewH = 844;
  let canvasRect = { left: 6, top: 80, width: 378, height: 704 };

  class MockElement {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.id = '';
      this.className = '';
      this.textContent = '';
      this._innerHTML = '';
      this.style = {};
      this.dataset = {};
      this.attributes = new Map();
      this.children = [];
      this.parentElement = null;
      this.listeners = new Map();
      this.offsetWidth = 100;
      const self = this;
      this.classList = {
        _set() {
          return new Set(self.className.split(/\s+/).filter(Boolean));
        },
        _sync(s) {
          self.className = [...s].join(' ');
        },
        add(...cls) {
          const s = this._set();
          cls.forEach((c) => s.add(c));
          this._sync(s);
        },
        remove(...cls) {
          const s = this._set();
          cls.forEach((c) => s.delete(c));
          this._sync(s);
        },
        toggle(c, force) {
          const s = this._set();
          const on = force !== undefined ? Boolean(force) : !s.has(c);
          if (on) s.add(c);
          else s.delete(c);
          this._sync(s);
          return on;
        },
        contains(c) {
          return this._set().has(c);
        },
      };
    }
    set innerHTML(v) {
      this._innerHTML = v;
      if (v === '') this.children = [];
    }
    get innerHTML() {
      return this._innerHTML;
    }
    appendChild(child) {
      if (child.parentElement) {
        child.parentElement.children = child.parentElement.children.filter((c) => c !== child);
      }
      child.parentElement = this;
      this.children.push(child);
      return child;
    }
    append(...nodes) {
      nodes.forEach((n) => {
        if (typeof n === 'object' && n) this.appendChild(n);
      });
    }
    insertBefore(node, ref) {
      if (node.parentElement) {
        node.parentElement.children = node.parentElement.children.filter((c) => c !== node);
      }
      node.parentElement = this;
      const idx = this.children.indexOf(ref);
      if (idx >= 0) this.children.splice(idx, 0, node);
      else this.children.push(node);
      return node;
    }
    removeChild(child) {
      this.children = this.children.filter((c) => c !== child);
      child.parentElement = null;
      return child;
    }
    setAttribute(k, v) {
      this.attributes.set(k, String(v));
    }
    getAttribute(k) {
      return this.attributes.get(k) ?? null;
    }
    closest(sel) {
      if (sel === '#app') {
        let cur = this;
        while (cur) {
          if (cur.id === 'app') return cur;
          cur = cur.parentElement;
        }
      }
      return null;
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    removeEventListener(type, fn) {
      if (!this.listeners.has(type)) return;
      this.listeners.set(
        type,
        this.listeners.get(type).filter((f) => f !== fn)
      );
    }
    dispatchEvent(evt) {
      evt.target = evt.target ?? this;
      for (const fn of this.listeners.get(evt.type) || []) fn(evt);
    }
    click() {
      this.dispatchEvent({ type: 'click', target: this, preventDefault: noop });
    }
    setPointerCapture() {}
  }

  class HTMLCanvasElement extends MockElement {
    constructor() {
      super('canvas');
      this.width = 960;
      this.height = 600;
    }
    getContext(kind) {
      return kind === '2d' ? mockCtx : null;
    }
    getBoundingClientRect() {
      return canvasRect;
    }
    toDataURL() {
      return 'data:image/png;base64,AA==';
    }
  }

  const appEl = new MockElement('div');
  appEl.id = 'app';
  appEl.className = 'is-title';
  const canvasEl = new HTMLCanvasElement();
  canvasEl.id = 'game-canvas';
  const uiRootEl = new MockElement('div');
  uiRootEl.id = 'ui-root';
  const bodyEl = new MockElement('body');
  appEl.append(canvasEl, uiRootEl);
  bodyEl.appendChild(appEl);

  function findAll(root, pred, out = []) {
    if (pred(root)) out.push(root);
    for (const c of root.children) findAll(c, pred, out);
    return out;
  }

  let rafQueue = [];
  function flushFrame(ts) {
    const batch = rafQueue;
    rafQueue = [];
    for (const cb of batch) cb(ts);
  }

  const winListeners = new Map();
  const storage = new Map();

  globalThis.HTMLElement = MockElement;
  globalThis.HTMLCanvasElement = HTMLCanvasElement;
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  globalThis.MutationObserver = class {
    observe() {}
    disconnect() {}
  };
  globalThis.localStorage = {
    getItem: (k) => storage.get(k) ?? null,
    setItem: (k, v) => storage.set(k, String(v)),
  };
  globalThis.requestAnimationFrame = (cb) => {
    rafQueue.push(cb);
    return rafQueue.length;
  };
  globalThis.cancelAnimationFrame = noop;
  globalThis.window = globalThis;
  Object.defineProperty(globalThis, 'innerWidth', { get: () => viewW, configurable: true });
  Object.defineProperty(globalThis, 'innerHeight', { get: () => viewH, configurable: true });
  globalThis.devicePixelRatio = 2;
  globalThis.visualViewport = { addEventListener: noop, removeEventListener: noop };
  globalThis.addEventListener = (type, fn) => {
    if (!winListeners.has(type)) winListeners.set(type, []);
    winListeners.get(type).push(fn);
  };
  globalThis.removeEventListener = noop;
  globalThis.document = {
    readyState: 'complete',
    body: bodyEl,
    head: new MockElement('head'),
    createElement: (tag) => (tag === 'canvas' ? new HTMLCanvasElement() : new MockElement(tag)),
    getElementById: (id) => findAll(bodyEl, (el) => el.id === id)[0] ?? null,
    querySelectorAll: () => [],
    addEventListener: noop,
  };

  const assetsDir = path.join(ROOT, 'dist', 'assets');
  const jsFile = fs.readdirSync(assetsDir).find((f) => f.endsWith('.js'));
  await import(pathToFileURL(path.join(assetsDir, jsFile)).href);
  flushFrame(1000);
  assert.equal(saveDepth, 0, `Title frame leaked ctx.save() depth=${saveDepth}`);

  // Mobile portrait logical width must be 540 (canvas.width = 540 * dpr(2) = 1080)
  const portraitLogicalW = canvasEl.width / 2;
  const portraitLogicalH = canvasEl.height / 2;
  assert.equal(portraitLogicalW, 540, `Expected portrait logicalW=540, got ${portraitLogicalW}`);
  assert.ok(portraitLogicalH >= 680 && portraitLogicalH <= 1080, `Portrait logicalH out of range: ${portraitLogicalH}`);

  // First-time player clicking #btn-start-variety opens #how-to-play-modal first
  const startVariety = globalThis.document.getElementById('btn-start-variety');
  const guideModal = globalThis.document.getElementById('how-to-play-modal');
  const closeGuide = globalThis.document.getElementById('btn-close-guide');
  assert.ok(guideModal.classList.contains('is-hidden'), 'Guide modal should start hidden');
  startVariety.click();
  assert.ok(!guideModal.classList.contains('is-hidden'), 'First-time start should auto-open #how-to-play-modal');
  closeGuide.click();
  assert.equal(storage.get('kaba_taro_guide_seen_v2'), '1', 'Closing guide must persist kaba_taro_guide_seen_v2=1');
  assert.ok(!appEl.classList.contains('is-title'), 'Closing guide must start pending Variety Show run');

  // Tap without dragging on center tray (x=270, y=logicalH-86) -> must show tapNeedDragHint!
  const clientX = canvasRect.left + (270 / portraitLogicalW) * canvasRect.width;
  const clientY = canvasRect.top + ((portraitLogicalH - 86) / portraitLogicalH) * canvasRect.height;
  canvasEl.dispatchEvent({ type: 'pointerdown', clientX, clientY, pointerId: 1 });
  for (const fn of winListeners.get('pointerup') || []) {
    fn({ type: 'pointerup', clientX: clientX + 2, clientY: clientY - 3, pointerId: 1 });
  }
  fillTexts.length = 0;
  flushFrame(1032);
  assert.ok(
    fillTexts.some((t) => t.includes('按住向上滑動')),
    'Tapping tray without dragging must render tapNeedDragHint on canvas'
  );
  assert.equal(saveDepth, 0, `Post-tap frame leaked ctx.save() depth=${saveDepth}`);

  // Drag upward from center tray -> must render 🎯 aiming reticle and launch cleanly
  canvasEl.dispatchEvent({ type: 'pointerdown', clientX, clientY, pointerId: 2 });
  for (const fn of winListeners.get('pointermove') || []) {
    fn({ type: 'pointermove', clientX, clientY: clientY - 190, pointerId: 2 });
  }
  fillTexts.length = 0;
  flushFrame(1064);
  assert.ok(fillTexts.includes('🎯'), 'Dragging upward from tray must render bullseye reticle 🎯');
  for (const fn of winListeners.get('pointerup') || []) {
    fn({ type: 'pointerup', clientX, clientY: clientY - 190, pointerId: 2 });
  }
  for (let k = 1; k <= 20; k++) {
    flushFrame(1064 + k * 32);
    assert.equal(saveDepth, 0, `Gameplay flight frame ${k} leaked ctx.save() depth=${saveDepth}`);
  }

  // Enter Sandbox mode so #btn-capture-meme is mounted and verify all 22 live DOM IDs have zero duplicates
  globalThis.document.getElementById('btn-menu').click();
  globalThis.document.getElementById('btn-start-sandbox').click();
  const mountedWithId = findAll(bodyEl, (el) => Boolean(el.id));
  const liveCounts = new Map();
  for (const el of mountedWithId) {
    liveCounts.set(el.id, (liveCounts.get(el.id) ?? 0) + 1);
  }
  for (const [id, count] of liveCounts.entries()) {
    assert.equal(count, 1, `Duplicate live DOM ID #${id} mounted ${count} times`);
  }

  // Switch to Desktop Landscape (960x600) and verify responsive resize + clean render
  viewW = 1280;
  viewH = 800;
  canvasRect = { left: 100, top: 80, width: 960, height: 600 };
  for (const fn of winListeners.get('resize') || []) fn({ type: 'resize' });
  flushFrame(2000);
  assert.equal(canvasEl.width / 2, 960, `Expected landscape logicalW=960, got ${canvasEl.width / 2}`);
  assert.equal(canvasEl.height / 2, 600, `Expected landscape logicalH=600, got ${canvasEl.height / 2}`);
  assert.equal(saveDepth, 0, `Desktop landscape frame leaked ctx.save() depth=${saveDepth}`);

  return `portrait 540×${portraitLogicalH} & desktop 960×600 simulated, onboarding + tap hint + drag throw verified, ${liveCounts.size} live IDs unique, saveDepth=0`;
});

console.log(`\nSummary: ${results.length - failed}/${results.length} checks passed.`);
if (failed > 0) {
  process.exit(1);
}
