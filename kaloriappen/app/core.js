/* Kaloriappens logik. Samma fil körs i servern (Node) och i webbläsaren. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Core = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- Startdata ----------
     Näringsvärden är cirkavärden per 100 g/ml, eller per styck när enheten är st.
     Kolumner: id, namn, enhet, kcal, protein, avdelning, hållbarhet i dagar, förpackning */
  const ING = [
    ['banan', 'Banan', 'st', 105, 1.3, 'Frukt och grönt', 5, 1],
    ['avokado', 'Avokado', 'st', 240, 3, 'Frukt och grönt', 4, 1],
    ['lok', 'Gul lök', 'st', 40, 1, 'Frukt och grönt', 30, 1],
    ['paprika', 'Paprika', 'st', 40, 1.3, 'Frukt och grönt', 8, 1],
    ['gurka', 'Gurka', 'st', 40, 2, 'Frukt och grönt', 7, 1],
    ['potatis', 'Potatis', 'g', 77, 2, 'Frukt och grönt', 21, 1000],
    ['brod', 'Bröd, skivor', 'st', 90, 3, 'Bröd', 6, 16],
    ['tortilla', 'Tortillabröd', 'st', 190, 5, 'Bröd', 60, 8],
    ['mjolk', 'Mjölk 3 %', 'ml', 60, 3.4, 'Mejeri och ägg', 8, 1500],
    ['yoghurt', 'Turkisk yoghurt 10 %', 'g', 118, 5, 'Mejeri och ägg', 14, 1000],
    ['gradde', 'Matgrädde 15 %', 'ml', 160, 3, 'Mejeri och ägg', 14, 250],
    ['graddfil', 'Gräddfil', 'g', 130, 3, 'Mejeri och ägg', 14, 300],
    ['ost', 'Ost', 'g', 370, 26, 'Mejeri och ägg', 30, 500],
    ['smor', 'Smör eller margarin', 'g', 720, 0.5, 'Mejeri och ägg', 60, 500],
    ['agg', 'Ägg', 'st', 80, 7, 'Mejeri och ägg', 28, 12],
    ['keso', 'Keso', 'g', 97, 12, 'Mejeri och ägg', 10, 500],
    ['kyckling', 'Kycklinglårfilé', 'g', 155, 18, 'Kött, fisk och chark', 3, 700],
    ['fars', 'Nötfärs', 'g', 190, 19, 'Kött, fisk och chark', 3, 500],
    ['kottbullar', 'Köttbullar', 'g', 230, 14, 'Kött, fisk och chark', 14, 600],
    ['falukorv', 'Falukorv', 'g', 250, 9, 'Kött, fisk och chark', 21, 800],
    ['skinka', 'Skinka, pålägg', 'g', 110, 20, 'Kött, fisk och chark', 10, 150],
    ['lax', 'Laxfilé, fryst', 'g', 200, 20, 'Frys', 180, 500],
    ['gronsaker', 'Grönsaksmix, fryst', 'g', 45, 2.5, 'Frys', 270, 600],
    ['blabar', 'Blåbär, frysta', 'g', 50, 0.7, 'Frys', 270, 500],
    ['mango', 'Mango, fryst', 'g', 62, 0.7, 'Frys', 270, 500],
    ['glass', 'Vaniljglass', 'g', 200, 3.5, 'Frys', 180, 500],
    ['havre', 'Havregryn', 'g', 370, 13, 'Skafferi', 300, 1500],
    ['jordnot', 'Jordnötssmör', 'g', 620, 25, 'Skafferi', 180, 350],
    ['granola', 'Granola', 'g', 440, 10, 'Skafferi', 150, 500],
    ['honung', 'Honung', 'g', 320, 0.3, 'Skafferi', 365, 350],
    ['ris', 'Ris, okokt', 'g', 355, 7, 'Skafferi', 365, 1000],
    ['pasta', 'Pasta, okokt', 'g', 360, 12, 'Skafferi', 365, 1000],
    ['tomat', 'Krossade tomater', 'g', 25, 1.2, 'Skafferi', 365, 400],
    ['pesto', 'Pesto', 'g', 450, 5, 'Skafferi', 120, 190],
    ['kokos', 'Kokosmjölk', 'ml', 180, 1.6, 'Skafferi', 365, 400],
    ['curry', 'Röd currypasta', 'g', 120, 2, 'Skafferi', 180, 110],
    ['tacokrydda', 'Tacokrydda, påse', 'st', 80, 2, 'Skafferi', 365, 1],
    ['salsa', 'Tacosås', 'g', 40, 1, 'Skafferi', 60, 230],
    ['ketchup', 'Ketchup', 'g', 100, 1.2, 'Skafferi', 180, 1000],
    ['lingon', 'Lingonsylt', 'g', 170, 0.3, 'Skafferi', 120, 400],
    ['olja', 'Olja', 'ml', 810, 0, 'Skafferi', 365, 500],
    ['protein', 'Proteinpulver', 'g', 380, 75, 'Skafferi', 365, 1000],
    ['kakao', 'Kakao', 'g', 380, 20, 'Skafferi', 365, 200],
    ['notter', 'Cashewnötter', 'g', 590, 18, 'Skafferi', 120, 200],
    ['juice', 'Apelsinjuice', 'ml', 45, 0.7, 'Mejeri och ägg', 10, 1000]
  ];

  /* Kolhydrater och fett, samma bas som ovan */
  const KF = { banan: [23, 0.3], avokado: [3, 23], lok: [8, 0.1], paprika: [7, 0.4], gurka: [6, 0.4], potatis: [16, 0.1], brod: [15.5, 1.5], tortilla: [30, 5], mjolk: [4.8, 3], yoghurt: [4.5, 9], gradde: [4, 15], graddfil: [4, 11.5], ost: [0.5, 29], smor: [0.7, 80], agg: [0.3, 5.6], keso: [3, 4], kyckling: [0, 9], fars: [0, 12.5], kottbullar: [8, 15.5], falukorv: [6, 21], skinka: [1, 3], lax: [0, 13.5], gronsaker: [6, 0.5], blabar: [10, 0.5], mango: [14, 0.4], glass: [22, 11], havre: [59, 7], jordnot: [13, 51], granola: [62, 16], honung: [80, 0], ris: [79, 0.7], pasta: [72, 1.8], tomat: [4, 0.2], pesto: [6, 44], kokos: [2.5, 18.5], curry: [12, 6], tacokrydda: [14, 1.5], salsa: [8, 0.3], ketchup: [23, 0.1], lingon: [41, 0.3], olja: [0, 90], protein: [7, 6], kakao: [14, 21], notter: [27, 46], juice: [10, 0.1] };

  /* typ: frukost, mat (lunch/middag), mellis, shake, till (gott bredvid)
     g = tillbehör som passar till rätten */
  const MEALS = [
    ['s_jordnot', 'Shake med banan och jordnötssmör', 'shake', { mjolk: 400, banan: 1, jordnot: 30, havre: 40, protein: 25 }, 'Mixa havren först med lite mjölk. Tillsätt resten och kör 40 sekunder.', []],
    ['s_choklad', 'Chokladshake', 'shake', { mjolk: 400, banan: 1, kakao: 15, havre: 40, protein: 25, honung: 15 }, 'Mixa allt slätt. Extra god med fryst banan.', []],
    ['s_blabar', 'Blåbärsshake', 'shake', { mjolk: 300, yoghurt: 150, blabar: 120, havre: 40, honung: 20, protein: 20 }, 'Mixa yoghurt, mjölk och bär. Tillsätt havre och honung och kör en gång till.', []],
    ['s_mango', 'Mangosmoothie med yoghurt', 'shake', { yoghurt: 200, mango: 150, juice: 200, honung: 20, havre: 30 }, 'Mixa allt. Späd med mer juice om den blir tjock.', []],
    ['s_glass', 'Milkshake med vaniljglass', 'shake', { mjolk: 300, glass: 150, protein: 25 }, 'Mixa kort så att den förblir tjock.', []],
    ['grot', 'Gröt med banan och jordnötssmör', 'frukost', { havre: 80, mjolk: 300, banan: 1, jordnot: 25 }, 'Koka havren i mjölken på låg värme i 3 minuter. Toppa.', ['mackor', 'juiceglas']],
    ['yogran', 'Yoghurt med granola och bär', 'frukost', { yoghurt: 300, granola: 70, blabar: 70, honung: 10 }, 'Tina bären i micron 30 sekunder och rör ner.', ['mackor', 'juiceglas']],
    ['aggmacka', 'Äggröra, rostat bröd och avokado', 'frukost', { agg: 3, brod: 3, smor: 15, avokado: 0.5, ost: 20 }, 'Rör äggen i smör på låg värme. Lägg på brödet med avokado.', ['mjolkglas', 'juiceglas']],
    ['overnight', 'Kall havregröt över natten', 'frukost', { havre: 80, mjolk: 200, yoghurt: 100, blabar: 80, honung: 15 }, 'Rör ihop kvällen innan och ställ i kylen.', ['mackor']],
    ['bolognese', 'Pasta med köttfärssås', 'mat', { pasta: 110, fars: 140, tomat: 130, lok: 0.5, olja: 8, ost: 20 }, 'Bryn lök och färs, häll i tomaterna och låt puttra medan pastan kokar.', ['mjolkglas', 'brodsmor']],
    ['tacos', 'Tacos i tortillabröd', 'mat', { tortilla: 3, fars: 130, tacokrydda: 0.3, ost: 30, graddfil: 40, salsa: 40, gurka: 0.25 }, 'Bryn färsen med krydda och lite vatten. Fyll bröden.', ['mjolkglas']],
    ['kycklingris', 'Kyckling, ris och grönsaker', 'mat', { kyckling: 200, ris: 100, gronsaker: 150, olja: 12 }, 'Stek kycklingen genomstekt, 72 grader i mitten. Fräs grönsakerna sist.', ['mjolkglas']],
    ['curry_k', 'Röd curry med kyckling och ris', 'mat', { kyckling: 180, ris: 90, kokos: 130, curry: 20, paprika: 0.5 }, 'Fräs currypastan, häll i kokosmjölken och låt kycklingen koka klar i såsen.', []],
    ['pestopasta', 'Pestopasta med kyckling', 'mat', { pasta: 110, kyckling: 150, pesto: 40, ost: 15 }, 'Koka pastan, stek kycklingen och vänd ihop allt med pesto.', ['mjolkglas', 'brodsmor']],
    ['kottbullar_m', 'Köttbullar med makaroner', 'mat', { kottbullar: 180, pasta: 100, ketchup: 30, smor: 10 }, 'Stek köttbullarna medan pastan kokar.', ['mjolkglas']],
    ['kottbullar_p', 'Köttbullar, potatis och lingon', 'mat', { kottbullar: 200, potatis: 350, gradde: 60, lingon: 40 }, 'Koka potatisen. Gör sås av grädden i stekpannan.', ['mjolkglas']],
    ['stroganoff', 'Korv stroganoff med ris', 'mat', { falukorv: 160, ris: 90, gradde: 100, tomat: 80, lok: 0.5 }, 'Fräs korv och lök, tillsätt tomat och grädde och låt puttra 8 minuter.', ['mjolkglas']],
    ['laxpotatis', 'Lax med potatis och kall sås', 'mat', { lax: 170, potatis: 350, graddfil: 80, smor: 15 }, 'Ugn 200 grader, cirka 15 minuter för tinad lax.', ['brodsmor']],
    ['aggris', 'Stekt ris med ägg', 'mat', { ris: 110, agg: 3, gronsaker: 150, olja: 15 }, 'Bäst med kallt kokt ris. Stek hårt, rör ner äggen sist.', ['mjolkglas']],
    ['m_macka', 'Två ostmackor med skinka och ett glas mjölk', 'mellis', { brod: 2, smor: 10, ost: 30, skinka: 30, mjolk: 200 }, '', []],
    ['m_kvarg', 'Yoghurt med nötter och honung', 'mellis', { yoghurt: 200, notter: 30, honung: 10 }, '', []],
    ['m_notter', 'Banan, jordnötssmör och mjölk', 'mellis', { banan: 1, jordnot: 30, mjolk: 250 }, '', []],
    ['m_quesadilla', 'Quesadilla med ost och skinka', 'mellis', { tortilla: 2, ost: 40, skinka: 30, salsa: 20 }, 'Vik ihop och stek torrt på båda sidor tills osten smält.', []],
    ['m_keso', 'Keso på rostat bröd med avokado', 'mellis', { brod: 2, keso: 120, avokado: 0.5 }, '', []],
    ['mjolkglas', 'Ett stort glas mjölk', 'till', { mjolk: 300 }, '', []],
    ['juiceglas', 'Ett glas juice', 'till', { juice: 250 }, '', []],
    ['mackor', 'En ostmacka', 'till', { brod: 1, smor: 7, ost: 20 }, '', []],
    ['brodsmor', 'Två brödskivor med smör', 'till', { brod: 2, smor: 14 }, '', []]
  ];

  const SECTIONS = ['Frukt och grönt', 'Bröd', 'Mejeri och ägg', 'Kött, fisk och chark', 'Frys', 'Skafferi', 'Hälsa', 'Övrigt'];
  const TYPES = { frukost: 'Frukost', mat: 'Lunch och middag', mellis: 'Mellanmål', shake: 'Shake', till: 'Gott till' };
  /* slut = klockslag då måltiden räknas som passerad, w = andel av dagens mål */
  const SLOTS = [
    { id: 'frukost', namn: 'Frukost', slut: 10.5, w: 0.22, typer: ['frukost'] },
    { id: 'lunch', namn: 'Lunch', slut: 14.5, w: 0.26, typer: ['mat'] },
    { id: 'mellis', namn: 'Mellanmål', slut: 17, w: 0.14, typer: ['mellis', 'shake'] },
    { id: 'middag', namn: 'Middag', slut: 21, w: 0.26, typer: ['mat'] },
    { id: 'kvall', namn: 'Kväll', slut: 28, w: 0.12, max: 850, typer: ['shake', 'mellis'] }
  ];
  const DAY = 864e5;

  /* ---------- Hjälp ---------- */
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const diffDays = (a, b) => Math.round((parse(a) - parse(b)) / DAY);
  /* Matdygnet bryts 04:00, så en sen shake hör till samma dag */
  const dayOf = now => { const d = new Date(now); d.setHours(d.getHours() - 4); return iso(d); };
  const hourOf = now => { const d = new Date(now), h = d.getHours() + d.getMinutes() / 60; return h < 4 ? h + 24 : h; };
  const r1 = n => Math.round(n * 10) / 10, r2 = n => Math.round(n * 100) / 100;
  const clone = o => JSON.parse(JSON.stringify(o));
  const num = (v, min, max, name) => {
    const n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.').replace(/\s/g, ''));
    if (!isFinite(n) || n < min || n > max) throw new Error(name + ' ska vara mellan ' + min + ' och ' + max + '.');
    return n;
  };
  const text = (v, name, max = 80) => {
    const s = String(v == null ? '' : v).trim().slice(0, max);
    if (!s) throw new Error(name + ' saknas.');
    return s;
  };
  const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && iso(parse(s)) === s;
  const uid = s => 'n' + (s.seq = (s.seq || 0) + 1);

  function initial() {
    const s = {
      v: 1, seq: 0,
      settings: {
        kon: 'man', alder: 30, langd: 175, vikt: 70, aktivitet: 1.55, overskott: 300, goal: 0, klar: false,
        dagar: 4, todo: '', notify: '', ai: '', tider: ['10:30', '15:00', '20:30'], autolista: false,
        extra: 0, tunga: [], malvikt: 0, rost: false, person: '', affar: [],
        sens: { a: '', r: '', m: '', s: '', z: '' }, klockmal: true, passauto: true, passmin: 60, jamna: true,
        vatten: true, matvatten: true, vattenmal: 2000, vattentider: ['14:00', '18:00'], kreatin: true, kreatintid: '09:30',
        kort: false, lampa: '', lampapa: false, lamptand: false, lampgrans: 300,
        passtid: '', passlangd: 75, passnotis: true, matsack: true, jobb: [1, 2, 3, 4, 5], jobbfran: '07:00', jobbtill: '16:00', packtid: '20:00',
        medprivat: true, paus: '', hogtalare: false, hogtal: '', tts: '', tema: 'skiv', lage: 'auto', enkel: false
      },
      ing: {}, meals: {}, pantry: [], log: [], list: [], weights: [], haRemove: [], valt: false,
      menu: {}, boxes: [], heavy: {}, goals: {}, nag: {},
      act: {}, bas: {}, water: {}, krea: {}, lifts: [], lamp: null, pass: {}, pack: {}, vila: {}, regler: [], bulk: null, tillskott: [], tagit: {}, drag: {}, glas: { day: '', l: [] }, pamint: { day: '', k: {} }
    };
    for (const [id, n, u, kcal, p, sec, shelf, pack] of ING) s.ing[id] = { n, u, kcal, p, k: KF[id][0], f: KF[id][1], sec, shelf, pack, on: true, min: 0 };
    for (const [id, n, t, items, how, g] of MEALS) s.meals[id] = { n, t, items, how, g, on: true, fav: false };
    s.settings.goal = calcGoal(s.settings);
    return s;
  }

  /* Fyller på fält som saknas i data från äldre versioner */
  /* ---------- Vätska ----------
     Alla alkoholfria drycker räknas. Loggade drycker har ml på posten, vatten från knapparna ligger i s.water. */
  const BOOZE = /\b(starkol|folkol|ol|vin|rodvin|vitt vin|cider|sprit|whisky|vodka|rom|gin|drink|champagne|prosecco)\b/, DRINK = /nocco|celsius|red ?bull|monster|powerking|funktionsdryck|energidryck|sportdryck|proteindryck|vitamin well|lask\b|lasken|\bcola|coca|pepsi|fanta|sprite|\bzero\b|dricka|dryck|\bjuice|\bsaft|vatten\b|ramlosa|loka\b|kaffe\b|latte\b|cappuccino|\bte\b|smoothie|shake\b|drickkvarg|drick-kvarg|drickyoghurt|\bmjolk\b/;
  const isDrink = (name, cats = '') => { const t = ascii(name); return !BOOZE.test(t.replace(/alkoholfri\w*( ol| vin| cider)?/, '')) && !/alcoholic-beverages/.test(cats.replace(/non-alcoholic-beverages/g, '')) && !/choklad ?dryckspulver|pulver\b|brod|bulle|kaka|glass\b/.test(t) && (DRINK.test(t) || /en:(beverages|carbonated-drinks|energy-drinks|waters|juices)/.test(cats)); };
  /* Dryckesmängd i en rätt: mjölk, juice och liknande i shakes, mellanmål och glas bredvid maten */
  const mealMl = (s, m, items) => ['shake', 'till', 'mellis'].includes(m.t) ? Math.round(Object.keys(items).reduce((a, g) => a + (s.ing[g] && s.ing[g].u === 'ml' && !['olja', 'gradde', 'kokos'].includes(g) && !/olja|gradde/.test(ascii(s.ing[g].n)) ? items[g] : 0), 0)) : 0;
  /* Vatten i mat. Det som inte är protein, kolhydrater, fett, fibrer eller salt är vatten.
     Styckvaror har uppskattade ml per styck. Ris och pasta suger upp kokvatten, kött och fisk tappar en del i pannan. */
  const PIECE = { banan: 88, avokado: 110, lok: 88, paprika: 138, gurka: 285, brod: 13, tortilla: 19, agg: 42, tacokrydda: 1 }, SOAK = /\b(ris|jasminris|basmatiris|pasta|spagetti|spaghetti|makaroner|penne|nudlar|couscous|bulgur|quinoa|linser)\b/, RAW = /kyckling|fars\b|lax|torsk|biff|kott\b|karre|kotlett|flask/;
  const wet = (x, rest = 2) => Math.max(0, Math.min(100, 100 - (x.p || 0) - (x.k || 0) - (x.f || 0) - rest));
  const ingWat = (id, i, q) => { if (i.u === 'st') return (PIECE[id] || 0) * q; const n = ascii(i.n); if (id === 'olja' || /\bolja|olja\b/.test(n)) return 0; const w = wet(i, i.kcal > 300 ? 8 : 2); return q / 100 * (w < 15 && SOAK.test(n) ? w + 140 : RAW.test(n) && w > 55 ? w * 0.7 : w); };
  const mealWat = (s, m, items) => { let w = 0; const dr = ['shake', 'till', 'mellis'].includes(m.t); for (const g in items) { const i = s.ing[g]; if (i && !(dr && mealMl(s, m, { [g]: items[g] }))) w += ingWat(g, i, items[g]); } return Math.round(w); };
  const foodMl = (s, day) => s.log.reduce((a, l) => a + (l.day === day ? l.wat || 0 : 0), 0);
  const lastGlass = (s, day) => Math.min(s.water[day] || 0, (s.glas.day === day && s.glas.l[s.glas.l.length - 1]) || 250);
  const loggedMl = (s, day) => s.log.reduce((a, l) => a + (l.day === day ? l.ml || 0 : 0), 0), waterOf = (s, day) => (s.water[day] || 0) + loggedMl(s, day) + (s.settings.matvatten ? foodMl(s, day) : 0);

  function upgrade(d) {
    const i = initial(), s = { ...i, ...d, settings: { ...i.settings, ...d.settings } };
    /* Kreatin hade en egen ruta före 2.6 och blir nu ett vanligt tillskott */
    if (!d.tillskott && s.settings.kreatin) {
      const t = s.settings.kreatintid; s.tillskott = [{ id: 'kreatin', n: 'Kreatin', dos: '', typ: 'tillskott', tider: t ? [t] : [], mat: [], dagar: [], igen: false, fran: addDays(dayOf(new Date()), -1) }]; s.tagit = {};
      for (const day in s.krea) if (s.krea[day]) s.tagit[day] = { kreatin: { [t ? 't' + t : 'd']: 1 } };
    }
    s.settings.sens = { ...i.settings.sens, ...s.settings.sens };
    for (const id in s.ing) { const g = s.ing[id], kf = KF[id] || [0, 0]; if (g.k == null) g.k = kf[0]; if (g.f == null) g.f = kf[1]; if (g.min == null) g.min = 0; }
    for (const l of s.log) if (l.k == null) { const c = l.meal && s.meals[l.meal] ? calc(s, s.meals[l.meal], l.portion || 1) : { k: 0, f: 0 }; l.k = c.k; l.f = c.f; }
    const idag = dayOf(new Date());
    for (const l of s.log) if (l.ml == null) { const m = l.meal && !l.box && s.meals[l.meal]; l.ml = m ? mealMl(s, m, calc(s, m, l.portion || 1).items) : !l.meal && l.day === idag && isDrink(l.n) ? 330 : 0; }
    for (const l of s.log) if (l.wat == null) { const m = l.meal && s.meals[l.meal]; l.wat = m ? mealWat(s, m, calc(s, m, l.portion || 1).items) : 0; }
    return s;
  }

  /* Mifflin-St Jeor gånger aktivitet, plus överskott, avrundat till 50 */
  const maintenance = p => Math.round((10 * p.vikt + 6.25 * p.langd - 5 * p.alder + (p.kon === 'man' ? 5 : -161)) * p.aktivitet);
  const calcGoal = p => Math.round((maintenance(p) + p.overskott) / 50) * 50;
  /* Paus: till och med ett datum. Pausade dagar räknas inte som missade. */
  const paused = (s, day) => !!s.settings.paus && day <= s.settings.paus;

  /* ---------- Apple Watch ----------
     s.act[datum] = { a: aktiv energi, r: viloenergi, m: träningsminuter, s: steg, h: klockslag för avläsningen } */
  const bmr = p => Math.round(10 * p.vikt + 6.25 * p.langd - 5 * p.alder + (p.kon === 'man' ? 5 : -161));
  function typical(s, day, key) {
    const v = []; for (let i = 1; i <= 21 && v.length < 14; i++) { const x = s.act[addDays(day, -i)]; if (x && x.h >= 18 && x[key] != null) v.push(x[key]); }
    if (v.length < 5) return null; v.sort((a, b) => a - b); return v[v.length >> 1];
  }
  /* Mer rörelse än vanligt höjer målet med halva skillnaden, högst 500 kcal */
  function watchAdd(s, day) {
    const x = s.act[day], t = s.settings.klockmal && x && x.a != null ? typical(s, day, 'a') : null;
    return t == null || x.a - t < 100 ? 0 : Math.min(500, Math.max(0, Math.round((x.a - t) * 0.5 / 25) * 25));
  }
  const heavyDay = (s, day) => { if (day in s.heavy) return s.heavy[day]; const x = s.act[day]; return s.settings.passauto && x && x.m != null ? x.m >= s.settings.passmin : s.settings.tunga.includes(parse(day).getDay()); };
  /* Klockan och passet mäter samma rörelse, så bara det största tillägget räknas */
  const baseFor = (s, day) => s.settings.goal + Math.max(s.settings.extra && heavyDay(s, day) ? s.settings.extra : 0, watchAdd(s, day));
  /* Det som saknats de senaste tre dagarna delas på tre. Dagar som knappt loggats räknas inte. ref = i dag */
  function carry(s, day, ref) {
    if (!s.settings.jamna || paused(s, day)) return 0; let sum = 0;
    for (let i = 1; i <= 3; i++) { const d = addDays(day, -i); if (d >= ref || s.vila[d]) continue; const b = s.bas[d] || baseFor(s, d), k = s.log.reduce((a, l) => a + (l.day === d ? l.kcal : 0), 0); if (k >= b * 0.4) sum += b - k; }
    return Math.min(300, Math.max(0, Math.round(sum / 3 / 25) * 25));
  }
  const goalFor = (s, day, ref = day) => baseFor(s, day) + carry(s, day, ref);
  /* Förbränt en dag. Passerade dagar räknas upp till hela dygnet, halva mätningar hoppas över. */
  function burned(s, day, now) {
    const x = s.act[day]; if (!x || x.a == null) return null; const b = bmr(s.settings), cur = iso(new Date(now)) === day, h = new Date(now).getHours() + new Date(now).getMinutes() / 60;
    if (!cur && x.h < 12) return null;
    const rest = x.r == null ? b * (cur ? h : 24) / 24 : cur ? x.r + b * Math.max(0, h - x.h) / 24 : x.r * 24 / Math.max(x.h, 12);
    return { active: Math.round(x.a), rest: Math.round(rest), total: Math.round(x.a + rest), min: x.m, steps: x.s, cur };
  }
  const fatGoal = s => Math.round(s.settings.goal * 0.3 / 9 / 5) * 5;
  const carbGoal = s => Math.round((s.settings.goal - proteinGoal(s.settings) * 4 - fatGoal(s) * 9) / 4 / 5) * 5;
  const proteinGoal = p => Math.round(p.vikt * 1.8 / 5) * 5;

  function fmtQty(q, u) {
    if (u === 'g' && q >= 1000) return String(r1(q / 1000)).replace('.', ',') + ' kg';
    if (u === 'ml' && q >= 1000) return String(r1(q / 1000)).replace('.', ',') + ' l';
    if (u === 'ml' && q >= 100) return String(r1(q / 100)).replace('.', ',') + ' dl';
    return String(u === 'st' ? r1(q) : Math.round(q)).replace('.', ',') + ' ' + u;
  }

  function calc(s, meal, portion) {
    let kcal = 0, p = 0, k = 0, f = 0; const items = {};
    for (const id in meal.items) {
      const i = s.ing[id]; if (!i) continue;
      let q = meal.items[id] * portion;
      q = i.u === 'st' ? (q < 0.5 ? r1(q) : Math.round(q * 2) / 2) : q >= 20 ? Math.round(q / 5) * 5 : Math.round(q);
      items[id] = q;
      const d = i.u === 'st' ? q : q / 100;
      kcal += i.kcal * d; p += i.p * d; k += (i.k || 0) * d; f += (i.f || 0) * d;
    }
    const x = meal.x; if (x) { kcal += x.kcal * portion; p += x.p * portion; k += x.k * portion; f += x.f * portion; }
    return { items, kcal: Math.round(kcal), p: Math.round(p), k: Math.round(k), f: Math.round(f) };
  }

  /* ---------- Hemma ---------- */
  const fresh = (pantry, id, day) => pantry.filter(b => b.ing === id && b.bb >= day && b.q > 0).sort((a, b) => a.bb < b.bb ? -1 : 1);
  const stock = (pantry, id, day) => fresh(pantry, id, day).reduce((a, b) => a + b.q, 0);
  function take(pantry, id, q, day) {
    const out = []; let left = q;
    for (const b of fresh(pantry, id, day)) {
      if (left <= 0.001) break;
      const t = Math.min(b.q, left); b.q = r2(b.q - t); left -= t;
      out.push({ ing: id, q: t, bb: b.bb, bought: b.bought });
    }
    for (let i = pantry.length - 1; i >= 0; i--) if (pantry[i].q <= 0.05) pantry.splice(i, 1);
    return { out, left: Math.max(0, r1(left)) };
  }
  function put(s, b) {
    const same = s.pantry.find(x => x.ing === b.ing && x.bb === b.bb && x.bought === b.bought);
    if (same) { same.q = r2(same.q + b.q); return same.id; }
    const id = uid(s); s.pantry.push({ id, ing: b.ing, q: r2(b.q), bought: b.bought, bb: b.bb }); return id;
  }
  function expiring(s, now, days = 2) {
    const day = dayOf(now);
    return s.pantry.filter(b => s.ing[b.ing] && !s.ing[b.ing].till && diffDays(b.bb, day) <= days).sort((a, b) => a.bb < b.bb ? -1 : 1)
      .map(b => ({ ...b, n: s.ing[b.ing].n, left: diffDays(b.bb, day) }));
  }
  const usable = (s, m) => m && m.on && (Object.keys(m.items).length > 0 || m.x) && Object.keys(m.items).every(id => s.ing[id] && s.ing[id].on);

  /* ---------- Dagen ---------- */
  function today(s, now) {
    const day = dayOf(now), h = hourOf(now), log = s.log.filter(l => l.day === day);
    const eaten = log.reduce((a, l) => a + l.kcal, 0), sum = x => log.reduce((a, l) => a + (l[x] || 0), 0), p = sum('p'), goal = goalFor(s, day);
    /* En liten dryck räknas inte som en hel måltid */
    const per = {}; for (const l of log) per[l.slot] = (per[l.slot] || 0) + l.kcal;
    const done = new Set(SLOTS.filter(x => (per[x.id] || 0) >= x.w * goal * 0.4).map(x => x.id));
    const pending = SLOTS.filter(x => x.slut > h && !done.has(x.id));
    return { day, h, log, eaten, p, carry: carry(s, day, day), watch: watchAdd(s, day), burn: burned(s, day, now), k: sum('k'), f: sum('f'), goal, rem: goal - eaten, pending };
  }
  const slotAt = h => SLOTS.find(x => x.slut > h) || SLOTS[4];

  /* ---------- Tillskott och medicin ----------
     tillskott: { id, n, dos, typ, tider: ['08:00'], mat: ['frukost'], dagar: [] = alla, igen }
     tagit[dag][id][dos] = när. En dos heter t08:00, mfrukost eller d (någon gång under dagen). */
  const min4 = x => { const [h, m] = x.split(':').map(Number); return (h + 20) % 24 * 60 + m; }, nowMin = now => Math.floor((hourOf(now) - 4) * 60 + 1e-6);
  const doseKeys = x => [...x.tider.map(t => 't' + t), ...x.mat.map(m => 'm' + m)].concat(x.tider.length || x.mat.length ? [] : ['d']);
  /* När måltiden brukar vara över. Då kommer en påminnelse om inget har loggats. */
  const slotEnd = id => id === 'kvall' ? 19 * 60 : (SLOTS.find(x => x.id === id).slut - 4) * 60;
  function doses(s, now, day = dayOf(now)) {
    const wd = parse(day).getDay(), m = nowMin(now), T = s.tagit[day] || {}, out = [];
    for (const x of s.tillskott) if (!x.dagar.length || x.dagar.includes(wd)) for (const k of doseKeys(x)) {
      const at = k[0] === 't' ? min4(k.slice(1)) : k[0] === 'm' ? slotEnd(k.slice(1)) : null, e = s.pamint.day === day && s.pamint.k[x.id + '.' + k];
      out.push({ id: x.id, k, n: x.n, dos: x.dos, typ: x.typ, igen: x.igen, at, slot: k[0] === 'm' ? k.slice(1) : '', nar: k[0] === 't' ? 'kl. ' + k.slice(1) : k[0] === 'm' ? 'till ' + ({ frukost: 'frukosten', lunch: 'lunchen', mellis: 'mellanmålet', middag: 'middagen', kvall: 'kvällsmålet' })[k.slice(1)] : 'någon gång i dag', tagen: (T[x.id] || {})[k] || 0, sen: at != null && m >= at && !(e && e.ny), snart: at != null && m >= at - 30 });
    }
    return out.sort((a, b) => (a.at == null ? 9999 : a.at) - (b.at == null ? 9999 : b.at));
  }
  /* Doser att påminna om just nu. Det som är skickat sparas, så en omstart varken tappar eller upprepar något. */
  function dueDoses(s, now) {
    const m = nowMin(now), day = dayOf(now);
    return doses(s, now).filter(d => { if (d.tagen || d.at == null) return false; const e = s.pamint.day === day && s.pamint.k[d.id + '.' + d.k]; return e ? e.nasta > 0 && +new Date(now) >= e.nasta : m >= d.at && m < d.at + 60; });
  }
  /* Doser som hör till måltiden som just loggades. Dagens första mål räknas som frukost, men aldrig två doser av samma sak på en gång. */
  function mealDoses(s, now) {
    const day = dayOf(now), today = s.log.filter(l => l.day === day), l = today[today.length - 1]; if (!l || l.kcal < 50) return [];
    const first = today.filter(x => x.kcal >= 50).length === 1, seen = new Set();
    return doses(s, now).filter(d => !d.tagen && d.slot && (d.slot === l.slot || (first && d.slot === 'frukost')) && !seen.has(d.id) && seen.add(d.id));
  }
  /* Hela dagar den senaste veckan då allt togs */
  function doseWeek(s, x, now) {
    let n = 0, of = 0; for (let i = 1; i <= 7; i++) { const day = addDays(dayOf(now), -i); if (day <= (x.fran || '') || (x.dagar.length && !x.dagar.includes(parse(day).getDay()))) continue; of++; const T = (s.tagit[day] || {})[x.id] || {}; if (Object.keys(T).length >= doseKeys(x).length) n++; } return { n, of };
  }
  /* Lagret är en vanlig vara under Hemma. till: true döljer den i recept och för AI:n. */
  /* Creatine och Kreatin, Omega 3 och Omega-3: samma sak i olika stavning */
  const alike = x => ascii(x).replace(/c/g, 'k').replace(/[^a-z0-9]+/g, ' ').trim().replace(/e$/, '');
  function likeIng(s, name, day) { const n = alike(name); if (n.length < 3) return ''; const L = Object.keys(s.ing).filter(k => { const m = alike(s.ing[k].n); return m === n || (n.length > 4 && (' ' + m + ' ').includes(' ' + n + ' ')) || (n.length > 4 && m.split(' ').some(w => w.startsWith(n))); }); return L.sort((a, b) => stock(s.pantry, b, day) - stock(s.pantry, a, day))[0] || ''; }
  const perDay = x => doseKeys(x).length * (x.dagar.length || 7) / 7 * x.lager.per;
  function doseStock(s, x, now) { const i = x.lager && s.ing[x.lager.ing]; if (!i) return null; const have = r2(stock(s.pantry, x.lager.ing, dayOf(now))); return { have, u: i.u, pack: i.pack, days: Math.floor(have / perDay(x) + 1e-6), kort: have < x.lager.per - 0.001 }; }
  function setStock(s, x, l, old, now) {
    const was = old && old.lager; if (!l) { if (was && s.ing[was.ing] && was.lista) s.ing[was.ing].min = 0; return null; }
    const day = dayOf(now), known = [l.ing, l.ing !== '' && was && was.ing].find(k => k && Object.hasOwn(s.ing, k)) || Object.keys(s.ing).find(k => s.ing[k].n.toLowerCase() === x.n.toLowerCase()), i0 = known && s.ing[known];
    const u = l.u || (i0 && i0.u), per = r2(num(l.per || 1, 0.05, 5000, 'Mängden per gång')), pack = l.pack == null && i0 ? i0.pack : num(l.pack, 0.5, 20000, 'Antalet i en förpackning'); if (!['g', 'ml', 'st'].includes(u)) throw new Error('Välj enhet.');
    /* Bytt till en annan vara: den gamla ska inte längre köpas hem */
    if (was && was.ing !== known && was.lista && s.ing[was.ing]) { s.ing[was.ing].min = 0; for (const q of s.list.filter(y => y.ing === was.ing && !y.done)) { if (q.uid) s.haRemove.push(q.uid); s.list = s.list.filter(y => y !== q); } }
    let id = known; if (!id) { id = uid(s); s.ing[id] = { on: true, n: x.n, u, kcal: 0, p: 0, k: 0, f: 0, min: 0, sec: 'Hälsa', shelf: 730, pack, till: true }; }
    const i = s.ing[id];
    if (i.u !== u) { if (i.till && !s.pantry.some(b => b.ing === id) && !s.list.some(q => q.ing === id)) i.u = u; else throw new Error(i.n + ' finns redan och räknas i ' + i.u + '. Välj samma enhet.'); }
    if (i.till) { i.n = x.n; i.pack = pack; }
    if (l.hemma != null && String(l.hemma).trim() !== '') {
      const q = num(l.hemma, 0, 1e5, 'Det du har hemma'), B = s.pantry.filter(b => b.ing === id);
      if (Math.abs(q - stock(s.pantry, id, day)) > 0.01) { s.pantry = s.pantry.filter(b => b.ing !== id); const bb = B.map(b => b.bb).filter(b => b > day).sort().pop(); if (q > 0) put(s, { ing: id, q, bought: day, bb: bb || addDays(day, i.shelf) }); }
    }
    const L = { ing: id, per, lista: !!l.lista }; if (L.lista) { i.min = Math.max(per, Math.ceil(perDay({ ...x, lager: L }) * 7)); delete s.nag[id]; } else if (i.till || (was && was.lista)) i.min = 0;
    return L;
  }
  const pam = (s, now) => { const day = dayOf(now); if (s.pamint.day !== day) s.pamint = { day, k: {} }; return s.pamint.k; };

  /* ---------- Träning i dag ---------- */
  const toH = x => { const [a, b] = x.split(':').map(Number); return a + b / 60; };
  const toT = h => { const m = Math.round(((h % 24 + 24) % 24) * 60 / 5) * 5; return pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60); };
  function usualPass(s, day) {
    const v = []; for (let i = 1; i <= 30 && v.length < 10; i++) { const p = s.pass[addDays(day, -i)]; if (p && p !== 'vila') v.push(p); }
    if (v.length < 3) return s.settings.passtid || null; v.sort(); return v[v.length >> 1];
  }
  const passTime = (s, day) => s.pass[day] === 'vila' ? null : s.pass[day] || usualPass(s, day);
  /* Före: mest kolhydrater och lite fett. Efter: mycket protein. */
  function passFood(s, now) {
    const t = today(s, now), at = passTime(s, t.day); if (!at) return null;
    const P = toH(at), end = P + s.settings.passlangd / 60, h = t.h, ate = (a, b, min) => t.log.some(l => { const x = hourOf(l.ts); return x >= a && x <= b && l.kcal >= min; });
    const ctx = context(s, now), best = (typer, kcal, bonus) => rank(s, typer, kcal, ctx).map(x => ({ ...x, v: x.score + bonus(x) })).sort((a, b) => b.v - a.v)[0] || null;
    const out = { at, end: toT(end), chosen: !!s.pass[t.day], pre: null, post: null, preDone: ate(P - 3, P, 150), postDone: ate(end - 0.1, end + 3, 250) }, left = P - h;
    if (left > 0 && !out.preDone) {
      ctx.small = left <= 2.5; const kcal = left > 2.5 ? 600 : left > 1 ? 400 : 250, x = best(left > 2.5 ? ['mellis', 'shake', 'frukost'] : ['mellis', 'shake'], kcal, x => (x.k * 4 / x.kcal) * 30 - (x.f * 9 / x.kcal) * 40);
      ctx.small = false; if (x) { out.pre = { ...x, by: toT(Math.max(h, left > 2.5 ? P - 2 : left > 1 ? P - 1 : h)) }; ctx.last[x.id] = t.day; }
    }
    if (h < end + 3 && !out.postDone) { const x = best(end >= 20.5 ? ['shake', 'mat'] : ['mat', 'shake'], 750, x => Math.min(x.p, 50) * 0.6); if (x) out.post = { ...x, by: toT(Math.max(h, end)) }; }
    return out;
  }

  /* Vanligaste måltiderna, med extra vikt på den här tiden på dygnet */
  function quick(s, now, n = 4) {
    const t = today(s, now), slot = slotAt(t.h).id, by = {};
    for (const l of s.log) {
      if (diffDays(t.day, l.day) > 45 || l.box || (l.meal && !s.meals[l.meal]) || l.t === 'till') continue; const key = l.meal || 'n:' + l.n;
      const o = by[key] || (by[key] = { v: 0, n: 0 }); o.n++; o.v += l.slot === slot ? 3 : 1; o.l = l;
    }
    return Object.values(by).filter(o => o.n > 1).sort((a, b) => b.v - a.v).slice(0, n).map(o => ({ id: o.l.id, meal: o.l.meal, n: o.l.meal ? s.meals[o.l.meal].n : o.l.n, kcal: o.l.meal ? calc(s, s.meals[o.l.meal], o.l.portion).kcal : o.l.kcal, portion: o.l.portion }));
  }

  /* Rätter som går att laga av det som finns hemma */
  function cookable(s, now) {
    const t = today(s, now), all = rank(s, ['mat', 'frukost', 'mellis', 'shake'], nextTarget(t).kcal, context(s, now));
    return { full: all.filter(x => !x.missing.length), almost: all.filter(x => x.missing.length === 1).slice(0, 6) };
  }

  /* ---------- Matsäck ---------- */
  const WHEN = { frukost: 7, lunch: 12, mellis: 15, middag: 18.5, kvall: 21.5 };
  function packFor(s, now, force) {
    const o = s.settings; if (!o.matsack) return null;
    const t = today(s, now), work = d => o.jobb.includes(parse(d).getDay()) && !paused(s, d), a = toH(o.jobbfran), b = toH(o.jobbtill) + (o.jobbtill <= o.jobbfran ? 24 : 0);
    const day = force || (work(t.day) && t.h < a ? t.day : t.h >= 15 && work(addDays(t.day, 1)) ? addDays(t.day, 1) : null); if (!day) return null;
    if (s.pack[day]) return { day, packed: true, rows: s.pack[day], sum: s.pack[day].reduce((x, r) => x + r.kcal, 0) };
    const ctx = context(s, now), goal = goalFor(s, day, t.day), rows = []; ctx.nopack = true; if (day !== t.day) for (const p of plan(s, now).list) for (const q of [p, p.side]) if (q && q.items) for (const g in q.items) take(ctx.pantry, g, q.items[g], t.day); ctx.day = day;
    for (const slot of SLOTS) { const w = WHEN[slot.id]; if (!((w > a && w < b) || (w + 24 > a && w + 24 < b))) continue; const x = pickInto(s, slot, Math.min(slot.max || 1300, goal * slot.w), ctx); if (!x || x.skip) continue; for (const g in x.items) take(ctx.pantry, g, x.items[g], day); ctx.last[x.id] = day; rows.push({ slot: slot.id, id: x.id, box: x.box || null, n: x.meal.n, kcal: x.kcal, portion: x.portion, missing: x.missing, target: Math.round(goal * slot.w) }); }
    return rows.length ? { day, packed: false, rows, sum: rows.reduce((x, r) => x + r.kcal, 0) } : null;
  }

  /* ---------- Sömn och aptit ----------
     Jämför hur stor del av målet som åts efter korta nätter och efter övriga */
  function sleepStats(s, now) {
    const day = dayOf(now), v = [];
    for (let i = 1; i <= 90; i++) { const d = addDays(day, -i), x = s.act[d]; if (!x || !(x.z > 60) || s.vila[d]) continue; const b = s.bas[d] || baseFor(s, d), k = s.log.reduce((a, l) => a + (l.day === d ? l.kcal : 0), 0); if (k >= b * 0.4) v.push({ z: x.z, q: k / b }); }
    if (v.length < 10) return { n: v.length };
    const z = v.map(x => x.z).sort((a, b) => a - b), cut = Math.round((z[z.length >> 1] - 30) / 15) * 15, a = v.filter(x => x.z < cut), b = v.filter(x => x.z >= cut), m = l => l.reduce((p, x) => p + x.q, 0) / l.length;
    if (a.length < 3 || b.length < 3) return { n: v.length, cut };
    return { n: v.length, cut, short: a.length, long: b.length, diff: Math.round((m(b) - m(a)) * s.settings.goal / 10) * 10, ready: true };
  }

  /* Hur ofta och hur nyligen varje rätt har ätits */
  function habits(s, day) {
    const c = {}, last = {};
    for (const l of s.log) if (l.meal) {
      if (diffDays(day, l.day) <= 60) c[l.meal] = (c[l.meal] || 0) + 1;
      if (!last[l.meal] || l.day > last[l.meal]) last[l.meal] = l.day;
    }
    return { c, last };
  }

  function score(s, id, target, ctx) {
    const m = s.meals[id], day = ctx.day; let best = null;
    for (const portion of m.t === 'till' ? [1] : ctx.small ? [0.5, 0.75, 1] : [0.75, 1, 1.25, 1.5]) {
      const c = calc(s, m, portion), d = (c.kcal - target) / Math.max(target, 150);
      const pen = d < 0 ? -d * 45 : d * 32;
      if (!best || pen < best.pen) best = { ...c, portion, pen };
    }
    const missing = [], hurry = []; let have = 0, n = 0;
    for (const g in best.items) {
      const q = best.items[g], st = stock(ctx.pantry, g, day); n++;
      have += Math.min(1, st / q);
      if (st < q - 0.05) missing.push({ ing: g, q: r1(q - st) });
      const b = fresh(ctx.pantry, g, day)[0];
      if (b) { const left = diffDays(b.bb, day); if (left <= 3) hurry.push({ ing: g, left }); }
    }
    const last = ctx.last[id], ago = last ? diffDays(day, last) : 99;
    let v = 50 - best.pen + (n ? have / n : 1) * 26 + (missing.length ? 0 : 10);
    v += Math.min(26, hurry.reduce((a, x) => a + (x.left <= 1 ? 14 : 7), 0));
    v += Math.min(20, Math.log2(1 + (ctx.c[id] || 0)) * 6) + (m.fav ? 10 : 0);
    if (ctx.used) v -= (ctx.used[id] || 0) * (m.t === 'mat' ? 24 : 9);
    v -= ago <= 0 ? 30 : ago === 1 ? 14 : ago === 2 ? 6 : 0;
    return { id, meal: m, target, ...best, missing, hurry, count: ctx.c[id] || 0, score: v };
  }

  /* Svåra att ta med i låda */
  const NOPACK = new Set(['aggmacka', 'm_quesadilla', 's_glass', 'tacos', 'mjolkglas', 'juiceglas']);
  function rank(s, typer, target, ctx) {
    return Object.keys(s.meals).filter(id => !(ctx.nopack && NOPACK.has(id)) && typer.includes(s.meals[id].t) && usable(s, s.meals[id]))
      .map(id => score(s, id, target, ctx)).sort((a, b) => b.score - a.score);
  }
  const context = (s, now) => { const day = dayOf(now); return { day, pantry: clone(s.pantry), boxes: clone(s.boxes), ...habits(s, day) }; };

  /* Målet för nästa måltid: det som är kvar, fördelat på dagens återstående måltider */
  function nextTarget(t) {
    const cur = slotAt(t.h), list = t.pending.length ? t.pending : [cur];
    const w = list.reduce((a, x) => a + x.w, 0), slot = list[0];
    const share = Math.max(t.rem, 0) * slot.w / w;
    return { slot, kcal: Math.round(Math.min(slot.max || 1300, Math.max(share, 250))) };
  }

  /* hunger: hungrig, lite eller inte */
  function suggest(s, now, hunger = 'hungrig') {
    const t = today(s, now), { slot, kcal } = nextTarget(t);
    const typer = hunger === 'inte' ? ['shake'] : hunger === 'lite' ? ['mellis', 'shake'] : slot.typer;
    const target = hunger === 'lite' ? Math.min(kcal, 550) : hunger === 'inte' ? Math.min(kcal, 800) : kcal;
    const ctx = context(s, now), list = rank(s, typer, target, ctx), plan = hunger === 'hungrig' && s.menu[t.day] && s.menu[t.day][slot.id];
    if (plan && plan.meal && usable(s, s.meals[plan.meal])) { const x = { ...score(s, plan.meal, target, ctx), planned: true }; return { slot, target, hunger, list: [x, ...list.filter(y => y.id !== x.id)] }; }
    return { slot, target, hunger, list };
  }

  function pickInto(s, slot, target, ctx) {
    const m = s.menu[ctx.day] && s.menu[ctx.day][slot.id];
    if (m && !m.meal) return { slot, target, skip: true, kcal: Math.round(target), items: {}, meal: { n: 'Äter ute' } };
    const box = !m && slot.typer.includes('mat') && ctx.boxes.filter(b => b.left > 0 && b.bb >= ctx.day).sort((a, b) => a.bb < b.bb ? -1 : 1)[0];
    if (box) { box.left--; return { slot, target, box: box.id, id: box.meal, meal: { n: 'Matlåda: ' + box.n, t: 'mat', g: [] }, items: {}, kcal: box.kcal, p: box.p, portion: 1, missing: [], hurry: [], side: null }; }
    const r = m && usable(s, s.meals[m.meal]) ? score(s, m.meal, target, ctx) : rank(s, slot.typer, target, ctx)[0]; if (!r) return null;
    let side = null;
    if (target - r.kcal > 120) {
      const opts = (r.meal.g || []).filter(g => usable(s, s.meals[g])).map(g => score(s, g, target - r.kcal, ctx)).sort((a, b) => b.score - a.score);
      side = opts[0] || null;
    }
    return { slot, target, ...r, side };
  }

  /* Resten av dagen: en måltid per återstående tillfälle */
  function plan(s, now) {
    const t = today(s, now), ctx = context(s, now), out = []; let rem = t.rem, w = t.pending.reduce((a, x) => a + x.w, 0);
    for (const slot of t.pending) {
      if (rem < 120) break;
      const x = pickInto(s, slot, Math.min(slot.max || 1300, rem * slot.w / w), ctx); w -= slot.w;
      if (!x) continue;
      for (const part of [x, x.side]) if (part) {
        for (const g in part.items) take(ctx.pantry, g, part.items[g], ctx.day);
        if (part.id) ctx.last[part.id] = ctx.day; rem -= part.kcal;
      }
      out.push(x);
    }
    return { list: out, end: t.goal - rem };
  }

  /* ---------- Inköp ----------
     Spelar upp de kommande dagarna mot det som finns hemma och på listan.
     Det som saknas blir förslag, i hela förpackningar. */
  function needs(s, now, days = s.settings.dagar) {
    const t = today(s, now), ctx = context(s, now), out = {};
    for (const l of s.list) if (!l.done && l.ing && s.ing[l.ing]) ctx.pantry.push({ ing: l.ing, q: l.q, bought: t.day, bb: addDays(t.day, s.ing[l.ing].shelf) });
    for (let d = 0; d <= days; d++) {
      ctx.day = addDays(t.day, d);
      const slots = d ? SLOTS : t.pending; let rem = d ? goalFor(s, ctx.day, t.day) : t.rem, w = slots.reduce((a, x) => a + x.w, 0);
      for (const slot of slots) {
        if (rem < 120) break;
        const x = pickInto(s, slot, Math.min(slot.max || 1300, rem * slot.w / w), ctx); w -= slot.w;
        if (!x) continue;
        for (const part of [x, x.side]) if (part) {
          rem -= part.kcal; if (part.id) ctx.last[part.id] = ctx.day;
          for (const g in part.items) {
            const i = s.ing[g], miss = take(ctx.pantry, g, part.items[g], ctx.day).left;
            if (miss <= 0.05) continue;
            const packs = Math.ceil(miss / i.pack), o = out[g] || (out[g] = { ing: g, q: 0, first: d, till: [], late: false });
            o.q = r1(o.q + packs * i.pack);
            if (!o.till.includes(part.meal.n)) o.till.push(part.meal.n);
            if (d > i.shelf) o.late = true;
            const bought = d > i.shelf ? ctx.day : t.day;
            ctx.pantry.push({ ing: g, q: r1(packs * i.pack - miss), bought, bb: addDays(bought, i.shelf) });
          }
        }
      }
    }
    return Object.values(out).map(o => ({ ...o, prio: o.first <= 1 ? 1 : o.first <= 3 ? 2 : 3 }))
      .sort((a, b) => a.prio - b.prio || SECTIONS.indexOf(s.ing[a.ing].sec) - SECTIONS.indexOf(s.ing[b.ing].sec));
  }
  /* Veckomeny: spelar upp veckan som om det som saknas köps hem */
  function makeMenu(s, now, days = 7) {
    const t = today(s, now), ctx = context(s, now), out = {}; ctx.used = {};
    for (let d = 0; d < days; d++) {
      const day = ctx.day = addDays(t.day, d), slots = d ? SLOTS : t.pending; let rem = d ? goalFor(s, day, t.day) : t.rem, w = slots.reduce((a, x) => a + x.w, 0);
      out[day] = {};
      for (const slot of slots) {
        if (rem < 120) break;
        const old = s.menu[day] && s.menu[day][slot.id], keep = old && old.fix, target = Math.min(slot.max || 1300, rem * slot.w / w); w -= slot.w;
        if (keep) { out[day][slot.id] = old; if (!old.meal) { rem -= target; continue; } }
        const r = keep && usable(s, s.meals[old.meal]) ? score(s, old.meal, target, ctx) : rank(s, slot.typer, target, ctx)[0];
        if (!r) continue;
        out[day][slot.id] = { meal: r.id, fix: !!keep }; rem -= r.kcal; ctx.last[r.id] = day; ctx.used[r.id] = (ctx.used[r.id] || 0) + 1;
        for (const g in r.items) { const i = s.ing[g], left = take(ctx.pantry, g, r.items[g], day).left; if (left > 0.05) ctx.pantry.push({ ing: g, q: r1(Math.ceil(left / i.pack) * i.pack - left), bought: day, bb: addDays(day, i.shelf) }); }
      }
    }
    return out;
  }
  /* Menyn med mängder och summa per dag */
  function menuDays(s, now) {
    const t = today(s, now), ctx = context(s, now);
    return Object.keys(s.menu).filter(d => d >= t.day).sort().map(day => {
      ctx.day = day; const now0 = day === t.day, slots = now0 ? t.pending : SLOTS, goal = goalFor(s, day, t.day);
      let rem = now0 ? t.rem : goal, w = slots.reduce((a, x) => a + x.w, 0), sum = now0 ? t.eaten : 0;
      const rows = slots.map(slot => { const m = s.menu[day][slot.id], target = Math.min(slot.max || 1300, Math.max(150, rem * slot.w / w)); w -= slot.w; if (!m) return { slot, target, empty: true }; const x = m.meal ? usable(s, s.meals[m.meal]) ? { ...score(s, m.meal, target, ctx), slot } : { slot, target, empty: true } : { slot, target, skip: true, kcal: Math.round(target) }; if (x.kcal) { rem -= x.kcal; sum += x.kcal; } return x; });
      return { day, rows, sum, goal, heavy: s.settings.extra > 0 && heavyDay(s, day) };
    });
  }
  function options(s, now, day, slotId, target) {
    const ctx = context(s, now), slot = SLOTS.find(x => x.id === slotId); ctx.day = day;
    for (const d in s.menu) for (const k in s.menu[d]) { const m = s.menu[d][k].meal; if (m && Math.abs(diffDays(d, day)) <= 2) ctx.last[m] = day; }
    return rank(s, slot.typer, target, ctx);
  }

  function history(s, now, n = 14) {
    const end = dayOf(now), out = [];
    for (let i = n - 1; i >= 0; i--) { const day = addDays(end, -i), l = s.log.filter(x => x.day === day); out.push({ day, kcal: l.reduce((a, x) => a + x.kcal, 0), p: l.reduce((a, x) => a + x.p, 0), goal: s.goals[day] || goalFor(s, day), any: l.length > 0, burn: burned(s, day, now) }); }
    return out;
  }
  /* Styrka: bästa set per dag, omräknat till uppskattat max (Epley) så att olika repetitioner går att jämföra */
  const e1 = l => l.kg > 0 ? l.kg * (1 + Math.min(l.reps, 15) / 30) * (l.reps === 1 ? 30 / 31 : 1) : l.reps;
  function lifts(s, now) {
    const by = {}; for (const l of s.lifts) (by[l.n.toLowerCase()] = by[l.n.toLowerCase()] || []).push(l);
    const cut = addDays(dayOf(now), -56);
    return Object.values(by).map(a => {
      const w = a.some(l => l.kg > 0), use = a.filter(l => !w || l.kg > 0), days = {}; for (const l of use) if (!days[l.day] || e1(l) > e1(days[l.day])) days[l.day] = l;
      const best = Object.keys(days).sort().map(d => ({ ...days[d], v: r1(e1(days[d])) })), rec = best.filter(x => x.day >= cut), last = best[best.length - 1];
      return { n: last.n, w, best, last, sets: a.filter(l => l.day === last.day), pct: rec.length > 1 ? Math.round((last.v / rec[0].v - 1) * 1000) / 10 : null, since: rec.length ? rec[0].day : null };
    }).sort((a, b) => a.last.day < b.last.day ? 1 : -1);
  }
  function liftSummary(s, now) {
    const l = lifts(s, now).filter(x => x.pct != null); if (!l.length) return null;
    const cut = addDays(dayOf(now), -56), w = s.weights.filter(x => x.day >= cut).sort((a, b) => a.day < b.day ? -1 : 1);
    return { pct: r1(l.reduce((a, x) => a + x.pct, 0) / l.length), n: l.length, kg: w.length > 1 ? r1(w[w.length - 1].kg - w[0].kg) : null };
  }

  /* Ungefär när målvikten nås: mätt takt om den finns, annars beräknat överskott */
  function forecast(s, now) {
    const target = s.settings.malvikt; if (!target) return null;
    const w = s.weights.slice().sort((a, b) => a.day < b.day ? -1 : 1), cur = w.length ? w[w.length - 1].kg : s.settings.vikt, a = weightAdvice(s);
    const avg = s.settings.goal + s.settings.extra * s.settings.tunga.length / 7, rate = a.state === 'klar' ? a.perWeek : (avg - maintenance(s.settings)) * 7 / 7700;
    if (cur >= target) return { target, cur, done: true };
    if (rate < 0.03) return { target, cur, stuck: true, measured: a.state === 'klar' };
    const weeks = (target - cur) / rate;
    return { target, cur, rate: Math.round(rate * 100) / 100, weeks: Math.round(weeks), day: weeks < 260 ? addDays(dayOf(now), Math.round(weeks * 7)) : null, measured: a.state === 'klar' };
  }
  /* Varor som alltid ska finnas: läggs på listan högst en gång per dag */
  function staples(s, now) {
    const day = dayOf(now);
    for (const id in s.ing) {
      const i = s.ing[id]; if (!(i.min > 0) || s.nag[id] === day) continue;
      const have = stock(s.pantry, id, day) + s.list.filter(l => l.ing === id && !l.done).reduce((a, l) => a + l.q, 0);
      if (have < i.min - 0.01) { addToList(s, id, i.min - have, have <= 0 ? 1 : 2); s.nag[id] = day; }
    }
  }
  const PRIO = { 1: 'Behövs nu', 2: 'Snart', 3: 'Kan vänta' };

  function packText(i, q) {
    const n = q / i.pack;
    if (i.pack > 1 && Math.abs(n - Math.round(n)) < 0.01) return (Math.round(n) > 1 ? Math.round(n) + ' × ' : '') + fmtQty(i.pack, i.u);
    return fmtQty(q, i.u);
  }
  const listText = (s, l) => l.ing && s.ing[l.ing] ? s.ing[l.ing].n + ', ' + packText(s.ing[l.ing], l.q) : l.n;

  function findIng(s, name) {
    const n = String(name).toLowerCase().replace(/[\d.,×]+\s*(st|g|kg|ml|dl|l|x)?\b/g, ' ').replace(/[^a-zåäöé ]/g, ' ').replace(/\s+/g, ' ').trim();
    if (n.length < 2) return null;
    const names = Object.keys(s.ing).map(id => [id, s.ing[id].n.toLowerCase().replace(/[^a-zåäöé ]/g, ' ').replace(/\s+/g, ' ').trim()]);
    const forms = [n, n.replace(/(er|ar|or|n)$/, '')];
    const hit = names.find(([, x]) => x === n) || names.find(([, x]) => forms.some(f => f.length > 1 && x.split(' ')[0] === f));
    return hit ? hit[0] : null;
  }

  /* Hittar varan i en receptrad eller kvittorad */
  const ascii = x => String(x).toLowerCase().replace(/[åä]/g, 'a').replace(/ö/g, 'o').replace(/é/g, 'e');
  const LOOSE = [[/jordnotssmor/, 'jordnot'], [/kokosmjolk/, 'kokos'], [/\b(standard|mellan|latt)?mjolk\b/, 'mjolk'], [/mat(lagnings)?gradde/, 'gradde'], [/graddfil/, 'graddfil'], [/kottbull/, 'kottbullar'], [/(not|bland|kott)fars/, 'fars'], [/kyckling(?!buljong|fond|krydd)/, 'kyckling'], [/\b(gul |rod |gula |roda )?lok(ar)?\b/, 'lok'], [/\b(smor|margarin|bregott|smor-? & rapsolja)\b/, 'smor'], [/\b(oliv|raps|solros|mat)?olja\b/, 'olja'], [/\bagg\b/, 'agg'], [/\b(pasta|spag+h?etti|makaroner|penne|fusilli|tagliatelle)\b/, 'pasta'], [/\b(jasmin|basmati)?ris\b/, 'ris'], [/krossade? tomat/, 'tomat'], [/\bpotatis(ar)?\b/, 'potatis'], [/\b(riven |prast|hushalls|herrgards|gouda|cheddar)?ost(en)?\b/, 'ost'], [/\blax(file|filer|filéer)?/, 'lax'], [/havregryn/, 'havre'], [/\bbanan(er)?\b/, 'banan'], [/\bpaprik(a|or)\b/, 'paprika'], [/\bhonung\b/, 'honung'], [/\bkakao\b/, 'kakao'], [/(turkisk|grekisk).*yoghurt|\byoghurt\b/, 'yoghurt'], [/\bkeso\b|cottage cheese/, 'keso'], [/tortilla/, 'tortilla'], [/falukorv/, 'falukorv'], [/blabar/, 'blabar'], [/\bmango\b/, 'mango'], [/\bavokado(r|s)?\b/, 'avokado'], [/\bgurka\b/, 'gurka'], [/apelsinjuice/, 'juice'], [/\bketchup\b/, 'ketchup'], [/\bpesto\b/, 'pesto'], [/rod curry/, 'curry'], [/\bskinka\b/, 'skinka'], [/proteinpulver|\bwhey\b/, 'protein'], [/cashew/, 'notter'], [/lingonsylt/, 'lingon'], [/tacokrydda/, 'tacokrydda'], [/\b(rost|lant|form|surdegs)?brod\b/, 'brod'], [/gronsaksmix|wokgronsaker/, 'gronsaker'], [/granola|\bmusli\b/, 'granola'], [/vaniljglass/, 'glass']];
  function findLoose(s, line) {
    const t = ascii(line);
    for (const id in s.ing) if (!KF[id]) { const n = ascii(s.ing[id].n).trim(); if (n.length > 2 && t.includes(n)) return id; }
    for (const [re, id] of LOOSE) if (re.test(t) && s.ing[id]) return id;
    return findIng(s, line);
  }
  /* Rätt utifrån tal eller fri text, till exempel "en halv chokladshake" */
  function findMeal(s, said) {
    const skip = new Set(['en', 'ett', 'med', 'och', 'lite', 'halv', 'halvt', 'dubbel', 'tva', 'portion', 'av', 'stor', 'liten', 'till', 'min', 'i', 'pa']);
    const words = x => ascii(x).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !skip.has(w)), w = words(said); let best = null;
    if (!w.length) return null;
    for (const id in s.meals) {
      const m = s.meals[id], names = words(m.n), hit = w.filter(a => names.some(b => a === b || a.length > 4 && b.length > 4 && (a.startsWith(b.slice(0, -1)) || b.startsWith(a.slice(0, -1))))).length;
      const v = hit / w.length * 0.7 + hit / Math.max(names.length, 1) * 0.3; if (hit === w.length && v > 0.8 - (w.length > 1 ? 0.05 : 0) && (!best || v > best.v)) best = { id, v };
    }
    const a = ' ' + ascii(said) + ' ', portion = / halv/.test(a) ? 0.5 : / (dubbel|tva) /.test(a) ? 2 : 1;
    return best && { id: best.id, portion };
  }

  function addToList(s, id, q, prio) {
    const i = s.ing[id]; if (!i) throw new Error('Varan finns inte.');
    q = Math.ceil(q / i.pack - 0.001) * i.pack;
    const old = s.list.find(l => l.ing === id && !l.done);
    if (old) { old.q = r1(old.q + q); old.prio = Math.min(old.prio, prio); return old; }
    const l = { id: uid(s), ing: id, n: i.n, q, prio, done: false }; s.list.push(l); return l;
  }

  /* ---------- Vikt ---------- */
  function weightAdvice(s) {
    const w = s.weights.slice().sort((a, b) => a.day < b.day ? -1 : 1);
    if (!w.length) return { state: 'tom' };
    const end = w[w.length - 1].day, use = w.filter(x => diffDays(end, x.day) <= 35), span = diffDays(end, use[0].day);
    if (use.length < 3 || span < 14) return { state: 'vantar', span };
    const xs = use.map(x => diffDays(x.day, use[0].day) / 7), mx = xs.reduce((a, b) => a + b) / xs.length, my = use.reduce((a, b) => a + b.kg, 0) / use.length;
    const k = use.reduce((a, x, i) => a + (xs[i] - mx) * (x.kg - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
    const pct = k / my * 100, step = pct < 0.15 ? 200 : pct > 0.7 ? -150 : 0;
    return { state: 'klar', perWeek: Math.round(k * 100) / 100, step, goal: s.settings.goal + step };
  }

  /* ---------- Ändringar ---------- */
  function buy(s, l, now, bb) {
    if (l.done) return;
    l.done = true; l.doneDay = dayOf(now);
    if (l.ing && s.ing[l.ing]) {
      const bought = dayOf(now); l.batch = { ing: l.ing, q: l.q, bought, bb: bb || addDays(bought, s.ing[l.ing].shelf) }; put(s, l.batch);
    }
  }
  const drop = (s, l) => { if (l.uid) s.haRemove.push(l.uid); s.list = s.list.filter(x => x !== l); };
  const byId = (arr, id) => { const x = arr.find(y => y.id === id); if (!x) throw new Error('Finns inte längre. Ladda om sidan.'); return x; };

  const ACT = {
    eat(s, a, now) {
      const m = s.meals[a.meal]; if (!m) throw new Error('Rätten finns inte.');
      const portion = num(a.portion || 1, 0.25, 4, 'Portionen'), c = calc(s, m, portion), t = today(s, now), taken = [];
      for (const g in c.items) taken.push(...take(s.pantry, g, c.items[g], t.day).out);
      const slot = m.t === 'till' && t.log.length ? t.log[t.log.length - 1].slot : SLOTS.some(x => x.id === a.slot) ? a.slot : slotAt(t.h).id;
      s.log.push({ id: uid(s), day: t.day, ts: +new Date(now), slot, meal: a.meal, n: m.n, t: m.t, portion, kcal: c.kcal, p: c.p, k: c.k, f: c.f, ml: mealMl(s, m, c.items), wat: mealWat(s, m, c.items), taken });
    },
    eatFree(s, a, now) {
      const at = new Date(now);
      if (a.at) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.at)) throw new Error('Skriv tiden som 14:30.');
        const [h, m] = a.at.split(':').map(Number); at.setHours(h, m, 0, 0); if (at > new Date(now)) at.setDate(at.getDate() - 1);
      }
      const ml = Math.round(num(a.ml || 0, 0, 3000, 'Drycken'));
      s.log.push({ id: uid(s), day: dayOf(at), ts: +at, ml, wat: Math.round(num(a.wat || 0, 0, 5000, 'Vattnet i maten')), slot: slotAt(hourOf(at)).id, meal: null, n: text(a.n || 'Annat', 'Namn'), t: 'annat', portion: 1, kcal: Math.round(num(ml && !a.kcal ? 0 : a.kcal, ml ? 0 : 1, 5000, 'Kalorier')), p: Math.round(num(a.p || 0, 0, 400, 'Protein')), k: Math.round(num(a.k || 0, 0, 900, 'Kolhydrater')), f: Math.round(num(a.f || 0, 0, 400, 'Fett')), taken: [] });
    },
    activity(s, a, now) {
      const d = iso(new Date(now)), h = new Date(now).getHours() + new Date(now).getMinutes() / 60, x = s.act[d] || {}, y = { h: a.a != null ? r1(h) : x.h || 0, z: a.z != null && a.z >= 0 && a.z < 1440 ? Math.round(a.z) : x.z ?? null };
      for (const k of ['a', 'r', 'm', 's']) { const v = Number(a[k]); y[k] = a[k] != null && isFinite(v) && v >= 0 && v < 200000 ? Math.max(Math.round(v), x[k] || 0) : x[k] ?? null; }
      s.act[d] = y;
    },
    pass(s, a, now) { const d = dayOf(now); if (a.tid === 'vila') { s.pass[d] = 'vila'; s.heavy[d] = false; } else if (/^([01]\d|2[0-3]):[0-5]\d$/.test(a.tid)) { s.pass[d] = a.tid; if (s.heavy[d] === false) delete s.heavy[d]; } else delete s.pass[d]; },
    pack(s, a, now) {
      const p = packFor(s, now, isDate(a.day) ? a.day : undefined); if (!p || p.packed) return;
      s.pack[p.day] = p.rows.map(r => ({ slot: r.slot, id: r.id, box: r.box, n: r.n, kcal: r.kcal, portion: r.portion, log: null }));
      for (const r of p.rows) if (!r.box) (s.menu[p.day] = s.menu[p.day] || {})[r.slot] = { meal: r.id, fix: true };
    },
    unpack(s, a) { for (const r of s.pack[a.day] || []) if (!r.box && s.menu[a.day]) delete s.menu[a.day][r.slot]; delete s.pack[a.day]; },
    packEat(s, a, now) {
      const r = (s.pack[a.day] || [])[a.i]; if (!r) throw new Error('Finns inte längre. Ladda om sidan.'); if (s.log.some(l => l.id === r.log)) return;
      if (r.box && s.boxes.some(b => b.id === r.box)) ACT.boxEat(s, { id: r.box }, now); else if (s.meals[r.id]) ACT.eat(s, { meal: r.id, portion: r.portion }, now); else ACT.eatFree(s, { n: r.n, kcal: r.kcal }, now);
      r.log = s.log[s.log.length - 1].id;
    },
    paus(s, a, now) { s.settings.paus = a.av ? '' : isDate(a.till) ? a.till : '9999-12-31'; if (!a.av && s.settings.paus < dayOf(now)) throw new Error('Datumet har redan varit.'); },
    copy(s, a, now) {
      const t = today(s, now), src = a.ids ? s.log.filter(l => a.ids.includes(l.id)) : s.log.filter(l => l.day === addDays(t.day, -1)); if (!src.length) throw new Error('Det finns inget att kopiera.');
      for (const l of src) {
        const taken = [], m = l.meal && !l.box && s.meals[l.meal]; if (m) { const c = calc(s, m, l.portion); for (const g in c.items) taken.push(...take(s.pantry, g, c.items[g], t.day).out); }
        const { box, ...rest } = l; s.log.push({ ...rest, id: uid(s), day: t.day, ts: +new Date(now), slot: a.ids && a.ids.length === 1 ? slotAt(t.h).id : l.slot, taken });
      }
    },
    uneatMany(s, a) { for (const id of a.ids || []) if (s.log.some(l => l.id === id)) ACT.uneat(s, { id }); },
    /* glas minns dagens tryck i ordning, så att Ångra tar bort precis det senaste */
    water(s, a, now) {
      const d = dayOf(now), had = s.water[d] || 0; if (s.glas.day !== d) s.glas = { day: d, l: [] };
      const ml = a.angra ? -lastGlass(s, d) : num(a.ml, -5000, 5000, 'Mängden'), next = Math.min(15000, Math.max(0, had + ml));
      if (a.angra) s.glas.l.pop(); else if (next > had) s.glas.l.push(next - had); s.water[d] = next;
    },
    tillSave(s, a, now) {
      const T = [].concat(a.tider || []).map(x => String(x).trim()).filter(Boolean), old = s.tillskott.find(x => x.id === a.id), day = dayOf(now);
      if (T.some(x => !/^([01]\d|2[0-3]):[0-5]\d$/.test(x))) throw new Error('Skriv tiderna som 08:00.');
      const x = { id: old ? old.id : /^(n\d+|kreatin)$/.test(a.id || '') && !s.tillskott.some(y => y.id === a.id) ? a.id : uid(s), n: text(a.n, 'Namnet', 60), dos: String(a.dos || '').trim().slice(0, 40), typ: a.typ === 'medicin' ? 'medicin' : 'tillskott', tider: [...new Set(T)].sort((p, q) => min4(p) - min4(q)).slice(0, 8), mat: SLOTS.map(y => y.id).filter(y => [].concat(a.mat || []).includes(y)), dagar: [...new Set([].concat(a.dagar || []).map(Number))].filter(y => y >= 0 && y <= 6), igen: !!a.igen, fran: old ? old.fran : a.fran || day };
      if (x.dagar.length === 7) x.dagar = [];
      x.lager = a.lager === undefined ? (old && old.lager) || null : null; if (a.lager !== undefined || x.lager) x.lager = setStock(s, x, a.lager === undefined ? x.lager : a.lager, old, now);
      if (!old && s.tillskott.length >= 40) throw new Error('Det får plats högst 40.');
      if (old) {
        /* Ändras tiden på något som redan är taget i dag ska det fortfarande vara taget */
        const G = (s.tagit[day] || {})[x.id], a0 = doseKeys(old), a1 = doseKeys(x), lost = a0.filter(k => !a1.includes(k)), nya = a1.filter(k => !a0.includes(k));
        if (G) lost.forEach((k, i) => { if (G[k]) { const R = s.drag[day] || {}; if (nya[i]) { G[nya[i]] = G[k]; if (R[x.id + '.' + k]) R[x.id + '.' + nya[i]] = R[x.id + '.' + k]; } delete R[x.id + '.' + k]; delete G[k]; } });
        Object.assign(old, x);
      } else s.tillskott.push(x);
      /* En tid som redan har passerat när den läggs in är inte försenad */
      const P = pam(s, now), m = nowMin(now); for (const d of doses(s, now)) if (d.id === x.id && d.at != null && m >= d.at && !P[d.id + '.' + d.k] && !(old && a.behall)) P[d.id + '.' + d.k] = { nasta: 0, ny: 1 };
    },
    /* Historiken ligger kvar, så att en ångrad borttagning inte ser otagen ut */
    tillBort(s, a) { const y = s.tillskott.find(x => x.id === a.id); if (y && y.lager && y.lager.lista && s.ing[y.lager.ing]) s.ing[y.lager.ing].min = 0; s.tillskott = s.tillskott.filter(x => x.id !== a.id); },
    tag(s, a, now) {
      const day = dayOf(now), all = doses(s, now);
      for (const q of [].concat(a.ks || []).slice(0, 100)) { const d = all.find(x => x.id + '.' + x.k === q); if (!d) continue; const D = s.tagit[day] = s.tagit[day] || {}, G = D[d.id] = D[d.id] || {}; const x = s.tillskott.find(y => y.id === d.id), R = s.drag[day] = s.drag[day] || {};
        if (a.val === false) { delete G[d.k]; for (const b of R[q] || []) if (s.ing[b.ing]) put(s, b); delete R[q]; }
        else if (!G[d.k]) { G[d.k] = +new Date(now); if (x.lager && s.ing[x.lager.ing]) { const out = take(s.pantry, x.lager.ing, x.lager.per, day).out; if (out.length) R[q] = out; } } }
    },
    pamint(s, a, now) { const P = pam(s, now); for (const d of doses(s, now)) { const q = d.id + '.' + d.k; if (![].concat(a.ks || []).includes(q)) continue; const c = (P[q] && P[q].c || 0) + 1; P[q] = { c, nasta: d.igen && c < 2 ? +new Date(now) + 18e5 : 0 }; } },
    /* Notisen gick inte fram: försök igen om två minuter */
    dosFel(s, a, now) { const P = pam(s, now); for (const q of a.ks || []) if (P[q]) P[q] = { c: 0, nasta: +new Date(now) + 12e4 }; },
    dosSen(s, a, now) { const P = pam(s, now); for (const q of [].concat(a.ks || []).slice(0, 100)) P[q] = { c: P[q] && P[q].c || 1, nasta: +new Date(now) + 18e5 }; },
    krea(s, a, now) { s.krea[dayOf(now)] = !!a.val; },
    lift(s, a, now) {
      const n = text(a.n, 'Övningen', 50), kg = num(a.kg === '' || a.kg == null ? 0 : a.kg, 0, 600, 'Vikten'), reps = Math.round(num(a.reps, 1, 100, 'Repetitioner')), sets = Math.round(num(a.sets || 1, 1, 20, 'Set'));
      const old = s.lifts.find(l => l.n.toLowerCase() === n.toLowerCase()); s.lifts.push({ id: uid(s), day: dayOf(now), n: old ? old.n : n, kg, reps, sets }); if (s.lifts.length > 5000) s.lifts = s.lifts.slice(-5000);
    },
    unlift(s, a) { s.lifts = s.lifts.filter(l => l.id !== a.id); },
    boxCook(s, a, now) {
      const m = s.meals[a.meal]; if (!m) throw new Error('Rätten finns inte.');
      const n = Math.round(num(a.n, 1, 20, 'Antal lådor')), portion = num(a.portion || 1, 0.25, 4, 'Portionen'), c = calc(s, m, portion), day = dayOf(now);
      for (const g in c.items) take(s.pantry, g, c.items[g] * n, day);
      s.boxes.push({ id: uid(s), meal: a.meal, n: m.n, left: n, kcal: c.kcal, p: c.p, k: c.k, f: c.f, wat: mealWat(s, m, c.items), cooked: day, bb: addDays(day, a.frys ? 90 : 3), frys: !!a.frys });
    },
    /* Köpt färdigmat eller annat som sparas till senare */
    boxAdd(s, a, now) {
      const day = dayOf(now), n = text(a.n, 'Namn'), left = Math.round(num(a.antal || 1, 1, 20, 'Antal')), bb = isDate(a.bb) ? a.bb : addDays(day, 3);
      s.boxes.push({ id: uid(s), meal: null, n, left, kcal: Math.round(num(a.kcal, 1, 5000, 'Kalorier')), p: Math.round(num(a.p || 0, 0, 400, 'Protein')), k: Math.round(num(a.k || 0, 0, 900, 'Kolhydrater')), f: Math.round(num(a.f || 0, 0, 400, 'Fett')), wat: Math.round(num(a.wat || 0, 0, 5000, 'Vattnet i maten')), cooked: day, bb, frys: false, kopt: true });
    },
    boxEat(s, a, now) {
      const b = byId(s.boxes, a.id), t = today(s, now), { left, ...copy } = b;
      s.log.push({ id: uid(s), day: t.day, ts: +new Date(now), slot: slotAt(t.h).id, meal: b.meal, n: b.n, t: 'mat', portion: 1, kcal: b.kcal, p: b.p, k: b.k, f: b.f, ml: 0, wat: b.wat || 0, taken: [], box: copy });
      if (--b.left < 1) s.boxes = s.boxes.filter(x => x !== b);
    },
    boxFreeze(s, a, now) { const b = byId(s.boxes, a.id); b.frys = !b.frys; b.bb = addDays(dayOf(now), b.frys ? 90 : 1); },
    boxRemove(s, a) { s.boxes = s.boxes.filter(x => x.id !== a.id); },
    menuMake(s, a, now) { s.menu = makeMenu(s, now); },
    menuSet(s, a) { if (!isDate(a.day) || !SLOTS.some(x => x.id === a.slot) || (a.meal && !Object.hasOwn(s.meals, a.meal))) throw new Error('Rätten finns inte.'); (s.menu[a.day] = s.menu[a.day] || {})[a.slot] = { meal: a.meal || null, fix: true }; },
    menuClear(s) { s.menu = {}; },
    heavy(s, a, now) { s.heavy[dayOf(now)] = !!a.val; },
    pantryAddMany(s, a, now) {
      const day = dayOf(now);
      for (const x of a.items || []) { const i = s.ing[x.ing]; if (!i) continue; put(s, { ing: x.ing, q: num(x.q, 0.1, 1e5, 'Mängden för ' + i.n), bought: day, bb: addDays(day, i.shelf) }); for (const l of s.list) if (l.ing === x.ing && !l.done) { l.done = true; l.doneDay = day; } }
    },
    tick() {},
    uneat(s, a) { const l = byId(s.log, a.id); if (l.box) { const b = s.boxes.find(x => x.id === l.box.id); if (b) b.left++; else s.boxes.push({ ...l.box, left: 1 }); } for (const b of l.taken || []) if (s.ing[b.ing]) put(s, b); s.log = s.log.filter(x => x !== l); },
    listAdd(s, a) {
      if (a.ing) { addToList(s, a.ing, num(a.q, 0.1, 1e5, 'Mängden'), a.prio || 1); return; }
      const n = text(a.n, 'Vara'), id = findIng(s, n);
      if (id) addToList(s, id, s.ing[id].pack, a.prio || 1);
      else if (!s.list.some(l => !l.done && l.n.toLowerCase() === n.toLowerCase())) s.list.push({ id: uid(s), ing: null, n, q: 1, prio: 1, done: false });
    },
    listAddMany(s, a) { for (const x of a.items) if (s.ing[x.ing]) addToList(s, x.ing, num(x.q, 0.1, 1e5, 'Mängden'), x.prio || 2); },
    listQty(s, a) { const l = byId(s.list, a.id); if (!l.ing || l.done) return; const p = s.ing[l.ing].pack, q = r1(l.q + a.d * p); if (q < p * 0.5) drop(s, l); else l.q = q; },
    buy(s, a, now) { buy(s, byId(s.list, a.id), now); },
    unbuy(s, a) {
      const l = byId(s.list, a.id); if (!l.done) return;
      if (l.batch) { const b = s.pantry.find(x => x.ing === l.batch.ing && x.bb === l.batch.bb && x.bought === l.batch.bought); if (b) { b.q = r1(b.q - l.batch.q); if (b.q <= 0.05) s.pantry = s.pantry.filter(x => x !== b); } }
      l.done = false; delete l.batch; l.reopen = true;
    },
    listRemove(s, a) { drop(s, byId(s.list, a.id)); },
    listClear(s) { for (const l of s.list.filter(x => x.done)) drop(s, l); },
    pantryAdd(s, a, now) {
      const i = s.ing[a.ing]; if (!i) throw new Error('Välj en vara.');
      const day = dayOf(now); put(s, { ing: a.ing, q: num(a.q, 0.1, 1e5, 'Mängden'), bought: day, bb: isDate(a.bb) ? a.bb : addDays(day, i.shelf) });
    },
    pantrySet(s, a) {
      const b = byId(s.pantry, a.id); const q = num(a.q, 0, 1e5, 'Mängden'); if (isDate(a.bb)) b.bb = a.bb;
      if (q <= 0.05) s.pantry = s.pantry.filter(x => x !== b); else b.q = q;
    },
    pantryRemove(s, a) { s.pantry = s.pantry.filter(x => x.id !== a.id); },
    mealFlag(s, a) { const m = s.meals[a.id]; if (!m || !['on', 'fav'].includes(a.key)) throw new Error('Rätten finns inte.'); m[a.key] = !!a.val; s.valt = true; },
    ingFlag(s, a) { if (!s.ing[a.id]) throw new Error('Varan finns inte.'); s.ing[a.id].on = !!a.val; },
    mealSave(s, a) {
      if (!TYPES[a.t]) throw new Error('Välj typ.');
      const items = {}; for (const [g, q] of Object.entries(a.items || {})) if (Object.hasOwn(s.ing, g)) items[g] = num(q, 0.1, 5000, 'Mängden');
      const z = a.x || {}, x = Number(z.kcal) > 0 ? { kcal: Math.round(num(z.kcal, 0, 5000, 'Kalorier')), p: Math.round(num(z.p || 0, 0, 400, 'Protein')), k: Math.round(num(z.k || 0, 0, 900, 'Kolhydrater')), f: Math.round(num(z.f || 0, 0, 400, 'Fett')) } : null;
      if (!Object.keys(items).length && !x) throw new Error('Lägg till minst en ingrediens.');
      const id = a.id && Object.hasOwn(s.meals, a.id) ? a.id : uid(s), old = s.meals[id] || { on: true, fav: true, g: [] };
      s.meals[id] = { ...old, n: text(a.n, 'Namn'), t: a.t, items, x, how: String(a.how || '').slice(0, 3000), g: (a.g || old.g).filter(x => Object.hasOwn(s.meals, x) && s.meals[x].t === 'till') };
    },
    mealRemove(s, a) { delete s.meals[a.id]; for (const k in s.meals) s.meals[k].g = s.meals[k].g.filter(x => x !== a.id); },
    ingSave(s, a) {
      if (!['g', 'ml', 'st'].includes(a.u)) throw new Error('Välj enhet.');
      const v = { n: text(a.n, 'Namn'), u: a.u, kcal: num(a.kcal, 0, 1500, 'Kalorier'), p: num(a.p || 0, 0, 150, 'Protein'), k: num(a.k || 0, 0, 150, 'Kolhydrater'), f: num(a.f || 0, 0, 100, 'Fett'), min: num(a.min || 0, 0, 1e5, 'Minsta mängden'), sec: SECTIONS.includes(a.sec) ? a.sec : 'Övrigt', shelf: Math.round(num(a.shelf, 1, 2000, 'Hållbarheten')), pack: num(a.pack, 0.5, 20000, 'Förpackningen') };
      const id = a.id && Object.hasOwn(s.ing, a.id) ? a.id : uid(s);
      if (s.ing[id] && s.ing[id].u !== v.u && (s.pantry.some(b => b.ing === id) || Object.values(s.meals).some(m => id in m.items))) throw new Error('Enheten går inte att ändra när varan används.');
      s.ing[id] = { on: true, ...s.ing[id], ...v };
    },
    settings(s, a) {
      const o = s.settings, n = { ...o };
      if ('kon' in a) n.kon = a.kon === 'kvinna' ? 'kvinna' : 'man';
      if ('alder' in a) n.alder = num(a.alder, 18, 100, 'Åldern');
      if ('langd' in a) n.langd = num(a.langd, 130, 230, 'Längden');
      if ('vikt' in a) n.vikt = num(a.vikt, 35, 250, 'Vikten');
      if ('aktivitet' in a) n.aktivitet = num(a.aktivitet, 1.2, 2.4, 'Aktiviteten');
      if ('overskott' in a) n.overskott = num(a.overskott, 0, 1000, 'Överskottet');
      if ('goal' in a) n.goal = Math.round(num(a.goal, 1500, 7000, 'Målet'));
      if ('dagar' in a) n.dagar = Math.round(num(a.dagar, 1, 10, 'Antal dagar'));
      if ('todo' in a) { n.todo = /^todo\.[a-z0-9_]+$/.test(a.todo) ? a.todo : ''; if (n.todo !== o.todo) { s.haRemove = []; for (const l of s.list) delete l.uid; } }
      if ('notify' in a) n.notify = /^notify\.[a-z0-9_]+$/.test(a.notify) ? a.notify : '';
      if ('ai' in a) n.ai = /^ai_task\.[a-z0-9_]+$/.test(a.ai) ? a.ai : '';
      if ('extra' in a) n.extra = Math.round(num(a.extra || 0, 0, 1500, 'Tillägget'));
      if ('tunga' in a) n.tunga = [...new Set([].concat(a.tunga).map(Number).filter(x => x >= 0 && x <= 6))];
      if ('malvikt' in a) n.malvikt = a.malvikt === '' || Number(a.malvikt) === 0 ? 0 : num(a.malvikt, 35, 250, 'Målvikten');
      if ('sens' in a) for (const k of ['a', 'r', 'm', 's', 'z']) n.sens = { ...n.sens, [k]: /^(sensor\.[a-z0-9_]+|av)$/.test((a.sens || {})[k]) ? a.sens[k] : '' };
      for (const k of ['klockmal', 'passauto', 'jamna', 'vatten', 'matvatten', 'kreatin', 'kort', 'lampapa', 'lamptand', 'passnotis', 'matsack', 'hogtalare', 'medprivat']) if (k in a) n[k] = !!a[k];
      for (const k of ['passtid', 'jobbfran', 'jobbtill', 'packtid']) if (k in a) { if (/^([01]\d|2[0-3]):[0-5]\d$/.test(a[k])) n[k] = a[k]; else if (k === 'passtid' || k === 'packtid') n[k] = ''; else throw new Error('Fyll i jobbtiderna.'); }
      if ('passlangd' in a) n.passlangd = Math.round(num(a.passlangd, 10, 300, 'Passets längd'));
      if ('jobb' in a) n.jobb = [...new Set([].concat(a.jobb).map(Number).filter(x => x >= 0 && x <= 6))];
      if (['skiv', 'kvitto', 'ren', 'glas'].includes(a.tema)) n.tema = a.tema;
      if (['auto', 'ljust', 'morkt'].includes(a.lage)) n.lage = a.lage;
      if ('enkel' in a) n.enkel = !!a.enkel;
      if ('hogtal' in a) n.hogtal = /^(assist_satellite|media_player)\.[a-z0-9_]+$/.test(a.hogtal) ? a.hogtal : '';
      if ('tts' in a) n.tts = /^tts\.[a-z0-9_]+$/.test(a.tts) ? a.tts : '';
      if ('passmin' in a) n.passmin = Math.round(num(a.passmin, 5, 600, 'Minuterna'));
      if ('vattenmal' in a) n.vattenmal = Math.round(num(a.vattenmal, 500, 6000, 'Vattenmålet'));
      if ('vattentider' in a) n.vattentider = [].concat(a.vattentider).filter(x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x)).slice(0, 6);
      if ('kreatintid' in a) n.kreatintid = /^([01]\d|2[0-3]):[0-5]\d$/.test(a.kreatintid) ? a.kreatintid : '';
      if ('lampa' in a) n.lampa = /^light\.[a-z0-9_]+$/.test(a.lampa) ? a.lampa : '';
      if ('lampgrans' in a) n.lampgrans = Math.round(num(a.lampgrans, 100, 2000, 'Gränsen'));
      if ('rost' in a) n.rost = !!a.rost;
      if ('person' in a) n.person = /^person\.[a-z0-9_]+$/.test(a.person) ? a.person : '';
      if ('affar' in a) n.affar = [].concat(a.affar).filter(x => /^zone\.[a-z0-9_]+$/.test(x)).slice(0, 10);
      if ('tider' in a) n.tider = [].concat(a.tider).filter(x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x)).slice(0, 6);
      if ('autolista' in a) n.autolista = !!a.autolista;
      if (a.recalc) n.goal = calcGoal(n);
      if (a.recalc || 'goal' in a) n.klar = true;
      s.settings = n;
    },
    weigh(s, a, now) { const day = dayOf(now), kg = num(a.kg, 35, 250, 'Vikten'); s.weights = s.weights.filter(w => w.day !== day); s.weights.push({ day, kg }); s.settings.vikt = kg; },
    unweigh(s, a) { s.weights = s.weights.filter(w => w.day !== a.day); },
    reset(s) { const keep = s.settings, n = initial(); n.settings = keep; for (const k of ['tillskott', 'tagit', 'drag', 'pamint']) n[k] = s[k]; for (const x of s.tillskott) { const g = x.lager && x.lager.ing; if (g && s.ing[g] && !n.pantry.some(b => b.ing === g)) { n.ing[g] = s.ing[g]; n.pantry.push(...s.pantry.filter(b => b.ing === g)); } } n.seq = s.seq; Object.assign(s, n); },
    import(s, a) {
      const d = a.data; if (!d || d.v !== 1 || !d.settings || !d.ing || !d.meals || !Array.isArray(d.pantry) || !Array.isArray(d.log) || !Array.isArray(d.list) || !Array.isArray(d.weights)) throw new Error('Det där är inte data från Kaloriappen.');
      const n = upgrade(clone(d)), o = s.settings; n.settings = { ...n.settings, todo: o.todo, notify: o.notify, ai: o.ai, person: o.person, affar: o.affar, rost: o.rost, sens: o.sens, lampa: o.lampa, lampapa: o.lampapa, kort: o.kort, hogtalare: o.hogtalare, hogtal: o.hogtal, tts: o.tts }; n.lamp = s.lamp;
      n.haRemove = []; for (const l of n.list) delete l.uid; Object.assign(s, n);
    }
  };
  /* ---------- Ändra många recept på en gång ----------
     regel: { typ: byt | bort | till | mangd, fran, till, gal: [typer eller rätt-id], tomt = alla, m: mängd, k: faktor på gamla mängden } */
  const okRule = (s, r) => ({ byt: r.fran !== r.till && s.ing[r.fran] && s.ing[r.till], bort: s.ing[r.fran], till: s.ing[r.till] && r.m > 0, mangd: s.ing[r.fran] && (r.m > 0 || r.k > 0) })[r.typ];
  const inScope = (r, id, m) => !r.gal || !r.gal.length || r.gal.includes(m.t) || r.gal.includes(id);
  const qty = (i, q) => Math.min(5000, i.u === 'st' ? Math.max(0.1, r1(q)) : q >= 20 ? Math.round(q / 5) * 5 : Math.max(0.5, Math.round(q * 2) / 2));
  function ruleItems(s, items, r) {
    const out = {}, put = (g, q) => { out[g] = r1((out[g] || 0) + q); };
    if (r.typ === 'till') { if (r.till in items) return items; return { ...items, [r.till]: qty(s.ing[r.till], r.m) }; }
    if (!(r.fran in items)) return items;
    for (const g in items) {
      if (g !== r.fran) { put(g, items[g]); continue; }
      if (r.typ === 'bort') continue;
      const to = r.typ === 'byt' ? r.till : g, a = s.ing[g], b = s.ing[to];
      put(to, qty(b, r.m > 0 ? r.m : r.k > 0 ? items[g] * r.k : a.u === b.u || (a.u !== 'st' && b.u !== 'st') ? items[g] : b.u === 'st' ? 1 : 50));
    }
    return out;
  }
  const same = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => a[x] === b[x]); };
  /* Byter namnet i rubriker och instruktioner: "Bryn lök" blir "Bryn lökpulver" */
  function swapWord(str, from, to) {
    const base = from.toLowerCase().split(',')[0].trim(), last = base.split(' ').pop(), name = to.split(',')[0].trim().toLowerCase(), L = 'a-zåäöé'; let out = String(str || '');
    for (const w of new Set([base, last])) if (w.length > 2) { const n = out.replace(new RegExp('(^|[^' + L + '])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(en|et|n)?(?![' + L + '])', 'gi'), (x, pre) => { const c = x[pre.length]; return pre + (c !== c.toLowerCase() ? name[0].toUpperCase() + name.slice(1) : name); }); if (n !== out) return n; }
    return out;
  }
  function bulkPlan(s, rules, how = {}) {
    const rows = [];
    for (const id in s.meals) {
      const m = s.meals[id]; let items = m.items, n = m.n, h = m.how || ''; const used = [];
      for (const r of rules) if (okRule(s, r) && inScope(r, id, m)) {
        const next = ruleItems(s, items, r); if (same(next, items)) continue;
        items = next; used.push(r); if (r.typ === 'byt') { n = swapWord(n, s.ing[r.fran].n, s.ing[r.till].n); h = swapWord(h, s.ing[r.fran].n, s.ing[r.till].n); }
      }
      if (!used.length) continue;
      const tom = !Object.keys(items).length && !m.x;
      rows.push({ id, n: n.slice(0, 80), old: m.n, t: m.t, items, how: how[id] || h, tom, was: calc(s, m, 1).kcal, kcal: tom ? 0 : calc(s, { ...m, items }, 1).kcal });
    }
    return rows;
  }
  /* Sparade byten används också på recept som hämtas eller hittas på senare */
  const applyRules = (s, items, t) => (s.regler || []).reduce((a, r) => okRule(s, r) && inScope(r, '', { t }) ? ruleItems(s, a, r) : a, items);
  const cleanRule = r => ({ typ: r.typ, fran: r.fran || '', till: r.till || '', gal: [].concat(r.gal || []).map(String).slice(0, 200), m: r.m > 0 ? num(r.m, 0.1, 5000, 'Mängden') : 0, k: r.k > 0 ? num(r.k, 0.05, 20, 'Mängden') : 0 });
  Object.assign(ACT, {
    bulk(s, a, now) {
      const had = new Set(Object.keys(s.ing)), map = {}, id = x => Object.hasOwn(map, x) ? map[x] : x, back = {};
      for (const x of (a.nya || []).slice(0, 10)) { ACT.ingSave(s, { ...x, id: '' }); map[x.id] = Object.keys(s.ing).find(k => !had.has(k)); had.add(map[x.id]); }
      if (!(a.rows || []).length && !(a.regler || []).length) throw new Error('Kryssa i minst ett recept.');
      for (const r of a.rows || []) {
        if (!Object.hasOwn(s.meals, r.id)) throw new Error('Rätten finns inte.');
        const m = s.meals[r.id], items = {}; for (const g in r.items) items[id(g)] = r.items[g];
        const before = clone(m); ACT.mealSave(s, { id: r.id, n: r.n || m.n, t: m.t, items, x: m.x, how: r.how == null ? m.how : r.how }); back[r.id] = { fore: before, efter: clone(s.meals[r.id]) };
      }
      const old = clone(s.regler);
      for (const x of a.regler || []) { const r = cleanRule({ ...x, fran: id(x.fran), till: id(x.till) }); if (!okRule(s, r)) continue; if (s.ing[r.till]) s.ing[r.till].on = true; if (a.framtid && r.typ !== 'mangd' && r.gal.every(g => TYPES[g])) { s.regler = s.regler.filter(y => !(y.typ === r.typ && y.fran === r.fran && same(y.gal, r.gal) && (r.fran || y.till === r.till)) && !(y.fran === r.till && y.till === r.fran)); s.regler.push({ ...r, id: uid(s) }); } }
      s.bulk = { ts: +new Date(now), text: String(a.text || '').slice(0, 200), back, regler: old };
    },
    /* Recept som du har ändrat själv efteråt lämnas i fred */
    bulkUndo(s) {
      if (!s.bulk) throw new Error('Det finns inget att ångra.');
      for (const k in s.bulk.back) if (s.meals[k] && ['n', 'how', 'items'].every(f => JSON.stringify(s.meals[k][f]) === JSON.stringify(s.bulk.back[k].efter[f]))) { const b = s.bulk.back[k].fore; Object.assign(s.meals[k], { n: b.n, how: b.how, items: b.items }); }
      s.regler = s.bulk.regler; s.bulk = null;
    },
    regelBort(s, a) { s.regler = s.regler.filter(r => r.id !== a.id); }
  });

  /* Ändringen görs på en kopia, så ett fel aldrig lämnar halvfärdig data */
  function act(s, type, a, now) {
    if (!Object.hasOwn(ACT, type)) throw new Error('Okänd åtgärd.');
    const c = clone(s); ACT[type](c, a || {}, now);
    staples(c, now);
    const day = dayOf(now), old = addDays(day, -400);
    if (c.settings.paus && c.settings.paus < day) c.settings.paus = ''; if (paused(c, day)) c.vila[day] = true;
    for (const k in c.pack) if (k < addDays(day, -2)) delete c.pack[k];
    if (c.log.some(l => l.day === day)) { c.goals[day] = goalFor(c, day); c.bas[day] = baseFor(c, day); }
    for (const m of [c.act, c.bas, c.water, c.krea, c.pass, c.vila, c.tagit, c.drag]) for (const k in m) if (k < old) delete m[k];
    for (const k in c.menu) if (k < day) delete c.menu[k];
    for (const k in c.heavy) if (k < addDays(day, -30)) delete c.heavy[k];
    for (const k in c.goals) if (k < old) delete c.goals[k];
    if (c.log.length > 3000) c.log = c.log.slice(-3000);
    return c;
  }

  /* Eget loggat, senaste först, för att kunna logga samma sak igen */
  function recent(s, n = 6) {
    const seen = new Set(), out = [];
    for (let i = s.log.length - 1; i >= 0 && out.length < n; i--) { const l = s.log[i]; if (!l.meal && !seen.has(l.n)) { seen.add(l.n); out.push({ n: l.n, kcal: l.kcal, p: l.p, k: l.k || 0, f: l.f || 0, ml: l.ml || 0, wat: l.wat || 0 }); } }
    return out;
  }
  /* Gissar avdelning och hållbarhet utifrån namnet och databasens kategorier */
  function shelfGuess(name, cats = '') {
    const t = ascii(name), c = String(cats), is = re => re.test(t);
    if (/frozen/.test(c) || is(/fryst|pommes|glass\b|fiskpinn|kycklingpinn|nuggets|wokmix/)) return { sec: 'Frys', shelf: 270 };
    if (is(/kokosmjolk|jordnotssmor|kondenserad|buljong|torkad|konserv|pulver|sylt|soja|sas\b|kex|chips|notter|mandel|musli|granola|gryn|mjol\b|socker|olja|krydd|bonor|linser|majs|passerad|krossad/)) return { sec: 'Skafferi', shelf: 180 };
    if (is(/brod|tortilla|bagel|bulle|limpa|pita|toast/)) return { sec: 'Bröd', shelf: 6 };
    if (is(/korv|skinka|bacon|salami|kottbull|pastej|rokt|gravad|kalkonpalagg/)) return { sec: 'Kött, fisk och chark', shelf: 14 };
    if (is(/kyckling|kott|fars|flask|biff|entrecote|notk|kalkon|lamm|\blax|torsk|sej|fisk|rak(a|or)|filé|kotlett/)) return { sec: 'Kött, fisk och chark', shelf: 3 };
    if (is(/mjolk|yoghurt|kvarg|\w*ost(en)?\b|gradde|keso|smor|\bfil\b|agg\b|creme|skyr|juice/) || /dairies|milk|cheeses|yogurts/.test(c)) return { sec: 'Mejeri och ägg', shelf: 14 };
    if (is(/banan|apple|paron|druv|bar\b|apelsin|citron|mango|tomat|gurka|sallad|paprika|\blok|potatis|morot|broccoli|blomkal|\bkal\b|avokado|spenat|squash|svamp|champinjon|melon|kiwi|ananas/) || /fresh-(fruits|vegetables)/.test(c)) return { sec: 'Frukt och grönt', shelf: 7 };
    return { sec: 'Skafferi', shelf: 180 };
  }
  /* Livsmedelsverkets värden per 100 g */
  function generic(name, list) {
    const v = (re, u) => { const x = (list || []).find(y => re.test(y.namn) && (!u || y.enhet === u)); return x && isFinite(Number(x.varde)) ? Number(x.varde) : null; }, kcal = v(/^Energi/, 'kcal');
    return kcal == null ? null : { n: name, kcal: Math.round(kcal), p: r1(v(/^Protein$/) || 0), k: r1(v(/^Kolhydrater/) || 0), f: r1(v(/^Fett, totalt/) || 0), wat: r1(v(/^Vatten$/) ?? wet({ p: v(/^Protein$/), k: v(/^Kolhydrater/), f: v(/^Fett, totalt/) })), amount: 100, guess: true, u: isDrink(name) ? 'ml' : 'g', pack: 0, serv: 0, dryck: isDrink(name), ...shelfGuess(name), src: 'Livsmedelsverket' };
  }
  /* Produkt från Open Food Facts till appens format */
  function product(h) {
    const x = h && h.nutriments || {}, kcal = Number(x['energy-kcal_100g'] ?? x['energy-kj_100g'] / 4.184), p = Number(x.proteins_100g || 0);
    /* "Cola, cola" blir "Cola" */
    const name = String(h && (h.product_name_sv || h.product_name) || '').split(/,(?!\d)/).map(y => y.trim()).filter((y, i, L) => y && L.findIndex(z => z.toLowerCase() === y.toLowerCase()) === i).join(', ');
    if (!name || !isFinite(kcal) || kcal < 0 || kcal > 950) return null;
    const brand = [].concat(h.brands || []).join(', ').replace(/\b[a-z]{2}:/g, '').split(',')[0].trim();
    const q = String(h.quantity || ''), m = q.match(/^\s*(\d+(?:[.,]\d+)?)\s*(kg|g|cl|dl|ml|l)\b/i);
    const pack = m ? parseFloat(m[1].replace(',', '.')) * { kg: 1000, g: 1, cl: 10, dl: 100, ml: 1, l: 1000 }[m[2].toLowerCase()] : 0, serv = Number(h.serving_quantity) || 0;
    /* Drycker räknas i ml, även när databasen saknar enhet. Kaffe och te som säljs i gram är inte färdig dryck. */
    const dryck = isDrink(name + ' ' + brand, [].concat(h.categories_tags || []).join(' ')) && !(m && /g$/i.test(m[2]) && /kaffe|\bte\b|choklad/.test(ascii(name)));
    const amount = serv > 0 && serv <= 1500 ? serv : pack > 0 && pack <= 500 ? pack : 100;
    return { n: (brand && !name.toLowerCase().includes(brand.toLowerCase()) ? brand[0].toUpperCase() + brand.slice(1) + ' ' : '') + name, kcal: Math.round(kcal), p: r1(isFinite(p) ? p : 0), k: r1(Number(x.carbohydrates_100g) || 0), f: r1(Number(x.fat_100g) || 0), wat: r1(wet({ p, k: Number(x.carbohydrates_100g), f: Number(x.fat_100g) }, (Number(x.fiber_100g) || 0) + (Number(x.salt_100g) || 0) + 1)), amount: Math.round(amount), guess: amount === 100 && !serv, u: dryck || /l$/i.test(m ? m[2] : '') ? 'ml' : 'g', pack: Math.round(pack) || 0, serv: serv > 0 && serv <= 1500 ? r1(serv) : 0, dryck, ...shelfGuess(name, [].concat(h.categories_tags || []).join(' ')), src: 'Open Food Facts' };
  }

  /* Ligger man efter? Används för påminnelser */
  function behind(s, now) {
    const t = today(s, now), h = t.h;
    const should = t.goal * SLOTS.filter(x => x.slut <= h).reduce((a, x) => a + x.w, 0);
    return Math.round(should - t.eaten);
  }

  return { SECTIONS, TYPES, SLOTS, PRIO, initial, act, buy, today, suggest, plan, needs, expiring, stock, calc, usable, score, context, maintenance, calcGoal, proteinGoal, weightAdvice, fmtQty, packText, listText, findIng, behind, dayOf, hourOf, addDays, diffDays, iso, parse, slotAt, addToList, uid, recent, product, bulkPlan, applyRules, okRule, doses, dueDoses, mealDoses, doseWeek, doseStock, likeIng, isDrink, lastGlass, loggedMl, foodMl, wet, waterOf, generic, shelfGuess, upgrade, goalFor, baseFor, heavyDay, typical, burned, bmr, lifts, liftSummary, paused, passTime, usualPass, passFood, quick, cookable, packFor, sleepStats, toH, toT, fatGoal, carbGoal, makeMenu, menuDays, options, history, forecast, findLoose, findMeal, ascii };
});
