// Talking to each other: a text log that follows you from the lobby into the match, and voice between browsers.
// Voice is a small mesh. Each pair of players shares one audio-only WebRTC call, set up through the same PeerJS peer as the game.
import * as A from './audio.js';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), now = () => performance.now() / 1000;
export class Chat {
  constructor(app) {
    this.app = app; this.log = []; this.to = 'all'; const r = this.r = document.createElement('div'); r.className = 'chat'; r.innerHTML = '<div class="ls"></div><form><button type="button" title="Tab switches"></button><input type="text" maxlength="140" autocomplete="off" aria-label="Chat message"></form>'; this.ls = r.children[0]; this.f = r.children[1]; this.b = this.f.children[0]; this.i = this.f.children[1]; const i = this.i;
    i.onfocus = () => { app.typing = true; app.input.on.clear(); this.draw(); }; i.onblur = () => { if (this.moving) return; app.typing = false; this.live = false; this.draw(); if (app.state === 'game') app.grab(); }; this.f.onsubmit = e => { e.preventDefault(); this.send(); }; this.b.onmousedown = e => { e.preventDefault(); this.flip(); };
    i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Tab' && app.state === 'game') { e.preventDefault(); this.flip(); } if (e.key === 'Escape') { i.value = ''; i.blur(); } }; i.onkeyup = e => { e.stopPropagation(); };
  }
  get game() { return this.app.state === 'game'; }
  flip() { this.to = this.to === 'team' ? 'all' : 'team'; this.draw(); }
  send() { const s = this.i.value.trim(); this.i.value = ''; if (s) { if (this.game) this.app.game.send({ k: 'chat', s, team: this.to === 'team' ? 1 : 0 }); else this.app.net.say(s); } if (this.docked) this.draw(); else this.i.blur(); }
  open(to) { if (to) this.to = to; this.live = true; this.draw(); this.i.focus(); } // from a key press during the match
  add(o) { // {n: name, id, t: 0 attack, 1 defend, s: text, to: 'team' | 'all' | 'sys'}
    const m = this.app.set.txt; if (o.to !== 'sys' && o.id !== undefined && this.app.mutes.has(o.id)) return; if (o.to !== 'sys' && !o.me && (m === 'off' || m === 'team' && o.to === 'all' && this.game)) return; this.log.push({ ...o, at: now() }); if (this.log.length > 80) this.log.shift(); this.draw(); if (!o.me && o.to !== 'sys' && !o.mute) A.play('ping', null, .22);
  }
  sys(s) { this.add({ to: 'sys', s }); }
  lift() { const i = this.i; this.had = document.activeElement === i ? [i.selectionStart, i.selectionEnd] : null; this.moving = true; document.body.append(this.r); } // step out of the page while it is rebuilt
  dock(el) { // the lobby, the operator screen and the pause menu show the whole log in place
    const d = el && el.querySelector('#dock'), had = this.had; this.docked = !!d; if (d) d.append(this.r); this.draw(); if (had && (d || this.live)) { this.i.focus(); this.i.setSelectionRange(...had); } this.moving = false; if (had && !d && !this.live) this.app.typing = false;
  }
  draw() {
    const a = this.app, D = this.docked, T = now(), show = a.state === 'game' || D; this.r.hidden = !show; if (!show) return; this.r.className = 'chat ' + (D ? 'dk' : 'hd') + (this.live ? ' live' : ''); this.f.hidden = !D && !this.live; const l = D ? this.log : this.live ? this.log.slice(-12) : this.log.filter(q => T - q.at < 10).slice(-6);
    const h = l.map(q => q.to === 'sys' ? `<div class="sy">${esc(q.s)}</div>` : `<div><span class="${q.t === 1 ? 'd' : q.t === 0 ? 'a' : 'n'}">${esc(q.n)}</span>${q.to === 'team' ? '<em>team</em>' : this.game && q.t !== undefined ? '<em>all</em>' : ''} ${esc(q.s)}</div>`).join('') || (D ? '<div class="sy">Messages show up here.</div>' : ''); if (this.h !== h) { this.h = h; this.ls.innerHTML = h; this.ls.scrollTop = 1e6; }
    const t = !this.game ? 'Lobby' : this.to === 'team' ? 'Team' : 'Everyone'; if (this.b.textContent !== t) this.b.textContent = t; this.b.disabled = !this.game; this.i.placeholder = !this.game ? 'Message the lobby' : this.to === 'team' ? 'Message your team' : 'Message everyone';
  }
  tick() { if (this.game && !this.docked && now() > (this.nx || 0)) { this.nx = now() + .5; this.draw(); } }
}
export class Voice {
  constructor(app) { this.app = app; this.calls = new Map(); this.err = ''; this.lv = 0; this.gate = 0; this.hold = 0; this.talking = false; setInterval(() => this.tick(), 60); }
  get mode() { return this.app.set.vo; }
  get on() { return this.mode !== 'off' && !!this.app.net.role; }
  ctx() { A.unlock(); const c = A.context(); if (!this.out || this.out.context !== c) { this.out = c.createGain(); this.out.connect(c.destination); this.bus = c.createGain(); this.bus.gain.value = 0; } this.out.gain.value = this.app.set.vv / 100; return c; }
  async mic() { // ask for the microphone only when it is about to be used
    const want = this.test || this.on && (this.mode === 'ptt' || this.mode === 'open'); if (!want) { this.drop(); return; } if (this.ms && this.dev === this.app.set.mic) return; if (this.busy) return; this.busy = true; this.drop(); this.err = '';
    try {
      if (!navigator.mediaDevices) throw new Error('nomic'); const id = this.app.set.mic, a = { echoCancellation: true, noiseSuppression: true, autoGainControl: true }; if (id) a.deviceId = { exact: id }; let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: a }); } catch (e) { if (!id || e.name === 'NotAllowedError') throw e; delete a.deviceId; this.app.set.mic = ''; s = await navigator.mediaDevices.getUserMedia({ audio: a }); }
      const c = this.ctx(); this.ms = s; this.dev = this.app.set.mic; this.src = c.createMediaStreamSource(s); this.hp = c.createBiquadFilter(); this.hp.type = 'highpass'; this.hp.frequency.value = 110; this.an = c.createAnalyser(); this.an.fftSize = 512; this.src.connect(this.hp); this.hp.connect(this.an); this.hp.connect(this.bus); s.getAudioTracks()[0].onended = () => { this.drop(); this.app.ui(); };
      this.list = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications');
    } catch (e) { this.err = e.name === 'NotAllowedError' ? 'The browser is blocking the microphone for this page. You can still hear everyone.' : e.name === 'NotFoundError' ? 'No microphone found. You can still hear everyone.' : 'The microphone could not be opened. You can still hear everyone.'; }
    this.busy = false; this.app.ui();
  }
  drop() { if (this.ms) for (const t of this.ms.getTracks()) { t.onended = null; t.stop(); } for (const n of [this.src, this.hp, this.an]) if (n) try { n.disconnect(); } catch (e) {} this.ms = this.src = this.hp = this.an = null; this.lv = 0; }
  set(m) { this.app.set.vo = m; if (this.app.net.role) this.app.net.voice(this.mode !== 'off'); this.mic(); this.sync(); }
  // ---- one call per pair. The smaller peer id dials, so nobody dials twice.
  rid(id) { const n = this.app.net; return id === 'host' ? n.hostId : id; }
  sync() {
    const n = this.app.net, me = n.p && n.p.id, L = this.on ? n.players.filter(q => q.v && q.id !== n.meId) : []; for (const id of [...this.calls.keys()]) if (!L.some(q => q.id === id)) this.end(id); if (!me) return;
    for (const q of L) if (!this.calls.has(q.id) && me < this.rid(q.id)) { const s = this.line(q.id); let c; try { c = n.p.call(this.rid(q.id), s.dest.stream, { sdpTransform: slim }); } catch (e) {} if (c) this.wire(q.id, c, s); else this.end(q.id); }
  }
  line(id) { const c = this.ctx(), g = c.createGain(), dest = c.createMediaStreamDestination(); g.gain.value = 1; this.bus.connect(g); g.connect(dest); const s = { g, dest, t0: now() }; this.calls.set(id, s); return s; }
  incoming(c) { const n = this.app.net, q = n.players.find(q => this.rid(q.id) === c.peer); if (!this.on || !q || !q.v) { c.close(); return; } this.end(q.id); const s = this.line(q.id); this.wire(q.id, c, s); c.answer(s.dest.stream, { sdpTransform: slim }); }
  wire(id, c, s) {
    s.c = c; const gone = () => { if (this.calls.get(id) === s) this.end(id); }; c.on('close', gone); c.on('error', gone); c.on('iceStateChanged', k => { s.ice = k; if (k === 'failed' || k === 'closed') gone(); });
    c.on('stream', st => { if (s.src) return; const x = this.ctx(); s.el = new Audio(); s.el.srcObject = st; s.el.muted = true; s.el.play().catch(() => {}); s.src = x.createMediaStreamSource(st); s.an = x.createAnalyser(); s.an.fftSize = 512; s.vol = x.createGain(); s.src.connect(s.an); s.src.connect(s.vol); s.vol.connect(this.out); }); // the silent element is what makes Chrome hand the stream to Web Audio
  }
  end(id) { const s = this.calls.get(id); if (!s) return; this.calls.delete(id); for (const n of [s.g, s.src, s.an, s.vol]) if (n) try { n.disconnect(); } catch (e) {} if (s.el) s.el.srcObject = null; try { s.c && s.c.close(); } catch (e) {} }
  stop() { for (const id of [...this.calls.keys()]) this.end(id); if (!this.test) this.drop(); this.talking = false; }
  level(an) { const b = this.buf || (this.buf = new Float32Array(512)); an.getFloatTimeDomainData(b); let s = 0; for (const v of b) s += v * v; return Math.sqrt(s / b.length); }
  hears(id) { const g = this.app.game; if (!g || this.app.state === 'menu' || g.phase === 'over' || this.app.set.vs === 'all') return true; const p = g.players.find(p => p.peer === id); return !p || !g.P || p.team === g.P.team; }
  tick() {
    const T = now(), a = this.app; this.lv = this.an ? Math.max(this.level(this.an), this.lv * .82) : 0; const m = document.getElementById('mlv'); if (m) m.style.width = Math.min(100, Math.pow(this.lv * 5, .6) * 100) + '%';
    let open = false; if (this.on && this.ms) { if (this.mode === 'ptt') open = !!a.input.d('talk') && (document.activeElement === null || document.activeElement.tagName !== 'INPUT'); else { if (this.lv > Math.pow(a.set.vg / 100, 2) * .16) this.hold = T + .45; open = T < this.hold; } } if (open !== this.talking) { this.talking = open; if (this.bus) this.bus.gain.setTargetAtTime(open ? 1 : 0, this.bus.context.currentTime, open ? .008 : .05); if (this.mode === 'ptt') A.play(open ? 'micon' : 'micoff', null, .5); }
    for (const [id, s] of this.calls) { const x = s.g.context.currentTime; s.g.gain.setTargetAtTime(this.hears(id) ? 1 : 0, x, .02); if (s.vol) s.vol.gain.setTargetAtTime(a.mutes.has(id) ? 0 : 1, x, .02); if (s.an) { if (this.level(s.an) > .006 && !a.mutes.has(id)) s.at = T; s.talk = T - (s.at ?? -9) < .3; } else if (T - s.t0 > 25) this.end(id); }
    if (T > (this.re || 0)) { this.re = T + 4; if (this.on) { this.sync(); this.mic(); } else if (this.calls.size) this.stop(); }
  }
  who() { const n = this.app.net, r = []; if (this.talking) r.push({ id: n.meId, n: this.app.set.name, me: 1 }); for (const [id, s] of this.calls) if (s.talk) { const q = n.players.find(q => q.id === id); if (q) r.push({ id, n: q.name }); } return r; }
}
// speech needs very little: mono, short of 30 kbit/s, and next to nothing while silent
const slim = s => s.replace(/(a=fmtp:\d+ [^\r\n]*useinbandfec=1)(?![^\r\n]*usedtx)/g, '$1;usedtx=1;maxaveragebitrate=28000;stereo=0');
