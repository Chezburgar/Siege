// Hidden panel. The unlock phrase is not in this file, only a hash of its hash; the host checks the same way before it obeys.
import { RULES } from './data.js';
const LOCK = '0c3762539154fe1c1e93501714288e3a01e7c779184c11081e0f5bf6f608bf85', LEN = 28;
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
export const proof = async t => { try { return typeof t === 'string' && t.length === 64 && await hash(t) === LOCK; } catch (e) { return false; } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export class Admin {
  constructor(app) {
    this.app = app; this.key = null; this.wall = false; this.cronus = false; this.open = false; let buf = '';
    const kept = sessionStorage.getItem('drywall.admin'); if (kept) proof(kept).then(ok => { if (ok) this.key = kept; });
    this.el = document.createElement('div'); this.el.className = 'adm'; this.el.hidden = true; document.body.append(this.el);
    this.el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const { w, to, id } = b.dataset; if (w === 'close') this.show(false, true); else if (w) this[w] = !this[w]; else if (to) this.send({ c: 'stick', to: +to }); else if (id) this.send({ c: 'blow', id: +id }); this.html = ''; };
    addEventListener('keydown', async e => {
      if (app.state === 'menu') { // typed anywhere on the home menu, outside text fields
        if (this.key || e.key.length !== 1 || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; buf = (buf + e.key.toLowerCase()).slice(-LEN); if (buf.length < LEN) return;
        try { const k = await hash(buf); if (await proof(k)) { this.key = k; buf = ''; sessionStorage.setItem('drywall.admin', k); this.toast('Admin unlocked. Press 9 during a match.'); } } catch (x) {} return;
      }
      if (e.repeat) return; if (this.open && e.code === 'Escape') this.show(false, true); else if ((e.code === 'Digit9' || e.code === 'Numpad9') && (this.open || !app.typing && app.input.lock)) this.show(!this.open, true);
    });
  }
  send(m) { if (this.key && this.app.game) this.app.game.send({ k: 'adm', t: this.key, ...m }); }
  toast(s) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = s; document.body.append(d); setTimeout(() => d.remove(), 4500); }
  live() { const g = this.app.game; return !!(g && this.app.state === 'game' && ['prep', 'action', 'end'].includes(g.phase)); }
  show(on, grab) {
    const a = this.app; if (on === this.open || on && (!this.key || !this.live())) return; this.open = on; this.html = ''; this.el.hidden = !on; a.typing = on; a.input.on.clear();
    if (on) document.exitPointerLock && document.exitPointerLock(); else if (grab) a.grab();
  }
  frame(g) {
    if (!this.open) return; if (!this.live()) return this.show(false); const c4 = [...g.ents.values()].filter(e => e.type === 'c4'), tog = (k, n, d) => `<button class="tg ${this[k] ? 'on' : ''}" data-w="${k}"><b>${n}</b><span>${d}</span><i>${this[k] ? 'On' : 'Off'}</i></button>`;
    const row = q => { const e = c4.find(e => e.on === q.i), mine = e && e.owner === g.me, p = q.act && q.act.k === 'unc4' ? q.act.p : 0; return `<li class="${q.alive ? '' : 'x'}"><img src="${this.app.portraits[q.op] || ''}" alt=""><b>${esc(q.name)}</b><span>${!q.alive ? 'Out' : p ? `Pulling it off, ${Math.ceil((1 - p) * RULES.unc4)} s left` : e ? mine ? 'C4 attached' : 'Someone else’s C4' : ''}</span>${!q.alive ? '' : mine ? `<button class="go" data-id="${e.id}">Detonate</button>` : e ? '' : `<button data-to="${q.i}">Stick C4</button>`}</li>`; };
    const h = `<h3>Admin<button data-w="close" aria-label="Close">9</button></h3>${tog('wall', 'Wallhack', 'Opponents show through walls')}${tog('cronus', 'Cronus', 'No recoil, rapid fire, aim pull')}<h4>C4 to the backside</h4><ul>${g.players.filter(q => q.team !== g.P.team).map(row).join('')}</ul><p>It takes them ${RULES.unc4} seconds to pull it off. ${esc(this.app.input.label('det'))} also detonates.</p>`; if (h !== this.html) { this.html = h; this.el.innerHTML = h; }
  }
}
