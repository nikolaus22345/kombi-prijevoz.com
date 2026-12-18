# Kombi-prijevoz.com

Statički web za kombi prijevoz i selidbe, u dizajnu povratnatura.hr (Inter, plava #2463eb, svijetla tema).
Konkretne okvirne cijene na svakoj stranici, plus SEO landing stranice po uzoru na kombiprijevoz.hr.

## Stranice (491)
- `/` početna s trakom za izračun cijene (vrsta, od, do) i okvirnom cijenom odmah
- `/kombi-prijevoz/{grad}/` 128 gradova: lokalne cijene, cijene prema većim gradovima, FAQ, mjesta u blizini
- `/selidbe/{grad}/` 128 gradova: cijena po veličini stana, unutar mjesta i do Zagreba
- `/rute/{a}-{b}/` 206 relacija: km, trajanje, dio kombija / povratna tura / cijeli kombi / selidba
- 17 usluga (`/prijevoz-namjestaja/`, `/prijevoz-automobila-iz-njemacke/`, `/selidbe-njemacka-hrvatska/` …)
- `/cijena/`, `/cijena-selidbe/`, `/kako-radi/`, `/zatrazi-ponudu/`, `/usluge/`, `/rute/`, indeksi, kontakt, uvjeti, privatnost, 404
- `sitemap.xml`, `robots.txt`, kanonske adrese, JSON-LD (Organization, BreadcrumbList, FAQPage, Service)

## Gdje se što mijenja
- `site.config.json` – naziv, domena, **telefon, e-mail, radno vrijeme, tvrtka** (prazno = ne prikazuje se)
- `src/pricing.js` – cjenik (`RATES`) i poznate udaljenosti; cijeli web se preračuna pri buildu
- `src/content.js` – usluge, tekstovi, cijene usluga, FAQ početne
- `src/styles.css` – dizajn sustav
- `scripts/build.js` – predlošci stranica, popis ruta (`HUBS`, `TOP`)
- `data/towns.json` – 128 gradova s koordinatama i km do Zagreba (iz povratna-tura.hr)

## Build
```
node scripts/build.js     # dist/ za < 1 s, bez ovisnosti
node scripts/check.js     # mrtvi linkovi, dupli naslovi/opisi, jedan H1
```

## Objava (Vercel)
Uvezi repo u Vercel, postavke su u `vercel.json`. Upiti s `/zatrazi-ponudu/` idu na `api/upit.js`:
postavi `RESEND_API_KEY`, `ORDER_TO`, `ORDER_FROM` (i/ili `ORDER_WEBHOOK`). Bez toga forma javlja grešku, upit se ne gubi tiho.
