/* ===== Teluk (layar pembuka dan akhir), kuis, hasil, dan putaran utama ===== */
function bay(end) {
  seed = 33; const W = makeScene({ near: 60, far: 190, shadow: 30, fov: 36, top: end && S.sea < 60 ? '#7ba2b5' : '#2f95d2' }), sc = W.scene, fx = new Burst(sc), lush = !end || S.sea >= 60;
  sc.add(build(b => {
    b.geo(cylGeo(.9, 22), '#ecd9a4', 0, -.6, -24, 34, 2, 17); b.geo(cylGeo(.94, 22), '#79bf57', -1, .35, -25.5, 30, 1, 14); b.geo(cylGeo(.7, 14), '#5fae50', -8, 1.6, -34, 20, 3, 8); b.geo(cylGeo(.3, 9), '#4c9a5a', -26, 5, -62, 26, 16, 16); b.geo(cylGeo(.35, 9), '#5aa868', 16, 3.5, -66, 32, 11, 16);
    b.at(-15, .8, -23, .25, 1, b => M.house(b, '#f7e3b5', '#c65a3a')); b.at(-7.5, .8, -25, .1, 1, b => M.house(b, '#cfe6ee', '#a8452f')); b.at(3, .8, -28, 0, 1, M.school); b.at(14, .8, -24.5, -.2, 1, b => M.house(b, '#f6cdb4', '#8f4a35')); b.at(-13, 2.8, -32, .1, 1, b => M.house(b, '#dcebc9', '#c65a3a', { plain: 1 }));
    for (const [x, z] of [[-20, -19], [-11, -18], [-2, -21], [10, -20], [19, -21], [-23, -26], [21, -28], [0, -18.5]]) b.at(x, .7, z, rr(0, 6), 1.15, b => M.palm(b, rr(5, 7)));
    for (let i = 0; i < 16; i++) b.at(rr(-24, 20), .8, rr(-36, -31), 0, rr(1.1, 1.8), b => M.tree(b, pick(['#4da04a', '#3f8f49']))); for (let i = 0; i < 9; i++) b.at(rr(-20, 18), .8, rr(-21, -17.5), 0, rr(.7, 1.1), b => M.bush(b));
    for (let i = 0; i < 13; i++) b.at(17 + rr(0, 13), 0, -14 + rr(-7, 6), rr(0, 6), rr(1, 1.5), b => M.mangrove(b, lush)); for (let i = 0; i < 7; i++) b.at(-30 + rr(0, 8), 0, -13 + rr(-5, 4), rr(0, 6), rr(1, 1.4), b => M.mangrove(b, lush));
    b.at(4.2, 0, -10.6, 0, 1, b => M.jetty(b, 14));
  }));
  const wt = makeWater(200, 190, 2, sc); wt.position.set(0, -.15, -40); const hl = end ? S.sea : 92; wt.setH(end ? 45 : hl); const cl = clouds(sc, 9, 110, 30);
  const he = {}; ['sari', 'bima'].forEach((k, i) => { const p = person(HEROES[k]); p.position.set(3.7 + i * 1.05, .8, 2.7 - i * .3); p.rotation.y = i ? -.3 : .1; sc.add(p); he[k] = p; });
  const bt = new T.Group(); bt.add(boatMesh()); bt.rotation.y = 1.9; bt.position.set(-3, 0, -3); sc.add(bt); const tu = turtle(); sc.add(tu); const hr = heron(); hr.position.set(10.5, .1, -8); sc.add(hr);
  const fs = Array.from({ length: 5 }, (_, i) => { const f = fish(['#f2a93c', '#ff7d5c', '#3d84c6'][i % 3]); f.t = i * 1.4; sc.add(f); return f; }); const junk = []; if (end) for (let i = 0; i < Math.round((100 - S.sea) / 5); i++) { const m = trashMesh(pick(Object.keys(TRASH).filter(PLASTIC))); m.position.set(rr(-13, 14), 0, rr(-9, 5)); m.rotation.z = 1; m.scale.setScalar(1.3); sc.add(m); junk.push(m); }
  if (end) S.products.forEach((c, i) => { const m = build(PRODUCTS[c].f); m.position.set(-13 + i * 3.4, 1, -15.6); m.scale.setScalar(1.25); sc.add(m); });
  let t = 0, view = end ? 'end' : 'menu'; const dir = new V3(0, 3.6, 17), tgt = new V3(3.4, 2.4, 0);
  return {
    ...W, he, fx, resize(a) { const wide = a > 1.05; if (view === 'menu') { tgt.set(wide ? 3 : 4.2, wide ? 2.6 : 2.6, 0); frame(W.cam, tgt, dir, wide ? 6 : 3.4, 15, wide ? 0 : innerHeight * .17, wide ? -innerWidth * .2 : 0); } else { tgt.set(2, 3, -6); frame(W.cam, tgt, dir, 9, 24, wide ? 0 : innerHeight * .24, wide ? innerWidth * .2 : 0); } },
    update(dt, rt) {
      t += rt; wt.tick(rt, hl); cl.tick(rt); fx.tick(rt); for (const k in he) { const h = he[k], sel = S.hero === k; if (sel || end) { h.wave = 1; h.aR.rotation.x = 0; h.aR.rotation.z = 2.5 + Math.sin(t * 6) * .3; } else { h.wave = 0; h.aR.rotation.z = .16; } h.walk(rt, 0); h.position.y = .8 + (h.hop > 0 ? Math.sin((h.hop -= rt * 2.5) * Math.PI) * .5 : 0); }
      bt.position.y = waveY(-3, -3, t) * .8; bt.rotation.z = Math.sin(t) * .04; tu.swim(rt); const a = t * .12; tu.position.set(-2 + Math.cos(a) * 9, .05, 0 + Math.sin(a) * 4.5); tu.rotation.y = -a + Math.PI; if (end && S.sea < 45) tu.visible = false; hr.rotation.y = .6 + Math.sin(t * .5) * .3;
      for (const f of fs) { f.t += rt; const c = f.t % 7 / 1.1; f.visible = c < 1 && hl > 50; if (f.visible) { if (!f.o) f.o = new V3(rr(-9, 8), 0, rr(-6, 4)); f.position.set(f.o.x + c * 2.4, Math.sin(c * Math.PI) * 1.6 - .4, f.o.z); f.rotation.set(0, -Math.PI / 2, 0); f.rotateX((.5 - c) * 2.2); } else f.o = null; } for (const m of junk) m.position.y = waveY(m.position.x, m.position.z, t) - .1;
      if (!calm) W.sky.rotation.y = t * .01; W.follow(tgt);
    }
  };
}
function title() {
  UI.clear(); UI.hud(0); G.level = 0; const sv = store.load(); S = NEW(); if (sv) S.hero = sv.hero; $('#title').hidden = false; $('#cont').hidden = !(sv && sv.done > 0 && sv.done < 4); if (sv) $('#cont').textContent = 'Lanjut ke level ' + (sv.done + 1);
  $('#cont').onclick = () => { SND.wake(); SND.click(); S = sv; go(S.done + 1); }; setScene(bay(false)); heroUI();
}
const heroUI = () => document.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === S.hero));
document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { SND.wake(); SND.pick(); S.hero = b.dataset.h; if (cur.he) cur.he[S.hero].hop = 1; heroUI(); });
$('#play').onclick = () => { SND.wake(); SND.good(); const h = S.hero; S = NEW(); S.hero = h; go(1); };
$('#lv').innerHTML = LV.slice(1).map((l, i) => `<button data-l="${i + 1}" style="--c:${l.c}"><b>${i + 1}</b><span>${l.t}</span></button>`).join('');
$('#lv').onclick = e => { const b = e.target.closest('button'); if (!b) return; SND.wake(); SND.click(); const h = S.hero, n = +b.dataset.l; S = NEW(); S.hero = h; // masuk langsung: isi contoh hasil level sebelumnya
  if (n > 1) { S.caught = shuffle(Object.keys(TRASH)).slice(0, 14); S.leakedIds = ['botol', 'mi', 'kresek', 'gelas', 'sachet', 'kaleng']; S.leaked = 6; S.sea = 60; } if (n > 2) S.sortedIds = S.caught; if (n > 3) S.sea = 72; go(n); };
function go(n, retry) {
  if (retry && G.snap) S = JSON.parse(G.snap); else G.snap = JSON.stringify(S);
  veil(() => { $('#title').hidden = true; UI.clear(); UI.hud(0); G.level = n; UI.gauge(); const L = [0, level1, level2, level3, level4][n](); setScene(L); $('#hud').style.setProperty('--lv', LV[n].c); $('#lname').textContent = `Level ${n}: ${LV[n].t}`; L.start(); });
}
const QUIZ = [
  ['Sampah yang dibuang sembarangan di darat bisa sampai ke laut lewat…', ['Sungai dan selokan', 'Awan', 'Kabel listrik'], 0, 'Hujan membawa sampah ke selokan, lalu sungai, muara, dan laut.'],
  ['Botol plastik bening bekas air mineral masuk kategori…', ['Kardus', 'PET', 'Organik'], 1, 'PET adalah kategori untuk botol plastik bening.'],
  ['Sebelum disetor, kemasan plastik sebaiknya…', ['Dibakar', 'Dikosongkan, dibilas, dikeringkan', 'Dicampur sisa makanan'], 1, 'Hanya sampah bersih dan kering yang disetor ke Bank Sampah Biru.'],
  ['Mikroplastik adalah plastik berukuran…', ['Lebih kecil dari 5 mm', 'Sebesar botol', 'Sebesar kantong'], 0, 'Plastik tidak hilang, ia hanya mengecil dan menyebar.'],
  ['Selain mencegah abrasi, mangrove juga…', ['Menambah sampah', 'Menyerap karbon dan jadi rumah satwa', 'Mengeringkan laut'], 1, 'Ikan, kepiting, dan burung berkembang biak di mangrove.']];
async function finale() {
  UI.clear(); UI.hud(0); G.level = 0; $('#title').hidden = true; setScene(bay(true)); await UI.say(['Lihat, inilah laut Tanjung Pasir hasil kerjamu hari ini.', 'Sebelum pulang, ada Kuis Kilat lima soal. Ini bukan ujian, ini cara kita belajar bersama.']); S.quiz = 0;
  for (let i = 0; i < 5; i++) { const [q, o, a, w] = QUIZ[i]; const pr = UI.card(`<p class="cnt">Soal ${i + 1} dari 5</p><h2>${q}</h2><div class="opts">${o.map((x, j) => `<button class="btn alt" data-j="${j}"><i>${'ABC'[j]}</i>${x}</button>`).join('')}</div><p class="msg" role="status"></p>`, [[i < 4 ? 'Soal berikutnya' : 'Lihat hasil', 1, 1]], 'side'), c = $('#card'), nx = c.querySelector('.row .btn'); nx.disabled = true; c.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { const ok = +b.dataset.j === a; c.querySelectorAll('[data-j]').forEach((x, j) => { x.disabled = true; if (j === a) x.className = 'btn ok'; else if (x === b) x.className = 'btn no'; }); if (ok) { S.quiz++; pts(40); SND.good(); } else SND.bad(); c.querySelector('.msg').textContent = (ok ? 'Benar! ' : 'Belum tepat. ') + w; nx.disabled = false; nx.focus({ preventScroll: true }); }); await pr; }
  result();
}
async function result() {
  const v = Math.round(S.sea), E = v >= 85 ? ['School Environmental Champion', 'Lautnya jernih, mangrove rimbun, dan ikan kembali. Kamu memutus rantai sampah dari langkah pertama.'] : v >= 60 ? ['Penjaga pesisir', 'Laut mulai pulih. Hentikan lebih banyak sampah di kampung, dan laut akan makin jernih.'] : ['Sahabat laut', 'Laut masih butuh bantuanmu. Kabar baiknya, rantai sampah bisa diputus dari langkah pertama: cara kita memperlakukan sampah.']; SND.win(); for (let i = 0; i < 6; i++) cur.fx?.pop(new V3(-4 + i * 3, 5, 0), ['#f2a93c', '#3d84c6', '#2f9f5c', '#fff', '#d64545'], 24, { life: 2.2, g: 4, s: .2 }); S.done = 5; store.save();
  await UI.card(`<p class="cnt">Gelarmu</p><h2 class="big">${E[0]}</h2><p>${E[1]}</p><dl class="stat"><div><dt>Kesehatan laut</dt><dd>${v}</dd></div><div><dt>Poin</dt><dd>${S.pts}</dd></div><div><dt>Kuis</dt><dd>${S.quiz}/5</dd></div></dl><p>${[[S.caught.length, 'sampah dipungut'], [S.netted.length, 'dijaring'], [S.roots, 'mangrove dibersihkan'], [S.saved, 'satwa ditolong']].filter(x => x[0]).map(x => x.join(' ')).join(', ')}.</p>`, [['Tugas libur sekolah', 1, 1]], 'side');
  const x = await UI.card(`<h2>Tugas selama libur sekolah</h2><ol class="task"><li><b>Kumpulkan</b>Pilah sampah di rumah sesuai kategori: PET, LVP, MLP, Kertas, Kardus.</li><li><b>Bersihkan</b>Kosongkan, bilas, dan keringkan sebelum disimpan.</li><li><b>Bawa ke sekolah</b>Pada bulan Januari. Tanggal pasti akan diinformasikan kemudian.</li></ol><p>Ajak keluargamu ikut memilah! Sampah ini akan menjadi penjemputan pertama Bank Sampah Biru.</p><h3>Yang kamu bantu lewat memilah</h3><ul class="sdg">${[['11', 'Kota dan permukiman berkelanjutan', '#b35f00'], ['12', 'Konsumsi dan produksi bertanggung jawab', '#8f5f10'], ['14', 'Ekosistem lautan', '#0873ab'], ['17', 'Kemitraan untuk tujuan', '#19486a']].map(a => `<li style="background:${a[2]}"><b>${a[0]}</b>${a[1]}</li>`).join('')}</ul><p>Perubahan menyebar: kamu, keluarga, teman dan tetangga, lalu seluruh Tanjung Pasir.</p>`, [['Main lagi', 1, 1], ['Lihat laut', 2]], 'side'); if (x === 1) veil(title); else { const b = $('#back'); b.hidden = false; b.onclick = () => { b.hidden = true; veil(title); }; }
}
/* Putaran utama: ketajaman diturunkan otomatis bila perangkat lambat */
let last = performance.now(), slow = 0, fr = 0;
function step(rt) { readInput(); tickTweens(UI.open && G.level ? 0 : rt); cur.update(UI.open ? 0 : rt, rt); inp.act = false; }
function loop(now) { requestAnimationFrame(loop); if (!cur) return; const raw = (now - last) / 1000; last = now; const rt = Math.min(.05, raw); step(rt); R.render(cur.scene, cur.cam); if (raw < .5) { slow = slow * .97 + raw * .03; if (++fr > 90 && slow > .03 && PR > .8) { PR = Math.max(.75, PR * .8); fr = 0; slow = .016; resize(); } } }
window.PTP = { SND, TR: TRASH, get S() { return S; }, get cur() { return cur; }, step, go, finale, UI, G, inp };
const boot = () => { document.body.classList.add('rdy'); title(); requestAnimationFrame(loop); };
(document.fonts?.load ? Promise.race([Promise.all([document.fonts.load('800 40px Poppins'), document.fonts.load('400 16px Poppins')]), new Promise(r => setTimeout(r, 1200))]) : Promise.resolve()).then(boot, boot);
