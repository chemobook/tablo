// Builds the published pages from the readable source _src/index.html:
// index.html (English, picks the browser's language) and one page per language (es/, pt/, de/, zh/, fil/, ru/)
// with that language's text already in the HTML, so search engines see it.
// Run from the repo root:  npm ci && npm run build
// It also stamps the offline cache version in sw.js from the built files, so a new build always reaches phones.
// Jekyll on GitHub Pages skips folders that start with "_", so _src/ is not published.
const fs = require('fs');
const vm = require('vm');
const { minify } = require('terser');
const CleanCSS = require('clean-css');

const ROOT = __dirname + '/..';
const SITE = 'https://chemobook.github.io/tablo/';
const LANGS = { es: ['es', 'es_ES'], pt: ['pt', 'pt_BR'], de: ['de', 'de_DE'], zh: ['zh-Hans', 'zh_CN'], fil: ['fil', 'fil_PH'], ru: ['ru', 'ru_RU'] };
const src = fs.readFileSync(__dirname + '/index.html', 'utf8');

// The translations, taken from the page's own script.
const a = src.indexOf('const T = {'), b = src.indexOf('\nconst q = ', a);
const T = vm.runInNewContext('(' + src.slice(a + 'const T = '.length, b).trim().replace(/;$/, '') + ')');

const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function localize(html, l) {
  const L = T[l], [code, locale] = LANGS[l], url = SITE + l + '/', title = 'TABLö — ' + L.sub;
  const set = (re, v) => { if (!re.test(html)) throw new Error('not found: ' + re); html = html.replace(re, v); };
  set(/<html lang="en">/, `<html lang="${code}" data-page="${l}">`);
  // Files (icons, manifest, sw.js) live one folder up.
  set(/<meta charset="utf-8">/, '<meta charset="utf-8">\n<base href="../">');
  set(/<title>[^<]*<\/title>/, `<title>${escHtml(title)}</title>`);
  set(/(<meta name="description" content=")[^"]*/, `$1${escHtml(L.desc)}`);
  set(/(<meta property="og:title" content=")[^"]*/, `$1${escHtml(title)}`);
  set(/(<meta property="og:description" content=")[^"]*/, `$1${escHtml(L.desc)}`);
  set(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
  set(/(<meta name="twitter:title" content=")[^"]*/, `$1${escHtml(title)}`);
  set(/(<meta name="twitter:description" content=")[^"]*/, `$1${escHtml(L.desc)}`);
  set(/<meta property="og:locale" content="en_US">/, `<meta property="og:locale" content="${locale}">`);
  set(new RegExp(`<meta property="og:locale:alternate" content="${locale}">`), '<meta property="og:locale:alternate" content="en_US">');
  set(/("url":")https:\/\/chemobook\.github\.io\/tablo\/(","description":")[^"]*/, `$1${url}$2${L.desc.replace(/"/g, '\\"')}`);
  // Visible text, placeholders and labels in this language.
  html = html.replace(/(<([a-z0-9]+)\b[^>]*\bdata-i="(\w+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, tag, k, text, close) => k in L ? open + escHtml(L[k]) + close : m);
  html = html.replace(/<[a-z]+\b[^>]*\bdata-(?:ph|aria)="\w+"[^>]*>/g, tag => tag
    .replace(/placeholder="[^"]*"([^>]*)data-ph="(\w+)"/, (m, mid, k) => `placeholder="${escHtml(L[k])}"${mid}data-ph="${k}"`)
    .replace(/aria-label="[^"]*"([^>]*)data-aria="(\w+)"/, (m, mid, k) => `aria-label="${escHtml(L[k])}"${mid}data-aria="${k}"`)
    .replace(/data-aria="(\w+)"([^>]*)aria-label="[^"]*"/, (m, k, mid) => `data-aria="${k}"${mid}aria-label="${escHtml(L[k])}"`));
  return html;
}

async function build(html) {
  const parts = [];
  const keep = s => `\u0000${parts.push(s) - 1}\u0000`;
  // Scripts: JSON-LD is compacted, JavaScript is minified (each script is self-contained, so its top-level names are shortened too).
  for (const [all, attrs, code] of [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]) {
    const out = /ld\+json/.test(attrs) ? JSON.stringify(JSON.parse(code))
      : (await minify(code, { ecma: 2018, toplevel: true, compress: { passes: 2 }, mangle: true, format: { comments: false } })).code;
    html = html.replace(all, keep(`<script${attrs}>${out}</script>`));
  }
  html = html.replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => keep(`<style>${new CleanCSS({ level: 2 }).minify(css).styles}</style>`));
  // Markup: drop comments and the whitespace between tags.
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\n\s*/g, ' ').trim();
  return html.replace(/\u0000(\d+)\u0000/g, (_, i) => parts[+i]) + '\n';
}

(async () => {
  const pages = { 'index.html': src };
  for (const l of Object.keys(LANGS)) pages[l + '/index.html'] = localize(src, l);
  for (const [file, html] of Object.entries(pages)) {
    const out = await build(html);
    fs.mkdirSync(require('path').dirname(ROOT + '/' + file), { recursive: true });
    fs.writeFileSync(ROOT + '/' + file, out);
    console.log(file, Buffer.byteLength(out), 'bytes');
  }
  // Sitemap with every language page and its alternates.
  const alts = [['en', ''], ...Object.entries(LANGS).map(([l, [code]]) => [code, l + '/']), ['x-default', '']]
    .map(([h, p]) => `    <xhtml:link rel="alternate" hreflang="${h}" href="${SITE}${p}"/>`).join('\n');
  const urls = ['', ...Object.keys(LANGS).map(l => l + '/')]
    .map(p => `  <url>\n    <loc>${SITE}${p}</loc>\n${alts}\n    <changefreq>monthly</changefreq>\n  </url>`).join('\n');
  fs.writeFileSync(ROOT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`);
  console.log('sitemap.xml', Object.keys(LANGS).length + 1, 'pages');

  // Cache version = hash of everything the service worker serves (pages, icons, manifest and sw.js itself).
  const swPath = ROOT + '/sw.js';
  const sw = fs.readFileSync(swPath, 'utf8');
  const VERSION = /const V = 'tablichka-[^']*';/;
  if (!VERSION.test(sw)) throw new Error('cache version line not found in sw.js');
  const h = require('crypto').createHash('sha256');
  h.update(sw.replace(VERSION, ''));
  const files = [...Object.keys(pages), ...[...sw.matchAll(/'\.\/([^']+\.[a-z]+)'/g)].map(m => m[1])];
  for (const f of [...new Set(files)].sort()) h.update(f + '\0').update(fs.readFileSync(ROOT + '/' + f));
  const v = 'tablichka-' + h.digest('hex').slice(0, 10);
  fs.writeFileSync(swPath, sw.replace(VERSION, `const V = '${v}';`));
  console.log('sw.js cache version', v);
})();
