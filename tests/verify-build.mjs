import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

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
];

const results = [];
let failed = 0;

function check(name, fn) {
  try {
    const detail = fn();
    results.push({ ok: true, name, detail });
    console.log(`PASS: ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    failed += 1;
    results.push({ ok: false, name, detail: err.message });
    console.error(`FAIL: ${name} — ${err.message}`);
  }
}

// 1. dist/index.html and dist/assets/ bundles
check('dist/index.html and non-empty JS/CSS bundles exist', () => {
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
check('All 13 HippoMood values exist in HippoRenderer.ts, locales.ts, and GameEngine.ts', () => {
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

// 3. All 12 ItemId values exist in ItemCatalog.ts and locales.ts
check('All 12 ItemId values exist in ItemCatalog.ts and locales.ts', () => {
  const catalog = read('src/items/ItemCatalog.ts');
  const locales = read('src/i18n/locales.ts');
  const missing = [];
  for (const id of ITEM_IDS) {
    const reCatalog = new RegExp(`['"]?\\b${id}\\b['"]?\\s*:`);
    if (!reCatalog.test(catalog)) missing.push(`ItemCatalog.ts missing key ${id}`);
    if (!locales.includes(id)) missing.push(`locales.ts missing ${id}`);
  }
  // Ensure ALL_ITEM_IDS references every item
  const allItemIdsMatch = catalog.match(/export const ALL_ITEM_IDS[^=]*=\s*\[([\s\S]*?)\]/);
  assert.ok(allItemIdsMatch, 'Could not find ALL_ITEM_IDS array in ItemCatalog.ts');
  for (const id of ITEM_IDS) {
    if (!allItemIdsMatch[1].includes(`'${id}'`)) {
      missing.push(`ALL_ITEM_IDS missing '${id}'`);
    }
  }
  assert.equal(missing.length, 0, missing.join('; '));
  return `${ITEM_IDS.length} items verified in ItemCatalog.ts, ALL_ITEM_IDS, and locales.ts`;
});

// 4. All 16 SfxKey values exist in SoundEngine.ts
check('All 16 SfxKey values exist in SoundEngine.ts', () => {
  const sound = read('src/audio/SoundEngine.ts');
  const missing = SFX_KEYS.filter((key) => !sound.includes(`'${key}'`));
  assert.equal(missing.length, 0, `SoundEngine.ts missing SFX keys: ${missing.join(', ')}`);
  return `${SFX_KEYS.length} SFX keys verified`;
});

// 5. Required DOM IDs appear in index.html or HudController.ts
check('Required DOM IDs exist in index.html or HudController.ts', () => {
  const html = read('index.html');
  const hud = read('src/ui/HudController.ts');
  const missing = [];
  for (const id of REQUIRED_DOM_IDS) {
    const inHtml = html.includes(`id="${id}"`) || html.includes(`id='${id}'`);
    const inHud =
      hud.includes(`id = '${id}'`) ||
      hud.includes(`id = "${id}"`) ||
      hud.includes(`id: '${id}'`) ||
      hud.includes(`id: "${id}"`) ||
      hud.includes(`id="${id}"`);
    if (!inHtml && !inHud) {
      missing.push(`#${id}`);
    }
  }
  assert.equal(missing.length, 0, `Missing DOM IDs: ${missing.join(', ')}`);
  return `${REQUIRED_DOM_IDS.length} DOM IDs verified`;
});

// 6. No external CDN links in index.html (and dist/index.html)
check('No external CDN links in index.html or dist/index.html', () => {
  for (const rel of ['index.html', 'dist/index.html']) {
    const html = read(rel);
    const badTagRe = /<(script|link)\b[^>]*\b(src|href)\s*=\s*["']https?:\/\/[^"']+["'][^>]*>/gi;
    const matches = html.match(badTagRe) || [];
    assert.equal(matches.length, 0, `${rel} contains external resource tag(s): ${matches.join(', ')}`);
  }
  return 'Zero external http/https script/link tags';
});

// 7. Pointer-events pass-through & feeding-tray overlap check in styles.css
check('#ui-root uses pointer-events: none and overlays do not block y=515 feeding trays', () => {
  const css = read('src/ui/styles.css');

  // Verify #ui-root has pointer-events: none
  const uiRootBlock = css.match(/#ui-root\s*\{([^}]*)\}/);
  assert.ok(uiRootBlock, 'Could not find #ui-root rule in styles.css');
  assert.match(uiRootBlock[1], /pointer-events\s*:\s*none\b/, '#ui-root must set pointer-events: none');

  // Verify .canvas-stage-overlay has pointer-events: none
  const overlayBlock = css.match(/\.canvas-stage-overlay\s*\{([^}]*)\}/);
  assert.ok(overlayBlock, 'Could not find .canvas-stage-overlay rule in styles.css');
  assert.match(overlayBlock[1], /pointer-events\s*:\s*none\b/, '.canvas-stage-overlay must set pointer-events: none');

  // Verify top bar & telop bar sit cleanly outside canvas via #app padding
  const appBlock = css.match(/#app\s*\{([^}]*)\}/);
  assert.ok(appBlock, 'Could not find #app rule in styles.css');
  assert.match(appBlock[1], /padding\s*:\s*var\(--top-bar-h\)\s+0\s+var\(--telop-bar-h\)/, '#app must reserve top/bottom padding for bars');

  const topBarBlock = css.match(/\.tv-top-bar\s*\{([^}]*)\}/);
  assert.ok(topBarBlock, 'Could not find .tv-top-bar rule');
  assert.match(topBarBlock[1], /pointer-events\s*:\s*none\b/, '.tv-top-bar should set pointer-events: none');

  const telopBlock = css.match(/\.tv-telop-bar\s*\{([^}]*)\}/);
  assert.ok(telopBlock, 'Could not find .tv-telop-bar rule');
  assert.match(telopBlock[1], /pointer-events\s*:\s*none\b/, '.tv-telop-bar should set pointer-events: none');

  // Check .umbrella-btn fixed px bottom offsets vs logical belt top (y=466) and tray center (y=515, h=92 => y=469..561)
  const BELT_TOP_Y = 466;
  const TRAY_TOP_Y = 515 - 92 / 2; // 469
  const TRAY_HIT_TOP_Y = TRAY_TOP_Y - 14; // 455
  const issues = [];

  // Parse base .umbrella-btn bottom value (accept % >= 24.5% or check fixed px across desktop widths)
  const umbBaseMatch = css.match(/\.umbrella-btn\s*\{([^}]*)\}/);
  assert.ok(umbBaseMatch, 'Could not find .umbrella-btn rule in styles.css');
  const pctMatch = umbBaseMatch[1].match(/bottom\s*:\s*(\d+(?:\.\d+)?)%/);
  const pxMatch = umbBaseMatch[1].match(/bottom\s*:\s*(\d+(?:\.\d+)?)px/);
  if (pctMatch) {
    const bottomPct = Number(pctMatch[1]);
    const logicalY = 600 * (1 - bottomPct / 100);
    if (logicalY > TRAY_HIT_TOP_Y) {
      issues.push(
        `desktop .umbrella-btn bottom:${bottomPct}% overlaps tray hitzone (logical y=${logicalY.toFixed(1)} > ${TRAY_HIT_TOP_Y})`
      );
    }
  } else if (pxMatch) {
    const bottomPx = Number(pxMatch[1]);
    for (const cw of [960, 1060]) {
      const ch = cw / 1.6;
      const logicalY = 600 - (bottomPx / ch) * 600;
      if (logicalY > TRAY_TOP_Y) {
        issues.push(
          `desktop .umbrella-btn bottom:${bottomPx}px overlaps tray top (logical y=${logicalY.toFixed(1)} > ${TRAY_TOP_Y}) at canvas width ${cw}px`
        );
      } else if (logicalY > BELT_TOP_Y) {
        issues.push(
          `desktop .umbrella-btn bottom:${bottomPx}px overlaps belt top (logical y=${logicalY.toFixed(1)} > ${BELT_TOP_Y}) at canvas width ${cw}px`
        );
      } else if (logicalY > TRAY_HIT_TOP_Y) {
        issues.push(
          `desktop .umbrella-btn bottom:${bottomPx}px overlaps tray hitzone (logical y=${logicalY.toFixed(1)} > ${TRAY_HIT_TOP_Y}) at canvas width ${cw}px`
        );
      }
    }
  } else {
    issues.push('.umbrella-btn is missing bottom declaration');
  }

  // Parse @media (max-width: 820px) .umbrella-btn bottom value
  const media820Idx = css.indexOf('@media (max-width: 820px)');
  if (media820Idx >= 0) {
    const mediaSlice = css.slice(media820Idx);
    const umbMobileMatch = mediaSlice.match(/\.umbrella-btn\s*\{([^}]*)\}/);
    if (umbMobileMatch) {
      const mobilePctMatch = umbMobileMatch[1].match(/bottom\s*:\s*(\d+(?:\.\d+)?)%/);
      const mobilePxMatch = umbMobileMatch[1].match(/bottom\s*:\s*(\d+(?:\.\d+)?)px/);
      if (mobilePctMatch) {
        const logicalY = 600 * (1 - Number(mobilePctMatch[1]) / 100);
        if (logicalY > TRAY_HIT_TOP_Y) {
          issues.push(`mobile .umbrella-btn bottom:${mobilePctMatch[1]}% overlaps tray hitzone (y=${logicalY.toFixed(1)})`);
        }
      } else if (mobilePxMatch) {
        const bottomPx = Number(mobilePxMatch[1]);
        for (const cw of [390, 600, 768, 808]) {
          const ch = cw / 1.6;
          const logicalY = 600 - (bottomPx / ch) * 600;
          if (logicalY > TRAY_TOP_Y) {
            issues.push(
              `mobile/tablet (@media <=820px) .umbrella-btn bottom:${bottomPx}px overlaps tray/y=515 (logical y=${logicalY.toFixed(1)} > ${TRAY_TOP_Y}) at canvas width ${cw}px`
            );
          } else if (logicalY > BELT_TOP_Y) {
            issues.push(
              `mobile/tablet (@media <=820px) .umbrella-btn bottom:${bottomPx}px overlaps belt top (logical y=${logicalY.toFixed(1)} > ${BELT_TOP_Y}) at canvas width ${cw}px`
            );
          }
        }
      }
    }
  }

  // Verify .sandbox-drawer caps height so it cannot spill onto bottom trays on mobile
  const sbBlocks = [...css.matchAll(/^\.sandbox-drawer\s*\{([^}]*)\}/gm)].map((m) => m[1]);
  assert.ok(sbBlocks.length > 0, 'Could not find .sandbox-drawer rule in styles.css');
  assert.ok(
    sbBlocks.some((b) => /max-height\s*:/.test(b) && /overflow-y\s*:\s*auto\b/.test(b)),
    '.sandbox-drawer should set max-height and overflow-y: auto'
  );

  assert.equal(issues.length, 0, issues.join(' | '));
  return 'pointer-events pass-through OK, .umbrella-btn clears y=455/466/515 at all widths, .sandbox-drawer bounded above trays';
});

console.log(`\nSummary: ${results.length - failed}/${results.length} checks passed.`);
if (failed > 0) {
  process.exit(1);
}
