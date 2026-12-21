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

  const SECTIONS = ['Frukt och grönt', 'Bröd', 'Mejeri och ägg', 'Kött, fisk och chark', 'Frys', 'Skafferi', 'Övrigt'];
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
  const r1 = n => Math.round(n * 10) / 10;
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
        dagar: 4, todo: '', notify: '', ai: '', tider: ['10:30', '15:00', '20:30'], autolista: false
      },
      ing: {}, meals: {}, pantry: [], log: [], list: [], weights: [], haRemove: [], valt: false
    };
    for (const [id, n, u, kcal, p, sec, shelf, pack] of ING) s.ing[id] = { n, u, kcal, p, sec, shelf, pack, on: true };
    for (const [id, n, t, items, how, g] of MEALS) s.meals[id] = { n, t, items, how, g, on: true, fav: false };
    s.settings.goal = calcGoal(s.settings);
    return s;
  }

  /* Mifflin-St Jeor gånger aktivitet, plus överskott, avrundat till 50 */
  const maintenance = p => Math.round((10 * p.vikt + 6.25 * p.langd - 5 * p.alder + (p.kon === 'man' ? 5 : -161)) * p.aktivitet);
  const calcGoal = p => Math.round((maintenance(p) + p.overskott) / 50) * 50;
  const proteinGoal = p => Math.round(p.vikt * 1.8 / 5) * 5;

  function fmtQty(q, u) {
    if (u === 'g' && q >= 1000) return String(r1(q / 1000)).replace('.', ',') + ' kg';
    if (u === 'ml' && q >= 1000) return String(r1(q / 1000)).replace('.', ',') + ' l';
    if (u === 'ml' && q >= 100) return String(r1(q / 100)).replace('.', ',') + ' dl';
    return String(u === 'st' ? r1(q) : Math.round(q)).replace('.', ',') + ' ' + u;
  }

  function calc(s, meal, portion) {
    let kcal = 0, p = 0; const items = {};
    for (const id in meal.items) {
      const i = s.ing[id]; if (!i) continue;
      let q = meal.items[id] * portion;
      q = i.u === 'st' ? (q < 0.5 ? r1(q) : Math.round(q * 2) / 2) : q >= 20 ? Math.round(q / 5) * 5 : Math.round(q);
      items[id] = q;
      const f = i.u === 'st' ? q : q / 100;
      kcal += i.kcal * f; p += i.p * f;
    }
    return { items, kcal: Math.round(kcal), p: Math.round(p) };
  }

  /* ---------- Hemma ---------- */
  const fresh = (pantry, id, day) => pantry.filter(b => b.ing === id && b.bb >= day && b.q > 0).sort((a, b) => a.bb < b.bb ? -1 : 1);
  const stock = (pantry, id, day) => fresh(pantry, id, day).reduce((a, b) => a + b.q, 0);
  function take(pantry, id, q, day) {
    const out = []; let left = q;
    for (const b of fresh(pantry, id, day)) {
      if (left <= 0.001) break;
      const t = Math.min(b.q, left); b.q = r1(b.q - t); left -= t;
      out.push({ ing: id, q: t, bb: b.bb, bought: b.bought });
    }
    for (let i = pantry.length - 1; i >= 0; i--) if (pantry[i].q <= 0.05) pantry.splice(i, 1);
    return { out, left: Math.max(0, r1(left)) };
  }
  function put(s, b) {
    const same = s.pantry.find(x => x.ing === b.ing && x.bb === b.bb && x.bought === b.bought);
    if (same) { same.q = r1(same.q + b.q); return same.id; }
    const id = uid(s); s.pantry.push({ id, ing: b.ing, q: r1(b.q), bought: b.bought, bb: b.bb }); return id;
  }
  function expiring(s, now, days = 2) {
    const day = dayOf(now);
    return s.pantry.filter(b => s.ing[b.ing] && diffDays(b.bb, day) <= days).sort((a, b) => a.bb < b.bb ? -1 : 1)
      .map(b => ({ ...b, n: s.ing[b.ing].n, left: diffDays(b.bb, day) }));
  }
  const usable = (s, m) => m && m.on && Object.keys(m.items).length > 0 && Object.keys(m.items).every(id => s.ing[id] && s.ing[id].on);

  /* ---------- Dagen ---------- */
  function today(s, now) {
    const day = dayOf(now), h = hourOf(now), log = s.log.filter(l => l.day === day);
    const eaten = log.reduce((a, l) => a + l.kcal, 0), p = log.reduce((a, l) => a + l.p, 0);
    /* En liten dryck räknas inte som en hel måltid */
    const per = {}; for (const l of log) per[l.slot] = (per[l.slot] || 0) + l.kcal;
    const done = new Set(SLOTS.filter(x => (per[x.id] || 0) >= x.w * s.settings.goal * 0.4).map(x => x.id));
    const pending = SLOTS.filter(x => x.slut > h && !done.has(x.id));
    return { day, h, log, eaten, p, goal: s.settings.goal, rem: s.settings.goal - eaten, pending };
  }
  const slotAt = h => SLOTS.find(x => x.slut > h) || SLOTS[4];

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
    for (const portion of m.t === 'till' ? [1] : [0.75, 1, 1.25, 1.5]) {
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
    let v = 50 - best.pen + have / n * 26 + (missing.length ? 0 : 10);
    v += Math.min(26, hurry.reduce((a, x) => a + (x.left <= 1 ? 14 : 7), 0));
    v += Math.min(20, Math.log2(1 + (ctx.c[id] || 0)) * 6) + (m.fav ? 10 : 0);
    v -= ago <= 0 ? 30 : ago === 1 ? 14 : ago === 2 ? 6 : 0;
    return { id, meal: m, target, ...best, missing, hurry, count: ctx.c[id] || 0, score: v };
  }

  function rank(s, typer, target, ctx) {
    return Object.keys(s.meals).filter(id => typer.includes(s.meals[id].t) && usable(s, s.meals[id]))
      .map(id => score(s, id, target, ctx)).sort((a, b) => b.score - a.score);
  }
  const context = (s, now) => { const day = dayOf(now); return { day, pantry: clone(s.pantry), ...habits(s, day) }; };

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
    return { slot, target, hunger, list: rank(s, typer, target, context(s, now)) };
  }

  function pickInto(s, slot, target, ctx) {
    const r = rank(s, slot.typer, target, ctx)[0]; if (!r) return null;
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
        ctx.last[part.id] = ctx.day; rem -= part.kcal;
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
      const slots = d ? SLOTS : t.pending; let rem = d ? t.goal : t.rem, w = slots.reduce((a, x) => a + x.w, 0);
      for (const slot of slots) {
        if (rem < 120) break;
        const x = pickInto(s, slot, Math.min(slot.max || 1300, rem * slot.w / w), ctx); w -= slot.w;
        if (!x) continue;
        for (const part of [x, x.side]) if (part) {
          rem -= part.kcal; ctx.last[part.id] = ctx.day;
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
      s.log.push({ id: uid(s), day: t.day, ts: +new Date(now), slot, meal: a.meal, n: m.n, t: m.t, portion, kcal: c.kcal, p: c.p, taken });
    },
    eatFree(s, a, now) {
      const at = new Date(now);
      if (a.at) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.at)) throw new Error('Skriv tiden som 14:30.');
        const [h, m] = a.at.split(':').map(Number); at.setHours(h, m, 0, 0); if (at > new Date(now)) at.setDate(at.getDate() - 1);
      }
      s.log.push({ id: uid(s), day: dayOf(at), ts: +at, slot: slotAt(hourOf(at)).id, meal: null, n: text(a.n || 'Annat', 'Namn'), t: 'annat', portion: 1, kcal: Math.round(num(a.kcal, 1, 5000, 'Kalorier')), p: Math.round(num(a.p || 0, 0, 400, 'Protein')), taken: [] });
    },
    uneat(s, a) { const l = byId(s.log, a.id); for (const b of l.taken || []) if (s.ing[b.ing]) put(s, b); s.log = s.log.filter(x => x !== l); },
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
      if (!Object.keys(items).length) throw new Error('Lägg till minst en ingrediens.');
      const id = a.id && Object.hasOwn(s.meals, a.id) ? a.id : uid(s), old = s.meals[id] || { on: true, fav: true, g: [] };
      s.meals[id] = { ...old, n: text(a.n, 'Namn'), t: a.t, items, how: String(a.how || '').slice(0, 1000), g: (a.g || old.g).filter(x => Object.hasOwn(s.meals, x) && s.meals[x].t === 'till') };
    },
    mealRemove(s, a) { delete s.meals[a.id]; for (const k in s.meals) s.meals[k].g = s.meals[k].g.filter(x => x !== a.id); },
    ingSave(s, a) {
      if (!['g', 'ml', 'st'].includes(a.u)) throw new Error('Välj enhet.');
      const v = { n: text(a.n, 'Namn'), u: a.u, kcal: num(a.kcal, 0, 1500, 'Kalorier'), p: num(a.p || 0, 0, 150, 'Protein'), sec: SECTIONS.includes(a.sec) ? a.sec : 'Övrigt', shelf: Math.round(num(a.shelf, 1, 2000, 'Hållbarheten')), pack: num(a.pack, 0.5, 20000, 'Förpackningen') };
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
      if ('tider' in a) n.tider = [].concat(a.tider).filter(x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x)).slice(0, 6);
      if ('autolista' in a) n.autolista = !!a.autolista;
      if (a.recalc) n.goal = calcGoal(n);
      if (a.recalc || 'goal' in a) n.klar = true;
      s.settings = n;
    },
    weigh(s, a, now) { const day = dayOf(now), kg = num(a.kg, 35, 250, 'Vikten'); s.weights = s.weights.filter(w => w.day !== day); s.weights.push({ day, kg }); s.settings.vikt = kg; },
    unweigh(s, a) { s.weights = s.weights.filter(w => w.day !== a.day); },
    reset(s) { const keep = s.settings, n = initial(); n.settings = keep; Object.assign(s, n); },
    import(s, a) {
      const d = a.data; if (!d || d.v !== 1 || !d.settings || !d.ing || !d.meals || !Array.isArray(d.pantry) || !Array.isArray(d.log) || !Array.isArray(d.list) || !Array.isArray(d.weights)) throw new Error('Det där är inte data från Kaloriappen.');
      const n = { ...initial(), ...clone(d) }; n.settings = { ...initial().settings, ...n.settings, todo: s.settings.todo, notify: s.settings.notify, ai: s.settings.ai };
      n.haRemove = []; for (const l of n.list) delete l.uid; Object.assign(s, n);
    }
  };
  /* Ändringen görs på en kopia, så ett fel aldrig lämnar halvfärdig data */
  function act(s, type, a, now) {
    if (!Object.hasOwn(ACT, type)) throw new Error('Okänd åtgärd.');
    const c = clone(s); ACT[type](c, a || {}, now);
    if (c.log.length > 3000) c.log = c.log.slice(-3000);
    return c;
  }

  /* Eget loggat, senaste först, för att kunna logga samma sak igen */
  function recent(s, n = 6) {
    const seen = new Set(), out = [];
    for (let i = s.log.length - 1; i >= 0 && out.length < n; i--) { const l = s.log[i]; if (!l.meal && !seen.has(l.n)) { seen.add(l.n); out.push({ n: l.n, kcal: l.kcal, p: l.p }); } }
    return out;
  }
  /* Produkt från Open Food Facts till appens format */
  function product(h) {
    const x = h && h.nutriments || {}, kcal = Number(x['energy-kcal_100g'] ?? x['energy-kj_100g'] / 4.184), p = Number(x.proteins_100g || 0);
    const name = String(h && (h.product_name_sv || h.product_name) || '').trim();
    if (!name || !isFinite(kcal) || kcal < 0 || kcal > 950) return null;
    const brand = [].concat(h.brands || []).join(', ').replace(/\b[a-z]{2}:/g, '').split(',')[0].trim();
    const q = String(h.quantity || ''), m = q.match(/^\s*(\d+(?:[.,]\d+)?)\s*(kg|g|cl|dl|ml|l)\b/i);
    const pack = m ? parseFloat(m[1].replace(',', '.')) * { kg: 1000, g: 1, cl: 10, dl: 100, ml: 1, l: 1000 }[m[2].toLowerCase()] : 0, serv = Number(h.serving_quantity) || 0;
    const amount = serv > 0 && serv <= 1500 ? serv : pack > 0 && pack <= 500 ? pack : 100;
    return { n: (brand && !name.toLowerCase().includes(brand.toLowerCase()) ? brand[0].toUpperCase() + brand.slice(1) + ' ' : '') + name, kcal: Math.round(kcal), p: r1(isFinite(p) ? p : 0), amount: Math.round(amount), guess: amount === 100 && !serv, u: /l$/i.test(m ? m[2] : '') ? 'ml' : 'g' };
  }

  /* Ligger man efter? Används för påminnelser */
  function behind(s, now) {
    const t = today(s, now), h = t.h;
    const should = s.settings.goal * SLOTS.filter(x => x.slut <= h).reduce((a, x) => a + x.w, 0);
    return Math.round(should - t.eaten);
  }

  return { SECTIONS, TYPES, SLOTS, PRIO, initial, act, buy, today, suggest, plan, needs, expiring, stock, calc, usable, score, context, maintenance, calcGoal, proteinGoal, weightAdvice, fmtQty, packText, listText, findIng, behind, dayOf, hourOf, addDays, diffDays, iso, parse, slotAt, addToList, uid, recent, product };
});
