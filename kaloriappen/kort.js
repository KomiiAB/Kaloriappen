/* Panelkort för Kaloriappen. Lägg till som custom:kaloriappen-kort */
(() => {
  const nf = n => Math.round(n).toLocaleString('sv-SE'), esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  class Kort extends HTMLElement {
    setConfig(c) { this.c = c || {}; }
    getCardSize() { return 4; }
    getGridOptions() { return { columns: 12, rows: 'auto' }; }
    static getStubConfig() { return {}; }
    set hass(h) {
      this.h = h; const s = k => h.states['sensor.kaloriappen_' + k], a = s('atit'), key = JSON.stringify(['atit', 'shake', 'balans', 'vatten'].map(k => s(k) && [s(k).state, s(k).attributes.mal]));
      if (key === this.key) return; this.key = key; if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      if (!a) { this.shadowRoot.innerHTML = '<ha-card style="padding:16px">Kaloriappen är inte igång.</ha-card>'; return; }
      const eat = +a.state || 0, goal = +a.attributes.mal || 3000, left = goal - eat, sh = s('shake'), at = sh ? sh.attributes : {}, fill = Math.min(1, eat / (goal * 1.12)), y = 262 - fill * 222, gy = 262 - 222 / 1.12, bal = s('balans');
      this.shadowRoot.innerHTML = `<style>ha-card{display:block;background:#ffd23f;color:#2b1710;padding:16px;border:0}.r{display:grid;grid-template-columns:1fr 34%;gap:8px;align-items:center}b{font-size:40px;line-height:1;font-variant-numeric:tabular-nums}p{margin:4px 0 0;font-size:15px}svg{width:100%;overflow:visible}.k{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}button{font:inherit;font-size:15px;font-weight:600;min-height:44px;border:0;border-radius:12px;padding:8px 14px;background:#2b1710;color:#fff;cursor:pointer}button.q{background:none;color:inherit;box-shadow:inset 0 0 0 1.5px #2b171066}</style><ha-card><div class="r"><div><b>${nf(Math.abs(left))}</b><p>kcal ${left > 0 ? 'kvar i dag' : 'över målet'}</p><p>${nf(eat)} av ${nf(goal)}${bal ? '<br>Balans hittills ' + (+bal.state > 0 ? '+' : '') + nf(+bal.state) : ''}</p></div><svg viewBox="0 0 200 280" aria-hidden="true"><defs><clipPath id="c"><path d="M22 34H170L152 254Q151 264 141 264H51Q41 264 40 254Z"/></clipPath></defs><path d="M130 38L150 0L176 -8" fill="none" stroke="#c81e48" stroke-width="10" stroke-linecap="round"/><path d="M14 26H178L159 256Q157 272 143 272H49Q35 272 33 256Z" fill="#fff8"/><rect clip-path="url(#c)" y="${y}" width="200" height="${264 - y}" fill="#ec5a7c"/><path d="M14 26H178L159 256Q157 272 143 272H49Q35 272 33 256Z" fill="none" stroke="#2b1710" stroke-width="4"/><path d="M20 ${gy}H172" stroke="#2b1710" stroke-width="3" stroke-dasharray="7 6"/></svg></div><div class="k"><button id="o">Logga mat</button>${at.id ? `<button class="q" id="s">${esc(sh.state)}, ${nf(at.kcal)} kcal</button>` : ''}</div></ha-card>`;
      const q = i => this.shadowRoot.getElementById(i);
      q('o').onclick = () => { const p = this.c.path || Object.keys(h.panels || {}).find(x => /(^|_)kaloriappen$/.test(x)); if (p) { history.pushState(null, '', '/' + p.replace(/^\//, '')); window.dispatchEvent(new Event('location-changed')); } };
      if (q('s')) q('s').onclick = async e => { const b = e.currentTarget; if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Tryck igen för att logga'; setTimeout(() => { if (b.isConnected && b.dataset.ok === '1') { delete b.dataset.ok; b.textContent = sh.state + ', ' + nf(at.kcal) + ' kcal'; } }, 4000); return; } b.dataset.ok = 2; b.disabled = true; try { await this.h.callApi('POST', 'events/kaloriappen_logga', { meal: at.id, portion: at.portion }); b.textContent = 'Loggat'; } catch (x) { b.textContent = 'Gick inte. Öppna appen.'; } };
    }
  }
  if (!customElements.get('kaloriappen-kort')) { customElements.define('kaloriappen-kort', Kort); (window.customCards = window.customCards || []).push({ type: 'kaloriappen-kort', name: 'Kaloriappen', description: 'Glaset, kalorier kvar och logga-knappar' }); }
})();
