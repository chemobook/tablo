// Builds the published index.html from the readable source _src/index.html.
// Run from the repo root:  npm i --no-save terser clean-css && node _src/build.js
// Jekyll on GitHub Pages skips folders that start with "_", so _src/ is not published.
const fs = require('fs');
const { minify } = require('terser');
const CleanCSS = require('clean-css');

(async () => {
  let html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  const parts = [];
  const keep = s => `\u0000${parts.push(s) - 1}\u0000`;

  // Scripts: JSON-LD is compacted, JavaScript is minified (each script is self-contained, so its top-level names are shortened too).
  const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  for (const m of scripts) {
    const [all, attrs, code] = m;
    let out;
    if (/ld\+json/.test(attrs)) out = JSON.stringify(JSON.parse(code));
    else {
      const r = await minify(code, { ecma: 2018, toplevel: true, compress: { passes: 2 }, mangle: true, format: { comments: false } });
      out = r.code;
    }
    html = html.replace(all, keep(`<script${attrs}>${out}</script>`));
  }
  // Styles.
  html = html.replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => keep(`<style>${new CleanCSS({ level: 2 }).minify(css).styles}</style>`));
  // Markup: drop comments and the whitespace between tags.
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\n\s*/g, ' ').trim();
  html = html.replace(/\u0000(\d+)\u0000/g, (_, i) => parts[+i]);
  fs.writeFileSync(__dirname + '/../index.html', html + '\n');
  console.log('index.html', Buffer.byteLength(html), 'bytes');
})();
