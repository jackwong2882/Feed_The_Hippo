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
  // v3.0 Direction C slapstick comedy SFX
  'record_scratch',
  'crow_caw',
  'mega_gulp',
  'spit_gatling',
  'sneeze',
  'audience_laugh',
  'audience_gasp',
  'squeak_wipe',
  // v6.0 Commercial Retail Edition SFX
  'clapperboard',
  'achievement',
];

const CHAOS_PROP_IDS = [
  'watermelon_helmet',
  'head_bump_bandage',
  'glowing_phone_belly',
  'soot_snout',
];

const SCREEN_SPLAT_KINDS = [
  'seed_crack',
  'melon_juice',
  'sneeze_snot',
  'cabbage_leaf',
  'mud_blob',
];

const MICRO_EVENT_KINDS = [
  'plover_bird',
  'wind_gust',
  'closeup_frenzy',
];

const GAG_VOICE_EVENTS = [
  'tiny_seed',
  'diet_bonus',
  'mega_gulp',
  'overstuff_spit',
  'sneeze',
  'spicy_fire',
  'sour_pucker',
  'prank_hit',
  'tail_alert',
  'screen_dirty',
  'screen_clean',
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
  // Wave-7 v5.0 Costume Wardrobe IDs
  'btn-wardrobe',
  'wardrobe-modal',
  'btn-close-wardrobe',
  // Wave-8 v6.0 Pause/Settings & 2-Tab Collection Book IDs
  'btn-pause',
  'pause-modal',
  'btn-resume',
  'btn-pause-restart',
  'btn-pause-quit',
  'btn-toggle-bgm',
  'btn-toggle-sfx',
  'btn-toggle-voice',
  'btn-toggle-danmaku',
  'btn-tab-faces',
  'btn-tab-achievements',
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

// 3. All 12 ItemId values, all 26 SfxKey values, SoundEngine gag APIs, and 'water_splash' in GagEffects.ts
await check('3. All 12 ItemId values, 26 SfxKey values, SoundEngine gag APIs & water_splash FX verified', () => {
  const types = read('src/types.ts');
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
    if (!types.includes(`'${key}'`)) {
      missing.push(`types.ts missing SfxKey '${key}'`);
    }
    if (!sound.includes(`'${key}'`)) {
      missing.push(`SoundEngine.ts missing SFX '${key}'`);
    }
  }

  if (!/public\s+pauseBgmForGag\s*\(/.test(sound)) {
    missing.push('SoundEngine.ts missing public pauseBgmForGag()');
  }
  if (!/public\s+speakGagVoice\s*\(/.test(sound)) {
    missing.push('SoundEngine.ts missing public speakGagVoice()');
  }
  if (!sound.includes('speechSynthesis?.cancel()') && !sound.includes('speechSynthesis.cancel()')) {
    missing.push('SoundEngine.ts should cancel speechSynthesis in setMuted(true)');
  }
  if (!engine.includes('pauseBgmForGag(')) {
    missing.push('GameEngine.ts does not call pauseBgmForGag()');
  }
  if (!engine.includes('speakGagVoice(')) {
    missing.push('GameEngine.ts does not call speakGagVoice()');
  }

  if (!gag.includes("'water_splash'")) {
    missing.push("GagEffects.ts missing 'water_splash'");
  }
  if (!engine.includes("'water_splash'")) {
    missing.push("GameEngine.ts does not trigger 'water_splash'");
  }

  assert.equal(missing.length, 0, missing.join('; '));
  return `${ITEM_IDS.length} items, ${SFX_KEYS.length} SFX keys, pauseBgmForGag/speakGagVoice, ${NEW_UI_TEXT_KEYS.length} i18n keys & 'water_splash' verified`;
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

  assert.equal(idOccurrences.size, 36, `Expected exactly 36 unique DOM IDs, found ${idOccurrences.size}`);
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

// 7. Direction B features across HippoRenderer.ts & GameEngine.ts
await check('7. Direction B: eye-tracking, cheek-stuffing, 4 ChaosProps, snout stretch & toy hitboxes verified', () => {
  const types = read('src/types.ts');
  const hippo = read('src/hippo/HippoRenderer.ts');
  const engine = read('src/engine/GameEngine.ts');
  const missing = [];

  // Shared types & HippoRenderState optional fields
  for (const field of [
    'isTrackingPointer',
    'isScaredOfPointer',
    'stuffedItems',
    'cheekStuffLevel',
    'snoutStretchX',
    'snoutStretchY',
    'nostrilTwitch',
    'chaosProps',
  ]) {
    if (!types.includes(field)) missing.push(`types.ts missing field ${field}`);
    if (!hippo.includes(field)) missing.push(`HippoRenderer.ts missing ${field}`);
    if (!engine.includes(field)) missing.push(`GameEngine.ts missing ${field}`);
  }

  // All 4 ChaosPropId values
  for (const prop of CHAOS_PROP_IDS) {
    if (!types.includes(`'${prop}'`)) missing.push(`types.ts missing ChaosPropId '${prop}'`);
    if (!hippo.includes(`'${prop}'`)) missing.push(`HippoRenderer.ts missing ChaosPropId '${prop}'`);
    if (!engine.includes(`'${prop}'`)) missing.push(`GameEngine.ts missing ChaosPropId '${prop}'`);
  }

  // 3 new scaled hitbox helpers + action badge
  for (const fnName of ['getNostrilHitbox', 'getChinSlapZone', 'getPloverBirdHitbox']) {
    if (!new RegExp(`\\b${fnName}\\s*\\(`).test(hippo)) {
      missing.push(`HippoRenderer.ts missing method ${fnName}()`);
    }
    if (!engine.includes(`${fnName}(`)) {
      missing.push(`GameEngine.ts does not call ${fnName}()`);
    }
  }
  if (!hippo.includes('drawChinSlapActionBadge(')) {
    missing.push('HippoRenderer.ts missing drawChinSlapActionBadge()');
  }

  assert.equal(missing.length, 0, missing.join('; '));
  return `eye-tracking, cheek-stuffing, ${CHAOS_PROP_IDS.length} ChaosProps, snout stretch, nostril twitch & 3 hitboxes verified`;
});

// 8. Direction C features across GagEffects.ts, GameEngine.ts, HudController.ts, styles.css & locales.ts
await check('8. Direction C: 5 screen splatters, wipe/wind APIs, 3 micro-events, banners & getGagVoiceLine verified', () => {
  const types = read('src/types.ts');
  const gag = read('src/effects/GagEffects.ts');
  const engine = read('src/engine/GameEngine.ts');
  const hippo = read('src/hippo/HippoRenderer.ts');
  const hud = read('src/ui/HudController.ts');
  const css = read('src/ui/styles.css');
  const locales = read('src/i18n/locales.ts');
  const missing = [];

  for (const splat of SCREEN_SPLAT_KINDS) {
    if (!types.includes(`'${splat}'`)) missing.push(`types.ts missing ScreenSplatKind '${splat}'`);
    if (!gag.includes(`'${splat}'`)) missing.push(`GagEffects.ts missing ScreenSplatKind '${splat}'`);
    if (!engine.includes(`'${splat}'`)) missing.push(`GameEngine.ts does not trigger '${splat}'`);
  }

  for (const fnName of ['addScreenSplatter', 'wipeScreenAt', 'hasScreenMess', 'setWindEffect']) {
    if (!new RegExp(`public\\s+${fnName}\\s*\\(`).test(gag)) {
      missing.push(`GagEffects.ts missing public ${fnName}()`);
    }
    if (!engine.includes(`${fnName}(`)) {
      missing.push(`GameEngine.ts does not call ${fnName}()`);
    }
  }

  for (const ev of MICRO_EVENT_KINDS) {
    if (!types.includes(`'${ev}'`)) missing.push(`types.ts missing MicroEventKind '${ev}'`);
    if (!engine.includes(`'${ev}'`)) missing.push(`GameEngine.ts missing MicroEventKind '${ev}'`);
    if (!hud.includes(ev)) missing.push(`HudController.ts missing MicroEventKind '${ev}'`);
    if (!hippo.includes(`'${ev}'`)) missing.push(`HippoRenderer.ts missing MicroEventKind '${ev}'`);
  }

  for (const cls of ['micro-event-banner', 'screen-wipe-pill']) {
    if (!hud.includes(cls)) missing.push(`HudController.ts missing .${cls}`);
    if (!css.includes(`.${cls}`)) missing.push(`styles.css missing .${cls}`);
  }

  if (!/export\s+function\s+getGagVoiceLine\s*\(/.test(locales)) {
    missing.push('locales.ts missing exported getGagVoiceLine()');
  }
  if (!engine.includes('getGagVoiceLine(')) {
    missing.push('GameEngine.ts does not call getGagVoiceLine()');
  }
  for (const voiceEv of GAG_VOICE_EVENTS) {
    const occ = (locales.match(new RegExp(`\\b${voiceEv}\\s*:`, 'g')) || []).length;
    if (occ < 3) {
      missing.push(`locales.ts missing voice line '${voiceEv}' across zh/ja/en (found ${occ})`);
    }
  }

  assert.equal(missing.length, 0, missing.join('; '));
  return `${SCREEN_SPLAT_KINDS.length} splatters, wipe/wind APIs, ${MICRO_EVENT_KINDS.length} micro-events, banners & ${GAG_VOICE_EVENTS.length} trilingual voice lines verified`;
});

// 9. Mobile Anti-Double-Tap-Zoom & Pinch-Zoom Lockdown verification
await check('9. Mobile anti-double-tap-zoom CSS rules, main.ts listeners & no global touchend preventDefault', () => {
  const css = read('src/ui/styles.css');
  const mainTs = read('src/main.ts');
  const missing = [];

  // CSS: touch-action: none on html, body and stage/overlays
  const htmlBodyBlock = css.match(/html,\s*body\s*\{([^}]*)\}/);
  if (!htmlBodyBlock || !/touch-action\s*:\s*none\b/.test(htmlBodyBlock[1])) {
    missing.push('styles.css html, body must set touch-action: none');
  }
  for (const sel of ['#app', '#game-canvas', '#ui-root', '.canvas-stage-overlay']) {
    const escaped = sel.replace('.', '\\.');
    const matched = [...css.matchAll(new RegExp(`(?:^|[},\\s])${escaped}[^{]*\\{([^}]*)\\}`, 'gm'))]
      .some((m) => /touch-action\s*:\s*none\b/.test(m[1]));
    if (!matched) missing.push(`styles.css ${sel} must set touch-action: none`);
  }

  // CSS: touch-action: manipulation on buttons
  const buttonManipulation = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].some(
    (m) =>
      /\bbutton\b/.test(m[1]) &&
      /\.comic-btn\b/.test(m[1]) &&
      /\.umbrella-btn\b/.test(m[1]) &&
      /touch-action\s*:\s*manipulation\b/.test(m[2])
  );
  if (!buttonManipulation) {
    missing.push('styles.css buttons (.comic-btn, .umbrella-btn, button) must set touch-action: manipulation');
  }

  // CSS: touch-action: pan-y on scrollable modal lists
  for (const sel of ['.encyclopedia-grid', '.sandbox-drawer', '#how-to-play-modal .guide-grid']) {
    const matched = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].some(
      (m) => m[1].includes(sel) && /touch-action\s*:\s*pan-y\b/.test(m[2])
    );
    if (!matched) missing.push(`styles.css ${sel} must set touch-action: pan-y`);
  }

  // JS: main.ts anti-zoom listeners
  if (!mainTs.includes("'dblclick'") || !/dblclick[\s\S]{0,80}preventDefault\s*\(/.test(mainTs)) {
    missing.push('src/main.ts missing dblclick preventDefault listener');
  }
  if (!mainTs.includes("'gesturestart'") || !mainTs.includes('preventGestureZoom')) {
    missing.push('src/main.ts missing gesturestart zoom prevention listener');
  }
  if (!mainTs.includes("'gesturechange'") || !mainTs.includes("'gestureend'")) {
    missing.push('src/main.ts missing gesturechange/gestureend zoom prevention listeners');
  }
  if (!/'touchmove'[\s\S]{0,120}touches\.length\s*>\s*1[\s\S]{0,80}preventDefault\s*\(/.test(mainTs)) {
    missing.push('src/main.ts missing multi-touch touchmove preventDefault guard');
  }
  if (!/'wheel'[\s\S]{0,120}ctrlKey[\s\S]{0,80}preventDefault\s*\(/.test(mainTs)) {
    missing.push('src/main.ts missing ctrlKey wheel zoom guard');
  }

  // Verify NO global touchend preventDefault anywhere in src/ or index.html
  const srcFiles = [
    'index.html',
    'src/main.ts',
    'src/engine/GameEngine.ts',
    'src/ui/HudController.ts',
    'src/effects/GagEffects.ts',
    'src/hippo/HippoRenderer.ts',
    'src/audio/SoundEngine.ts',
  ];
  for (const rel of srcFiles) {
    const content = read(rel);
    if (/['"]touchend['"]/.test(content) && /preventDefault/.test(content)) {
      missing.push(`${rel} contains touchend listener with preventDefault (breaks fast button clicks!)`);
    }
  }

  assert.equal(missing.length, 0, missing.join('; '));
  return 'CSS touch-action (none/manipulation/pan-y) + main.ts dblclick/gesture/multi-touch guards OK, 0 global touchend preventDefault';
});

// 10. End-to-end runtime smoke test of compiled production bundle (portrait + landscape + onboarding + tap vs drag + anti-zoom)
await check('10. Runtime bundle simulation: portrait 540w, anti-zoom guards, guide onboarding, tap vs drag & zero canvas leaks', async () => {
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
  const docListeners = new Map();
  globalThis.document = {
    readyState: 'complete',
    body: bodyEl,
    head: new MockElement('head'),
    createElement: (tag) => (tag === 'canvas' ? new HTMLCanvasElement() : new MockElement(tag)),
    getElementById: (id) => findAll(bodyEl, (el) => el.id === id)[0] ?? null,
    querySelectorAll: () => [],
    addEventListener: (type, fn, opts) => {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push({ fn, opts });
    },
  };

  const assetsDir = path.join(ROOT, 'dist', 'assets');
  const jsFile = fs.readdirSync(assetsDir).find((f) => f.endsWith('.js'));
  await import(pathToFileURL(path.join(assetsDir, jsFile)).href);
  flushFrame(1000);
  assert.equal(saveDepth, 0, `Title frame leaked ctx.save() depth=${saveDepth}`);

  // Verify runtime mobile anti-zoom guards registered by src/main.ts
  assert.equal((docListeners.get('touchend') || []).length, 0, 'No global touchend listener should be registered');
  for (const evtName of ['dblclick', 'gesturestart', 'gesturechange', 'gestureend']) {
    const entries = docListeners.get(evtName) || [];
    assert.ok(entries.length >= 1, `Expected document listener for ${evtName}`);
    let prevented = false;
    for (const { fn, opts } of entries) {
      assert.equal(opts?.passive, false, `${evtName} listener must set { passive: false }`);
      fn({ type: evtName, preventDefault: () => { prevented = true; } });
    }
    assert.ok(prevented, `${evtName} listener must call preventDefault()`);
  }
  const touchMoveEntries = docListeners.get('touchmove') || [];
  assert.ok(touchMoveEntries.length >= 1, 'Expected document listener for touchmove');
  let singleTouchPrevented = false;
  let multiTouchPrevented = false;
  for (const { fn, opts } of touchMoveEntries) {
    assert.equal(opts?.passive, false, 'touchmove listener must set { passive: false }');
    fn({ type: 'touchmove', touches: [{ id: 1 }], preventDefault: () => { singleTouchPrevented = true; } });
    fn({ type: 'touchmove', touches: [{ id: 1 }, { id: 2 }], preventDefault: () => { multiTouchPrevented = true; } });
  }
  assert.equal(singleTouchPrevented, false, 'Single-touch touchmove must not be prevented globally');
  assert.equal(multiTouchPrevented, true, 'Multi-touch touchmove must call preventDefault()');

  const wheelEntries = docListeners.get('wheel') || [];
  assert.ok(wheelEntries.length >= 1, 'Expected document listener for wheel');
  let plainWheelPrevented = false;
  let ctrlWheelPrevented = false;
  for (const { fn, opts } of wheelEntries) {
    assert.equal(opts?.passive, false, 'wheel listener must set { passive: false }');
    fn({ type: 'wheel', ctrlKey: false, preventDefault: () => { plainWheelPrevented = true; } });
    fn({ type: 'wheel', ctrlKey: true, preventDefault: () => { ctrlWheelPrevented = true; } });
  }
  assert.equal(plainWheelPrevented, false, 'Plain wheel must not be prevented');
  assert.equal(ctrlWheelPrevented, true, 'ctrlKey wheel must call preventDefault()');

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

  // Advance past the 1.2s v6.0 Clapperboard intro before testing tray tap-vs-drag
  let simTs = 1000;
  for (let i = 0; i < 42; i++) {
    simTs += 32;
    flushFrame(simTs);
    assert.equal(saveDepth, 0, `Clapperboard intro frame ${i} leaked ctx.save() depth=${saveDepth}`);
  }

  // Tap without dragging on center tray (x=270, y=logicalH-86) -> must show tapNeedDragHint!
  const clientX = canvasRect.left + (270 / portraitLogicalW) * canvasRect.width;
  const clientY = canvasRect.top + ((portraitLogicalH - 86) / portraitLogicalH) * canvasRect.height;
  canvasEl.dispatchEvent({ type: 'pointerdown', clientX, clientY, pointerId: 1 });
  for (const fn of winListeners.get('pointerup') || []) {
    fn({ type: 'pointerup', clientX: clientX + 2, clientY: clientY - 3, pointerId: 1 });
  }
  fillTexts.length = 0;
  simTs += 32;
  flushFrame(simTs);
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
  simTs += 32;
  flushFrame(simTs);
  assert.ok(fillTexts.includes('🎯'), 'Dragging upward from tray must render bullseye reticle 🎯');
  for (const fn of winListeners.get('pointerup') || []) {
    fn({ type: 'pointerup', clientX, clientY: clientY - 190, pointerId: 2 });
  }
  for (let k = 1; k <= 20; k++) {
    simTs += 32;
    flushFrame(simTs);
    assert.equal(saveDepth, 0, `Gameplay flight frame ${k} leaked ctx.save() depth=${saveDepth}`);
  }

  // Enter Sandbox mode so #btn-capture-meme is mounted and verify all live DOM IDs have zero duplicates
  globalThis.document.getElementById('btn-menu').click();
  globalThis.document.getElementById('btn-pause-quit').click();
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
  simTs += 32;
  flushFrame(simTs);
  assert.equal(canvasEl.width / 2, 960, `Expected landscape logicalW=960, got ${canvasEl.width / 2}`);
  assert.equal(canvasEl.height / 2, 600, `Expected landscape logicalH=600, got ${canvasEl.height / 2}`);
  assert.equal(saveDepth, 0, `Desktop landscape frame leaked ctx.save() depth=${saveDepth}`);

  return `portrait 540×${portraitLogicalH} & desktop 960×600 simulated, onboarding + tap hint + drag throw verified, ${liveCounts.size} live IDs unique, saveDepth=0`;
});

const TANAKA_POSES = [
  'idle',
  'wig_burned',
  'sneeze_blown',
  'bonked',
  'mud_splashed',
  'cheering',
];

const INFLUENCER_POSES = [
  'idle',
  'phone_stolen',
  'seed_sniped',
  'bonked',
  'mud_splashed',
  'viral_hype',
];

const DIRECTOR_MISSION_KINDS = [
  'burn_tanaka_wig',
  'feed_influencer_phone',
  'stuff_cheek_gulp',
  'sneeze_blast_npc',
  'tiny_seed_rage',
  'pelt_bystander',
  'sour_lemon_face',
  'sparkle_dentist',
];

const NEW_GAG_VOICE_EVENTS = ['mission_new', 'mission_clear', 'npc_hit'];

// 11. Bystander Victim NPCs (Zookeeper Tanaka & Streamer 6K-Chan)
await check('11. Bystander Victim NPCs: BystanderRenderer exports, 6+6 poses, getHitboxes, balanced save/restore & GameEngine wiring', () => {
  const types = read('src/types.ts');
  const bystander = read('src/hippo/BystanderRenderer.ts');
  const hippo = read('src/hippo/HippoRenderer.ts');
  const engine = read('src/engine/GameEngine.ts');
  const missing = [];

  // Required exports
  if (!/export\s+interface\s+BystanderHitbox\b/.test(bystander)) {
    missing.push('BystanderRenderer.ts missing export interface BystanderHitbox');
  }
  if (!/export\s+class\s+BystanderRenderer\b/.test(bystander)) {
    missing.push('BystanderRenderer.ts missing export class BystanderRenderer');
  }
  if (!/\brenderBystanders\s*\(/.test(bystander)) {
    missing.push('BystanderRenderer.ts missing renderBystanders()');
  }
  if (!/\bgetHitboxes\s*\(/.test(bystander)) {
    missing.push('BystanderRenderer.ts missing getHitboxes()');
  }

  // All 6 TanakaPose & 6 InfluencerPose states in types.ts & BystanderRenderer.ts
  for (const pose of TANAKA_POSES) {
    if (!types.includes(`'${pose}'`)) missing.push(`types.ts missing TanakaPose '${pose}'`);
    if (!bystander.includes(`'${pose}'`)) missing.push(`BystanderRenderer.ts missing TanakaPose '${pose}'`);
  }
  for (const pose of INFLUENCER_POSES) {
    if (!types.includes(`'${pose}'`)) missing.push(`types.ts missing InfluencerPose '${pose}'`);
    if (!bystander.includes(`'${pose}'`)) missing.push(`BystanderRenderer.ts missing InfluencerPose '${pose}'`);
  }

  // Balanced ctx.save() / ctx.restore() accounting for guarded early-return restores
  const saves = (bystander.match(/\bctx\.save\s*\(/g) || []).length;
  const restores = (bystander.match(/\bctx\.restore\s*\(/g) || []).length;
  const earlyReturnRestores = (bystander.match(/ctx\.restore\s*\(\s*\)\s*;\s*\n\s*return\s*;/g) || []).length;
  assert.equal(
    saves,
    restores - earlyReturnRestores,
    `BystanderRenderer.ts has unbalanced ctx.save (${saves}) vs ctx.restore (${restores}, earlyReturnRestores=${earlyReturnRestores})`
  );

  // Uniform scale & anchor alignment checks
  assert.match(bystander, /inset\s*=\s*state\.isPortrait\s*\?\s*56\s*:\s*128\b/, 'BystanderRenderer.ts inset mismatch');
  assert.match(bystander, /scale\s*=\s*state\.isPortrait\s*\?\s*0\.8\s*:\s*0\.96\b/, 'BystanderRenderer.ts uniform scale mismatch');

  // Engine wiring: render, hit-test, railY sync, chain reactions & mobile polish tweaks
  if (!engine.includes('new BystanderRenderer()')) {
    missing.push('GameEngine.ts does not instantiate BystanderRenderer');
  }
  if (!engine.includes('this.bystanders.renderBystanders(')) {
    missing.push('GameEngine.ts does not call this.bystanders.renderBystanders()');
  }
  if (!engine.includes('this.bystanders.getHitboxes(')) {
    missing.push('GameEngine.ts does not call this.bystanders.getHitboxes()');
  }
  if (!hippo.includes('state.headY + 147 * charScale') || !engine.includes('this.headY + 147 * (this.isPortrait ? 0.86 : 1.0)')) {
    missing.push('railY formula mismatch between HippoRenderer.ts and GameEngine.ts');
  }
  for (const reactionPose of [
    'wig_burned',
    'phone_stolen',
    'sneeze_blown',
    'seed_sniped',
    'mud_splashed',
    'cheering',
    'viral_hype',
    'bonked',
  ]) {
    if (!engine.includes(`'${reactionPose}'`)) {
      missing.push(`GameEngine.ts missing NPC chain reaction '${reactionPose}'`);
    }
  }
  if (!/this\.phase\s*===\s*'title'\s*&&\s*this\.isPortrait[\s\S]{0,60}0\.39\b/.test(engine)) {
    missing.push('GameEngine.ts missing mobile title baseHeadY 0.39 polish');
  }
  if (!/this\.headY\s*-\s*\(this\.isPortrait\s*\?\s*48\s*:\s*36\)/.test(engine)) {
    missing.push('GameEngine.ts missing raised pond trap zone Y (48 : 36)');
  }
  if (!/leftX\s*=\s*this\.isPortrait\s*\?\s*64\s*:\s*115\b/.test(engine)) {
    missing.push('GameEngine.ts missing raised pond trap zone X (64 : 115)');
  }

  assert.equal(missing.length, 0, missing.join('; '));
  return `BystanderRenderer/BystanderHitbox OK, 6+6 poses, save/restore=${saves}/${restores} (${earlyReturnRestores} early-return), rendered & hit-tested in GameEngine`;
});

// 12. Director Kanpe Missions, Mobile Stack, CSS polish & v4.0 Runtime Simulation
await check('12. Director Kanpe Missions & Mobile Stack: 8 missions, trilingual copy, .kanpe-card/.stage-top-left-stack & runtime flow', async () => {
  const types = read('src/types.ts');
  const locales = read('src/i18n/locales.ts');
  const hud = read('src/ui/HudController.ts');
  const css = read('src/ui/styles.css');
  const engine = read('src/engine/GameEngine.ts');
  const missing = [];

  // A. All 8 DirectorMissionKind values across types.ts, locales.ts & GameEngine.ts
  for (const kind of DIRECTOR_MISSION_KINDS) {
    if (!types.includes(`'${kind}'`)) missing.push(`types.ts missing DirectorMissionKind '${kind}'`);
    const localeOcc = (locales.match(new RegExp(`\\b${kind}\\s*:`, 'g')) || []).length;
    if (localeOcc < 3) {
      missing.push(`locales.ts missing DirectorMissionKind '${kind}' across zh/ja/en (found ${localeOcc})`);
    }
    if (!engine.includes(`'${kind}'`)) missing.push(`GameEngine.ts missing DirectorMissionKind '${kind}'`);
  }

  // B. Exported i18n helpers & 3 new GagVoiceEvent lines
  for (const fnName of ['getDirectorMissionCopy', 'getBystanderSpeech', 'getDirectorCardTag']) {
    if (!new RegExp(`export\\s+function\\s+${fnName}\\s*\\(`).test(locales)) {
      missing.push(`locales.ts missing exported ${fnName}()`);
    }
  }
  if (!hud.includes('getDirectorMissionCopy(')) missing.push('HudController.ts missing getDirectorMissionCopy() call');
  for (const fnName of ['getDirectorMissionCopy(', 'getBystanderSpeech(', 'getDirectorCardTag(']) {
    if (!engine.includes(fnName)) missing.push(`GameEngine.ts missing ${fnName} call`);
  }
  for (const voiceEv of NEW_GAG_VOICE_EVENTS) {
    if (!locales.includes(`'${voiceEv}'`)) missing.push(`locales.ts missing GagVoiceEvent '${voiceEv}'`);
    const occ = (locales.match(new RegExp(`\\b${voiceEv}\\s*:`, 'g')) || []).length;
    if (occ < 3) {
      missing.push(`locales.ts missing voice line '${voiceEv}' across zh/ja/en (found ${occ})`);
    }
    if (!engine.includes(`'${voiceEv}'`)) missing.push(`GameEngine.ts missing voice trigger '${voiceEv}'`);
  }

  // C. .kanpe-card & .stage-top-left-stack in HudController.ts & styles.css
  for (const cls of ['kanpe-card', 'stage-top-left-stack']) {
    if (!hud.includes(cls)) missing.push(`HudController.ts missing .${cls}`);
    if (!css.includes(`.${cls}`)) missing.push(`styles.css missing .${cls}`);
  }
  if (
    !/stageTopLeftStack\.append\(\s*this\.kanpeCard,\s*this\.feverBanner,\s*this\.climaxBanner,\s*this\.microEventBanner,\s*this\.screenWipePill\s*\)/.test(
      hud
    )
  ) {
    missing.push('HudController.ts .stage-top-left-stack must wrap kanpeCard, feverBanner, climaxBanner, microEventBanner, screenWipePill');
  }

  // Balanced CSS braces across entire styles.css
  let braceDepth = 0;
  for (const ch of css) {
    if (ch === '{') braceDepth += 1;
    else if (ch === '}') {
      braceDepth -= 1;
      assert.ok(braceDepth >= 0, 'Unbalanced closing brace in styles.css');
    }
  }
  assert.equal(braceDepth, 0, `Unbalanced braces in styles.css (depth=${braceDepth})`);

  // Widened mobile .sandbox-drawer, tightened .title-goal-banner, .zookeeper-line 3 lines & .tv-wipe clearance
  const mobileMediaIdx = css.indexOf('@media (max-width: 820px), (max-aspect-ratio: 1/1)');
  assert.ok(mobileMediaIdx >= 0, 'Missing mobile @media block in styles.css');
  const mobileCss = css.slice(mobileMediaIdx);

  const mobileSbBlock = mobileCss.match(/\.sandbox-drawer\s*\{([^}]*)\}/);
  assert.ok(mobileSbBlock && /width\s*:\s*min\(\s*258px\s*,\s*68%\s*\)/.test(mobileSbBlock[1]), 'Mobile .sandbox-drawer must use width: min(258px, 68%)');

  const mobileStackBlock = mobileCss.match(/\.stage-top-left-stack\s*\{([^}]*)\}/);
  assert.ok(mobileStackBlock, 'Missing mobile .stage-top-left-stack rule');
  const maxWSub = mobileStackBlock[1].match(/max-width\s*:\s*calc\(\s*100%\s*-\s*(\d+)px\s*\)/);
  assert.ok(maxWSub && Number(maxWSub[1]) >= 138, 'Mobile .stage-top-left-stack must reserve >=138px for .tv-wipe');

  const mobileZookeeperBlock = mobileCss.match(/\.zookeeper-line\s*\{([^}]*)\}/);
  assert.ok(mobileZookeeperBlock && /-webkit-line-clamp\s*:\s*3\b/.test(mobileZookeeperBlock[1]), 'Mobile .zookeeper-line must use -webkit-line-clamp: 3');

  const mobileGoalBlock = mobileCss.match(/\.title-goal-banner\s*\{([^}]*)\}/);
  assert.ok(mobileGoalBlock && /padding\s*:\s*4px\s+9px\b/.test(mobileGoalBlock[1]), 'Mobile .title-goal-banner must tighten padding to 4px 9px');

  assert.equal(missing.length, 0, missing.join('; '));

  // D. Isolated runtime simulation of compiled production bundle confirming NPCs + bonk + Kanpe flow + saveDepth === 0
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
            if (saveDepth < 0) throw new Error('ctx.restore() underflow in v4 runtime sim!');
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

  const findAll = (root, pred, out = []) => {
    if (pred(root)) out.push(root);
    for (const c of root.children) findAll(c, pred, out);
    return out;
  };
  const hasClass = (el, cls) => el.className.split(/\s+/).includes(cls);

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

  let rafQueue = [];
  const flushFrame = (ts) => {
    const batch = rafQueue;
    rafQueue = [];
    for (const cb of batch) cb(ts);
  };

  const winListeners = new Map();
  const storage = new Map([['kaba_taro_guide_seen_v2', '1']]);
  let virtualNow = 1000;
  let nextTimerId = 1;
  const origPerformanceNow = globalThis.performance?.now?.bind(globalThis.performance);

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
  globalThis.setTimeout = () => nextTimerId++;
  globalThis.clearTimeout = noop;
  globalThis.performance = { now: () => virtualNow };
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

  try {
    const assetsDir = path.join(ROOT, 'dist', 'assets');
    const jsFile = fs.readdirSync(assetsDir).find((f) => f.endsWith('.js'));
    await import(`${pathToFileURL(path.join(assetsDir, jsFile)).href}?v4-check12`);

    // Verify top-left safe stack wraps all 4 stage banners/cards
    const stackEl = findAll(uiRootEl, (el) => hasClass(el, 'stage-top-left-stack'))[0];
    assert.ok(stackEl, 'Runtime DOM missing .stage-top-left-stack');
    for (const cls of ['kanpe-card', 'fever-banner', 'micro-event-banner', 'screen-wipe-pill']) {
      assert.ok(
        stackEl.children.some((c) => hasClass(c, cls)),
        `.stage-top-left-stack must directly contain .${cls}`
      );
    }
    const kanpeCard = stackEl.children.find((c) => hasClass(c, 'kanpe-card'));
    assert.ok(hasClass(kanpeCard, 'is-hidden'), '.kanpe-card must start hidden on title screen');

    // Start Variety Show (guide already seen)
    globalThis.document.getElementById('btn-start-variety').click();
    const portraitLogicalW = canvasEl.width / 2;
    const portraitLogicalH = canvasEl.height / 2;

    // Frame 1 confirms BystanderRenderer draws Influencer's live 6.0K badge on canvas
    fillTexts.length = 0;
    virtualNow += 32;
    flushFrame(virtualNow);
    assert.equal(saveDepth, 0, `Playing frame leaked ctx.save() depth=${saveDepth}`);
    assert.ok(
      fillTexts.includes('6.0K'),
      `Expected BystanderRenderer live badge '6.0K' during 'playing', got sample: ${fillTexts.slice(0, 12).join(', ')}`
    );

    // Advance past the 1.2s v6.0 Clapperboard intro before throwing onto Tanaka
    for (let i = 0; i < 40; i++) {
      virtualNow += 32;
      flushFrame(virtualNow);
      assert.equal(saveDepth, 0, `v4 Clapperboard intro frame ${i} leaked ctx.save() depth=${saveDepth}`);
    }

    // Toss center watermelon (slot 1, x=270) leftward onto Tanaka's hitbox (x=56) to verify bonk + speech bubble!
    const startClientX = canvasRect.left + (270 / portraitLogicalW) * canvasRect.width;
    const startClientY = canvasRect.top + ((portraitLogicalH - 86) / portraitLogicalH) * canvasRect.height;
    // With dy=-185 (upFrac=0.66), dx = (56-270)/1.15 ≈ -186 puts landing X at Tanaka (x=56)
    const endClientX = canvasRect.left + ((270 - 186) / portraitLogicalW) * canvasRect.width;
    const endClientY = startClientY - (185 / portraitLogicalH) * canvasRect.height;
    canvasEl.dispatchEvent({ type: 'pointerdown', clientX: startClientX, clientY: startClientY, pointerId: 9 });
    for (const fn of winListeners.get('pointermove') || []) {
      fn({ type: 'pointermove', clientX: endClientX, clientY: endClientY, pointerId: 9 });
    }
    for (const fn of winListeners.get('pointerup') || []) {
      fn({ type: 'pointerup', clientX: endClientX, clientY: endClientY, pointerId: 9 });
    }

    let tanakaBonkedSeen = false;
    let kanpeAppeared = false;
    let kanpeBadgeText = '';
    let kanpeInstructionText = '';
    let kanpeRewardText = '';
    let kanpeTimerText = '';

    // Advance 2.4s (75 frames × 32ms) past MISSION_INITIAL_COOLDOWN_SEC (1.8s)
    for (let k = 0; k < 75; k++) {
      fillTexts.length = 0;
      virtualNow += 32;
      flushFrame(virtualNow);
      assert.equal(saveDepth, 0, `v4 gameplay frame ${k} leaked ctx.save() depth=${saveDepth}`);
      if (fillTexts.some((t) => t.includes('誤中副車') || t.includes('邊個掟我呀'))) {
        tanakaBonkedSeen = true;
      }
      if (!kanpeAppeared && !kanpeCard.classList.contains('is-hidden')) {
        kanpeAppeared = true;
        kanpeBadgeText = findAll(kanpeCard, (el) => hasClass(el, 'kanpe-badge'))[0]?.textContent ?? '';
        kanpeInstructionText = findAll(kanpeCard, (el) => hasClass(el, 'kanpe-instruction'))[0]?.textContent ?? '';
        kanpeRewardText = findAll(kanpeCard, (el) => hasClass(el, 'kanpe-reward'))[0]?.textContent ?? '';
        kanpeTimerText = findAll(kanpeCard, (el) => hasClass(el, 'kanpe-timer'))[0]?.textContent ?? '';
      }
    }

    assert.ok(tanakaBonkedSeen, 'Throwing watermelon onto Tanaka (x=56) must trigger bonked reaction / speech bubble');
    assert.ok(kanpeAppeared, 'Director Kanpe card (.kanpe-card) must appear after 1.8s cooldown during playing');
    assert.ok(kanpeBadgeText.includes('🎬'), `Expected Kanpe badge to include 🎬, got '${kanpeBadgeText}'`);
    assert.ok(kanpeInstructionText.trim().length > 0, 'Kanpe card instruction text must be populated');
    assert.match(kanpeRewardText, /^\+\d+$/, `Expected Kanpe reward '+NNN', got '${kanpeRewardText}'`);
    assert.match(kanpeTimerText, /^\d+s$/, `Expected Kanpe timer 'NNs', got '${kanpeTimerText}'`);

    // Resize to desktop landscape (960×600) and verify clean NPC + Kanpe render
    viewW = 1280;
    viewH = 800;
    canvasRect = { left: 100, top: 80, width: 960, height: 600 };
    for (const fn of winListeners.get('resize') || []) fn({ type: 'resize' });
    fillTexts.length = 0;
    virtualNow += 32;
    flushFrame(virtualNow);
    assert.equal(saveDepth, 0, `v4 landscape frame leaked ctx.save() depth=${saveDepth}`);
    assert.ok(fillTexts.includes('6.0K'), 'Expected BystanderRenderer live badge on desktop landscape frame');

    return `8 Kanpe missions + 3 voice lines + .stage-top-left-stack/.kanpe-card + mobile polish + runtime NPC bonk & Kanpe (${kanpeRewardText}, ${kanpeTimerText}, saveDepth=0)`;
  } finally {
    if (origPerformanceNow) {
      globalThis.performance = { now: origPerformanceNow };
    }
  }
});

const COSTUME_IDS = [
  'none',
  'school_cap',
  'chonmage',
  'maid_headband',
  'gold_chain',
  'king_crown',
];

const EXPECTED_COSTUME_PRICES = {
  none: 0,
  school_cap: 250,
  chonmage: 450,
  maid_headband: 650,
  gold_chain: 900,
  king_crown: 1400,
};

const DANMAKU_CATEGORIES = [
  'idle_chat',
  'good_food',
  'tiny_seed',
  'wig_burned',
  'phone_stolen',
  'mega_gulp',
  'harisen_save',
  'sneeze_mess',
  'tail_mud',
  'mission_clear',
  'climax_fever',
];

const MVP_GAG_IDS = [
  'burn_tanaka_wig',
  'steal_influencer_phone',
  'tiny_seed_snipe',
  'harisen_air_save',
  'hamster_mega_gulp',
  'nostril_sneeze_blast',
  'overstuff_gatling',
  'collateral_bystander',
  'sparkle_heartthrob',
  'rookie_feeder',
];

const V5_VOICE_EVENTS = ['harisen_save', 'climax_rush', 'costume_equip'];

// 13. ShowtimeOverlayRenderer, Costumes, Danmaku & Stage 4 SP
await check('13. ShowtimeOverlayRenderer, 6 Costumes, 11 Danmaku pools, 10 MVP gags & Stage 4 SP verified', () => {
  const types = read('src/types.ts');
  const showtime = read('src/hippo/ShowtimeOverlayRenderer.ts');
  const locales = read('src/i18n/locales.ts');
  const hud = read('src/ui/HudController.ts');
  const engine = read('src/engine/GameEngine.ts');
  const stages = read('src/engine/stages.ts');
  const missing = [];

  // A. ShowtimeOverlayRenderer exports & methods
  if (!/export\s+const\s+COSTUME_PRICES\b/.test(showtime)) {
    missing.push('ShowtimeOverlayRenderer.ts missing export const COSTUME_PRICES');
  }
  if (!/export\s+const\s+ALL_COSTUME_IDS\b/.test(showtime)) {
    missing.push('ShowtimeOverlayRenderer.ts missing export const ALL_COSTUME_IDS');
  }
  if (!/export\s+class\s+ShowtimeOverlayRenderer\b/.test(showtime)) {
    missing.push('ShowtimeOverlayRenderer.ts missing export class ShowtimeOverlayRenderer');
  }
  for (const method of [
    'reset',
    'update',
    'spawnDanmaku',
    'renderSpotlightsAndDanmaku',
    'renderHippoCostume',
    'renderBouncedSmashRing',
  ]) {
    if (!new RegExp(`\\b${method}\\s*\\(`).test(showtime)) {
      missing.push(`ShowtimeOverlayRenderer.ts missing method ${method}()`);
    }
  }
  if (!showtime.includes('tail_propeller')) {
    missing.push("ShowtimeOverlayRenderer.ts must skip drawing costume on 'tail_propeller'");
  }
  if (!/LANES\s*=\s*\[\s*20\s*,\s*42\s*,\s*64\s*\]/.test(showtime)) {
    missing.push('ShowtimeOverlayRenderer.ts missing Danmaku lanes [20, 42, 64]');
  }
  if (!/MAX_DANMAKU\s*=\s*14\b/.test(showtime)) {
    missing.push('ShowtimeOverlayRenderer.ts missing MAX_DANMAKU = 14');
  }

  // Balanced ctx.save() / ctx.restore()
  const saves = (showtime.match(/\bctx\.save\s*\(/g) || []).length;
  const restores = (showtime.match(/\bctx\.restore\s*\(/g) || []).length;
  assert.equal(
    saves,
    restores,
    `ShowtimeOverlayRenderer.ts has unbalanced ctx.save (${saves}) vs ctx.restore (${restores})`
  );

  // B. All 6 CostumeIds across types.ts, ShowtimeOverlayRenderer.ts, locales.ts, HudController.ts & price table
  for (const id of COSTUME_IDS) {
    if (!types.includes(`'${id}'`)) missing.push(`types.ts missing CostumeId '${id}'`);
    if (!showtime.includes(`'${id}'`)) missing.push(`ShowtimeOverlayRenderer.ts missing CostumeId '${id}'`);
    if (!locales.includes(`'${id}'`)) missing.push(`locales.ts missing CostumeId '${id}'`);
    if (!hud.includes(`'${id}'`)) missing.push(`HudController.ts missing CostumeId '${id}'`);
    const price = EXPECTED_COSTUME_PRICES[id];
    if (!new RegExp(`\\b${id}\\s*:\\s*${price}\\b`).test(showtime)) {
      missing.push(`ShowtimeOverlayRenderer.ts COSTUME_PRICES.${id} should be ${price}`);
    }
  }

  // C. All 11 DanmakuCategory pools across types.ts, locales.ts (zh/ja/en) & GameEngine.ts
  for (const cat of DANMAKU_CATEGORIES) {
    if (!types.includes(`'${cat}'`)) missing.push(`types.ts missing DanmakuCategory '${cat}'`);
    const locOcc = (locales.match(new RegExp(`\\b${cat}\\s*:`, 'g')) || []).length;
    if (locOcc < 3) {
      missing.push(`locales.ts missing DanmakuCategory '${cat}' across zh/ja/en (found ${locOcc})`);
    }
    if (!engine.includes(`'${cat}'`)) missing.push(`GameEngine.ts missing DanmakuCategory '${cat}'`);
  }

  // D. All 10 MvpGagId titles across types.ts, locales.ts (zh/ja/en) & GameEngine.ts
  for (const gag of MVP_GAG_IDS) {
    if (!types.includes(`'${gag}'`)) missing.push(`types.ts missing MvpGagId '${gag}'`);
    const locOcc = (locales.match(new RegExp(`\\b${gag}\\s*:`, 'g')) || []).length;
    if (locOcc < 3) {
      missing.push(`locales.ts missing MvpGagId '${gag}' across zh/ja/en (found ${locOcc})`);
    }
    if (!engine.includes(`'${gag}'`)) missing.push(`GameEngine.ts missing MvpGagId '${gag}'`);
  }

  // E. Exported v5 i18n helpers & 3 new GagVoiceEvent lines
  for (const fnName of ['getAirSmashTag', 'getCostumeCatalog', 'getDanmakuComments', 'getMvpGagTitle']) {
    if (!new RegExp(`export\\s+function\\s+${fnName}\\s*\\(`).test(locales)) {
      missing.push(`locales.ts missing exported ${fnName}()`);
    }
  }
  for (const voiceEv of V5_VOICE_EVENTS) {
    if (!locales.includes(`'${voiceEv}'`)) missing.push(`locales.ts missing GagVoiceEvent '${voiceEv}'`);
    const locOcc = (locales.match(new RegExp(`\\b${voiceEv}\\s*:`, 'g')) || []).length;
    if (locOcc < 3) {
      missing.push(`locales.ts missing voice line '${voiceEv}' across zh/ja/en (found ${locOcc})`);
    }
    if (!engine.includes(`'${voiceEv}'`)) missing.push(`GameEngine.ts missing voice trigger '${voiceEv}'`);
  }

  // F. Stage 4 SP in src/engine/stages.ts (80s, targetScore: 8500)
  const stage4Match = stages.match(/stageNumber\s*:\s*4\b[\s\S]{0,220}?targetScore\s*:\s*8500\b/);
  if (!stage4Match || !/durationSec\s*:\s*80\b/.test(stage4Match[0])) {
    missing.push('src/engine/stages.ts missing Stage 4 SP (stageNumber: 4, durationSec: 80, targetScore: 8500)');
  }
  if (!locales.includes('最終回SP') || !locales.includes('FINALE SP')) {
    missing.push('src/i18n/locales.ts missing Stage 4 SP trilingual title');
  }

  assert.equal(missing.length, 0, missing.join('; '));
  return `ShowtimeOverlayRenderer save/restore=${saves}/${restores}, 6 costumes, 11 Danmaku pools, 10 MVP gags, 3 voice events & Stage 4 SP OK`;
});

// 14. Coins, Harisen Mid-Air Smash, Golden Climax & Post-Show MVP Runtime Sim
await check('14. Coins, Harisen smash, Golden Climax, Wardrobe UI & v5.0 runtime bundle simulation', async () => {
  const engine = read('src/engine/GameEngine.ts');
  const hud = read('src/ui/HudController.ts');
  const css = read('src/ui/styles.css');
  const missing = [];

  // A. Engine v5.0 mechanics
  for (const sym of [
    'awardCoins',
    'selectCostume',
    'nonSmashableUids',
    'isClimax',
    'peakRatingPct',
    'mvpGag',
    'hitstopTimer',
    'triggerHaptic',
    'renderHippoCostume',
    'renderSpotlightsAndDanmaku',
    'renderBouncedSmashRing',
    'harisen_air_save',
    'harisen_save',
  ]) {
    if (!engine.includes(sym)) missing.push(`GameEngine.ts missing '${sym}'`);
  }
  if (!/CLIMAX_WINDOW_SEC\s*=\s*12(?:\.0)?\b/.test(engine)) {
    missing.push('GameEngine.ts missing CLIMAX_WINDOW_SEC = 12');
  }
  if (!/this\.isClimax\s*\?\s*1\.5\s*:\s*1\b/.test(engine)) {
    missing.push('GameEngine.ts missing 1.5x Golden Climax score multiplier');
  }
  if (!/this\.isClimax\s*\?\s*1\.6\s*:\s*1(?:\.0)?\b/.test(engine)) {
    missing.push('GameEngine.ts missing 1.6x Golden Climax cooldown multiplier');
  }
  if (!/HITSTOP_DURATION_SEC\s*=\s*0\.045\b/.test(engine)) {
    missing.push('GameEngine.ts missing HITSTOP_DURATION_SEC = 0.045');
  }

  // B. HUD & CSS v5.0 controls
  for (const cls of ['.climax-banner', '.coins-badge', '.result-highlights-row']) {
    if (!css.includes(cls)) missing.push(`styles.css missing ${cls}`);
    if (!hud.includes(cls.slice(1))) missing.push(`HudController.ts missing ${cls}`);
  }
  if (!hud.includes('wardrobe-modal') || !css.includes('#wardrobe-modal')) {
    missing.push('Missing #wardrobe-modal in HudController.ts or styles.css');
  }
  const wardrobeGridBlock = css.match(/\.wardrobe-grid\s*\{([^}]*)\}/);
  if (
    !wardrobeGridBlock ||
    !/touch-action\s*:\s*pan-y\b/.test(wardrobeGridBlock[1]) ||
    !/overscroll-behavior\s*:\s*contain\b/.test(wardrobeGridBlock[1])
  ) {
    missing.push('styles.css .wardrobe-grid must declare touch-action: pan-y and overscroll-behavior: contain');
  }
  if (!/4\s*:\s*8500\b/.test(hud)) {
    missing.push('HudController.ts STAGE_THRESHOLDS missing 4: 8500');
  }
  if (!/stageNumber\s*<\s*4\b/.test(hud)) {
    missing.push('HudController.ts #btn-next-stage must remain enabled for stageNumber < 4');
  }
  if (!hud.includes("'SP'") || !hud.includes('stage-num-btn is-sp')) {
    missing.push('HudController.ts missing Stage 4 SP selector button');
  }

  assert.equal(missing.length, 0, missing.join('; '));

  // C. Isolated runtime simulation of compiled production bundle (Wardrobe, Coins, Stage 4 SP, Danmaku, Costume & Golden Climax)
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
            if (saveDepth < 0) throw new Error('ctx.restore() underflow in v5 runtime sim!');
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
      this.disabled = false;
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

  const findAll = (root, pred, out = []) => {
    if (pred(root)) out.push(root);
    for (const c of root.children) findAll(c, pred, out);
    return out;
  };
  const hasClass = (el, cls) => el.className.split(/\s+/).includes(cls);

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

  let rafQueue = [];
  const flushFrame = (ts) => {
    const batch = rafQueue;
    rafQueue = [];
    for (const cb of batch) cb(ts);
  };

  const winListeners = new Map();
  const storage = new Map([
    ['kaba_taro_guide_seen_v2', '1'],
    [
      'kaba_taro_save_v1',
      JSON.stringify({
        highScore: 4200,
        unlockedMoods: ['idle'],
        coins: 500,
        unlockedCostumes: ['none'],
        equippedCostume: 'none',
      }),
    ],
  ]);
  let virtualNow = 1000;
  let nextTimerId = 1;
  const origPerformanceNow = globalThis.performance?.now?.bind(globalThis.performance);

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
  globalThis.setTimeout = () => nextTimerId++;
  globalThis.clearTimeout = noop;
  globalThis.performance = { now: () => virtualNow };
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

  try {
    const assetsDir = path.join(ROOT, 'dist', 'assets');
    const jsFile = fs.readdirSync(assetsDir).find((f) => f.endsWith('.js'));
    await import(`${pathToFileURL(path.join(assetsDir, jsFile)).href}?v5-check14`);

    // 1. Coin wallet pill & Stage 4 SP button exist on title screen
    const coinsBadges = findAll(uiRootEl, (el) => hasClass(el, 'coins-badge'));
    assert.ok(coinsBadges.length >= 1, 'Runtime DOM missing .coins-badge');
    assert.ok(
      coinsBadges.some((el) => el.textContent.includes('500')),
      `Expected seeded coin wallet '500' in .coins-badge, got: ${coinsBadges.map((e) => e.textContent).join(', ')}`
    );

    const spBtn = findAll(uiRootEl, (el) => hasClass(el, 'stage-num-btn') && hasClass(el, 'is-sp'))[0];
    assert.ok(spBtn, 'Runtime DOM missing Stage 4 SP button (.stage-num-btn.is-sp)');
    const spLabel = findAll(spBtn, (el) => hasClass(el, 'stage-num-label'))[0];
    assert.equal(spLabel?.textContent ?? spBtn.textContent, 'SP', `Expected SP button label 'SP', got '${spLabel?.textContent ?? spBtn.textContent}'`);
    spBtn.click();

    // 2. Climax banner sits inside .stage-top-left-stack and starts hidden
    const stackEl = findAll(uiRootEl, (el) => hasClass(el, 'stage-top-left-stack'))[0];
    const climaxBanner = stackEl?.children.find((c) => hasClass(c, 'climax-banner'));
    assert.ok(climaxBanner, '.stage-top-left-stack must directly contain .climax-banner');
    assert.ok(hasClass(climaxBanner, 'is-hidden'), '.climax-banner must start hidden on title screen');

    // 3. Wardrobe modal opens, displays 6 costume cards, buys & equips school_cap (500 -> 250), and closes cleanly
    const openWardrobeBtn = globalThis.document.getElementById('btn-wardrobe');
    const wardrobeModal = globalThis.document.getElementById('wardrobe-modal');
    const closeWardrobeBtn = globalThis.document.getElementById('btn-close-wardrobe');
    assert.ok(openWardrobeBtn && wardrobeModal && closeWardrobeBtn, 'Wardrobe DOM elements missing');
    assert.ok(hasClass(wardrobeModal, 'is-hidden'), '#wardrobe-modal must start hidden');

    openWardrobeBtn.click();
    assert.ok(!hasClass(wardrobeModal, 'is-hidden'), 'Clicking #btn-wardrobe must open #wardrobe-modal');
    const cards = findAll(wardrobeModal, (el) => hasClass(el, 'costume-card'));
    assert.equal(cards.length, 6, `Expected 6 .costume-card entries in wardrobe modal, got ${cards.length}`);

    const schoolCapAction = findAll(cards[1], (el) => hasClass(el, 'wardrobe-action-btn'))[0];
    assert.ok(schoolCapAction && !schoolCapAction.disabled, 'school_cap button should be affordable with 500 coins');
    schoolCapAction.click();

    const saved = JSON.parse(storage.get('kaba_taro_save_v1'));
    assert.equal(saved.coins, 450, `Buying school_cap (250) from 500 + fashion_hippo (+200) should persist 450 coins, got ${saved.coins}`);
    assert.equal(saved.equippedCostume, 'school_cap', `Expected equippedCostume='school_cap', got '${saved.equippedCostume}'`);
    assert.ok(saved.unlockedCostumes.includes('school_cap'), 'unlockedCostumes must include school_cap');
    assert.ok(
      Array.isArray(saved.unlockedAchievements) && saved.unlockedAchievements.includes('fashion_hippo'),
      'Unlocking paid costume school_cap must unlock fashion_hippo achievement'
    );
    assert.ok(
      coinsBadges.some((el) => el.textContent.includes('450')),
      'Coin wallet badge must update to 450 after purchasing school_cap + fashion_hippo bonus'
    );
    const achToast = findAll(uiRootEl, (el) => hasClass(el, 'achievement-toast'))[0];
    assert.ok(achToast && !hasClass(achToast, 'is-hidden'), 'Unlocking fashion_hippo must display .achievement-toast');

    closeWardrobeBtn.click();
    assert.ok(hasClass(wardrobeModal, 'is-hidden'), 'Clicking #btn-close-wardrobe must hide #wardrobe-modal');

    // 4. Start Stage 4 SP Variety Show; verify ST.SP pill, Danmaku & school_cap rendering with saveDepth === 0
    globalThis.document.getElementById('btn-start-variety').click();
    const stagePill = findAll(uiRootEl, (el) => hasClass(el, 'hud-pill-stage'))[0];
    assert.ok(stagePill && stagePill.textContent.includes('SP'), `Expected stage pill to include 'SP', got '${stagePill?.textContent}'`);

    const danmakuZhIdle = [
      '卡巴太郎今日個眼神好殺',
      '開波未呀本大爺肚餓啦',
      '飼育員田中企咁近危險喎',
      '88888888 黃金時段開播！',
      '呢隻河馬戲好過黃金檔',
    ];
    let costumeTextSeen = false;
    let danmakuSeen = false;
    for (let k = 0; k < 70; k++) {
      fillTexts.length = 0;
      virtualNow += 50;
      flushFrame(virtualNow);
      assert.equal(saveDepth, 0, `v5 portrait frame ${k} leaked ctx.save() depth=${saveDepth}`);
      if (fillTexts.includes('かばたろう')) costumeTextSeen = true;
      if (fillTexts.some((t) => danmakuZhIdle.includes(t))) {
        danmakuSeen = true;
      }
    }
    assert.ok(costumeTextSeen, 'Equipped school_cap must render its かばたろう badge on canvas');
    assert.ok(danmakuSeen, 'Danmaku bullet comments must render on canvas during Stage 4 SP');

    // 5. Advance Stage 4 (80s) into final 12s, blocking tail-helicopter hazards with #btn-umbrella-shield so sim reaches Climax deterministically
    const umbrellaBtn = globalThis.document.getElementById('btn-umbrella-shield');
    assert.ok(umbrellaBtn, 'Runtime DOM missing #btn-umbrella-shield');
    let climaxSeen = false;
    let umbrellaBlocks = 0;
    for (let k = 0; k < 1500; k++) {
      virtualNow += 50;
      flushFrame(virtualNow);
      assert.equal(saveDepth, 0, `v5 climax sim frame ${k} leaked ctx.save() depth=${saveDepth}`);
      if (hasClass(umbrellaBtn, 'is-alert')) {
        umbrellaBtn.click();
        umbrellaBlocks += 1;
      }
      if (!hasClass(climaxBanner, 'is-hidden')) {
        climaxSeen = true;
        break;
      }
    }
    assert.ok(climaxSeen, '.climax-banner must appear in the final 12 seconds of Stage 4 SP');
    assert.ok(umbrellaBlocks >= 1, 'Expected Stage 4 SP sim to trigger and block at least 1 tail-helicopter hazard');

    // 6. Verify desktop landscape render with costume + climax spotlights + Danmaku
    viewW = 1280;
    viewH = 800;
    canvasRect = { left: 100, top: 80, width: 960, height: 600 };
    for (const fn of winListeners.get('resize') || []) fn({ type: 'resize' });
    virtualNow += 50;
    flushFrame(virtualNow);
    assert.equal(saveDepth, 0, `v5 landscape climax frame leaked ctx.save() depth=${saveDepth}`);

    // Confirm all 25 unique live IDs on title/sandbox not duplicated (quick check inside mounted DOM)
    const liveCounts = new Map();
    for (const el of findAll(bodyEl, (e) => Boolean(e.id))) {
      liveCounts.set(el.id, (liveCounts.get(el.id) ?? 0) + 1);
    }
    for (const [id, count] of liveCounts.entries()) {
      assert.equal(count, 1, `Duplicate live DOM ID #${id} mounted ${count} times`);
    }

    return `coins 500→450 (+200 fashion_hippo), school_cap equipped & rendered, Wardrobe open/close, Stage 4 SP, Danmaku & Golden Climax banner verified (saveDepth=0)`;
  } finally {
    if (origPerformanceNow) {
      globalThis.performance = { now: origPerformanceNow };
    }
  }
});

const ACHIEVEMENT_IDS = [
  'first_tiny_seed',
  'diet_miracle',
  'tanaka_bald',
  'influencer_99k',
  'hamster_gulp_4',
  'harisen_savior',
  'sneeze_typhoon',
  'squeaky_cleaner',
  'umbrella_master',
  'director_pet',
  'fashion_hippo',
  's_rank_legend',
];

// 15. Pause/Settings, Granular Audio, PWA Metadata, Clapperboard Intro, Mobile Danmaku & Contrast
await check('15. Pause/Settings, granular audio, PWA metadata, clapperboard intro, mobile Danmaku & contrast', () => {
  const sound = read('src/audio/SoundEngine.ts');
  const showtime = read('src/hippo/ShowtimeOverlayRenderer.ts');
  const html = read('index.html');
  const distHtml = read('dist/index.html');
  const css = read('src/ui/styles.css');
  const engine = read('src/engine/GameEngine.ts');
  const hippo = read('src/hippo/HippoRenderer.ts');
  const missing = [];

  // A. SoundEngine granular channels, climax tempo & 2 new SFX
  for (const fnName of [
    'setBgmEnabled',
    'isBgmEnabled',
    'setSfxEnabled',
    'isSfxEnabled',
    'setVoiceEnabled',
    'isVoiceEnabled',
    'setClimaxTempo',
  ]) {
    if (!new RegExp(`public\\s+${fnName}\\s*\\(`).test(sound)) {
      missing.push(`SoundEngine.ts missing public ${fnName}()`);
    }
  }
  if (!/1\.18/.test(sound)) {
    missing.push('SoundEngine.ts missing 1.18x climax tempo speedup');
  }
  for (const sfxFn of ['sfxClapperboard', 'sfxAchievement']) {
    if (!sound.includes(sfxFn)) missing.push(`SoundEngine.ts missing ${sfxFn}()`);
  }

  // B. ShowtimeOverlayRenderer portrait safe lanes, danmakuEnabled guard, renderClapperboardIntro & balanced saves
  if (!/PORTRAIT_DANMAKU_LANES\s*=\s*\[\s*110\s*,\s*131\s*,\s*152\s*\]/.test(showtime)) {
    missing.push('ShowtimeOverlayRenderer.ts missing portrait Danmaku safe lanes [110, 131, 152]');
  }
  if (!/state\.danmakuEnabled\s*!==\s*false/.test(showtime)) {
    missing.push('ShowtimeOverlayRenderer.ts missing state.danmakuEnabled !== false guard');
  }
  if (!/\brenderClapperboardIntro\s*\(/.test(showtime)) {
    missing.push('ShowtimeOverlayRenderer.ts missing renderClapperboardIntro()');
  }
  const stSaves = (showtime.match(/\bctx\.save\s*\(/g) || []).length;
  const stRestores = (showtime.match(/\bctx\.restore\s*\(/g) || []).length;
  assert.equal(stSaves, stRestores, `ShowtimeOverlayRenderer.ts unbalanced ctx.save (${stSaves}) vs ctx.restore (${stRestores})`);

  // C. PWA/mobile meta tags + inline data:application/manifest+json in index.html & dist/index.html
  for (const [label, doc] of [['index.html', html], ['dist/index.html', distHtml]]) {
    for (const metaName of [
      'theme-color',
      'apple-mobile-web-app-capable',
      'mobile-web-app-capable',
      'apple-mobile-web-app-status-bar-style',
      'apple-mobile-web-app-title',
    ]) {
      if (!new RegExp(`<meta[^>]+name=["']${metaName}["']`, 'i').test(doc)) {
        missing.push(`${label} missing <meta name="${metaName}">`);
      }
    }
    const manifestMatch = doc.match(/<link[^>]+rel=["']manifest["'][^>]+href=["'](data:application\/manifest\+json,[^"']+)["']/i);
    if (!manifestMatch) {
      missing.push(`${label} missing inline data:application/manifest+json link`);
    } else {
      const payload = manifestMatch[1].slice('data:application/manifest+json,'.length);
      const manifest = JSON.parse(decodeURIComponent(payload));
      if (manifest.display !== 'standalone') missing.push(`${label} manifest.display should be 'standalone'`);
      if (manifest.background_color !== '#fff6e0') missing.push(`${label} manifest.background_color should be '#fff6e0'`);
      if (manifest.theme_color !== '#ffd60a') missing.push(`${label} manifest.theme_color should be '#ffd60a'`);
    }
  }

  // D. Title overlay pass-through & WCAG high-contrast disabled wardrobe button
  const titleOverlayBlock = css.match(/\.title-overlay\s*\{([^}]*)\}/);
  if (!titleOverlayBlock || !/pointer-events\s*:\s*none\b/.test(titleOverlayBlock[1])) {
    missing.push('styles.css .title-overlay must set pointer-events: none');
  }
  for (const sel of ['.title-header-group', '.title-actions-dock']) {
    const escaped = sel.replace('.', '\\.');
    const blk = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
    if (!blk || !/pointer-events\s*:\s*auto\b/.test(blk[1])) {
      missing.push(`styles.css ${sel} must set pointer-events: auto`);
    }
  }
  const wardrobeDisabledOk = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].some(
    (m) =>
      m[1].includes('.wardrobe-action-btn:disabled') &&
      /#e4dccb/i.test(m[2]) &&
      /#262b38/i.test(m[2]) &&
      /opacity\s*:\s*1\b/.test(m[2])
  );
  if (!wardrobeDisabledOk) {
    missing.push('styles.css .wardrobe-action-btn:disabled must use high-contrast #262b38 on #e4dccb with opacity: 1');
  }

  // Balanced CSS braces & new pause/tab touch-action rules
  let braceDepth = 0;
  for (const ch of css) {
    if (ch === '{') braceDepth += 1;
    else if (ch === '}') {
      braceDepth -= 1;
      assert.ok(braceDepth >= 0, 'Unbalanced closing brace in styles.css');
    }
  }
  assert.equal(braceDepth, 0, `Unbalanced braces in styles.css (depth=${braceDepth})`);
  for (const sel of ['.pause-backdrop', '.setting-toggle-btn', '.collection-tab-btn', '.pause-action-btn', '.achievements-grid']) {
    if (!css.includes(sel)) missing.push(`styles.css missing ${sel}`);
  }

  // E. GameEngine visibilitychange, blur & Escape pause handlers + destroy cleanup
  if (!engine.includes("'visibilitychange'") || !engine.includes("removeEventListener('visibilitychange'")) {
    missing.push("GameEngine.ts missing 'visibilitychange' add/remove listener");
  }
  if (!engine.includes("'blur'") || !engine.includes("removeEventListener('blur'")) {
    missing.push("GameEngine.ts missing 'blur' add/remove listener");
  }
  if (!/e\.key\s*===\s*'Escape'\s*&&\s*this\.phase\s*===\s*'playing'/.test(engine)) {
    missing.push("GameEngine.ts missing Escape pause toggle during 'playing'");
  }

  // F. HippoRenderer desktop drawCravingBubble right-side flip
  if (!/!isPortrait\s*&&\s*state\.headX\s*<\s*370/.test(hippo)) {
    missing.push('HippoRenderer.ts drawCravingBubble missing desktop flip condition (!isPortrait && state.headX < 370)');
  }

  // G. v6.0 Visual Polish: zero double-emoji prefixes, crisp inline SVG #btn-pause, 108px fever pill & tab title sync
  const hud = read('src/ui/HudController.ts');
  if (hud.includes('🏆 ${retail.achievementToastPrefix}')) {
    missing.push('HudController.ts .achievement-toast must not double-prefix 🏆 before retail.achievementToastPrefix');
  }
  if (!/this\.feverLabelEl\.textContent\s*=\s*'FEVER'/.test(hud)) {
    missing.push("HudController.ts must set feverLabelEl.textContent = 'FEVER' (no duplicate 🔥)");
  }
  if (!hud.includes("labelMap[key].replace(/^[^\\p{L}\\p{N}]+\\s*/u, '')")) {
    missing.push('HudController.ts #pause-modal toggles must strip leading emoji from labelMap[key]');
  }
  if (!/key:\s*'sfxEnabled'[^\n]*icon:\s*'🔊'/.test(hud)) {
    missing.push("HudController.ts sfxEnabled toggle should use '🔊' icon");
  }
  if (!/pauseBtn\.innerHTML\s*=[\s\S]{0,160}<svg viewBox="0 0 24 24"/.test(hud)) {
    missing.push('HudController.ts #btn-pause must render a crisp inline 2-bar SVG icon');
  }
  if (!/this\.collectionTab\s*===\s*'faces'\s*\?\s*chrome\.encyclopediaTitle\s*:\s*retail\.tabAchievements/.test(hud)) {
    missing.push('HudController.ts updateCollectionHeaderCount must switch header title per active tab');
  }
  const feverPillBlock = css.match(/\.hud-fever-pill\s*\{([^}]*)\}/);
  if (!feverPillBlock || !/width\s*:\s*108px\b/.test(feverPillBlock[1])) {
    missing.push('styles.css .hud-fever-pill must set width: 108px');
  }

  assert.equal(missing.length, 0, missing.join('; '));
  return `granular audio + 1.18x tempo, [110,131,152] Danmaku + Clapperboard (${stSaves}/${stRestores}), PWA manifest, overlay pass-through, WCAG contrast, auto-pause, bubble flip & polish OK`;
});

// 16. Skill Fever Gauge, Stage Best Ranks, 12 Achievements & Title Toy Hippo Runtime Sim
await check('16. Skill Fever Gauge, Stage Best Ranks, 12 Achievements & Title Toy Hippo runtime sim', async () => {
  const types = read('src/types.ts');
  const locales = read('src/i18n/locales.ts');
  const engine = read('src/engine/GameEngine.ts');
  const hud = read('src/ui/HudController.ts');
  const css = read('src/ui/styles.css');
  const missing = [];

  // A. All 12 AchievementId values across types.ts, locales.ts & GameEngine.ts
  for (const id of ACHIEVEMENT_IDS) {
    if (!types.includes(`'${id}'`)) missing.push(`types.ts missing AchievementId '${id}'`);
    if (!locales.includes(`'${id}'`)) missing.push(`locales.ts missing AchievementId '${id}'`);
    if (!engine.includes(`'${id}'`)) missing.push(`GameEngine.ts missing AchievementId '${id}'`);
  }
  for (const fnName of ['getAchievementCatalog', 'getRetailUiCopy']) {
    if (!new RegExp(`export\\s+function\\s+${fnName}\\s*\\(`).test(locales)) {
      missing.push(`locales.ts missing exported ${fnName}()`);
    }
  }
  if (!/export\s+const\s+ALL_ACHIEVEMENT_IDS\b/.test(locales)) {
    missing.push('locales.ts missing exported ALL_ACHIEVEMENT_IDS');
  }
  for (const sym of ['stageBestRanks', 'feverGauge', 'unlockAchievement', 'chargeFeverGauge', 'activateFever']) {
    if (!engine.includes(sym)) missing.push(`GameEngine.ts missing '${sym}'`);
  }
  for (const sym of ['stageBestRanks', 'feverGauge', 'achievement-toast', 'btn-tab-faces', 'btn-tab-achievements', 'hud-fever-pill']) {
    if (!hud.includes(sym)) missing.push(`HudController.ts missing '${sym}'`);
  }
  for (const cls of ['.achievement-toast', '.hud-fever-pill', '.stage-rank-badge', '.achievement-card']) {
    if (!css.includes(cls)) missing.push(`styles.css missing '${cls}'`);
  }
  assert.equal(missing.length, 0, missing.join('; '));

  // B. Isolated runtime bundle simulation (v6.0 features end-to-end)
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
            if (saveDepth < 0) throw new Error('ctx.restore() underflow in v6 runtime sim!');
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

  const viewW = 390;
  const viewH = 844;
  const canvasRect = { left: 6, top: 80, width: 378, height: 704 };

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
      this.disabled = false;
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

  const findAll = (root, pred, out = []) => {
    if (pred(root)) out.push(root);
    for (const c of root.children) findAll(c, pred, out);
    return out;
  };
  const hasClass = (el, cls) => el.className.split(/\s+/).includes(cls);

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

  let rafQueue = [];
  const flushFrame = (ts) => {
    const batch = rafQueue;
    rafQueue = [];
    for (const cb of batch) cb(ts);
  };

  const winListeners = new Map();
  const docListeners = new Map();
  let docHidden = false;
  const storage = new Map([
    ['kaba_taro_guide_seen_v2', '1'],
    [
      'kaba_taro_save_v1',
      JSON.stringify({
        highScore: 6800,
        unlockedMoods: ['idle'],
        coins: 400,
        unlockedCostumes: ['none'],
        equippedCostume: 'none',
        stageBestRanks: { 1: 'S', 4: 'A' },
        unlockedAchievements: ['first_tiny_seed'],
        settings: {
          bgmEnabled: true,
          sfxEnabled: true,
          voiceEnabled: true,
          danmakuEnabled: true,
        },
      }),
    ],
  ]);
  let virtualNow = 1000;
  let nextTimerId = 1;
  const origPerformanceNow = globalThis.performance?.now?.bind(globalThis.performance);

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
  globalThis.setTimeout = () => nextTimerId++;
  globalThis.clearTimeout = noop;
  globalThis.performance = { now: () => virtualNow };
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
  const docObj = {
    readyState: 'complete',
    body: bodyEl,
    head: new MockElement('head'),
    createElement: (tag) => (tag === 'canvas' ? new HTMLCanvasElement() : new MockElement(tag)),
    getElementById: (id) => findAll(bodyEl, (el) => el.id === id)[0] ?? null,
    querySelectorAll: () => [],
    addEventListener: (type, fn) => {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    removeEventListener: noop,
  };
  Object.defineProperty(docObj, 'hidden', { get: () => docHidden, configurable: true });
  globalThis.document = docObj;

  try {
    const assetsDir = path.join(ROOT, 'dist', 'assets');
    const jsFile = fs.readdirSync(assetsDir).find((f) => f.endsWith('.js'));
    await import(`${pathToFileURL(path.join(assetsDir, jsFile)).href}?v6-check16`);

    // 1. Title screen renders cleanly with Stage Rank Badges ('S' on Stage 1, 'A' on Stage 4 SP)
    const portraitW = canvasEl.width / 2;
    const portraitH = canvasEl.height / 2;
    assert.equal(portraitW, 540, `Expected portrait logicalW=540, got ${portraitW}`);
    virtualNow += 16;
    flushFrame(virtualNow);
    assert.equal(saveDepth, 0, `v6 title frame leaked ctx.save() depth=${saveDepth}`);

    const stageBtns = findAll(uiRootEl, (el) => hasClass(el, 'stage-num-btn'));
    assert.equal(stageBtns.length, 4, `Expected 4 stage selector buttons, got ${stageBtns.length}`);
    const rank1 = findAll(stageBtns[0], (el) => hasClass(el, 'stage-rank-badge'))[0];
    const rank4 = findAll(stageBtns[3], (el) => hasClass(el, 'stage-rank-badge'))[0];
    assert.equal(rank1?.textContent, 'S', `Expected Stage 1 best rank badge 'S', got '${rank1?.textContent}'`);
    assert.equal(rank4?.textContent, 'A', `Expected Stage 4 SP best rank badge 'A', got '${rank4?.textContent}'`);

    // 2. Title screen interactive Toy Hippo: 2 left-nostril pokes trigger Giant Sneeze with zero side effects
    const titleHeadY = Math.round(portraitH * 0.39);
    const nostrilLogicalX = 217;
    const nostrilLogicalY = titleHeadY - 40;
    const pokeClientX = canvasRect.left + (nostrilLogicalX / portraitW) * canvasRect.width;
    const pokeClientY = canvasRect.top + (nostrilLogicalY / portraitH) * canvasRect.height;

    canvasEl.dispatchEvent({ type: 'pointerdown', clientX: pokeClientX, clientY: pokeClientY, pointerId: 21 });
    virtualNow += 32;
    flushFrame(virtualNow);
    assert.equal(saveDepth, 0, `v6 title poke 1 leaked ctx.save() depth=${saveDepth}`);

    fillTexts.length = 0;
    canvasEl.dispatchEvent({ type: 'pointerdown', clientX: pokeClientX, clientY: pokeClientY, pointerId: 22 });
    virtualNow += 32;
    flushFrame(virtualNow);
    assert.equal(saveDepth, 0, `v6 title sneeze frame leaked ctx.save() depth=${saveDepth}`);
    assert.ok(
      fillTexts.some((t) => t.includes('哈啾')),
      `Double-poking nostrils on Title screen must trigger Giant Sneeze pop ('哈啾!!'), got: ${fillTexts.slice(0, 12).join(', ')}`
    );
    const postPokeSave = JSON.parse(storage.get('kaba_taro_save_v1'));
    assert.equal(
      postPokeSave.unlockedAchievements.length,
      1,
      'Title screen nostril sneeze must NOT unlock sneeze_typhoon achievement'
    );

    // 3. 2-Tab Collection Book (#btn-encyclopedia -> #btn-tab-achievements renders 12 cards)
    globalThis.document.getElementById('btn-encyclopedia').click();
    const tabAch = globalThis.document.getElementById('btn-tab-achievements');
    const tabFaces = globalThis.document.getElementById('btn-tab-faces');
    assert.ok(tabAch && tabFaces, 'Collection tabs #btn-tab-faces / #btn-tab-achievements missing');
    tabAch.click();
    const achCards = findAll(bodyEl, (el) => hasClass(el, 'achievement-card'));
    assert.equal(achCards.length, 12, `Expected 12 .achievement-card items, got ${achCards.length}`);
    const unlockedCards = achCards.filter((c) => hasClass(c, 'is-unlocked'));
    assert.equal(unlockedCards.length, 1, `Expected 1 unlocked achievement card, got ${unlockedCards.length}`);
    globalThis.document.getElementById('btn-close-encyclopedia').click();

    // 4. Start Stage 1 -> Clapperboard intro plays ('ST.1' + 'ACTION!!') and clears cleanly into active play
    stageBtns[0].click();
    globalThis.document.getElementById('btn-start-variety').click();
    let clapperActionSeen = false;
    let clapperStageSeen = false;
    for (let i = 0; i < 42; i++) {
      fillTexts.length = 0;
      virtualNow += 32;
      flushFrame(virtualNow);
      assert.equal(saveDepth, 0, `v6 Stage 1 intro frame ${i} leaked ctx.save() depth=${saveDepth}`);
      if (fillTexts.includes('ACTION!!')) clapperActionSeen = true;
      if (fillTexts.includes('ST.1')) clapperStageSeen = true;
    }
    assert.ok(clapperStageSeen, "Stage 1 Clapperboard intro must render 'ST.1'");
    assert.ok(clapperActionSeen, "Stage 1 Clapperboard intro must stamp 'ACTION!!' at snap");

    // Verify intro cleared (subsequent frame no longer renders ACTION!!)
    fillTexts.length = 0;
    virtualNow += 32;
    flushFrame(virtualNow);
    assert.equal(saveDepth, 0, `v6 post-intro active frame leaked ctx.save() depth=${saveDepth}`);
    assert.ok(!fillTexts.includes('ACTION!!'), 'Clapperboard intro must clear into active play after 1.2s');

    // 5. Pause Modal (#btn-pause -> #pause-modal) & 4 Granular Settings Toggles persisted to localStorage
    const pauseBtn = globalThis.document.getElementById('btn-pause');
    const pauseModal = globalThis.document.getElementById('pause-modal');
    assert.ok(pauseBtn && pauseModal, '#btn-pause or #pause-modal missing');
    assert.ok(hasClass(pauseModal, 'is-hidden'), '#pause-modal must start hidden');
    pauseBtn.click();
    assert.ok(!hasClass(pauseModal, 'is-hidden'), 'Clicking #btn-pause must open #pause-modal');

    const toggleIds = [
      ['btn-toggle-bgm', 'bgmEnabled'],
      ['btn-toggle-sfx', 'sfxEnabled'],
      ['btn-toggle-voice', 'voiceEnabled'],
      ['btn-toggle-danmaku', 'danmakuEnabled'],
    ];
    for (const [id, key] of toggleIds) {
      const btn = globalThis.document.getElementById(id);
      assert.ok(btn, `Missing settings toggle #${id}`);
      btn.click();
      const s = JSON.parse(storage.get('kaba_taro_save_v1')).settings;
      assert.equal(s[key], false, `Clicking #${id} must persist settings.${key}=false`);
      assert.ok(hasClass(btn, 'is-off'), `Clicking #${id} must apply .is-off class`);
    }

    // Resume via #btn-resume
    globalThis.document.getElementById('btn-resume').click();
    assert.ok(hasClass(pauseModal, 'is-hidden'), 'Clicking #btn-resume must close #pause-modal');

    // 6. Auto-pause via visibilitychange & toggle pause via Escape key
    docHidden = true;
    for (const fn of docListeners.get('visibilitychange') || []) fn({ type: 'visibilitychange' });
    assert.ok(!hasClass(pauseModal, 'is-hidden'), 'visibilitychange (hidden=true) must auto-open #pause-modal');
    docHidden = false;
    for (const fn of winListeners.get('keydown') || []) fn({ type: 'keydown', key: 'Escape', preventDefault: noop });
    assert.ok(hasClass(pauseModal, 'is-hidden'), 'Pressing Escape while paused must resume & close #pause-modal');
    for (const fn of winListeners.get('keydown') || []) fn({ type: 'keydown', key: 'Escape', preventDefault: noop });
    assert.ok(!hasClass(pauseModal, 'is-hidden'), 'Pressing Escape while playing must pause & open #pause-modal');

    // Confirm zero duplicate live DOM IDs
    const liveCounts = new Map();
    for (const el of findAll(bodyEl, (e) => Boolean(e.id))) {
      liveCounts.set(el.id, (liveCounts.get(el.id) ?? 0) + 1);
    }
    for (const [id, count] of liveCounts.entries()) {
      assert.equal(count, 1, `Duplicate live DOM ID #${id} mounted ${count} times`);
    }

    return `12 achievements (1 unlocked), Stage ranks S/A, title nose sneeze, ST.1 Clapperboard ACTION!!, #pause-modal + 4 toggles, visibilitychange/Escape OK (${liveCounts.size} unique live IDs, saveDepth=0)`;
  } finally {
    if (origPerformanceNow) {
      globalThis.performance = { now: origPerformanceNow };
    }
  }
});

console.log(`\nSummary: ${results.length - failed}/${results.length} checks passed.`);
if (failed > 0) {
  process.exit(1);
}

