/* ===== Level 1: Kampung sebelum hujan ===== */
function level1() {
  seed = 21;
  const W = makeScene({ near: 40, far: 105, shadow: 25, fov: 42 }), sc = W.scene, cols = [], fx = new Burst(sc);
  sc.add(build(b => {
    const gr = '#79bf57';
    b.box(110, 2, 45, gr, -25.5, -1, -17.5); b.box(110, 2, 45, gr, -25.5, -1, 28.9);
    b.box(110, .1, 6.4, '#cbbfa8', -25.5, .01, 0); b.box(110, .13, .35, '#efe8da', -25.5, .01, -3.35); b.box(110, .13, .35, '#efe8da', -25.5, .01, 3.35);
    for (let i = 0; i < 38; i++) b.box(1.2, .02, .16, '#fff8e6', -44 + i * 2, .065, 0);
    b.box(110, .1, 1.6, '#80857f', -25.5, -.95, 5.7); for (const z of [4.85, 6.55]) b.box(110, 1.2, .3, '#c3c5bd', -25.5, -.48, z);
    for (let i = 0; i < 60; i++) { const x = rr(-50, 26), z = rr(0, 1) < .5 ? rr(-8, -4) : rr(7.4, 15); b.cyl(rr(.5, 1.6), rr(.5, 1.6), .02, pick(['#86ca61', '#6db24e', '#94cf68']), x, .012, z, 7); }
    b.quad([29.5, 0, -40], [29.5, 0, 52], [33, -1.6, 52], [33, -1.6, -40], '#e3cf9a'); b.box(1.2, .06, 90, '#e8d7a6', 29, 0, 6);
    for (const x of [-24, -9, 10, 23]) { b.box(3.4, .16, 2.6, '#d9d4c5', x, .04, 5.7); }
    const hs = [[-27, '#f7e3b5', '#c65a3a'], [-17.5, '#cfe6ee', '#a8452f'], [11, '#f6cdb4', '#8f4a35'], [21, '#dcebc9', '#c65a3a']];
    for (const [x, w, r] of hs) b.at(x, 0, -12.5, 0, 1, b => M.house(b, w, r)); b.at(-3, 0, -13, 0, 1, M.school);
    for (const [x, w, r] of [[-30, '#f2efe6', '#a8452f'], [-20.5, '#f6cdb4', '#c65a3a'], [-10, '#dcebc9', '#8f4a35'], [2, '#cfe6ee', '#c65a3a'], [13, '#f7e3b5', '#a8452f'], [23, '#f2efe6', '#8f4a35']]) b.at(x, 0, 22, 0, 1, b => M.house(b, w, r, { plain: 1 }));
    for (const [x, len] of [[-22.3, 3], [16, 4]]) b.at(x, 0, -8.7, 0, 1, b => M.fence(b, len));
    for (const [x, z] of [[-32, -9], [6, -9.5], [26, -9], [-13, 13.8], [27, 14], [-25, 14], [7.5, 15]]) b.at(x, 0, z, rr(0, 6), 1, b => M.palm(b, rr(4.6, 6)));
    for (const [x, z] of [[-22.5, -11.5], [16, -11.5], [-15, 15], [18, 14.8], [-34, 11], [28, -13]]) b.at(x, 0, z, rr(0, 6), 1, b => M.banana(b));
    for (let i = 0; i < 26; i++) b.at(rr(-55, 28), 0, i % 2 ? rr(-26, -18) : rr(27, 33), rr(0, 6), rr(.9, 1.6), b => M.tree(b, pick(['#4da04a', '#3f8f49', '#5bb050'])));
    for (let i = 0; i < 16; i++) b.at(rr(-34, 27), 0, i % 2 ? rr(-9, -8.3) : rr(13.3, 14.5), 0, rr(.7, 1.1), b => M.bush(b));
    b.box(40, 3, 100, '#6db24e', 78, -1.2, 6); for (let i = 0; i < 24; i++) b.at(rr(58, 74), .2, -30 + i * 3, rr(0, 6), rr(1, 1.5), b => i % 3 ? M.mangrove(b) : M.tree(b));
    b.at(4, 0, 10.2, 0, 1, M.warung);
    b.at(30, -.6, 0, Math.PI / 2, 1, b => M.jetty(b, 6));
  }, {}));
  const wt = makeWater(34, 100, 1.4, sc, { flow: -.8 }); wt.position.set(46, -.75, 6); wt.setH(S.sea);
  const dr = makeWater(82, 1.5, .75, sc, { amp: .3 }); dr.position.set(-11, -.72, 5.7); dr.setH(25);
  const cl = clouds(sc, 9, 90);
  cols.push([4, 10.2, 1.7, 1.4], [-32, -9, .4, .4], [6, -9.5, .4, .4]);
  const me = person(HEROES[S.hero]); me.scale.setScalar(1.12); me.position.set(-8, 0, 1); sc.add(me);
  const arr = arrow('#0a365f'); sc.add(arr);
  /* Sampah */
  const items = [], free = (x, z) => cols.every(c => Math.abs(x - c[0]) > c[2] + .8 || Math.abs(z - c[1]) > c[3] + .8);
  const drop = (id, x, z, from) => { const g = new T.Group(), m = trashMesh(id); m.scale.setScalar(1.85); const r = ring(.8, '#fff3a8'); r.position.y = .05; g.add(m, r); g.position.set(x, z > 5 && z < 6.4 ? -.5 : 0, z); sc.add(g); const it = { id, g, m, r, t: Math.random() * 6, air: 0 }; items.push(it); if (from) { it.air = 1; tw(.7, k => { g.position.x = lerp(from.x, x, k); g.position.z = lerp(from.z, z, k); g.position.y = lerp(from.y, 0, k) + Math.sin(k * Math.PI) * 1.4; m.rotation.z = k * TAU; }).then(() => { it.air = 0; }); } return it; };
  const ids = shuffle([...Object.keys(TRASH), 'botol', 'kresek']);
  ids.forEach((id, i) => { let x, z, n = 0; do { x = -29 + (i + Math.random()) * 55 / ids.length; z = pick([[-6.5, -4], [-2.6, 2.6], [-2.6, 2.6], [5.4, 6], [7.3, 11.5], [7.3, 11.5]]); z = lerp(z[0], z[1], Math.random()); } while (!free(x, z) && ++n < 30); drop(id, x, z); });
  /* Empat penyebab kebocoran */
  const acts = [], seen = {};
  const fact = (k, t, d) => { if (!seen[k]) { seen[k] = 1; UI.toast(t, d, 'fact'); } };
  const fix = (n = 2) => { S.causes++; sea(n); pts(30); SND.good(); };
  for (const [x, z, c] of [[-24, -4.6, '#2f9f5c'], [0, 7.6, '#3d84c6'], [24, 8.2, '#f2a93c']]) {
    const g = new T.Group(); g.position.set(x, 0, z); g.add(build(b => { M.bin(b, c); b.ball(.34, '#e8453c', 0, 1.12, 0, 1, .5, 1); b.ball(.2, '#f2a93c', .2, 1.24, .05); }));
    const lid = new T.Group(); lid.add(build(b => { b.cyl(.38, .56, .2, c, 0, .1, 0, 10); b.cyl(.09, .09, .1, '#fff', 0, .24, 0, 7); })); lid.position.set(.75, .52, .1); lid.rotation.z = -1.35; g.add(lid); sc.add(g); cols.push([x, z, .5, .5]);
    acts.push({ kind: 'lid', p: g.position, t: 'Tutup wadah', next: rr(9, 16), n: 0, src: new V3(x, 1.3, z), run(a) { a.done = 1; const p0 = lid.position.clone(); tw(.4, k => { lid.position.lerpVectors(p0, new V3(0, 1.32, 0), ease(k)); lid.position.y += Math.sin(k * Math.PI) * .7; lid.rotation.z = -1.35 * (1 - k); }).then(() => fx.pop(new V3(x, 1.5, z), ['#fff', c], 14)); fix(); fact('wind', 'Tertiup angin', 'Sampah terbang dari tempat sampah terbuka atau tumpukan tanpa penutup.'); } });
  }
  { // tempat sampah penuh dan petugas
    const x = 14, z = -4.7, g = new T.Group(); g.position.set(x, 0, z); g.add(build(b => b.at(0, 0, 0, 0, 1.25, b => M.bin(b, '#7b8894')))); const pile = build(b => { for (let i = 0; i < 11; i++) b.ball(rr(.2, .36), pick(['#2c3440', '#e8453c', '#f2efe6', '#3d84c6', '#39424f']), rr(-.4, .4), 1.45 + rr(0, .6), rr(-.35, .35)); for (let i = 0; i < 5; i++) b.ball(.26, pick(['#2c3440', '#f2efe6']), Math.cos(i * 1.2) * .95, .22, Math.abs(Math.sin(i * 1.2)) * .9); }); g.add(pile); sc.add(g); cols.push([x, z, .9, .7]);
    const truck = new T.Group(); truck.add(build(b => { b.box(2.2, .9, 1.4, '#2f9f5c', -1, .95, 0); b.box(2, .3, 1.2, '#1d6b3c', -1, 1.42, 0); b.box(.2, .7, .5, '#f2a93c', .5, .9, 0); b.box(1, .22, .3, '#30363d', 1, .95, 0); b.rod([1.6, .4, 0], [1.4, 1.4, 0], .05, .05, '#30363d'); b.box(.08, .06, .8, '#30363d', 1.4, 1.4, 0); for (const [a, c] of [[-1.3, .75], [-1.3, -.75], [1.65, 0]]) b.cyl(.38, .38, .14, '#22262b', a, .38, c, 10, 1.57); })); const drv = person({ shirt: '#f28a2e', pants: '#30363d', cap: '#2f9f5c', glove: '#fff' }); drv.rotation.y = Math.PI / 2; drv.position.set(.75, .38, 0); truck.add(drv); truck.position.set(-52, 0, -1.6); sc.add(truck);
    acts.push({ kind: 'full', p: g.position, r: 2.4, t: 'Panggil petugas', next: 14, n: 0, src: new V3(x, 1.9, z), async run(a) { a.done = 1; SND.tone(880, 0, .12); SND.tone(880, .18, .12); UI.toast('Petugas dipanggil', 'Gerobak motor sedang menuju ke sini.'); fix(4); await tw(3.2, k => { truck.position.x = lerp(-44, x - .5, ease(k)); }); await tw(.6, k => { pile.position.set(-1.3 * k, Math.sin(k * 3) * .9, 3 * k); pile.scale.setScalar(1 - k * .7); }); pile.visible = false; fx.pop(new V3(x, 1.4, z), ['#fff', '#2f9f5c'], 16); fact('full', 'Tempat sampah penuh', 'Kalau tidak terangkut tepat waktu, sampah akan tercecer.'); await tw(4, k => { truck.rotation.y = Math.PI * Math.min(1, k * 5); truck.position.z = lerp(-1.6, 1.6, Math.min(1, k * 5)); truck.position.x = lerp(x - .5, -52, k * k); }); } });
  }
  { // warga yang membuang sembarangan
    const n = person({ shirt: '#e98a54', pants: '#4b3b33', skin: '#9a6644' }); n.scale.setScalar(1.18); n.position.set(-15, 0, 8.6); n.rotation.y = .4; sc.add(n); cols.push([-15, 8.6, .4, .4]);
    acts.push({ kind: 'npc', p: n.position, t: 'Ajak bicara', next: 6, n: 0, src: new V3(-15, 1.4, 8.6), npc: n, async run(a) { a.done = 1; await UI.card(`<h2>Pak Darma</h2><p>“Buang di selokan saja, nanti juga hanyut kena hujan.”</p><p>Apa jawabanmu?</p>`, [['Hanyutnya ke laut kita, Pak', 1, 1], ['Iya, biar cepat hilang', 0, 1]]).then(async v => { if (!v) await UI.card('<h2>Tunggu dulu</h2><p>Sampah di selokan tidak hilang. Hujan membawanya ke sungai, lalu ke muara dan laut Tanjung Pasir.</p>', [['Ajak Pak Darma memilah', 1, 1]]); }); fix(4); n.wave = 1; tw(1.6, k => { n.aR.rotation.x = -2.7 * Math.min(1, k * 5) * (k > .85 ? (1 - k) / .15 : 1); n.aR.rotation.z = Math.sin(k * 20) * .3; }).then(() => { n.wave = 0; }); fact('npc', 'Dibuang sembarangan', 'Sampah di jalan, selokan, atau bantaran sungai mudah terbawa ke laut. Pak Darma kini ikut memilah.'); } });
  }
  for (const a of acts) { a.pin = pin('#f28a2e'); sc.add(a.pin); }
  let time = 100, over = false, dark = 0; const N0 = items.length; const cp = new V3(), look = new V3();
  const top0 = W.skyTop.clone(), hor0 = sc.fog.color.clone(), top1 = new T.Color('#53677a'), hor1 = new T.Color('#a9b9c0');
  const rain = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#e4f3fa', transparent: true, opacity: .6 })); { const p = []; for (let i = 0; i < 700; i++) { const x = rr(-24, 24), y = rr(0, 22), z = rr(-20, 20); p.push(x, y, z, x - .12, y - .8, z); } rain.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); rain.visible = false; rain.frustumCulled = false; sc.add(rain); }
  const hud = () => UI.miss([['Sampah dipungut', S.caught.length, S.caught.length + items.length], ['Wadah ditutup', acts.filter(a => a.kind === 'lid' && a.done).length, 3], ['Petugas dipanggil', +!!acts[3].done, 1], ['Warga diajak', +!!acts[4].done, 1]]);
  async function finish() {
    if (over) return; over = true; inp.on = false; UI.act(null); UI.time(null); arr.visible = false; acts.forEach(a => a.pin.visible = false); if (time > 0 && !items.length) pts(Math.round(time) * 2);
    SND.setRain(.35); SND.thunder(); rain.visible = true; const left = [...items]; S.leaked = left.length; S.leakedIds = left.map(i => i.id); const c0 = cp.clone(), l0 = look.clone();
    UI.toast('Hujan turun!', left.length ? 'Lihat ke mana air membawa sampah yang tersisa.' : 'Jalanan bersih, tidak ada yang hanyut.', 'fact');
    tw(1.6, k => { cp.lerpVectors(c0, new V3(24, 12, 21), ease(k)); look.lerpVectors(l0, new V3(27, -.5, 5), ease(k)); });
    left.forEach((it, i) => { const p = it.g.position.clone(); it.air = 1; it.r.visible = false; const d = i / Math.max(1, left.length) * 2.4; tw(1.1, k => { it.g.position.set(p.x + (19 - i % 4 - p.x) * k * (p.x < 14 ? 1 : 0), lerp(p.y, -.55, k), lerp(p.z, 5.7, k)); }, d).then(() => { const q = it.g.position.clone(); return tw(1.5, k => { it.g.position.set(lerp(q.x, 34, k), -.55 - k * .1, 5.7); it.m.rotation.y = k * 5; }); }).then(() => { SND.splash(); sea(-1.5); fx.pop(it.g.position, '#dff6ff', 8); const q = it.g.position.clone(); tw(4, k => { it.g.position.set(q.x + k * (3 + i % 5), -.7, q.z - k * 22); }); }); });
    await wait(left.length ? 6.2 : 3); S.done = Math.max(S.done, 1); store.save(); SND.win();
    await UI.card(`<h2>${left.length ? left.length + ' sampah hanyut ke sungai' : 'Tidak ada sampah yang hanyut!'}</h2><div class="two"><div class="path g"><b>Jalur terkelola: ${S.caught.length} sampah</b><ol><li>Rumah dan sekolah</li><li>Tempat sampah</li><li>Diangkut petugas</li><li>TPA atau daur ulang</li></ol></div><div class="path r"><b>Jalur bocor: ${left.length} sampah</b><ol><li>Dibuang sembarangan</li><li>Hujan dan selokan</li><li>Sungai</li><li>Muara dan laut</li></ol></div></div><p>${left.length ? 'Sampah yang hanyut akan kamu temui lagi di Level 3.' : 'Di Level 3 nanti kamu tetap menemui kiriman dari hulu.'}</p>`, [['Lanjut ke pos pilah', 1, 1]]);
    go(2);
  }
  const L = {
    ...W, resize() { fit(W.cam, 7, 21, 42); },
    async start() { UI.hud(1); hud(); UI.time(time); await UI.say(['Hai! Aku Kak Biru, mentormu. Langit mulai mendung, sebentar lagi hujan besar turun di kampung kita.', 'Pungut sampah dengan berjalan mendekatinya. Cari juga tanda oranye: di sana sumber kebocorannya.', 'Kamu punya 100 detik. Yang tersisa akan terbawa hujan ke selokan, sungai, lalu laut.']); inp.on = true; },
    update(dt, rt) {
      wt.tick(rt, S.sea); dr.tick(rt); cl.tick(rt); fx.tick(rt);
      if (!over && dt) {
        time -= dt; UI.time(time); const wet = me.position.z > 4.9 && me.position.z < 6.5 && ![-24, -9, 10, 23].some(x => Math.abs(me.position.x - x) < 1.7), sp = wet ? 4.2 : 7.4; const p = me.position;
        p.x = clamp(p.x + inp.x * sp * dt, -33, 28.4); p.z = clamp(p.z + inp.y * sp * dt, -7.6, 12.2);
        for (const c of cols) { if (c[2] < 1) { const dx = p.x - c[0], dz = p.z - c[1], r = c[2] + .4, l = Math.hypot(dx, dz) || .01; if (l < r) { const a = Math.atan2(dz, dx) + .12; p.x = c[0] + Math.cos(a) * r; p.z = c[1] + Math.sin(a) * r; } continue; } const dx = p.x - c[0], dz = p.z - c[1], ox = c[2] + .35 - Math.abs(dx), oz = c[3] + .35 - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) p.x += Math.sign(dx || 1) * ox; else p.z += Math.sign(dz || 1) * oz; } }
        p.y += ((wet ? -.55 : 0) - p.y) * Math.min(1, dt * 14); const v = Math.hypot(inp.x, inp.y); if (v > .1) { const a = Math.atan2(inp.x, inp.y); let d = a - me.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); me.rotation.y += d * Math.min(1, dt * 14); } me.walk(dt, v * sp);
        let near = null, nd = 1e9; const chk = (q, w) => { const d = Math.hypot(q.x - p.x, q.z - p.z) * w; if (d < nd) { nd = d; near = q; } };
        for (let i = items.length; i-- > 0;) { const it = items[i]; it.t += dt; if (it.air) continue; it.m.rotation.y += dt * .8; it.m.position.y = .1 + Math.sin(it.t * 2.4) * .06; const q = it.g.position; if (Math.hypot(q.x - p.x, q.z - p.z) < 1.25) { items.splice(i, 1); S.caught.push(it.id); sea(.8); pts(10); SND.pick(); fx.pop(q.clone().setY(.6), [CATS[TRASH[it.id].k].c, '#fff'], 9); it.r.visible = false; const s = q.clone(); tw(.3, k => { it.g.position.lerpVectors(s, p, k); it.g.position.y += 1.3 * Math.sin(k * 2); it.g.scale.setScalar(1 - k * .8); }).then(() => sc.remove(it.g)); } else chk(q, 1); }
        let av = null; for (const a of acts) { if (a.done) continue; chk(a.p, .8); a.next -= dt; if (a.next < 0 && a.n < (a.kind === 'npc' ? 4 : 3)) { a.n++; a.next = 15; const id = pick(a.kind === 'npc' ? ['botol', 'sachet', 'puntung'] : ['mi', 'kresek', 'camilan', 'gelas']); let x, z, n = 0; do { const an = Math.random() * TAU; x = clamp(a.p.x + Math.cos(an) * 3, -32, 27); z = clamp(a.p.z + Math.sin(an) * 2.6, -6.8, 11.5); } while (!free(x, z) && ++n < 20); drop(id, x, z, a.src); if (a.npc) { a.npc.wave = 1; tw(.6, k => a.npc.aR.rotation.x = -2 * Math.sin(k * Math.PI)).then(() => a.npc.wave = 0); } } if (Math.hypot(a.p.x - p.x, a.p.z - p.z) < (a.r || 2.1)) av = a; }
        UI.act(av ? av.t : null); if (inp.act && av) { av.run(av); UI.act(null); }
        if (near) { arr.visible = nd > 3; const a = Math.atan2(near.x - p.x, near.z - p.z); arr.position.set(p.x + Math.sin(a) * 1.5, .12, p.z + Math.cos(a) * 1.5); arr.rotation.y = a + Math.PI; }
        hud(); if (time <= 0 || (!items.length && acts.every(a => a.done))) finish();
        cp.set(p.x, 13.5, p.z + 15.5); look.set(p.x, .6, p.z - 1);
      } else if (!over) { me.walk(rt, 0); cp.set(me.position.x, 13.5, me.position.z + 15.5); look.set(me.position.x, .6, me.position.z - 1); }
      for (const a of acts) { a.pin.visible = !a.done && !over; a.pin.position.set(a.p.x, (a.kind === 'lid' ? 2.5 : 3.1) + Math.sin(performance.now() / 260) * .14, a.p.z); a.pin.rotation.y += rt * 2; a.npc?.walk(rt, 0); }
      const dk = over ? 1 : clamp((45 - time) / 45, 0, .8); dark += (dk - dark) * Math.min(1, rt * 1.5); W.skyTop.lerpColors(top0, top1, dark); sc.fog.color.lerpColors(hor0, hor1, dark); W.sun.intensity = 2.5 - dark * 1.5; W.hemi.intensity = 1.75 - dark * .25;
      if (rain.visible) { rain.position.set(cp.x, -((performance.now() / 45) % 14) + 4, cp.z - 12); }
      W.cam.position.copy(cp); W.cam.lookAt(look); W.follow(look); W.sky.position.copy(cp);
    },
    dbg: { items, acts, me, finish, set: t => time = t }
  }; return L;
}
