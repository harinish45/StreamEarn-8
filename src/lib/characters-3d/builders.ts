import * as T from 'three';
import type { CharacterId } from './themes';
import {
  BOX,
  CIR,
  CONE,
  CYL,
  Cloth,
  NO_RAY,
  PLN,
  SPH,
  SPHL,
  baseChar,
  clamp,
  compassTex,
  damp,
  displace,
  emblemTex,
  fab,
  fabricTex,
  finalize,
  getFBump,
  hairCap,
  keysTex,
  latheGeo,
  limbSeg,
  makeHand,
  makeHead,
  makeShoe,
  mesh,
  patchTex,
  rnd,
  scallopTex,
  scarfTex,
  sprite,
  std,
  stripeTex,
  torGeo,
  torsoLathes,
  tube,
  watchTex,
  webBumpTex,
  webSuitTex,
  maskWebTex,
  type BuiltCharacter,
} from './textures-and-rig';

/* ============================== 1 · ADRIAN VALE (Light) ============================== */
export function buildVale(): BuiltCharacter {
  const c = baseChar('light', { sw: 0.46, cw: 0.36, ww: 0.3, hw: 0.32, ua: 0.3, fa: 0.27, ar: 0.052, tl: 0.44, sl: 0.43, tr: 0.075, sr: 0.055, hr: 0.105 });
  const rig = c.rig;
  const J = rig.j;
  const skin = std(0xd9a583, 0.52, 0, { bumpMap: getFBump(), bumpScale: 0.004 });
  const suit = fab('#232a3a', 'rgba(255,255,255,.05)');
  const suitD = fab('#1b2130');
  const shirt = fab('#f2ede2');
  const silk = std(0x8e1f24, 0.35, 0, { map: fabricTex('#8e1f24', 'rgba(255,210,140,.14)') });
  const leather = std(0x2a1c12, 0.35, 0, { envMapIntensity: 0.9 });
  const gold = std(0xd8a84b, 0.25, 0.9);

  torsoLathes(rig, [[0.19, 0], [0.165, 0.16], [0.175, 0.3], [0.21, 0.46], [0.225, 0.56], [0.09, 0.62]], suit, { fold: 0.006, z: 0.66 });
  mesh(BOX(), shirt, J.ch, [0, 0.06, 0.15], [0.09, 0.2, 0.02], [0.12, 0, 0]);

  const tieShape = new T.Shape();
  tieShape.moveTo(0, 0);
  tieShape.lineTo(0.028, -0.05);
  tieShape.lineTo(0.02, -0.26);
  tieShape.lineTo(0, -0.3);
  tieShape.lineTo(-0.02, -0.26);
  tieShape.lineTo(-0.028, -0.05);
  tieShape.closePath();
  const tie = mesh(new T.ShapeGeometry(tieShape), silk, J.ch, [0, 0.13, 0.155], [1, 1, 1], [0.1, 0, 0]);
  tie.castShadow = false;
  mesh(BOX(), silk, J.ch, [0, 0.145, 0.155], [0.045, 0.035, 0.02]);

  for (const sg of [1, -1]) mesh(BOX(), suitD, J.ch, [sg * 0.075, 0.09, 0.15], [0.075, 0.24, 0.014], [0.1, sg * 0.28, sg * -0.18]);
  mesh(BOX(), shirt, J.ch, [0.1, 0.12, 0.155], [0.035, 0.02, 0.01], [0.1, 0, 0]);
  for (let i = 0; i < 3; i++) mesh(SPHL(), std(0x11141c, 0.3), J.pv, [0.015, 0.18 - i * 0.09, 0.128], [0.008, 0.008, 0.005]);
  mesh(torGeo(0.165, 0.018), leather, J.pv, [0, 0.02, 0], [1, 1, 0.68], [Math.PI / 2, 0, 0]);
  mesh(BOX(), gold, J.pv, [0, 0.02, 0.125], [0.05, 0.035, 0.012]);

  const trouser = fab('#1e2433');
  for (const s of ['L', 'R'] as const) {
    limbSeg(J['h' + s], 0.44, 0.075, trouser);
    limbSeg(J['k' + s], 0.43, 0.055, trouser);
    limbSeg(J['s' + s], 0.3, 0.052, suit);
    limbSeg(J['e' + s], 0.27, 0.045, suit);
    mesh(CYL(), shirt, J['w' + s], [0, 0.01, 0], [0.047, 0.03, 0.047]);
    makeShoe(J['a' + s], { color: 0x241610, sole: 0x120c08, len: 0.26, metal: 0.15 });
  }
  const handL = makeHand(J.wL, skin, { side: 'L', curl: 0.5 });
  makeHand(J.wR, skin, { side: 'R', curl: 0.5 });
  mesh(torGeo(0.052, 0.007), gold, J.wL, [0, -0.015, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  mesh(CIR(), std(0xffffff, 0.2, 0, { map: watchTex() }), J.wL, [0, -0.015, 0.054], [0.02, 0.02, 1]);

  const bc = new T.Group();
  handL.g.add(bc);
  bc.position.set(0, -0.2, 0.01);
  mesh(BOX(), leather, bc, [0, 0, 0], [0.34, 0.26, 0.09]);
  mesh(BOX(), std(0x1c120a, 0.4), bc, [0, 0.02, 0.046], [0.34, 0.02, 0.005]);
  mesh(torGeo(0.05, 0.011, Math.PI), leather, bc, [0, 0.14, 0]);
  for (const sg of [1, -1]) mesh(BOX(), gold, bc, [sg * 0.09, 0.1, 0.047], [0.03, 0.02, 0.012]);

  makeHead(rig, {
    skin,
    fw: 1,
    jaw: 0.32,
    chin: 0.24,
    cheek: 0.15,
    brow: 0.2,
    iris: 0x4a5a3a,
    lip: 0xa06a55,
    style: 'soft',
    color: 0x2a1c10,
    angle: 0.06,
    hair: (g) => {
      hairCap(g, 0x2a1c10, { depth: 0.5, noise: 0.006, rough: 0.5, sheen: true });
      mesh(BOX(), std(0x2a1c10, 0.5), g, [0.085, 0.11, 0.02], [0.012, 0.05, 0.05]);
      mesh(BOX(), std(0x2a1c10, 0.5), g, [-0.085, 0.11, 0.02], [0.012, 0.05, 0.05]);
    },
  });
  mesh(CYL(), skin, J.nk, [0, 0.02, 0], [0.045, 0.09, 0.045]);

  c.pose = (t, a, lt) => {
    const b = Math.sin(t * 0.9);
    const p = {
      pv: [0, 0, b * 0.02] as [number, number, number],
      sp: [0.02, 0, 0] as [number, number, number],
      ch: [-0.02, b * 0.03, 0] as [number, number, number],
      hd: [0.02 + b * 0.02, Math.sin(t * 0.4) * 0.14, 0] as [number, number, number],
      sL: [0.04, 0, 0.12] as [number, number, number],
      sR: [0.04, 0, -0.12] as [number, number, number],
      eL: [0.2, 0, 0.02] as [number, number, number],
      eR: [0.2, 0, -0.02] as [number, number, number],
      rootRY: Math.sin(t * 0.25) * 0.05,
      wL: undefined as [number, number, number] | undefined,
      wR: undefined as [number, number, number] | undefined,
      ex: undefined as number | undefined,
      ey: undefined as number | undefined,
    };
    if (a === 'a1') {
      const w = clamp(lt * 2, 0, 1);
      p.sL = [0.35 * w + 0.04, 0, 0.12];
      p.eL = [0.2 + 1.7 * w, 0, 0.3 * w];
      p.wL = [0, 0, -0.9 * w];
      p.hd = [0.3 * w, 0.35 * w, 0];
      p.ey = 0.3 * w;
      p.ex = 0.25 * w;
    }
    if (a === 'a2') {
      const w = clamp(lt * 2, 0, 1);
      p.sR = [0.04 + 1.05 * w, 0, -0.12];
      p.eR = [0.2 + 0.3 * w, 0, -0.05];
      p.wR = [0, 0, Math.sin(t * 7) * 0.18 * w];
      p.sp = [0.08 * w, 0, 0];
      p.hd = [-0.04, 0.1 * w, 0];
    }
    return p;
  };
  return finalize(c);
}

/* ============================== 2 · KADE NULL (Dark Web Series) ============================== */
export function buildNull(): BuiltCharacter {
  const c = baseChar('cipher', { sw: 0.42, cw: 0.32, ww: 0.28, hw: 0.3, ua: 0.29, fa: 0.26, ar: 0.045, tl: 0.43, sl: 0.42, tr: 0.065, sr: 0.05, hr: 0.103 });
  const rig = c.rig;
  const J = rig.j;
  const skin = std(0xc9a180, 0.55, 0, { bumpMap: getFBump(), bumpScale: 0.004 });
  const hood = fab('#15181d');
  const hoodD = fab('#0d0f13');
  const cargo = fab('#1a1e24');
  const glove = std(0x14161a, 0.6);
  const neon = std(0x39ff88, 0.3, 0, { emissive: 0x39ff88, emissiveIntensity: 1.4 });

  torsoLathes(rig, [[0.2, 0], [0.185, 0.14], [0.19, 0.3], [0.21, 0.46], [0.215, 0.56], [0.1, 0.62]], hood, { fold: 0.014, ff: 6, z: 0.72 });
  mesh(BOX(), hoodD, J.pv, [0, 0.1, 0.145], [0.2, 0.13, 0.03], [0.15, 0, 0]);
  mesh(BOX(), std(0x08090c, 0.4, 0.4), J.ch, [0, 0.02, 0.158], [0.012, 0.34, 0.01]);
  mesh(BOX(), neon, J.ch, [0.07, 0.16, 0.14], [0.016, 0.016, 0.008]);
  for (const sg of [1, -1]) tube([[sg * 0.03, 0.2, 0.15], [sg * 0.045, 0.05, 0.16], [sg * 0.04, -0.04, 0.16]], 0.006, hoodD, J.ch, 12);
  for (const sg of [1, -1]) tube([[sg * 0.1, 0.22, 0.1], [sg * 0.13, 0.05, 0.15], [sg * 0.12, -0.1, 0.14]], 0.014, hoodD, J.ch, 12);

  for (const s of ['L', 'R'] as const) {
    limbSeg(J['h' + s], 0.43, 0.065, cargo);
    limbSeg(J['k' + s], 0.42, 0.052, cargo);
    mesh(BOX(), hoodD, J['h' + s], [s === 'L' ? 0.06 : -0.06, -0.2, 0.02], [0.03, 0.12, 0.1]);
    limbSeg(J['s' + s], 0.29, 0.048, hood);
    limbSeg(J['e' + s], 0.26, 0.042, hood);
    makeShoe(J['a' + s], { color: 0x1c1f26, sole: 0xd8d5cc, len: 0.27, laces: 0x39ff88, stripe: 0x39ff88 });
  }
  const handL = makeHand(J.wL, glove, { side: 'L', curl: 0.25, fm: skin });
  const handR = makeHand(J.wR, glove, { side: 'R', curl: 0.25, fm: skin });
  const fingers = [...handL.fingers, ...handR.fingers];

  makeHead(rig, { skin, fw: 0.96, jaw: 0.4, chin: 0.18, cheek: 0.1, brow: 0.15, iris: 0x39ff88, glow: true, lip: 0x8a5a4a, style: 'stern', noEars: true, color: 0x111111, angle: -0.05, hair: null });
  mesh(new T.SphereGeometry(1, 32, 24, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, 0, Math.PI * 0.78), hood, J.hd, [0, 0.1, 0.008], [0.128, 0.145, 0.132]);
  const maskP = mesh(new T.SphereGeometry(1, 24, 16, Math.PI / 2 - 0.5, 1.0, Math.PI * 0.55, Math.PI * 0.3), fab('#0b0d11'), J.hd, [0, 0.098, 0.008], [0.104, 0.124, 0.11]);
  maskP.castShadow = false;
  mesh(CONE(), hood, J.hd, [0, 0.02, -0.1], [0.09, 0.16, 0.07], [0.7, 0, 0]);
  mesh(CYL(), skin, J.nk, [0, 0.02, 0], [0.042, 0.09, 0.042]);

  const kb = new T.Group();
  c.root.add(kb);
  kb.position.set(0, 1.02, 0.36);
  kb.rotation.x = -0.55;
  const kbTex = keysTex();
  const kbMat = new T.MeshBasicMaterial({ map: kbTex, transparent: true, opacity: 0, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
  const kbM = mesh(PLN(), kbMat, kb, [0, 0, 0], [0.44, 0.17, 1]);
  kbM.castShadow = false;
  kbM.raycast = NO_RAY;
  const kbGlow = sprite(0x39ff88, 0.5, kb, [0, 0, -0.02], 0);
  kbGlow.raycast = NO_RAY;

  c.pose = (t, a, lt) => {
    const b = Math.sin(t * 0.8);
    const p = {
      sp: [0.1, 0, 0] as [number, number, number],
      ch: [0.06, 0, 0] as [number, number, number],
      hd: [-0.06 + b * 0.02, Math.sin(t * 0.5) * 0.3, 0] as [number, number, number],
      sL: [0.1, 0, 0.1] as [number, number, number],
      sR: [0.1, 0, -0.1] as [number, number, number],
      eL: [0.3, 0, 0] as [number, number, number],
      eR: [0.3, 0, 0] as [number, number, number],
      pv: [0.04, 0, 0] as [number, number, number],
      rootRY: Math.sin(t * 0.2) * 0.06,
      wL: undefined as [number, number, number] | undefined,
      wR: undefined as [number, number, number] | undefined,
      ex: undefined as number | undefined,
      ey: undefined as number | undefined,
    };
    if (a === 'a1') {
      p.sL = [0.55, 0, 0.14];
      p.sR = [0.55, 0, -0.14];
      p.eL = [1.15, 0, 0.15];
      p.eR = [1.15, 0, -0.15];
      p.wL = [0.3, 0, 0];
      p.wR = [0.3, 0, 0];
      p.hd = [0.32, Math.sin(t * 0.9) * 0.06, 0];
      p.ex = 0.3;
    }
    if (a === 'a2') {
      const s = Math.sin((clamp(lt, 0, 2) / 2) * Math.PI);
      p.hd = [-0.05, -1.1 * s, 0];
      p.ch = [0.06, -0.3 * s, 0];
      p.ey = -0.8 * s;
    }
    return p;
  };
  c.fx = (t, dt, a) => {
    const typing = a === 'a1';
    kbMat.opacity = damp(kbMat.opacity, typing ? 0.85 : 0, 1 - Math.exp(-dt * 6));
    kbGlow.material.opacity = kbMat.opacity * 0.4;
    if (typing) {
      kbTex.offset.y = (t * 0.4) % 1;
      fingers.forEach((f, i) => (f.rotation.x = 0.25 + Math.max(0, Math.sin(t * 14 + i * 1.7)) * 0.4));
    } else {
      fingers.forEach((f) => (f.rotation.x = damp(f.rotation.x, 0.25, dt * 5)));
    }
  };
  return finalize(c);
}

/* ============================== 3 · HARRY POTTER ============================== */
export function buildPotter(): BuiltCharacter {
  const c = baseChar('potter', { sw: 0.4, cw: 0.31, ww: 0.27, hw: 0.29, ua: 0.27, fa: 0.25, ar: 0.045, tl: 0.41, sl: 0.4, tr: 0.062, sr: 0.048, hr: 0.102 });
  const rig = c.rig;
  const J = rig.j;
  const skin = std(0xe3b391, 0.52, 0, { bumpMap: getFBump(), bumpScale: 0.004 });
  const robe = fab('#17151a');
  const lining = fab('#5a1518');
  const sweater = fab('#3a3a42');
  const shirt = fab('#eee8da');
  const trouser = fab('#2e2e36');
  const black = std(0x14100c, 0.35, 0.3);
  const scarfM = fab('#a51f1f');
  scarfM.map = scarfTex();

  torsoLathes(rig, [[0.17, 0], [0.15, 0.16], [0.16, 0.3], [0.19, 0.46], [0.2, 0.56], [0.085, 0.62]], sweater, { fold: 0.008, z: 0.68 });
  mesh(BOX(), shirt, J.ch, [0, 0.14, 0.105], [0.08, 0.07, 0.02], [0.15, 0, 0]);
  const tieM = fab('#a51f1f');
  tieM.map = stripeTex('#a51f1f', '#e8b34b', 10);
  mesh(BOX(), tieM, J.ch, [0, 0.04, 0.14], [0.04, 0.18, 0.012], [0.1, 0, 0]);

  const robeGeo = latheGeo([[0.3, -1.22], [0.26, -0.8], [0.22, -0.35], [0.2, -0.02], [0.225, 0.14], [0.1, 0.2]], 40, 0.3, Math.PI * 2 - 0.6);
  displace(robeGeo, 0.012, 5);
  mesh(robeGeo, robe, J.ch, [0, 0.02, 0], [1, 1, 0.72]);
  mesh(latheGeo([[0.29, -1.2], [0.25, -0.8], [0.21, -0.35], [0.19, -0.02], [0.215, 0.13], [0.09, 0.19]], 36, 0.32, Math.PI * 2 - 0.64), lining, J.ch, [0, 0.02, 0], [1, 1, 0.71]);

  for (const s of ['L', 'R'] as const) {
    limbSeg(J['h' + s], 0.41, 0.062, trouser);
    limbSeg(J['k' + s], 0.4, 0.05, trouser);
    limbSeg(J['s' + s], 0.27, 0.05, robe);
    limbSeg(J['e' + s], 0.2, 0.048, robe);
    mesh(CONE(), robe, J['e' + s], [0, -0.2, 0], [0.085, 0.16, 0.085]);
    makeShoe(J['a' + s], { color: 0x14100c, sole: 0x0a0806, len: 0.24 });
  }
  makeHand(J.wL, skin, { side: 'L', curl: 0.4 });
  const handR = makeHand(J.wR, skin, { side: 'R', curl: 0.55 });

  mesh(torGeo(0.075, 0.028), scarfM, J.nk, [0, -0.01, 0], [1, 1, 0.85], [Math.PI / 2, 0, 0]);
  mesh(torGeo(0.07, 0.026), scarfM, J.nk, [0, 0.03, 0], [1, 1, 0.85], [Math.PI / 2, 0, 0]);
  const tail1 = mesh(BOX(), scarfM, J.ch, [0.06, -0.06, 0.13], [0.085, 0.3, 0.02], [0.06, 0, 0.05]);
  const tail2 = mesh(BOX(), scarfM, J.ch, [-0.05, -0.02, 0.13], [0.085, 0.22, 0.02], [0.05, 0, -0.06]);

  const wand = new T.Group();
  handR.g.add(wand);
  wand.position.set(0, -0.06, 0.03);
  wand.rotation.x = 1.25;
  const wandM = std(0x5a3a20, 0.5);
  mesh(CYL(), wandM, wand, [0, -0.14, 0], [0.009, 0.3, 0.009]);
  mesh(CYL(), std(0x4a2e18, 0.55), wand, [0, 0.02, 0], [0.013, 0.07, 0.013]);
  for (let i = 0; i < 3; i++) mesh(SPHL(), wandM, wand, [0, -0.01 - i * 0.02, 0], [0.014, 0.01, 0.014]);

  const tip = new T.Object3D();
  tip.position.set(0, -0.3, 0);
  wand.add(tip);
  const tipLight = new T.PointLight(0xcfe8ff, 0, 3);
  tip.add(tipLight);
  const tipGlow = sprite(0xcfe8ff, 0.3, tip, [0, 0, 0], 0);
  tipGlow.raycast = NO_RAY;
  const patron = sprite(0xdfe8ff, 0.01, c.root, [0, 1.4, 0.8], 0);
  patron.raycast = NO_RAY;
  const patronLight = new T.PointLight(0xbfd9ff, 0, 5);
  patronLight.position.set(0, 1.4, 0.8);
  c.root.add(patronLight);

  makeHead(rig, {
    skin,
    fw: 0.97,
    jaw: 0.3,
    chin: 0.2,
    cheek: 0.2,
    brow: 0.18,
    iris: 0x2e7a3a,
    lip: 0xa56a55,
    style: 'soft',
    color: 0x14100c,
    angle: 0.08,
    hair: (g) => {
      hairCap(g, 0x14100c, { depth: 0.55, noise: 0.02, nf: 14, rough: 0.7 });
      for (let i = 0; i < 14; i++) {
        const a = rnd(Math.PI * 2);
        const r = rnd(0.03, 0.09);
        mesh(CONE(), std(0x14100c, 0.7), g, [Math.cos(a) * r, 0.2 + rnd(0.03), Math.sin(a) * r - 0.01], [0.014, rnd(0.03, 0.06), 0.014], [rnd(-0.6, 0.6), 0, rnd(-0.6, 0.6)]);
      }
    },
  });
  for (const sg of [1, -1]) {
    const rim = mesh(torGeo(0.021, 0.0022), black, J.hd, [sg * 0.037, 0.112, 0.099]);
    rim.castShadow = false;
  }
  mesh(CYL(), black, J.hd, [0, 0.112, 0.099], [0.002, 0.018, 0.002], [0, 0, Math.PI / 2]);
  for (const sg of [1, -1]) tube([[sg * 0.058, 0.112, 0.094], [sg * 0.09, 0.11, 0.03]], 0.0018, black, J.hd, 6);
  const scarM = std(0x8e3a2a, 0.6);
  tube([[0.028, 0.185, 0.088], [0.036, 0.172, 0.09], [0.028, 0.163, 0.092], [0.037, 0.15, 0.09]], 0.0018, scarM, J.hd, 10);
  mesh(CYL(), skin, J.nk, [0, 0.02, 0], [0.04, 0.08, 0.04]);

  c.pose = (t, a, lt) => {
    const b = Math.sin(t * 0.95);
    const p = {
      sp: [0.03, 0, 0] as [number, number, number],
      hd: [b * 0.03, Math.sin(t * 0.45) * 0.16, 0] as [number, number, number],
      sL: [0.06, 0, 0.12] as [number, number, number],
      sR: [0.25, 0, -0.14] as [number, number, number],
      eL: [0.25, 0, 0] as [number, number, number],
      eR: [0.5, 0, -0.05] as [number, number, number],
      rootRY: Math.sin(t * 0.22) * 0.06,
      ch: undefined as [number, number, number] | undefined,
    };
    if (a === 'a1') {
      const w = clamp(lt * 1.6, 0, 1);
      p.sR = [0.25 + 0.75 * w, 0, -0.16];
      p.eR = [0.5 + 0.55 * w, 0, -0.05];
      p.hd = [-0.1 * w, 0.15 * w, 0];
    }
    if (a === 'a2') {
      const w = clamp(lt * 2.2, 0, 1);
      const thrust = Math.sin(clamp(lt * 0.9, 0, 1) * Math.PI);
      p.sR = [0.25 + 1.15 * w, 0, -0.1];
      p.eR = [0.5 - 0.35 * w, 0, 0];
      p.sp = [0.03 - 0.1 * thrust, 0, 0];
      p.ch = [-0.06 * thrust, 0.1 * thrust, 0];
      p.hd = [-0.12 * thrust, 0, 0];
      p.sL = [0.06, 0, 0.3 * thrust + 0.12];
    }
    return p;
  };
  c.fx = (t, dt, a, lt) => {
    [tail1, tail2].forEach((s, i) => (s.rotation.z = (i ? -0.06 : 0.05) + Math.sin(t * 1.4 + i) * 0.05));
    const lum = a === 'a1' ? clamp(lt * 1.5, 0, 1) * (0.8 + Math.sin(t * 6) * 0.15) : 0;
    tipLight.intensity = damp(tipLight.intensity, lum * 2.4, dt * 6);
    tipGlow.material.opacity = damp(tipGlow.material.opacity, lum * 0.9, dt * 6);
    tipGlow.scale.setScalar(0.25 + lum * 0.2);
    let pk = 0;
    if (a === 'a2' && lt > 0.45 && lt < 2.4) pk = Math.sin(clamp((lt - 0.45) / 1.95, 0, 1) * Math.PI);
    patron.material.opacity = damp(patron.material.opacity, pk * 0.85, dt * 8);
    patron.scale.setScalar(0.4 + pk * 1.8);
    patron.position.set(Math.sin(t * 2) * 0.2, 1.35 + pk * 0.3, 0.6 + pk * 1.1);
    patronLight.intensity = pk * 2.2;
  };
  return finalize(c);
}

/* ============================== 4 · SPIDER-MAN ============================== */
export function buildSpider(): BuiltCharacter {
  const c = baseChar('spider', { sw: 0.47, cw: 0.35, ww: 0.24, hw: 0.3, ua: 0.29, fa: 0.26, ar: 0.05, tl: 0.43, sl: 0.42, tr: 0.07, sr: 0.052, hr: 0.104 });
  const rig = c.rig;
  const J = rig.j;
  const webM = std(0xffffff, 0.42, 0, { map: webSuitTex(), bumpMap: webBumpTex(), bumpScale: 0.02, envMapIntensity: 0.8 });
  const redPlain = std(0xc11f24, 0.42, 0, { bumpMap: webBumpTex(), bumpScale: 0.015, envMapIntensity: 0.8 });
  const blue = std(0x232a6e, 0.45, 0, { bumpMap: getFBump(), bumpScale: 0.008, envMapIntensity: 0.7 });
  const maskM = std(0xffffff, 0.4, 0, { map: maskWebTex(), bumpMap: webBumpTex(), bumpScale: 0.015, envMapIntensity: 0.8 });

  torsoLathes(rig, [[0.175, 0], [0.135, 0.16], [0.15, 0.3], [0.21, 0.46], [0.235, 0.56], [0.09, 0.62]], webM, { z: 0.66 });
  for (let i = 0; i < 3; i++) mesh(SPH(), redPlain, J.pv, [0, 0.2 - i * 0.07, 0.115], [0.06, 0.032, 0.03]);
  const emb = mesh(PLN(), new T.MeshBasicMaterial({ map: emblemTex('spider'), transparent: true }), J.ch, [0, 0.08, 0.165], [0.13, 0.13, 1], [0.08, 0, 0]);
  emb.castShadow = false;

  for (const s of ['L', 'R'] as const) {
    limbSeg(J['h' + s], 0.43, 0.07, blue);
    limbSeg(J['k' + s], 0.42, 0.054, blue);
    limbSeg(J['s' + s], 0.29, 0.05, redPlain);
    limbSeg(J['e' + s], 0.26, 0.044, redPlain);
    makeShoe(J['a' + s], { color: 0xc11f24, sole: 0x8e1216, len: 0.25 });
    mesh(CYL(), redPlain, J['a' + s], [0, 0.12, -0.012], [0.058, 0.18, 0.058]);
  }
  makeHand(J.wL, redPlain, { side: 'L', curl: 0.3 });
  makeHand(J.wR, redPlain, { side: 'R', curl: 0.3 });

  makeHead(rig, { maskMat: maskM, skin: maskM, fw: 1, jaw: 0.34, chin: 0.2, cheek: 0.15, brow: 0.1, noEyes: true, noBrows: true, noEars: true, noNose: true, noMouth: true, hair: null });
  const lensShape = new T.Shape();
  lensShape.moveTo(0, 0.045);
  lensShape.bezierCurveTo(0.03, 0.04, 0.038, 0.01, 0.03, -0.02);
  lensShape.bezierCurveTo(0.02, -0.045, -0.01, -0.04, -0.02, -0.015);
  lensShape.bezierCurveTo(-0.028, 0.01, -0.02, 0.04, 0, 0.045);
  for (const sg of [1, -1]) {
    const lg = new T.Group();
    lg.position.set(sg * 0.042, 0.115, 0.096);
    lg.rotation.set(0, sg * 0.45, sg * -0.25);
    J.hd.add(lg);
    const rim = mesh(new T.ShapeGeometry(lensShape), std(0x0a0a0c, 0.3), lg, [0, 0, 0], [1.25, 1.25, 1]);
    rim.castShadow = false;
    const lens = mesh(new T.ShapeGeometry(lensShape), std(0xf2f4f8, 0.15, 0, { emissive: 0xdfe4ee, emissiveIntensity: 0.35 }), lg, [0, 0, 0.003]);
    lens.castShadow = false;
  }

  const webLine = mesh(CYL(), std(0xf5f5f0, 0.3, 0, { emissive: 0xffffff, emissiveIntensity: 0.3 }), J.wR, [0, -1, 0], [0.006, 2, 0.006]);
  webLine.visible = false;
  webLine.castShadow = false;
  webLine.raycast = NO_RAY;

  const senseRings: T.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const r = mesh(torGeo(0.16, 0.004), new T.MeshBasicMaterial({ color: 0xffd23d, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }), J.hd, [0, 0.1, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    r.castShadow = false;
    r.raycast = NO_RAY;
    senseRings.push(r);
  }
  mesh(CYL(), maskM, J.nk, [0, 0.02, 0], [0.045, 0.09, 0.045]);

  c.pose = (t, a, lt) => {
    const b = Math.sin(t * 1.3);
    const p = {
      pvY: -0.22,
      pv: [0.15, 0, 0] as [number, number, number],
      sp: [0.12, 0, 0] as [number, number, number],
      ch: [0.08, b * 0.06, 0] as [number, number, number],
      hd: [-0.25, Math.sin(t * 0.7) * 0.3, 0] as [number, number, number],
      hL: [0.7, 0, 0.06] as [number, number, number],
      hR: [0.7, 0, -0.06] as [number, number, number],
      kL: [-1.15, 0, 0] as [number, number, number],
      kR: [-1.15, 0, 0] as [number, number, number],
      aL: [0.45, 0, 0] as [number, number, number],
      aR: [0.45, 0, 0] as [number, number, number],
      sL: [0.2, 0, 0.85] as [number, number, number],
      eL: [0.5, 0, 0.3] as [number, number, number],
      sR: [0.9, 0, -0.2] as [number, number, number],
      eR: [0.15, 0, 0] as [number, number, number],
      ex: -0.2,
    };
    if (a === 'a1') {
      const w = clamp(lt * 3, 0, 1);
      Object.assign(p, {
        pvY: 0,
        pv: [0, 0, 0],
        hL: [0.1, 0, 0.04],
        hR: [-0.05, 0, -0.04],
        kL: [-0.15, 0, 0],
        kR: [0.05, 0, 0],
        aL: [0.1, 0, 0],
        aR: [0, 0, 0],
        sL: [0.1, 0, 0.35],
        eL: [0.4, 0, 0.1],
        sR: [1.35 * w + 0.04, 0, -0.1],
        eR: [0.15, 0, 0],
        hd: [-0.08, -0.1 * w, 0],
        ch: [0, -0.15 * w, 0],
      });
    }
    if (a === 'a2') {
      const ting = Math.sin(t * 9) * 0.5 + 0.5;
      p.sp = [-0.14, 0, 0];
      p.ch = [-0.1, 0, 0];
      p.hd = [-0.15, Math.sin(t * 3) * 0.4, 0.12];
      p.pvY = -0.1;
      p.hL = [0.4, 0, 0.05];
      p.hR = [0.3, 0, -0.05];
      p.kL = [-0.6, 0, 0];
      p.kR = [-0.5, 0, 0];
      p.aL = [0.2, 0, 0];
      p.aR = [0.2, 0, 0];
      p.sL = [-0.2, 0, 0.7 + ting * 0.1];
      p.sR = [-0.2, 0, -0.7 - ting * 0.1];
    }
    return p;
  };
  c.fx = (t, dt, a, lt) => {
    let wl = 0;
    if (a === 'a1' && lt > 0.2 && lt < 1.6) {
      const ph = (lt - 0.2) / 1.4;
      wl = ph < 0.2 ? ph / 0.2 : ph > 0.8 ? (1 - ph) / 0.2 : 1;
    }
    webLine.visible = wl > 0.01;
    if (webLine.visible) {
      webLine.scale.set(0.006, 2.6 * wl, 0.006);
      webLine.position.y = -1.3 * wl;
    }
    senseRings.forEach((r, i) => {
      let o = 0;
      let s = 1;
      if (a === 'a2') {
        const ph = (t * 1.2 + i * 0.5) % 1;
        o = (1 - ph) * 0.7;
        s = 1 + ph * 1.6;
      }
      (r.material as T.MeshBasicMaterial).opacity = damp((r.material as T.MeshBasicMaterial).opacity, o, dt * 10);
      r.scale.setScalar(s);
    });
  };
  return finalize(c);
}

/* ============================== 5 · BATMAN ============================== */
export function buildBatman(): BuiltCharacter {
  const c = baseChar('batman', { sw: 0.56, cw: 0.44, ww: 0.32, hw: 0.36, ua: 0.32, fa: 0.29, ar: 0.065, tl: 0.46, sl: 0.45, tr: 0.09, sr: 0.065, hr: 0.108 });
  const rig = c.rig;
  const J = rig.j;
  const skin = std(0xd0a080, 0.55);
  const armor = std(0x232830, 0.4, 0.55, { bumpMap: getFBump(), bumpScale: 0.006, envMapIntensity: 1 });
  const armorD = std(0x14171c, 0.45, 0.4, { envMapIntensity: 0.9 });
  const undersuit = fab('#181c22');
  const gold = std(0xc9a03a, 0.3, 0.85);
  const capeM = std(0x0d1016, 0.72, 0, { side: T.DoubleSide, alphaMap: scallopTex(), alphaTest: 0.4, envMapIntensity: 0.4 });

  torsoLathes(rig, [[0.22, 0], [0.18, 0.16], [0.2, 0.3], [0.26, 0.46], [0.28, 0.56], [0.11, 0.62]], armor, { z: 0.68 });
  for (const sg of [1, -1]) mesh(SPH(), armorD, J.ch, [sg * 0.1, 0.12, 0.17], [0.11, 0.08, 0.06]);
  for (let r = 0; r < 3; r++) for (const sg of [1, -1]) mesh(BOX(), armorD, J.pv, [sg * 0.055, 0.24 - r * 0.075, 0.14], [0.095, 0.055, 0.03], [0.1, 0, 0]);
  const emb = mesh(PLN(), new T.MeshBasicMaterial({ map: emblemTex('bat'), transparent: true }), J.ch, [0, 0.1, 0.195], [0.2, 0.13, 1], [0.1, 0, 0]);
  emb.castShadow = false;
  for (const sg of [1, -1]) mesh(SPH(), armor, J.ch, [sg * 0.26, 0.17, 0], [0.09, 0.06, 0.1]);

  mesh(torGeo(0.19, 0.026), gold, J.pv, [0, 0.04, 0], [1, 1, 0.7], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const a = -0.7 + i * 0.47;
    mesh(BOX(), gold, J.pv, [Math.sin(a) * 0.19, 0.04, Math.cos(a) * 0.135], [0.05, 0.06, 0.035], [0, a, 0]);
  }
  mesh(CYL(), gold, J.pv, [0.16, 0.04, 0.1], [0.02, 0.07, 0.02]);

  for (const s of ['L', 'R'] as const) {
    limbSeg(J['h' + s], 0.46, 0.09, undersuit);
    limbSeg(J['k' + s], 0.45, 0.065, armorD);
    mesh(SPH(), armor, J['k' + s], [0, -0.02, 0.05], [0.06, 0.07, 0.04]);
    limbSeg(J['s' + s], 0.32, 0.065, undersuit);
    limbSeg(J['e' + s], 0.29, 0.058, armorD);
    for (let i = 0; i < 3; i++) mesh(CONE(), armorD, J['e' + s], [s === 'L' ? 0.055 : -0.055, -0.1 - i * 0.06, -0.01], [0.012, 0.05, 0.02], [0, 0, s === 'L' ? -1.2 : 1.2]);
    makeShoe(J['a' + s], { color: 0x101318, sole: 0x080a0c, len: 0.28, bootH: 0.16, shaftR: 0.075 });
  }
  makeHand(J.wL, armorD, { side: 'L', curl: 0.6 });
  const hR = makeHand(J.wR, armorD, { side: 'R', curl: 0.5 });

  const grapple = new T.Group();
  hR.g.add(grapple);
  grapple.position.set(0, -0.07, 0.04);
  mesh(BOX(), armorD, grapple, [0, 0, 0], [0.05, 0.12, 0.05]);
  mesh(CYL(), std(0x3a4048, 0.3, 0.7), grapple, [0, -0.02, 0.05], [0.014, 0.1, 0.014], [Math.PI / 2, 0, 0]);
  const flash = sprite(0xffd9a0, 0.3, grapple, [0, -0.02, 0.12], 0);
  flash.raycast = NO_RAY;

  makeHead(rig, { skin, cowlMat: armorD, fw: 1.02, jaw: 0.42, chin: 0.3, cheek: 0.1, brow: 0.2, slit: true, noBrows: true, noEars: true, lip: 0x9a6a55, style: 'stern', hair: null, eyeZ: 0.113, noseZ: 0.112, mouthZ: 0.112 });
  rig.noBlink = true;
  mesh(CYL(), armorD, J.nk, [0, 0.02, 0], [0.055, 0.1, 0.055]);

  const cape = new Cloth(J.ch, 0.62, 1.5, 18, 24, capeM, { pos: [0, 0.18, -0.17], rot: [0.14, 0, 0], amp: 0.05, bow: 0.1 });
  c.cloths.push(cape);

  c.pose = (t, a, lt) => {
    const b = Math.sin(t * 0.7);
    const p = {
      sp: [-0.04, 0, 0] as [number, number, number],
      ch: [-0.04, b * 0.02, 0] as [number, number, number],
      hd: [0.04 + b * 0.02, Math.sin(t * 0.3) * 0.2, 0] as [number, number, number],
      sL: [0.05, 0, 0.2] as [number, number, number],
      sR: [0.05, 0, -0.2] as [number, number, number],
      eL: [0.25, 0, 0.05] as [number, number, number],
      eR: [0.25, 0, -0.05] as [number, number, number],
      rootRY: Math.sin(t * 0.15) * 0.04,
      ex: undefined as number | undefined,
    };
    if (a === 'a1') {
      const w = clamp(lt * 1.8, 0, 1);
      p.sL = [0.5 * w + 0.05, -0.3 * w, -0.4 * w + 0.2];
      p.sR = [0.5 * w + 0.05, 0.3 * w, 0.4 * w - 0.2];
      p.eL = [0.25 + 1.6 * w, 0, 0.4 * w];
      p.eR = [0.25 + 1.6 * w, 0, -0.4 * w];
      p.hd = [0.18 * w, 0, 0];
      p.ch = [-0.04 - 0.06 * w, 0, 0];
    }
    if (a === 'a2') {
      const w = clamp(lt * 2.4, 0, 1);
      p.sR = [0.05 + 2.1 * w, 0, -0.15];
      p.eR = [0.25 - 0.1 * w, 0, 0];
      p.hd = [-0.3 * w, 0, 0];
      p.sp = [-0.04 - 0.08 * w, 0, 0];
      p.ex = -0.3 * w;
    }
    return p;
  };
  c.fx = (_t, dt, a, lt) => {
    let f = 0;
    if (a === 'a2' && lt > 0.5 && lt < 0.75) f = 1 - (lt - 0.5) / 0.25;
    flash.material.opacity = damp(flash.material.opacity, f, dt * 12);
    flash.scale.setScalar(0.25 + f * 0.3);
    cape.o.amp = a === 'a1' ? 0.02 : 0.05;
  };
  return finalize(c);
}

/* ============================== 6 · JACK SPARROW (Pirates) ============================== */
export function buildPirate(): BuiltCharacter {
  const c = baseChar('pirate', { sw: 0.43, cw: 0.33, ww: 0.29, hw: 0.31, ua: 0.29, fa: 0.26, ar: 0.047, tl: 0.43, sl: 0.42, tr: 0.065, sr: 0.05, hr: 0.104 });
  const rig = c.rig;
  const J = rig.j;
  const skin = std(0xc08a5a, 0.6, 0, { bumpMap: getFBump(), bumpScale: 0.006 });
  const coat = fab('#4a3220');
  const shirtM = fab('#ddd2b8');
  const sash = fab('#8e2a24');
  const vest = fab('#2e2018');
  const pants = fab('#4a3a30', 'rgba(20,12,6,.35)');
  const leather = std(0x2a1a10, 0.5);
  const gold = std(0xd8a84b, 0.28, 0.9);
  const silver = std(0xb8bcc4, 0.25, 0.9);
  const bandana = fab('#7a1f1a');

  torsoLathes(rig, [[0.18, 0], [0.16, 0.16], [0.17, 0.3], [0.2, 0.46], [0.215, 0.56], [0.09, 0.62]], shirtM, { fold: 0.016, ff: 8, z: 0.7 });
  mesh(BOX(), skin, J.ch, [0, 0.12, 0.155], [0.06, 0.12, 0.02], [0.12, 0, 0]);
  mesh(BOX(), vest, J.ch, [0.09, 0.02, 0.165], [0.1, 0.26, 0.02], [0.08, 0.15, 0]);
  mesh(BOX(), vest, J.ch, [-0.09, 0.02, 0.165], [0.1, 0.26, 0.02], [0.08, -0.15, 0]);

  const coatGeo = latheGeo([[0.27, -0.78], [0.24, -0.5], [0.21, -0.2], [0.2, -0.02], [0.235, 0.14], [0.1, 0.2]], 36, 0.34, Math.PI * 2 - 0.68);
  displace(coatGeo, 0.014, 6);
  mesh(coatGeo, coat, J.ch, [0, 0.02, 0], [1, 1, 0.74]);

  mesh(torGeo(0.175, 0.05), sash, J.pv, [0, 0.08, 0], [1, 1, 0.72], [Math.PI / 2, 0, 0]);
  mesh(SPHL(), sash, J.pv, [0.14, 0.05, 0.1], [0.05, 0.06, 0.04]);
  mesh(BOX(), sash, J.pv, [0.16, -0.12, 0.11], [0.09, 0.28, 0.02], [0.1, 0, 0.15]);
  mesh(torGeo(0.18, 0.02), leather, J.pv, [0, 0.16, 0], [1, 1, 0.7], [Math.PI / 2, 0.2, 0.12]);
  mesh(BOX(), gold, J.pv, [0.02, 0.16, 0.15], [0.06, 0.05, 0.015]);

  const tailL = new Cloth(J.pv, 0.2, 0.62, 8, 12, std(0x4a3220, 0.8, 0, { side: T.DoubleSide, map: fabricTex('#4a3220') }), { pos: [0.12, -0.02, -0.14], rot: [0.1, 0.3, 0], amp: 0.07 });
  const tailR = new Cloth(J.pv, 0.2, 0.62, 8, 12, std(0x4a3220, 0.8, 0, { side: T.DoubleSide, map: fabricTex('#4a3220') }), { pos: [-0.12, -0.02, -0.14], rot: [0.1, -0.3, 0], amp: 0.07 });
  c.cloths.push(tailL, tailR);

  for (const s of ['L', 'R'] as const) {
    limbSeg(J['h' + s], 0.43, 0.065, pants);
    limbSeg(J['k' + s], 0.42, 0.055, pants);
    limbSeg(J['s' + s], 0.29, 0.052, coat);
    limbSeg(J['e' + s], 0.2, 0.048, coat);
    mesh(CYL(), shirtM, J['w' + s], [0, 0.02, 0], [0.055, 0.06, 0.055]);
    makeShoe(J['a' + s], { color: 0x241812, sole: 0x140e08, len: 0.26, bootH: 0.24, cuff: 0x3a2a1c, shaftR: 0.072 });
  }
  const hL = makeHand(J.wL, skin, { side: 'L', curl: 0.5 });
  const hR = makeHand(J.wR, skin, { side: 'R', curl: 0.45 });
  mesh(torGeo(0.011, 0.003), gold, hL.fingers[1], [0, -0.02, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  mesh(torGeo(0.011, 0.003), silver, hR.fingers[2], [0, -0.02, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);

  const comp = new T.Group();
  hL.g.add(comp);
  comp.position.set(0, -0.1, 0.03);
  comp.rotation.x = -0.4;
  mesh(CYL(), gold, comp, [0, 0, 0], [0.036, 0.014, 0.036]);
  mesh(CIR(), std(0xffffff, 0.4, 0, { map: compassTex() }), comp, [0, 0.008, 0], [0.03, 0.03, 1], [-Math.PI / 2, 0, 0]);
  const lid = mesh(CIR(), gold, comp, [0, 0.008, -0.034], [0.034, 0.034, 1], [-1.9, 0, 0]);

  const scab = new T.Group();
  J.pv.add(scab);
  scab.position.set(-0.2, 0.02, 0.02);
  scab.rotation.set(0.3, 0, 0.5);
  mesh(CYL(), leather, scab, [0, -0.25, 0], [0.022, 0.5, 0.022]);
  mesh(CONE(), gold, scab, [0, -0.51, 0], [0.022, 0.05, 0.022], [Math.PI, 0, 0]);
  mesh(torGeo(0.035, 0.008, Math.PI), gold, scab, [0, 0.02, 0], [1, 1, 1], [0, 0, Math.PI]);
  mesh(CYL(), std(0x1c120a, 0.6), scab, [0, 0.06, 0], [0.014, 0.09, 0.014]);

  makeHead(rig, {
    skin,
    fw: 1,
    jaw: 0.36,
    chin: 0.22,
    cheek: 0.25,
    brow: 0.2,
    iris: 0x3a2a18,
    liner: true,
    lip: 0x8a5a45,
    style: 'smirk',
    stubble: 0.3,
    color: 0x14100c,
    angle: 0.12,
    hair: (g) => {
      hairCap(g, 0x1a120a, { depth: 0.5, noise: 0.01 });
      mesh(new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI * 0.28, Math.PI * 0.2), bandana, g, [0, 0.1, 0.004], [0.104, 0.124, 0.108]);
      const dreadM = std(0x1a120a, 0.75);
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * 0.25 + (i / 16) * Math.PI * 1.5;
        const sx = Math.sin(a);
        const cz = Math.cos(a);
        if (cz > 0.55) continue;
        const len = rnd(0.22, 0.4);
        tube([[sx * 0.09, 0.08, cz * 0.09], [sx * 0.12, 0.08 - len * 0.4, cz * 0.12], [sx * 0.13 + rnd(-0.02, 0.02), 0.08 - len, cz * 0.13]], 0.008, dreadM, g, 10);
        if (i % 3 === 0) mesh(CYL(), i % 2 ? gold : std(0xe8e0d0, 0.5), g, [sx * 0.125, 0.08 - len * 0.55, cz * 0.125], [0.012, 0.02, 0.012]);
      }
      tube([[0, 0.02, 0.1], [0.005, -0.04, 0.105], [0, -0.09, 0.1]], 0.007, dreadM, g, 8);
      tube([[0.02, 0.028, 0.098], [0.03, -0.02, 0.1]], 0.005, dreadM, g, 6);
      mesh(CYL(), gold, g, [0, -0.07, 0.102], [0.01, 0.015, 0.01]);
      mesh(BOX(), dreadM, g, [0, 0.058, 0.09], [0.05, 0.008, 0.01]);
    },
  });

  const hat = new T.Group();
  J.hd.add(hat);
  hat.position.set(0, 0.21, -0.01);
  hat.rotation.x = -0.08;
  const hatM = std(0x241a10, 0.6);
  mesh(SPH(), hatM, hat, [0, 0.02, 0], [0.11, 0.06, 0.115]);
  mesh(CYL(), hatM, hat, [0, 0, 0], [0.13, 0.015, 0.14]);
  for (const [rx, rz, px, pz] of [[0.5, 0, 0, 0.12], [-0.45, 0.5, -0.11, -0.05], [-0.45, -0.5, 0.11, -0.05]] as [number, number, number, number][]) {
    mesh(BOX(), hatM, hat, [px, 0.03, pz], [0.13, 0.012, 0.09], [rx, 0, rz]);
  }
  mesh(CYL(), skin, J.nk, [0, 0.02, 0], [0.042, 0.09, 0.042]);

  c.pose = (t, a, lt) => {
    const sw = Math.sin(t * 1.1);
    const sw2 = Math.sin(t * 0.55);
    const p = {
      pv: [0.03, 0, sw * 0.05] as [number, number, number],
      sp: [0.05, 0, -sw * 0.04] as [number, number, number],
      ch: [0, sw2 * 0.06, 0] as [number, number, number],
      hd: [0.05 - sw * 0.04, sw2 * 0.2, sw * 0.06] as [number, number, number],
      rootRY: sw2 * 0.1,
      rootY: Math.abs(sw) * 0.008,
      sL: [0.3, 0, 0.14] as [number, number, number],
      eL: [0.9, 0, 0.1] as [number, number, number],
      sR: [0.15, 0, -0.25] as [number, number, number],
      eR: [0.35, 0, -0.1] as [number, number, number],
      wL: [0, 0, 0.2] as [number, number, number],
      wR: undefined as [number, number, number] | undefined,
      ex: undefined as number | undefined,
    };
    if (a === 'a1') {
      const w = clamp(lt * 1.8, 0, 1);
      p.eL = [0.9 + 1.1 * w, 0, 0.1];
      p.sL = [0.3 + 0.2 * w, 0, 0.14];
      p.wL = [-0.5 * w, 0, 0];
      p.hd = [0.4 * w, 0.1 * w, 0];
      p.ex = 0.35 * w;
    }
    if (a === 'a2') {
      const w = clamp(lt * 1.6, 0, 1);
      p.sR = [0.15 + 0.7 * w, 0, -0.3];
      p.eR = [0.35 + 0.6 * w, 0, -0.1];
      p.wR = [-0.9 * w, 0, 0];
      p.hd = [-0.05, -0.15 * w, 0.12 * w];
      p.sp = [0.05 - 0.06 * w, 0, 0];
    }
    return p;
  };
  c.fx = (t) => {
    lid.rotation.x = -1.9 + Math.sin(t * 0.8) * 0.15;
  };
  return finalize(c);
}

/* ============================== 7 · SUPERMAN ============================== */
export function buildSuperman(): BuiltCharacter {
  const c = baseChar('superman', { sw: 0.58, cw: 0.46, ww: 0.3, hw: 0.36, ua: 0.32, fa: 0.29, ar: 0.068, tl: 0.46, sl: 0.45, tr: 0.095, sr: 0.068, hr: 0.108 });
  const rig = c.rig;
  const J = rig.j;
  const skin = std(0xe0aa85, 0.5, 0, { bumpMap: getFBump(), bumpScale: 0.004 });
  const blueM = std(0x1f3fae, 0.42, 0, { bumpMap: getFBump(), bumpScale: 0.008, envMapIntensity: 0.85 });
  const redM = std(0xb01e28, 0.45, 0, { envMapIntensity: 0.7 });
  const yellowM = std(0xe8b83a, 0.3, 0.6);
  const capeM = std(0xa01820, 0.68, 0, { side: T.DoubleSide, envMapIntensity: 0.4 });

  torsoLathes(rig, [[0.22, 0], [0.17, 0.16], [0.19, 0.3], [0.27, 0.46], [0.29, 0.56], [0.11, 0.62]], blueM, { z: 0.68 });
  for (const sg of [1, -1]) mesh(SPH(), blueM, J.ch, [sg * 0.105, 0.11, 0.17], [0.115, 0.075, 0.06]);
  for (let r = 0; r < 3; r++) for (const sg of [1, -1]) mesh(SPH(), blueM, J.pv, [sg * 0.05, 0.22 - r * 0.07, 0.13], [0.05, 0.032, 0.028]);

  const embGeo = new T.PlaneGeometry(0.3, 0.24, 10, 8);
  const ep = embGeo.attributes.position;
  for (let i = 0; i < ep.count; i++) {
    const x = ep.getX(i);
    ep.setZ(i, 0.045 * Math.cos((x / 0.15) * 1.1));
  }
  embGeo.computeVertexNormals();
  const emb = mesh(embGeo, new T.MeshBasicMaterial({ map: emblemTex('S'), transparent: true }), J.ch, [0, 0.09, 0.195], [1, 1, 1], [0.06, 0, 0]);
  emb.castShadow = false;

  torsoLathes(rig, [[0.225, 0], [0.23, 0.08], [0.2, 0.14]], redM, { y: -0.08, z: 0.7 });
  mesh(torGeo(0.19, 0.022), yellowM, J.pv, [0, 0.07, 0], [1, 1, 0.7], [Math.PI / 2, 0, 0]);
  mesh(BOX(), yellowM, J.pv, [0, 0.07, 0.15], [0.05, 0.04, 0.015]);

  for (const s of ['L', 'R'] as const) {
    limbSeg(J['h' + s], 0.46, 0.095, blueM);
    limbSeg(J['k' + s], 0.45, 0.068, blueM);
    limbSeg(J['s' + s], 0.32, 0.068, blueM);
    limbSeg(J['e' + s], 0.29, 0.058, blueM);
    makeShoe(J['a' + s], { color: 0xb01e28, sole: 0x7a1218, len: 0.28, bootH: 0.2, cuff: 0xb01e28, shaftR: 0.075 });
  }
  makeHand(J.wL, skin, { side: 'L', curl: 0.7 });
  makeHand(J.wR, skin, { side: 'R', curl: 0.7 });

  makeHead(rig, {
    skin,
    fw: 1.05,
    jaw: 0.45,
    chin: 0.32,
    cheek: 0.12,
    brow: 0.22,
    iris: 0x2a5abe,
    lip: 0xa06a55,
    style: 'soft',
    color: 0x10121a,
    angle: 0.04,
    hair: (g) => {
      hairCap(g, 0x10121a, { depth: 0.52, noise: 0.005, rough: 0.35, sheen: true });
      tube([[0.01, 0.19, 0.095], [0.03, 0.165, 0.1], [0.015, 0.15, 0.102], [0.03, 0.14, 0.098]], 0.006, std(0x10121a, 0.35, 0, { envMapIntensity: 1.1 }), g, 14);
    },
  });
  mesh(CYL(), skin, J.nk, [0, 0.02, 0], [0.05, 0.1, 0.05]);

  const cape = new Cloth(J.ch, 0.68, 1.55, 18, 24, capeM, { pos: [0, 0.18, -0.18], rot: [0.16, 0, 0], amp: 0.06, bow: 0.12 });
  c.cloths.push(cape);

  const beams: T.Mesh[] = [];
  for (const sg of [1, -1]) {
    const b = mesh(CYL(), new T.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }), J.hd, [sg * 0.037, 0.112, 1.3], [0.006, 2.4, 0.006], [Math.PI / 2, 0, 0]);
    b.castShadow = false;
    b.raycast = NO_RAY;
    beams.push(b);
  }
  const hoverGlow = sprite(0xffd23d, 1.4, c.root, [0, 0.1, 0], 0);
  hoverGlow.raycast = NO_RAY;

  c.pose = (t, a, lt) => {
    const b = Math.sin(t * 0.8);
    const p = {
      sp: [-0.06, 0, 0] as [number, number, number],
      ch: [-0.05, b * 0.02, 0] as [number, number, number],
      hd: [-0.06 + b * 0.02, Math.sin(t * 0.35) * 0.14, 0] as [number, number, number],
      sL: [0.02, 0, 0.2] as [number, number, number],
      sR: [0.02, 0, -0.2] as [number, number, number],
      eL: [0.15, 0, 0.04] as [number, number, number],
      eR: [0.15, 0, -0.04] as [number, number, number],
      rootRY: Math.sin(t * 0.18) * 0.05,
      rootY: undefined as number | undefined,
      lift: undefined as number | undefined,
      hL: undefined as [number, number, number] | undefined,
      hR: undefined as [number, number, number] | undefined,
      kL: undefined as [number, number, number] | undefined,
      kR: undefined as [number, number, number] | undefined,
      aL: undefined as [number, number, number] | undefined,
      aR: undefined as [number, number, number] | undefined,
    };
    if (a === 'a1') {
      const w = clamp(lt * 1.2, 0, 1);
      p.rootY = 0.5 * w + Math.sin(t * 1.4) * 0.06 * w;
      p.lift = w;
      p.hL = [-0.18 * w, 0, 0.03];
      p.hR = [-0.18 * w, 0, -0.03];
      p.kL = [-0.3 * w + 0.04, 0, 0];
      p.kR = [-0.3 * w + 0.04, 0, 0];
      p.aL = [0.3 * w, 0, 0];
      p.aR = [0.3 * w, 0, 0];
      p.sL = [-0.1 * w, 0, 0.45 * w + 0.2];
      p.sR = [-0.1 * w, 0, -0.45 * w - 0.2];
      p.sp = [-0.06 + 0.1 * w, 0, 0];
      p.hd = [-0.1 * w, 0, 0];
    }
    if (a === 'a2') {
      const w = clamp(lt * 2, 0, 1);
      p.hd = [-0.1 * w, 0, 0];
      p.ch = [-0.05 - 0.05 * w, 0, 0];
      p.sL = [0.02, 0, 0.3 * w + 0.2];
      p.sR = [0.02, 0, -0.3 * w - 0.2];
    }
    return p;
  };
  c.fx = (t, dt, a, lt) => {
    let heat = 0;
    if (a === 'a2' && lt > 0.5) {
      const ph = (lt - 0.5) % 2.2;
      if (ph < 0.9) heat = Math.sin((ph / 0.9) * Math.PI);
    }
    beams.forEach((b) => {
      (b.material as T.MeshBasicMaterial).opacity = damp((b.material as T.MeshBasicMaterial).opacity, heat * 0.85, dt * 10);
      b.scale.x = b.scale.z = 0.006 + heat * 0.004;
    });
    hoverGlow.material.opacity = damp(hoverGlow.material.opacity, a === 'a1' ? 0.3 : 0, dt * 4);
    hoverGlow.position.y = 0.15 + Math.sin(t * 1.4) * 0.05;
  };
  return finalize(c);
}

/* ============================== 8 · STEVE HARRINGTON (Stranger Things) ============================== */
export function buildSteve(): BuiltCharacter {
  const c = baseChar('hawkins', { sw: 0.45, cw: 0.34, ww: 0.29, hw: 0.31, ua: 0.29, fa: 0.26, ar: 0.05, tl: 0.43, sl: 0.42, tr: 0.07, sr: 0.052, hr: 0.106 });
  const rig = c.rig;
  const J = rig.j;
  const skin = std(0xdfa884, 0.52, 0, { bumpMap: getFBump(), bumpScale: 0.004 });
  const white = fab('#ece7da');
  const navy = fab('#22304e');
  const red = fab('#a5252a');
  const sockM = fab('#e8e4d8');

  torsoLathes(rig, [[0.18, 0], [0.16, 0.16], [0.17, 0.3], [0.21, 0.46], [0.225, 0.56], [0.09, 0.62]], white, { fold: 0.01, z: 0.7 });
  mesh(BOX(), navy, J.ch, [0, 0.16, -0.09], [0.24, 0.14, 0.02], [-0.5, 0, 0]);
  for (const sg of [1, -1]) mesh(BOX(), navy, J.ch, [sg * 0.07, 0.1, 0.16], [0.09, 0.16, 0.015], [0.15, 0, sg * 0.35]);
  mesh(SPHL(), red, J.ch, [0, 0.08, 0.16], [0.03, 0.035, 0.02]);
  mesh(BOX(), red, J.ch, [0.02, -0.02, 0.15], [0.035, 0.14, 0.012], [0.1, 0, 0.1]);
  const tag = mesh(PLN(), new T.MeshBasicMaterial({ map: patchTex('STEVE', '#ece7da', '#22304e') }), J.ch, [0.1, 0.1, 0.162], [0.09, 0.045, 1], [0.1, 0, 0]);
  tag.castShadow = false;
  torsoLathes(rig, [[0.185, -0.02], [0.19, 0.06], [0.17, 0.12]], navy, { y: -0.1, z: 0.72 });

  for (const s of ['L', 'R'] as const) {
    limbSeg(J['h' + s], 0.43, 0.068, skin);
    mesh(new T.CapsuleGeometry(0.075, 0.13, 4, 12), navy, J['h' + s], [0, -0.13, 0]);
    limbSeg(J['k' + s], 0.2, 0.054, skin);
    mesh(CYL(), sockM, J['k' + s], [0, -0.28, 0], [0.058, 0.2, 0.058]);
    mesh(CYL(), red, J['k' + s], [0, -0.2, 0], [0.059, 0.02, 0.059]);
    mesh(CYL(), navy, J['k' + s], [0, -0.23, 0], [0.059, 0.015, 0.059]);
    limbSeg(J['s' + s], 0.29, 0.052, white);
    limbSeg(J['e' + s], 0.26, 0.046, skin);
    mesh(CYL(), navy, J['s' + s], [0, -0.27, 0], [0.054, 0.025, 0.054]);
    makeShoe(J['a' + s], { color: 0xe4e0d4, sole: 0xc9c4b4, len: 0.26, laces: 0x22304e, stripe: 0xa5252a });
  }
  const hL = makeHand(J.wL, skin, { side: 'L', curl: 0.45 });
  const hR = makeHand(J.wR, skin, { side: 'R', curl: 0.6 });

  const bat = new T.Group();
  hR.g.add(bat);
  bat.position.set(0, -0.06, 0.02);
  bat.rotation.x = -2.2;
  const wood = std(0x8a6238, 0.5, 0, { map: fabricTex('#8a6238') });
  mesh(CYL(), wood, bat, [0, -0.3, 0], [0.034, 0.5, 0.034]);
  mesh(CYL(), wood, bat, [0, -0.02, 0], [0.018, 0.14, 0.018]);
  mesh(SPHL(), wood, bat, [0, 0.05, 0], [0.022, 0.015, 0.022]);
  for (let i = 0; i < 8; i++) {
    const a = rnd(Math.PI * 2);
    const y = -0.2 - rnd(0.25);
    mesh(CONE(), std(0x9a9aa2, 0.3, 0.8), bat, [Math.cos(a) * 0.036, y, Math.sin(a) * 0.036], [0.004, 0.045, 0.004], [Math.cos(a) * 1.5, 0, -Math.sin(a) * 1.5]);
  }

  const walkie = new T.Group();
  hL.g.add(walkie);
  walkie.position.set(0, -0.08, 0.02);
  mesh(BOX(), std(0x1c1e24, 0.5), walkie, [0, 0, 0], [0.055, 0.15, 0.035]);
  mesh(CYL(), std(0x14161a, 0.4), walkie, [0.015, 0.13, 0], [0.004, 0.12, 0.004]);
  mesh(BOX(), std(0x3a3e46, 0.6), walkie, [0, 0.02, 0.019], [0.04, 0.05, 0.004]);
  const led = mesh(SPHL(), std(0xff2e63, 0.3, 0, { emissive: 0xff2e63, emissiveIntensity: 0 }), walkie, [-0.015, 0.06, 0.019], [0.006, 0.006, 0.006]);
  led.castShadow = false;

  makeHead(rig, {
    skin,
    fw: 1,
    jaw: 0.34,
    chin: 0.26,
    cheek: 0.2,
    brow: 0.18,
    iris: 0x5a4a2a,
    lip: 0xa56a55,
    style: 'grin',
    color: 0x3a2a18,
    angle: 0.1,
    hair: (g) => {
      const hm = std(0x3a2a18, 0.5, 0, { envMapIntensity: 1 });
      hairCap(g, 0x3a2a18, { depth: 0.58, noise: 0.012, nf: 10, rough: 0.45, sheen: true, lift: 0.012 });
      for (let i = 0; i < 7; i++) {
        const a = -0.9 + i * 0.3;
        mesh(SPH(), hm, g, [Math.sin(a) * 0.07, 0.215 + rnd(0.02), Math.cos(a) * 0.06 - 0.02], [0.045, 0.04, 0.045]);
      }
      mesh(SPH(), hm, g, [0, 0.24, 0.05], [0.07, 0.045, 0.06]);
      mesh(SPH(), std(0x4a3620, 0.45, 0, { envMapIntensity: 1.1 }), g, [0.03, 0.235, 0.06], [0.04, 0.03, 0.035]);
    },
  });

  const hat = new T.Group();
  J.hd.add(hat);
  hat.position.set(0, 0.235, -0.005);
  hat.rotation.x = -0.06;
  mesh(CYL(), white, hat, [0, 0.02, 0], [0.085, 0.05, 0.088]);
  mesh(CYL(), white, hat, [0, -0.005, 0], [0.095, 0.015, 0.098]);
  const band = mesh(CYL(), new T.MeshBasicMaterial({ map: patchTex('SCOOPS AHOY', '#22304e', '#ece7da', 15) }), hat, [0, 0.012, 0], [0.0865, 0.03, 0.0895]);
  band.castShadow = false;
  mesh(CYL(), skin, J.nk, [0, 0.02, 0], [0.044, 0.09, 0.044]);

  c.pose = (t, a, lt) => {
    const b = Math.sin(t * 1.05);
    const p = {
      pv: [0, 0, b * 0.03] as [number, number, number],
      sp: [0.03, 0, 0] as [number, number, number],
      hd: [b * 0.03, Math.sin(t * 0.5) * 0.22, 0] as [number, number, number],
      rootRY: Math.sin(t * 0.3) * 0.06,
      sL: [0.1, 0, 0.15] as [number, number, number],
      eL: [0.9, 0, 0.15] as [number, number, number],
      sR: [-0.45, 0, -0.35] as [number, number, number],
      eR: [2.1, 0, -0.3] as [number, number, number],
      wR: [0, 0, 0.2] as [number, number, number],
      wL: undefined as [number, number, number] | undefined,
      ch: undefined as [number, number, number] | undefined,
      ex: 0.05,
    };
    if (a === 'a1') {
      const w = clamp(lt * 2.2, 0, 1);
      const swing = Math.sin(clamp((lt - 0.6) * 2.4, 0, 1) * Math.PI);
      p.sR = [-0.45 + 1.4 * w, 0, -0.35 + 0.2 * w];
      p.eR = [2.1 - 1.5 * w, 0, -0.3 + 0.3 * w];
      p.sL = [0.1 + 0.8 * w, 0, 0.3];
      p.eL = [0.9 + 0.4 * w, 0, 0.2];
      p.ch = [0.03, -0.3 * swing, 0];
      p.sp = [0.03, 0.2 * swing, 0];
      p.hd = [0, 0.3 * swing, 0];
    }
    if (a === 'a2') {
      const w = clamp(lt * 1.8, 0, 1);
      p.eL = [0.9 + 1.25 * w, 0, 0.15];
      p.sL = [0.1 + 0.25 * w, 0, 0.15];
      p.wL = [0, 0, -0.4 * w];
      p.hd = [0.12 * w, -0.1 * w, 0];
    }
    return p;
  };
  c.fx = (t, dt, a) => {
    const l = a === 'a2' ? (Math.sin(t * 10) > 0 ? 1.6 : 0.2) : 0;
    (led.material as T.MeshStandardMaterial).emissiveIntensity = damp((led.material as T.MeshStandardMaterial).emissiveIntensity, l, dt * 10);
    bat.rotation.x = damp(bat.rotation.x, a === 'a1' ? -1.1 : -2.2, dt * 5);
  };
  return finalize(c);
}

export const CHARACTER_BUILDERS: Record<CharacterId, () => BuiltCharacter> = {
  light: buildVale,
  cipher: buildNull,
  potter: buildPotter,
  spider: buildSpider,
  batman: buildBatman,
  pirate: buildPirate,
  superman: buildSuperman,
  hawkins: buildSteve,
};
