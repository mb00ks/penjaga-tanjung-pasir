/* ===== Inti: warna, pembuat geometri, adegan, air, input, suara ===== */
const T = THREE, V3 = T.Vector3, $ = s => document.querySelector(s);
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let seed = 7;
const rs = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // acak tetap untuk dekorasi
const rr = (a, b) => a + rs() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Pembuat model: semua bentuk digabung jadi satu mesh berwarna per-titik, ringan untuk HP */
const _c = new T.Color(), _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler();
const MAT = new T.MeshLambertMaterial({ vertexColors: true });
const MAT2 = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const GEO = {
  box: new T.BoxGeometry(1, 1, 1).toNonIndexed(),
  ico: new T.IcosahedronGeometry(1, 1), ico0: new T.IcosahedronGeometry(1, 0), sph: new T.IcosahedronGeometry(1, 2)
};
const cylCache = {}, pyrCache = {};
const pyr = rt => pyrCache[rt] ||= new T.CylinderGeometry(rt, 1, 1, 4).rotateY(Math.PI / 4).toNonIndexed(); // atap limasan
const cylGeo = (rt, seg) => cylCache[rt.toFixed(3) + '_' + seg] ||= new T.CylinderGeometry(rt, 1, 1, seg).toNonIndexed();
class B {
  constructor() { this.p = []; this.c = []; this.m = new T.Matrix4(); this.st = []; }
  at(x, y, z, ry, s, fn) {
    this.st.push(this.m.clone());
    this.m.multiply(new T.Matrix4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)), new V3(s, s, s)));
    fn(this); this.m = this.st.pop(); return this;
  }
  geo(g, col, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, jit = 0) {
    _m.compose(new V3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new V3(sx, sy, sz)).premultiply(this.m);
    const a = g.attributes.position, v = new V3(); _c.set(col);
    for (let i = 0; i < a.count; i += 3) {
      const k = jit ? 1 + (rs() - .5) * jit : 1;
      for (let j = 0; j < 3; j++) { v.fromBufferAttribute(a, i + j).applyMatrix4(_m); this.p.push(v.x, v.y, v.z); this.c.push(_c.r * k, _c.g * k, _c.b * k); }
    } return this;
  }
  box(w, h, d, col, x = 0, y = 0, z = 0, rx, ry, rz) { return this.geo(GEO.box, col, x, y, z, w, h, d, rx, ry, rz); }
  cyl(rt, rb, h, col, x = 0, y = 0, z = 0, seg = 8, rx, ry, rz) { return rb ? this.geo(cylGeo(rt / rb, seg), col, x, y, z, rb, h, rb, rx, ry, rz) : this.geo(cylGeo(0, seg), col, x, y, z, rt, -h, rt, rx, ry, rz); }
  ball(r, col, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, o = {}) { return this.geo(GEO[o.g || 'ico'], col, x, y, z, r * sx, r * sy, r * sz, o.rx, o.ry, o.rz, o.j ?? .08); }
  tri(a, b, c, col) { _c.set(col); for (const q of [a, b, c]) { const v = new V3(...q).applyMatrix4(this.m); this.p.push(v.x, v.y, v.z); this.c.push(_c.r, _c.g, _c.b); } return this; }
  quad(a, b, c, d, col) { return this.tri(a, b, c, col).tri(a, c, d, col); }
  rod(a, b, r1, r2, col, seg = 5) { // batang dari titik a ke b
    const A = new V3(...a), D = new V3(...b).sub(A), L = D.length();
    _e.setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), D.clone().normalize()));
    const e = _e.clone(), M = A.addScaledVector(D, .5);
    return this.cyl(r2, r1, L, col, M.x, M.y, M.z, seg, e.x, e.y, e.z);
  }
  mesh(o = {}) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new T.Mesh(g, o.two ? MAT2 : MAT); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; return m;
  }
}
const build = (fn, o) => { const b = new B(); fn(b); return b.mesh(o); };

/* Penyaji */
const canvas = $('#gl');
let R = null;
try { R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('#nogl').hidden = false; $('#title').hidden = true; throw e; }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
let PR = Math.min(devicePixelRatio || 1, 2);
let cur = null; // tingkat aktif: {scene,cam,update,resize}
function resize() {
  const w = innerWidth, h = innerHeight; R.setPixelRatio(PR); R.setSize(w, h, false);
  if (cur) { cur.cam.aspect = w / h; cur.resize?.(w / h); cur.cam.updateProjectionMatrix(); }
}
addEventListener('resize', resize);
/* Atur jarak kamera supaya setengah-lebar `half` muat di semua bentuk layar; up/side menggeser gambar (piksel) untuk ruang panel */
function frame(cam, tgt, dir, half, min, up = 0, side = 0) { const t = Math.tan(cam.fov * Math.PI / 360), d = Math.max(min, half / t / cam.aspect); cam.position.copy(tgt).addScaledVector(dir.clone().normalize(), d); cam.lookAt(tgt); const w = innerWidth, h = innerHeight; if (up || side) cam.setViewOffset(w, h, side, up, w, h); else cam.clearViewOffset(); }
/* Lebarkan sudut kamera di layar tegak supaya lebar 2*half tetap terlihat pada jarak dist */
const fit = (cam, half, dist, base) => { cam.fov = clamp(Math.max(base, 2 * Math.atan(half / dist / cam.aspect) * 180 / Math.PI), 20, 95); };

function makeScene(o = {}) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(o.fov || 45, innerWidth / innerHeight, .3, 600);
  s.fog = new T.Fog(o.horizon || '#cfeaf2', o.near || 45, o.far || 150);
  const hemi = new T.HemisphereLight('#dff2ff', '#8a9a62', 1.75), sun = new T.DirectionalLight('#fff0d2', 2.5);
  sun.position.set(-18, 30, 16); sun.castShadow = true; const sc = sun.shadow.camera, e = o.shadow || 26;
  sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.far = 90; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
  const su = { a: { value: new T.Color(o.top || '#3f9fd6') }, b: { value: s.fog.color } };
  const sky = new T.Mesh(new T.SphereGeometry(400, 24, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: su,
    vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 a,b;varying float y;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(.0,.42,y)),1.);\n#include <colorspace_fragment>\n}'
  }));
  s.add(hemi, sun, sun.target, sky);
  const follow = p => { sun.position.set(p.x - 18, 30, p.z + 16); sun.target.position.set(p.x, 0, p.z); };
  return { scene: s, cam, hemi, sun, sky, skyTop: su.a.value, follow };
}
/* Air: ombak bersegi, warnanya mengikuti kesehatan laut (0 keruh, 1 jernih) */
function makeWater(w, d, seg, scene, o = {}) {
  const g = new T.PlaneGeometry(w, d, Math.round(w / seg), Math.round(d / seg)).rotateX(-Math.PI / 2);
  const u = { t: { value: 0 }, h: { value: .5 }, flow: { value: o.flow || 0 }, amp: { value: o.amp ?? 1 }, fc: { value: scene.fog.color }, fn: { value: scene.fog.near }, ff: { value: scene.fog.far },
    d0: { value: new T.Color('#5d6b46') }, d1: { value: new T.Color('#0b86a8') }, l0: { value: new T.Color('#96a070') }, l1: { value: new T.Color('#4fd2d0') } };
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: u, transparent: true,
    vertexShader: `uniform float t,amp;varying vec3 w;varying float dep;void main(){vec4 p=modelMatrix*vec4(position,1.);
      p.y+=amp*(sin(p.x*.55+t*1.1)*.10+sin(p.z*.7-t*1.4+p.x*.3)*.09+sin((p.x-p.z)*.33+t*.8)*.08);w=p.xyz;vec4 v=viewMatrix*p;dep=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform float t,h,fn,ff,flow;uniform vec3 fc,d0,d1,l0,l1;varying vec3 w;varying float dep;
      void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(n.y<0.)n=-n;
      float f=clamp(.5+n.x*2.2-n.z*2.4,0.,1.);vec3 c=mix(mix(d0,d1,h),mix(l0,l1,h),f*.75);
      vec2 q=w.xz*vec2(1.,.45)+vec2(0.,t*flow);float r=sin(q.x*2.1+sin(q.y*1.7+t*.4)*1.6)*sin(q.y*2.6+sin(q.x*1.3-t*.5)*1.4);
      c+=smoothstep(.945,.985,r)*mix(.10,.34,h);
      c=mix(c,fc,smoothstep(fn,ff,dep));gl_FragColor=vec4(c,mix(.97,.86,h));
      #include <colorspace_fragment>
      }`
  }));
  m.renderOrder = 1; scene.add(m);
  m.tick = (dt, health) => { u.t.value += dt; if (health != null) u.h.value += (clamp(health / 100, 0, 1) - u.h.value) * Math.min(1, dt * 1.5); };
  m.setH = v => u.h.value = v / 100; m.col = u; return m;
}
const waveY = (x, z, t) => Math.sin(x * .55 + t * 1.1) * .10 + Math.sin(z * .7 - t * 1.4 + x * .3) * .09 + Math.sin((x - z) * .33 + t * .8) * .08;

/* Percikan */
class Burst {
  constructor(scene, n = 260) {
    this.n = n; this.i = 0; this.v = Array.from({ length: n }, () => ({ l: 0, m: 1, p: new V3(), v: new V3(), s: .1, g: 6 }));
    this.im = new T.InstancedMesh(GEO.ico0, new T.MeshBasicMaterial(), n); this.im.frustumCulled = false; this.im.castShadow = false;
    const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) { this.im.setMatrixAt(i, z); this.im.setColorAt(i, _c.set('#fff')); } scene.add(this.im);
  }
  pop(p, col, n = 12, o = {}) {
    for (let k = 0; k < n; k++) {
      const q = this.v[this.i], a = Math.random() * TAU, r = (o.sp || 3) * (.4 + Math.random() * .6);
      q.p.copy(p); q.v.set(Math.cos(a) * r, (o.up ?? 4) * (.5 + Math.random() * .7), Math.sin(a) * r); q.m = q.l = (o.life || .7) * (.7 + Math.random() * .5); q.s = (o.s || .13) * (.6 + Math.random() * .8); q.g = o.g ?? 11;
      this.im.setColorAt(this.i, _c.set(Array.isArray(col) ? pick(col) : col)); this.i = (this.i + 1) % this.n;
    } this.im.instanceColor.needsUpdate = true;
  }
  tick(dt) {
    for (let i = 0; i < this.n; i++) { const q = this.v[i]; if (q.l <= 0) continue; q.l -= dt; q.v.y -= q.g * dt; q.p.addScaledVector(q.v, dt); const s = q.l > 0 ? q.s * Math.min(1, q.l / q.m * 2) : 0; _m.makeScale(s, s, s).setPosition(q.p); this.im.setMatrixAt(i, _m); }
    this.im.instanceMatrix.needsUpdate = true;
  }
}
/* Animasi sederhana */
let tweens = [];
const tw = (dur, fn, delay = 0) => new Promise(done => tweens.push({ t: -delay, dur, fn, done }));
const wait = s => tw(s, () => { });
function tickTweens(dt) { for (const w of [...tweens]) { w.t += dt; if (w.t < 0) continue; const k = Math.min(1, w.t / w.dur); w.fn(k); if (k >= 1) { tweens.splice(tweens.indexOf(w), 1); w.done(); } } }

/* Masukan: papan ketik dan joystick sentuh */
const inp = { x: 0, y: 0, act: false, keys: {}, stick: false, on: false };
const KM = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (KM[e.code] && inp.on) { inp.keys[KM[e.code]] = 1; e.preventDefault(); }
  if (inp.on && !UI.open && ['Space', 'KeyE', 'Enter'].includes(e.code) && !e.repeat) { inp.act = true; e.preventDefault(); }
  if (e.code === 'Escape' && G.level) UI.pause();
  if (e.code === 'KeyM' && !e.repeat) SND.gantiMusik();
  cur?.key?.(e);
});
addEventListener('keyup', e => { if (KM[e.code]) inp.keys[KM[e.code]] = 0; });
addEventListener('blur', () => { inp.keys = {}; });
const joy = $('#joy'), knob = $('#joy i'); let jp = null;
canvas.addEventListener('pointerdown', e => {
  SND.wake(); if (!inp.on || UI.open) { return; }
  jp = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; joy.classList.add('on');
});
canvas.addEventListener('pointermove', e => {
  if (jp?.id !== e.pointerId) return; let x = (e.clientX - jp.x) / 52, y = (e.clientY - jp.y) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  jp.vx = l < .15 ? 0 : x; jp.vy = l < .15 ? 0 : y; knob.style.transform = `translate(${x * 40}px,${y * 40}px)`;
});
const jend = e => { if (jp?.id === e.pointerId) { jp = null; joy.classList.remove('on'); knob.style.transform = ''; } };
canvas.addEventListener('pointerup', jend); canvas.addEventListener('pointercancel', jend);
canvas.addEventListener('click', e => { if (!UI.open) cur?.tap?.(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); });
function readInput() {
  const k = inp.keys; let x = (k.r ? 1 : 0) - (k.l ? 1 : 0), y = (k.d ? 1 : 0) - (k.u ? 1 : 0); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  if (jp) { x = jp.vx || 0; y = jp.vy || 0; } inp.x = x; inp.y = y;
}

/* Suara dibuat langsung oleh browser, tanpa berkas audio */
const SND = {
  ctx: null, on: true, rain: null,
  wake() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.out = c.createGain(); this.out.gain.value = this.on ? .5 : 0; this.out.connect(c.destination);
      const n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.nz = n;
      this.sea = this.loop(420, .05); this.rain = this.loop(3200, 0); setInterval(() => this.musik(), 200);
    } catch (e) { this.ctx = null; }
  },
  loop(freq, vol) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nz; s.loop = true; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(this.out); s.start(); return g.gain; },
  setRain(v) { if (this.rain) this.rain.setTargetAtTime(v, this.ctx.currentTime, .8); },
  tone(f, t = 0, d = .18, v = .22, type = 'triangle', to) { if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(this.out); o.start(s); o.stop(s + d + .02); },
  /* Lagu latar dari musik.js: "menu" di pembuka dan akhir, "main" di level 1 dan 3, "pilah" di level 2 dan 4 */
  musikOn: true, lagu: {}, putar: null,
  musik() {
    if (!this.ctx) return; const c = this.ctx, now = c.currentTime, n = ['menu', 'main', 'pilah', 'main', 'pilah'][G.level], h = this.lagu[n];
    if (this.putar?.n !== n) {
      if (this.putar) { const { s, g } = this.putar; g.gain.setTargetAtTime(0, now, .25); s.stop(now + 1.5); this.putar = null; }
      if (h) { if (!h.buf) { h.buf = c.createBuffer(2, h.kiri.length, h.SR); h.buf.copyToChannel(h.kiri, 0); h.buf.copyToChannel(h.kanan, 1); h.kiri = h.kanan = null; } const s = c.createBufferSource(), g = c.createGain(); s.buffer = h.buf; s.loop = true; g.gain.value = 0; s.connect(g).connect(this.out); s.start(); this.putar = { n, s, g, v: 0 }; }
    }
    const v = !this.musikOn ? 0 : (UI.open && G.level ? .18 : .46); if (this.putar && this.putar.v !== v) { this.putar.v = v; this.putar.g.gain.setTargetAtTime(v, now, .25); }
  },
  gantiMusik() { this.musikOn = !this.musikOn; try { localStorage.setItem('ptp-musik', +this.musikOn); } catch (e) { } this.wake(); this.musik(); musikBtn(); },
  pick() { this.tone(620, 0, .09); this.tone(930, .06, .14); }, good() { [523, 659, 784].forEach((f, i) => this.tone(f, i * .07, .22)); }, bad() { this.tone(230, 0, .22, .18, 'triangle', 150); },
  click() { this.tone(700, 0, .05, .1); }, splash() { this.tone(300, 0, .25, .12, 'sine', 90); }, thunder() { this.tone(70, 0, 1.6, .5, 'sawtooth', 30); }, win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, i * .12, .35, .2)); }
};
try { SND.musikOn = localStorage.getItem('ptp-musik') !== '0'; } catch (e) { }
if (window.MUSIK) (async () => { for (const n of MUSIK.nama) SND.lagu[n] = await MUSIK.olah(n); })().catch(e => console.warn('Lagu latar tidak bisa dibuat', e));
for (const k of ['pointerup', 'keydown']) addEventListener(k, () => SND.wake(), { once: true });
document.addEventListener('visibilitychange', () => { if (SND.ctx) document.hidden ? SND.ctx.suspend() : SND.ctx.resume(); });
