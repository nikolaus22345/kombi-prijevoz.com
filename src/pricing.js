/* Cjenik i udaljenosti. Isti kod koristi build (Node) i preglednik (app.js).
   Sve cijene su okvirne, u eurima, s PDV-om. Promijeni brojeve u RATES i cijeli web se preračuna pri sljedećem buildu. */
(function (root) {
  var RATES = {
    fullBase: 40,      // € polazna cijena za cijeli kombi (jednosmjerno, vozač pomaže)
    fullPerKm: 0.8,    // € po km cestovne udaljenosti
    fullMin: 70,       // € najmanje za cijeli kombi između dva mjesta
    returnShare: 0.65, // povratna tura: dio cijene cijelog kombija
    partShare: 0.35,   // dio kombija (nekoliko kutija ili komad namještaja)
    partMin: 40,
    moveExtra: 110,    // selidba: 2 radnika za utovar i istovar (do 3 h)
    rangeUp: 1.25,     // gornja granica raspona = donja × rangeUp
    hourly: 35,        // lokalno: kombi s vozačem, € po satu
    hourlyHelper: 20,  // lokalno: dodatni radnik, € po satu
    kmh: 72            // prosječna brzina za procjenu trajanja
  };

  // Poznate cestovne udaljenosti između većih gradova (km). Ostalo se procjenjuje.
  var KNOWN = {
    'dubrovnik|split': 230, 'rijeka|split': 400, 'pula|rijeka': 105, 'split|zadar': 160,
    'sibenik|split': 85, 'sibenik|zadar': 85, 'osijek|slavonski-brod': 95, 'cakovec|varazdin': 15,
    'rijeka|zadar': 290, 'osijek|split': 690, 'osijek|rijeka': 440, 'dubrovnik|zadar': 350,
    'pula|split': 505, 'dubrovnik|rijeka': 620, 'karlovac|rijeka': 120, 'karlovac|split': 360,
    'osijek|varazdin': 230, 'osijek|vukovar': 36, 'split|varazdin': 490, 'rijeka|varazdin': 240,
    'pula|zadar': 390, 'dubrovnik|osijek': 880, 'pula|osijek': 545, 'karlovac|zadar': 235
  };

  function hav(a, b) {
    var R = 6371, r = Math.PI / 180;
    var dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }

  function roadKm(a, b) {
    if (a.slug === b.slug) return 0;
    if (a.slug === 'zagreb') return b.kmZg;
    if (b.slug === 'zagreb') return a.kmZg;
    var key = [a.slug, b.slug].sort().join('|');
    if (KNOWN[key]) return KNOWN[key];
    var est = hav(a, b) * 1.32;
    est = Math.max(est, Math.abs(a.kmZg - b.kmZg));
    est = Math.min(est, a.kmZg + b.kmZg);
    return Math.max(5, Math.round(est / 5) * 5);
  }

  function r5(x) { return Math.round(x / 5) * 5; }

  function prices(km) {
    var full = Math.max(RATES.fullMin, r5(RATES.fullBase + RATES.fullPerKm * km));
    var p = {
      km: km,
      hours: km / RATES.kmh,
      part: Math.max(RATES.partMin, r5(full * RATES.partShare)),
      ret: Math.max(RATES.partMin + 10, r5(full * RATES.returnShare)),
      full: full,
      move: r5(full + RATES.moveExtra)
    };
    p.partHi = r5(p.part * RATES.rangeUp); p.retHi = r5(p.ret * RATES.rangeUp);
    p.fullHi = r5(p.full * RATES.rangeUp); p.moveHi = r5(p.move * RATES.rangeUp);
    return p;
  }

  function duration(km) {
    var h = km / RATES.kmh;
    if (h < 1) return 'oko ' + Math.max(15, Math.round(h * 60 / 5) * 5) + ' min';
    var hh = Math.floor(h), mm = Math.round((h - hh) * 60 / 15) * 15;
    if (mm === 60) { hh++; mm = 0; }
    return 'oko ' + hh + ' h' + (mm ? ' ' + mm + ' min' : '');
  }

  root.KP = { RATES: RATES, roadKm: roadKm, prices: prices, duration: duration, hav: hav };
})(typeof module !== 'undefined' ? module.exports : window);
