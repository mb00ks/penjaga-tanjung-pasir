/* ===== Level 4: Bank Sampah Biru ===== */
function level4() {
  seed = 5; const W = makeScene({ near: 70, far: 170, shadow: 14, fov: 34 }), sc = W.scene, fx = new Burst(sc); shed(sc, 'BANK SAMPAH BIRU'); const cl = clouds(sc, 7, 90, 30);
  const sl = smartScale(); sl.position.set(0, 0, -.6); sl.scale.setScalar(1.25); sc.add(sl); sl.show('SIAP', '0.0 kg');
  sc.add(build(b => { b.box(13, .5, 1.5, '#b98a58', 0, .3, -4.4); b.box(13.2, .08, 1.7, '#d0a36d', 0, .58, -4.4); }));
  const men = person(MENTOR); men.scale.setScalar(1.35); men.position.set(4.6, 0, -.6); men.rotation.y = -.5; sc.add(men); const me = person(HEROES[S.hero]); me.scale.setScalar(1.2); me.position.set(-4.6, 0, -.6); me.rotation.y = .6; sc.add(me);
  const cats = ['pet', 'lvp', 'mlp', 'krt', 'lgm'], all = [...(S.sortedIds || []), ...S.netted.map(n => n.id)]; const kg = {}, eg = { pet: 'botol plastik bening', lvp: 'kresek dan wadah plastik', mlp: 'sachet dan bungkus camilan', krt: 'kardus, koran, dan buku', lgm: 'kaleng minuman dan sarden' };
  cats.forEach((c, i) => kg[c] = 1.2 + i * .3 + all.filter(id => TRASH[id].k === c).length * .6); const wrong = { lvp: 'mlp', krt: 'pet' };
  const sacks = cats.map((c, i) => { const g = new T.Group(); g.add(sack(CATS[c].c)); g.position.set((i - 2) * 2.35, .05, 3.2); g.scale.setScalar(1.15); sc.add(g); g.c = c; return g; });
  let busy = true, on = null, done = 0; const log = [];
  const ledger = () => log.length ? `<ul class="led">${log.map(l => `<li><i style="background:${CATS[l.c].c}"></i>${CATS[l.c].n}<b>${l.k.toFixed(1)} kg</b></li>`).join('')}</ul>` : '';
  const idle = () => { UI.panel(`<div class="ph"><h2>${done ? 'Pilih karung berikutnya' : 'Pilih karung'}</h2><span>${done} dari 5</span></div><p>Ketuk satu karung untuk menaruhnya di landasan timbang.</p>${ledger()}`); UI.miss([['Tercatat', done, 5]]); resize(); };
  async function weigh(g) {
    if (busy || g.off || UI.open) return; busy = true; g.off = 1; on = g; UI.tags.find(t => t.k === g.c).e.remove(); UI.tags = UI.tags.filter(t => t.k !== g.c); const p = g.position.clone(), to = new V3(0, .47, -.4); SND.click();
    await tw(.6, k => { g.position.lerpVectors(p, to, ease(k)); g.position.y += Math.sin(k * Math.PI) * 2; }); SND.tone(120, 0, .15, .3, 'sine'); sl.beam.visible = true; UI.panel('<div class="ph"><h2>Memindai…</h2></div><p>Kamera melihat ke arah landasan untuk mengenali material, sementara timbangan menghitung berat.</p>');
    await tw(1.3, k => { sl.beam.material.opacity = .18 + Math.abs(Math.sin(k * 12)) * .2; sl.show('MEMINDAI', (kg[g.c] * ease(k)).toFixed(1) + ' kg'); }); sl.beam.visible = false; ask(wrong[g.c] && !g.fix ? wrong[g.c] : g.c); busy = false;
  }
  function ask(read) {
    const g = on; sl.show(CATS[read].n.toUpperCase(), kg[g.c].toFixed(1) + ' kg', '#14663b'); SND.tone(990, 0, .1);
    const p = UI.panel(`<div class="ph"><h2>Layar membaca: ${CATS[read].n}</h2><span>${kg[g.c].toFixed(1)} kg</span></div><p>Isi karung: <b>${eg[g.c]}</b>. Apakah kategorinya sesuai?</p><div class="steps"><button class="btn" data-v="1">Sesuai, catat</button><button class="btn alt" data-v="0">Tidak sesuai</button></div>`); resize();
    p.querySelectorAll('[data-v]').forEach(b => b.onclick = () => answer(+b.dataset.v, read));
  }
  async function answer(v, read) {
    if (busy) return; const g = on, ok = read === g.c; if (v && !ok) { SND.bad(); g.miss = 1; UI.toast('Cek lagi', CATS[read].why, 'bad'); return; } if (!v && ok) { SND.bad(); g.miss = 1; UI.toast('Bacaannya sudah benar', CATS[g.c].why, 'bad'); return; }
    if (!v) { SND.good(); pts(25); UI.toast('Mata yang jeli!', `Kamu memvalidasi bacaan kamera. Kategorinya diperbaiki jadi ${CATS[g.c].n}.`, 'good'); ask(g.c); return; }
    busy = true; if (!g.miss) pts(25); log.push({ c: g.c, k: kg[g.c] }); done++; SND.good(); sl.show('TERCATAT', kg[g.c].toFixed(1) + ' kg', '#0b3a63'); const P = PRODUCTS[g.c], pr = build(P.f), x = (cats.indexOf(g.c) - 2) * 2.5; S.products.push(g.c);
    const p = g.position.clone(), to = new V3(x, 1.2, -4.2); await tw(.7, k => { g.position.lerpVectors(p, to, k); g.position.y += Math.sin(k * Math.PI) * 3; g.scale.setScalar(1.15 * (1 - k * .8)); g.rotation.y = k * 8; }); sc.remove(g); fx.pop(to, [CATS[g.c].c, '#fff', '#ffe28a'], 30); pr.position.set(x, .62, -4.4); sc.add(pr); tw(.5, k => pr.scale.setScalar(.1 + .9 * k + Math.sin(k * Math.PI) * .3)); sea(.6);
    UI.toast('Jadi nilai baru', P.n, 'good'); busy = false; if (done === 5) { UI.miss([['Tercatat', 5, 5]]); circle(); } else idle();
  }
  async function circle() { // susun lingkaran ekonomi sirkular
    UI.panel(''); await wait(1.2); const O = ['Pilah', 'Kumpul', 'Daur ulang', 'Pakai lagi']; let n = 0;
    const pr = UI.card(`<h2>Sambungkan lingkarannya</h2><p>Ekonomi linear berakhir di <b>buang</b>: ambil, buat, pakai, buang. Ekonomi sirkular terus berputar. Ketuk urutannya, mulai dari yang kamu lakukan pertama.</p><div class="circ">${shuffle(O).map(o => `<button class="btn alt" data-o="${o}">${o}</button>`).join('')}</div><p class="msg" role="status">Langkah pertama?</p>`, [['Lihat kampung kita', 1, 1]]);
    const c = $('#card'), nx = c.querySelector('.row .btn'); nx.disabled = true; c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (b.dataset.o === O[n]) { b.disabled = true; b.className = 'btn ok'; b.textContent = ++n + '. ' + b.dataset.o; SND.pick(); c.querySelector('.msg').textContent = n < 4 ? 'Benar. Berikutnya?' : 'Berputar terus! Setelah pakai lagi, kita kembali memilah.'; if (n === 4) { nx.disabled = false; SND.win(); pts(30); nx.focus({ preventScroll: true }); } } else { SND.bad(); c.querySelector('.msg').textContent = 'Belum. Ingat yang kamu lakukan di pos pilah tadi.'; } });
    await pr; S.done = 4; store.save(); veil(finale);
  }
  const ray = new T.Raycaster(), tgt = new V3(0, 2.1, -.4);
  return {
    ...W, resize() { const p = $('#panel').offsetHeight || 150; const tall = innerHeight > innerWidth * 1.2; frame(W.cam, tgt, tall ? new V3(0, 8, 13) : new V3(0, 5, 14), tall ? 7 : innerHeight > 520 ? 6 : 13.5, 16.5, tall ? p * .25 : innerHeight > 520 ? p * .5 : 0, innerHeight > 520 ? 0 : -innerWidth * .24); },
    tap(x, y) { ray.setFromCamera({ x, y }, W.cam); const h = ray.intersectObjects(sacks, true)[0]; if (h) weigh(h.object.parent); },
    async start() { UI.hud(1); W.follow(new V3()); UI.setTags(sacks.map(g => ({ k: g.c, t: CATS[g.c].n, c: CATS[g.c].c, p: g.position.clone().add(new V3(0, .62, .75)), run: () => weigh(g) }))); idle(); await UI.say(['Ini Bank Sampah Biru. Alurnya: pilah, kumpul, timbang, catat digital, lalu daur ulang.', 'Smart Weighing Scale punya tiga bagian: kamera untuk mengenali material, layar sentuh untuk operator, dan landasan timbang.', 'Kamu operatornya. Kamera kadang keliru, jadi periksa dulu sebelum mencatat. Residu dan B3 tidak ikut disetor ke sini. Berat di sini hanya simulasi.']); busy = false; },
    update(dt, rt) { cl.tick(rt); fx.tick(rt); men.walk(rt, 0); me.walk(rt, 0); UI.placeTags(W.cam); for (const g of sacks) if (!g.off) g.position.y = .05 + Math.max(0, Math.sin(performance.now() / 400 + g.position.x)) * .06; }, dbg: { sacks, weigh, answer, get on() { return on; }, get busy() { return busy; } }
  };
}
