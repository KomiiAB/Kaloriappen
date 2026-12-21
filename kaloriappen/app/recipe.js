'use strict';
/* Hämtar ett recept från en webbsida och översätter det till appens råvaror */
const dns = require('dns').promises, net = require('net'), Core = require('./core.js');
class Friendly extends Error {}
const priv = ip => { ip = ip.replace(/^::ffff:/, ''); if (net.isIPv6(ip)) return /^(::1?$|f[cd]|fe[89ab]|ff)/i.test(ip); const [a, b] = ip.split('.').map(Number); return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168); };
async function get(link) {
  let u; try { u = new URL(/^https?:/i.test(link) ? link : 'https://' + link); } catch (e) { throw new Friendly('Det där är ingen giltig länk.'); }
  for (let i = 0; i < 5; i++) {
    if (!/^https?:$/.test(u.protocol)) throw new Friendly('Det där är ingen giltig länk.');
    if (!process.env.ALLOW_LOCAL) { let ips; try { ips = await dns.lookup(u.hostname.replace(/^\[|\]$/g, ''), { all: true }); } catch (e) { throw new Friendly('Hittar inte sidan. Kontrollera länken.'); } if (ips.some(x => priv(x.address))) throw new Friendly('Länken går till ditt eget nätverk och öppnas inte.'); }
    const r = await fetch(u, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Kaloriappen/2.0; +https://github.com/KomiiAB/Kaloriappen)', Accept: 'text/html', 'Accept-Language': 'sv' }, signal: AbortSignal.timeout(15000) }).catch(() => { throw new Friendly('Sidan svarar inte.'); });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { u = new URL(r.headers.get('location'), u); continue; }
    if (!r.ok) throw new Friendly('Sidan släpper inte in appen (' + r.status + '). Prova ett annat recept.');
    const parts = []; let n = 0; for await (const c of r.body) { n += c.length; if (n > 4e6) break; parts.push(c); }
    return Buffer.concat(parts).toString('utf8');
  }
  throw new Friendly('Länken skickas runt för många gånger.');
}
const clean = x => String(x == null ? '' : x).replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&frac12;/g, '½').replace(/&frac14;/g, '¼').replace(/&#(\d+);/g, (m, c) => String.fromCodePoint(Math.min(+c, 0x10ffff))).replace(/&(aring|auml|ouml|eacute);/g, (m, c) => ({ aring: 'å', auml: 'ä', ouml: 'ö', eacute: 'é' }[c])).replace(/&(quot|#39|apos);/g, "'").replace(/\s+/g, ' ').trim();
function parse(html) {
  const found = [], walk = o => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if ([].concat(o['@type'] || []).includes('Recipe')) found.push(o); else Object.values(o).forEach(v => typeof v === 'object' && walk(v)); } };
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { try { walk(JSON.parse(m[1].trim())); } catch (e) { try { walk(JSON.parse(m[1].replace(/[\u0000-\u001f]+/g, ' '))); } catch (e2) { /* hoppa över trasig data */ } } }
  const r = found.find(x => x.recipeIngredient || x.ingredients); if (!r) return null;
  const steps = [], st = v => { if (Array.isArray(v)) v.forEach(st); else if (typeof v === 'string') steps.push(clean(v)); else if (v) v.itemListElement ? st(v.itemListElement) : steps.push(clean(v.text || v.name)); }; st(r.recipeInstructions);
  const y = [].concat(r.recipeYield || []).map(x => parseInt((String(x).match(/\d+/) || [])[0], 10)).find(x => x > 0 && x < 50), nu = r.nutrition || {}, g = x => parseFloat(String(x || '').replace(',', '.').replace(/[^\d.]/g, '')) || 0;
  let kcal = g(nu.calories); if (/kj/i.test(nu.calories || '') && !/kcal/i.test(nu.calories)) kcal /= 4.184;
  return { n: clean(r.name).slice(0, 80) || 'Recept', servings: y || 4, guess: !y, lines: [].concat(r.recipeIngredient || r.ingredients).map(clean).filter(Boolean).slice(0, 60), how: steps.filter(Boolean).join('\n').slice(0, 2500), nut: kcal > 50 && kcal < 3000 ? { kcal, p: g(nu.proteinContent), k: g(nu.carbohydrateContent), f: g(nu.fatContent) } : null };
}
const DL = { havre: 35, ris: 85, blabar: 50, mango: 60, granola: 45, keso: 95, kakao: 40, ost: 40, protein: 40, notter: 65, pasta: 35, lingon: 120, honung: 140, ketchup: 110, jordnot: 105, gronsaker: 60, smor: 90 };
const GST = { banan: 120, avokado: 140, lok: 110, paprika: 150, gurka: 300, brod: 35, tortilla: 60, agg: 55 }, STG = { kyckling: 120, potatis: 90, lax: 125, falukorv: 800, kottbullar: 20 };
const FR = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
function amount(line) {
  const t = line.toLowerCase().replace(/(\d)\s*([½¼¾⅓⅔⅛])/g, (m, a, b) => +a + FR[b]).replace(/[½¼¾⅓⅔⅛]/g, x => FR[x]).replace(/(\d+)\s+(\d)\/(\d)/g, (m, a, b, c) => +a + b / c).replace(/(\d)\/(\d)/g, (m, b, c) => b / c).replace(/(\d),(\d)/g, '$1.$2');
  const pack = t.match(/(?:à|a|\()\s*(?:ca |cirka )?(\d+(?:\.\d+)?)\s*(g|ml|kg)\b/), m = t.match(/(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?\s*(kg|g|gram|liter|l|dl|cl|ml|msk|tsk|krm|st|burk(?:ar)?|paket|pkt|förp(?:ackning(?:ar)?)?|påsar?|påse|skivor|skiva)?(?![a-zåäö])/);
  if (!m) return null;
  const q = m[2] ? (+m[1] + +m[2]) / 2 : +m[1], u = m[3] || 'st';
  if (pack && /burk|paket|pkt|förp|pås|^st$/.test(u)) return { q: q * pack[1] * (pack[2] === 'kg' ? 1000 : 1), u: pack[2] === 'ml' ? 'ml' : 'g' };
  if (u === 'kg') return { q: q * 1000, u: 'g' }; if (/^g/.test(u)) return { q, u: 'g' };
  const ml = { liter: 1000, l: 1000, dl: 100, cl: 10, ml: 1, msk: 15, tsk: 5, krm: 1 }[u]; if (ml) return { q: q * ml, u: 'ml' };
  return { q, u: /burk|paket|pkt|förp|pås/.test(u) ? 'pack' : 'st' };
}
function toMeal(s, r) {
  const items = {}, rest = [];
  for (const line of r.lines) {
    const id = Core.findLoose(s, line), a = amount(line); if (!id || !a) { rest.push(line); continue; }
    const i = s.ing[id]; let q;
    if (a.u === 'pack') q = a.q * i.pack; else if (i.u === 'st') q = a.u === 'st' ? a.q : a.u === 'g' && GST[id] ? a.q / GST[id] : null;
    else if (a.u === 'st') q = STG[id] ? a.q * STG[id] : null; else if (i.u === 'ml' || a.u === 'g') q = a.q; else q = a.q / 100 * (DL[id] || 100);
    if (!q) { rest.push(line); continue; }
    items[id] = Math.round(((items[id] || 0) + q / r.servings) * 10) / 10;
  }
  return { items, rest };
}
/* Näring som råvarorna inte täcker, per portion */
function extra(s, items, nut) { const c = Core.calc(s, { items }, 1), d = k => Math.max(0, Math.round(nut[k] - c[k])); return nut.kcal - c.kcal > 25 ? { kcal: d('kcal'), p: d('p'), k: d('k'), f: d('f') } : null; }
module.exports = { get, parse, toMeal, extra, amount, Friendly };
