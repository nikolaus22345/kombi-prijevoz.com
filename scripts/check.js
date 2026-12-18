/* Provjera builda: svi interni linkovi postoje, naslovi i opisi su jedinstveni, svaka stranica ima jedan H1. */
const fs = require('fs'), path = require('path');
const DIST = path.join(__dirname, '..', 'dist');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : f === 'index.html' && files.push(p); } })(DIST);
const titles = new Map(), descs = new Map(); let bad = 0;
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8'), url = '/' + path.relative(DIST, path.dirname(f)).replace(/\\/g, '/') + (f === path.join(DIST, 'index.html') ? '' : '/');
  const t = (html.match(/<title>(.*?)<\/title>/) || [])[1], d = (html.match(/name="description" content="(.*?)"/) || [])[1];
  if (titles.has(t)) { console.log('isti naslov', url, titles.get(t)); bad++; } titles.set(t, url);
  if (descs.has(d)) { console.log('isti opis', url, descs.get(d)); bad++; } descs.set(d, url);
  const h1 = (html.match(/<h1/g) || []).length; if (h1 !== 1) { console.log('H1 ×' + h1, url); bad++; }
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const u = m[1]; if (u.startsWith('//')) continue;
    const target = path.join(DIST, u, u.endsWith('/') ? 'index.html' : '');
    if (!fs.existsSync(target)) { console.log('mrtav link', url, '→', u); bad++; }
  }
}
console.log(files.length + ' stranica provjereno, problema: ' + bad);
process.exit(bad ? 1 : 0);
