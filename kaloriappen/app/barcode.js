/* Läser EAN-13, EAN-8 och UPC-A ur en gråskalebild. Inga beroenden. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.Barcode = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'].map(x => [...x].map(Number)), G = L.map(x => x.slice().reverse());
  const FIRST = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  const valid = s => { let a = 0; for (let i = s.length - 2, w = 3; i >= 0; i--, w = 4 - w) a += s[i] * w; return (10 - a % 10) % 10 === +s[s.length - 1]; };
  function digit(r, i, both) {
    const t = r[i] + r[i + 1] + r[i + 2] + r[i + 3]; let best = [9, 0, 'L'];
    for (const [k, set] of both ? [['L', L], ['G', G]] : [['L', L]]) for (let d = 0; d < 10; d++) { let e = 0; for (let j = 0; j < 4; j++) e += Math.abs(r[i + j] * 7 / t - set[d][j]); if (e < best[0]) best = [e, d, k]; }
    return best;
  }
  const near = (a, m) => a > m * 0.35 && a < m * 1.9;
  function runs(r, black0) {
    for (let i = black0 ? 0 : 1; i + 43 <= r.length; i += 2) for (const [n, mods, half] of [[59, 95, 6], [43, 67, 4]]) {
      if (i + n > r.length) continue;
      let sum = 0; for (let j = 0; j < n; j++) sum += r[i + j]; const m = sum / mods;
      if (m < 0.8) continue;
      const c = i + 3 + half * 4, e = c + 5 + half * 4;
      if (![0, 1, 2].every(j => near(r[i + j], m) && near(r[e + j], m)) || ![0, 1, 2, 3, 4].every(j => near(r[c + j], m))) continue;
      let s = '', par = '', err = 0;
      for (let k = 0; k < half; k++) { const d = digit(r, i + 3 + k * 4, half === 6); s += d[1]; par += d[2]; err += d[0]; }
      for (let k = 0; k < half; k++) { const d = digit(r, c + 5 + k * 4, false); s += d[1]; err += d[0]; }
      if (half === 6) { const f = FIRST.indexOf(par); if (f < 0) continue; s = f + s; }
      if (err / (half * 2) < 1.5 && valid(s)) return s;
    }
    return null;
  }
  function line(v) {
    const n = v.length, w = Math.max(12, n >> 5), acc = new Float64Array(n + 1), r = [];
    for (let i = 0; i < n; i++) acc[i + 1] = acc[i] + v[i];
    const dark = i => { const a = Math.max(0, i - w), b = Math.min(n, i + w); return v[i] < (acc[b] - acc[a]) / (b - a) - 3; };
    let cur = dark(0), len = 0; const first = cur;
    /* delar av en pixel vid kanterna ger bättre bredder på små koder */
    for (let i = 0; i < n; i++) { const d = dark(i); if (d === cur) len++; else { r.push(len); len = 1; cur = d; } }
    r.push(len);
    return runs(r, first) || runs(r.slice().reverse(), r.length % 2 ? first : !first);
  }
  function gray(px, w, h) {
    const votes = {};
    for (const turn of [false, true]) {
      const W = turn ? h : w, H = turn ? w : h, at = turn ? (x, y) => px[x * w + y] : (x, y) => px[y * w + x];
      for (let k = 0; k < 61; k++) {
        const y = Math.round(H / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * H / 66); if (y < 2 || y > H - 3) continue;
        for (const slope of [0, 0.12, -0.12]) {
          const v = new Float32Array(W);
          for (let x = 0; x < W; x++) { const yy = Math.round(y + (x - W / 2) * slope); if (yy > 0 && yy < H - 1) v[x] = (at(x, yy - 1) + at(x, yy) + at(x, yy + 1)) / 3; else v[x] = 255; }
          const c = line(v); if (c && (votes[c] = (votes[c] || 0) + 1) >= 2) return c;
        }
      }
    }
    return null;
  }
  async function fromFile(file) {
    const url = URL.createObjectURL(file), img = new Image(); img.src = url;
    try { await img.decode(); } finally { URL.revokeObjectURL(url); }
    for (const max of [1400, 800, 2200]) {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = img.naturalWidth * k | 0; c.height = img.naturalHeight * k | 0;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height).data, px = new Uint8Array(c.width * c.height); for (let i = 0; i < px.length; i++) px[i] = (d[i * 4] * 3 + d[i * 4 + 1] * 6 + d[i * 4 + 2]) / 10;
      const r = gray(px, c.width, c.height); if (r) return r;
    }
    return null;
  }
  return { gray, fromFile };
});
