import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const DIST_HTML = path.join(DIST_DIR, 'index.html');
const OUT_PATH = '/tmp/feed_the_hippo_standalone.html';

function isRemoteUrl(ref) {
  return /^(?:https?:)?\/\//i.test(ref.trim());
}

function resolveDistAsset(ref) {
  const cleanRef = ref.split('?')[0].split('#')[0];
  const rel = cleanRef.replace(/^\.?\//, '');
  const resolved = path.resolve(DIST_DIR, rel);
  assert.ok(
    resolved.startsWith(DIST_DIR + path.sep),
    `Asset path escapes dist/: ${ref}`,
  );
  assert.ok(fs.existsSync(resolved), `Missing referenced dist asset: ${ref} (${resolved})`);
  return { resolved, rel };
}

function escapeStyleClose(css) {
  return css.replace(/<\/style/gi, '<\\/style');
}

function escapeScriptClose(js) {
  return js.replace(/<\/script/gi, '<\\/script');
}

let html = fs.readFileSync(DIST_HTML, 'utf8');
const inlinedCss = [];
const inlinedJs = [];

// Inline local <link rel="stylesheet" href="..."> tags using callback replacement
// so special `$&`/`$'`/`$$` sequences in minified CSS are never interpreted.
html = html.replace(/<link\b([^>]*)>/gi, (match, attrs) => {
  const relMatch = attrs.match(/\brel\s*=\s*["']([^"']*)["']/i);
  if (!relMatch || !relMatch[1].toLowerCase().split(/\s+/).includes('stylesheet')) {
    return match;
  }
  const hrefMatch = attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i);
  if (!hrefMatch) return match;
  const href = hrefMatch[1];
  if (isRemoteUrl(href) || href.startsWith('data:')) return match;

  const { resolved, rel } = resolveDistAsset(href);
  const css = fs.readFileSync(resolved, 'utf8');
  inlinedCss.push(`${rel} (${Buffer.byteLength(css, 'utf8')} B)`);
  return `<style>\n${escapeStyleClose(css)}\n</style>`;
});

html = html.replace(
  /<script\b([^>]*)\bsrc\s*=\s*["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
  (match, before, src, after) => {
    const attrs = `${before} ${after}`;
    const typeMatch = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i);
    const isModule = typeMatch && typeMatch[1].toLowerCase() === 'module';
    if (!isModule) return match;
    if (isRemoteUrl(src) || src.startsWith('data:')) return match;

    const { resolved, rel } = resolveDistAsset(src);
    const js = fs.readFileSync(resolved, 'utf8');
    inlinedJs.push(`${rel} (${Buffer.byteLength(js, 'utf8')} B)`);
    return `<script type="module">\n${escapeScriptClose(js)}\n</script>`;
  },
);

assert.ok(inlinedCss.length > 0, 'Expected at least one local stylesheet to inline from dist/index.html');
assert.ok(inlinedJs.length > 0, 'Expected at least one local module script to inline from dist/index.html');

// Strip <style>...</style> and <script>...</script> bodies before checking document tags
// so JS template strings or CSS rules do not trigger false positives.
const htmlShell = html
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '<style></style>')
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '<script type="module"></script>');

// Allow self-contained inline data: URIs (e.g., inline SVG favicon) while asserting
// zero external or relative asset src=/href= references remain in document tags.
const remainingAssetAttrs = [];
for (const tagMatch of htmlShell.matchAll(/<[^!][^>]*>/g)) {
  const tag = tagMatch[0];
  for (const attrMatch of tag.matchAll(/\b(?:src|href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const val = (attrMatch[1] ?? attrMatch[2] ?? attrMatch[3] ?? '').trim();
    if (!/^data:/i.test(val)) {
      remainingAssetAttrs.push(tag);
      break;
    }
  }
}
assert.equal(
  remainingAssetAttrs.length,
  0,
  `External or relative asset src=/href= tag(s) remain in standalone HTML: ${remainingAssetAttrs.join(', ')}`,
);

fs.writeFileSync(OUT_PATH, html, 'utf8');
const stat = fs.statSync(OUT_PATH);
assert.ok(stat.size > 0, `Standalone bundle is empty: ${OUT_PATH}`);

console.log(`Bundled CSS: ${inlinedCss.join(', ')}`);
console.log(`Bundled JS : ${inlinedJs.join(', ')}`);
console.log(`Output     : ${OUT_PATH}`);
console.log(`Byte size  : ${stat.size} bytes (${(stat.size / 1024).toFixed(1)} KB)`);
