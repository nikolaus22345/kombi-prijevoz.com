#!/usr/bin/env node
/* Gradi cijeli statički web u dist/: početna, usluge, cjenici, gradovi, selidbe, rute, sitemap.
   Bez ovisnosti: node scripts/build.js */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const KP = require('../src/pricing.js').KP;
const { icon, CARGO, SERVICES, HOME_FAQ } = require('../src/content.js');
const TOWNS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/towns.json'), 'utf8'));
const BY = Object.fromEntries(TOWNS.map(t => [t.slug, t]));

/* Redoslijed važnosti (veličina grada) za izbornike, footer i rute. */
const TOP = ['zagreb', 'split', 'rijeka', 'osijek', 'zadar', 'pula', 'slavonski-brod', 'karlovac', 'varazdin', 'sibenik', 'sisak', 'velika-gorica', 'vinkovci', 'dubrovnik', 'bjelovar', 'koprivnica', 'samobor', 'vukovar', 'cakovec', 'pozega', 'zapresic', 'virovitica', 'gospic', 'krapina', 'makarska', 'porec', 'rovinj', 'umag', 'kutina', 'nasice'].filter(s => BY[s]);
const HUBS = ['zagreb', 'split', 'rijeka', 'osijek', 'zadar', 'pula', 'slavonski-brod', 'karlovac', 'varazdin', 'sibenik', 'dubrovnik', 'cakovec'];
const FOOT_CITIES = ['zagreb', 'split', 'rijeka', 'osijek', 'zadar', 'varazdin', 'pula', 'karlovac', 'sisak', 'bjelovar', 'dubrovnik', 'vinkovci'];

/* ---------- pomoćne ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = n => n.toLocaleString('de-DE') + ' €';
const range = (a, b) => `${a.toLocaleString('de-DE')}–${b.toLocaleString('de-DE')} €`;
const dist = (a, b) => KP.hav(a, b);
const nearest = (t, n, pool = TOWNS) => pool.filter(x => x.slug !== t.slug).sort((x, y) => dist(t, x) - dist(t, y)).slice(0, n);
const rank = s => { const i = TOP.indexOf(s); return i < 0 ? 999 : i; };

/* ---------- rute ---------- */
const ROUTES = new Map(); // key "a-b" -> {a,b}
function addRoute(a, b) {
  if (a === b) return;
  const [x, y] = rank(a) <= rank(b) ? [a, b] : [b, a];
  const key = `${x}-${y}`;
  if (!ROUTES.has(key) && !ROUTES.has(`${y}-${x}`)) ROUTES.set(key, { a: BY[x], b: BY[y], key });
}
for (let i = 0; i < HUBS.length; i++) for (let j = i + 1; j < HUBS.length; j++) addRoute(HUBS[i], HUBS[j]);
for (const t of TOWNS) if (t.slug !== 'zagreb') addRoute('zagreb', t.slug);
for (const h of ['split', 'rijeka', 'osijek', 'zadar']) for (const n of nearest(BY[h], 6)) addRoute(h, n.slug);
const routeUrl = (a, b) => { const k1 = `${a.slug}-${b.slug}`, k2 = `${b.slug}-${a.slug}`; return ROUTES.has(k1) ? `/rute/${k1}/` : ROUTES.has(k2) ? `/rute/${k2}/` : null; };
const routesOf = t => [...ROUTES.values()].filter(r => r.a.slug === t.slug || r.b.slug === t.slug);

/* ---------- dijelovi stranice ---------- */
const LOGO = `<svg viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="8" fill="#2463eb"/><path d="M5.5 11.5h14.8v10.8H5.5z" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><path d="M20.3 14.3h3.7c.5 0 .9.2 1.2.6l2.6 3.4c.2.3.3.6.3.9v3.1h-7.8z" fill="#fff"/><path d="M22.1 16.1h1.6l1.6 2.2h-3.2z" fill="#2463eb"/><circle cx="10.5" cy="24.4" r="2.4" fill="#2463eb" stroke="#fff" stroke-width="1.9"/><circle cx="23.2" cy="24.4" r="2.4" fill="#2463eb" stroke="#fff" stroke-width="1.9"/></svg>`;
const CHEV = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function header() {
  const svc = SERVICES.slice(0, 9).map(s => `<a href="/${s.slug}/">${esc(s.name)}<span>${esc(s.short)}</span></a>`).join('');
  const langs = (SITE.languages || [{ code: 'HR', name: 'Hrvatski', url: '/' }]);
  const GLOBE = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.2 2.2 3 4.8 3 7.5s-.8 5.3-3 7.5c-2.2-2.2-3-4.8-3-7.5s.8-5.3 3-7.5z"/></svg>';
  return `<a class="skip" href="#main">Preskoči na sadržaj</a>
<header class="hdr">
  <div class="wrap hdr-in">
    <a class="logo" href="/" aria-label="${esc(SITE.name)}, početna stranica">${LOGO}<span>kombi<b>prijevoz</b></span></a>
    <nav class="nav" aria-label="Glavna navigacija">
      <a class="btn btn-outline btn-pill" href="/zatrazi-ponudu/">Zatražite ponudu</a>
      <div class="dd">
        <button type="button" class="nav-link" id="dd-btn" aria-expanded="false" aria-controls="dd-usluge">Usluge ${CHEV}</button>
        <div class="dd-panel" id="dd-usluge" hidden>${svc}<a href="/selidbe/">Selidbe po gradovima<span>Cijene selidbi u ${TOWNS.length} gradova</span></a><a href="/rute/">Rute i cijene<span>${ROUTES.size} relacija s cijenom</span></a><a href="/cijena/">Cjenik<span>Po km i po satu, bez “na upit”</span></a><a href="/usluge/">Sve usluge<span>Selidbe, vozila, međunarodno</span></a></div>
      </div>
      <a class="nav-link" href="/kako-radi/">Kako radi?</a>
      <a class="nav-link" href="/aktivni-upiti/">Aktivni upiti</a>
      <a class="nav-link" href="/prijava/">Prijava</a>
    </nav>
    <div class="hdr-right">
      <a class="btn btn-navy btn-sm" href="/za-prijevoznike/">Za prijevoznike</a>
      <div class="dd lang">
        <button type="button" class="lang-btn" id="lang-btn" aria-expanded="false" aria-controls="lang-panel" aria-label="Jezik: ${esc(langs[0].name)}">${GLOBE}<span>${esc(langs[0].code)}</span>${CHEV}</button>
        <div class="dd-panel lang-panel" id="lang-panel" hidden>${langs.map((l, i) => `<a href="${esc(l.url)}"${i === 0 ? ' aria-current="true"' : ''} hreflang="${esc(l.code.toLowerCase())}">${esc(l.name)}<span>${esc(l.code)}</span></a>`).join('')}</div>
      </div>
      <button type="button" class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="mnav" aria-label="Izbornik"><svg viewBox="0 0 26 26" aria-hidden="true"><path d="M4 7h18M4 13h18M4 19h18"/></svg></button>
    </div>
  </div>
  <nav class="mnav" id="mnav" hidden aria-label="Izbornik">
    <div class="wrap"><a href="/zatrazi-ponudu/">Zatražite ponudu</a><a href="/kako-radi/">Kako radi?</a><a href="/aktivni-upiti/">Aktivni upiti</a><a href="/prijava/">Prijava</a><a href="/za-prijevoznike/">Za prijevoznike</a><a href="/usluge/">Usluge</a><a href="/cijena/">Cjenik</a><a href="/selidbe/">Selidbe po gradovima</a><a href="/rute/">Rute</a><a href="/kombi-prijevoz/">Gradovi</a><a href="/kontakt/">Kontakt</a></div>
  </nav>
</header>`;
}

function footer() {
  const col = (h, items, more) => `<div class="foot-col"><h3>${h}</h3><ul>${items.map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}${more ? `<li><a class="more" href="${more[0]}">${more[1]} →</a></li>` : ''}</ul></div>`;
  const topRoutes = ['zagreb-split', 'zagreb-rijeka', 'zagreb-osijek', 'zagreb-zadar', 'zagreb-dubrovnik', 'zagreb-pula', 'zagreb-varazdin', 'split-dubrovnik', 'split-rijeka', 'rijeka-pula'].filter(k => ROUTES.has(k)).map(k => { const r = ROUTES.get(k); return [`/rute/${k}/`, `Kombi prijevoz ${r.a.name} – ${r.b.name}`]; });
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="foot-cols">
      ${col('Kombi prijevoz', FOOT_CITIES.map(s => [`/kombi-prijevoz/${s}/`, `Kombi prijevoz ${BY[s].name}`]), ['/kombi-prijevoz/', 'Svi gradovi'])}
      ${col('Selidbe', FOOT_CITIES.map(s => [`/selidbe/${s}/`, `Selidbe ${BY[s].name}`]), ['/selidbe/', 'Sve selidbe'])}
      ${col('Rute', topRoutes, ['/rute/', 'Sve rute'])}
      ${col('Usluge', SERVICES.slice(0, 11).map(s => [`/${s.slug}/`, s.name]), ['/usluge/', 'Sve usluge'])}
    </div>
    <div class="foot-mid">
      ${col('Cjenici', [['/cijena/', 'Cjenik kombi prijevoza'], ['/cijena-selidbe/', 'Cijena selidbe'], ['/kako-radi/', 'Kako radi povratna tura']])}
      ${col(esc(SITE.name), [['/zatrazi-ponudu/', 'Zatražite ponudu'], ['/kako-radi/', 'Kako radi?'], ['/aktivni-upiti/', 'Aktivni upiti'], ['/za-prijevoznike/', 'Za prijevoznike'], ['/prijava/', 'Prijava'], ['/kontakt/', 'Kontakt'], ['/uvjeti/', 'Opći uvjeti'], ['/privatnost/', 'Zaštita privatnosti']])}
      <div class="foot-brand"><a class="logo" href="/">${LOGO}<span>kombi<b>prijevoz</b></span></a><p>Kombi prijevoz i selidbe po cijeloj Hrvatskoj i Europi. Okvirnu cijenu vidite odmah, a potvrđenu dobivate prije polaska.</p>${SITE.phone ? `<p><a href="tel:${esc(SITE.phoneHref)}" style="color:#fff;font-weight:700;text-decoration:none">${esc(SITE.phone)}</a>${SITE.hours ? ` · ${esc(SITE.hours)}` : ''}</p>` : ''}${SITE.email ? `<p><a href="mailto:${esc(SITE.email)}" style="color:#fff">${esc(SITE.email)}</a></p>` : ''}</div>
    </div>
    <div class="foot-bottom"><span>© ${new Date().getFullYear()} ${esc(SITE.name)}${SITE.company ? ` · ${esc(SITE.company)}` : ''}</span><span>Sve cijene su okvirne i uključuju PDV.</span></div>
  </div>
</footer>
<div class="mbar">${SITE.phone ? `<a class="btn btn-outline" href="tel:${esc(SITE.phoneHref)}">Nazovi</a>` : ''}<a class="btn btn-blue" href="/zatrazi-ponudu/">Zatraži ponudu</a></div>`;
}

function crumbs(list) {
  return `<ol class="crumbs">${list.map(([u, t], i) => i === list.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ol>`;
}
function crumbsLd(list) {
  return { '@type': 'BreadcrumbList', itemListElement: list.map(([u, t], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: SITE.domain + u })) };
}
function faqHtml(items) {
  return `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
}
function faqLd(items) {
  return { '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
}

let CSS_HREF = '', JS_HREF = '';
function page({ url, title, desc, body, ld = [], noindex = false }) {
  const graph = [{ '@type': 'Organization', '@id': SITE.domain + '/#org', name: SITE.name, url: SITE.domain + '/', ...(SITE.phone ? { telephone: SITE.phone } : {}), ...(SITE.email ? { email: SITE.email } : {}) }, ...ld];
  return `<!doctype html>
<html lang="hr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE.domain}${url}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE.domain}${url}">
<meta property="og:locale" content="hr_HR">
<meta name="theme-color" content="#2463eb">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="${CSS_HREF}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
</head>
<body class="has-mbar">
${header()}
<main id="main">
${body}
</main>
${footer()}
<datalist id="mjesta">${TOWNS.map(t => `<option value="${esc(t.name)}">`).join('')}</datalist>
<script src="${JS_HREF}" defer></script>
</body>
</html>`;
}

/* Traka za upit: vrsta, od, do. Šalje na /zatrazi-ponudu/ i odmah pokazuje okvirnu cijenu. */
function quoteBar({ from = '', to = '', cargo = 'selidba', id = 'qb' } = {}) {
  const opts = CARGO.map(([v, t]) => `<option value="${v}"${v === cargo ? ' selected' : ''}>${esc(t)}</option>`).join('');
  return `<div class="qb-wrap">
  <form class="qb" id="${id}" action="/zatrazi-ponudu/" method="get" data-qb>
    <div class="qb-f"><label class="qb-l" for="${id}-v">Što prevozite</label><select class="qb-sel" id="${id}-v" name="vrsta">${opts}</select></div>
    <div class="qb-f"><label class="qb-l" for="${id}-od">Od</label><input class="qb-in" id="${id}-od" name="od" list="mjesta" autocomplete="off" placeholder="Grad ili mjesto" value="${esc(from)}"></div>
    <div class="qb-f"><label class="qb-l" for="${id}-do">Do</label><input class="qb-in" id="${id}-do" name="do" list="mjesta" autocomplete="off" placeholder="Grad ili mjesto" value="${esc(to)}"></div>
    <button class="qb-go" type="submit">Izračunaj cijenu ${ARROW}</button>
  </form>
  <div class="qb-est" data-est hidden></div>
  <div class="qb-info"><span class="it">${TICK}Okvirna cijena odmah</span><span class="it">${TICK}Upit je besplatan i bez obveze</span><span class="it">${TICK}Potvrđena cijena prije polaska</span></div>
</div>`;
}

function priceRowsFrom(t, dests) {
  return dests.map(d => {
    const km = KP.roadKm(t, d), p = KP.prices(km), u = routeUrl(t, d);
    const name = `${t.name} – ${d.name}`;
    return `<tr><th scope="row">${u ? `<a href="${u}">${esc(name)}</a>` : esc(name)}<small>${km} km · ${KP.duration(km)}</small></th><td class="num">od ${eur(p.part)}</td><td class="num">od ${eur(p.ret)}</td><td class="num hl">${range(p.full, p.fullHi)}</td><td class="num">${range(p.move, p.moveHi)}</td></tr>`;
  }).join('');
}
const PRICE_HEAD = '<thead><tr><th>Relacija</th><th class="num">Dio kombija</th><th class="num">Povratna tura</th><th class="num">Cijeli kombi</th><th class="num">Selidba s 2 radnika</th></tr></thead>';

function localTable(name) {
  const R = KP.RATES;
  return `<div class="table-wrap"><table class="t"><thead><tr><th>Lokalno${name ? ` – ${esc(name)}` : ''}</th><th class="num">Okvirna cijena</th></tr></thead><tbody>
<tr><th scope="row">Kombi s vozačem<small>najmanje 1 sat, vozač pomaže</small></th><td class="num hl">${R.hourly} €/h</td></tr>
<tr><th scope="row">Dodatni radnik<small>za nošenje i utovar</small></th><td class="num">${R.hourlyHelper} €/h</td></tr>
<tr><th scope="row">Jedan komad namještaja ili aparat</th><td class="num">40–70 €</td></tr>
<tr><th scope="row">Selidba garsonijere<small>do 30 m², 2 radnika</small></th><td class="num">120–180 €</td></tr>
<tr><th scope="row">Selidba stana 50–70 m²<small>2–3 radnika, 1 kombi</small></th><td class="num">250–400 €</td></tr>
<tr><th scope="row">Selidba kuće<small>više tura ili 2 kombija</small></th><td class="num">od 450 €</td></tr>
</tbody></table></div>`;
}

function stepsHtml() {
  return `<ol class="steps">
<li class="step"><span class="step-ico">${icon('form')}<i>1</i></span><h3 class="h3">Upišite relaciju</h3><p>Odaberite što prevozite, odakle i kamo. Okvirnu cijenu vidite odmah, bez čekanja na ponude.</p></li>
<li class="step"><span class="step-ico">${icon('check')}<i>2</i></span><h3 class="h3">Potvrdimo cijenu i termin</h3><p>Javimo se s potvrđenom cijenom i terminom. Ako kombi već vozi tu relaciju, dobivate cijenu povratne ture.</p></li>
<li class="step"><span class="step-ico">${icon('truck')}<i>3</i></span><h3 class="h3">Vozimo od vrata do vrata</h3><p>Vozač dolazi u dogovoreno vrijeme, pomaže kod utovara i dostavlja na adresu. Plaćate nakon prijevoza.</p></li>
</ol>`;
}

function tripsViz() {
  const box = cells => `<span class="van"><span class="van-box">${cells.map(c => `<span class="slot ${c}"></span>`).join('')}</span><span class="van-cab"></span></span>`;
  const back = cells => `<span class="van back"><span class="van-box">${cells.map(c => `<span class="slot ${c}"></span>`).join('')}</span><span class="van-cab"></span></span>`;
  return `<ul class="trips">
<li class="trip"><span class="trip-r">Polazak<b>Zagreb → Split</b></span>${box(['cargo', 'cargo', 'cargo', 'cargo', 'cargo', 'cargo', 'cargo', 'cargo'])}<p>Kombi vozi tuđu selidbu i <b>pun je</b>.</p></li>
<li class="trip win"><span class="trip-r">Povratak<b>Split → Zagreb</b></span>${back(['you', 'you', 'empty', 'empty', 'you', 'empty', 'empty', 'empty'])}<p>Vraća se <b>poluprazan</b>. Vaš teret popuni prazno mjesto, a plaćate <b>samo svoj dio</b>.</p></li>
</ul>
<ul class="key"><li><span class="slot cargo"></span>tuđi teret</li><li><span class="slot you"></span>vaš teret</li><li><span class="slot empty"></span>prazno mjesto</li></ul>`;
}

function ctaBand(h = 'Okvirna cijena za vašu relaciju u 10 sekundi', p = 'Upišite odakle i kamo, a mi potvrdimo cijenu i termin.') {
  return `<section class="band tight"><div class="wrap"><div class="cta-band"><div><h2>${esc(h)}</h2><p>${esc(p)}</p></div><div class="acts"><a class="btn btn-light" href="/zatrazi-ponudu/">Zatraži ponudu</a>${SITE.phone ? `<a class="btn btn-outline" href="tel:${esc(SITE.phoneHref)}">${esc(SITE.phone)}</a>` : ''}</div></div></div></section>`;
}

function goodsGrid(list = SERVICES.slice(0, 8)) {
  return `<div class="goods">${list.map(s => `<a class="good" href="/${s.slug}/">${icon(s.icon)}<h3 class="h3">${esc(s.name)}</h3><p>${esc(s.short)}</p><span class="from">${esc(s.from)}</span></a>`).join('')}</div>`;
}

function cityChips(list, kind = 'kombi-prijevoz') {
  return `<ul class="city-links">${list.map(t => `<li><a href="/${kind}/${t.slug}/">${esc(t.name)}${t.kmZg ? ` <span class="km">${t.kmZg} km</span>` : ''}</a></li>`).join('')}</ul>`;
}

function byCounty(kind) {
  const groups = {};
  for (const t of TOWNS) (groups[t.county] ||= []).push(t);
  return Object.keys(groups).sort((a, b) => a === 'Grad Zagreb' ? -1 : b === 'Grad Zagreb' ? 1 : a.localeCompare(b, 'hr')).map(c => `<div class="county"><h3>${esc(c)}${c === 'Grad Zagreb' ? '' : ' županija'}</h3>${cityChips(groups[c].sort((a, b) => a.name.localeCompare(b.name, 'hr')), kind)}</div>`).join('');
}

/* ---------- stranice ---------- */
const PAGES = [];
const add = (url, html, pri = 0.6) => PAGES.push({ url, html, pri });

function home() {
  const zg = BY.zagreb;
  const dests = ['split', 'rijeka', 'osijek', 'zadar', 'pula', 'dubrovnik', 'varazdin', 'sibenik'].map(s => BY[s]);
  const popular = [...ROUTES.values()].filter(r => HUBS.includes(r.a.slug) && HUBS.includes(r.b.slug)).sort((x, y) => rank(x.a.slug) + rank(x.b.slug) - rank(y.a.slug) - rank(y.b.slug)).slice(0, 18);
  const body = `
<section class="hero" aria-labelledby="hero-h"><div class="wrap hero-in">
  <h1 class="hero-h" id="hero-h">Kombi prijevoz i selidbe <span class="hl">s cijenom unaprijed</span></h1>
  <p class="hero-sub">Prevozimo namještaj, kutije, aparate i cijele selidbe po Hrvatskoj i Europi. Okvirnu cijenu vidite odmah, a potvrđenu dobivate prije polaska.</p>
  ${quoteBar()}
  <ul class="pills">
    <li>${icon('euro')}<span><b>Konkretne cijene.</b> Lokalno ${KP.RATES.hourly} €/h, između gradova po kilometru. Sve piše na stranici.</span></li>
    <li>${icon('truck')}<span><b>Povratne ture.</b> Kad kombi ionako vozi vaš smjer, plaćate do 35 % manje.</span></li>
    <li>${icon('shield')}<span><b>Osiguran teret.</b> Vozač pomaže kod utovara, teret je osiguran do vaših vrata.</span></li>
  </ul>
</div></section>

<section class="band" id="usluge"><div class="wrap">
  <div class="sec-head"><p class="eyebrow">Što prevozimo</p><h2 class="h2">Od jedne kutije do cijele kuće</h2><p class="lead">Odaberite uslugu i pogledajte cijene, primjere i što je uključeno.</p></div>
  ${goodsGrid()}
  <p style="text-align:center;margin-top:24px"><a href="/usluge/">Sve usluge (${SERVICES.length}) →</a></p>
</div></section>

<section class="band soft" id="cjenik"><div class="wrap">
  <div class="sec-head"><p class="eyebrow">Cjenik</p><h2 class="h2">Koliko košta kombi prijevoz iz Zagreba</h2><p class="lead">Okvirne cijene s PDV-om za najčešće relacije. Za ostale upišite mjesta u traku na vrhu.</p></div>
  <div class="table-wrap"><table class="t">${PRICE_HEAD}<tbody>${priceRowsFrom(zg, dests)}</tbody></table></div>
  <p class="note">Dio kombija: nekoliko kutija ili komad namještaja. Povratna tura: cijeli teret u kombiju koji se ionako vraća. Selidba uključuje 2 radnika za utovar i istovar. <a href="/cijena/">Cijeli cjenik →</a></p>
</div></section>

<section class="band" id="kako-radi"><div class="wrap">
  <div class="sec-head"><p class="eyebrow">Kako radi</p><h2 class="h2">Tri koraka do prijevoza</h2></div>
  ${stepsHtml()}
</div></section>

<section class="band soft" id="povratna-tura"><div class="wrap split">
  <div class="split-copy"><p class="eyebrow">Zašto je jeftinije</p><h2 class="h2">Povratna tura: plaćate samo svoj dio puta</h2><p>Kombi koji je dostavio selidbu iz Zagreba u Split vraća se prazan. Ako vaš teret ide istim smjerom, popunjava prazno mjesto, a vi ne plaćate cijelu vožnju.</p><p>Na najčešćim relacijama kombiji voze svakog tjedna, pa je i povratna tura česta.</p><p><a class="btn btn-blue" href="/kako-radi/">Kako radi povratna tura</a></p></div>
  <div>${tripsViz()}</div>
</div></section>

<section class="band" id="rute"><div class="wrap">
  <div class="sec-head"><p class="eyebrow">Popularne rute</p><h2 class="h2">Kombi prijevoz između gradova</h2></div>
  <ul class="route-chips">${popular.map(r => { const p = KP.prices(KP.roadKm(r.a, r.b)); return `<li><a href="/rute/${r.key}/">${esc(r.a.name)} – ${esc(r.b.name)} <small>od ${eur(p.part)}</small></a></li>`; }).join('')}</ul>
  <p style="text-align:center;margin-top:24px"><a href="/rute/">Sve rute (${ROUTES.size}) →</a></p>
</div></section>

<section class="band soft" id="gradovi"><div class="wrap">
  <div class="sec-head"><p class="eyebrow">Gradovi</p><h2 class="h2">Kombi prijevoz u vašem gradu</h2><p class="lead">Vozimo u svim ${TOWNS.length} gradova Hrvatske i okolnim mjestima.</p></div>
  ${cityChips(TOP.map(s => BY[s]))}
  <p style="margin-top:24px"><a href="/kombi-prijevoz/">Svi gradovi →</a></p>
</div></section>

<section class="band" id="cesta-pitanja"><div class="wrap">
  <div class="sec-head"><p class="eyebrow">Česta pitanja</p><h2 class="h2">Prije nego zatražite ponudu</h2></div>
  ${faqHtml(HOME_FAQ)}
</div></section>
${ctaBand()}`;
  add('/', page({ url: '/', title: `Kombi prijevoz i selidbe – cijena odmah | ${SITE.name}`, desc: `Kombi prijevoz i selidbe po Hrvatskoj: lokalno ${KP.RATES.hourly} €/h, između gradova od ${KP.RATES.partMin} €. Okvirna cijena odmah, povratne ture do 35 % jeftinije.`, body, ld: [{ '@type': 'WebSite', name: SITE.name, url: SITE.domain + '/' }, faqLd(HOME_FAQ)] }), 1.0);
}

function cityPage(t) {
  const url = `/kombi-prijevoz/${t.slug}/`;
  const near = nearest(t, 10);
  const hubs = HUBS.filter(h => h !== t.slug).map(h => BY[h]).sort((a, b) => KP.roadKm(t, a) - KP.roadKm(t, b));
  const dests = [...new Set([...(t.slug !== 'zagreb' ? [BY.zagreb] : []), ...hubs.slice(0, 7)])].slice(0, 8);
  const pz = t.slug !== 'zagreb' ? KP.prices(t.kmZg) : null;
  const myRoutes = routesOf(t).slice(0, 24);
  const cr = [['/', 'Početna'], ['/kombi-prijevoz/', 'Kombi prijevoz'], [url, t.name]];
  const nearest1 = dests[0], pn = KP.prices(KP.roadKm(t, nearest1));
  const faq = [
    [`Koliko košta kombi prijevoz u mjestu ${t.name}?`, `Kombi s vozačem stoji ${KP.RATES.hourly} € po satu, a dodatni radnik ${KP.RATES.hourlyHelper} € po satu. Jedan komad namještaja ili aparat preveze se za 40–70 €, a selidba stana od 50–70 m² stoji okvirno 250–400 €.`],
    [`Koliko košta prijevoz ${t.name} – ${nearest1.name}?`, `Udaljenost je oko ${pn.km} km. Dio kombija stoji od ${eur(pn.part)}, povratna tura od ${eur(pn.ret)}, a cijeli kombi ${range(pn.full, pn.fullHi)}.`],
    ...(pz ? [[`Koliko košta prijevoz od mjesta ${t.name} do Zagreba?`, `Do Zagreba je oko ${t.kmZg} km (${KP.duration(t.kmZg)} vožnje). Nekoliko kutija ili komad namještaja stoji od ${eur(pz.part)}, a cijeli kombi ${range(pz.full, pz.fullHi)}.`]] : []),
    ['Uključuje li cijena utovar i istovar?', 'Kod jednog komada i nekoliko kutija vozač pomaže bez doplate. Kod selidbe su uključena 2 radnika, a za više katova bez lifta dogovaramo doplatu unaprijed.'],
    [`Vozite li i u okolna mjesta?`, `Da. Osim u mjestu ${t.name} vozimo i u ${near.slice(0, 4).map(n => n.name).join(', ')} i sva ostala mjesta u okolici.`]
  ];
  const body = `
<section class="page-hero"><div class="wrap hero-in">
  ${crumbs(cr)}
  <h1 class="hero-h">Kombi prijevoz ${esc(t.name)}</h1>
  <p class="hero-sub">Selidbe, namještaj, aparati i kutije u mjestu ${esc(t.name)} i iz njega prema cijeloj Hrvatskoj. Lokalno ${KP.RATES.hourly} €/h${pz ? `, do Zagreba od ${eur(pz.part)}` : ''}.</p>
  ${quoteBar({ from: t.name, to: t.slug === 'zagreb' ? '' : 'Zagreb' })}
  <ul class="stats"><li><b>${KP.RATES.hourly} €/h</b>kombi s vozačem</li>${pz ? `<li><b>${t.kmZg} km</b>do Zagreba</li><li><b>od ${eur(pz.part)}</b>dio kombija do Zagreba</li>` : `<li><b>${ROUTES.size}</b>relacija s cijenom</li>`}<li><b>${esc(t.county)}</b>${t.county === 'Grad Zagreb' ? '' : 'županija'}</li></ul>
</div></section>

<section class="band"><div class="wrap">
  <div class="sec-head left"><h2 class="h2">Cijene kombi prijevoza: ${esc(t.name)} prema drugim gradovima</h2><p class="lead">Okvirne cijene s PDV-om. Klik na relaciju otvara detalje, trajanje i česta pitanja.</p></div>
  <div class="table-wrap"><table class="t">${PRICE_HEAD}<tbody>${priceRowsFrom(t, dests)}</tbody></table></div>
  <p class="note">Udaljenosti su cestovne i okvirne. Konačnu cijenu potvrđujemo prije polaska.</p>
</div></section>

<section class="band soft"><div class="wrap rgrid">
  <div class="rcard"><h2 class="h3">Lokalni prijevoz – ${esc(t.name)}</h2><p>Za prijevoz unutar mjesta i okolice plaćate po satu, od dolaska do istovara.</p>${localTable('')}</div>
  <div class="rcard"><h2 class="h3">Zašto kombi prijevoz preko nas</h2><ul class="ticks">
    <li><span><b>Cijena unaprijed.</b> Okvirnu cijenu vidite odmah, potvrđenu dobivate prije polaska.</span></li>
    <li><span><b>Povratna tura.</b> Ako kombi već vozi vaš smjer, plaćate do 35 % manje.</span></li>
    <li><span><b>Pomoć pri utovaru.</b> Vozač pomaže, za selidbe dolaze 2 radnika.</span></li>
    <li><span><b>Osiguran teret.</b> Deke, trake i osiguranje za vrijeme prijevoza.</span></li>
    <li><span><b>R1 račun.</b> Za tvrtke i obrtnike.</span></li>
  </ul><p><a class="btn btn-blue" href="/zatrazi-ponudu/?od=${encodeURIComponent(t.name)}">Zatraži ponudu</a> <a class="btn btn-outline" href="/selidbe/${t.slug}/">Selidbe ${esc(t.name)}</a></p></div>
</div></section>

<section class="band"><div class="wrap">
  <div class="sec-head left"><h2 class="h2">Što prevozimo</h2></div>
  ${goodsGrid(SERVICES.slice(0, 4))}
</div></section>

<section class="band soft"><div class="wrap">
  <div class="sec-head"><h2 class="h2">Česta pitanja</h2></div>
  ${faqHtml(faq)}
</div></section>

<section class="band"><div class="wrap rgrid">
  <div class="rcard"><h2 class="h3">Rute s polazištem ${esc(t.name)}</h2><ul class="route-chips left">${myRoutes.map(r => `<li><a href="/rute/${r.key}/">${esc(r.a.name)} – ${esc(r.b.name)}</a></li>`).join('')}</ul></div>
  <div class="rcard"><h2 class="h3">Kombi prijevoz u blizini</h2>${cityChips(near)}</div>
</div></section>
${ctaBand(`Trebate kombi prijevoz: ${t.name}?`)}`;
  add(url, page({ url, title: `Kombi prijevoz ${t.name} – ${KP.RATES.hourly} €/h${pz ? `, do Zagreba od ${pz.part} €` : ''} | ${SITE.name}`, desc: `Kombi prijevoz ${t.name}: lokalno ${KP.RATES.hourly} €/h, selidbe, namještaj i kutije.${pz ? ` Do Zagreba ${t.kmZg} km, dio kombija od ${pz.part} €.` : ''} Okvirna cijena odmah.`, body, ld: [crumbsLd(cr), faqLd(faq), { '@type': 'Service', serviceType: 'Kombi prijevoz', name: `Kombi prijevoz ${t.name}`, provider: { '@id': SITE.domain + '/#org' }, areaServed: { '@type': 'City', name: t.name } }] }), rank(t.slug) < 30 ? 0.8 : 0.6);
}

function movePage(t) {
  const url = `/selidbe/${t.slug}/`;
  const cr = [['/', 'Početna'], ['/selidbe/', 'Selidbe'], [url, t.name]];
  const pz = t.slug !== 'zagreb' ? KP.prices(t.kmZg) : null;
  const hubs = HUBS.filter(h => h !== t.slug).map(h => BY[h]).sort((a, b) => KP.roadKm(t, a) - KP.roadKm(t, b)).slice(0, 5);
  const sizes = [['Garsonijera', 'do 30 m²', 1, 120, 180], ['Jednosobni stan', '30–45 m²', 1, 180, 280], ['Dvosobni stan', '45–70 m²', 1.15, 250, 400], ['Trosobni stan', '70–95 m²', 1.5, 380, 600], ['Kuća', 'od 100 m²', 2, 550, 900]];
  const faq = [
    [`Koliko košta selidba u mjestu ${t.name}?`, `Selidba garsonijere stoji okvirno 120–180 €, dvosobnog stana 250–400 €, a kuće od 550 €. Cijena ovisi o količini stvari, katu i liftu.`],
    ...(pz ? [[`Koliko košta selidba ${t.name} – Zagreb?`, `Za dvosobni stan s jednim kombijem i 2 radnika okvirno ${range(r5(pz.move * 1.15), r5(pz.moveHi * 1.15))}. Udaljenost je oko ${t.kmZg} km.`]] : []),
    ['Koliko unaprijed rezervirati selidbu?', 'Najmanje tjedan dana, a krajem mjeseca i ljeti 2–3 tjedna. Hitne selidbe radimo kad ima slobodnih termina.'],
    ['Što je uključeno u cijenu?', 'Kombi, 2 radnika, deke, trake i osiguranje tereta. Rastavljanje namještaja i pakiranje naplaćuju se posebno ako ih trebate.']
  ];
  const body = `
<section class="page-hero"><div class="wrap hero-in">
  ${crumbs(cr)}
  <h1 class="hero-h">Selidbe ${esc(t.name)}</h1>
  <p class="hero-sub">Selidba stana, kuće ili ureda u mjestu ${esc(t.name)} i iz njega u cijelu Hrvatsku. Kombi, 2 radnika i osiguranje tereta, s cijenom prije početka.</p>
  ${quoteBar({ from: t.name, to: '', cargo: 'selidba' })}
</div></section>

<section class="band"><div class="wrap">
  <div class="sec-head left"><h2 class="h2">Cijena selidbe – ${esc(t.name)}</h2><p class="lead">Okvirne cijene s PDV-om za selidbu unutar mjesta i okolice${pz ? ' te do Zagreba' : ''}.</p></div>
  <div class="table-wrap"><table class="t"><thead><tr><th>Veličina</th><th class="num">Unutar mjesta</th>${pz ? '<th class="num">Do Zagreba</th>' : ''}</tr></thead><tbody>
  ${sizes.map(([n, m, k, lo, hi]) => `<tr><th scope="row">${n}<small>${m}</small></th><td class="num hl">${range(lo, hi)}</td>${pz ? `<td class="num">${range(r5(pz.move * k + lo * 0.4), r5(pz.moveHi * k + hi * 0.4))}</td>` : ''}</tr>`).join('')}
  </tbody></table></div>
  <p class="note">Cijena vrijedi za prizemlje ili stan s liftom. Bez lifta +5–10 € po katu za stan. <a href="/cijena-selidbe/">Kako računamo cijenu selidbe →</a></p>
</div></section>

<section class="band soft"><div class="wrap rgrid">
  <div class="rcard"><h2 class="h3">Što je uključeno</h2><ul class="ticks"><li><span><b>Kombi</b> do 3,5 t s dekama i trakama</span></li><li><span><b>2 radnika</b> za nošenje, utovar i istovar</span></li><li><span><b>Osiguranje tereta</b> za vrijeme prijevoza</span></li><li><span><b>Fiksna cijena</b> ako je popis stvari točan</span></li></ul></div>
  <div class="rcard"><h2 class="h3">Po potrebi</h2><ul class="ticks"><li><span>Rastavljanje i sastavljanje namještaja: 20–40 € po komadu</span></li><li><span>Kutije za selidbu: 2 € po komadu</span></li><li><span>Pakiranje: 25 € po satu po radniku</span></li><li><span>Odvoz starih stvari: od 60 €</span></li></ul></div>
</div></section>

${hubs.length ? `<section class="band"><div class="wrap"><div class="sec-head left"><h2 class="h2">Selidba ${esc(t.name)} prema većim gradovima</h2></div><div class="table-wrap"><table class="t">${PRICE_HEAD}<tbody>${priceRowsFrom(t, [...(pz ? [BY.zagreb] : []), ...hubs.filter(h => h.slug !== 'zagreb')].slice(0, 6))}</tbody></table></div></div></section>` : ''}

<section class="band soft"><div class="wrap"><div class="sec-head"><h2 class="h2">Česta pitanja o selidbi</h2></div>${faqHtml(faq)}</div></section>
<section class="band"><div class="wrap"><div class="sec-head left"><h2 class="h2">Selidbe u blizini</h2></div>${cityChips(nearest(t, 12), 'selidbe')}<p style="margin-top:20px"><a href="/kombi-prijevoz/${t.slug}/">Kombi prijevoz ${esc(t.name)} →</a></p></div></section>
${ctaBand(`Selidba: ${t.name}`, 'Pošaljite popis stvari i dobit ćete fiksnu cijenu.')}`;
  add(url, page({ url, title: `Selidbe ${t.name} – cijena od 120 € | ${SITE.name}`, desc: `Selidbe ${t.name}: garsonijera 120–180 €, dvosobni stan 250–400 €, kuća od 550 €. Kombi i 2 radnika, osiguran teret, cijena prije početka.`, body, ld: [crumbsLd(cr), faqLd(faq), { '@type': 'Service', serviceType: 'Selidbe', name: `Selidbe ${t.name}`, provider: { '@id': SITE.domain + '/#org' }, areaServed: { '@type': 'City', name: t.name } }] }), rank(t.slug) < 30 ? 0.7 : 0.5);
}
const r5 = x => Math.round(x / 5) * 5;

function routePage(r) {
  const { a, b, key } = r;
  const url = `/rute/${key}/`;
  const km = KP.roadKm(a, b), p = KP.prices(km), dur = KP.duration(km);
  const cr = [['/', 'Početna'], ['/rute/', 'Rute'], [url, `${a.name} – ${b.name}`]];
  const others = [...routesOf(a), ...routesOf(b)].filter(x => x.key !== key);
  const uniq = [...new Map(others.map(x => [x.key, x])).values()].sort((x, y) => rank(x.a.slug) + rank(x.b.slug) - rank(y.a.slug) - rank(y.b.slug)).slice(0, 16);
  const faq = [
    [`Koliko košta kombi prijevoz ${a.name} – ${b.name}?`, `Okvirno: dio kombija od ${eur(p.part)}, povratna tura od ${eur(p.ret)}, cijeli kombi ${range(p.full, p.fullHi)}, a selidba s 2 radnika ${range(p.move, p.moveHi)}. Cijene uključuju PDV.`],
    [`Koliko traje prijevoz ${a.name} – ${b.name}?`, `Vožnja traje ${dur} za oko ${km} km, uz vrijeme utovara i istovara. Najčešće dostavljamo isti ili sljedeći dan od preuzimanja.`],
    ['Mogu li poslati samo nekoliko kutija?', `Da. Nekoliko kutija ili komad namještaja ide kao dio kombija, od ${eur(p.part)}.`],
    ['Vozite li i u suprotnom smjeru?', `Da, ${b.name} – ${a.name} vozimo po istim cijenama.`]
  ];
  const body = `
<section class="page-hero"><div class="wrap hero-in">
  ${crumbs(cr)}
  <h1 class="hero-h">Kombi prijevoz ${esc(a.name)} – ${esc(b.name)}</h1>
  <p class="hero-sub">Selidbe, namještaj, kutije i aparati na relaciji ${esc(a.name)} – ${esc(b.name)} i obrnuto. Cijeli kombi ${range(p.full, p.fullHi)}, dio kombija od ${eur(p.part)}.</p>
  ${quoteBar({ from: a.name, to: b.name })}
  <ul class="stats"><li><b>${km} km</b>cestovna udaljenost</li><li><b>${dur.replace('oko ', '')}</b>vožnje</li><li><b>od ${eur(p.part)}</b>dio kombija</li></ul>
</div></section>

<section class="band"><div class="wrap">
  <div class="sec-head left"><h2 class="h2">Cijena prijevoza ${esc(a.name)} – ${esc(b.name)}</h2><p class="lead">Okvirne cijene s PDV-om, za jedan smjer, od vrata do vrata.</p></div>
  <div class="table-wrap"><table class="t"><thead><tr><th>Što prevozite</th><th class="num">Okvirna cijena</th></tr></thead><tbody>
  <tr><th scope="row">Dio kombija<small>nekoliko kutija, komad namještaja ili aparat</small></th><td class="num">${range(p.part, p.partHi)}</td></tr>
  <tr><th scope="row">Povratna tura<small>cijeli teret u kombiju koji se ionako vraća, termin po dogovoru</small></th><td class="num">${range(p.ret, p.retHi)}</td></tr>
  <tr><th scope="row">Cijeli kombi<small>poseban polazak u vašem terminu, vozač pomaže</small></th><td class="num hl">${range(p.full, p.fullHi)}</td></tr>
  <tr><th scope="row">Selidba stana<small>kombi i 2 radnika za utovar i istovar</small></th><td class="num">${range(p.move, p.moveHi)}</td></tr>
  </tbody></table></div>
  <p class="note">Udaljenost i trajanje su okvirni. Cestarina je uključena. Konačnu cijenu potvrđujemo prije polaska.</p>
</div></section>

<section class="band soft"><div class="wrap split">
  <div class="split-copy"><h2 class="h2">Prijevoz na ruti ${esc(a.name)} – ${esc(b.name)}</h2>
  <p>Na ovoj relaciji najčešće vozimo selidbe studenata i obitelji, namještaj kupljen preko oglasa, kućanske aparate i pakete koji su preveliki za poštu.</p>
  <p>Cijena najviše ovisi o tome koliko mjesta u kombiju trebate i želite li poseban polazak. Ako termin nije hitan, povratnom turom plaćate oko trećine manje od posebne vožnje.</p>
  <p><a class="btn btn-blue" href="/zatrazi-ponudu/?od=${encodeURIComponent(a.name)}&amp;do=${encodeURIComponent(b.name)}">Zatraži ponudu za ovu rutu</a></p></div>
  <div class="rcard"><h3 class="h3">Ukratko</h3><dl class="kv"><dt>Polazište</dt><dd>${esc(a.name)} (${esc(a.county)})</dd><dt>Odredište</dt><dd>${esc(b.name)} (${esc(b.county)})</dd><dt>Udaljenost</dt><dd>${km} km</dd><dt>Vožnja</dt><dd>${dur}</dd><dt>Cijena po km</dt><dd>${(p.full / km).toFixed(2).replace('.', ',')} € (cijeli kombi)</dd></dl></div>
</div></section>

<section class="band"><div class="wrap"><div class="sec-head"><h2 class="h2">Česta pitanja</h2></div>${faqHtml(faq)}</div></section>

<section class="band soft"><div class="wrap rgrid">
  <div class="rcard"><h2 class="h3">Gradovi na ruti</h2><ul class="route-chips left"><li><a href="/kombi-prijevoz/${a.slug}/">Kombi prijevoz ${esc(a.name)}</a></li><li><a href="/kombi-prijevoz/${b.slug}/">Kombi prijevoz ${esc(b.name)}</a></li><li><a href="/selidbe/${a.slug}/">Selidbe ${esc(a.name)}</a></li><li><a href="/selidbe/${b.slug}/">Selidbe ${esc(b.name)}</a></li></ul></div>
  <div class="rcard"><h2 class="h3">Ostale rute</h2><ul class="route-chips left">${uniq.map(x => `<li><a href="/rute/${x.key}/">${esc(x.a.name)} – ${esc(x.b.name)}</a></li>`).join('')}</ul></div>
</div></section>
${ctaBand(`Prevozite ${a.name} – ${b.name}?`)}`;
  add(url, page({ url, title: `Kombi prijevoz ${a.name} – ${b.name} | od ${p.part} € | ${SITE.name}`, desc: `Kombi prijevoz ${a.name} – ${b.name}: ${km} km, ${dur}. Dio kombija od ${p.part} €, cijeli kombi ${p.full}–${p.fullHi} €, selidba ${p.move}–${p.moveHi} €. Okvirna cijena odmah.`, body, ld: [crumbsLd(cr), faqLd(faq)] }), HUBS.includes(a.slug) && HUBS.includes(b.slug) ? 0.7 : 0.5);
}

function servicePage(s) {
  const url = `/${s.slug}/`;
  const cr = [['/', 'Početna'], ['/usluge/', 'Usluge'], [url, s.name]];
  const cargo = { 'prijevoz-namjestaja': 'namjestaj', 'slanje-paketa': 'kutije', 'prijevoz-paleta': 'paleta', 'prijevoz-kucanskih-aparata': 'aparati', 'prijevoz-automobila': 'automobil', 'prijevoz-automobila-iz-njemacke': 'automobil', 'prijevoz-motora': 'motocikl', 'prijevoz-plovila': 'plovilo', 'prijevoz-strojeva': 'stroj', 'vucna-sluzba': 'automobil' }[s.slug] || (s.slug.includes('selid') ? 'selidba' : 'ostalo');
  const body = `
<section class="page-hero"><div class="wrap hero-in">
  ${crumbs(cr)}
  <h1 class="hero-h">${esc(s.name)} <span class="hl">${esc(s.from)}</span></h1>
  <p class="hero-sub">${esc(s.intro)}</p>
  ${quoteBar({ cargo })}
</div></section>
<section class="band"><div class="wrap">
  <div class="sec-head left"><h2 class="h2">Cijene: ${esc(s.name.toLowerCase())}</h2><p class="lead">Okvirne cijene s PDV-om. Potvrđenu cijenu dobivate nakon upita.</p></div>
  <div class="table-wrap"><table class="t"><thead><tr><th>Usluga</th><th class="num">Okvirna cijena</th><th>Napomena</th></tr></thead><tbody>${s.table.map(([n, pr, no]) => `<tr><th scope="row">${esc(n)}</th><td class="num hl">${esc(pr)}</td><td class="muted">${esc(no)}</td></tr>`).join('')}</tbody></table></div>
</div></section>
<section class="band soft"><div class="wrap rgrid">
  <div class="rcard"><h2 class="h3">Dobro je znati</h2><ul class="ticks">${s.points.map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ul></div>
  <div class="rcard"><h2 class="h3">U vašem gradu</h2>${cityChips(TOP.slice(0, 14).map(x => BY[x]))}</div>
</div></section>
<section class="band"><div class="wrap"><div class="sec-head"><h2 class="h2">Česta pitanja</h2></div>${faqHtml(s.faq)}</div></section>
<section class="band soft"><div class="wrap"><div class="sec-head left"><h2 class="h2">Ostale usluge</h2></div>${goodsGrid(SERVICES.filter(x => x.slug !== s.slug).slice(0, 4))}</div></section>
${ctaBand()}`;
  add(url, page({ url, title: `${s.title} | ${SITE.name}`, desc: s.desc, body, ld: [crumbsLd(cr), faqLd(s.faq), { '@type': 'Service', name: s.name, provider: { '@id': SITE.domain + '/#org' }, areaServed: { '@type': 'Country', name: 'Hrvatska' } }] }), 0.8);
}

function indexPages() {
  // usluge
  let cr = [['/', 'Početna'], ['/usluge/', 'Usluge']];
  add('/usluge/', page({ url: '/usluge/', title: `Usluge kombi prijevoza i selidbi | ${SITE.name}`, desc: 'Sve usluge kombi prijevoza: selidbe, namještaj, paketi, palete, automobili, motori, plovila, strojevi i međunarodne selidbe. Okvirne cijene na jednom mjestu.', body: `
<section class="page-hero"><div class="wrap hero-in">${crumbs(cr)}<h1 class="hero-h">Usluge</h1><p class="hero-sub">Sve što prevozimo, s okvirnim cijenama.</p></div></section>
<section class="band"><div class="wrap">${goodsGrid(SERVICES)}</div></section>${ctaBand()}`, ld: [crumbsLd(cr)] }), 0.7);

  // gradovi
  cr = [['/', 'Početna'], ['/kombi-prijevoz/', 'Kombi prijevoz']];
  add('/kombi-prijevoz/', page({ url: '/kombi-prijevoz/', title: `Kombi prijevoz po gradovima – svih ${TOWNS.length} gradova | ${SITE.name}`, desc: `Kombi prijevoz u svim gradovima Hrvatske: lokalne cijene i cijene do Zagreba, Splita, Rijeke i Osijeka.`, body: `
<section class="page-hero"><div class="wrap hero-in">${crumbs(cr)}<h1 class="hero-h">Kombi prijevoz po gradovima</h1><p class="hero-sub">Odaberite grad i pogledajte lokalne cijene, cijene prema drugim gradovima i rute.</p>${quoteBar()}</div></section>
<section class="band"><div class="wrap">${byCounty('kombi-prijevoz')}</div></section>${ctaBand()}`, ld: [crumbsLd(cr)] }), 0.8);

  cr = [['/', 'Početna'], ['/selidbe/', 'Selidbe']];
  add('/selidbe/', page({ url: '/selidbe/', title: `Selidbe po gradovima – cijene selidbi | ${SITE.name}`, desc: 'Selidbe u svim gradovima Hrvatske: garsonijera od 120 €, dvosobni stan 250–400 €, kuća od 550 €. Kombi, 2 radnika i osiguranje.', body: `
<section class="page-hero"><div class="wrap hero-in">${crumbs(cr)}<h1 class="hero-h">Selidbe po gradovima</h1><p class="hero-sub">Selidba stana, kuće ili ureda s kombijem i 2 radnika. Odaberite grad za cijene.</p>${quoteBar({ cargo: 'selidba' })}</div></section>
<section class="band soft"><div class="wrap"><div class="sec-head left"><h2 class="h2">Okvirna cijena selidbe</h2></div>${localTable('')}</div></section>
<section class="band"><div class="wrap">${byCounty('selidbe')}</div></section>${ctaBand()}`, ld: [crumbsLd(cr)] }), 0.8);

  // rute
  cr = [['/', 'Početna'], ['/rute/', 'Rute']];
  const groups = {};
  for (const r of ROUTES.values()) (groups[r.a.name] ||= []).push(r);
  const order = Object.keys(groups).sort((x, y) => rank(BY[TOWNS.find(t => t.name === x).slug].slug) - rank(TOWNS.find(t => t.name === y).slug));
  add('/rute/', page({ url: '/rute/', title: `Kombi prijevoz – sve rute i cijene | ${SITE.name}`, desc: `Cijene kombi prijevoza za ${ROUTES.size} relacija u Hrvatskoj: udaljenost, trajanje i okvirna cijena za dio kombija, cijeli kombi i selidbu.`, body: `
<section class="page-hero"><div class="wrap hero-in">${crumbs(cr)}<h1 class="hero-h">Rute i cijene</h1><p class="hero-sub">${ROUTES.size} relacija s udaljenošću, trajanjem i okvirnom cijenom.</p>${quoteBar()}</div></section>
<section class="band"><div class="wrap">${order.map(n => `<div class="county"><h3>Iz mjesta ${esc(n)}</h3><ul class="city-links">${groups[n].sort((x, y) => x.b.name.localeCompare(y.b.name, 'hr')).map(r => `<li><a href="/rute/${r.key}/">${esc(r.a.name)} – ${esc(r.b.name)} <span class="km">${KP.roadKm(r.a, r.b)} km</span></a></li>`).join('')}</ul></div>`).join('')}</div></section>${ctaBand()}`, ld: [crumbsLd(cr)] }), 0.8);
}

function staticPages() {
  const R = KP.RATES;
  // cjenik
  let cr = [['/', 'Početna'], ['/cijena/', 'Cjenik']];
  const sample = [[700, 'primjer'], [50, ''], [100, ''], [200, ''], [300, ''], [400, ''], [600, '']].slice(1).map(([km]) => km);
  add('/cijena/', page({ url: '/cijena/', title: `Cjenik kombi prijevoza – cijena po km i po satu | ${SITE.name}`, desc: `Cjenik kombi prijevoza: lokalno ${R.hourly} €/h, između gradova ${R.fullBase} € + ${String(R.fullPerKm).replace('.', ',')} € po km za cijeli kombi. Dio kombija i povratne ture do 35 % jeftinije.`, body: `
<section class="page-hero"><div class="wrap hero-in">${crumbs(cr)}<h1 class="hero-h">Cjenik kombi prijevoza</h1><p class="hero-sub">Bez “cijena na upit”. Ovako računamo svaku ponudu.</p>${quoteBar()}</div></section>
<section class="band"><div class="wrap rgrid">
  <div class="rcard"><h2 class="h3">Između gradova</h2><dl class="kv"><dt>Cijeli kombi</dt><dd>${R.fullBase} € + ${String(R.fullPerKm).replace('.', ',')} € po km (najmanje ${R.fullMin} €)</dd><dt>Povratna tura</dt><dd>oko ${Math.round(R.returnShare * 100)} % cijene cijelog kombija</dd><dt>Dio kombija</dt><dd>oko ${Math.round(R.partShare * 100)} % cijene cijelog kombija (najmanje ${R.partMin} €)</dd><dt>Selidba</dt><dd>cijeli kombi + ${R.moveExtra} € za 2 radnika</dd><dt>Cestarine</dt><dd>uključene</dd><dt>PDV</dt><dd>uključen</dd></dl></div>
  <div class="rcard"><h2 class="h3">Unutar grada</h2>${localTable('')}</div>
  <div class="rcard wide"><h2 class="h3">Primjeri po udaljenosti</h2><div class="table-wrap"><table class="t"><thead><tr><th>Udaljenost</th><th class="num">Dio kombija</th><th class="num">Povratna tura</th><th class="num">Cijeli kombi</th><th class="num">Selidba</th></tr></thead><tbody>${sample.map(km => { const p = KP.prices(km); return `<tr><th scope="row">${km} km</th><td class="num">${eur(p.part)}</td><td class="num">${eur(p.ret)}</td><td class="num hl">${eur(p.full)}</td><td class="num">${eur(p.move)}</td></tr>`; }).join('')}</tbody></table></div></div>
  <div class="rcard wide"><h2 class="h3">Doplate</h2><ul class="ticks"><li><span>Nošenje bez lifta: 5–10 € po katu</span></li><li><span>Rastavljanje i sastavljanje: 20–40 € po komadu</span></li><li><span>Hidraulična rampa: 15 €</span></li><li><span>Rad nedjeljom i praznikom: +20 %</span></li><li><span>Čekanje duže od 30 min: 20 € po satu</span></li></ul></div>
</div></section>${ctaBand()}`, ld: [crumbsLd(cr)] }), 0.9);

  cr = [['/', 'Početna'], ['/cijena-selidbe/', 'Cijena selidbe']];
  const faq = [['Kako se računa cijena selidbe?', 'Unutar grada po satu (kombi 35 €/h, radnik 20 €/h) ili fiksno prema popisu stvari. Između gradova: cijena cijelog kombija za udaljenost + 2 radnika za utovar i istovar.'], ['Je li jeftinije po satu ili fiksno?', 'Za manje selidbe po satu, za veće fiksno, jer znate cijenu unaprijed.']];
  add('/cijena-selidbe/', page({ url: '/cijena-selidbe/', title: `Cijena selidbe 2026 – garsonijera, stan, kuća | ${SITE.name}`, desc: 'Koliko košta selidba: garsonijera 120–180 €, dvosobni stan 250–400 €, trosobni 380–600 €, kuća od 550 €. Što utječe na cijenu i kako uštedjeti.', body: `
<section class="page-hero"><div class="wrap hero-in">${crumbs(cr)}<h1 class="hero-h">Cijena selidbe</h1><p class="hero-sub">Koliko košta selidba stana ili kuće i što utječe na cijenu.</p>${quoteBar({ cargo: 'selidba' })}</div></section>
<section class="band"><div class="wrap rgrid"><div class="rcard">${localTable('')}</div><div class="rcard prose"><h2 class="h3">Što utječe na cijenu</h2><ul><li>Količina stvari i broj komada koje treba rastaviti</li><li>Kat i lift na obje adrese</li><li>Udaljenost između adresa</li><li>Termin: kraj mjeseca i subote su najtraženiji</li></ul><h2 class="h3">Kako uštedjeti</h2><ul><li>Spakirajte sami i rastavite što možete</li><li>Birajte termin sredinom mjeseca, radnim danom</li><li>Za međugradsku selidbu pitajte za povratnu turu</li></ul></div></div></section>
<section class="band soft"><div class="wrap">${faqHtml(faq)}</div></section>${ctaBand()}`, ld: [crumbsLd(cr), faqLd(faq)] }), 0.8);

  cr = [['/', 'Početna'], ['/kako-radi/', 'Kako radi?']];
  const kfaq = [['Je li upit besplatan?', 'Da. Upit i okvirna cijena su besplatni i ne obvezuju vas ni na što dok ne potvrdite ponudu.'], ['Moram li se registrirati?', 'Ne. Dovoljni su ime i telefon. Prijava je potrebna samo prijevoznicima.'], ['Kako se plaća?', 'Gotovinom ili karticom vozaču, ili uplatom na račun nakon prijevoza. Tvrtke dobivaju R1 račun.'], ['Što ako se nešto ošteti?', 'Teret je osiguran za vrijeme prijevoza. Štetu zapišite na dostavnicu pri istovaru i javite nam se isti dan.']];
  const numSteps = (list) => `<ol class="nsteps">${list.map(([h, p], i) => `<li><span class="nn">${i + 1}</span><div><h3>${esc(h)}</h3><p>${p}</p></div></li>`).join('')}</ol>`;
  add('/kako-radi/', page({ url: '/kako-radi/', title: `Kako radi Kombi-prijevoz? Vodič korak po korak | ${SITE.name}`, desc: 'Kako radi Kombi-prijevoz: upišite relaciju, odmah vidite okvirnu cijenu, potvrdite ponudu i vozimo od vrata do vrata. Vodič za korisnike i prijevoznike.', body: `
<section class="dark-hero"><div class="wrap">
  <span class="pill-tag">Vodič kroz stranicu</span>
  <h1 class="hero-h">Kako radi <span class="hl">Kombi-prijevoz?</span></h1>
  <p class="hero-sub">Upišete što prevozite i kamo, odmah vidite okvirnu cijenu, a kombi koji ionako vozi vaš smjer preveze teret od vrata do vrata. Bez registracije i bez “cijena na upit”.</p>
  <a class="btn btn-blue btn-lg" href="/zatrazi-ponudu/">Zatražite ponudu ${ARROW}</a>
</div></section>
<section class="band" style="padding-top:44px"><div class="wrap">
  <div class="guide">
    <h2 class="guide-h">Trebate prijevoz? Ovako ide, korak po korak</h2>
    ${numSteps([
      ['Upišite relaciju', 'Odaberite što prevozite, odakle i kamo. <b>Okvirnu cijenu vidite odmah</b>, bez registracije i čekanja.'],
      ['Pošaljite upit', 'Dodajte opis tereta, kat i lift te željeni termin. Dovoljni su ime i telefon, e-mail nije obavezan.'],
      ['Dobijete potvrđenu ponudu', 'Javimo se s <b>fiksnom cijenom i terminom</b>. Ako kombi već vozi vaš smjer, dobivate cijenu povratne ture.'],
      ['Vozimo od vrata do vrata', 'Vozač dolazi u dogovoreno vrijeme, pomaže kod utovara i dostavlja na adresu. Teret je osiguran cijelim putem.'],
      ['Platite nakon prijevoza', 'Gotovinom, karticom ili na račun. Tvrtke dobivaju R1 račun.']
    ])}
  </div>
  <div class="guide">
    <h2 class="guide-h">Prijevoznik ste? Ovako dobivate ture</h2>
    ${numSteps([
      ['Prijavite se', 'Ispunite kratku <a href="/za-prijevoznike/">prijavu za prijevoznike</a>: vozilo, nosivost i relacije koje vozite.'],
      ['Vidite aktivne upite', 'Na stranici <a href="/aktivni-upiti/">Aktivni upiti</a> su upiti po relacijama, bez kontakt podataka kupca.'],
      ['Popunite prazan povratak', 'Preuzmete upit koji ide vašim smjerom i ne vozite se natrag prazni.']
    ])}
  </div>
</div></section>
<section class="band soft"><div class="wrap split"><div class="split-copy"><p class="eyebrow">Zašto je jeftinije</p><h2 class="h2">Povratna tura</h2><p>Kombi koji je dostavio teret ionako se vraća. Vaš teret ide u prazan prostor, a vi plaćate samo svoj dio puta, najčešće 30–40 % manje od posebne vožnje.</p><p>Povratna tura je najisplativija kad termin nije hitan: kombi kreće kad ima teret u oba smjera, najčešće unutar nekoliko dana.</p></div><div>${tripsViz()}</div></div></section>
<section class="band"><div class="wrap"><div class="sec-head"><h2 class="h2">Česta pitanja</h2></div>${faqHtml(kfaq)}</div></section>
${ctaBand()}`, ld: [crumbsLd(cr), faqLd(kfaq)] }), 0.7);

  // aktivni upiti (iz data/upiti.json; prazno = prazan prikaz, bez izmišljenih upita)
  cr = [['/', 'Početna'], ['/aktivni-upiti/', 'Aktivni upiti']];
  const UP = fs.existsSync(path.join(ROOT, 'data/upiti.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data/upiti.json'), 'utf8')) : [];
  const cargoName = Object.fromEntries(CARGO);
  const upList = UP.length ? `<ul class="inq">${UP.map(u => { const a = BY[u.od], b = BY[u.do]; const km = a && b ? KP.roadKm(a, b) : null; return `<li><span class="badge">${esc(cargoName[u.vrsta] || u.vrsta)}</span><b>${esc(a ? a.name : u.od)} → ${esc(b ? b.name : u.do)}</b><span class="muted">${km ? km + ' km · ' : ''}${esc(u.datum || 'fleksibilno')}</span><p>${esc(u.opis || '')}</p></li>`; }).join('')}</ul>` : `<div class="empty"><h2 class="h3">Trenutno nema javnih upita</h2><p>Novi upiti pojavljuju se ovdje čim ih kupci pošalju, bez imena i kontakta. Imate prijevoz? Pošaljite upit i bit će među prvima.</p><p><a class="btn btn-blue" href="/zatrazi-ponudu/">Zatražite ponudu</a> <a class="btn btn-outline" href="/za-prijevoznike/">Prijava za prijevoznike</a></p></div>`;
  add('/aktivni-upiti/', page({ url: '/aktivni-upiti/', title: `Aktivni upiti za kombi prijevoz | ${SITE.name}`, desc: 'Aktivni upiti za kombi prijevoz i selidbe po relacijama. Prijevoznici ovdje pronalaze ture za prazan povratak.', body: `
<section class="page-hero"><div class="wrap hero-in">${crumbs(cr)}<h1 class="hero-h">Aktivni upiti</h1><p class="hero-sub">Upiti kupaca po relacijama, bez osobnih podataka. Prijevoznici preko njih popunjavaju prazne povratke.</p></div></section>
<section class="band"><div class="wrap">${upList}</div></section>${ctaBand()}`, ld: [crumbsLd(cr)] }), 0.5);

  // prijava
  cr = [['/', 'Početna'], ['/prijava/', 'Prijava']];
  add('/prijava/', page({ url: '/prijava/', title: `Prijava | ${SITE.name}`, desc: 'Prijava za prijevoznike i kupce s poslanim upitom.', noindex: true, body: `
<section class="page-hero"><div class="wrap hero-in">${crumbs(cr)}<h1 class="hero-h">Prijava</h1><p class="hero-sub">Upišite e-mail i poslat ćemo vam poveznicu za prijavu. Bez lozinke.</p></div></section>
<section class="band soft"><div class="wrap" style="max-width:560px">
  <form class="card" id="prijava" novalidate data-kind="prijava">
    <div class="field"><label class="flabel" for="p-mail">E-mail</label><input class="input" id="p-mail" name="email" type="email" required autocomplete="email"></div>
    <div class="hp" aria-hidden="true"><label>Web <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <div data-msg role="status"></div>
    <button class="btn btn-blue btn-block" type="submit">Pošalji poveznicu ${ARROW}</button>
    <p class="hint">Nemate račun? <a href="/za-prijevoznike/">Prijava za prijevoznike</a> ili <a href="/zatrazi-ponudu/">pošaljite upit</a> bez registracije.</p>
  </form>
</div></section>`, ld: [crumbsLd(cr)] }), 0.2);

  // za prijevoznike
  cr = [['/', 'Početna'], ['/za-prijevoznike/', 'Za prijevoznike']];
  const cfaq = [['Koliko košta registracija?', 'Registracija je besplatna.'], ['Koja vozila primate?', 'Kombije do 3,5 t, kombije s ceradom i rampom, prikolice za vozila i plovila te manje kamione.'], ['Moram li imati obrt ili tvrtku?', 'Da, za izdavanje računa kupcu potreban je obrt ili tvrtka s registriranom djelatnošću prijevoza.']];
  add('/za-prijevoznike/', page({ url: '/za-prijevoznike/', title: `Za prijevoznike – popunite prazne povratke | ${SITE.name}`, desc: 'Prijevoznik s kombijem? Besplatna prijava, upiti po vašim relacijama i ture za prazan povratak. Kombi do 3,5 t, prikolice, manji kamioni.', body: `
<section class="dark-hero"><div class="wrap">
  <span class="pill-tag">Za prijevoznike</span>
  <h1 class="hero-h">Ne vozite se <span class="hl">natrag prazni</span></h1>
  <p class="hero-sub">Prijavite vozilo i relacije koje vozite. Šaljemo vam upite koji idu vašim smjerom, s cijenom poznatom unaprijed.</p>
  <a class="btn btn-blue btn-lg" href="#prijava-prijevoznika">Besplatna prijava ${ARROW}</a>
</div></section>
<section class="band"><div class="wrap rgrid">
  <div class="rcard"><h2 class="h3">Što dobivate</h2><ul class="ticks"><li><span><b>Upite po relacijama</b> koje vozite, s opisom tereta</span></li><li><span><b>Cijenu unaprijed</b>: kupac je vidio okvirnu cijenu prije upita</span></li><li><span><b>Bez provizije za registraciju</b></span></li><li><span><b>Pregled aktivnih upita</b> na <a href="/aktivni-upiti/">jednom mjestu</a></span></li></ul></div>
  <form class="card" id="prijava-prijevoznika" novalidate data-kind="carrier">
    <h2 class="h3">Prijava prijevoznika</h2>
    <div class="fgrid">
      <div class="field full"><label class="flabel" for="c-firma">Obrt ili tvrtka</label><input class="input" id="c-firma" name="firma" required autocomplete="organization"></div>
      <div class="field"><label class="flabel" for="c-ime">Ime i prezime</label><input class="input" id="c-ime" name="name" required autocomplete="name"></div>
      <div class="field"><label class="flabel" for="c-tel">Telefon</label><input class="input" id="c-tel" name="telefon" type="tel" required autocomplete="tel"></div>
      <div class="field full"><label class="flabel" for="c-mail">E-mail</label><input class="input" id="c-mail" name="email" type="email" required autocomplete="email"></div>
      <div class="field"><label class="flabel" for="c-voz">Vozilo</label><select class="input" id="c-voz" name="vozilo"><option>Kombi do 3,5 t</option><option>Kombi s ceradom ili rampom</option><option>Prikolica za vozila</option><option>Manji kamion</option></select></div>
      <div class="field"><label class="flabel" for="c-baza">Sjedište</label><input class="input" id="c-baza" name="sjediste" list="mjesta" autocomplete="off"></div>
      <div class="field full"><label class="flabel" for="c-rel">Relacije koje vozite</label><input class="input" id="c-rel" name="relacije" placeholder="Npr. Zagreb – Split tjedno, Njemačka – Hrvatska"></div>
      <div class="hp" aria-hidden="true"><label>Web <input name="website" tabindex="-1" autocomplete="off"></label></div>
    </div>
    <div data-msg role="status"></div>
    <button class="btn btn-blue btn-block" type="submit">Pošalji prijavu ${ARROW}</button>
  </form>
</div></section>
<section class="band soft"><div class="wrap"><div class="sec-head"><h2 class="h2">Česta pitanja</h2></div>${faqHtml(cfaq)}</div></section>`, ld: [crumbsLd(cr), faqLd(cfaq)] }), 0.6);

  // zatraži ponudu
  cr = [['/', 'Početna'], ['/zatrazi-ponudu/', 'Zatraži ponudu']];
  const opts = CARGO.map(([v, t]) => `<input type="radio" name="vrsta" id="v-${v}" value="${v}"${v === 'selidba' ? ' checked' : ''}><label for="v-${v}">${esc(t)}</label>`).join('');
  add('/zatrazi-ponudu/', page({ url: '/zatrazi-ponudu/', title: `Zatraži ponudu za kombi prijevoz | ${SITE.name}`, desc: 'Upišite što prevozite, odakle i kamo. Okvirnu cijenu vidite odmah, a potvrđenu ponudu šaljemo na telefon ili e-mail.', body: `
<section class="page-hero" style="padding-bottom:32px"><div class="wrap hero-in">${crumbs(cr)}<h1 class="hero-h">Zatraži ponudu</h1><p class="hero-sub" style="margin-bottom:0">Okvirnu cijenu vidite odmah. Potvrđenu cijenu i termin šaljemo nakon upita.</p></div></section>
<section class="band soft" style="padding-top:40px"><div class="wrap order">
  <form class="card" id="upit" novalidate>
    <fieldset class="field"><legend class="flabel" style="margin-bottom:8px">Što prevozite</legend><div class="chips">${opts}</div></fieldset>
    <div class="fgrid">
      <div class="field"><label class="flabel" for="f-od">Od (mjesto ili adresa)</label><input class="input" id="f-od" name="od" list="mjesta" required autocomplete="off"></div>
      <div class="field"><label class="flabel" for="f-do">Do (mjesto ili adresa)</label><input class="input" id="f-do" name="do" list="mjesta" required autocomplete="off"></div>
      <div class="field"><label class="flabel" for="f-datum">Željeni datum</label><input class="input" id="f-datum" name="datum" type="date"></div>
      <div class="field"><label class="flabel" for="f-fleks">Termin</label><select class="input" id="f-fleks" name="termin"><option value="fiksni">Točno taj dan</option><option value="fleks" selected>Fleksibilno (povratna tura, jeftinije)</option><option value="hitno">Hitno</option></select></div>
      <div class="field full"><label class="flabel" for="f-opis">Opis tereta</label><textarea class="input" id="f-opis" name="opis" placeholder="Npr. dvosobni stan, 15 kutija, kauč, ormar, perilica. 3. kat bez lifta."></textarea><span class="hint">Što točnije opišete teret, to je ponuda točnija.</span></div>
      <div class="field"><label class="flabel" for="f-ime">Ime i prezime</label><input class="input" id="f-ime" name="ime" required autocomplete="name"></div>
      <div class="field"><label class="flabel" for="f-tel">Telefon</label><input class="input" id="f-tel" name="telefon" type="tel" required autocomplete="tel"></div>
      <div class="field full"><label class="flabel" for="f-mail">E-mail (nije obavezno)</label><input class="input" id="f-mail" name="email" type="email" autocomplete="email"></div>
      <div class="hp" aria-hidden="true"><label>Web <input name="website" tabindex="-1" autocomplete="off"></label></div>
    </div>
    <div id="upit-msg" role="status"></div>
    <button class="btn btn-blue btn-block" type="submit" style="min-height:56px;font-size:18px">Pošalji upit ${ARROW}</button>
    <p class="hint">Slanjem upita prihvaćate <a href="/uvjeti/">opće uvjete</a> i <a href="/privatnost/">obradu podataka</a> radi izrade ponude.</p>
  </form>
  <aside class="card side" aria-live="polite">
    <h2 class="side-h">Okvirna cijena</h2>
    <div class="side-route"><span><span class="k">Od</span><b id="s-od">–</b></span>${ARROW}<span><span class="k">Do</span><b id="s-do">–</b></span></div>
    <div class="side-lines" id="s-lines"><div><span>Upišite oba mjesta</span></div></div>
    <div class="side-total"><span><b>Vaša procjena</b><span class="k" id="s-what">s PDV-om</span></span><span class="amt" id="s-amt">–</span></div>
    <p class="hint">Procjena vrijedi za uobičajen teret i pristup. Potvrđenu cijenu šaljemo nakon upita.</p>
  </aside>
</div></section>`, ld: [crumbsLd(cr)] }), 0.9);

  const simple = (url, h, title, desc, html) => { const c = [['/', 'Početna'], [url, h]]; add(url, page({ url, title: `${title} | ${SITE.name}`, desc, body: `<section class="page-hero"><div class="wrap hero-in">${crumbs(c)}<h1 class="hero-h">${esc(h)}</h1></div></section><section class="band"><div class="wrap prose">${html}</div></section>`, ld: [crumbsLd(c)] }), 0.3); };
  simple('/kontakt/', 'Kontakt', 'Kontakt', `Kontakt ${SITE.name}: upit za kombi prijevoz i selidbe.`, `<p>Najbrže do cijene: <a href="/zatrazi-ponudu/">pošaljite upit</a> i odmah vidite okvirnu cijenu.</p>${SITE.phone ? `<p>Telefon: <a href="tel:${esc(SITE.phoneHref)}">${esc(SITE.phone)}</a>${SITE.hours ? ` (${esc(SITE.hours)})` : ''}</p>` : ''}${SITE.email ? `<p>E-mail: <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p>` : ''}${SITE.company ? `<p>${esc(SITE.company)}</p>` : ''}`);
  simple('/uvjeti/', 'Opći uvjeti', 'Opći uvjeti', 'Opći uvjeti kombi prijevoza i selidbi.', `<p>Okvirne cijene na stranici informativne su naravi. Obvezujuća je cijena potvrđena u ponudi, uz uvjet da opis tereta i pristupa odgovara stvarnom stanju.</p><p>Teret je osiguran za vrijeme prijevoza. Štetu treba prijaviti pri istovaru i navesti je na dostavnici.</p><p>Otkaz do 24 h prije termina je besplatan; kasnije zadržavamo pravo naplate izlaska.</p><p><em>Nacrt: dopuniti podacima tvrtke i pravnim tekstom prije objave.</em></p>`);
  simple('/privatnost/', 'Zaštita privatnosti', 'Zaštita privatnosti', 'Kako obrađujemo podatke iz upita.', `<p>Podatke iz upita (ime, telefon, e-mail, adrese i opis tereta) koristimo isključivo za izradu ponude i izvršenje prijevoza.</p><p>Podatke ne prodajemo i ne dijelimo s trećima osim s vozačem koji obavlja prijevoz.</p><p><em>Nacrt: dopuniti podacima voditelja obrade prije objave.</em></p>`);
}

/* ---------- build ---------- */
function rmrf(p) { fs.rmSync(p, { recursive: true, force: true }); }
function write(url, html) {
  const file = url === '/404' ? path.join(DIST, '404.html') : path.join(DIST, url, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function main() {
  const t0 = Date.now();
  rmrf(DIST); fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });
  const css = fs.readFileSync(path.join(ROOT, 'src/styles.css'), 'utf8');
  const townsJs = 'window.TOWNS=' + JSON.stringify(TOWNS.map(t => [t.name, t.slug, t.lat, t.lon, t.kmZg])) + ';\n';
  const js = townsJs + fs.readFileSync(path.join(ROOT, 'src/pricing.js'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
  const h = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);
  CSS_HREF = `/assets/app.${h(css)}.css`; JS_HREF = `/assets/app.${h(js)}.js`;
  fs.writeFileSync(path.join(DIST, CSS_HREF), css);
  fs.writeFileSync(path.join(DIST, JS_HREF), js);

  home();
  for (const s of SERVICES) servicePage(s);
  indexPages();
  staticPages();
  for (const t of TOWNS) { cityPage(t); movePage(t); }
  for (const r of ROUTES.values()) routePage(r);

  for (const p of PAGES) write(p.url, p.html);
  write('/404', page({ url: '/404/', title: `Stranica nije pronađena | ${SITE.name}`, desc: 'Stranica nije pronađena.', noindex: true, body: `<section class="page-hero"><div class="wrap hero-in"><h1 class="hero-h">Stranica nije pronađena</h1><p class="hero-sub">Upišite relaciju i pogledajte cijenu.</p>${quoteBar()}</div></section>` }));

  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(p => `<url><loc>${SITE.domain}${p.url}</loc><lastmod>${today}</lastmod><priority>${p.pri.toFixed(1)}</priority></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
  for (const f of fs.readdirSync(path.join(ROOT, 'public'))) fs.copyFileSync(path.join(ROOT, 'public', f), path.join(DIST, f));
  console.log(`${PAGES.length} stranica (${TOWNS.length} gradova × 2, ${ROUTES.size} ruta, ${SERVICES.length} usluga) u ${Date.now() - t0} ms`);
}
main();
