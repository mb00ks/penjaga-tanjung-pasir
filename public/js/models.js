/* ===== Model 3D ===== */
const SKIN = '#a8714b';
function person(o) { // siswa, warga, mentor
  const g = new T.Group(), s = o.skin || SKIN;
  const body = build(b => {
    b.cyl(.23, .3, .62, o.shirt, 0, 1.02, 0, 8); b.box(.46, .1, .36, o.pants, 0, .72, 0);
    if (o.skirt) b.cyl(.27, .4, .62, o.pants, 0, .46, 0, 8);
    if (o.vest) { b.cyl(.27, .34, .6, o.vest, 0, 1.04, 0, 8); b.cyl(.325, .335, .07, '#dfe6ea', 0, .95, 0, 8); b.box(.07, .4, .02, '#dfe6ea', -.13, 1.15, .28, -.1); b.box(.07, .4, .02, '#dfe6ea', .13, 1.15, .28, -.1); }
    if (o.bag) { b.box(.42, .52, .24, o.bag, 0, 1.08, -.34); b.box(.3, .2, .08, '#f2a93c', 0, .96, -.48); }
  });
  const head = build(b => {
    b.ball(.33, s, 0, 0, 0, 1, 1, .95, { g: 'sph', j: 0 });
    b.ball(.045, '#1c2430', -.12, .02, .3, 1, 1.35, .6, { j: 0 }); b.ball(.045, '#1c2430', .12, .02, .3, 1, 1.35, .6, { j: 0 });
    b.box(.11, .025, .02, '#7a3f2c', 0, -.13, .31);
    if (o.hijab) { b.ball(.385, o.hijab, 0, .05, -.07, 1, 1, 1, { g: 'sph', j: 0 }); b.cyl(.27, .43, .34, o.hijab, 0, -.32, -.02, 10); b.ball(.19, o.hijab, 0, -.27, .13, 1.3, .7, .9, { j: 0 }); }
    else if (o.cap) { b.ball(.35, o.cap, 0, .09, -.02, 1, .85, 1, { g: 'sph', j: 0 }); b.box(.4, .04, .26, o.cap, 0, .14, .36); }
    else { b.ball(.355, '#1d1a1c', 0, .1, -.06, 1, .9, 1, { g: 'sph', j: 0 }); b.box(.46, .13, .14, '#1d1a1c', 0, .25, .2, -.35); }
  }); head.position.y = 1.62;
  const arm = x => { const p = new T.Group(); p.position.set(x, 1.26, 0); p.add(build(b => { b.cyl(.085, .075, .42, o.shirt, 0, -.2, 0, 6); b.ball(.095, o.glove || s, 0, -.46, 0, 1, 1, 1, { j: 0 }); })); return p; };
  const leg = x => { const p = new T.Group(); p.position.set(x, .72, 0); p.add(build(b => { b.cyl(.11, .1, .56, o.pants, 0, -.3, 0, 6); b.box(.19, .13, .32, o.shoe || '#f4f4f4', 0, -.64, .05); })); return p; };
  const aL = arm(-.31), aR = arm(.31), lL = leg(-.13), lR = leg(.13);
  aL.rotation.z = -.16; aR.rotation.z = .16; g.add(body, head, aL, aR, lL, lR);
  let ph = 0; g.head = head; g.aR = aR; g.aL = aL;
  g.walk = (dt, sp) => { ph += dt * (4 + sp * 1.35); const a = Math.min(1, sp / 4), s = Math.sin(ph) * a; lL.rotation.x = s * .85; lR.rotation.x = -s * .85; aL.rotation.x = -s * .8; if (!g.wave) aR.rotation.x = s * .8; body.position.y = head.position.y = 0; const bob = Math.abs(Math.cos(ph)) * .06 * a; body.position.y = bob; head.position.y = 1.62 + bob + (a ? 0 : Math.sin(performance.now() / 600) * .01); };
  return g;
}
const HEROES = {
  sari: { nm: 'Sari', shirt: '#8ecbee', pants: '#17365c', hijab: '#1b2230', glove: '#ffffff', bag: '#2f9f5c' },
  bima: { nm: 'Bima', shirt: '#8ecbee', pants: '#17365c', glove: '#ffffff', bag: '#d64545' }
};
const MENTOR = { shirt: '#24364f', vest: '#173e6b', pants: '#3a3f4a', cap: '#3d84c6' };

/* Sampah: nama, jenis wadah, kotor atau tidak, warna, dan penjelasan dari materi */
const CATS = {
  org: { n: 'Organik', c: '#2f9f5c', why: 'Organik: sisa makanan, kulit buah, daun, ranting.' },
  pet: { n: 'PET', c: '#3d84c6', why: 'PET: botol plastik bening bekas air mineral atau minuman.' },
  lvp: { n: 'LVP', c: '#1ea7c9', why: 'LVP (Low Value Plastic): plastik bernilai jual rendah, misalnya kresek, gelas, dan wadah plastik.' },
  mlp: { n: 'MLP', c: '#7d5cc4', why: 'MLP (Multi-Layered Plastic): kemasan berlapis, misalnya sachet, bungkus mi, dan camilan.' },
  krt: { n: 'Kertas & Kardus', c: '#f2a93c', why: 'Kertas & Kardus: kertas bekas, buku, koran, majalah, kardus, kemasan karton.' },
  lgm: { n: 'Logam', c: '#b07a3c', why: 'Logam: kaleng, alumunium, dan logam ringan lainnya.' },
  res: { n: 'Residu', c: '#7b8894', why: 'Residu: sulit diolah, misalnya popok, pembalut, puntung rokok, kemasan kotor.' },
  b3: { n: 'B3', c: '#d64545', why: 'B3 itu berbahaya: baterai, lampu, obat kedaluwarsa, elektronik kecil.' }
};
const bottle = (b, body, liq, cap) => { b.cyl(.15, .17, .5, body, 0, .27, 0, 8); b.cyl(.06, .15, .16, body, 0, .6, 0, 8); b.cyl(.065, .065, .08, cap, 0, .71, 0, 8); b.cyl(.176, .176, .17, liq, 0, .32, 0, 8); };
const TRASH = {
  botol: { n: 'Botol air mineral', k: 'pet', f: b => bottle(b, '#cfeaf5', '#3d84c6', '#2b62b8') },
  teh: { n: 'Botol minuman teh', k: 'pet', d: 1, f: b => bottle(b, '#d9d2b0', '#d64545', '#f2a93c') },
  kresek: { n: 'Kantong kresek', k: 'lvp', f: b => { b.ball(.3, '#e8453c', 0, .27, 0, 1, .95, .75, { j: .2, g: 'ico0' }); b.box(.07, .26, .04, '#e8453c', -.12, .6, 0, 0, 0, .15); b.box(.07, .26, .04, '#e8453c', .12, .6, 0, 0, 0, -.15); } },
  gelas: { n: 'Gelas plastik', k: 'lvp', d: 1, f: b => { b.cyl(.2, .14, .42, '#d8f0f5', 0, .22, 0, 9); b.cyl(.21, .21, .04, '#ffffff', 0, .44, 0, 9); b.cyl(.02, .02, .4, '#2f9f5c', .06, .62, 0, 5, 0, 0, -.2); } },
  wadah: { n: 'Wadah makanan plastik', k: 'lvp', d: 1, f: b => { b.box(.56, .2, .4, '#f6f6f2', 0, .12, 0); b.box(.62, .05, .46, '#3d84c6', 0, .25, 0, 0, 0, .1); } },
  mi: { n: 'Bungkus mi instan', k: 'mlp', d: 1, f: b => { b.box(.5, .4, .1, '#f2a93c', 0, .24, 0, -.25); b.box(.36, .2, .11, '#d64545', 0, .25, .005, -.25); b.box(.54, .04, .1, '#fff3c4', 0, .44, -.05, -.25); b.box(.54, .04, .1, '#fff3c4', 0, .05, .05, -.25); } },
  sachet: { n: 'Sachet kopi', k: 'mlp', f: b => { b.box(.24, .44, .06, '#6b3f24', 0, .25, 0, -.2); b.box(.24, .08, .062, '#d9b26a', 0, .3, -.01, -.2); b.box(.26, .03, .062, '#eee', 0, .47, -.045, -.2); } },
  camilan: { n: 'Bungkus camilan', k: 'mlp', f: b => { b.ball(.3, '#2f9f5c', 0, .28, 0, .85, 1, .4, { j: .15 }); b.box(.3, .16, .24, '#ffe07a', 0, .28, 0); } },
  kardus: { n: 'Kardus bekas', k: 'krt', f: b => { b.box(.56, .36, .42, '#c99a5e', 0, .2, 0); b.box(.56, .02, .22, '#dcb27a', 0, .43, .27, -.6); b.box(.56, .02, .22, '#dcb27a', 0, .43, -.27, .6); b.box(.1, .37, .43, '#b58248', 0, .2, 0); } },
  koran: { n: 'Koran bekas', k: 'krt', f: b => { for (let i = 0; i < 3; i++) b.box(.52, .06, .38, i % 2 ? '#dcdad0' : '#f1efe6', 0, .05 + i * .07, 0, 0, i * .13); b.box(.3, .01, .1, '#444b55', -.05, .22, -.08, 0, .26); } },
  buku: { n: 'Buku tulis bekas', k: 'krt', f: b => { b.box(.36, .08, .5, '#fff', 0, .1, 0); b.box(.39, .02, .53, '#3d84c6', 0, .15, 0); b.box(.39, .02, .53, '#3d84c6', 0, .05, 0); b.box(.2, .01, .14, '#fff', 0, .165, -.1); } },
  kaleng: { n: 'Kaleng minuman', k: 'lgm', f: b => { b.cyl(.16, .16, .44, '#d64545', 0, .24, 0, 10); b.cyl(.14, .16, .04, '#d5dce0', 0, .48, 0, 10); b.cyl(.16, .14, .04, '#d5dce0', 0, .02, 0, 10); b.cyl(.163, .163, .1, '#fff', 0, .24, 0, 10); } },
  sarden: { n: 'Kaleng sarden', k: 'lgm', d: 1, f: b => { b.cyl(.24, .24, .22, '#c3ccd1', 0, .12, 0, 10); b.cyl(.243, .243, .13, '#f2a93c', 0, .12, 0, 10); b.cyl(.22, .22, .02, '#e4eaec', .1, .33, 0, 10, 0, 0, -.8); } },
  pisang: { n: 'Kulit pisang', k: 'org', f: b => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .3; b.rod([0, .3, 0], [Math.cos(a) * .24, .2, Math.sin(a) * .24], .06, .07, '#f5cf3d'); b.rod([Math.cos(a) * .24, .2, Math.sin(a) * .24], [Math.cos(a) * .36, .03, Math.sin(a) * .36], .07, .03, '#e3b52c'); } b.cyl(.03, .05, .12, '#7d5b21', 0, .36, 0, 5); } },
  nasi: { n: 'Sisa makanan', k: 'org', f: b => { b.cyl(.36, .3, .04, '#4f9a4a', 0, .03, 0, 7); b.ball(.2, '#fbf6e6', -.04, .12, 0, 1.1, .7, 1, { j: .1 }); b.ball(.09, '#c0572f', .15, .12, .08); b.ball(.07, '#4f9a4a', .1, .12, -.12); } },
  daun: { n: 'Daun kering', k: 'org', f: b => { for (let i = 0; i < 5; i++) b.ball(.17, i % 2 ? '#a9812f' : '#8aa03a', Math.cos(i * 1.3) * .17, .06 + i * .035, Math.sin(i * 1.3) * .17, 1.2, .14, .6, { ry: i * 1.1, g: 'ico0' }); } },
  popok: { n: 'Popok sekali pakai', k: 'res', f: b => { b.ball(.26, '#f7f7f7', 0, .2, 0, 1.2, .75, .9, { j: .05 }); b.box(.5, .07, .3, '#a9d8ec', 0, .24, .1); } },
  puntung: { n: 'Puntung rokok', k: 'res', f: b => { b.cyl(.06, .06, .3, '#fff', -.05, .08, 0, 7, 0, 0, 1.57); b.cyl(.062, .062, .16, '#e0933d', .18, .08, 0, 7, 0, 0, 1.57); b.cyl(.05, .06, .05, '#444', -.22, .08, 0, 7, 0, 0, 1.57); b.cyl(.05, .05, .22, '#fff', .05, .07, .2, 7, 0, .6, 1.57); } },
  baterai: { n: 'Baterai bekas', k: 'b3', f: b => { for (const x of [-.13, .13]) { b.cyl(.11, .11, .32, '#20262e', x, .2, 0, 9); b.cyl(.112, .112, .12, '#f2a93c', x, .3, 0, 9); b.cyl(.04, .04, .06, '#d5dce0', x, .39, 0, 7); } } },
  lampu: { n: 'Lampu bekas', k: 'b3', f: b => { b.ball(.21, '#fdf6cf', 0, .5, 0, 1, 1, 1, { g: 'sph', j: 0 }); b.cyl(.13, .09, .14, '#fdf6cf', 0, .3, 0, 9); b.cyl(.09, .09, .18, '#98a3ab', 0, .15, 0, 9); b.cyl(.04, .06, .05, '#30363d', 0, .04, 0, 7); } },
  obat: { n: 'Obat kedaluwarsa', k: 'b3', f: b => { b.cyl(.15, .15, .32, '#e07b2a', 0, .17, 0, 9); b.cyl(.17, .17, .1, '#fff', 0, .38, 0, 9); b.cyl(.152, .152, .13, '#fff', 0, .17, 0, 9); b.ball(.05, '#d64545', .26, .05, .05); b.ball(.05, '#fff', .3, .05, -.1); } }
};
for (const k in TRASH) TRASH[k].id = k;
const tGeo = {};
const trashMesh = id => { const m = tGeo[id] ||= build(TRASH[id].f, { recv: false }); const c = new T.Mesh(m.geometry, MAT); c.castShadow = true; return c; };
const PLASTIC = id => ['pet', 'lvp', 'mlp'].includes(TRASH[id].k);

/* Alam dan bangunan (menambah ke pembuat b) */
const M = {
  palm(b, h = 5) { const lean = rr(-.5, .5); let p = [0, 0, 0]; for (let i = 0; i < 5; i++) { const q = [lean * ((i + 1) / 5) ** 2 * 2, h * (i + 1) / 5, 0]; b.rod(p, q, .2 - i * .02, .18 - i * .02, i % 2 ? '#a07c50' : '#8c6a42', 6); p = q; } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + rr(-.2, .2), c = Math.cos(a), s = Math.sin(a), g = i % 2 ? '#3f9b45' : '#57b04a'; const m = [p[0] + c * 1.15, p[1] + .42, s * 1.15], e = [p[0] + c * 2.3, p[1] - .5, s * 2.3], w = .3; b.quad([p[0], p[1], 0], [m[0] - s * w, m[1], m[2] + c * w], e, [m[0] + s * w, m[1], m[2] - c * w], g); b.quad([p[0], p[1], 0], [m[0] + s * w, m[1] - .01, m[2] - c * w], [e[0], e[1] - .01, e[2]], [m[0] - s * w, m[1] - .01, m[2] + c * w], '#2f7f3c'); } for (let i = 0; i < 3; i++) b.ball(.17, '#7f9a35', p[0] + Math.cos(i * 2.1) * .24, p[1] - .16, Math.sin(i * 2.1) * .24); },
  banana(b) { b.cyl(.13, .2, 1.5, '#a8b35c', 0, .75, 0, 7); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, c = Math.cos(a), s = Math.sin(a), h = rr(.7, 1.3); const m = [c * .6, 1.5 + h, s * .6], e = [c * 1.45, 1.35 + h * .5, s * 1.45], w = .26, g = i % 2 ? '#6fbf4b' : '#4da343'; b.quad([0, 1.4, 0], [m[0] - s * w, m[1], m[2] + c * w], e, [m[0] + s * w, m[1], m[2] - c * w], g); b.quad([0, 1.4, 0], [m[0] + s * w, m[1], m[2] - c * w], e, [m[0] - s * w, m[1], m[2] + c * w], '#3c8a3a'); } },
  tree(b, c = '#4da04a') { b.cyl(.14, .24, 1.6, '#80603f', 0, .8, 0, 6); b.ball(1.15, c, 0, 2.3, 0, 1, .9, 1, { j: .16 }); b.ball(.8, c, .7, 1.95, .3, 1, .85, 1, { j: .16 }); b.ball(.7, '#6cb955', -.5, 2.8, -.2, 1, .85, 1, { j: .16 }); },
  bush(b, c = '#5cab4c') { b.ball(.5, c, 0, .32, 0, 1.2, .8, 1, { j: .18 }); b.ball(.36, '#7cc45a', .45, .25, .15, 1, .8, 1, { j: .18 }); },
  mangrove(b, lush = 1) { const n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + rr(-.2, .2), r = rr(1, 1.6), c = Math.cos(a), s = Math.sin(a), h = rr(1.1, 1.7); b.rod([c * .1, h, s * .1], [c * r * .7, h * .72, s * r * .7], .07, .07, '#7a5a3f', 5); b.rod([c * r * .7, h * .72, s * r * .7], [c * r, -.7, s * r], .07, .05, '#6a4c35', 5); } b.rod([0, 1, 0], [.15, 3, 0], .16, .11, '#7a5a3f', 6); const g = lush ? ['#3c8f49', '#54ab4e', '#2f7a41'] : ['#94905a', '#a59b5f', '#7f7d4d'], k = lush ? 1 : .72; b.ball(1.25 * k, g[0], 0, 3.3, 0, 1.15, .75, 1.1, { j: .18 }); b.ball(.95 * k, g[1], .9, 2.9, .4, 1.1, .7, 1, { j: .18 }); b.ball(.95 * k, g[2], -.85, 3, -.3, 1.1, .7, 1, { j: .18 }); b.ball(.7 * k, g[1], 0, 3.95, .1, 1.1, .7, 1, { j: .18 }); },
  house(b, wall, roof, o = {}) {
    b.box(5.4, .3, 4.6, '#b9b3a6', 0, .15, .2); b.box(4.6, 2.3, 3.4, wall, 0, 1.45, 0); b.box(4.66, .35, 3.46, '#efe8da', 0, .47, 0);
    b.geo(pyr(.001), roof, 0, 3.35, 0, 4.15, 1.6, 3.35); b.box(5.8, .12, 4.68, '#7c4a34', 0, 2.56, 0);
    b.box(.95, 1.7, .08, '#6a4630', 0, 1.15, 1.72); b.box(.07, .07, .06, '#f2d27a', .32, 1.15, 1.78);
    for (const x of [-1.5, 1.5]) { b.box(1, .95, .08, '#fff', x, 1.6, 1.72); b.box(.8, .75, .1, '#7fc3dc', x, 1.6, 1.73); b.box(.06, .75, .12, '#fff', x, 1.6, 1.73); }
    if (!o.plain) { b.box(3, .1, 1.3, roof, 0, 2.35, 2.35, .16); for (const x of [-1.35, 1.35]) b.cyl(.07, .07, 2, '#fff', x, 1.2, 2.8, 6); for (const x of [-2.2, 2.2]) { b.cyl(.2, .14, .3, '#c96b42', x, .45, 2.2, 7); b.ball(.28, '#5cab4c', x, .78, 2.2); } }
  },
  school(b) { b.box(12, .3, 5, '#b9b3a6', 0, .15, .3); b.box(11, 2.7, 3.8, '#f6f3ea', 0, 1.65, 0); b.box(11.06, .8, 3.86, '#3d84c6', 0, .7, 0); b.geo(pyr(.35), '#c65a3a', 0, 3.8, 0, 8.8, 1.5, 3.7); b.box(12.4, .12, 5.2, '#7c4a34', 0, 3.06, 0); for (let i = 0; i < 5; i++) { const x = -4.4 + i * 2.2; if (i === 2) { b.box(1.2, 1.9, .1, '#17365c', x, 1.3, 1.92); continue; } b.box(1.4, 1, .1, '#fff', x, 2, 1.92); b.box(1.2, .8, .12, '#7fc3dc', x, 2, 1.93); } for (let i = 0; i < 6; i++) b.cyl(.08, .08, 2.8, '#fff', -5.5 + i * 2.2, 1.6, 2.55, 6); b.cyl(.05, .06, 6, '#e8ecee', 7.2, 3, 2.6, 6); b.box(1.1, .36, .04, '#d5342f', 7.78, 5.7, 2.6); b.box(1.1, .36, .04, '#fff', 7.78, 5.34, 2.6); },
  warung(b) { b.box(3, .25, 2.4, '#b9b3a6', 0, .12, 0); b.box(2.8, 2, .12, '#d8a85f', 0, 1.2, -1); b.box(.12, 2, 2, '#d8a85f', -1.35, 1.2, 0); b.box(.12, 2, 2, '#d8a85f', 1.35, 1.2, 0); b.box(2.8, .95, .5, '#b5793f', 0, .7, .85); b.box(3, .08, .7, '#e9c98c', 0, 1.2, .85); for (let i = 0; i < 7; i++) b.box(.47, .08, 2.2, i % 2 ? '#fff' : '#d64545', -1.41 + i * .47, 2.5, .5, .22); for (let i = 0; i < 6; i++) b.box(.16, .3, .1, ['#f2a93c', '#2f9f5c', '#d64545'][i % 3], -1 + i * .4, 1.95, .95); for (let i = 0; i < 4; i++) b.cyl(.09, .09, .28, '#cfeaf5', -.9 + i * .3, 1.38, .85, 7); },
  fence(b, len) { for (let i = 0; i <= len / .7; i++) { b.box(.12, .8, .07, '#f3ead6', -len / 2 + i * .7, .4, 0); } b.box(len, .08, .05, '#e4d7ba', 0, .55, -.05); b.box(len, .08, .05, '#e4d7ba', 0, .25, -.05); },
  bin(b, c, h = 1.1) { b.cyl(.48, .38, h, c, 0, h / 2, 0, 10); b.cyl(.52, .52, .1, '#ffffff', 0, h, 0, 10); b.cyl(.44, .44, .02, '#20303c', 0, h + .055, 0, 10); },
  cloud(b, s = 1) { b.ball(2.2 * s, '#ffffff', 0, 0, 0, 1.3, .6, 1, { j: .03 }); b.ball(1.6 * s, '#f3fafd', 2.2 * s, -.2, .3, 1.2, .55, 1, { j: .03 }); b.ball(1.5 * s, '#eaf5fa', -2.3 * s, -.3, 0, 1.2, .5, 1, { j: .03 }); },
  jetty(b, len) { for (let i = 0; i < len / .5; i++) b.box(2.2, .1, .42, i % 2 ? '#b98a58' : '#a87a4b', 0, .75, i * .5); for (let i = 0; i <= len / 3; i++) for (const x of [-1, 1]) b.cyl(.12, .14, 3, '#7a5a3f', x, -.4, i * 3, 6); }
};
const clouds = (scene, n, r, y = 34) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const m = build(b => M.cloud(b, rr(1, 2)), { cast: false, recv: false }); m.material = new T.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: '#7d99a6', emissiveIntensity: .5 }); const a = i / n * TAU; m.position.set(Math.cos(a) * r, y + rr(-6, 8), Math.sin(a) * r); g.add(m); } scene.add(g); g.tick = dt => g.rotation.y += dt * .006; return g; };

/* Perahu, satwa, timbangan */
function boatMesh() {
  return build(b => {
    const col = ['#e9f2f6', '#3d84c6', '#f2a93c'], hull = [[-1, 0, 1.9], [-1.1, 0, 0], [-.75, 0, -1.6], [0, .25, -2.7], [.75, 0, -1.6], [1.1, 0, 0], [1, 0, 1.9]];
    for (let i = 0; i < 6; i++) { const [p, q] = [hull[i], hull[i + 1]], P = (v, y, k) => [v[0] * k, y + v[1], v[2] * (k * .3 + .7)]; b.quad(P(p, .72, 1), P(q, .72, 1), P(q, .5, .96), P(p, .5, .96), col[2]); b.quad(P(p, .5, .96), P(q, .5, .96), P(q, .1, .82), P(p, .1, .82), col[1]); b.quad(P(p, .1, .82), P(q, .1, .82), P(q, -.35, .5), P(p, -.35, .5), col[0]); b.quad(P(q, .72, .92), P(p, .72, .92), P(p, .15, .75), P(q, .15, .75), '#8f6a45'); b.quad(P(q, .72, 1), P(p, .72, 1), P(p, .72, .9), P(q, .72, .9), '#ffd98f'); b.tri([0, .15, 0], P(q, .15, .78), P(p, .15, .78), '#a87a4b'); }
    b.box(1.9, .75, .1, '#e9f2f6', 0, .4, 1.68); b.tri([-1, .15, 1.6], [1, .15, 1.6], [0, .15, 0], '#a87a4b'); b.box(1.7, .1, .45, '#d0a36d', 0, .55, 1.1); b.box(.4, .55, .35, '#30363d', 0, .85, 1.95); b.cyl(.05, .05, .9, '#30363d', 0, .2, 2.05, 6);
    b.rod([.9, .6, -1], [1.5, .9, -3], .04, .04, '#d0a36d'); b.rod([-.9, .6, -1], [-1.5, .9, -3], .04, .04, '#d0a36d'); b.rod([-1.5, .9, -3], [1.5, .9, -3], .04, .04, '#d0a36d');
    for (let i = 0; i <= 6; i++) { const x = -1.5 + i * .5; b.rod([x, .88, -3], [x * .8, -.1, -2.7], .015, .015, '#ffffff', 3); } for (let i = 1; i < 4; i++) b.rod([-1.45, .88 - i * .24, -2.98 + i * .06], [1.45, .88 - i * .24, -2.98 + i * .06], .015, .015, '#ffffff', 3);
  }, { two: true });
}
function turtle() {
  const g = new T.Group();
  g.add(build(b => { b.ball(.8, '#5d7a3a', 0, .15, 0, 1, .5, 1.2, { j: .2 }); b.ball(.82, '#d9c98a', 0, .02, 0, 1, .3, 1.2, { j: .04 }); b.ball(.28, '#8fae5c', 0, .16, -1.15, .9, .85, 1.15, { j: .05 }); b.ball(.05, '#111', -.16, .26, -1.3); b.ball(.05, '#111', .16, .26, -1.3); b.cyl(0.02, .1, .3, '#8fae5c', 0, .05, 1.05, 5, 1.6); }));
  const fl = [[-.75, -.55, 1], [.75, -.55, 1], [-.6, .7, .6], [.6, .7, .6]].map(([x, z, s]) => { const p = new T.Group(); p.position.set(x, .05, z); p.add(build(b => b.ball(.5 * s, '#8fae5c', Math.sign(x) * .38 * s, 0, .05, 1.15, .16, .5, { ry: x > 0 ? -.4 : .4 }))); g.add(p); return p; });
  let t = Math.random() * 9; g.swim = (dt, k = 1) => { t += dt * k * 3; fl.forEach((f, i) => f.rotation.z = Math.sin(t + (i > 1 ? 1.5 : 0)) * .45); }; return g;
}
const netWrap = (r) => new T.LineSegments(new T.WireframeGeometry(new T.IcosahedronGeometry(r, 1)), new T.LineBasicMaterial({ color: '#f6fbff' }));
function heron() { return build(b => { b.rod([-.12, 0, 0], [-.1, 1, 0], .03, .03, '#35393d'); b.rod([.12, 0, 0], [.1, 1, 0], .03, .03, '#35393d'); b.ball(.42, '#ffffff', 0, 1.3, .1, .8, .8, 1.3, { j: .05 }); b.rod([0, 1.4, -.35], [0, 2, -.6], .1, .07, '#fff'); b.ball(.15, '#fff', 0, 2.08, -.66); b.cyl(.01, .05, .5, '#f2a93c', 0, 2.05, -1, 5, -1.57); b.ball(.03, '#111', -.12, 2.12, -.72); b.ball(.03, '#111', .12, 2.12, -.72); b.box(.1, .06, .5, '#dfe7ea', 0, 1.25, .75, .3); }); }
const fish = c => build(b => { b.ball(.3, c, 0, 0, 0, .55, .9, 1.4, { j: .1 }); b.tri([0, 0, .35], [0, .32, .75], [0, -.32, .75], c); b.tri([0, 0, .35], [0, -.32, .75], [0, .32, .75], c); b.ball(.04, '#111', -.15, .07, -.25); b.ball(.04, '#111', .15, .07, -.25); });
function smartScale() { // tiga bagian utama sesuai materi: kamera, layar, landasan
  const g = new T.Group();
  g.add(build(b => { b.box(2.2, .28, 1.9, '#5a6068', 0, .16, .2); b.box(2, .06, 1.7, '#8d959d', 0, .33, .2); for (const x of [-.95, .95]) for (const z of [-.6, 1]) b.cyl(.08, .1, .08, '#222', x, .03, z, 7); b.box(.16, 2.5, .16, '#24282d', 0, 1.45, -.85); b.box(.95, .5, .4, '#33383e', 0, 2.75, -.85); b.cyl(.045, .045, 1.5, '#aab4bb', -.18, 3.4, -.95, 7); b.box(.24, .36, .24, '#f08a24', -.1, 2.35, -.85); b.box(.18, .25, .18, '#3d84c6', -.18, 4.1, -.95); b.box(.3, .18, .5, '#22262b', -.18, 4.22, -.72, .55); b.cyl(.07, .07, .08, '#7fd6ff', -.18, 4.12, -.5, 8, 2.1); b.box(1.24, .84, .1, '#3a4047', -1.15, 2.55, -.6, 0, .25); b.box(.5, .08, .08, '#22262b', -.5, 2.6, -.75); }));
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 256; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
  const sc = new T.Mesh(new T.PlaneGeometry(1.12, .74), new T.MeshBasicMaterial({ map: tx })); sc.position.set(-1.135, 2.55, -.54); sc.rotation.y = .25; g.add(sc);
  g.show = (a, bb, col = '#0b3a63') => { const c = cv.getContext('2d'); c.fillStyle = col; c.fillRect(0, 0, 384, 256); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 46px Poppins,sans-serif'; c.fillText(a, 192, 100, 360); c.font = '800 66px Poppins,sans-serif'; c.fillText(bb, 192, 190, 360); tx.needsUpdate = true; };
  const beam = new T.Mesh(new T.ConeGeometry(1.15, 3.8, 24, 1, true), new T.MeshBasicMaterial({ color: '#7fe0ff', transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false })); beam.position.set(-.05, 2.25, -.05); beam.rotation.x = -.17; beam.visible = false; g.add(beam); g.beam = beam; return g;
}
const sack = c => build(b => { b.ball(.62, '#ece5d3', 0, .55, 0, 1, .95, .85, { j: .08 }); b.cyl(.3, .18, .3, '#ddd2b8', 0, 1.18, 0, 8); b.cyl(.2, .2, .08, c, 0, 1.06, 0, 8); b.box(.62, .4, .1, c, 0, .55, .5); });
const PRODUCTS = {
  pet: { n: 'Tas sekolah dari serat PET', f: b => { b.box(.9, 1.1, .5, '#3d84c6', 0, .6, 0); b.box(.65, .45, .14, '#1b4d85', 0, .4, .3); b.box(.9, .12, .52, '#f2a93c', 0, 1.1, 0); b.box(.3, .2, .05, '#3d84c6', 0, 1.3, 0); } },
  lvp: { n: 'Bangku taman dari papan plastik', f: b => { for (let i = 0; i < 3; i++) b.box(2, .1, .2, '#1ea7c9', 0, .6, -.25 + i * .25); for (let i = 0; i < 2; i++) b.box(2, .2, .08, '#1ea7c9', 0, .9 + i * .28, -.42, -.12); for (const x of [-.8, .8]) { b.box(.12, .6, .6, '#33505e', x, .3, 0); b.box(.12, 1.2, .1, '#33505e', x, .8, -.5); } } },
  mlp: { n: 'Pot tanaman dari cacahan kemasan', f: b => { for (const x of [-.55, .55]) { b.cyl(.42, .3, .6, '#7d5cc4', x, .3, 0, 8); b.cyl(.45, .45, .08, '#a58be0', x, .6, 0, 8); b.ball(.4, '#54ab4e', x, .95, 0); b.ball(.1, '#ff8fa8', x + .15, 1.25, .2); b.ball(.1, '#ffd35c', x - .2, 1.15, .25); } } },
  krt: { n: 'Buku tulis dari kertas daur ulang', f: b => { for (let i = 0; i < 5; i++) { b.box(.95, .14, 1.2, '#fffdf4', 0, .12 + i * .18, 0, 0, i * .12 - .2); b.box(1, .04, 1.25, ['#f2a93c', '#2f9f5c', '#3d84c6', '#d64545', '#f2a93c'][i], 0, .2 + i * .18, 0, 0, i * .12 - .2); } } },
  lgm: { n: 'Rangka papan informasi kampung', f: b => { for (const x of [-.8, .8]) b.cyl(.06, .06, 1.9, '#b07a3c', x, .95, 0, 7); b.box(1.8, 1, .08, '#b07a3c', 0, 1.35, 0); b.box(1.65, .85, .1, '#fff', 0, 1.35, .01); b.box(1.2, .12, .12, '#3d84c6', 0, 1.6, .01); b.box(1.2, .07, .12, '#9fb2c0', 0, 1.38, .01); b.box(.9, .07, .12, '#9fb2c0', -.15, 1.22, .01); } }
};
