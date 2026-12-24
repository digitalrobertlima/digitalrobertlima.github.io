// Cena 3D da vitrine. Tudo é desenhado por código: nenhum modelo ou foto é baixado.
// Gerar o arquivo final: npx esbuild fonte/cena.js --bundle --minify --format=iife --target=es2020 --outfile=cena.min.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, MeshStandardMaterial,
  BufferGeometry, BufferAttribute, IcosahedronGeometry, BoxGeometry, SphereGeometry, CylinderGeometry, LatheGeometry,
  TorusGeometry, PlaneGeometry, Vector2, Vector3, Vector4, Color, Object3D, CanvasTexture, DataTexture, DirectionalLight, HemisphereLight,
  PMREMGenerator, NeutralToneMapping, SRGBColorSpace, CatmullRomCurve3, TubeGeometry, Points, PointsMaterial, DoubleSide, AdditiveBlending,
  WebGLRenderTarget, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping, ShaderMaterial, CustomBlending, OrthographicCamera,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// ---------- utilidades ----------
let semente = 7;
const rnd = (a = 0, b = 1) => { semente = (semente * 16807) % 2147483647; return a + (semente / 2147483647) * (b - a); };
const mix = (a, b, t) => a + (b - a) * t;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const passo = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function ruido(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t);
  const u = f(x - X), v = f(y - Y), w = f(z - Z);
  const k = (a, b, c) => h3(X + a, Y + b, Z + c);
  return mix(mix(mix(k(0,0,0), k(1,0,0), u), mix(k(0,1,0), k(1,1,0), u), v), mix(mix(k(0,0,1), k(1,0,1), u), mix(k(0,1,1), k(1,1,1), u), v), w);
}
const nuvem = (x, y, z) => ruido(x, y, z) * .6 + ruido(x * 2.1, y * 2.1, z * 2.1) * .28 + ruido(x * 4.3, y * 4.3, z * 4.3) * .12;
const cor = h => new Color(h);
const mat = (o = {}) => new MeshStandardMaterial({ roughness: .6, metalness: 0, ...o });
const matV = (o = {}) => mat({ vertexColors: true, ...o });

// Move cada ponto e pinta cada ponto. fn(p, cor) altera os dois.
function esculpir(geo, fn) {
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), v = new Vector3(), k = new Color();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); k.set(0xffffff); fn(v, k, i); p.setXYZ(i, v.x, v.y, v.z); c.set([k.r, k.g, k.b], i * 3); }
  geo.setAttribute('color', new BufferAttribute(c, 3));
  geo.deleteAttribute('uv'); return normais(geo);
}
// Normais suaves mesmo quando a geometria repete pontos nas emendas.
function normais(geo) {
  geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, m = new Map();
  const ch = i => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`;
  for (let i = 0; i < p.count; i++) { const k = ch(i), a = m.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); m.set(k, a); }
  for (let i = 0; i < p.count; i++) { const a = m.get(ch(i)), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  return geo;
}
function espalhar(geo, material, n, fn) {
  const m = new InstancedMesh(geo, material, n), o = new Object3D(), k = new Color();
  for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); o.scale.setScalar(1); k.set(0xffffff); fn(o, k, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, k); }
  return m;
}
const perfil = pts => pts.map(([x, y]) => new Vector2(x, y));

// ---------- comidas ----------
const METAL = mat({ color: 0xc9ccd0, metalness: 1, roughness: .28 });
const MADEIRA = mat({ color: 0x6b3416, roughness: .55 });
const SAL = mat({ color: 0xffffff, roughness: .25 });

function carne() {
  const g = new Group();
  const crosta = cor(0x93431d), queima = cor(0x33110a), rosa = cor(0xd1483f), miolo = cor(0xe2675a), gordura = cor(0xf3d3a0), dour = cor(0xc77f35);
  const pedaco = (sx, sy, sz, s) => {
    const geo = new BoxGeometry(2, 2, 2, 14, 30, 30);
    return new Mesh(esculpir(geo, (p, k) => {
      const e = 5, l = Math.pow(Math.abs(p.x) ** e + Math.abs(p.y) ** e + Math.abs(p.z) ** e, 1 / e); p.divideScalar(l);
      const n = nuvem(p.x * 2 + s, p.y * 2, p.z * 2 + s * 3), face = passo(.86, .97, Math.abs(p.x)), r = Math.pow(p.y ** 4 + p.z ** 4, .25);
      const gord = passo(.6, .74, p.y + (n - .5) * .22);
      const miolinho = 1 - passo(.3, .86, r + (n - .5) * .3);
      k.copy(crosta).lerp(queima, passo(.5, .8, n) * .9);
      const f = rosa.clone().lerp(miolo, miolinho).lerp(crosta, passo(.72, .93, r)); f.lerp(cor(0xf0b7a0), passo(.63, .74, ruido(p.z * 3 + s, p.y * 12, s)) * .5);
      k.lerp(f, face);
      k.lerp(gordura.clone().lerp(dour, passo(.4, .8, n) * (1 - face * .6)), gord);
      if (gord > .5 && face < .3) k.lerp(queima, passo(.86, .97, Math.sin(p.z * 9 + p.x * 4) * .5 + .5) * .75);
      const d = 1 + (n - .5) * .2; p.set(p.x * sx * d, p.y * sy * d, p.z * sz * d);
    }), matV({ roughness: .42 }));
  };
  [[-1.3, .36, .8, .72, 1], [-.42, .38, .9, .78, 4], [.48, .38, .86, .8, 8], [1.34, .33, .78, .7, 12]].forEach(([x, a, b, c, s]) => { const m = pedaco(a, b, c, s); m.position.x = x; m.rotation.x = (s % 3) * .09 - .08; m.rotation.y = (s % 5) * .05 - .1; g.add(m); });
  const lam = new Mesh(new BoxGeometry(4.3, .05, .16), METAL); lam.position.x = -.1; g.add(lam);
  const pon = new Mesh(new CylinderGeometry(0, .085, .4, 4), METAL); pon.rotation.z = Math.PI / 2; pon.scale.z = .5; pon.position.x = -2.4; g.add(pon);
  const cabo = new Mesh(new LatheGeometry(perfil([[0, 0], [.1, 0], [.12, .1], [.09, .35], [.12, .7], [.11, .85], [0, .9]]), 16), MADEIRA); cabo.rotation.z = -Math.PI / 2; cabo.position.x = 1.95; g.add(cabo);
  g.add(espalhar(new BoxGeometry(.045, .045, .045), SAL, 46, o => { const x = [-1.3, -.42, .48, 1.34][Math.floor(rnd(0, 4))]; const a = rnd(-1, 1); o.position.set(x + rnd(-.2, .2), .8 - a * a * .06, a * .5); o.scale.setScalar(rnd(.6, 1.3)); }));
  g.rotation.set(.1, 0, .62); g.position.x = -.1; const y = new Group(); y.add(g); y.rotation.y = .5; const f = new Group(); f.add(y); f.scale.setScalar(.87); return f;
}

function linguica() {
  const g = new Group();
  const base = cor(0xa63a1b), escuro = cor(0x3a0f07), claro = cor(0xd4672f);
  const gomo = (arco, s) => {
    const N = 46, R = 16, pts = [], L = 2.9;
    for (let i = 0; i <= 8; i++) { const t = i / 8 - .5; pts.push(new Vector3(t * L, -Math.cos(t * Math.PI) * arco, Math.sin(t * 3 + s) * .06)); }
    const geo = new TubeGeometry(new CatmullRomCurve3(pts), N, 1, R, false), p = geo.attributes.position, q = new CatmullRomCurve3(pts);
    const c = new Vector3(), v = new Vector3(), cores = new Float32Array(p.count * 3), k = new Color();
    for (let i = 0; i <= N; i++) {
      q.getPointAt(i / N, c); const t = i / N, raio = .37 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 7)), .5) + .045;
      for (let j = 0; j <= R; j++) {
        const id = i * (R + 1) + j; v.fromBufferAttribute(p, id).sub(c);
        const n = nuvem(v.x * 2 + t * 8 + s, v.y * 2, v.z * 2 + s), cima = v.y * .6 + v.z * .7;
        k.copy(base).lerp(claro, passo(.4, .75, n)).lerp(escuro, passo(.55, .95, Math.sin(t * 44 + v.y * 1.5) * .5 + .5) * passo(-.1, .7, cima) * .88);
        k.lerp(escuro, passo(.93, 1, Math.abs(t * 2 - 1)) * .7);
        v.multiplyScalar(raio * (1 + (n - .5) * .13)).add(c); p.setXYZ(id, v.x, v.y, v.z); cores.set([k.r, k.g, k.b], id * 3);
      }
    }
    geo.setAttribute('color', new BufferAttribute(cores, 3)); geo.deleteAttribute('uv'); normais(geo);
    const m = new Mesh(geo, matV({ roughness: .24 })), no = new Mesh(new SphereGeometry(.09, 8, 6), mat({ color: 0xe9cfa0 })), no2 = no.clone();
    no.position.copy(pts[0]); no2.position.copy(pts[8]); const r = new Group(); r.add(m, no, no2); return r;
  };
  [[.55, 0, 1.0, 0, .12], [.5, 2, .12, .25, -.08], [.6, 5, -.8, -.1, .1]].forEach(([a, s, y, z, r]) => { const m = gomo(a, s); m.position.set(0, y + .25, z); m.rotation.z = r; g.add(m); });
  g.rotation.set(.25, 0, .35); const f = new Group(); f.add(g); f.scale.setScalar(.92); return f;
}

function frango() {
  const g = new Group(), osso = mat({ color: 0xfff1d6, roughness: .5 });
  const ouro = cor(0xd98324), mel = cor(0xf0ab45), tost = cor(0x7a3108), preto = cor(0x2e0f04);
  const coxa = s => {
    const c = new Group();
    const pf = perfil([[.001, -.98], [.3, -.93], [.55, -.76], [.7, -.48], [.72, -.18], [.62, .14], [.44, .44], [.29, .7], [.2, .9], [.15, 1.0], [.08, 1.02]]);
    const suave = new CatmullRomCurve3(pf.map(p => new Vector3(p.x, p.y, 0))).getPoints(38).map(p => new Vector2(Math.max(.001, p.x), p.y));
    c.add(new Mesh(esculpir(new LatheGeometry(suave, 40), (p, k) => {
      const n = nuvem(p.x * 2.2 + s, p.y * 2.2, p.z * 2.2 + s), m = nuvem(p.x * 5 + s, p.y * 5, p.z * 5);
      k.copy(ouro).lerp(mel, passo(.35, .6, m) * .8).lerp(tost, passo(.5, .72, n)).lerp(preto, passo(.68, .85, n) * .8 + passo(.86, 1, p.y) * .5);
      const d = 1 + (n - .5) * .22 + (m - .5) * .07; p.x *= d; p.z *= d * .92;
    }), matV({ roughness: .3 })));
    const h = new Mesh(new CylinderGeometry(.09, .11, .62, 14), osso); h.position.y = 1.2; c.add(h);
    [-.08, .08].forEach(x => { const b = new Mesh(new SphereGeometry(.135, 14, 10), osso); b.position.set(x, 1.5, 0); c.add(b); });
    return c;
  };
  [[-.85, -.05, 0, .55, 1], [.72, .42, .15, -.55, 5], [.1, -.85, .55, 1.9, 9]].forEach(([x, y, z, r, s]) => { const c = coxa(s); c.position.set(x, y, z); c.rotation.set(.15, s, r); c.scale.setScalar(.92); g.add(c); });
  return g;
}

function pao() {
  const g = new Group();
  const casca = cor(0xc8782a), clara = cor(0xeeb863), tost = cor(0x7d3d0f), mig = cor(0xfff0c4), mant = cor(0xffd766);
  const um = s => {
    const c = new Group(), cortes = [-.62, -.31, 0, .31, .62];
    const geo = new SphereGeometry(1, 90, 40); geo.rotateZ(Math.PI / 2);
    const fundo = x => Math.max(...cortes.map(q => 1 - passo(.025, .085, Math.abs(x - q))));
    c.add(new Mesh(esculpir(geo, (p, k) => {
      const cx = p.x, n = nuvem(p.x * 3 + s, p.y * 3, p.z * 3), cima = passo(.05, .55, p.y), f = fundo(cx + p.z * .12) * cima;
      k.copy(casca).lerp(clara, passo(.35, .65, n) * .75).lerp(tost, passo(.55, .8, n) * .6 + passo(.85, 1, Math.abs(cx)) * .5);
      k.lerp(mig.clone().lerp(mant, passo(.4, .6, n)), passo(.15, .6, f));
      const r = Math.pow(1 - Math.min(1, Math.abs(cx)) ** 3.2, .5) / Math.max(.05, Math.sqrt(1 - Math.min(.999, cx * cx)));
      const inch = 1 + (1 - fundo(cx)) * .06 * cima; p.set(cx * 1.55, p.y * r * .5 * inch * (1 - f * .34) + (n - .5) * .04, p.z * r * .56);
    }), matV({ roughness: .5 })));
    c.add(espalhar(new BoxGeometry(.055, .012, .035), mat({ color: 0xffffff }), 70, (o, k) => { const q = cortes[Math.floor(rnd(0, 5))], a = rnd(-.8, .8), x = q + rnd(-.075, .075) - Math.sin(a) * .12 * .8; o.position.set(x * 1.55, Math.cos(a) * .49 * (Math.abs(q) > .5 ? .9 : 1), Math.sin(a) * .5); k.set(rnd() > .4 ? 0x2f7a22 : 0x5aa62d); }));
    c.add(espalhar(new IcosahedronGeometry(.035, 0), mat({ color: 0xffffff, roughness: .3 }), 34, (o, k) => { const q = cortes[Math.floor(rnd(0, 5))], a = rnd(-.7, .7); o.position.set((q - Math.sin(a) * .1) * 1.55 + rnd(-.05, .05), Math.cos(a) * .43, Math.sin(a) * .46); k.set(0xfff3bf); }));
    return c;
  };
  [[0, .72, -.35, .16, 1], [.1, -.55, .4, -.12, 6]].forEach(([x, y, z, r, s]) => { const c = um(s); c.position.set(x, y, z); c.rotation.set(.65, .12 * s, r); g.add(c); });
  g.rotation.z = .3; const f = new Group(); f.add(g); f.scale.setScalar(.96); return f;
}

function tigela(corFora) {
  return new Mesh(new LatheGeometry(perfil([[0, -.62], [.42, -.62], [.45, -.55], [.72, -.4], [.95, -.1], [1.04, .2], [1.05, .27], [1.0, .28], [.97, .2], [.86, -.08], [.6, -.3], [0, -.38]]), 48), mat({ color: corFora, roughness: .3, side: DoubleSide }));
}
function farofa() {
  const g = new Group(), t = tigela(0xf7f1e4); g.add(t);
  const alt = (x, z) => .16 + .42 * Math.pow(Math.max(0, 1 - (x * x + z * z) / .92), .8);
  const monte = new CylinderGeometry(.96, .9, .1, 36, 1), cp = new SphereGeometry(.95, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  g.add(new Mesh(esculpir(cp, (p, k) => { p.y = alt(p.x, p.z) - .03; k.set(0xd9962f); }), matV({ roughness: .9 }))); monte.dispose();
  g.add(espalhar(new IcosahedronGeometry(.05, 0), mat({ roughness: .85 }), 520, (o, k) => { const r = Math.sqrt(rnd()) * .93, a = rnd(0, 6.283), x = Math.cos(a) * r, z = Math.sin(a) * r; o.position.set(x, alt(x, z) + rnd(-.01, .03), z); o.scale.set(rnd(.5, 1.5), rnd(.5, 1.2), rnd(.5, 1.4)); k.set([0xf6c65a, 0xe9ad3f, 0xffdb82, 0xcf8a2b, 0xf0b94e][Math.floor(rnd(0, 5))]); }));
  return g;
}
// O vinagrete vai para a pessoa fazer, por isso aparecem os ingredientes inteiros.
function tomate(s) {
  const g = new Group(), geo = new SphereGeometry(.5, 40, 28), verm = cor(0xe0301c), claro = cor(0xf4603a);
  g.add(new Mesh(esculpir(geo, (p, k) => { const a = Math.atan2(p.z, p.x), r = Math.hypot(p.x, p.z) * 2, n = nuvem(p.x * 3 + s, p.y * 3, p.z * 3); k.copy(verm).lerp(claro, passo(.4, .75, n) * .6 + passo(.36, .48, p.y) * .3); const l = 1 + Math.cos(a * 5 + s) * .035 * r; p.x *= l; p.z *= l; p.y = p.y * .84 - passo(.45, 0, r) * (p.y > 0 ? .09 : 0); }), matV({ roughness: .16 })));
  const verde = mat({ color: 0x3f8f2c, roughness: .6 });
  for (let i = 0; i < 6; i++) { const f = new Mesh(new SphereGeometry(1, 8, 6), verde), a = i * 1.047; f.scale.set(.15, .018, .042); f.position.set(Math.cos(a) * .13, .375, Math.sin(a) * .13); f.rotation.set(0, -a, 0); g.add(f); }
  const c = new Mesh(new CylinderGeometry(.022, .03, .13, 8), verde); c.position.y = .42; g.add(c); return g;
}
function cebola() {
  const pf = new CatmullRomCurve3([[.001, -.5], [.16, -.48], [.42, -.3], [.53, 0], [.44, .28], [.2, .48], [.08, .62], [.06, .8], [.001, .82]].map(([x, y]) => new Vector3(x, y, 0))).getPoints(40).map(p => new Vector2(Math.max(.001, p.x), p.y));
  const roxo = cor(0x8f2f6f), rosa = cor(0xd98abb), palha = cor(0xc79a5a);
  return new Mesh(esculpir(new LatheGeometry(pf, 48), (p, k) => { const a = Math.atan2(p.z, p.x); k.copy(roxo).lerp(rosa, passo(.35, .95, Math.sin(a * 13 + Math.sin(p.y * 4) * .5) * .5 + .5) * .6).lerp(palha, passo(.46, .66, p.y) + passo(-.44, -.5, p.y) * .8); }), matV({ roughness: .22 }));
}
function cheiro() {
  const g = new Group();
  g.add(espalhar(new CylinderGeometry(.018, .022, 1.15, 5), mat({ roughness: .5 }), 26, (o, k) => { const a = rnd(-1, 1), z = rnd(-1, 1); o.position.set(a * .2, -.25, z * .12); o.rotation.set(z * .16, 0, -a * .3); k.set(rnd() > .5 ? 0x8cc653 : 0x5fa53a); }));
  g.add(espalhar(new IcosahedronGeometry(.13, 0), mat({ roughness: .6 }), 150, (o, k) => { const a = rnd(0, 6.283), r = Math.sqrt(rnd()), y = rnd(0, .75); o.position.set(Math.cos(a) * r * (.3 + y * .42), .2 + y * (1 - r * .35), Math.sin(a) * r * .34); o.scale.set(rnd(.5, 1.1), rnd(.18, .4), rnd(.5, 1.1)); k.set([0x2f8a2b, 0x4aa83a, 0x237022, 0x6bbd45][Math.floor(rnd(0, 4))]); }));
  const f = new Mesh(new TorusGeometry(.17, .035, 8, 24), mat({ color: 0xe6321f, roughness: .3 })); f.rotation.x = Math.PI / 2; f.scale.y = .72; f.position.y = -.22; g.add(f); return g;
}
function acomp() {
  const g = new Group(), a = farofa(); a.position.set(-.62, .86, -.1); a.rotation.set(.62, 0, .16); g.add(a);
  const por = (o, x, y, z, rx, rz, e) => { o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.scale.setScalar(e); g.add(o); };
  por(cheiro(), 1.0, .72, -.1, .1, -.28, 1.08); por(tomate(1), -.88, -.72, .3, .5, .2, 1.12); por(tomate(4), .02, -1.12, .5, .55, -.25, 1.0); por(cebola(), .98, -.78, .2, .2, -.25, .98);
  const r = new Group(), casca = new Mesh(new CylinderGeometry(.36, .3, .16, 28), mat({ color: 0x6fbb35, roughness: .35 })), polpa = new Mesh(new CylinderGeometry(.31, .31, .02, 28), mat({ color: 0xe4f3a2, roughness: .2 })); polpa.position.y = .085; r.add(casca, polpa);
  for (let i = 0; i < 8; i++) { const s = new Mesh(new BoxGeometry(.28, .012, .02), mat({ color: 0xfbffe6 })); s.rotation.y = i * Math.PI / 4; s.position.set(Math.cos(i * Math.PI / 4) * .15, .1, -Math.sin(i * Math.PI / 4) * .15); r.add(s); }
  r.position.set(.1, -.18, .35); r.rotation.set(1.1, 0, .3); r.scale.setScalar(.8); g.add(r); return g;
}

const BRASA = [];
function carvao() {
  const g = new Group();
  [[0, -.1, 0, .8], [-.95, -.35, .15, .62], [.95, -.3, .1, .66], [.1, .85, -.1, .6], [-.7, .55, .35, .42], [.78, .62, .35, .46], [-.25, -.95, .4, .55], [.6, -1.05, .2, .42], [-1.25, .35, -.3, .36], [0, 1.65, .1, .28], [-1.0, 1.25, .1, .2], [1.2, 1.3, 0, .22]].forEach(([x, y, z, r], i) => {
    const m = matV({ roughness: .62, flatShading: true, emissive: 0xffffff });
    const geo = new IcosahedronGeometry(1, 9), base = new Color(), em = new Float32Array(geo.attributes.position.count * 3);
    esculpir(geo, (p, k, j) => {
      const n = nuvem(p.x * 1.6 + i * 3, p.y * 1.6, p.z * 1.6), q = Math.abs(ruido(p.x * 1.7 + i, p.y * 1.7, p.z * 1.7 + i) - .5) * 2, baixo = passo(.5, -.9, p.y);
      base.set(0x1c1715).lerp(cor(0x5a514c), passo(.55, .75, n)); const fr = Math.min(1, (1 - passo(.01, .13, q)) * passo(.3, .5, n + .1) * (.45 + baixo * .8));
      k.copy(base).lerp(cor(0x3a0a00), fr); em.set([fr * 2.6, fr * fr * .95, fr * fr * fr * .2], j * 3);
      const c = Math.pow(Math.abs(p.x) ** 4 + Math.abs(p.y) ** 4 + Math.abs(p.z) ** 4, .25); p.multiplyScalar((.86 / c) * (1 + (Math.round(n * 6) / 6 - .5) * .5 - (1 - passo(0, .12, q)) * .1)); p.x *= 1.2; p.y *= .82;
    });
    geo.setAttribute('brasa', new BufferAttribute(em, 3));
    m.onBeforeCompile = s => {
      s.uniforms.uB = m.userData.u; s.vertexShader = 'attribute vec3 brasa;varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=brasa;');
      s.fragmentShader = 'varying vec3 vB;uniform float uB;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=vB*uB;');
    }; m.userData.u = { value: 1 }; BRASA.push([m.userData.u, i]);
    const p = new Mesh(geo, m); p.position.set(x, y, z); p.scale.setScalar(r); p.rotation.set(i, i * 2, i * .7); g.add(p);
  });
  const n = 46, pos = new Float32Array(n * 3), geo = new BufferGeometry(); for (let i = 0; i < n; i++) pos.set([rnd(-1.6, 1.6), rnd(-1.5, 2.6), rnd(-.6, 1)], i * 3);
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  const f = new Points(geo, new PointsMaterial({ color: 0xffa23d, size: .055, transparent: true, blending: AdditiveBlending, depthWrite: false, map: bolinha() })); f.name = 'fagulhas'; f.frustumCulled = false; g.add(f);
  g.scale.setScalar(.88); const w = new Group(); w.add(g); return w;
}
function bolinha() { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), d = x.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, '#fff'); d.addColorStop(.4, '#ffffffcc'); d.addColorStop(1, '#ffffff00'); x.fillStyle = d; x.fillRect(0, 0, 32, 32); return new CanvasTexture(c); }

function mesa() {
  const g = new Group(), branco = mat({ color: 0xe4e2df, roughness: .4, side: DoubleSide }), verm = mat({ color: 0xe6321f, roughness: .28, side: DoubleSide });
  const prato = new LatheGeometry(perfil([[0, 0], [.78, 0], [.86, .03], [1.0, .16], [1.24, .2], [1.27, .19], [1.26, .16], [1.02, .11], [.88, -.02], [0, -.04]]), 56);
  const pilha = new Group(); for (let i = 0; i < 6; i++) { const p = new Mesh(prato, branco); p.position.y = i * .13; p.rotation.y = i; pilha.add(p); }
  pilha.position.set(-.35, -.05, -.4); pilha.rotation.set(.72, 0, .2); g.add(pilha);
  const copo = () => { const c = new Group(); c.add(new Mesh(new LatheGeometry(perfil([[0, 0], [.27, 0], [.29, .03], [.33, .4], [.335, .42], [.4, .95], [.43, .97], [.42, 1.0], [.385, .97], [.26, .05], [0, .04]]), 36), verm)); [.36, .5, .64].forEach(y => { const a = new Mesh(new TorusGeometry(.325 + (y - .36) * .13 + .008, .012, 6, 36), verm); a.rotation.x = Math.PI / 2; a.position.y = y; c.add(a); }); return c; };
  [[.75, -.05, .55, -.3], [1.12, .75, -.1, .35]].forEach(([x, y, z, r]) => { const c = copo(); c.position.set(x, y - .4, z); c.rotation.set(.35, 0, r); g.add(c); });
  const cabo = (pf, w) => { const m = new Mesh(new BoxGeometry(w, 1, .035), pf); return m; }, plast = mat({ color: 0xfff6e2, roughness: .3 });
  const garfo = new Group(), gc = cabo(plast, .11); gc.position.y = -.5; garfo.add(gc); const pal = new Mesh(new BoxGeometry(.28, .2, .035), plast); pal.position.y = .08; garfo.add(pal); [-.11, -.037, .037, .11].forEach(x => { const d = new Mesh(new BoxGeometry(.045, .34, .035), plast); d.position.set(x, .33, 0); garfo.add(d); });
  garfo.position.set(-.85, -.4, 1.05); garfo.rotation.set(-.1, .2, .5); garfo.scale.setScalar(1.05); g.add(garfo);
  const faca = new Group(), fc = cabo(plast, .11); fc.position.y = -.5; const la = new Mesh(new SphereGeometry(1, 16, 12), plast); la.scale.set(.1, .5, .02); la.position.y = .3; faca.add(fc, la); faca.position.set(-.35, -.6, 1.1); faca.rotation.set(-.1, 0, .3); faca.scale.setScalar(1.05); g.add(faca);
  g.scale.setScalar(.88); const w = new Group(); w.add(g); return w;
}

// ---------- mar ----------
// O dia 31 passa enquanto a pessoa rola: manhã, tarde, pôr do sol, noite com fogos.
// [céu alto, céu baixo, mar, morro, luz do sol, luzes da cidade, altura do sol, força da luz nas comidas]
const DIA = [
  [0x1f6fb5, 0xbfe0ee, 0x12758c, 0x2f5a68, 0xffffff, 0, .30, 1],
  [0x1b6bb8, 0xb7deee, 0x0f7a92, 0x2c5b69, 0xffffff, 0, .34, 1],
  [0x1a68b8, 0xb9def0, 0x107d90, 0x2d5d66, 0xffffff, 0, .36, 1],
  [0x2269b4, 0xc7dfe6, 0x14788a, 0x31586a, 0xfff4dd, 0, .32, 1],
  [0x2f69aa, 0xe9dcbf, 0x1f7284, 0x3a5566, 0xffe9bd, 0, .24, 1],
  [0x3f5c9c, 0xffbf73, 0x35697f, 0x41465f, 0xffc774, .15, .13, 1],
  [0x2a2358, 0xff6a35, 0x43335c, 0x241b36, 0xff8240, .7, .03, .92],
  [0x101a48, 0x8d558c, 0x1b2a58, 0x0e1230, 0xc98ad0, 1, -.1, .9],
  [0x040a24, 0x213272, 0x0a1a42, 0x050a1d, 0x8fb0ff, 1, -.2, .9],
].map(d => d.map((v, i) => i < 5 ? [v >> 16 & 255, v >> 8 & 255, v & 255].map(x => x / 255) : v));

const VERT = 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const MAR = `
precision highp float;varying vec2 vU;uniform vec2 uR;uniform float uT,uLuz,uSol,uHz;uniform vec3 cA,cB,cM,cH,cS;uniform sampler2D tN;
const mat2 G=mat2(.8,.6,-.6,.8);
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tN,(i+f+.5)/256.).r;}
float g(float x,float c,float w,float a){float d=(x-c)/w;return a*exp(-d*d);}
// Pão de Açúcar à direita, morros à esquerda.
float morro(float x){float p=(x-.205)/.08;float pa=.155*pow(max(0.,1.-pow(abs(p),2.6)),.62);return max(max(pa,g(x,.12,.09,.075)),max(g(x,-.42,.2,.15),g(x,-.16,.15,.07)))+.008*n(vec2(x*40.,1.));}
float longe(float x){return .03+g(x,.02,.16,.075)+g(x,.52,.13,.09)+g(x,-.3,.3,.05)+.006*n(vec2(x*24.,7.));}
vec3 ceu(vec2 p){float y=clamp((p.y-uHz)/(1.-uHz),0.,1.);vec3 c=mix(cB,cA,pow(y,.62));
 vec2 q=vec2(p.x*(uR.x/uR.y)*2.2+uT*.012,p.y*5.2);q=mat2(.96,.28,-.28,.96)*q;q+=.5*vec2(n(q*1.3+9.),n(q*1.3+31.));vec2 q2=G*q*2.1+4.,q3=G*q2*2.1+7.,q4=G*q3*2.2+2.;float f=n(q)*.46+n(q2)*.28+n(q3)*.16+n(q4)*.1;f=smoothstep(.48,.8,f)*smoothstep(0.,.25,y);
 c=mix(c,mix(cB,cS,.65),f*.42*(1.-uLuz*.55));
 float x=(p.x-.5)*uR.x/uR.y;vec2 s=vec2(x+.13,p.y-uHz-uSol);float d=length(s);c+=cS*(exp(-d*9.)*.42+smoothstep(.034,.03,d)*.7)*step(-.05,uSol);return c;}
void main(){vec2 p=vU;float a=uR.x/uR.y,x=(p.x-.5)*min(a,1.1)/ .56*.56;vec3 c;
 if(p.y>uHz){c=ceu(p);float y=p.y-uHz;float l=longe(x);c=mix(c,mix(cH,cB,.55),smoothstep(l+.003,l-.003,y));float m=morro(x);c=mix(c,mix(cH,cB,.12+.25*smoothstep(.12,0.,y)),smoothstep(m+.002,m-.002,y));
  float k=x*74.,b=floor(k),t=.012+.03*h(vec2(b,3.))*step(.18,h(vec2(b,9.)));if(y<t){vec3 pr=mix(mix(cB,cH,.35+.3*h(vec2(b,1.))),cH,uLuz*.8);vec2 w=vec2(fract(k)*4.,y*300.);float ja=step(.4,h(floor(vec2(b*4.+w.x,w.y))))*step(.25,fract(w.x))*step(.3,fract(w.y));c=pr+vec3(1.,.74,.36)*ja*uLuz*.7;c=mix(c,cB*.8,(1.-uLuz)*ja*.2);}
 }else{float y=uHz-p.y,z=.06/(y+.012);vec2 q=vec2(x*(z*24.+5.),-log(y+.012)*13.);q.x+=.35*sin(q.y*1.7+uT*.5);float o=n(mat2(.97,.24,-.24,.97)*q*vec2(.8,1.)+vec2(uT*.3,uT*.55))*.5+n(mat2(.95,-.31,.31,.95)*q*vec2(1.5,1.9)+vec2(-uT*.35,uT*.7))*.32+n(G*q*3.1+uT*.6)*.18;
  float pro=smoothstep(0.,.5,y);vec3 rf=mix(cB,cA,.35+.3*pro);c=mix(rf,cM,.52+.4*pro);c*=.82+.4*o*(1.-.35*pro);c*=1.-.38*pro;
  float bri=smoothstep(.66,.86,o);c+=cS*bri*.2*(1.-pro*.5);
  float col=exp(-pow((x+.13)/(.045+y*.35),2.));c+=cS*col*smoothstep(.42,.75,o)*.85*step(-.05,uSol)*(1.-pro*.45);
  c+=vec3(1.,.66,.3)*uLuz*.55*smoothstep(.4,.85,n(vec2(x*46.,5.)))*exp(-y*13.)*smoothstep(.3,.8,o);
  c=mix(c,cB,.5*smoothstep(.012,0.,y));}
 gl_FragColor=vec4(c+(h(p*uR+uT)-.5)*.012,1.);}`;

// Ruído numa imagem pequena: igual em qualquer celular e mais leve que calcular.
function grao() { semente = 4321; const d = new Uint8Array(65536); for (let i = 0; i < d.length; i++) d[i] = rnd(0, 255.99); const t = new DataTexture(d, 256, 256, RedFormat); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return t; }

// ---------- vidro ----------
// Letras gigantes de vidro, atrás da comida. O contorno vira um campo de distância e a borda dobra a paisagem.
const LETRA = `
precision highp float;varying vec2 vP;varying vec2 vU;uniform sampler2D tL,tF;uniform vec2 uR,uB;uniform float uA,uPx,uNo;
float d(vec2 u){return (texture2D(tL,u).r-.5)*40.;}
void main(){float s=d(vU);vec2 e=1.6/uB;vec2 g=vec2(d(vU+vec2(e.x,0.))-d(vU-vec2(e.x,0.)),d(vU+vec2(0.,e.y))-d(vU-vec2(0.,e.y)));g/=max(length(g),.001);
 float aa=fwidth(s)*.8+.01,dentro=smoothstep(-aa,aa,s),b=1.-clamp(s/11.,0.,1.);b*=b;
 vec2 u=gl_FragCoord.xy/uR-g*b*vec2(1.,uR.x/uR.y)*.11;vec3 c=textureLod(tF,u,2.6).rgb;float v=smoothstep(.0,1.,vU.y);
 c=mix(c*1.08,vec3(1.),mix(mix(.3,.9,v),mix(.34,.74,v),uNo));
 float luz=dot(g,normalize(vec2(-.5,.85)));float fio=smoothstep(3.4,.6,abs(s-1.5));c+=fio*(.18+.6*max(0.,-luz)+.42*max(0.,luz));c-=smoothstep(5.,2.,abs(s-6.))*.1*max(0.,luz);
 float som=smoothstep(-9.,1.,s)*(1.-dentro)*.26;gl_FragColor=vec4(mix(vec3(.02,.08,.16),min(c,1.),dentro),max(dentro*.97,som)*uA);}`;
// Cartões, botões e folha do pedido: retângulo arredondado que desfoca, dobra a borda e ganha reflexo.
const VIDRO = `
precision highp float;varying vec2 vP;varying vec2 vU;uniform sampler2D tF;uniform vec2 uR,uB;uniform float uA,uPx,uRaio,uLod;uniform vec4 uCor;
void main(){vec2 h=uB*.5,p=(vU-.5)*uB,q=abs(p)-h+uRaio;float s=-(length(max(q,0.))+min(max(q.x,q.y),0.)-uRaio);
 float aa=.75/uPx;float dentro=smoothstep(-aa,aa,s);if(dentro<=0.)discard;
 vec2 g=q.x>0.&&q.y>0.?normalize(q)*sign(p):(q.x>q.y?vec2(sign(p.x),0.):vec2(0.,sign(p.y)));
 float larg=min(22.,uRaio*.9),b=1.-clamp(s/larg,0.,1.);float len=b*b*b;vec2 k=g*len*30./(uR/uPx);vec2 u=gl_FragCoord.xy/uR-k;
 vec2 t=2.2/(uR/uPx);vec3 c=textureLod(tF,u+t*vec2(1.,.6),uLod).rgb+textureLod(tF,u+t*vec2(-.6,1.),uLod).rgb+textureLod(tF,u+t*vec2(-1.,-.6),uLod).rgb+textureLod(tF,u+t*vec2(.6,-1.),uLod).rgb;c*=.25;
 vec3 nit=textureLod(tF,u,1.).rgb;c=mix(c,nit,b*b*.5);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.35);c=mix(c,uCor.rgb,uCor.a);
 float luz=dot(g,normalize(vec2(-.6,.8)));float fio=smoothstep(1.7,.35,s);c+=fio*(.12+.62*pow(abs(luz),2.2));c+=b*b*.1*max(0.,luz);
 gl_FragColor=vec4(c,dentro*uA);}`;
const CAIXA = 'uniform vec4 uQ;varying vec2 vP;varying vec2 vU;void main(){vU=position.xy*.5+.5;vP=uQ.xy+vU*uQ.zw;gl_Position=vec4(vP,0.,1.);}';
const mistura = { blending: CustomBlending, transparent: false, depthTest: false, depthWrite: false };

function distancia(W, H, dentro) { // distância exata até o contorno, em duas passadas
  const F = 1e9, uma = (f, n) => { const v = new Int32Array(n), z = new Float64Array(n + 1), o = new Float64Array(n); let k = 0; v[0] = 0; z[0] = -F; z[1] = F; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = F; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; o[q] = (q - v[k]) ** 2 + f[v[k]]; } return o; };
  const g = new Float64Array(W * H); for (let i = 0; i < W * H; i++) g[i] = dentro(i) ? F : 0;
  for (let x = 0; x < W; x++) { const c = new Float64Array(H); for (let y = 0; y < H; y++) c[y] = g[y * W + x]; const o = uma(c, H); for (let y = 0; y < H; y++) g[y * W + x] = o[y]; }
  for (let y = 0; y < H; y++) g.set(uma(g.slice(y * W, y * W + W), W), y * W);
  return g;
}
const BORDA = 22; // folga em volta do texto na textura
function letras(txt, fonte, prop) {
  const W = 512, H = Math.max(120, Math.min(640, Math.round(W * prop))), c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.font = `800 200px ${fonte}`; const m = x.measureText(txt);
  const mw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, mh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  let sx = (W - BORDA * 2) / mw, sy = (H - BORDA * 2) / mh; sx = Math.min(sx, sy * .95); sy = Math.min(sy, sx * 2.3);
  x.setTransform(sx, 0, 0, sy, W / 2 - (mw / 2 - m.actualBoundingBoxLeft) * sx, H / 2 + (mh / 2 - m.actualBoundingBoxDescent) * sy); x.fillText(txt, 0, 0);
  const a = x.getImageData(0, 0, W, H).data, fora = distancia(W, H, i => a[i * 4 + 3] < 128), den = distancia(W, H, i => a[i * 4 + 3] >= 128), d = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const k = y * W + i, meio = a[k * 4 + 3] / 255 - .5; let s = Math.sqrt(den[k]) - Math.sqrt(fora[k]); if (Math.abs(s) <= 1) s = meio; else s -= Math.sign(s) * .5; d[(H - 1 - y) * W + i] = Math.max(0, Math.min(255, (s / 40 + .5) * 255)); }
  const t = new DataTexture(d, W, H, RedFormat); t.minFilter = t.magFilter = LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; t.userData = { W, H }; return t;
}

// ---------- fogos ----------
function fogos() {
  const B = 7, N = 72, dir = new Float32Array(B * N * 3), inf = new Float32Array(B * N * 3), geo = new BufferGeometry();
  for (let b = 0; b < B; b++) for (let i = 0; i < N; i++) { const u = rnd(-1, 1), a = rnd(0, 6.283), s = Math.sqrt(1 - u * u), v = rnd(.8, 1); dir.set([Math.cos(a) * s * v, u * v, Math.sin(a) * s * v], (b * N + i) * 3); inf.set([b, b / B, rnd()], (b * N + i) * 3); }
  geo.setAttribute('position', new BufferAttribute(dir, 3)); geo.setAttribute('inf', new BufferAttribute(inf, 3));
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uT: { value: 0 }, uA: { value: 0 }, uL: { value: new Vector4() }, uP: { value: 1 } },
    vertexShader: `attribute vec3 inf;uniform float uT,uA,uP;uniform vec4 uL;varying vec4 vC;float h(float n){return fract(sin(n*91.7)*4375.5);}
    void main(){float c=uT*.3+inf.y,k=floor(c),t=fract(c),s=h(k*7.+inf.x);vec3 o=vec3((h(s*9.)-.5)*uL.x,uL.y+(h(s*5.+2.)-.5)*uL.z,-7.);float r=uL.w*(.6+.6*h(s*3.))*(1.-pow(1.-t,3.2));
    vec3 p=o+position*r;p.y-=t*t*uL.w*.5;float q=h(s*13.);vec3 cor=q<.25?vec3(1.,.78,.3):q<.5?vec3(1.,.35,.4):q<.75?vec3(.45,.9,1.):vec3(1.,.95,.85);vC=vec4(cor,uA*pow(1.-t,1.4)*(.6+.4*sin(uT*22.+inf.z*40.)));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=uP*(1.-t*.55);}`,
    fragmentShader: 'precision mediump float;varying vec4 vC;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vC.rgb,vec3(1.),smoothstep(.22,0.,d)),vC.a*smoothstep(.5,.05,d));}' });
  const p = new Points(geo, m); p.frustumCulled = false; return p;
}

// ---------- palco ----------
// Mesa posta da abertura e do pedido: o espeto no meio, três peças em cima e três embaixo, cada uma na sua casa.
// [coluna, linha, tamanho, giro, inclinação]
const FAZ = [carne, linguica, frango, pao, acomp, carvao, mesa];
const ABERTURA = [[.02, 0, 1, -.12, -.42], [-1, 1, .98, .1, -.1], [1, 1, .9, 0, 0], [-1, -1, .98, .1, -.1], [0, -1, .94, 0, 0], [1, -1, .92, 0, 0], [0, 1, 1, .1, 0]];

export function criar(canvas, op = {}) {
  const r = new WebGLRenderer({ canvas, alpha: !!op.foto, antialias: false, powerPreference: 'default', preserveDrawingBuffer: !!op.foto });
  r.outputColorSpace = SRGBColorSpace; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.12; r.setClearColor(0, 0);
  const cena = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 60); cam.position.z = 12;
  const pm = new PMREMGenerator(r); cena.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  const sol = new DirectionalLight(0xfff0dc, 2.5); sol.position.set(-3, 5, 5); const contra = new DirectionalLight(0xffc98f, 1.5); contra.position.set(4, 1, -3);
  cena.add(sol, contra, new HemisphereLight(0xffffff, 0xb06a4a, .55));

  const plano = new PlaneGeometry(2, 2), reta = new OrthographicCamera(-1, 1, 1, -1, 0, 1), cMar = new Scene(), cFim = new Scene();
  const quad = (m, onde, ordem) => { const q = new Mesh(plano, m); q.frustumCulled = false; q.renderOrder = ordem; onde.add(q); return q; };
  const alvoRT = o => { const t = new WebGLRenderTarget(4, 4, { generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, depthBuffer: false, ...o }); t.texture.colorSpace = SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; t.isXRRenderTarget = true; return t; }; // assim o three já grava a cor final na textura
  const rtMar = alvoRT(), rtTudo = alvoRT({ depthBuffer: true, samples: 4 });
  const U = { uR: { value: new Vector2() }, uT: { value: 0 }, uLuz: { value: 0 }, uSol: { value: 0 }, uHz: { value: .5 }, tN: { value: grao() }, cA: { value: new Vector3() }, cB: { value: new Vector3() }, cM: { value: new Vector3() }, cH: { value: new Vector3() }, cS: { value: new Vector3() } };
  quad(new ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: MAR, depthTest: false, depthWrite: false }), cMar, 0);
  const copia = t => new ShaderMaterial({ uniforms: { t: { value: t } }, vertexShader: VERT, fragmentShader: 'varying vec2 vU;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vU).rgb,1.);}', depthTest: false, depthWrite: false });
  const fundo = quad(copia(rtMar.texture), cena, -20); quad(copia(rtTudo.texture), cFim, 0);
  const caixa = (frag, onde, ordem, uni) => { const u = { uQ: { value: new Vector4() }, uB: { value: new Vector2(1, 1) }, uR: { value: new Vector2() }, uA: { value: 1 }, uPx: { value: 1 }, ...uni }; const q = quad(new ShaderMaterial({ uniforms: u, vertexShader: CAIXA, fragmentShader: frag, ...mistura }), onde, ordem); q.u = u; q.visible = false; return q; };
  const letra = [], vidros = []; let retLetra = null, fg = null;

  const pecas = [];
  const montar = i => { semente = 11 + i * 97; const g = new Group(), corpo = FAZ[i](); g.add(corpo); cena.add(g); pecas[i] = { g, corpo }; };

  let L = 1, A = 1, dpr = 1, prog = 0, alvo = 0, giro = 0, vel = 0, parado = !!op.parado, areas = null, vivo = true, id = 0, t0 = 0, tempo = 3, entrada = op.foto || op.parado ? 1 : 0, lentos = 0, quadros = 0, comLetra = 1;
  const dprMax = () => Math.min(op.dpr || 2, window.devicePixelRatio || 1);
  const medir = () => {
    L = canvas.clientWidth || 1; A = canvas.clientHeight || 1; r.setPixelRatio(dpr); r.setSize(L, A, false); cam.aspect = L / A; cam.updateProjectionMatrix();
    const w = canvas.width, h = canvas.height; rtTudo.setSize(w, h); const e = Math.min(1, 620 / Math.max(w, h * .55)); rtMar.setSize(Math.round(w * e), Math.round(h * e)); U.uR.value.set(rtMar.width, rtMar.height);
  };
  const altura = () => 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z;
  // Onde a peça i fica quando a tela s está aberta. areas[s] = {x,y,w,h} em pixels: o espaço livre para o 3D.
  const lugar = (i, s, o) => {
    const a = areas[s] || areas[0], H = altura(), u = H / A, cx = (a.x + a.w / 2 - L / 2) * u, cy = (A / 2 - a.y - a.h / 2) * u, w = a.w * u, h = a.h * u;
    if (s === 0 || s === areas.length - 1) {
      const [x, y, e, g, t] = ABERTURA[i], W = Math.min(w, h * 1.3), H2 = Math.min(h, w * 1.12), casa = Math.min(W / 3, H2 * .31);
      o.x = cx + x * W * .325; o.y = cy + y * H2 * .345; o.e = e * (i ? casa / 3.05 : Math.min(W / 4.35, casa / 1.5)); o.g = g; o.z = 0; o.t = t; o.c = 1;
    } else {
      const d = i - (s - 1), b = Math.min(w / 3.9, h / 3.35);
      o.x = cx + (d === 0 ? 0 : (d % 2 ? 1 : -1) * (altura() * cam.aspect * .5 + 3)); o.y = cy + (d === 0 ? 0 : -Math.sign(d) * 1.4); o.e = b * (d === 0 ? 1 : .5); o.g = d === 0 ? 0 : d * 1.2; o.z = 0; o.t = 0; o.c = 0;
    }
    return o;
  };
  const por = (q, x, y, w, h) => { q.u.uQ.value.set(x / L * 2 - 1, 1 - (y + h) / A * 2, w / L * 2, h / A * 2); q.u.uB.value.set(w, h); q.u.uR.value.set(canvas.width, canvas.height); q.u.uPx.value = dpr; };
  const a = {}, b = {};
  const quadro = dt => {
    tempo += dt; entrada = Math.min(1, entrada + dt / 1.1); prog += (alvo - prog) * (parado ? 1 : 1 - Math.exp(-dt * 11)); giro += vel * dt; vel *= Math.exp(-dt * 2.6); if (Math.abs(vel) < .25) giro *= Math.exp(-dt * .9);
    const s = lim(prog, 0, areas.length - 1), s0 = Math.floor(s), s1 = Math.min(areas.length - 1, s0 + 1), f = passo(.12, .88, s - s0), bal = parado ? 0 : 1;
    const A0 = DIA[s0], A1 = DIA[s1], v3 = (u, k) => u.value.set(mix(A0[k][0], A1[k][0], f), mix(A0[k][1], A1[k][1], f), mix(A0[k][2], A1[k][2], f));
    v3(U.cA, 0); v3(U.cB, 1); v3(U.cM, 2); v3(U.cH, 3); v3(U.cS, 4); U.uLuz.value = mix(A0[5], A1[5], f); U.uSol.value = mix(A0[6], A1[6], f); U.uT.value = tempo;
    const luz = mix(A0[7], A1[7], f); sol.intensity = 2.5 * luz; cena.environmentIntensity = .62 * luz;
    for (let i = 0; i < pecas.length; i++) {
      const p = pecas[i]; if (!p) continue; lugar(i, s0, a); lugar(i, s1, b);
      const e0 = 1 - Math.pow(1 - lim(entrada * 1.5 - i * .07), 3), x = mix(a.x, b.x, f), y = mix(a.y, b.y, f) - (1 - e0) * 2.2, e = Math.max(.001, mix(a.e, b.e, f) * e0), z = mix(a.z, b.z, f), calma = 1 - .6 * mix(a.c, b.c, f); // na mesa posta as peças balançam menos, para não se encostar
      p.g.position.set(x, y + Math.sin(tempo * 1.25 + i * 1.7) * .09 * bal * e * calma, z); p.g.scale.setScalar(e);
      p.g.rotation.set(Math.sin(tempo * .8 + i) * .07 * bal, mix(a.g, b.g, f) + giro + Math.sin(tempo * .55 + i * 2) * .32 * bal * calma + (f > 0 && f < 1 ? Math.sin(f * Math.PI) * .9 : 0), Math.sin(tempo * .6 + i * 3) * .05 * bal * calma + mix(a.t, b.t, f));
      p.g.visible = Math.abs(x) < altura() * cam.aspect / 2 + 2.4 * e && e > .01;
      if (i === 5) { for (const [u, k] of BRASA) u.value = .95 + Math.sin(tempo * 2.1 + k * 1.3) * .32 * bal; const fa = p.g.getObjectByName('fagulhas'), q2 = fa.geometry.attributes.position; if (p.g.visible && bal) { for (let j = 0; j < q2.count; j++) { let yy = q2.getY(j) + dt * (.35 + (j % 5) * .12); if (yy > 2.6) yy = -1.4; q2.setY(j, yy); q2.setX(j, q2.getX(j) + Math.sin(tempo * 2 + j) * dt * .09); } q2.needsUpdate = true; } }
    }
    letra.forEach((q, i) => { const d = s - i, al = passo(.62, .12, Math.abs(d)) * comLetra; q.visible = al > .01 && !!retLetra; if (!q.visible) return; q.u.uA.value = al; q.u.uNo.value = U.uLuz.value; const w = q.razao, m = BORDA / w.W * retLetra.w, n = BORDA / w.H * retLetra.h; por(q, retLetra.x - m, retLetra.y - n - d * 40, retLetra.w + m * 2, retLetra.h + n * 2); q.u.uB.value.set(w.W, w.H); });
    if (fg) { const al = lim(s - 7.1); fg.visible = al > 0; const H = altura() * 1.58; fg.material.uniforms.uT.value = tempo; fg.material.uniforms.uA.value = al; fg.material.uniforms.uP.value = 9 * dpr; fg.material.uniforms.uL.value.set(H * cam.aspect * .95, H * .24, H * .3, H * .17); }
    if (op.foto === 1) { r.setRenderTarget(null); r.render(cena, cam); return; }
    r.setRenderTarget(rtMar); r.render(cMar, reta); r.setRenderTarget(rtTudo); r.render(cena, cam); r.setRenderTarget(null); r.render(cFim, reta);
  };
  // Se o celular não dá conta, baixa a resolução antes de deixar travar.
  const laco = t => {
    if (!vivo) return; id = requestAnimationFrame(laco); const bruto = (t - t0) / 1000; t0 = t; if (bruto > .3) return;
    if (++quadros > 20) { lentos = lentos * .92 + (bruto > .027 ? .08 : 0); if (lentos > .6 && dpr > .8) { dpr = Math.max(.75, dpr * .8); lentos = 0; quadros = 0; medir(); vidros.forEach(q => q.v && por(q, q.v.x, q.v.y, q.v.w, q.v.h)); } }
    quadro(Math.min(.05, bruto));
  };
  const api = {
    areas(x) { areas = x; medir(); if (parado && pecas.length) quadro(0); },
    ir(x) { alvo = x; if (parado && areas) quadro(0); },
    girar(d) { giro += d; vel = lim(d * 40, -7, 7); if (parado) quadro(0); },
    ligar() { if (parado || id) return; vivo = true; t0 = performance.now(); id = requestAnimationFrame(laco); },
    desligar() { vivo = false; cancelAnimationFrame(id); id = 0; },
    foto(s, t = 3) { entrada = 1; prog = alvo = s; tempo = t; quadro(0); },
    // Letras de vidro de cada tela, e o retângulo da página onde elas ficam.
    letras(textos, fonte, ret) { retLetra = ret; textos.forEach((t, i) => { const tex = letras(t, fonte, ret.h / ret.w), q = letra[i] || (letra[i] = caixa(LETRA, cena, -10, { tL: { value: null }, tF: { value: rtMar.texture }, uNo: { value: 0 } })); q.u.tL.value = tex; q.razao = tex.userData; }); },
    lugarLetras(ret) { retLetra = ret; }, mostrarLetras(v) { comLetra = v ? 1 : 0; },
    // Painéis de vidro: [{x,y,w,h,raio,cor:[r,g,b,a],lod}]
    vidros(lista) { lista.forEach((v, i) => { const q = vidros[i] || (vidros[i] = caixa(VIDRO, cFim, 10 + i, { tF: { value: rtTudo.texture }, uRaio: { value: 20 }, uLod: { value: 4 }, uCor: { value: new Vector4() } })); q.v = v; q.visible = true; por(q, v.x, v.y, v.w, v.h); q.u.uRaio.value = Math.min(v.raio, v.h / 2, v.w / 2); q.u.uCor.value.set(...v.cor); q.u.uLod.value = (v.lod || 3) + Math.log2(dpr); }); for (let i = lista.length; i < vidros.length; i++) vidros[i].visible = false; if (parado && areas) quadro(0); },
    forca(v) { vidros.forEach(q => q.u.uA.value = v); if (vidros[0]) vidros[0].visible = v > .01; if (parado && areas) quadro(0); },
    render: r, info: () => ({ tri: r.info.render.triangles, dpr, erro: r.getContext().getError() }), horizonte(y) { U.uHz.value = y; }, fundo(v) { fundo.visible = v; },
    // Monta uma peça por vez para a página não congelar enquanto carrega.
    async montar() { dpr = dprMax(); for (let i = 0; i < FAZ.length; i++) { montar(i); await new Promise(z => setTimeout(z)); } semente = 77; fg = fogos(); cena.add(fg); if (r.compileAsync) { pecas.forEach(p => p.g.visible = true); await r.compileAsync(cena, cam); } },
  };
  return api;
}
window.Cena3D = { criar };
