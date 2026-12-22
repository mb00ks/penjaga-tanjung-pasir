/* ===== Keadaan permainan dan antarmuka ===== */
const NEW = () => ({ sea: 50, pts: 0, caught: [], leaked: 0, leakedIds: [], causes: 0, first: 0, sorted: 0, netted: [], micro: 0, roots: 0, saved: 0, products: [], quiz: 0, done: 0, hero: 'sari' });
let S = NEW();
const G = { level: 0, snap: null };
const KEY = 'penjaga-tanjung-pasir-1';
const store = { save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }, load() { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d.sea === 'number' ? { ...NEW(), ...d } : null; } catch (e) { return null; } } };
const LV = [null,
  { t: 'Kampung sebelum hujan', c: '#3d84c6', d: 'Pungut sampah dan hentikan kebocoran.' },
  { t: 'Pos pilah', c: '#2f9f5c', d: 'Bersihkan dan pilah ke delapan wadah.' },
  { t: 'Sungai dan mangrove', c: '#1ea7c9', d: 'Jaring sampah dan tolong satwa.' },
  { t: 'Bank Sampah Biru', c: '#f2a93c', d: 'Timbang, catat, dan ubah jadi nilai.' }];
const sea = d => { const a = S.sea; S.sea = clamp(S.sea + d, 0, 100); UI.gauge(); if (d) UI.bump(S.sea - a); };
const pts = n => { S.pts += n; };

const FACE = `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="40" fill="#bfe3f3"/><path d="M12 80c2-18 14-24 28-24s26 6 28 24z" fill="#173e6b"/><path d="M27 58l5 22h-6l-5-20zM53 58l-5 22h6l5-20z" fill="#e6edf0"/><circle cx="40" cy="36" r="18" fill="#a8714b"/><path d="M21 33c0-14 9-20 19-20s19 6 19 20z" fill="#3d84c6"/><path d="M18 32h40c5 0 8 2 8 4H22c-3 0-4-2-4-4z" fill="#2b62a0"/><circle cx="33" cy="40" r="2.4" fill="#1c2430"/><circle cx="47" cy="40" r="2.4" fill="#1c2430"/><path d="M33 47c4 4 10 4 14 0" stroke="#5e2f20" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
const UI = {
  open: false, q: null,
  hud(on) { $('#hud').hidden = !on; $('#miss').hidden = !on; if (!on) { this.act(null); this.time(null); } },
  gauge() { const v = Math.round(S.sea); $('#sea b').textContent = v; $('#sea .w').style.transform = `translateY(${100 - v}%)`; $('#sea').style.setProperty('--w', `color-mix(in oklab,#8a9150,#19b5c4 ${v}%)`); $('#sea').setAttribute('aria-label', 'Kesehatan laut ' + v + ' dari 100'); },
  bump(d) { if (Math.abs(d) < .3) return; const e = $('#sea'); e.classList.remove('up', 'dn'); void e.offsetWidth; e.classList.add(d > 0 ? 'up' : 'dn'); },
  time(s) { const e = $('#time'); e.hidden = s == null; if (s != null) { const t = Math.max(0, Math.ceil(s)), x = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); if (e.lastChild.textContent !== x) e.lastChild.textContent = x; e.classList.toggle('low', s < 20); } },
  miss(a) { const h = a.map(([t, n, m]) => `<li class="${n >= m ? 'ok' : ''}"><span>${t}</span><b>${n}/${m}</b></li>`).join(''); if (h !== this.mh) $('#miss').innerHTML = this.mh = h; },
  act(t) { const e = $('#act'); if (this.at === t) return; this.at = t; e.hidden = !t; if (t) e.firstChild.textContent = t; },
  toast(title, text, kind = '') { const e = document.createElement('div'); e.className = 'tst ' + kind; e.innerHTML = `<b>${title}</b>${text ? `<span>${text}</span>` : ''}`; const box = $('#toasts'); box.append(e); while (box.children.length > 2) box.firstChild.remove(); setTimeout(() => e.classList.add('out'), 2600 + (text || '').length * 45); setTimeout(() => e.remove(), 3000 + (text || '').length * 45); },
  /* Dialog mentor */
  say(lines) { return new Promise(ok => { this.open = true; let i = 0; const d = $('#say'), sh = () => { d.innerHTML = `<div class="face">${FACE}</div><div class="bub"><b>Kak Biru</b><p>${lines[i]}</p><button class="btn" id="nx">${i < lines.length - 1 ? 'Lanjut' : 'Siap'}</button></div>`; $('#nx').onclick = () => { SND.wake(); SND.click(); if (++i < lines.length) sh(); else { d.hidden = true; this.open = false; ok(); } }; $('#nx').focus({ preventScroll: true }); }; d.hidden = false; sh(); }); },
  /* Kartu besar; btns: [[teks, nilai, utama]] */
  card(html, btns, cls = '', siap) { return new Promise(ok => { this.open = true; const c = $('#card'); c.className = 'veil ' + cls; c.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="in">${html}</div><div class="row">${btns.map(([t, , m], i) => `<button class="btn ${m ? '' : 'alt'}" data-i="${i}">${t}</button>`).join('')}</div></div>`; c.hidden = false; siap?.(); const end = v => { SND.wake(); SND.click(); c.hidden = true; this.open = false; ok(v); }; c.querySelectorAll('.row .btn').forEach(b => b.onclick = () => end(btns[b.dataset.i][1])); (c.querySelector('.row .btn:not(.alt)') || c.querySelector('.row .btn'))?.focus({ preventScroll: true }); c.firstChild.scrollTop = 0; }); },
  async pause() { if (this.open || $('#hud').hidden) return; const v = await this.card(`<h2>Jeda</h2><p>Level ${G.level}: ${LV[G.level].t}</p><p>${['', 'Gerak: tombol panah, WASD, atau geser jari di layar. Aksi: E, spasi, atau tombol aksi.', 'Ketuk wadah yang tepat. Papan ketik: angka 1 sampai 8.', 'Gerak: tombol panah, WASD, atau geser jari di layar. Aksi: E, spasi, atau tombol aksi.', 'Ketuk karung, lalu periksa layar timbangan.'][G.level]}</p><button class="btn alt mus"></button>`, [['Lanjut main', 0, 1], ['Ulangi level', 1], ['Menu utama', 2]], '', musikBtn); if (v === 1) go(G.level, true); if (v === 2) title(); },
  /* Label tombol yang menempel pada benda 3D */
  tags: [],
  setTags(a) { $('#tags').innerHTML = ''; this.tags = a.map(o => { const e = document.createElement('button'); e.className = 'tag'; e.style.setProperty('--c', o.c); e.textContent = o.t; e.onclick = () => { SND.wake(); o.run(); }; $('#tags').append(e); return { ...o, e }; }); return this.tags; },
  placeTags(cam) { const v = new V3(); for (const t of this.tags) { v.copy(t.p).project(cam); t.e.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight).toFixed(1)}px)`; } },
  panel(h) { const p = $('#panel'); p.hidden = !h; document.body.classList.toggle('has-panel', !!h); if (h != null) p.innerHTML = h; return p; },
  clear() { this.setTags([]); this.panel(''); this.act(null); this.time(null); this.mh = null; $('#miss').innerHTML = ''; $('#say').hidden = $('#card').hidden = true; $('#toasts').innerHTML = ''; this.open = false; }
};
const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
$('#act').onclick = () => { if (!UI.open) inp.act = true; };
$('#pz').onclick = () => UI.pause();
function sndBtn() { document.querySelectorAll('.snd').forEach(b => { b.innerHTML = icon('<path d="M4 9v6h4l5 4V5L8 9z"/>' + (SND.on ? '<path d="M16.5 8.5a5 5 0 010 7M19 6a9 9 0 010 12"/>' : '<path d="M17 9.5l5 5M22 9.5l-5 5"/>')); b.setAttribute('aria-label', SND.on ? 'Matikan suara' : 'Nyalakan suara'); }); }
document.querySelectorAll('.snd').forEach(b => b.onclick = () => { SND.wake(); SND.on = !SND.on; if (SND.out) SND.out.gain.value = SND.on ? .5 : 0; sndBtn(); });
function musikBtn() { document.querySelectorAll('.mus').forEach(b => { b.textContent = SND.musikOn ? 'Musik: nyala' : 'Musik: mati'; b.setAttribute('aria-pressed', SND.musikOn); b.onclick = () => SND.gantiMusik(); }); }
musikBtn(); $('#pz').innerHTML = icon('<path d="M8 5v14M16 5v14"/>'); sndBtn();

/* Peralihan antar adegan */
function setScene(s) {
  if (cur) { cur.scene.traverse(o => { if (o.geometry && !Object.values(tGeo).some(m => m.geometry === o.geometry) && !Object.values(GEO).includes(o.geometry)) o.geometry.dispose(); if (o.material && ![MAT, MAT2].includes(o.material)) { o.material.map?.dispose(); o.material.dispose(); } }); cur.sun?.shadow.map?.dispose(); }
  tweens = []; SND.setRain(0); inp.on = false; inp.act = false; jp = null; joy.classList.remove('on'); cur = s; resize();
}
const veil = async fn => { const f = $('#fade'); f.classList.add('on'); await new Promise(r => setTimeout(r, 350)); fn(); requestAnimationFrame(() => f.classList.remove('on')); };
function sign(text, w, h, bg, fg = '#fff', px = 90) { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${px}px Poppins,sans-serif`; x.fillText(text, 512, c.height / 2 + px * .05, 980); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t })); }
const ring = (r, col) => { const m = new T.Mesh(new T.RingGeometry(r * .82, r, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, depthWrite: false })); m.renderOrder = 2; return m; };
const pin = col => { const m = build(b => { b.cyl(.34, 0, .55, col, 0, 0, 0, 4); b.cyl(0, .34, .22, col, 0, .385, 0, 4); }, { recv: false }); return m; };
const arrow = col => { const m = build(b => { b.tri([-.38, 0, .25], [.38, 0, .25], [0, 0, -.5], col); }, { cast: false, recv: false, two: true }); m.material = new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, transparent: true, opacity: .95, depthTest: false }); m.renderOrder = 5; return m; };
