import * as T from 'three';
import { CHARACTER_THEMES, type CharacterId, type CharacterThemeData } from './themes';

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const rnd = (a = 1, b?: number) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const damp = (c: number, t: number, k: number) => c + (t - c) * k;
export const NO_RAY = () => {};

/* ============================== TEXTURES ============================== */
export function canvasTex(
  w: number,
  h: number,
  fn: (x: CanvasRenderingContext2D, w: number, h: number) => void,
  srgb = true,
) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  if (x) fn(x, w, h);
  const t = new T.CanvasTexture(c);
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function noiseOn(x: CanvasRenderingContext2D, w: number, h: number, n: number, a: number) {
  for (let i = 0; i < n; i++) {
    x.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},${a * Math.random()})`;
    x.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
  }
}

export function fabricTex(hex: string, stripe: string | null = null) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = hex;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 3) {
      x.fillStyle = `rgba(0,0,0,${0.05 + 0.04 * Math.sin(i)})`;
      x.fillRect(i, 0, 1, h);
      x.fillStyle = 'rgba(255,255,255,.03)';
      x.fillRect(0, i, w, 1);
    }
    if (stripe) {
      for (let i = 0; i < w; i += 42) {
        x.fillStyle = stripe;
        x.fillRect(i, 0, 3, h);
      }
    }
    x.strokeStyle = 'rgba(0,0,0,.22)';
    x.setLineDash([4, 3]);
    x.beginPath();
    x.moveTo(0, 64);
    x.lineTo(w, 64);
    x.moveTo(0, 192);
    x.lineTo(w, 192);
    x.stroke();
    noiseOn(x, w, h, 900, 0.05);
  });
}

let cachedFBump: T.CanvasTexture | null = null;
export function getFBump() {
  if (!cachedFBump) {
    cachedFBump = canvasTex(
      256,
      256,
      (x, w, h) => {
        x.fillStyle = '#808080';
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < w; i += 3) {
          x.fillStyle = `rgba(255,255,255,${0.12 + 0.1 * Math.sin(i * 2)})`;
          x.fillRect(i, 0, 1, h);
          x.fillStyle = 'rgba(0,0,0,.12)';
          x.fillRect(0, i, w, 1);
        }
        x.strokeStyle = '#fff';
        x.setLineDash([4, 3]);
        x.beginPath();
        x.moveTo(0, 64);
        x.lineTo(w, 64);
        x.moveTo(0, 192);
        x.lineTo(w, 192);
        x.stroke();
        noiseOn(x, w, h, 1400, 0.15);
      },
      false,
    );
  }
  return cachedFBump;
}

export function stripeTex(a: string, b: string, n = 8) {
  return canvasTex(128, 128, (x, w, h) => {
    const s = h / n;
    for (let i = 0; i < n; i++) {
      x.fillStyle = i % 2 ? a : b;
      x.fillRect(0, i * s, w, s);
    }
    noiseOn(x, w, h, 400, 0.06);
  });
}

function webDraw(x: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number, line: string, bg: string) {
  x.fillStyle = bg;
  x.fillRect(0, 0, w, h);
  x.strokeStyle = line;
  x.lineWidth = 2.2;
  for (let a = 0; a < 16; a++) {
    const an = (a / 16) * Math.PI * 2;
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx + Math.cos(an) * w, cy + Math.sin(an) * w);
    x.stroke();
  }
  for (let r = 14; r < w; r += 16) {
    x.beginPath();
    for (let a = 0; a <= 16; a++) {
      const an = (a / 16) * Math.PI * 2;
      const rr = r * (1 + 0.06 * Math.sin(an * 8));
      const px = cx + Math.cos(an) * rr;
      const py = cy + Math.sin(an) * rr;
      if (a === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();
  }
}

export function webSuitTex() {
  return canvasTex(512, 512, (x, w, h) => {
    webDraw(x, w, h, 0, h * 0.28, 'rgba(20,4,4,.85)', '#c11f24');
    webDraw(x, w, h, w, h * 0.28, 'rgba(20,4,4,.85)', 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'destination-over';
    x.fillStyle = '#c11f24';
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over';
    noiseOn(x, w, h, 1200, 0.05);
  });
}

export function webBumpTex() {
  return canvasTex(
    512,
    512,
    (x, w, h) => {
      webDraw(x, w, h, 0, h * 0.28, '#ffffff', '#000000');
      webDraw(x, w, h, w, h * 0.28, '#ffffff', 'rgba(0,0,0,0)');
    },
    false,
  );
}

export function maskWebTex() {
  return canvasTex(512, 512, (x, w, h) => {
    webDraw(x, w, h, w * 0.25, h * 0.46, 'rgba(15,3,3,.9)', '#c11f24');
    noiseOn(x, w, h, 900, 0.05);
  });
}

export function emblemTex(kind: 'S' | 'bat' | 'spider') {
  return canvasTex(256, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    if (kind === 'S') {
      x.fillStyle = '#ffd23d';
      x.beginPath();
      x.moveTo(128, 18);
      x.lineTo(238, 70);
      x.lineTo(196, 210);
      x.lineTo(128, 240);
      x.lineTo(60, 210);
      x.lineTo(18, 70);
      x.closePath();
      x.fill();
      x.strokeStyle = '#c11f24';
      x.lineWidth = 10;
      x.stroke();
      x.fillStyle = '#c11f24';
      x.font = '900 150px Georgia';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('S', 128, 132);
    }
    if (kind === 'bat') {
      x.fillStyle = '#0a0c10';
      x.beginPath();
      x.moveTo(128, 96);
      x.bezierCurveTo(150, 60, 168, 66, 176, 84);
      x.lineTo(184, 64);
      x.lineTo(196, 86);
      x.bezierCurveTo(226, 86, 244, 104, 246, 128);
      x.bezierCurveTo(216, 118, 196, 126, 188, 150);
      x.bezierCurveTo(170, 132, 150, 140, 128, 176);
      x.bezierCurveTo(106, 140, 86, 132, 68, 150);
      x.bezierCurveTo(60, 126, 40, 118, 10, 128);
      x.bezierCurveTo(12, 104, 30, 86, 60, 86);
      x.lineTo(72, 64);
      x.lineTo(80, 84);
      x.bezierCurveTo(88, 66, 106, 60, 128, 96);
      x.closePath();
      x.fill();
    }
    if (kind === 'spider') {
      x.fillStyle = '#0d0d12';
      x.beginPath();
      x.ellipse(128, 128, 26, 44, 0, 0, 7);
      x.fill();
      x.beginPath();
      x.ellipse(128, 76, 14, 16, 0, 0, 7);
      x.fill();
      x.strokeStyle = '#0d0d12';
      x.lineWidth = 8;
      x.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const y = 96 + i * 22;
        x.beginPath();
        x.moveTo(104, y);
        x.quadraticCurveTo(50, y - 26, 26, y + 18);
        x.moveTo(152, y);
        x.quadraticCurveTo(206, y - 26, 230, y + 18);
        x.stroke();
      }
    }
  });
}

export const scarfTex = () => stripeTex('#a51f1f', '#e8b34b', 8);

export function keysTex() {
  return canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = 'rgba(2,20,10,.9)';
    x.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 12; c++) {
        x.fillStyle = Math.random() > 0.8 ? '#39ff88' : 'rgba(57,255,136,.35)';
        x.fillRect(6 + c * 21, 8 + r * 30, 16, 20);
      }
    }
    x.fillStyle = 'rgba(57,255,136,.5)';
    for (let i = 0; i < h; i += 4) x.fillRect(0, i, w, 1);
  });
}

let cachedGlow: T.CanvasTexture | null = null;
export function getGlowTex() {
  if (!cachedGlow) {
    cachedGlow = canvasTex(128, 128, (x, w, h) => {
      const g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,255,255,.45)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
    });
  }
  return cachedGlow;
}

export function compassTex() {
  return canvasTex(128, 128, (x) => {
    x.fillStyle = '#e8dcc0';
    x.beginPath();
    x.arc(64, 64, 62, 0, 7);
    x.fill();
    x.strokeStyle = '#5a4a2a';
    x.lineWidth = 3;
    x.stroke();
    x.fillStyle = '#5a4a2a';
    x.font = '700 20px Georgia';
    x.textAlign = 'center';
    x.fillText('N', 64, 26);
    x.fillText('S', 64, 116);
    x.fillText('E', 110, 72);
    x.fillText('W', 20, 72);
    x.strokeStyle = '#a51f1f';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(64, 64);
    x.lineTo(88, 38);
    x.stroke();
    x.strokeStyle = '#2a2a3a';
    x.beginPath();
    x.moveTo(64, 64);
    x.lineTo(44, 92);
    x.stroke();
  });
}

export function watchTex() {
  return canvasTex(64, 64, (x) => {
    x.fillStyle = '#f5efdd';
    x.beginPath();
    x.arc(32, 32, 30, 0, 7);
    x.fill();
    x.strokeStyle = '#3a3020';
    x.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      x.beginPath();
      x.moveTo(32 + Math.cos(a) * 24, 32 + Math.sin(a) * 24);
      x.lineTo(32 + Math.cos(a) * 28, 32 + Math.sin(a) * 28);
      x.stroke();
    }
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(32, 32);
    x.lineTo(32, 12);
    x.moveTo(32, 32);
    x.lineTo(46, 38);
    x.stroke();
  });
}

export function patchTex(txt: string, bg: string, fg: string, fs = 24) {
  return canvasTex(128, 64, (x, w, h) => {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = fg;
    x.lineWidth = 3;
    x.strokeRect(4, 4, w - 8, h - 8);
    x.fillStyle = fg;
    x.font = `700 ${fs}px sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(txt, w / 2, h / 2 + 1);
  });
}

export function scallopTex() {
  return canvasTex(
    128,
    256,
    (x, w, h) => {
      x.fillStyle = '#fff';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#000';
      for (let i = 0; i < 4; i++) {
        x.beginPath();
        x.arc(i * 32 + 16, h, 17, Math.PI, 0);
        x.fill();
      }
    },
    false,
  );
}

/* ============================== GEOMETRY HELPERS ============================== */
const geoCache: Record<string, T.BufferGeometry> = {};
function cg(key: string, fn: () => T.BufferGeometry) {
  if (!geoCache[key]) geoCache[key] = fn();
  return geoCache[key];
}

export const SPH = () => cg('sph', () => new T.SphereGeometry(1, 36, 24));
export const SPHL = () => cg('sphl', () => new T.SphereGeometry(1, 18, 12));
export const BOX = () => cg('box', () => new T.BoxGeometry(1, 1, 1));
export const CYL = () => cg('cyl', () => new T.CylinderGeometry(1, 1, 1, 24));
export const CONE = () => cg('cone', () => new T.ConeGeometry(1, 1, 20));
export const PLN = () => cg('pln', () => new T.PlaneGeometry(1, 1));
export const CIR = () => cg('cir', () => new T.CircleGeometry(1, 28));
export const capGeo = (r: number, l: number) =>
  cg(`c${r.toFixed(3)}_${l.toFixed(3)}`, () => new T.CapsuleGeometry(r, Math.max(0.01, l - 2 * r), 4, 14));
export const torGeo = (R: number, t: number, arc = Math.PI * 2) =>
  cg(`t${R.toFixed(3)}_${t.toFixed(3)}_${arc.toFixed(2)}`, () => new T.TorusGeometry(R, t, 12, 40, arc));
export const latheGeo = (pts: [number, number][], seg = 40, ps = 0, pl = Math.PI * 2) =>
  new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), seg, ps, pl);

export const std = (c: number | T.Color, r = 0.6, m = 0, o: T.MeshStandardMaterialParameters = {}) =>
  new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: 0.6, ...o });

export const fab = (c: string, stripe: string | null = null, o: T.MeshStandardMaterialParameters = {}) =>
  std(0xffffff, 0.82, 0, { map: fabricTex(c, stripe), bumpMap: getFBump(), bumpScale: 0.012, ...o });

export function mesh(
  g: T.BufferGeometry,
  m: T.Material,
  parent: T.Object3D,
  p?: [number, number, number],
  s?: [number, number, number],
  r?: [number, number, number],
) {
  const ms = new T.Mesh(g, m);
  if (p) ms.position.set(p[0], p[1], p[2]);
  if (s) ms.scale.set(s[0], s[1], s[2]);
  if (r) ms.rotation.set(r[0], r[1], r[2]);
  ms.castShadow = true;
  parent.add(ms);
  return ms;
}

export function displace(geo: T.BufferGeometry, amt: number, f = 6) {
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const d = Math.sin(x * f + y * f * 1.3) * Math.cos(z * f * 0.8 + y * f) * amt;
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d);
  }
  geo.computeVertexNormals();
  return geo;
}

export function sprite(color: number | T.Color, scale: number, parent: T.Object3D, p?: [number, number, number], op = 0.5) {
  const m = new T.SpriteMaterial({
    map: getGlowTex(),
    color,
    transparent: true,
    opacity: op,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const s = new T.Sprite(m);
  s.scale.setScalar(scale);
  if (p) s.position.set(p[0], p[1], p[2]);
  parent.add(s);
  return s;
}

export function tube(pts: [number, number, number][], r: number, mat: T.Material, parent: T.Object3D, seg = 24) {
  const curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], p[1], p[2])));
  const g = new T.TubeGeometry(curve, seg, r, 8);
  const ms = new T.Mesh(g, mat);
  ms.castShadow = true;
  parent.add(ms);
  return ms;
}

/* ============================== RIG ============================== */
export const JKEYS = [
  'pv', 'sp', 'ch', 'nk', 'hd',
  'sL', 'sR', 'eL', 'eR', 'wL', 'wR',
  'hL', 'hR', 'kL', 'kR', 'aL', 'aR',
] as const;

export type PoseState = Partial<Record<(typeof JKEYS)[number], [number, number, number]>> & {
  pvY?: number;
  rootY?: number;
  rootRY?: number;
  ex?: number;
  ey?: number;
  lift?: number;
};

export interface RigSpec {
  sw: number;
  cw: number;
  ww: number;
  hw: number;
  ua: number;
  fa: number;
  ar: number;
  tl: number;
  sl: number;
  tr: number;
  sr: number;
  hr: number;
}

export class Rig {
  s: RigSpec;
  root: T.Group;
  inner: T.Group;
  dim: { hipY: number };
  j: Record<string, T.Group>;
  rest: Record<string, [number, number, number]>;
  cur: Record<string, [number, number, number]>;
  curPvY = 0;
  curRootY = 0;
  curRootRY = 0;
  curEX = 0;
  curEY = 0;
  blinkT = rnd(2, 4);
  eyeL: T.Group | null = null;
  eyeR: T.Group | null = null;
  noBlink = false;

  constructor(s: RigSpec) {
    this.s = s;
    this.root = new T.Group();
    this.inner = new T.Group();
    this.root.add(this.inner);
    const hipY = s.tl + s.sl + 0.075;
    this.dim = { hipY };
    const J: Record<string, T.Group> = (this.j = {});
    J.pv = new T.Group();
    J.pv.position.y = hipY;
    this.inner.add(J.pv);
    J.sp = new T.Group();
    J.sp.position.y = 0.14;
    J.pv.add(J.sp);
    J.ch = new T.Group();
    J.ch.position.y = 0.24;
    J.sp.add(J.ch);
    J.nk = new T.Group();
    J.nk.position.set(0, 0.2, 0.01);
    J.ch.add(J.nk);
    J.hd = new T.Group();
    J.hd.position.set(0, 0.075, 0.01);
    J.nk.add(J.hd);
    for (const side of ['L', 'R'] as const) {
      const sg = side === 'L' ? 1 : -1;
      J['s' + side] = new T.Group();
      J['s' + side].position.set((sg * s.sw) / 2, 0.155, 0);
      J.ch.add(J['s' + side]);
      J['e' + side] = new T.Group();
      J['e' + side].position.y = -s.ua;
      J['s' + side].add(J['e' + side]);
      J['w' + side] = new T.Group();
      J['w' + side].position.y = -s.fa;
      J['e' + side].add(J['w' + side]);
      J['h' + side] = new T.Group();
      J['h' + side].position.set((sg * s.hw) / 2, -0.03, 0);
      J.pv.add(J['h' + side]);
      J['k' + side] = new T.Group();
      J['k' + side].position.y = -s.tl;
      J['h' + side].add(J['k' + side]);
      J['a' + side] = new T.Group();
      J['a' + side].position.y = -s.sl;
      J['k' + side].add(J['a' + side]);
    }
    this.rest = {
      sL: [0.04, 0, 0.1],
      sR: [0.04, 0, -0.1],
      eL: [0.14, 0, 0.02],
      eR: [0.14, 0, -0.02],
      kL: [0.04, 0, 0],
      kR: [0.04, 0, 0],
      aL: [-0.04, 0, 0],
      aR: [-0.04, 0, 0],
      hL: [0, 0, 0.02],
      hR: [0, 0, -0.02],
    };
    this.cur = {};
    JKEYS.forEach((k) => (this.cur[k] = [...(this.rest[k] || [0, 0, 0])]));
  }

  apply(p: PoseState, dt: number, t: number) {
    const k = 1 - Math.exp(-dt * 8);
    for (const key of JKEYS) {
      const tgt = p[key] || this.rest[key] || [0, 0, 0];
      const c = this.cur[key];
      const j = this.j[key];
      c[0] = damp(c[0], tgt[0], k);
      c[1] = damp(c[1], tgt[1], k);
      c[2] = damp(c[2], tgt[2], k);
      j.rotation.set(c[0], c[1], c[2]);
    }
    this.j.ch.rotation.x += Math.sin(t * 1.5) * 0.018;
    this.j.sL.rotation.z += Math.sin(t * 1.5) * 0.012;
    this.j.sR.rotation.z -= Math.sin(t * 1.5) * 0.012;
    this.curPvY = damp(this.curPvY, p.pvY || 0, k);
    this.j.pv.position.y = this.dim.hipY + this.curPvY;
    this.curRootY = damp(this.curRootY, p.rootY || 0, k);
    this.inner.position.y = this.curRootY;
    this.curRootRY = damp(this.curRootRY, p.rootRY || 0, k);
    this.inner.rotation.y = this.curRootRY;
    this.curEX = damp(this.curEX, p.ex || 0, k);
    this.curEY = damp(this.curEY, p.ey || 0, k);
    if (this.eyeL && this.eyeR) {
      this.eyeL.rotation.x = this.curEX;
      this.eyeL.rotation.y = this.curEY;
      this.eyeR.rotation.x = this.curEX;
      this.eyeR.rotation.y = this.curEY;
    }
    this.blinkT -= dt;
    if (this.blinkT < -0.14) this.blinkT = rnd(2.2, 5.2);
    if (this.eyeL && this.eyeR && !this.noBlink) {
      let bs = 1;
      if (this.blinkT < 0) bs = 1 - 0.94 * Math.abs(Math.sin((Math.PI * -this.blinkT) / 0.14));
      this.eyeL.scale.y = bs;
      this.eyeR.scale.y = bs;
    }
  }
}

/* ============================== BODY PARTS ============================== */
export function sculptHeadGeo(o: { jaw?: number; chin?: number; brow?: number; cheek?: number }) {
  const g = new T.SphereGeometry(1, 44, 30);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    let y = p.getY(i);
    let z = p.getZ(i);
    if (y < 0) {
      const k = -y;
      x *= 1 - (o.jaw || 0.3) * k * 0.5;
      z *= 1 - (o.jaw || 0.3) * k * 0.15;
      if (z > 0) z += (o.chin || 0.2) * k * k * 0.4;
    }
    if (y > 0.05 && y < 0.5 && z > 0.35) {
      z += (o.brow || 0.2) * 0.09 * (1 - Math.abs(y - 0.27) / 0.23) * z;
    }
    if (y > -0.35 && y < 0.15 && Math.abs(x) > 0.55 && z > 0.1) {
      x *= 1 + (o.cheek || 0.2) * 0.11;
    }
    if (z < -0.55) z *= 0.96;
    if (y > 0.6) y = 0.6 + (y - 0.6) * 0.9;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

export function makeEyes(rig: Rig, o: { fw?: number; eyeZ?: number; slit?: boolean; iris?: number; glow?: boolean; liner?: boolean }) {
  const fw = o.fw || 1;
  const ez = o.eyeZ || 0.082;
  const mk = (sg: number) => {
    const g = new T.Group();
    g.position.set(sg * 0.037 * fw, 0.112, ez);
    rig.j.hd.add(g);
    if (o.slit) {
      const m = mesh(SPHL(), std(0xf5f7ff, 0.2, 0, { emissive: 0xdfe8ff, emissiveIntensity: 0.7 }), g, [0, 0, 0.004], [0.017, 0.007, 0.008], [0, 0, sg * -0.18]);
      m.castShadow = false;
      return g;
    }
    const w = mesh(SPHL(), std(0xf8f4ec, 0.25), g, [0, 0, 0], [0.0195, 0.0195, 0.016]);
    w.castShadow = false;
    const ir = mesh(
      CIR(),
      std(o.iris || 0x4a3520, 0.3, 0, o.glow ? { emissive: o.iris, emissiveIntensity: 0.5 } : {}),
      g,
      [0, 0, 0.0148],
      [0.0095, 0.0095, 1],
    );
    ir.castShadow = false;
    const pu = mesh(CIR(), std(0x0a0a0c, 0.2), g, [0, 0, 0.0152], [0.0045, 0.0045, 1]);
    pu.castShadow = false;
    const gl = mesh(SPHL(), std(0xffffff, 0.1, 0, { emissive: 0xffffff, emissiveIntensity: 1 }), g, [0.004, 0.005, 0.0158], [0.0022, 0.0022, 0.0022]);
    gl.castShadow = false;
    if (o.liner) {
      const ln = mesh(torGeo(0.021, 0.0022), std(0x14100c, 0.5), g, [0, 0, 0.008], [1, 1, 0.5]);
      ln.castShadow = false;
    }
    return g;
  };
  rig.eyeL = mk(1);
  rig.eyeR = mk(-1);
}

export function makeHead(
  rig: Rig,
  o: {
    skin: T.Material;
    maskMat?: T.Material;
    cowlMat?: T.Material;
    fw?: number;
    jaw?: number;
    chin?: number;
    cheek?: number;
    brow?: number;
    iris?: number;
    glow?: boolean;
    liner?: boolean;
    slit?: boolean;
    lip?: number;
    style?: string;
    color?: number;
    angle?: number;
    stubble?: number;
    noEyes?: boolean;
    noBrows?: boolean;
    noNose?: boolean;
    noEars?: boolean;
    noMouth?: boolean;
    eyeZ?: number;
    noseZ?: number;
    mouthZ?: number;
    hair?: ((g: T.Group) => void) | null;
  },
) {
  const g = rig.j.hd;
  const fw = o.fw || 1;
  const skullGeo = sculptHeadGeo(o);
  const skull = new T.Mesh(skullGeo, o.maskMat || o.skin);
  skull.scale.set(0.096 * fw, 0.118, 0.102);
  skull.position.set(0, 0.1, 0.005);
  skull.castShadow = true;
  g.add(skull);

  if (o.cowlMat) {
    mesh(skullGeo, o.cowlMat, g, [0, 0.1, 0.005], [0.096 * fw * 1.07, 0.118 * 1.07, 0.102 * 1.07]);
    const win = new T.SphereGeometry(1, 32, 24, Math.PI / 2 - 0.62, 1.24, Math.PI * 0.34, Math.PI * 0.42);
    const patch = mesh(win, o.skin, g, [0, 0.1, 0.005], [0.096 * fw * 1.075, 0.118 * 1.075, 0.102 * 1.075]);
    patch.castShadow = false;
    for (const sg of [1, -1]) {
      mesh(CONE(), o.cowlMat, g, [sg * 0.052, 0.245, -0.01], [0.016, 0.075, 0.012], [0, 0, sg * -0.12]);
    }
  }
  if (!o.noEyes) makeEyes(rig, o);
  if (!o.noBrows) {
    for (const sg of [1, -1]) {
      const b = mesh(capGeo(0.006, 0.048), std(o.color || 0x2a1c10, 0.7), g, [sg * 0.037 * fw, 0.142, 0.088], [1, 1, 1], [0, 0, Math.PI / 2 + sg * (o.angle || 0.1)]);
      b.castShadow = false;
    }
  }
  if (!o.noNose) {
    const ng = new T.Group();
    ng.position.set(0, 0.092, o.noseZ || 0.096);
    g.add(ng);
    mesh(SPHL(), o.skin, ng, [0, 0.012, -0.004], [0.011, 0.024, 0.012]);
    mesh(SPHL(), o.skin, ng, [0, -0.008, 0.006], [0.013, 0.011, 0.013]);
    for (const sg of [1, -1]) mesh(SPHL(), o.skin, ng, [sg * 0.011, -0.012, 0.001], [0.006, 0.005, 0.007]);
  }
  if (!o.noEars) {
    for (const sg of [1, -1]) {
      const e = mesh(SPHL(), o.skin, g, [sg * 0.095 * fw, 0.098, 0.005], [0.012, 0.024, 0.017]);
      e.castShadow = false;
    }
  }
  if (!o.noMouth) {
    const mg = new T.Group();
    mg.position.set(0, 0.052, o.mouthZ || 0.086);
    g.add(mg);
    const lip = std(o.lip || 0x9a5a4a, 0.55);
    if (o.style === 'stern') {
      mesh(capGeo(0.004, 0.042), lip, mg, [0, 0, 0], [1, 1, 0.6], [0, 0, Math.PI / 2]);
    } else if (o.style === 'smirk') {
      mesh(capGeo(0.005, 0.044), lip, mg, [0, 0.002, 0], [1, 1, 0.6], [0, 0, Math.PI / 2 - 0.14]);
      mesh(capGeo(0.006, 0.036), lip, mg, [0.002, -0.009, -0.001], [1, 1, 0.6], [0, 0, Math.PI / 2 - 0.1]);
    } else if (o.style === 'grin') {
      mesh(capGeo(0.005, 0.05), lip, mg, [0, 0.002, 0], [1, 1, 0.6], [0, 0, Math.PI / 2]);
      mesh(capGeo(0.007, 0.04), lip, mg, [0, -0.011, -0.001], [1, 1, 0.6], [0, 0, Math.PI / 2]);
      const th = mesh(BOX(), std(0xf5f0e5, 0.3), mg, [0, -0.004, 0.002], [0.036, 0.006, 0.004]);
      th.castShadow = false;
    } else {
      mesh(capGeo(0.005, 0.042), lip, mg, [0, 0.002, 0], [1, 1, 0.6], [0, 0, Math.PI / 2]);
      mesh(capGeo(0.0065, 0.036), lip, mg, [0, -0.009, -0.001], [1, 1, 0.6], [0, 0, Math.PI / 2]);
    }
  }
  if (o.stubble) {
    const st = mesh(
      new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.4),
      std(0x1a120a, 0.95, 0, { transparent: true, opacity: o.stubble }),
      g,
      [0, 0.1, 0.008],
      [0.097 * fw, 0.119, 0.104],
    );
    st.castShadow = false;
  }
  if (o.hair) o.hair(g);
  return skull;
}

export function hairCap(g: T.Group, color: number, o: { depth?: number; noise?: number; nf?: number; rough?: number; sheen?: boolean; lift?: number; back?: number; fw?: number; tilt?: number } = {}) {
  const geo = new T.SphereGeometry(1, 32, 22, 0, Math.PI * 2, 0, Math.PI * (o.depth || 0.55));
  if (o.noise) displace(geo, o.noise, o.nf || 9);
  return mesh(
    geo,
    std(color, o.rough ?? 0.62, 0, o.sheen ? { envMapIntensity: 1.1 } : {}),
    g,
    [0, 0.105 + (o.lift || 0), 0.002 + (o.back || 0)],
    [0.101 * (o.fw || 1), 0.122, 0.106],
    [o.tilt || 0, 0, 0],
  );
}

export function makeHand(wrist: T.Object3D, mat: T.Material, o: { fm?: T.Material; curl?: number; side: 'L' | 'R' }) {
  const g = new T.Group();
  wrist.add(g);
  const fm = o.fm || mat;
  mesh(capGeo(0.034, 0.1), mat, g, [0, -0.05, 0], [1, 1, 0.55]);
  const fingers: T.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const f = new T.Group();
    f.position.set(-0.0255 + i * 0.017, -0.098, 0.002);
    g.add(f);
    mesh(capGeo(0.0095, 0.055), fm, f, [0, -0.024, 0]);
    f.rotation.x = (o.curl ?? 0.35) + i * 0.04;
    fingers.push(f);
  }
  const th = new T.Group();
  th.position.set((o.side === 'L' ? 1 : -1) * 0.04, -0.055, 0.012);
  g.add(th);
  mesh(capGeo(0.0105, 0.045), fm, th, [0, -0.018, 0]);
  th.rotation.z = (o.side === 'L' ? 1 : -1) * 0.85;
  th.rotation.x = 0.3;
  return { g, fingers };
}

export function makeShoe(
  ankle: T.Object3D,
  o: { color: number; sole?: number; len?: number; metal?: number; bootH?: number; shaftR?: number; cuff?: number; laces?: number; stripe?: number },
) {
  const g = new T.Group();
  ankle.add(g);
  const len = o.len || 0.25;
  const M = std(o.color, 0.45, o.metal || 0);
  const S = std(o.sole || 0x1a1512, 0.8);
  mesh(BOX(), S, g, [0, -0.028, 0.045], [0.105, 0.034, len]);
  mesh(SPH(), M, g, [0, 0.008, 0.02], [0.052, 0.05, len * 0.42]);
  mesh(SPH(), M, g, [0, -0.006, 0.045 + len * 0.33], [0.047, 0.034, 0.06]);
  if (o.bootH) {
    const sr2 = o.shaftR || 0.068;
    mesh(CYL(), M, g, [0, o.bootH / 2 + 0.015, -0.012], [sr2, o.bootH, sr2]);
    mesh(torGeo(sr2 + 0.001, 0.012), std(o.cuff || o.color, 0.7), g, [0, o.bootH + 0.015, -0.012], [1, 1, 1], [Math.PI / 2, 0, 0]);
  }
  if (o.laces) {
    for (let i = 0; i < 3; i++) mesh(BOX(), std(o.laces, 0.6), g, [0, 0.035 - i * 0.008, 0.05 + i * 0.03], [0.05, 0.006, 0.008]);
  }
  if (o.stripe) mesh(BOX(), std(o.stripe, 0.5), g, [0, -0.014, 0.045], [0.107, 0.012, len * 0.9]);
  return g;
}

export const limbSeg = (joint: T.Object3D, len: number, r: number, mat: T.Material) =>
  mesh(capGeo(r, len), mat, joint, [0, -len / 2, 0]);

export class Cloth {
  w: number;
  h: number;
  base: Float32Array;
  mesh: T.Mesh;
  o: { pos?: [number, number, number]; rot?: [number, number, number]; amp?: number; bow?: number };

  constructor(
    parent: T.Object3D,
    w: number,
    h: number,
    sw: number,
    sh: number,
    mat: T.Material,
    o: { pos?: [number, number, number]; rot?: [number, number, number]; amp?: number; bow?: number } = {},
  ) {
    this.w = w;
    this.h = h;
    const geo = new T.PlaneGeometry(w, h, sw, sh);
    geo.translate(0, -h / 2, 0);
    this.base = (geo.attributes.position.array as Float32Array).slice();
    this.mesh = new T.Mesh(geo, mat);
    this.mesh.position.set(...(o.pos || [0, 0, 0]));
    this.mesh.rotation.set(...(o.rot || [0, 0, 0]));
    parent.add(this.mesh);
    this.o = o;
  }

  update(t: number, wind: number, lift = 0) {
    const p = this.mesh.geometry.attributes.position;
    const b = this.base;
    const amp = (this.o.amp || 0.06) + wind * 0.1 + lift * 0.22;
    for (let i = 0; i < p.count; i++) {
      const x = b[i * 3];
      const y = b[i * 3 + 1];
      const drop = clamp(-y / this.h, 0, 1);
      const d = Math.pow(drop, 1.35);
      const z =
        (Math.sin(t * 1.7 + x * 3.2 + y * 2.1) * 0.55 + Math.sin(t * 2.7 + y * 4.2 + x) * 0.3) * amp * d +
        lift * d * d * 0.45 +
        (this.o.bow || 0) * d;
      p.setXYZ(i, x + Math.sin(t * 1.1 + y * 3) * 0.045 * drop * wind, y, z);
    }
    p.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}

export class Particles {
  n: number;
  mode: string;
  box: [number, number, number];
  seed: Float32Array;
  mat: T.PointsMaterial;
  pts: T.Points;
  geo: T.BufferGeometry;

  constructor(parent: T.Object3D, o: { count?: number; mode: string; box?: [number, number, number]; color: number; size?: number; opacity?: number; density?: number }) {
    this.n = o.count || 320;
    this.mode = o.mode;
    this.box = o.box || [3.2, 3.2, 3.2];
    const pos = new Float32Array(this.n * 3);
    this.seed = new Float32Array(this.n);
    for (let i = 0; i < this.n; i++) {
      pos[i * 3] = rnd(-this.box[0], this.box[0]);
      pos[i * 3 + 1] = rnd(0, this.box[1]);
      pos[i * 3 + 2] = rnd(-this.box[2], this.box[2]);
      this.seed[i] = rnd(100);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    this.mat = new T.PointsMaterial({
      color: o.color,
      size: o.size || 0.05,
      map: getGlowTex(),
      transparent: true,
      opacity: o.opacity || 0.8,
      blending: T.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.mat.toneMapped = false;
    this.pts = new T.Points(geo, this.mat);
    this.pts.raycast = NO_RAY;
    parent.add(this.pts);
    this.geo = geo;
    this.geo.setDrawRange(0, Math.floor(this.n * clamp(o.density ?? 0.7, 0, 1)));
  }

  update(dt: number, t: number) {
    const p = this.geo.attributes.position;
    const n = this.geo.drawRange.count;
    for (let i = 0; i < n; i++) {
      let x = p.getX(i);
      let y = p.getY(i);
      let z = p.getZ(i);
      const s = this.seed[i];
      if (this.mode === 'rain') {
        y -= dt * (5 + (s % 2));
        x += dt * 0.4;
      } else if (this.mode === 'ember') {
        y += dt * (0.35 + (s % 1) * 0.4);
        x += Math.sin(t * 2 + s) * dt * 0.3;
      } else if (this.mode === 'spore') {
        y += dt * 0.12;
        x += Math.sin(t * 0.6 + s) * dt * 0.25;
        z += Math.cos(t * 0.5 + s) * dt * 0.25;
      } else if (this.mode === 'data') {
        y += dt * (0.5 + (s % 1));
      } else if (this.mode === 'firefly') {
        x += Math.sin(t * 0.8 + s) * dt * 0.4;
        y += Math.cos(t * 0.6 + s * 2) * dt * 0.3;
        z += Math.cos(t * 0.7 + s) * dt * 0.4;
      } else {
        y += dt * 0.1;
        x += Math.sin(t * 0.5 + s) * dt * 0.12;
        z += Math.cos(t * 0.4 + s) * dt * 0.12;
      }
      if (y > this.box[1]) y = 0;
      if (y < 0) y = this.box[1];
      if (x > this.box[0]) x = -this.box[0];
      if (x < -this.box[0]) x = this.box[0];
      if (z > this.box[2]) z = -this.box[2];
      if (z < -this.box[2]) z = this.box[2];
      p.setXYZ(i, x, y, z);
    }
    p.needsUpdate = true;
  }
}

export interface BuiltCharacter {
  id: CharacterId;
  theme: CharacterThemeData;
  rig: Rig;
  root: T.Group;
  cloths: Cloth[];
  anim: 'a0' | 'a1' | 'a2';
  setAnim: (id: 'a0' | 'a1' | 'a2') => void;
  update: (dt: number, speed?: number, wind?: number) => void;
  pose: (t: number, anim: 'a0' | 'a1' | 'a2', lt: number) => PoseState;
  fx?: (t: number, dt: number, anim: 'a0' | 'a1' | 'a2', lt: number) => void;
}

export function baseChar(id: CharacterId, spec: RigSpec): BuiltCharacter {
  const rig = new Rig(spec);
  return {
    id,
    theme: CHARACTER_THEMES[id],
    rig,
    root: rig.root,
    cloths: [],
    anim: 'a0',
    setAnim: () => {},
    update: () => {},
    pose: () => ({}),
  };
}

export function finalize(char: BuiltCharacter): BuiltCharacter {
  let t = rnd(10);
  let animT = t;
  char.anim = 'a0';
  char.setAnim = (id) => {
    char.anim = id;
    animT = t;
  };
  char.update = (dt, speed = 1, wind = 0.5) => {
    t += dt * speed;
    const lt = t - animT;
    const p = char.pose(t, char.anim, lt) || {};
    char.rig.apply(p, dt, t);
    const lift = p.lift || 0;
    char.cloths.forEach((c) => c.update(t, wind, lift));
    if (char.fx) char.fx(t, dt, char.anim, lt);
  };
  return char;
}

export function torsoLathes(
  rig: Rig,
  profile: [number, number][],
  mat: T.Material,
  o: { seg?: number; ps?: number; pl?: number; fold?: number; ff?: number; y?: number; z?: number; parent?: T.Object3D } = {},
) {
  const geo = latheGeo(profile, o.seg || 40, o.ps || 0, o.pl || Math.PI * 2);
  if (o.fold) displace(geo, o.fold, o.ff || 7);
  return mesh(geo, mat, o.parent || rig.j.pv, [0, o.y || -0.06, 0], [1, 1, o.z || 0.68]);
}
