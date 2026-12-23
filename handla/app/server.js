'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), Sort = require('./sort.js');
const DATA = process.env.DATA_DIR || '/data', FILE = path.join(DATA, 'handla.json');
const TOKEN = process.env.SUPERVISOR_TOKEN || '', HA = process.env.HA_URL || 'http://supervisor/core/api', PORT = +(process.env.PORT || 8099), INGRESS = '172.30.32.2';

/* own: egna avdelningar per vara, hist: hur ofta varor läggs till, ids: appens tillfälliga id till listans uid */
const fresh = () => ({ v: 1, list: '', own: {}, hist: {}, ids: {} });
let s = load(), lists = [], kalori = null, slug = '', cache = { at: 0, id: '', items: [] };
function load() {
  for (const f of [FILE, FILE + '.bak']) { try { const d = JSON.parse(fs.readFileSync(f, 'utf8')); if (d.v === 1) return { ...fresh(), ...d }; } catch (e) { if (e.code !== 'ENOENT') console.error('Kunde inte läsa', f, e.message); } }
  return fresh();
}
function save() { fs.writeFileSync(FILE + '.tmp', JSON.stringify(s)); if (fs.existsSync(FILE)) fs.copyFileSync(FILE, FILE + '.bak'); fs.renameSync(FILE + '.tmp', FILE); }

async function api(method, url, body) {
  const r = await fetch(HA + url, { method, headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error('Home Assistant svarade ' + r.status + ' på ' + url); const t = await r.text(); return t ? JSON.parse(t) : null;
}
/* Samma lista som Kaloriappen om inget annat är valt */
const listId = () => { const has = x => lists.some(l => l.id === x) ? x : ''; return has(s.list) || has(kalori && kalori.lista) || has('todo.shopping_list') || (lists[0] || {}).id || ''; };
const call = (service, data) => api('POST', '/services/todo/' + service, { entity_id: listId(), ...data });
async function discover() {
  const st = await api('GET', '/states'); lists = st.filter(e => e.entity_id.startsWith('todo.')).map(e => ({ id: e.entity_id, n: e.attributes.friendly_name || e.entity_id }));
  const k = st.find(e => e.entity_id === 'sensor.kaloriappen_inkop'); kalori = k ? { lista: k.attributes.lista == null ? null : String(k.attributes.lista) } : null;
  if (!slug) try { const r = await fetch((process.env.SUP_URL || 'http://supervisor') + '/addons/self/info', { headers: { Authorization: 'Bearer ' + TOKEN }, signal: AbortSignal.timeout(5000) }); slug = (await r.json()).data.slug || ''; } catch (e) { /* länken visas utan */ }
}
async function items(force) {
  if (!lists.length) await discover(); const id = listId(); if (!id) return [];
  if (!force && cache.id === id && Date.now() - cache.at < 1500) return cache.items;
  const r = await api('POST', '/services/todo/get_items?return_response', { entity_id: id, status: ['needs_action', 'completed'] });
  cache = { at: Date.now(), id, items: ((r.service_response[id] || {}).items || []).map(x => ({ uid: x.uid, n: x.summary, done: x.status === 'completed' })) }; return cache.items;
}
const top = () => Object.entries(s.hist).sort((a, b) => b[1].c - a[1].c || b[1].t - a[1].t).slice(0, 60).map(([k, h]) => ({ k, n: h.n }));
let seen = 0;
/* Är Kaloriappen inte kopplad till samma lista kollas det oftare, så att varningen försvinner direkt */
const view = async force => { if (kalori && kalori.lista !== listId() && Date.now() - seen > 4000) { seen = Date.now(); await discover(); } const it = await items(force), back = {}; for (const c in s.ids) back[s.ids[c]] = c; return { items: it.map(x => back[x.uid] ? { ...x, cid: back[x.uid] } : x), list: listId(), lists, own: s.own, hist: top(), kalori, slug }; };

const str = (v, max = 80) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
async function run(o) {
  const uid = s.ids[o.id] || str(o.id, 200);
  if (o.op === 'add') {
    const n = str(o.n), cid = str(o.id, 60); if (!n || !cid || s.ids[cid]) return;
    const before = new Set((await items(true)).map(x => x.uid)); await call('add_item', { item: n });
    const hit = (await items(true)).find(x => !before.has(x.uid) && x.n === n); if (hit) s.ids[cid] = hit.uid;
    const k = Sort.key(n), h = s.hist[k] || { c: 0 }; if (k) s.hist[k] = { n: Sort.split(n).n, c: h.c + 1, t: Date.now() };
    const ks = Object.keys(s.ids); for (const x of ks.slice(0, Math.max(0, ks.length - 400))) delete s.ids[x];
    const hs = Object.entries(s.hist); if (hs.length > 500) for (const [x] of hs.sort((a, b) => a[1].t - b[1].t).slice(0, hs.length - 500)) delete s.hist[x];
  }
  if (o.op === 'done') await call('update_item', { item: uid, status: o.v ? 'completed' : 'needs_action' });
  if (o.op === 'edit' && str(o.n)) await call('update_item', { item: uid, rename: str(o.n) });
  if (o.op === 'del') await call('remove_item', { item: uid });
  /* Bara de rader som visades när man tryckte, inte det någon annan hunnit bocka av */
  if (o.op === 'clear') { const ids = [].concat(o.ids || []).slice(0, 300).map(x => s.ids[x] || String(x)), now = (await items(true)).filter(x => x.done && ids.includes(x.uid)); if (now.length) await call('remove_item', { item: now.map(x => x.uid) }); }
  if (o.op === 'sec' && Sort.SECTIONS.includes(o.sec)) { const k = Sort.key(str(o.n)); if (k && k !== '__proto__') s.own[k] = o.sec; }
  if (o.op === 'forget') delete s.hist[Sort.key(str(o.n))];
  if (o.op === 'list' && lists.some(l => l.id === o.v)) s.list = o.v;
}
/* En i taget. Når vi inte Home Assistant behåller telefonen sin kö. En enskild rad som inte går att ändra stoppar inte resten. */
let line = Promise.resolve();
function ops(list) {
  const job = line.then(async () => {
    await items(true); const miss = [];
    for (const o of list.slice(0, 200)) { try { await run(o); } catch (e) { if (!/svarade/.test(e.message)) throw e; console.error(o.op, e.message); miss.push(o.op); } finally { save(); } }
    return { ...await view(true), miss };
  });
  line = job.catch(() => {}); return job;
}

const send = (res, code, type, body) => { res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(body); };
const reply = (res, p) => p.then(o => send(res, 200, 'application/json', JSON.stringify(o)), e => { console.error(e.message); send(res, 503, 'application/json', JSON.stringify({ error: 'Når inte Home Assistant just nu.' })); });
http.createServer((req, res) => {
  if (TOKEN && !process.env.HA_URL && (req.socket.remoteAddress || '').replace('::ffff:', '') !== INGRESS) return send(res, 403, 'text/plain', 'Öppna appen via Home Assistant.');
  const url = req.url.split('?')[0].replace(/^\/+/, '/');
  if (req.method === 'GET' && (url === '/' || url === '/index.html')) return send(res, 200, 'text/html', fs.readFileSync(path.join(__dirname, 'index.html')));
  if (req.method === 'GET' && url === '/sort.js') return send(res, 200, 'text/javascript', fs.readFileSync(path.join(__dirname, 'sort.js')));
  if (req.method === 'GET' && url === '/api/state') return reply(res, view());
  if (req.method === 'POST' && url === '/api/ops') {
    const parts = []; let size = 0; req.on('data', d => { size += d.length; if (size > 1e6) req.destroy(); else parts.push(d); });
    req.on('end', () => { let b; try { b = JSON.parse(Buffer.concat(parts)); if (!Array.isArray(b)) throw 0; } catch (e) { return send(res, 400, 'application/json', '{"error":"Något gick fel."}'); } reply(res, ops(b.filter(o => o && typeof o === 'object'))); }); return;
  }
  send(res, 404, 'text/plain', 'Finns inte.');
}).listen(PORT, () => console.log('Handla lyssnar på port ' + PORT));
const again = () => discover().catch(e => console.error(e.message)); again(); setInterval(again, +(process.env.SYNC_MS || 60000));
