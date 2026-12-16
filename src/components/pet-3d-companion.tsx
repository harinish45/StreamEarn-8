'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type PetThemeKey =
  | 'light'
  | 'dark-web-series'
  | 'harry-potter'
  | 'spider-man'
  | 'batman'
  | 'pirates-of-the-caribbean'
  | 'superman'
  | 'stranger-things';

interface Pet3DCompanionProps {
  themeKey: PetThemeKey;
  triggerSeq: number;
  fallbackImage: string;
}

const ACCENTS: Record<PetThemeKey, { key: number; rim: number }> = {
  light: { key: 0xfff1d6, rim: 0xe8b34b },
  'dark-web-series': { key: 0xbfffd9, rim: 0x39ff88 },
  'harry-potter': { key: 0xffd9a0, rim: 0xf2c14e },
  'spider-man': { key: 0xfff0e8, rim: 0x3d5bff },
  batman: { key: 0xcfe0ff, rim: 0xfacc15 },
  'pirates-of-the-caribbean': { key: 0xffe2b0, rim: 0x2dd4bf },
  superman: { key: 0xfff3d0, rim: 0x3d6bff },
  'stranger-things': { key: 0xffc9d9, rim: 0xff2e63 },
};

const std = (c: number, r = 0.55, m = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra });

const addMesh = (
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  parent: THREE.Object3D,
  p?: [number, number, number],
  s?: [number, number, number],
  r?: [number, number, number],
) => {
  const m = new THREE.Mesh(geo, mat);
  if (p) m.position.set(p[0], p[1], p[2]);
  if (s) m.scale.set(s[0], s[1], s[2]);
  if (r) m.rotation.set(r[0], r[1], r[2]);
  parent.add(m);
  return m;
};

type JointMap = Record<string, THREE.Group>;

function buildCharacter(themeKey: PetThemeKey) {
  const root = new THREE.Group();
  const inner = new THREE.Group();
  root.add(inner);

  const tl = 0.43;
  const sl = 0.42;
  const sw = themeKey === 'batman' || themeKey === 'superman' ? 0.54 : 0.44;
  const ua = 0.29;
  const fa = 0.26;
  const hw = 0.31;
  const hipY = tl + sl + 0.07;

  const J: JointMap = {
    pv: new THREE.Group(),
    sp: new THREE.Group(),
    ch: new THREE.Group(),
    nk: new THREE.Group(),
    hd: new THREE.Group(),
  };
  J.pv.position.y = hipY;
  inner.add(J.pv);
  J.sp.position.y = 0.14;
  J.pv.add(J.sp);
  J.ch.position.y = 0.24;
  J.sp.add(J.ch);
  J.nk.position.set(0, 0.2, 0.01);
  J.ch.add(J.nk);
  J.hd.position.set(0, 0.075, 0.01);
  J.nk.add(J.hd);

  for (const side of ['L', 'R'] as const) {
    const sg = side === 'L' ? 1 : -1;
    J[`s${side}`] = new THREE.Group();
    J[`s${side}`].position.set((sg * sw) / 2, 0.155, 0);
    J.ch.add(J[`s${side}`]);
    J[`e${side}`] = new THREE.Group();
    J[`e${side}`].position.y = -ua;
    J[`s${side}`].add(J[`e${side}`]);
    J[`w${side}`] = new THREE.Group();
    J[`w${side}`].position.y = -fa;
    J[`e${side}`].add(J[`w${side}`]);

    J[`h${side}`] = new THREE.Group();
    J[`h${side}`].position.set((sg * hw) / 2, -0.03, 0);
    J.pv.add(J[`h${side}`]);
    J[`k${side}`] = new THREE.Group();
    J[`k${side}`].position.y = -tl;
    J[`h${side}`].add(J[`k${side}`]);
    J[`a${side}`] = new THREE.Group();
    J[`a${side}`].position.y = -sl;
    J[`k${side}`].add(J[`a${side}`]);
  }

  const SPH = new THREE.SphereGeometry(1, 20, 14);
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const CYL = new THREE.CylinderGeometry(1, 1, 1, 16);
  const CONE = new THREE.ConeGeometry(1, 1, 16);
  const TOR = new THREE.TorusGeometry(0.022, 0.0025, 8, 20);

  const skinMap: Record<PetThemeKey, number> = {
    light: 0xd9a583,
    'dark-web-series': 0xc9a180,
    'harry-potter': 0xe3b391,
    'spider-man': 0xc11f24,
    batman: 0xd0a080,
    'pirates-of-the-caribbean': 0xc08a5a,
    superman: 0xe0aa85,
    'stranger-things': 0xdfa884,
  };

  const suitMap: Record<PetThemeKey, { torso: number; legs: number; accent: number; hair: number; shoe: number }> = {
    light: { torso: 0x232a3a, legs: 0x1e2433, accent: 0xd8a84b, hair: 0x2a1c10, shoe: 0x241610 },
    'dark-web-series': { torso: 0x15181d, legs: 0x1a1e24, accent: 0x39ff88, hair: 0x111111, shoe: 0x1c1f26 },
    'harry-potter': { torso: 0x17151a, legs: 0x2e2e36, accent: 0xa51f1f, hair: 0x14100c, shoe: 0x14100c },
    'spider-man': { torso: 0xc11f24, legs: 0x232a6e, accent: 0x0d0d12, hair: 0xc11f24, shoe: 0xc11f24 },
    batman: { torso: 0x232830, legs: 0x181c22, accent: 0xfacc15, hair: 0x14171c, shoe: 0x101318 },
    'pirates-of-the-caribbean': { torso: 0x4a3220, legs: 0x4a3a30, accent: 0x8e2a24, hair: 0x1a120a, shoe: 0x241812 },
    superman: { torso: 0x1f3fae, legs: 0x1f3fae, accent: 0xb01e28, hair: 0x10121a, shoe: 0xb01e28 },
    'stranger-things': { torso: 0xece7da, legs: 0x22304e, accent: 0xa5252a, hair: 0x3a2a18, shoe: 0xe4e0d4 },
  };

  const pal = suitMap[themeKey];
  const skinMat = std(skinMap[themeKey], 0.55);
  const torsoMat = std(pal.torso, 0.55, themeKey === 'batman' ? 0.35 : 0.05);
  const legMat = std(pal.legs, 0.7);
  const accMat = std(pal.accent, 0.4, themeKey === 'light' || themeKey === 'batman' ? 0.6 : 0.1);
  const shoeMat = std(pal.shoe, 0.45);
  const hairMat = std(pal.hair, 0.6);

  // Sculpted torso
  addMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.18, 0),
        new THREE.Vector2(0.15, 0.16),
        new THREE.Vector2(0.17, 0.3),
        new THREE.Vector2(0.22, 0.46),
        new THREE.Vector2(0.24, 0.56),
        new THREE.Vector2(0.09, 0.62),
      ],
      28,
    ),
    torsoMat,
    J.pv,
    [0, -0.05, 0],
    [1, 1, 0.68],
  );

  // Limbs & boots
  for (const s of ['L', 'R'] as const) {
    addMesh(new THREE.CapsuleGeometry(0.072, tl - 0.14, 4, 10), legMat, J[`h${s}`], [0, -tl / 2, 0]);
    addMesh(new THREE.CapsuleGeometry(0.054, sl - 0.1, 4, 10), legMat, J[`k${s}`], [0, -sl / 2, 0]);
    addMesh(BOX, shoeMat, J[`a${s}`], [0, -0.025, 0.04], [0.1, 0.045, 0.22]);

    addMesh(new THREE.CapsuleGeometry(0.05, ua - 0.1, 4, 10), torsoMat, J[`s${s}`], [0, -ua / 2, 0]);
    addMesh(new THREE.CapsuleGeometry(0.044, fa - 0.09, 4, 10), themeKey === 'stranger-things' ? skinMat : torsoMat, J[`e${s}`], [0, -fa / 2, 0]);
    addMesh(SPH, themeKey === 'batman' || themeKey === 'dark-web-series' ? hairMat : skinMat, J[`w${s}`], [0, -0.04, 0], [0.042, 0.055, 0.032]);
  }

  // Neck & Head
  addMesh(CYL, themeKey === 'batman' || themeKey === 'spider-man' ? torsoMat : skinMat, J.nk, [0, 0.02, 0], [0.044, 0.085, 0.044]);
  addMesh(SPH, themeKey === 'batman' ? hairMat : skinMat, J.hd, [0, 0.1, 0.005], [0.098, 0.118, 0.104]);

  // Eyes
  const eyeL = new THREE.Group();
  const eyeR = new THREE.Group();
  eyeL.position.set(0.038, 0.112, 0.094);
  eyeR.position.set(-0.038, 0.112, 0.094);
  J.hd.add(eyeL, eyeR);

  const eyeColor =
    themeKey === 'batman' || themeKey === 'spider-man'
      ? 0xf8fafc
      : themeKey === 'dark-web-series'
        ? 0x39ff88
        : 0x1e293b;
  const eyeMat = std(eyeColor, 0.25, 0, {
    emissive: themeKey === 'dark-web-series' || themeKey === 'batman' ? eyeColor : 0x000000,
    emissiveIntensity: themeKey === 'dark-web-series' ? 0.9 : 0.45,
  });
  addMesh(SPH, eyeMat, eyeL, [0, 0, 0], [0.017, themeKey === 'batman' ? 0.008 : 0.015, 0.01]);
  addMesh(SPH, eyeMat, eyeR, [0, 0, 0], [0.017, themeKey === 'batman' ? 0.008 : 0.015, 0.01]);

  // Theme-specific signature details
  if (themeKey === 'batman') {
    // Ears + utility belt + dark cape
    for (const sg of [1, -1]) {
      addMesh(CONE, hairMat, J.hd, [sg * 0.052, 0.245, -0.01], [0.018, 0.08, 0.015], [0, 0, sg * -0.1]);
    }
    addMesh(new THREE.TorusGeometry(0.18, 0.024, 8, 24), accMat, J.pv, [0, 0.04, 0], [1, 1, 0.7], [Math.PI / 2, 0, 0]);
    addMesh(new THREE.PlaneGeometry(0.58, 1.35), std(0x0b0e14, 0.75, 0, { side: THREE.DoubleSide }), J.ch, [0, -0.5, -0.17], [1, 1, 1], [0.14, 0, 0]);
  } else if (themeKey === 'superman') {
    // Red trunks, gold emblem, flowing red cape
    addMesh(BOX, accMat, J.ch, [0, 0.09, 0.165], [0.16, 0.12, 0.02]);
    addMesh(new THREE.PlaneGeometry(0.62, 1.4), std(0xa01820, 0.68, 0, { side: THREE.DoubleSide }), J.ch, [0, -0.52, -0.17], [1, 1, 1], [0.16, 0, 0]);
    addMesh(new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat, J.hd, [0, 0.106, 0], [0.103, 0.122, 0.108]);
  } else if (themeKey === 'harry-potter') {
    // Glasses, crimson/gold scarf, wand
    addMesh(TOR, std(0x14100c, 0.35, 0.4), J.hd, [0.038, 0.112, 0.102]);
    addMesh(TOR, std(0x14100c, 0.35, 0.4), J.hd, [-0.038, 0.112, 0.102]);
    addMesh(new THREE.TorusGeometry(0.08, 0.026, 8, 20), accMat, J.nk, [0, 0.01, 0], [1, 1, 0.85], [Math.PI / 2, 0, 0]);
    addMesh(CYL, std(0x5a3a20, 0.5), J.wR, [0, -0.18, 0.08], [0.008, 0.28, 0.008], [1.1, 0, 0]);
    addMesh(new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat, J.hd, [0, 0.106, 0], [0.105, 0.124, 0.108]);
  } else if (themeKey === 'dark-web-series') {
    // Dark Faraday hood
    addMesh(
      new THREE.SphereGeometry(1, 24, 18, Math.PI / 2 + 0.72, Math.PI * 2 - 1.44, 0, Math.PI * 0.78),
      torsoMat,
      J.hd,
      [0, 0.1, 0.006],
      [0.126, 0.142, 0.13],
    );
    addMesh(BOX, accMat, J.ch, [0.07, 0.15, 0.15], [0.02, 0.02, 0.01]);
  } else if (themeKey === 'pirates-of-the-caribbean') {
    // Tricorn hat + red sash + compass
    addMesh(CYL, std(0x241a10, 0.6), J.hd, [0, 0.21, -0.01], [0.13, 0.02, 0.14]);
    addMesh(SPH, std(0x241a10, 0.6), J.hd, [0, 0.23, -0.01], [0.1, 0.055, 0.105]);
    addMesh(new THREE.TorusGeometry(0.175, 0.04, 8, 24), accMat, J.pv, [0, 0.08, 0], [1, 1, 0.72], [Math.PI / 2, 0, 0]);
  } else if (themeKey === 'stranger-things') {
    // Scoops Ahoy hat + hair + nail bat
    addMesh(new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat, J.hd, [0, 0.112, 0], [0.108, 0.126, 0.11]);
    addMesh(CYL, std(0xece7da, 0.6), J.hd, [0, 0.235, 0], [0.085, 0.045, 0.085]);
    addMesh(CYL, std(0x8a6238, 0.5), J.wR, [0, -0.2, 0.05], [0.026, 0.42, 0.026], [-0.4, 0, 0]);
  } else if (themeKey === 'light') {
    // Executive tie + briefcase
    addMesh(BOX, accMat, J.ch, [0, 0.04, 0.155], [0.04, 0.22, 0.012]);
    addMesh(BOX, std(0x2a1c12, 0.4), J.wL, [0, -0.18, 0], [0.28, 0.22, 0.08]);
    addMesh(new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat, J.hd, [0, 0.106, 0], [0.102, 0.122, 0.106]);
  }

  return { root, inner, J, eyeL, eyeR };
}

export function Pet3DCompanion({ themeKey, triggerSeq, fallbackImage }: Pet3DCompanionProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const pulseRef = useRef(0);

  useEffect(() => {
    if (triggerSeq > 0) pulseRef.current = 1.1;
  }, [triggerSeq]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const w = host.clientWidth || 150;
    const h = host.clientHeight || 175;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 30);
    camera.position.set(0.32, 1.32, 3.15);
    camera.lookAt(0, 0.96, 0);

    const lights = ACCENTS[themeKey] || ACCENTS.light;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.15));
    const key = new THREE.DirectionalLight(lights.key, 2.1);
    key.position.set(2.2, 3.2, 2.8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(lights.rim, 1.5);
    rim.position.set(-2.4, 2.0, -2.0);
    scene.add(rim);

    // Subtle floating pedestal disc
    const disc = addMesh(
      new THREE.CylinderGeometry(0.55, 0.62, 0.06, 28),
      std(0x161922, 0.4, 0.4),
      scene,
      [0, -0.03, 0],
    );
    disc.receiveShadow = false;
    addMesh(
      new THREE.TorusGeometry(0.57, 0.015, 8, 32),
      std(lights.rim, 0.25, 0.3, { emissive: lights.rim, emissiveIntensity: 1.4 }),
      scene,
      [0, 0.005, 0],
      [1, 1, 1],
      [Math.PI / 2, 0, 0],
    );

    const char = buildCharacter(themeKey);
    scene.add(char.root);

    const clock = new THREE.Clock();
    let rafId = 0;
    let blinkT = 2.4;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      if (pulseRef.current > 0) {
        pulseRef.current = Math.max(0, pulseRef.current - dt);
      }
      const act = pulseRef.current;

      // Gentle idle + click signature wave
      char.root.rotation.y = Math.sin(t * 0.6) * 0.22 + (act > 0 ? Math.sin(act * Math.PI * 2) * 0.35 : 0);
      char.inner.position.y = Math.sin(t * 1.8) * 0.015 + (act > 0 ? Math.sin(act * Math.PI) * 0.09 : 0);
      char.J.hd.rotation.y = Math.sin(t * 0.75) * 0.14;
      char.J.hd.rotation.x = Math.sin(t * 1.2) * 0.04;
      char.J.sL.rotation.z = 0.14 + Math.sin(t * 1.6) * 0.03;
      char.J.sR.rotation.z = -0.14 - Math.sin(t * 1.6) * 0.03;
      char.J.sR.rotation.x = act > 0 ? Math.sin(act * Math.PI) * 1.25 : 0.06;

      blinkT -= dt;
      if (blinkT < -0.14) blinkT = 2.4 + Math.random() * 2.8;
      const blinkScale = blinkT < 0 ? 1 - 0.9 * Math.abs(Math.sin((Math.PI * -blinkT) / 0.14)) : 1;
      char.eyeL.scale.y = blinkScale;
      char.eyeR.scale.y = blinkScale;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [themeKey]);

  if (webglFailed) {
    return <img className="theme-pet-image" src={fallbackImage} alt="" draggable={false} />;
  }

  return <div ref={hostRef} className="h-[145px] w-[124px] sm:h-[172px] sm:w-[146px]" />;
}
