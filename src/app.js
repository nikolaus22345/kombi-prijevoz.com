/* Klijent: izbornik, okvirna cijena u traci i na stranici za upit, slanje upita. */
(function () {
  var KP = window.KP;
  var TOWNS = (window.TOWNS || []).map(function (t) { return { name: t[0], slug: t[1], lat: t[2], lon: t[3], kmZg: t[4] }; });
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim(); };
  var IDX = {}; TOWNS.forEach(function (t) { IDX[norm(t.name)] = t; });
  function find(v) { v = norm(v); if (!v) return null; if (IDX[v]) return IDX[v]; var first = v.split(',')[0].trim(); return IDX[first] || null; }
  var eur = function (n) { return n.toLocaleString('de-DE') + ' €'; };

  // izbornik
  var mb = document.getElementById('menu-btn'), mn = document.getElementById('mnav');
  if (mb && mn) mb.addEventListener('click', function () { var o = mn.hidden; mn.hidden = !o; mb.setAttribute('aria-expanded', String(o)); });
  var db = document.getElementById('dd-btn'), dp = document.getElementById('dd-usluge');
  if (db && dp) {
    db.addEventListener('click', function (e) { e.stopPropagation(); var o = dp.hidden; dp.hidden = !o; db.setAttribute('aria-expanded', String(o)); });
    document.addEventListener('click', function (e) { if (!dp.hidden && !dp.contains(e.target)) { dp.hidden = true; db.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dp.hidden) { dp.hidden = true; db.setAttribute('aria-expanded', 'false'); db.focus(); } });
  }

  // jezik
  var lb = document.getElementById('lang-btn'), lp = document.getElementById('lang-panel');
  if (lb && lp) {
    lb.addEventListener('click', function (e) { e.stopPropagation(); var o = lp.hidden; lp.hidden = !o; lb.setAttribute('aria-expanded', String(o)); });
    document.addEventListener('click', function (e) { if (!lp.hidden && !lp.contains(e.target)) { lp.hidden = true; lb.setAttribute('aria-expanded', 'false'); } });
  }
  // aktivna stavka izbornika
  Array.prototype.forEach.call(document.querySelectorAll('.nav a.nav-link'), function (a) { if (a.getAttribute('href') === location.pathname) a.setAttribute('aria-current', 'page'); });

  // jednostavne forme (prijava, prijevoznici) -> /api/upit
  Array.prototype.forEach.call(document.querySelectorAll('form[data-kind]'), function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var msg = f.querySelector('[data-msg]'), data = { kind: f.getAttribute('data-kind'), stranica: location.href };
      var miss = null;
      Array.prototype.forEach.call(f.elements, function (el) { if (!el.name) return; data[el.name] = el.value; if (el.required && !el.value.trim() && !miss) miss = el; });
      if (miss) { msg.className = 'err-box'; msg.textContent = 'Ispunite obavezna polja.'; miss.focus(); return; }
      var btn = f.querySelector('button[type=submit]'); btn.disabled = true;
      fetch('/api/upit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .then(function () { msg.className = 'ok-box'; msg.textContent = data.kind === 'carrier' ? 'Hvala! Prijava je poslana, javit ćemo vam se.' : 'Zaprimili smo zahtjev. Javit ćemo vam se e-mailom.'; f.reset(); })
        .catch(function () { msg.className = 'err-box'; msg.textContent = 'Slanje nije uspjelo. Pokušajte ponovno.'; })
        .then(function () { btn.disabled = false; });
    });
  });

  function estimate(cargo, a, b) {
    if (!a || !b) return null;
    var km = KP.roadKm(a, b);
    if (km === 0) return { local: true, cargo: cargo };
    var p = KP.prices(km);
    var main = cargo === 'selidba' ? ['Selidba s 2 radnika', p.move, p.moveHi]
      : (cargo === 'kutije' || cargo === 'namjestaj' || cargo === 'aparati' || cargo === 'paleta' || cargo === 'motocikl') ? ['Dio kombija', p.part, p.partHi]
      : cargo === 'automobil' ? ['Prijevoz automobila', Math.round((60 + 1.0 * km) / 5) * 5, Math.round((60 + 1.2 * km) / 5) * 5]
      : ['Cijeli kombi', p.full, p.fullHi];
    return { km: km, p: p, main: main, dur: KP.duration(km) };
  }

  // traka za upit: odmah pokaži okvirnu cijenu
  Array.prototype.forEach.call(document.querySelectorAll('[data-qb]'), function (f) {
    var out = f.parentNode.querySelector('[data-est]');
    function upd() {
      var e = estimate(f.vrsta.value, find(f.od.value), find(f['do'].value));
      if (!e) { out.hidden = true; return; }
      out.hidden = false;
      if (e.local) { out.innerHTML = '<span>Lokalno: kombi s vozačem <b>' + KP.RATES.hourly + ' €/h</b></span><span>dodatni radnik ' + KP.RATES.hourlyHelper + ' €/h</span>'; return; }
      out.innerHTML = '<span>' + e.km + ' km · ' + e.dur + '</span><span>' + e.main[0] + ': <b>' + e.main[1] + '–' + eur(e.main[2]) + '</b></span><span>dio kombija od ' + eur(e.p.part) + '</span><span>povratna tura od ' + eur(e.p.ret) + '</span>';
    }
    ['input', 'change'].forEach(function (ev) { f.addEventListener(ev, upd); });
    upd();
  });

  // stranica za upit
  var form = document.getElementById('upit');
  if (!form) return;
  var q = new URLSearchParams(location.search);
  if (q.get('od')) form.od.value = q.get('od');
  if (q.get('do')) form['do'].value = q.get('do');
  if (q.get('vrsta')) { var r = document.getElementById('v-' + q.get('vrsta')); if (r) r.checked = true; }
  var $ = function (id) { return document.getElementById(id); };
  function side() {
    var cargo = (form.querySelector('input[name=vrsta]:checked') || {}).value;
    var a = find(form.od.value), b = find(form['do'].value);
    $('s-od').textContent = form.od.value || '–'; $('s-do').textContent = form['do'].value || '–';
    var e = estimate(cargo, a, b);
    if (!e) {
      $('s-lines').innerHTML = '<div><span>' + ((form.od.value && form['do'].value) ? 'Za ovo mjesto cijenu računamo ručno.' : 'Upišite oba mjesta') + '</span></div>';
      $('s-amt').textContent = '–'; return;
    }
    if (e.local) {
      $('s-lines').innerHTML = '<div><span>Kombi s vozačem</span><b>' + KP.RATES.hourly + ' €/h</b></div><div><span>Dodatni radnik</span><b>' + KP.RATES.hourlyHelper + ' €/h</b></div>';
      $('s-amt').textContent = KP.RATES.hourly + ' €/h'; $('s-what').textContent = 'lokalni prijevoz'; return;
    }
    var flex = form.termin.value === 'fleks';
    $('s-lines').innerHTML = '<div><span>Udaljenost</span><b>' + e.km + ' km</b></div><div><span>Vožnja</span><b>' + e.dur.replace('oko ', '') + '</b></div><div><span>Dio kombija</span><b>od ' + eur(e.p.part) + '</b></div><div><span>Povratna tura</span><b>od ' + eur(e.p.ret) + '</b></div><div><span>Cijeli kombi</span><b>' + e.p.full + '–' + eur(e.p.fullHi) + '</b></div>';
    var lo = e.main[1], hi = e.main[2];
    if (flex && e.main[0] === 'Cijeli kombi') { lo = e.p.ret; hi = e.p.retHi; }
    $('s-amt').textContent = lo + '–' + eur(hi);
    $('s-what').textContent = (flex && e.main[0] === 'Cijeli kombi' ? 'Povratna tura' : e.main[0]) + ', s PDV-om';
  }
  ['input', 'change'].forEach(function (ev) { form.addEventListener(ev, side); });
  side();

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var msg = $('upit-msg');
    var miss = ['od', 'do', 'ime', 'telefon'].filter(function (k) { return !form[k].value.trim(); });
    if (miss.length) { msg.className = 'err-box'; msg.textContent = 'Upišite polazište, odredište, ime i telefon.'; form[miss[0]].focus(); return; }
    var data = { kind: 'upit', vrsta: (form.querySelector('input[name=vrsta]:checked') || {}).value, od: form.od.value, 'do': form['do'].value, datum: form.datum.value, termin: form.termin.value, opis: form.opis.value, name: form.ime.value, telefon: form.telefon.value, email: form.email.value, website: form.website.value, procjena: $('s-amt').textContent, stranica: location.href };
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    fetch('/api/upit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function () { msg.className = 'ok-box'; msg.textContent = 'Hvala! Upit je poslan. Javit ćemo se s potvrđenom cijenom i terminom.'; form.reset(); side(); })
      .catch(function () { msg.className = 'err-box'; msg.textContent = 'Upit nije poslan. Pokušajte ponovno ili nas nazovite.'; })
      .then(function () { btn.disabled = false; });
  });
})();
