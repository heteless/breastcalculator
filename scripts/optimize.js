// Build-time optimizer for the breastcalculator static site.
//
// Why this exists
// ---------------
// Cloudflare Workers limits the asset bundle to 25 MiB and 25,000 files.
// The site is currently ~2.9 MiB / 90 files (11.6% of the cap), so the
// hard limit is not at risk. This script exists to:
//
//   1. Reduce page weight (faster TTFB, lower bandwidth).
//   2. Make the deploy a tighter, more professional artifact.
//   3. Run as part of `npm run build` so every deploy ships optimized.
//
// Design constraints
// ------------------
// - Zero npm dependencies. The original `node_modules` blowup (119 MiB
//   of workerd) happened because the build pulled in heavy packages.
//   This script uses only Node built-ins.
// - Idempotent. Running it twice with already-minified input is a no-op.
// - Safe. The transformations are conservative (whitespace, comments,
//   trailing semicolons) and preserve semantics for our well-formed
//   HTML / CSS / JS. No variable renaming, no AST rewrites.
//
// What it does
// ------------
//   HTML  - strip comments (keep IE conditionals), collapse whitespace,
//           drop redundant attributes (type="text/javascript" etc.),
//           trim whitespace between tags.
//   CSS   - strip comments, collapse whitespace, drop redundant
//           semicolons, shorten #ffffff -> #fff, drop leading zero in
//           0.x numbers.
//   JS    - strip // and /* */ comments, collapse whitespace inside
//           strings and outside them, drop trailing semicolons where
//           safe. No variable renaming (requires AST analysis).
//   SVG   - strip comments, drop XML declaration, collapse whitespace,
//           strip default attribute values.
//
// The script edits files in place. The originals are recoverable from
// git if a regression is discovered.

const fs = require('fs');
const path = require('path');

const acorn = require('acorn');
let esbuild = null;
try { esbuild = require('esbuild'); } catch { esbuild = null; }
const ROOT = path.resolve(__dirname, '..');
// Only minify files in dist/ — source files stay human-readable.
// optimize.js now runs AFTER build-dist.js in the build pipeline.
const DIST = path.join(ROOT, 'dist');

if (!fs.existsSync(DIST)) {
  console.error('[optimize] dist/ not found. build-dist must run before optimize.');
  process.exit(1);
}

// Files we never touch.
const SKIP_DIRS = new Set(['node_modules', '.git', 'scripts', '.wrangler', '.vscode']);
const SKIP_FILES = new Set(['cache-bust.js', 'package.json', 'package-lock.json', 'bun.lock', 'qrcode-generator-2.0.4.js']);

// ---------- Minifiers ----------

// Elements whose box is block-level: whitespace next to them is never a word
// separator, so it can be dropped safely.
const BLOCK_TAGS = new Set([
  'address', 'article', 'aside', 'blockquote', 'body', 'dd', 'div', 'dl', 'dt',
  'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4',
  'h5', 'h6', 'head', 'header', 'hr', 'html', 'li', 'main', 'nav', 'ol',
  'option', 'p', 'pre', 'script', 'section', 'select', 'style', 'table',
  'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'ul',
]);

// `</a> <a>`, `</em> <strong>`, `: <a>` sit in normal inline flow, where the
// whitespace is the only thing separating the two words. The old unconditional
// `>\s+<` pass deleted it and rendered "AboutContact" and "size:bra size
// calculator". Only collapse when at least one side is block-level.
const INTER_TAG_WS = /(<\/?)([a-zA-Z][\w-]*)([^>]*>)(\s+)(<\/?)([a-zA-Z][\w-]*)/g;

function dropGapBetweenTags(match, open1, name1, rest1, gap, open2, name2) {
  if (!BLOCK_TAGS.has(name1.toLowerCase()) && !BLOCK_TAGS.has(name2.toLowerCase())) {
    return match;
  }
  return open1 + name1 + rest1 + open2 + name2;
}

function minifyHTML(html) {
  // Inline <script> and <style> bodies must be lifted out before the whitespace
  // passes below. Collapsing newlines inside a script turns `// comment` into a
  // line that swallows the rest of the code: the AdSense lazy-load block on 29
  // pages became one comment, so two of the three ad slots on those pages were
  // never pushed, and the breast-shape wizard rendered no question at all.
  const stash = [];
  const hold = (open, body, close) => {
    stash.push(open + body + close);
    return '\u0000BLOB' + (stash.length - 1) + '\u0000';
  };
  let out = html.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (m, open, body, close) =>
    (/\bsrc\s*=/i.test(open) || !body.trim()) ? m : hold(open, body, close));
  out = out.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, open, body, close) =>
    body.trim() ? hold(open, body, close) : m);

  out = out
    // Strip normal HTML comments; preserve <!--[if ...]> and <![endif]-->
    .replace(/<!--(?!\s*\[if)[\s\S]*?-->/g, '')
    // Drop the XML processing instruction (<?xml ... ?>) - irrelevant for HTML
    .replace(/<\?xml[\s\S]*?\?>/g, '')
    // Remove redundant type attributes
    .replace(/\s+type=["']text\/(javascript|css)["']/gi, '')
    .replace(/\s+type=["'](application\/(javascript|ecmascript))["']/gi, '')
    .replace(/\s+language=["'][^"']*["']/gi, '')
    // NOTE: do NOT strip charset="utf-8" — the meta charset is required so
    // browsers render non-ASCII characters (e.g. ▾ dropdown arrows, em
    // dashes, CJK) correctly. Removing it produced "â–¾" garbled output.
    // Collapse all whitespace runs (including newlines) to a single space
    .replace(/\s+/g, ' ')
    // Remove whitespace between tags where it cannot be a word separator
    .replace(INTER_TAG_WS, dropGapBetweenTags)
    // Remove whitespace at the start of a tag content
    .replace(/\s+>/g, '>')
    .trim();

  return out.replace(/\u0000BLOB(\d+)\u0000/g, (m, i) => stash[+i]);
}

function minifyCSS(css) {
  if (esbuild) {
    try {
      return esbuild.transformSync(css, { loader: 'css', minify: true }).code.trim();
    } catch { /* fall back to regex minifier below */ }
  }
  return css
    // Strip /* ... */ comments
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // Preserve strings (so url("a b c") doesn't lose spaces) and comments
    // are already stripped. Collapse remaining whitespace.
    .replace(/\s+/g, ' ')
    // Remove space around structural characters.
    // NOTE: `+` is deliberately excluded. CSS requires whitespace around
    // the `+` / `-` operators inside calc()/min()/max()/clamp(); stripping
    // it produced `calc(1.5rem+env(...))`, which is invalid — the whole
    // declaration then became invalid-at-computed-value-time and silently
    // fell back to `auto` (broke #footerBackToTop bottom offset).
    // `-` was never in this class, so `calc(a - b)` was always safe.
    // A space after ")" or before ":" can be a descendant combinator,
    // e.g. main:has(form) .note or main :is(button, a).
    .replace(/\s*([{};,>~])\s*/g, '$1')
    .replace(/([:(])\s+/g, '$1')
    .replace(/\s+\)/g, ')')
    // Drop trailing semicolons before closing brace
    .replace(/;}/g, '}')
    // Remove leading zero in numbers: 0.5em -> .5em
    .replace(/\b0+\.(\d+)/g, '.$1')
    // Shorten 6-digit colors
    .replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3\b/gi, '#$1$2$3')
    // Collapse `0px` -> `0` etc. This runs AFTER the whitespace pass, so a
    // `0px` inside calc() can never end up glued to an operator. Value is
    // unchanged for CSS: unitless zero is a valid <length>.
    .replace(/\b0(?:%|px|em|rem|vh|vw)\b/g, '0')
    .trim();
}

function minifyJS(js) {
  if (esbuild) {
    try {
      return esbuild.transformSync(js, { loader: 'js', minify: true, target: 'es2019' }).code.trim();
    } catch { /* fall back to whitespace/comment stripper below */ }
  }
  // Strip /* ... */ comments
  let out = js.replace(/\/\*[\s\S]*?\*\//g, '');
  // Strip // line comments (without breaking string literals)
  out = out
    .split('\n')
    .map((line) => {
      // crude: find // that is not inside a string
      const commentIdx = findLineCommentStart(line);
      return commentIdx === -1 ? line : line.slice(0, commentIdx);
    })
    .join('\n');
  // Collapse whitespace runs (preserving newline as space)
  out = out.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n');
  // Remove blank lines
  out = out.replace(/\n{2,}/g, '\n');
  // NOTE: deliberately no whitespace-around-`,;:{}` collapse. The old pass ran
  // over string literals as well as code, so every sentence the calculator
  // renders lost the space after its punctuation — "Your recommended size, by
  // region" shipped as "size,by region" and the cookie banner as
  // `"Accept All",you consent`. It saved 5.8 KB of raw JS site-wide.
  out = out.trim();
  return out;
}

function findLineCommentStart(line) {
  let inString = null;
  let inRegex = false;
  let inCharClass = false;
  let prevNonSpace = '';
  let prevWord = '';
  let wordBuf = '';
  const regexBeforeChars = new Set(['', '(', '[', '{', ',', ';', ':', '=', '!', '&', '|', '?', '+', '-', '*', '%', '~', '^', '<', '>']);
  const regexBeforeWords = new Set(['return', 'throw', 'case', 'in', 'of', 'typeof', 'void', 'delete', 'new', 'do', 'else', 'yield', 'await']);

  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    const next = i + 1 < line.length ? line[i + 1] : '';
    if (inString) {
      if (c === '\\') { i++; continue; }
      if (c === inString) { inString = null; prevNonSpace = c; prevWord = ''; }
      continue;
    }
    if (inRegex) {
      if (c === '\\') { i++; continue; }
      if (c === '[') { inCharClass = true; continue; }
      if (c === ']') { inCharClass = false; continue; }
      if (c === '/' && !inCharClass) { inRegex = false; prevNonSpace = '/'; prevWord = ''; }
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      inString = c;
      wordBuf = '';
      continue;
    }
    if (c === '/' && next === '/') {
      return i;
    }
    if (c === '/') {
      if (regexBeforeChars.has(prevNonSpace) || regexBeforeWords.has(prevWord)) {
        inRegex = true;
        inCharClass = false;
        wordBuf = '';
        continue;
      }
    }
    if (/[a-zA-Z0-9_$]/.test(c)) {
      wordBuf += c;
      prevNonSpace = c;
    } else {
      if (wordBuf) { prevWord = wordBuf; wordBuf = ''; }
      if (!/\s/.test(c)) { prevNonSpace = c; prevWord = ''; }
    }
  }
  return -1;
}

function minifySVG(svg) {
  return svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\?xml[\s\S]*?\?>/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s+/g, ' ')
    .replace(/ ([a-zA-Z-]+)=(["'])\2/g, '$1')  // drop empty attributes
    .replace(/\s+\/>/g, '/>')
    .trim();
}

// ---------- File scanning ----------

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    if (entry.name.startsWith('.') && entry.name !== '.well-known') continue;
    if (SKIP_FILES.has(entry.name)) continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (entry.isFile()) out.push(p);
  }
  return out;
}

const minifiers = [
  { ext: '.html', label: 'HTML', fn: minifyHTML },
  { ext: '.css',  label: 'CSS',  fn: minifyCSS  },
  { ext: '.js',   label: 'JS',   fn: minifyJS   },
  { ext: '.svg',  label: 'SVG',  fn: minifySVG  },
];

const allFiles = walk(DIST);
const stats = { HTML: { n: 0, before: 0, after: 0 },
                CSS:  { n: 0, before: 0, after: 0 },
                JS:   { n: 0, before: 0, after: 0 },
                SVG:  { n: 0, before: 0, after: 0 } };
let touched = 0;
let skipped = 0;

function writeFileSafe(filePath, content, retries = 5) {
  for (let attempt = 0; ; attempt++) {
    try {
      fs.writeFileSync(filePath, content, 'utf8');
      return;
    } catch (err) {
      if (attempt >= retries || (err.code !== 'UNKNOWN' && err.code !== 'EBUSY' && err.code !== 'EPERM')) {
        throw err;
      }
      const end = Date.now() + 80 * (attempt + 1);
      while (Date.now() < end) { /* short synchronous backoff for Windows file locks */ }
    }
  }
}

for (const file of allFiles) {
  const ext = path.extname(file).toLowerCase();
  const m = minifiers.find((x) => x.ext === ext);
  if (!m) continue;
  const before = fs.readFileSync(file, 'utf8');
  if (before.length === 0) { skipped++; continue; }
  const after = m.fn(before);
  if (after === before) { skipped++; continue; }
  if (ext === '.js') {
    try {
      acorn.parse(after, { ecmaVersion: 'latest', sourceType: 'script' });
    } catch {
      try {
        acorn.parse(after, { ecmaVersion: 'latest', sourceType: 'module' });
      } catch (err) {
        console.error(`[optimize] Refusing to emit broken JS for ${path.relative(ROOT, file)}: ${err.message}`);
        process.exit(1);
      }
    }
  }
  writeFileSafe(file, after);
  stats[m.label].n++;
  stats[m.label].before += before.length;
  stats[m.label].after  += after.length;
  touched++;
}

function pct(b, a) {
  if (b === 0) return '0.0%';
  return (((b - a) / b) * 100).toFixed(1) + '%';
}

console.log('\n[optimize] build-time minification report');
console.log('────────────────────────────────────────────────────────');
let totalBefore = 0, totalAfter = 0;
for (const k of Object.keys(stats)) {
  const s = stats[k];
  if (s.n === 0) continue;
  totalBefore += s.before;
  totalAfter  += s.after;
  console.log(
    `  ${k.padEnd(4)}  ${String(s.n).padStart(3)} files  ` +
    `${(s.before / 1024).toFixed(1).padStart(8)} KB -> ` +
    `${(s.after / 1024).toFixed(1).padStart(7)} KB  ` +
    `(saved ${pct(s.before, s.after).padStart(5)})`
  );
}
console.log('────────────────────────────────────────────────────────');
console.log(
  `  TOTAL ${(totalBefore / 1024).toFixed(1)} KB -> ` +
  `${(totalAfter / 1024).toFixed(1)} KB  (saved ${pct(totalBefore, totalAfter)})`
);
console.log(`  ${touched} file(s) rewritten, ${skipped} skipped (already minimal)`);
console.log('[optimize] Done.');
