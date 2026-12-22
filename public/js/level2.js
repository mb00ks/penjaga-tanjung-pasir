/* ===== Level 2: Pos pilah ===== */
function shed(sc, title) { // bangunan TPS bersama untuk Level 2 dan 4
  sc.add(build(b => {
    b.box(60, 1, 60, '#79bf57', 0, -.55, -6); b.box(17, .12, 16, '#c9c6bb', 0, 0, 0); for (let i = -4; i < 4; i++) b.box(.05, .13, 16, '#b4b1a5', i * 2 + 1, .005, 0); for (let i = -4; i < 4; i++) b.box(17, .13, .05, '#b4b1a5', 0, .005, i * 2 + 1);
    b.box(17, 4.4, .25, '#e8e1cf', 0, 2.2, -6); b.box(17, 1.1, .3, '#3d84c6', 0, .55, -6); for (const x of [-8, -2.7, 2.7, 8]) b.box(.28, 6, .28, '#2b62a0', x, 3, -5.7);
    for (let i = 0; i < 24; i++) b.box(.74, .1, 4, i % 2 ? '#8fb4c9' : '#a9c8d8', -8.5 + i * .74, 6 + Math.abs(12 - i) * -.05, -5, .1);
    for (const x of [-11, 11, -13.5, 14]) b.at(x, 0, rr(-7, -2), 0, 1.5, M.banana); for (let i = 0; i < 12; i++) b.at(-22 + i * 4, 0, rr(-15, -11), 0, rr(1.6, 2.3), b => i % 3 ? M.tree(b) : M.palm(b));
    for (const [x, z, s] of [[-7.4, -4.4, 1], [-6.6, -3.4, .8], [7.4, -4.4, 1], [6.7, -3.5, .85], [7.6, -2.9, .7]]) { b.ball(.85 * s, '#ece5d3', x, .7 * s, z, 1, .95, .9); b.cyl(.35 * s, .2 * s, .3 * s, '#d9cdb0', x, 1.55 * s, z); }
  }));
  const s = sign(title, 8.6, 1.15, '#0b3a63'); s.position.set(0, 4.75, -5.4); sc.add(s);
}
const CK = Object.keys(CATS), STEPS = ['Kosongkan', 'Bilas', 'Keringkan'];
function level2() {
  seed = 5; const W = makeScene({ near: 70, far: 160, shadow: 14, fov: 34 }), sc = W.scene, fx = new Burst(sc); shed(sc, 'POS PILAH SAMPAH'); const cl = clouds(sc, 7, 90, 30);
  sc.add(build(b => { b.box(11.4, 1.1, 2.2, '#b98a58', 0, .55, -2.9); b.box(11.6, .1, 2.4, '#d0a36d', 0, 1.12, -2.9); b.box(5, .14, 2.2, '#d5dce0', 0, 1.05, 4); b.box(4.9, .1, .08, '#aab5bb', 0, 1.16, 5.05); for (const x of [-2.2, 2.2]) for (const z of [3.2, 4.8]) b.box(.14, 1, .14, '#8d979e', x, .5, z); }));
  const bins = CK.map((k, i) => { const r = i < 4 ? 0 : 1, g = new T.Group(); g.position.set((i % 4 - 1.5) * 2.75, r ? 0 : 1.15, r ? .4 : -2.9); g.add(build(b => { b.geo(pyr(1.18), CATS[k].c, 0, .75, 0, 1.12, 1.5, 1.02); b.box(1.98, .12, 1.8, '#fff', 0, 1.5, 0); b.box(1.72, .03, 1.54, '#23313b', 0, 1.56, 0); b.box(1.2, .5, .06, '#fff', 0, .85, .83, -.08); b.box(.9, .1, .07, CATS[k].c, 0, .95, .84, -.08); b.box(.6, .1, .07, CATS[k].c, 0, .77, .83, -.08); })); sc.add(g); g.k = k; return g; });
  const uniq = shuffle([...new Set(S.caught)]), extra = shuffle(S.caught.filter(i => TRASH[i].k !== 'b3')); let list = [...uniq, ...extra].slice(0, 14); const own = list.length;
  for (const id of shuffle(Object.keys(TRASH))) if (list.length < 10 && !list.includes(id)) list.push(id);
  const guest = list.length - own; list = shuffle(list); const n = list.length; let i = -1, it = null, busy = true, streak = 0, best = 0, first = 0;
  const show = () => {
    const t = TRASH[it.id], done = it.step; const st = it.dirty ? `<div class="steps">${it.order.map(s => `<button class="btn ${s < done ? 'ok' : ''}" data-s="${s}" ${s < done ? 'disabled' : ''}>${STEPS[s]}</button>`).join('')}</div>` : '';
    const p = UI.panel(`<div class="ph"><h2>${t.n}</h2><span>${i + 1} dari ${n}</span></div><p class="${it.dirty && done < 3 ? 'warn' : ''}">${it.dirty ? (done < 3 ? ['Masih ada sisanya. Lakukan langkah pertama.', 'Sudah kosong. Lalu apa?', 'Sudah dibilas, tapi masih basah.'][done] : 'Bersih dan kering. Pilih wadahnya!') : 'Pilih wadah yang tepat.'}</p>${st}`);
    p.querySelectorAll('[data-s]').forEach(b => b.onclick = () => clean(+b.dataset.s));
  };
  async function clean(s) {
    if (busy || !it) return; if (s !== it.step) { SND.bad(); UI.toast('Belum urut', 'Urutannya: kosongkan, bilas, lalu keringkan.', 'bad'); it.miss = 1; return; }
    busy = true; const m = it.g; SND.splash();
    if (s === 0) { await tw(.7, k => { m.rotation.z = Math.sin(k * Math.PI) * 2.2; m.position.y = 1.4 + Math.sin(k * Math.PI) * .8; if (Math.random() < .5) fx.pop(m.position, '#8a5a2e', 2, { up: .5, sp: 1 }); }); }
    if (s === 1) { await tw(.8, k => { fx.pop(m.position.clone().add(new V3(0, 1.3, 0)), ['#8fdcf5', '#dff6ff'], 3, { up: -1, sp: 1 }); it.mud.scale.setScalar(Math.max(.001, 1 - k)); }); it.mud.visible = false; }
    if (s === 2) { await tw(.8, k => { m.rotation.y += .35; fx.pop(m.position, ['#ffe28a', '#fff'], 1, { up: 3, g: 0, sp: 1.5 }); }); }
    SND.good(); it.step++; busy = false; show();
  }
  async function next() {
    i++; if (i >= n) return end(); const id = list[i], t = TRASH[id], g = new T.Group(), m = trashMesh(id); m.scale.setScalar(2.1); g.add(m); const dirty = !!t.d; let mud = null;
    if (dirty) { mud = build(b => { for (let j = 0; j < 7; j++) b.ball(rr(.06, .12), j % 2 ? '#6b4323' : '#8a5a2e', Math.cos(j * 2.4) * .2, .12 + j * .055, Math.sin(j * 2.4) * .2); }); mud.scale.setScalar(1); m.add(mud); }
    it = { id, g, dirty, mud, step: 0, order: shuffle([0, 1, 2]), miss: 0 }; sc.add(g); UI.miss([['Terpilah', i, n]]); show();
    await tw(.45, k => { g.position.set(lerp(-7, 0, ease(k)), 1.4 + Math.sin(k * Math.PI) * 1.2, 4); g.scale.setScalar(.4 + .6 * k); }); busy = false;
  }
  async function put(k) {
    if (busy || !it || UI.open) return; const t = TRASH[it.id], ok = t.k === k, b = bins[CK.indexOf(k)], c0 = it.g.position.clone(), to = b.position.clone().add(new V3(0, 1.7, 0));
    if (it.dirty && it.step < 3 && (ok || k === 'res')) { SND.bad(); it.miss++; UI.toast(ok ? 'Masih kotor!' : 'Masih bisa diselamatkan', ok ? 'Hanya sampah bersih dan kering yang disetor ke Bank Sampah Biru.' : 'Kemasan kotor memang jadi residu, tapi yang ini bisa kamu bersihkan dulu.', 'bad'); return; }
    busy = true; await tw(.45, q => { it.g.position.lerpVectors(c0, to, q); it.g.position.y += Math.sin(q * Math.PI) * 2.4; it.g.rotation.y += .2; });
    if (ok) {
      const g = it.g; if (!it.miss) { first++; streak++; best = Math.max(best, streak); sea(.4); pts(20 + Math.min(5, streak) * 2); } else { streak = 0; pts(8); }
      SND.good(); fx.pop(to, [CATS[k].c, '#fff'], 18); tw(.25, q => { g.position.y = to.y - q * 1.2; g.scale.setScalar(1 - q); }).then(() => sc.remove(g)); tw(.35, q => b.scale.set(1 + Math.sin(q * Math.PI) * .1, 1 - Math.sin(q * Math.PI) * .12, 1 + Math.sin(q * Math.PI) * .1)); it = null; if (streak && streak % 5 === 0) UI.toast(streak + ' beruntun!', 'Pilahanmu makin jitu.', 'good'); next();
    } else { SND.bad(); streak = 0; it.miss++; UI.toast('Belum tepat', it.miss > 1 ? CATS[t.k].why : `${CATS[k].why} Coba pikirkan lagi.`, 'bad'); if (it.miss > 1) { const r = bins[CK.indexOf(t.k)]; tw(1.6, q => r.position.y = (CK.indexOf(t.k) < 4 ? 1.15 : 0) + Math.abs(Math.sin(q * Math.PI * 3)) * .45); } await tw(.4, q => { it.g.position.lerpVectors(to, c0, q); it.g.position.y += Math.sin(q * Math.PI) * 1.6; }); busy = false; }
  }
  async function end() {
    UI.panel(''); UI.setTags([]); UI.miss([['Terpilah', n, n]]); S.first = first; S.sorted = n; S.sortedIds = list; S.done = Math.max(S.done, 2); store.save(); SND.win();
    await UI.card(`<h2>${first} dari ${n} tepat pada percobaan pertama</h2><div class="two"><div class="path n"><b>Kalau tercampur</b><ul><li>Kotor dan basah</li><li>Sulit didaur ulang</li><li>Lebih banyak berakhir di TPA atau lingkungan</li></ul></div><div class="path g"><b>Karena kamu pilah</b><ul><li>Bersih dan kering</li><li>Bisa didaur ulang jadi bahan baku</li><li>Lebih sedikit bocor ke sungai dan laut</li></ul></div></div><p><b>Ingat:</b> kurangi dulu, pilah kemudian. Bawa botol minum dan tas sendiri.</p>`, [['Naik perahu ke sungai', 1, 1]]); go(3);
  }
  const ray = new T.Raycaster(), tgt = new V3(0, 1.3, .2);
  return {
    ...W, resize() { const p = $('#panel').offsetHeight || 150; const tall = innerHeight > innerWidth * 1.2; frame(W.cam, tgt, tall ? new V3(0, 13, 10) : new V3(0, 7.2, 13), 5.9, 15.5, tall ? p * .3 : innerHeight > 520 ? p * .42 : 0, innerHeight > 520 ? 0 : -innerWidth * .2); }, key(e) { const d = '12345678'.indexOf(e.key); if (d >= 0 && !e.repeat) put(CK[d]); },
    tap(x, y) { ray.setFromCamera({ x, y }, W.cam); const h = ray.intersectObjects(bins, true)[0]; if (h) put(h.object.parent.k); },
    async start() { UI.hud(1); UI.setTags(CK.map((k, j) => ({ t: CATS[k].n, c: CATS[k].c, p: bins[j].position.clone().add(new V3(0, .82, .95)), run: () => put(k) }))); W.follow(new V3()); show2(); await UI.say(['Selamat datang di pos pilah! Ada empat jenis sampah: organik, daur ulang, residu, dan B3.', 'Yang bisa didaur ulang dibagi lima: PET, LVP, MLP, Kertas & Kardus, dan Logam. Ketuk wadahnya untuk memasukkan sampah.', 'Kalau kemasannya kotor, bersihkan dulu: kosongkan, bilas, keringkan. Baru pisahkan.' + (guest ? ` Warga juga menitipkan ${guest} sampah untukmu.` : '')]); next(); },
    update(dt, rt) { cl.tick(rt); fx.tick(rt); if (it && !busy) { it.g.position.y = 1.4 + Math.sin(performance.now() / 500) * .06; it.g.rotation.y += rt * .8; } UI.placeTags(W.cam); }, dbg: { put, clean, get it() { return it; }, get busy() { return busy; } }
  };
  function show2() { UI.panel('<div class="ph"><h2>Meja pilah</h2></div><p>Sampah pertama segera datang.</p>'); resize(); }
}
