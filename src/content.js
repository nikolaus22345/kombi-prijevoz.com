/* Sadržaj: usluge, kategorije i opća pitanja. Cijene u tekstu su okvirne i lako se mijenjaju ovdje. */

const ICONS = {
  box: '<path d="M4 9l10-5 10 5v11l-10 5-10-5z"/><path d="M4 9l10 5 10-5M14 14v11"/>',
  sofa: '<path d="M5 13V9a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v4"/><path d="M3 13a2 2 0 0 1 4 0v3h14v-3a2 2 0 0 1 4 0v7H3z"/><path d="M6 20v3M22 20v3"/>',
  home: '<path d="M4 13L14 4l10 9"/><path d="M7 11v13h14V11"/><path d="M12 24v-7h4v7"/>',
  fridge: '<rect x="7" y="3" width="14" height="22" rx="2"/><path d="M7 11h14M11 6v2M11 14v4"/>',
  pallet: '<path d="M3 17h22v3H3zM3 23h22"/><path d="M5 20v3M14 20v3M23 20v3"/><path d="M6 17V8h16v9"/><path d="M14 8v9"/>',
  car: '<path d="M4 18v-4l3-6h14l3 6v4z"/><path d="M4 14h20"/><circle cx="8.5" cy="19.5" r="2.5"/><circle cx="19.5" cy="19.5" r="2.5"/>',
  moto: '<circle cx="6.5" cy="19" r="3.5"/><circle cx="21.5" cy="19" r="3.5"/><path d="M6.5 19l5-7h6l4 7M11 9h4l2.5 3M17 7h3"/>',
  boat: '<path d="M3 18h22l-3 5H6z"/><path d="M14 3v15M14 4l8 11h-8"/>',
  tow: '<path d="M2 19V11h9l3 4h4v4z"/><circle cx="6" cy="20" r="2"/><circle cx="16" cy="20" r="2"/><path d="M18 15l6-9M24 6v5"/>',
  machine: '<path d="M3 20h13v-6H8l-2 3H3z"/><path d="M16 14l4-8 5 4-3 3"/><circle cx="6" cy="22" r="1.6"/><circle cx="13" cy="22" r="1.6"/>',
  piano: '<rect x="3" y="7" width="22" height="13" rx="2"/><path d="M3 14h22M8 14v6M13 14v6M18 14v6M7 14v-3M11 14v-3M16 14v-3M20 14v-3"/>',
  globe: '<circle cx="14" cy="14" r="10"/><path d="M4 14h20M14 4c3 3 4 6.5 4 10s-1 7-4 10c-3-3-4-6.5-4-10s1-7 4-10z"/>',
  student: '<path d="M2 10l12-5 12 5-12 5z"/><path d="M7 12v5c0 2 3 3.5 7 3.5s7-1.5 7-3.5v-5M24 11v6"/>',
  office: '<rect x="5" y="4" width="18" height="21" rx="1"/><path d="M10 9h2M16 9h2M10 14h2M16 14h2M12 25v-5h4v5"/>',
  trash: '<path d="M5 8h18M11 8V5h6v3M7 8l1 16h12l1-16"/><path d="M12 12v8M16 12v8"/>',
  truck: '<path d="M2 8h15v12H2zM17 12h5l4 4v4h-9z"/><circle cx="7" cy="21" r="2.5"/><circle cx="21" cy="21" r="2.5"/>',
  clock: '<circle cx="14" cy="14" r="10"/><path d="M14 8v6l4 3"/>',
  euro: '<path d="M20 7a8 8 0 1 0 0 14"/><path d="M5 12h11M5 16h11"/>',
  shield: '<path d="M14 3l9 4v6c0 6-4 10-9 12-5-2-9-6-9-12V7z"/><path d="M10 14l3 3 5-6"/>',
  phone: '<path d="M6 17v-3a8 8 0 0 1 16 0v3"/><rect x="4" y="16" width="5" height="8" rx="2"/><rect x="19" y="16" width="5" height="8" rx="2"/>',
  form: '<rect x="6" y="3" width="16" height="22" rx="2"/><path d="M10 9h8M10 13h8M10 17h5"/>',
  check: '<circle cx="14" cy="14" r="10"/><path d="M9 14l3.5 3.5L19 11"/>'
};
const icon = (k, cls = '') => `<svg viewBox="0 0 28 28" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${ICONS[k] || ICONS.box}</svg>`;

/* Kategorije za izbornik u traci za upit (vrijednost = ključ, ide u upit). */
const CARGO = [
  ['selidba', 'Selidba stana ili kuće'],
  ['namjestaj', 'Namještaj'],
  ['aparati', 'Kućanski aparati'],
  ['kutije', 'Kutije i veliki paketi'],
  ['paleta', 'Palete'],
  ['automobil', 'Automobil'],
  ['motocikl', 'Motocikl'],
  ['plovilo', 'Plovilo'],
  ['stroj', 'Stroj ili oprema'],
  ['ostalo', 'Nešto drugo']
];

/* Usluge. Svaka dobiva svoju stranicu na /{slug}/. */
const SERVICES = [
  {
    slug: 'prijevoz-namjestaja', name: 'Prijevoz namještaja', icon: 'sofa', from: 'od 45 €',
    short: 'Kauč, ormar, krevet ili cijela soba, s nošenjem.',
    title: 'Prijevoz namještaja kombijem – cijena od 45 €',
    desc: 'Prijevoz namještaja kombijem po cijeloj Hrvatskoj: kauč, ormar, krevet, kuhinja. Okvirna cijena odmah, nošenje i rastavljanje po dogovoru.',
    intro: 'Kupili ste kauč preko oglasa ili selite samo nekoliko komada? Vozimo jedan komad ili cijelu sobu, unutar grada ili između gradova, s vozačem koji pomaže nositi.',
    table: [
      ['Jedan komad u istom gradu', '45–70 €', 'kauč, ormar, krevet, do 1 h'],
      ['Jedan komad između gradova', 'od 60 €', 'dio kombija, povoljnije povratnom turom'],
      ['Cijela soba (5–10 komada)', '90–160 €', 'u istom gradu, 2 radnika'],
      ['Rastavljanje i sastavljanje', '20–40 € po komadu', 'ormari, kreveti, kuhinje'],
      ['Nošenje bez lifta', '+5 € po katu', 'za teške komade iznad 2. kata']
    ],
    points: ['Namještaj omatamo dekama i folijom, pričvršćujemo trakama u kombiju.', 'Pri preuzimanju s oglasa dovoljno je da prodavatelj bude kod kuće; plaćanje robe dogovarate vi.', 'Za kuhinje i ugradbeni namještaj pošaljite fotografiju da cijena bude točna.'],
    faq: [
      ['Koliko košta prijevoz kauča?', 'U istom gradu 45–70 €, ovisno o katu i udaljenosti. Između gradova cijena kreće od 60 € kad kauč ide kao dio kombija.'],
      ['Pomaže li vozač nositi?', 'Da, vozač pomaže kod jednog komada. Za teže komade ili više katova bez lifta dogovaramo drugog radnika.'],
      ['Mogu li preuzeti namještaj kupljen preko oglasa?', 'Možete. Upišite adresu prodavatelja kao polazište, a mi se javljamo prodavatelju oko termina ako želite.']
    ]
  },
  {
    slug: 'slanje-paketa', name: 'Slanje velikih paketa', icon: 'box', from: 'od 30 €',
    short: 'Kutije, bicikli, kofer, sve što ne prima pošta.',
    title: 'Slanje velikih paketa kombijem – od vrata do vrata od 30 €',
    desc: 'Slanje velikih i teških paketa kombijem po Hrvatskoj: kutije, bicikli, televizori, kofer. Bez pakiranja po mjeri pošte, okvirna cijena odmah.',
    intro: 'Pošta i kurirske službe imaju ograničenja težine i dimenzija. Kombijem šaljete i ono što ne stane na njihov pult: veće kutije, bicikl, televizor, sportsku opremu ili stvari za studenta.',
    table: [
      ['Do 5 kutija u istom gradu', '30–45 €', 'od vrata do vrata'],
      ['Do 5 kutija između gradova', 'od 40 €', 'povratnom turom ili kao dio kombija'],
      ['Bicikl ili televizor', 'od 40 €', 'zaštićen dekom'],
      ['Studentski paket (10–15 kutija)', 'od 70 €', 'na početku i kraju semestra']
    ],
    points: ['Nije potrebno pakiranje po mjeri, dovoljno je da su kutije zatvorene.', 'Pošiljka ne ide preko sortirnog centra, vozi se izravno na adresu.', 'Na relacijama kojima kombiji redovito voze cijena je najniža.'],
    faq: [
      ['Koliko je najveći paket koji mogu poslati?', 'Sve što stane u kombi: do oko 3,2 m duljine i 1.000 kg. Za teže komade javite težinu unaprijed.'],
      ['Koliko traje dostava?', 'U istom gradu najčešće isti ili sljedeći dan. Između gradova 1–3 dana, ovisno o tome kad kombi vozi tu relaciju.']
    ]
  },
  {
    slug: 'prijevoz-paleta', name: 'Prijevoz paleta', icon: 'pallet', from: 'od 49 €',
    short: 'Jedna ili više paleta, s rampom kad nema viličara.',
    title: 'Prijevoz paleta kombijem po Hrvatskoj – od 49 €',
    desc: 'Prijevoz jedne ili više paleta kombijem po Hrvatskoj. Euro paleta i polupaleta, hidraulična rampa, R1 račun za tvrtke.',
    intro: 'Za jednu do šest paleta nije potreban kamion. Kombi s hidrauličnom rampom preuzme paletu i tamo gdje nema viličara, a za tvrtke izdajemo R1 račun.',
    table: [
      ['1 euro paleta, do 300 kg, unutar regije', 'od 49 €', 'povratnom turom'],
      ['1 euro paleta, između regija', '70–140 €', 'ovisno o udaljenosti'],
      ['Svaka dodatna paleta', '+50–70 % cijene prve', 'na istoj relaciji'],
      ['Hidraulična rampa', '+15 €', 'kad nema viličara']
    ],
    points: ['Kombi prima do 6 euro paleta (120 × 80 cm).', 'Robu na paleti treba omotati folijom.', 'Tvrtke mogu plaćati mjesečno na R1 račun.'],
    faq: [
      ['Koliko paleta stane u kombi?', 'U kombi s dugim teretnim prostorom stane do 6 euro paleta, ovisno o visini i ukupnoj težini.'],
      ['Imate li rampu?', 'Da, za palete do oko 500 kg koristimo kombi s hidrauličnom rampom.']
    ]
  },
  {
    slug: 'prijevoz-kucanskih-aparata', name: 'Kućanski aparati', icon: 'fridge', from: 'od 40 €',
    short: 'Hladnjak, perilica, štednjak, uspravno i osigurano.',
    title: 'Prijevoz kućanskih aparata – hladnjak, perilica od 40 €',
    desc: 'Prijevoz hladnjaka, perilice rublja, sušilice i štednjaka kombijem. Hladnjak vozimo uspravno, s nošenjem do stana.',
    intro: 'Hladnjak i perilicu treba voziti uspravno i dobro učvrstiti. Vozimo ih s kolicima i trakama, a nošenje do stana je uključeno za jedan aparat.',
    table: [
      ['Jedan aparat u istom gradu', '40–60 €', 'nošenje uključeno'],
      ['Dva do tri aparata', '60–90 €', 'u istom gradu'],
      ['Aparat između gradova', 'od 60 €', 'dio kombija'],
      ['Odvoz starog aparata', '+15–25 €', 'na reciklažno dvorište']
    ],
    points: ['Hladnjak vozimo uspravno; nakon prijevoza pričekajte 2–4 sata prije uključivanja.', 'Perilicu rublja osigurajte transportnim vijcima ako ih imate.', 'Spajanje na struju i vodu nije uključeno.'],
    faq: [
      ['Može li hladnjak ležati u kombiju?', 'Bolje ne. Vozimo ga uspravno, pa ne treba dugo čekati s uključivanjem.'],
      ['Odvozite li stari aparat?', 'Da, za 15–25 € odvozimo ga na reciklažno dvorište.']
    ]
  },
  {
    slug: 'prijevoz-klavira', name: 'Prijevoz klavira', icon: 'piano', from: 'od 150 €',
    short: 'Pianino i klavir, s ekipom i opremom za stepenice.',
    title: 'Prijevoz klavira i pianina – cijena od 150 €',
    desc: 'Prijevoz pianina i klavira s iskusnom ekipom, kolicima za stepenice i osiguranjem. Okvirna cijena po katu i udaljenosti.',
    intro: 'Pianino ima 200–300 kg, a klavir i više. Za prijevoz dolazi ekipa od 3–4 čovjeka s kolicima, remenima i dekama.',
    table: [
      ['Pianino u istom gradu, prizemlje', '150–220 €', '3 radnika'],
      ['Pianino, svaki kat bez lifta', '+25–40 €', ''],
      ['Klavir (koncertni ili polukoncertni)', 'od 300 €', 'na upit, s pregledom'],
      ['Između gradova', '+0,8 € po km', 'uz cijenu nošenja']
    ],
    points: ['Pošaljite fotografiju stubišta i širinu vrata da procjena bude točna.', 'Instrument omatamo i učvršćujemo uspravno.', 'Štimanje nakon prijevoza preporučujemo, ali nije uključeno.'],
    faq: [['Koliko ljudi treba za pianino?', 'Najmanje tri, a za uske stepenice četiri.'], ['Je li prijevoz osiguran?', 'Da, teret je osiguran za vrijeme prijevoza. Vrijednost instrumenta javite u upitu.']]
  },
  {
    slug: 'prijevoz-automobila', name: 'Prijevoz automobila', icon: 'car', from: 'od 1 €/km',
    short: 'Na autotransporteru ili prikolici, i neispravna vozila.',
    title: 'Prijevoz automobila po Hrvatskoj – cijena od 1 € po km',
    desc: 'Prijevoz automobila na autotransporteru ili prikolici po Hrvatskoj. Neispravna, nova i oldtimer vozila. Okvirna cijena po kilometru.',
    intro: 'Kupili ste auto u drugom gradu, auto je neispravan ili ga ne želite voziti sami? Prevozimo ga na prikolici ili autotransporteru, od vrata do vrata.',
    table: [
      ['Polazak (utovar i osiguranje)', '60 €', ''],
      ['Po kilometru, s teretom', '1,00–1,20 €', 'cijena ovisi o tome ima li povratnu turu'],
      ['Primjer: Zagreb – Split', '450–550 €', '410 km'],
      ['Primjer: Zagreb – Rijeka', '220–260 €', '160 km'],
      ['Neispravno vozilo (vitlo)', '+30 €', '']
    ],
    points: ['Vozilo ne mora biti registrirano ni ispravno.', 'Uz vozilo dajete ključeve i prometnu ako je ima.', 'Za skupa i niska vozila koristimo zatvorenu ili nisku prikolicu.'],
    faq: [['Mora li auto biti registriran?', 'Ne. Na prikolici ili transporteru vozilo nije u prometu, pa registracija nije potrebna.'], ['Koliko traje?', 'Unutar Hrvatske najčešće 1–3 dana od narudžbe.']]
  },
  {
    slug: 'prijevoz-automobila-iz-njemacke', name: 'Auto iz Njemačke', icon: 'car', from: 'od 550 €',
    short: 'Preuzimanje kod prodavatelja, dostava na adresu.',
    title: 'Prijevoz automobila iz Njemačke – od 550 €',
    desc: 'Prijevoz kupljenog automobila iz Njemačke i Austrije u Hrvatsku na autotransporteru. Preuzimanje kod prodavatelja ili dilera, okvirne cijene po regiji.',
    intro: 'Kupili ste auto u Njemačkoj? Preuzimamo ga kod prodavatelja, provjerimo papire i dovezemo na vašu adresu u Hrvatskoj, bez privremenih tablica i vožnje preko pola Europe.',
    table: [
      ['Bavarska (München, Nürnberg)', '550–700 €', 'do Zagreba'],
      ['Baden-Württemberg, Hessen', '650–800 €', 'do Zagreba'],
      ['Sjeverna Rajna-Vestfalija', '750–900 €', 'do Zagreba'],
      ['Sjever (Hamburg, Berlin)', '850–1.050 €', 'do Zagreba'],
      ['Austrija', '350–550 €', 'do Zagreba'],
      ['Dostava dalje od Zagreba', '+0,8 € po km', '']
    ],
    points: ['Javite adresu prodavatelja i dokumente koje treba preuzeti.', 'Vozilo osiguravamo za vrijeme prijevoza.', 'Carina nije potrebna za vozila iz EU; prijevozni list dobivate uz vozilo.'],
    faq: [['Trebam li ići po auto osobno?', 'Ne. Dovoljno je punomoć ili potvrda prodavatelja da vozilo predaje nama.'], ['Koliko traje?', 'Najčešće 4–10 dana, ovisno o tome kad transporter vozi iz te regije.']]
  },
  {
    slug: 'prijevoz-motora', name: 'Prijevoz motora', icon: 'moto', from: 'od 0,6 €/km',
    short: 'Motocikl, skuter ili quad, učvršćen trakama.',
    title: 'Prijevoz motocikla kombijem – od 0,6 € po km',
    desc: 'Prijevoz motocikla, skutera ili quada kombijem s rampom i trakama. Okvirna cijena po kilometru, po cijeloj Hrvatskoj.',
    intro: 'Motocikl vozimo u zatvorenom kombiju, na rampi i s trakama za učvršćenje, tako da ne putuje izložen vremenu.',
    table: [
      ['Skuter u istom gradu', '40–60 €', ''],
      ['Motocikl, po kilometru', '0,60–0,80 €', 'najmanje 70 €'],
      ['Primjer: Zagreb – Split', '250–320 €', '410 km'],
      ['Primjer: Zagreb – Osijek', '180–230 €', '280 km']
    ],
    points: ['Spremnik ne mora biti prazan, ali neka bude ispod pola.', 'Kofere i opremu možete poslati uz motocikl.'],
    faq: [['Može li motocikl biti neispravan?', 'Može, dovoljno je da ga se može gurati.']]
  },
  {
    slug: 'prijevoz-plovila', name: 'Prijevoz plovila', icon: 'boat', from: 'od 1,2 €/km',
    short: 'Gumenjak, pasara ili gliser na prikolici.',
    title: 'Prijevoz plovila i čamaca – od 1,2 € po km',
    desc: 'Prijevoz gumenjaka, pasare, glisera i manjih brodica na prikolici, do i od marine. Okvirna cijena po kilometru.',
    intro: 'Manje brodice do oko 7 metara vozimo na prikolici, s vlastitom ili našom prikolicom, do marine, servisa ili zimovališta.',
    table: [
      ['Gumenjak ili kajak (u kombiju)', 'od 60 €', ''],
      ['Brodica do 6 m na prikolici', '1,20–1,50 € po km', 'najmanje 120 €'],
      ['Spuštanje u more ili vađenje', 'na upit', 'ovisi o marini']
    ],
    points: ['Javite duljinu, širinu i težinu plovila s motorom.', 'Za veća plovila potrebna je posebna dozvola, pa ih vozimo na upit.'],
    faq: [['Imate li prikolicu?', 'Imamo prikolicu za plovila do oko 6 m i 1.500 kg.']]
  },
  {
    slug: 'vucna-sluzba', name: 'Vučna služba', icon: 'tow', from: 'od 50 €',
    short: 'Pokvareno ili havarirano vozilo do servisa.',
    title: 'Vučna služba – izlazak od 50 €, po Hrvatskoj',
    desc: 'Vučna služba i šlep za pokvarena i havarirana vozila. Izlazak od 50 €, prijevoz do servisa ili kuće po cijeloj Hrvatskoj.',
    intro: 'Auto ne pali ili je stao na cesti? Dolazimo s autotransporterom i vozimo ga do servisa, kuće ili otpada.',
    table: [
      ['Izlazak i utovar', '50–70 €', 'u gradu'],
      ['Po kilometru', '1,20 €', 's teretom'],
      ['Primjer: unutar Zagreba', '60–90 €', ''],
      ['Noćni rad i vikend', '+30 %', '']
    ],
    points: ['Javite gdje je vozilo i može li se upravljati kotačima.', 'Na autocesti zovite HAK ili koncesionara autoceste; mi vozimo dalje od izlaza.'],
    faq: [['Vozite li noću?', 'Po dogovoru, uz doplatu od 30 %.']]
  },
  {
    slug: 'prijevoz-strojeva', name: 'Strojevi i oprema', icon: 'machine', from: 'od 1,3 €/km',
    short: 'Mini bager, viličar, alati, oprema za radionicu.',
    title: 'Prijevoz strojeva i opreme – mini bager, viličar',
    desc: 'Prijevoz manjih strojeva i opreme: mini bager, viličar, valjak, alatni strojevi. Na prikolici do 3,5 t, okvirna cijena po km.',
    intro: 'Strojeve do 3,5 tone vozimo na prikolici s rampom, a opremu za radionicu i ugostiteljstvo u kombiju s rampom.',
    table: [
      ['Polazak i utovar', '80 €', ''],
      ['Po kilometru', '1,30–1,60 €', 'ovisno o težini'],
      ['Oprema za radionicu (u kombiju)', 'kao dio kombija', 'vidi cjenik']
    ],
    points: ['Javite masu i dimenzije stroja te ima li vlastiti pogon.', 'Za teže strojeve preporučujemo upit s fotografijom.'],
    faq: [['Koliko teški strojevi?', 'Do 3,5 tone na prikolici. Teže vozimo na upit, kamionom partnera.']]
  },
  {
    slug: 'selidbe-njemacka-hrvatska', name: 'Selidbe Njemačka – Hrvatska', icon: 'globe', from: 'od 950 €',
    short: 'Povratak kući ili odlazak na rad, s carinom bez brige.',
    title: 'Selidbe Njemačka – Hrvatska kombijem – od 950 €',
    desc: 'Selidba iz Njemačke u Hrvatsku i obrnuto. Dio kombija od 400 €, cijeli kombi od 950 €. Okvirne cijene po regiji, bez skrivenih troškova.',
    intro: 'Vraćate se iz Njemačke ili odlazite tamo na rad? Vozimo dio kombija kad imate nekoliko kutija i komada namještaja, ili cijeli kombi za manji stan.',
    table: [
      ['Dio kombija (do 1/3)', '400–600 €', 'kutije, nekoliko komada'],
      ['Cijeli kombi, Bavarska', '950–1.200 €', 'do Zagreba'],
      ['Cijeli kombi, srednja Njemačka', '1.100–1.400 €', 'do Zagreba'],
      ['Cijeli kombi, sjever', '1.300–1.700 €', 'do Zagreba'],
      ['Utovar i istovar, 2 radnika', '+120–200 €', '']
    ],
    points: ['Za selidbe unutar EU carina nije potrebna.', 'Popis stvari pomaže da cijena bude fiksna.', 'Dostava dalje od Zagreba: +0,8 € po km.'],
    faq: [['Koliko unaprijed rezervirati?', '2–3 tjedna, a ljeti i krajem godine i ranije.'], ['Mogu li poslati samo nekoliko kutija?', 'Da, kao dio kombija, kad kombi već vozi tu relaciju.']]
  },
  {
    slug: 'selidbe-austrija-hrvatska', name: 'Selidbe Austrija – Hrvatska', icon: 'globe', from: 'od 650 €',
    short: 'Beč, Graz, Linz, Salzburg i natrag.',
    title: 'Selidbe Austrija – Hrvatska kombijem – od 650 €',
    desc: 'Selidba iz Austrije u Hrvatsku i obrnuto: Beč, Graz, Linz, Salzburg, Innsbruck. Dio kombija ili cijeli kombi, okvirna cijena odmah.',
    intro: 'Austrija je blizu, pa je selidba kombijem brza i povoljna. Vozimo iz svih većih gradova, s utovarom i istovarom po dogovoru.',
    table: [
      ['Dio kombija (do 1/3)', '250–400 €', ''],
      ['Cijeli kombi, Graz', '650–800 €', 'do Zagreba'],
      ['Cijeli kombi, Beč, Linz', '800–1.000 €', 'do Zagreba'],
      ['Cijeli kombi, Salzburg, Innsbruck', '950–1.250 €', 'do Zagreba']
    ],
    points: ['Selidba je najčešće gotova u 1–2 dana.', 'Za selidbe unutar EU carina nije potrebna.'],
    faq: [['Vozite li i u Austriju?', 'Da, u oba smjera, po istim cijenama.']]
  },
  {
    slug: 'medunarodne-selidbe', name: 'Međunarodne selidbe', icon: 'globe', from: 'od 1 €/km',
    short: 'Selidbe po Europi, uključujući Švicarsku i Irsku.',
    title: 'Međunarodne selidbe kombijem – Europa',
    desc: 'Međunarodne selidbe kombijem po Europi: Njemačka, Austrija, Slovenija, Italija, Švicarska, Irska, Skandinavija. Okvirna cijena po kilometru.',
    intro: 'Selimo kombijem po cijeloj Europi. Za zemlje izvan EU (Švicarska, Norveška, UK, BiH, Srbija) pomažemo s carinskim papirima.',
    table: [
      ['Cijeli kombi, po kilometru', '1,00–1,30 €', 'cestarine uključene'],
      ['Dio kombija', 'od 350 €', 'na redovnim relacijama'],
      ['Carinska dokumentacija (izvan EU)', 'od 80 €', '']
    ],
    points: ['Slovenija, Italija, Njemačka i Austrija voze se tjedno.', 'Za izvan EU treba popis stvari s procjenom vrijednosti.'],
    faq: [['Vozite li u BiH i Srbiju?', 'Da, uz carinske papire. Javite se 7 dana ranije.']]
  },
  {
    slug: 'studentske-selidbe', name: 'Studentske selidbe', icon: 'student', from: 'od 60 €',
    short: 'Kutije, krevet i stol, u studentski grad i natrag.',
    title: 'Studentske selidbe – od 60 €',
    desc: 'Povoljne studentske selidbe kombijem: kutije, krevet, stol i stvari u Zagreb, Split, Rijeku ili Osijek i natrag kući.',
    intro: 'Početak i kraj semestra su najčešći termini za selidbu studenata. Povratnom turom vozimo kutije i manji namještaj po najnižoj cijeni.',
    table: [
      ['Selidba u istom gradu', '60–100 €', 'do 15 kutija i 2–3 komada'],
      ['Između gradova', 'od 70 €', 'povratnom turom'],
      ['Doma za praznike', 'od 40 €', 'samo kutije']
    ],
    points: ['Rezervirajte termin 1–2 tjedna ranije u rujnu i srpnju.', 'Kutije zatvorite i označite.'],
    faq: [['Mogu li ići sa stvarima u kombiju?', 'Može jedna osoba, ako ima mjesta u kabini.']]
  },
  {
    slug: 'uredske-selidbe', name: 'Uredske selidbe', icon: 'office', from: 'od 300 €',
    short: 'Ured, arhiva i oprema, vikendom ako treba.',
    title: 'Selidba ureda i poslovnih prostora – od 300 €',
    desc: 'Selidba ureda, arhive i poslovne opreme kombijem, vikendom i izvan radnog vremena. R1 račun i fiksna cijena prije početka.',
    intro: 'Ured selimo vikendom ili navečer, da ne stane posao. Prije selidbe dolazimo na pregled i dajemo fiksnu cijenu.',
    table: [
      ['Mali ured (do 5 radnih mjesta)', '300–500 €', 'u istom gradu'],
      ['Srednji ured (do 15 radnih mjesta)', '600–1.100 €', ''],
      ['Arhiva i dokumentacija', 'po kutiji', 'na upit'],
      ['Rad vikendom', '+15 %', '']
    ],
    points: ['Besplatan pregled prostora u Zagrebu, Splitu, Rijeci i Osijeku.', 'R1 račun za tvrtke.'],
    faq: [['Izdajete li R1 račun?', 'Da, za sve usluge.']]
  },
  {
    slug: 'odvoz-glomaznog-otpada', name: 'Odvoz glomaznog otpada', icon: 'trash', from: 'od 60 €',
    short: 'Stari namještaj i aparati, s utovarom.',
    title: 'Odvoz glomaznog otpada i starog namještaja – od 60 €',
    desc: 'Odvoz starog namještaja, aparata i glomaznog otpada kombijem, s utovarom. Odvozimo na reciklažno dvorište, okvirna cijena odmah.',
    intro: 'Stari kauč, ormar ili perilica? Utovarimo i odvezemo na reciklažno dvorište, a vi ne morate čekati termin komunalnog odvoza.',
    table: [
      ['Do 3 komada', '60–90 €', 's utovarom'],
      ['Pola kombija', '120–160 €', ''],
      ['Pun kombi', '200–280 €', ''],
      ['Naknada odlagališta', 'po stvarnom trošku', 'ako se naplaćuje']
    ],
    points: ['Ne odvozimo građevinski otpad s azbestom ni opasni otpad.', 'Javite kat i ima li lift.'],
    faq: [['Gdje završava otpad?', 'Na reciklažnom dvorištu ili kod ovlaštenog sakupljača.']]
  }
];

const HOME_FAQ = [
  ['Koliko košta kombi prijevoz?', 'Unutar grada kombi s vozačem stoji 35 € po satu. Između gradova cijena ovisi o udaljenosti: cijeli kombi stoji okvirno 40 € + 0,80 € po km, a dio kombija oko trećine toga. Točnu okvirnu cijenu za vašu relaciju vidite odmah u traci na vrhu stranice.'],
  ['Što je povratna tura i zašto je jeftinija?', 'Kombi koji je dostavio teret ionako se vraća prazan. Ako vaš teret ide u istom smjeru, plaćate samo dio vožnje, najčešće 30–40 % manje od posebne vožnje.'],
  ['Je li okvirna cijena konačna?', 'Okvirna cijena vrijedi za uobičajen teret i pristup. Nakon upita dobivate potvrđenu cijenu koja se ne mijenja ako je opis tereta točan.'],
  ['Pomaže li vozač kod utovara?', 'Kod jednog komada ili nekoliko kutija vozač pomaže bez doplate. Za selidbe dolaze dva radnika, što je uključeno u cijenu selidbe.'],
  ['Je li teret osiguran?', 'Da, teret je osiguran za vrijeme prijevoza. Za vrijedne stvari javite vrijednost u upitu.'],
  ['Kako se plaća?', 'Gotovinom ili karticom vozaču, ili uplatom na račun. Tvrtke dobivaju R1 račun.']
];

module.exports = { ICONS, icon, CARGO, SERVICES, HOME_FAQ };
