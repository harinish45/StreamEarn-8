'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';

const OFFICE_THEMES: Record<string, { bg: string; wall: string; wood: string; carpet: string; glass: string; hemiSky: string; hemiGround: string; hemiInt: number; sun: string; sunInt: number }> = {
  Light: { bg: '#dfe6ef', wall: '#eef2f6', wood: '#ffffff', carpet: '#c8d0d8', glass: '#e0f2fe', hemiSky: '#ffffff', hemiGround: '#94a3b8', hemiInt: 0.95, sun: '#fff8ed', sunInt: 2.2 },
  'Dark Web Series': { bg: '#050b09', wall: '#182124', wood: '#5f6b64', carpet: '#38444a', glass: '#10b981', hemiSky: '#1b3b2d', hemiGround: '#040807', hemiInt: 0.55, sun: '#9fffe0', sunInt: 0.85 },
  'Harry Potter': { bg: '#160e07', wall: '#544130', wood: '#9e805d', carpet: '#6b5a48', glass: '#ffd9a0', hemiSky: '#ffcf8a', hemiGround: '#2e1d0d', hemiInt: 0.65, sun: '#ffb347', sunInt: 1.35 },
  'Spider-Man': { bg: '#090e1c', wall: '#232a3b', wood: '#70788c', carpet: '#4a5262', glass: '#3b82f6', hemiSky: '#4b6cff', hemiGround: '#1a0a0e', hemiInt: 0.6, sun: '#93c5fd', sunInt: 1.05 },
  Batman: { bg: '#06080f', wall: '#1c222d', wood: '#5e6778', carpet: '#38404d', glass: '#facc15', hemiSky: '#334155', hemiGround: '#020408', hemiInt: 0.5, sun: '#e2e8f0', sunInt: 0.9 },
  'Pirates of the Caribbean': { bg: '#081519', wall: '#463726', wood: '#876d4f', carpet: '#574a3b', glass: '#2dd4bf', hemiSky: '#5eead4', hemiGround: '#1f140a', hemiInt: 0.62, sun: '#ffd9a0', sunInt: 1.25 },
  Superman: { bg: '#d8ecff', wall: '#edf4fc', wood: '#ffffff', carpet: '#c4d4e6', glass: '#ffffff', hemiSky: '#ffffff', hemiGround: '#93c5fd', hemiInt: 1.0, sun: '#ffffff', sunInt: 2.35 },
  'Stranger Things': { bg: '#110509', wall: '#2b1b1f', wood: '#66504d', carpet: '#4a3a3d', glass: '#ef4444', hemiSky: '#6b1824', hemiGround: '#070204', hemiInt: 0.52, sun: '#fca5a5', sunInt: 0.85 },
};

export type CyberStationId =
  | 'blue-curated'
  | 'ai-curated'
  | 'web-curated'
  | 'classic-blue'
  | 'classic-cloud'
  | 'classic-offense';

interface CyberOffice3DProps {
  activeStation: CyberStationId;
  onSelectStation: (stationId: CyberStationId) => void;
  stationMeta: Record<CyberStationId, { label: string; shortLabel: string; color: string; count: number; collection: 'curated' | 'classic' }>;
}

const DEFAULT_CAM_POS = new THREE.Vector3(10.2, 14.2, 10.6);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.35, 0);

function makeCanvasTexture(w: number, h: number, fn: (g: CanvasRenderingContext2D, width: number, height: number) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) fn(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function CyberOffice3D({ activeStation, onSelectStation, stationMeta }: CyberOffice3DProps) {
  const { theme } = useTheme();
  const mountRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelectStation);
  const activeRef = useRef(activeStation);
  const themeRef = useRef(theme);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; title: string; subtitle: string; color: string } | null>(null);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    onSelectRef.current = onSelectStation;
  }, [onSelectStation]);

  useEffect(() => {
    activeRef.current = activeStation;
  }, [activeStation]);

  const resetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(DEFAULT_CAM_POS);
      controlsRef.current.target.copy(DEFAULT_TARGET);
      controlsRef.current.update();
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const texWood = () => {
      const t = makeCanvasTexture(512, 512, (g, w, h) => {
        g.fillStyle = '#b98d5f';
        g.fillRect(0, 0, w, h);
        const ph = 64;
        for (let y = 0; y < h; y += ph) {
          let x = -((y / ph) % 2) * 128;
          while (x < w) {
            const bw = 128 + rnd() * 90;
            const l = 52 + rnd() * 16;
            g.fillStyle = `hsl(${28 + rnd() * 8},${34 + rnd() * 10}%,${l}%)`;
            g.fillRect(x, y, bw - 2, ph - 2);
            g.strokeStyle = 'rgba(60,35,15,.22)';
            g.lineWidth = 1;
            for (let k = 0; k < 4; k++) {
              g.beginPath();
              g.moveTo(x, y + rnd() * ph);
              g.bezierCurveTo(x + bw * 0.3, y + rnd() * ph, x + bw * 0.6, y + rnd() * ph, x + bw, y + rnd() * ph);
              g.stroke();
            }
            x += bw;
          }
        }
      });
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3, 3);
      return t;
    };

    const texCarpet = () => {
      const t = makeCanvasTexture(256, 256, (g, w, h) => {
        g.fillStyle = '#8d939c';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 4000; i++) {
          const v = rnd();
          g.fillStyle = v > 0.5 ? `rgba(255,255,255,${0.04 + rnd() * 0.05})` : `rgba(20,24,30,${0.05 + rnd() * 0.07})`;
          g.fillRect(rnd() * w, rnd() * h, 1.6, 1.6);
        }
      });
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(4, 4);
      return t;
    };

    const texScreen = (kind: 'code' | 'doc' | 'chart') =>
      makeCanvasTexture(512, 320, (g, w, h) => {
        if (kind === 'code') {
          g.fillStyle = '#0d1117';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#1f6feb';
          g.fillRect(0, 0, w, 34);
          g.fillStyle = '#e6edf3';
          g.font = 'bold 17px monospace';
          g.fillText('streamearn / ai-red-team', 14, 23);
          const cols = ['#ff7b72', '#79c0ff', '#d2a8ff', '#a5d6ff', '#7ee787', '#ffa657'];
          for (let y = 52; y < h - 14; y += 20) {
            let x = 14 + (rnd() > 0.7 ? 26 : 0);
            const n = 2 + ((rnd() * 4) | 0);
            for (let j = 0; j < n; j++) {
              const wd = 30 + rnd() * 90;
              g.fillStyle = cols[(rnd() * cols.length) | 0];
              g.globalAlpha = 0.85;
              g.fillRect(x, y, wd, 9);
              x += wd + 12;
            }
            g.globalAlpha = 1;
          }
        } else if (kind === 'doc') {
          g.fillStyle = '#0f172a';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#38bdf8';
          g.fillRect(0, 0, w, 10);
          g.fillStyle = '#e2e8f0';
          g.font = 'bold 20px sans-serif';
          g.fillText('SOC Triage & Blue Team', 26, 48);
          g.fillStyle = '#334155';
          for (let y = 76; y < h - 20; y += 18) {
            g.fillRect(26, y, w - 52 - (rnd() > 0.5 ? 120 : 0), 8);
          }
          g.fillStyle = '#38bdf8';
          g.globalAlpha = 0.25;
          g.fillRect(26, h - 86, 210, 56);
          g.globalAlpha = 1;
        } else {
          g.fillStyle = '#101418';
          g.fillRect(0, 0, w, h);
          const cols = ['#2f6fed', '#38c6e0', '#ffb020', '#2fd475'];
          for (let i = 0; i < 9; i++) {
            const bh = 40 + rnd() * 170;
            g.fillStyle = cols[i % 4];
            g.fillRect(28 + i * 52, h - 24 - bh, 34, bh);
          }
        }
      });

    const texArt = (s: number) =>
      makeCanvasTexture(384, 256, (g, w, h) => {
        const pals = [
          ['#0e2a4f', '#f2b705', '#e8e4da', '#2f6fed'],
          ['#1b1b1b', '#d94f3d', '#e8e4da', '#3b7a57'],
          ['#12343b', '#e0a458', '#f4f1ea', '#7fd4c1'],
          ['#241a2c', '#ff2d3a', '#e8e4da', '#7b2cbf'],
        ];
        const p = pals[s % 4];
        g.fillStyle = p[2];
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 6; i++) {
          g.fillStyle = p[i % 3];
          g.globalAlpha = 0.78;
          g.beginPath();
          g.arc(rnd() * w, rnd() * h, 24 + rnd() * 68, 0, Math.PI * 2);
          g.fill();
        }
        g.globalAlpha = 1;
      });

    const texRing = () =>
      makeCanvasTexture(128, 128, (g) => {
        const gr = g.createRadialGradient(64, 64, 10, 64, 64, 58);
        gr.addColorStop(0, 'rgba(255,255,255,0)');
        gr.addColorStop(0.55, 'rgba(255,255,255,0.92)');
        gr.addColorStop(0.76, 'rgba(255,255,255,0.28)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 128, 128);
      });

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dfe6ef');
    scene.fog = new THREE.Fog('#dfe6ef', 22, 68);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 160);
    camera.position.copy(DEFAULT_CAM_POS);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = 1.52;
    controls.minDistance = 2.0;
    controls.maxDistance = 36;
    controls.target.copy(DEFAULT_TARGET);
    controls.update();
    controlsRef.current = controls;

    const hemi = new THREE.HemisphereLight('#ffffff', '#94a3b8', 0.95);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff8ed', 2.2);
    sun.position.set(-9, 14, -7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    sun.shadow.camera.left = -13;
    sun.shadow.camera.right = 13;
    sun.shadow.camera.top = 13;
    sun.shadow.camera.bottom = -13;
    scene.add(sun);

    const woodT = texWood();
    const carpT = texCarpet();
    const M = {
      wall: new THREE.MeshStandardMaterial({ color: '#eef2f6', roughness: 0.92 }),
      ceil: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.95 }),
      floorWood: new THREE.MeshStandardMaterial({ map: woodT, color: '#ffffff', roughness: 0.52 }),
      floorGrey: new THREE.MeshStandardMaterial({ map: carpT, color: '#c8d0d8', roughness: 0.94 }),
      glassWin: new THREE.MeshStandardMaterial({
        color: '#bae6fd',
        transparent: true,
        opacity: 0.3,
        roughness: 0.08,
        emissive: '#e0f2fe',
        emissiveIntensity: 0.45,
        side: THREE.DoubleSide,
      }),
      glassPart: new THREE.MeshStandardMaterial({
        color: '#cbd5e1',
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
      }),
      metal: new THREE.MeshStandardMaterial({ color: '#b9c0c8', roughness: 0.3, metalness: 0.85 }),
      metalDark: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.42, metalness: 0.65 }),
      woodDesk: new THREE.MeshStandardMaterial({ color: '#6b472b', roughness: 0.55 }),
      woodDark: new THREE.MeshStandardMaterial({ color: '#3c2c1e', roughness: 0.5 }),
      woodLight: new THREE.MeshStandardMaterial({ color: '#c8a878', roughness: 0.52 }),
      white: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 }),
      black: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.55 }),
      lamp: new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff4de', emissiveIntensity: 1.2 }),
      leaf: new THREE.MeshStandardMaterial({ color: '#3b7a44', roughness: 0.8 }),
      leaf2: new THREE.MeshStandardMaterial({ color: '#549b52', roughness: 0.8 }),
      pot: new THREE.MeshStandardMaterial({ color: '#7a6a58', roughness: 0.85 }),
    };
    const fab = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82 });

    const world = new THREE.Group();
    scene.add(world);

    const bx = (
      w: number,
      h: number,
      d: number,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      ry = 0,
      parent: THREE.Object3D = world,
      cast = true,
      stationId?: CyberStationId,
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.castShadow = cast;
      m.receiveShadow = true;
      if (stationId) m.userData.stationId = stationId;
      parent.add(m);
      return m;
    };

    const cyl = (
      rt: number,
      rb: number,
      h: number,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      seg = 20,
      parent: THREE.Object3D = world,
      stationId?: CyberStationId,
    ) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      if (stationId) m.userData.stationId = stationId;
      parent.add(m);
      return m;
    };

    const WH = 2.4;
    const WT = 0.16;

    const addFloor = (mat: THREE.Material, x1: number, x2: number, z1: number, z2: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
      m.receiveShadow = true;
      world.add(m);
    };

    // 4-room exact Nexus Suites layout
    addFloor(M.floorWood, -6, 3.3, -5, 0);
    addFloor(M.floorGrey, 3.3, 6, -5, 0);
    addFloor(M.floorGrey, -6, 0.7, 0, 5);
    addFloor(M.floorWood, 0.7, 6, 0, 5);

    const wallZ = (z: number, x1: number, x2: number, openings: { a: number; b: number; type: 'door' | 'window' }[] = []) => {
      let cur = x1;
      [...openings].sort((a, b) => a.a - b.a).forEach((o) => {
        if (o.a - cur > 0.01) bx(o.a - cur, WH, WT, M.wall, (cur + o.a) / 2, WH / 2, z);
        if (o.type === 'door') {
          bx(o.b - o.a, WH - 2.1, WT, M.wall, (o.a + o.b) / 2, 2.1 + (WH - 2.1) / 2, z);
        } else {
          bx(o.b - o.a, 0.9, WT, M.wall, (o.a + o.b) / 2, 0.45, z);
          bx(o.b - o.a, WH - 2.3, WT, M.wall, (o.a + o.b) / 2, 2.3 + (WH - 2.3) / 2, z);
          bx(o.b - o.a, 1.4, 0.04, M.glassWin, (o.a + o.b) / 2, 1.6, z, 0, world, false);
        }
        cur = o.b;
      });
      if (x2 - cur > 0.01) bx(x2 - cur, WH, WT, M.wall, (cur + x2) / 2, WH / 2, z);
    };

    const wallX = (x: number, z1: number, z2: number, openings: { a: number; b: number; type: 'door' | 'window' }[] = []) => {
      let cur = z1;
      [...openings].sort((a, b) => a.a - b.a).forEach((o) => {
        if (o.a - cur > 0.01) bx(WT, WH, o.a - cur, M.wall, x, WH / 2, (cur + o.a) / 2);
        if (o.type === 'door') {
          bx(WT, WH - 2.1, o.b - o.a, M.wall, x, 2.1 + (WH - 2.1) / 2, (o.a + o.b) / 2);
          bx(0.05, 2.05, o.b - o.a - 0.08, M.glassPart, x, 1.05, (o.a + o.b) / 2, 0, world, false);
        } else {
          bx(WT, 0.9, o.b - o.a, M.wall, x, 0.45, (o.a + o.b) / 2);
          bx(WT, WH - 2.3, o.b - o.a, M.wall, x, 2.3 + (WH - 2.3) / 2, (o.a + o.b) / 2);
          bx(0.04, 1.4, o.b - o.a, M.glassWin, x, 1.6, (o.a + o.b) / 2, 0, world, false);
        }
        cur = o.b;
      });
      if (z2 - cur > 0.01) bx(WT, WH, z2 - cur, M.wall, x, WH / 2, (cur + z2) / 2);
    };

    wallZ(-5, -6, 6);
    wallZ(5, -6, 6);
    wallX(-6, -5, 5, [
      { a: -4, b: -1.2, type: 'window' },
      { a: 1.2, b: 4.2, type: 'window' },
    ]);
    wallX(6, -5, 5, [
      { a: -4, b: -1.2, type: 'window' },
      { a: 0.8, b: 3.2, type: 'window' },
      { a: 3.6, b: 4.6, type: 'door' },
    ]);
    wallZ(0, -6, 6, [
      { a: 0.9, b: 1.9, type: 'door' },
      { a: 4.2, b: 5.2, type: 'door' },
    ]);
    wallX(0.7, 0, 5, [{ a: 0.9, b: 1.9, type: 'door' }]);
    wallX(3.3, -5, 0);

    // Helper furniture
    const addChair = (x: number, z: number, ry: number, col: string, stationId?: CyberStationId) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = ry;
      world.add(g);
      cyl(0.03, 0.05, 0.3, M.metalDark, 0, 0.15, 0, 10, g, stationId);
      bx(0.46, 0.07, 0.44, fab(col), 0, 0.46, 0, 0, g, true, stationId);
      const back = bx(0.44, 0.54, 0.06, fab(col), 0, 0.8, -0.22, 0, g, true, stationId);
      back.rotation.x = 0.12;
    };

    const addMonitor = (x: number, y: number, z: number, ry: number, kind: 'code' | 'doc' | 'chart', stationId?: CyberStationId) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      world.add(g);
      bx(0.2, 0.02, 0.14, M.metalDark, 0, 0.01, 0, 0, g, true, stationId);
      cyl(0.025, 0.035, 0.22, M.metalDark, 0, 0.12, 0, 10, g, stationId);
      bx(0.64, 0.4, 0.025, M.black, 0, 0.42, 0, 0, g, true, stationId);
      const scr = new THREE.Mesh(
        new THREE.PlaneGeometry(0.58, 0.34),
        new THREE.MeshBasicMaterial({ map: texScreen(kind) }),
      );
      scr.position.set(0, 0.42, 0.015);
      if (stationId) scr.userData.stationId = stationId;
      g.add(scr);
    };

    const addLaptop = (x: number, y: number, z: number, ry: number, stationId?: CyberStationId) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      world.add(g);
      bx(0.36, 0.018, 0.24, M.metalDark, 0, 0.01, 0, 0, g, true, stationId);
      const lid = bx(0.36, 0.24, 0.015, M.black, 0, 0.13, -0.11, 0, g, true, stationId);
      lid.rotation.x = -0.32;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.2), new THREE.MeshBasicMaterial({ map: texScreen('code') }));
      scr.position.set(0, 0.13, -0.095);
      scr.rotation.x = -0.32;
      if (stationId) scr.userData.stationId = stationId;
      g.add(scr);
    };

    const addPlant = (x: number, z: number, s = 1) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.scale.setScalar(s);
      world.add(g);
      cyl(0.14, 0.11, 0.26, M.pot, 0, 0.13, 0, 12, g);
      for (let i = 0; i < 7; i++) {
        const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 0), i % 2 ? M.leaf : M.leaf2);
        lf.position.set((rnd() - 0.5) * 0.3, 0.42 + rnd() * 0.35, (rnd() - 0.5) * 0.3);
        lf.scale.set(1, 0.65, 1);
        lf.castShadow = true;
        g.add(lf);
      }
    };

    const addArt = (x: number, y: number, z: number, ry: number, s: number, w = 1.3, h = 0.85) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      world.add(g);
      bx(w + 0.08, h + 0.08, 0.04, M.black, 0, 0, 0, 0, g);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texArt(s) }));
      p.position.z = 0.024;
      g.add(p);
    };

    // Minimal placeholder 3D avatar (user will supply custom avatars shortly)
    const avatarList: { head: THREE.Group; chest: THREE.Group; phase: number }[] = [];
    const addPlaceholderAvatar = (x: number, z: number, ry: number, jacketColor: string, sit: boolean, stationId: CyberStationId) => {
      const g = new THREE.Group();
      g.position.set(x, sit ? -0.34 : 0, z);
      g.rotation.y = ry;
      world.add(g);

      const skin = fab('#e2b895');
      const jacket = fab(jacketColor);
      const pants = fab('#1e293b');
      if (!sit) {
        bx(0.12, 0.88, 0.14, pants, -0.09, 0.44, 0, 0, g, true, stationId);
        bx(0.12, 0.88, 0.14, pants, 0.09, 0.44, 0, 0, g, true, stationId);
      } else {
        bx(0.12, 0.14, 0.4, pants, -0.09, 0.86, 0.18, 0, g, true, stationId);
        bx(0.12, 0.14, 0.4, pants, 0.09, 0.86, 0.18, 0, g, true, stationId);
      }
      const chest = new THREE.Group();
      chest.position.y = 0.96;
      g.add(chest);
      bx(0.36, 0.48, 0.22, jacket, 0, 0.2, 0, 0, chest, true, stationId);
      bx(0.08, 0.34, 0.09, jacket, -0.22, 0.18, sit ? 0.14 : 0, 0, chest, true, stationId);
      bx(0.08, 0.34, 0.09, jacket, 0.22, 0.18, sit ? 0.14 : 0, 0, chest, true, stationId);

      const head = new THREE.Group();
      head.position.y = 0.56;
      chest.add(head);
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 16), skin);
      skull.scale.set(0.92, 1.06, 0.96);
      skull.position.y = 0.08;
      skull.castShadow = true;
      skull.userData.stationId = stationId;
      head.add(skull);

      avatarList.push({ head, chest, phase: rnd() * 6.28 });
    };

    // ===== STATION 1: SOC DESK (Executive Walnut Desk — blue-curated) =====
    bx(2.2, 0.06, 1.0, M.woodDesk, -3.5, 0.74, -1.6, 0, world, true, 'blue-curated');
    bx(0.08, 0.72, 0.9, M.woodDark, -4.52, 0.36, -1.6, 0, world, true, 'blue-curated');
    bx(0.08, 0.72, 0.9, M.woodDark, -2.48, 0.36, -1.6, 0, world, true, 'blue-curated');
    addMonitor(-3.5, 0.77, -1.92, 0, 'doc', 'blue-curated');
    addChair(-3.5, -0.82, Math.PI, '#1e293b', 'blue-curated');
    addPlaceholderAvatar(-3.5, -0.82, Math.PI, '#0284c7', true, 'blue-curated');
    addArt(-2.0, 1.7, -4.9, 0, 1);
    addArt(0.3, 1.7, -4.9, 0, 2, 1.1, 0.7);
    addPlant(-4.5, -2.0, 0.7);
    addPlant(-5.5, -4.4, 0.9);

    // ===== STATION 2: INTEL TABLE (Round Meeting Table — classic-blue) =====
    cyl(0.8, 0.8, 0.06, M.white, 0.86, 0.73, -2.42, 32, world, 'classic-blue');
    cyl(0.09, 0.09, 0.68, M.metalDark, 0.86, 0.36, -2.42, 14, world, 'classic-blue');
    addLaptop(1.0, 0.76, -2.35, -0.8, 'classic-blue');
    addChair(1.82, -2.42, -Math.PI / 2, '#475569', 'classic-blue');
    addChair(0.86, -1.48, Math.PI, '#475569', 'classic-blue');
    addPlaceholderAvatar(1.82, -2.42, -Math.PI / 2, '#d97706', true, 'classic-blue');
    // Credenza cabinet
    bx(0.45, 2.0, 1.7, M.woodDark, 3.0, 1.0, -2.2, 0, world, true, 'classic-blue');

    // ===== STATION 3: SERVER ROOM & RACKS (classic-cloud) =====
    bx(0.55, 2.1, 2.8, M.black, 3.7, 1.05, -2.8, 0, world, true, 'classic-cloud');
    bx(0.55, 2.1, 2.8, M.black, 5.55, 1.05, -2.8, 0, world, true, 'classic-cloud');
    const ledMat = new THREE.MeshBasicMaterial({ color: '#22d3ee' });
    const ledMat2 = new THREE.MeshBasicMaterial({ color: '#34d399' });
    for (let i = 0; i < 6; i++) {
      bx(0.03, 0.03, 0.25, i % 2 ? ledMat : ledMat2, 4.0, 0.4 + i * 0.28, -3.5 + i * 0.25, 0, world, false, 'classic-cloud');
      bx(0.03, 0.03, 0.25, i % 2 ? ledMat2 : ledMat, 5.25, 0.4 + i * 0.28, -3.5 + i * 0.25, 0, world, false, 'classic-cloud');
    }

    // ===== STATION 4: AI / LLM LAB PC (Workspace Station 01 — ai-curated) =====
    bx(1.65, 0.06, 0.82, M.white, -4.3, 0.73, 2.2, 0, world, true, 'ai-curated');
    bx(0.06, 0.72, 0.78, M.white, -5.08, 0.36, 2.2, 0, world, true, 'ai-curated');
    bx(0.06, 0.72, 0.78, M.white, -3.52, 0.36, 2.2, 0, world, true, 'ai-curated');
    addLaptop(-4.3, 0.76, 2.08, 0, 'ai-curated');
    addChair(-4.3, 3.04, Math.PI, '#475569', 'ai-curated');
    addPlaceholderAvatar(-4.3, 3.04, Math.PI, '#7c3aed', true, 'ai-curated');
    // Divider
    bx(0.06, 1.35, 1.9, M.white, -2.8, 0.68, 2.8);
    addArt(-4.2, 1.65, 0.12, Math.PI, 0, 1.5, 0.8);
    addPlant(-5.5, 4.45, 0.85);

    // ===== STATION 5: WEB & OFFENSIVE PC (Workspace Station 02 — web-curated) =====
    bx(1.65, 0.06, 0.82, M.white, -1.4, 0.73, 3.7, 0, world, true, 'web-curated');
    bx(0.06, 0.72, 0.78, M.white, -2.18, 0.36, 3.7, 0, world, true, 'web-curated');
    bx(0.06, 0.72, 0.78, M.white, -0.62, 0.36, 3.7, 0, world, true, 'web-curated');
    addLaptop(-1.4, 0.76, 3.56, 0, 'web-curated');
    addChair(-1.4, 4.42, Math.PI, '#2563eb', 'web-curated');
    addPlaceholderAvatar(-1.4, 4.42, Math.PI, '#059669', true, 'web-curated');

    // ===== STATION 6: RECEPTION COUNTER (classic-offense) =====
    {
      const cg = new THREE.Group();
      cg.position.set(2.6, 0, 3.4);
      world.add(cg);
      const th0 = Math.PI * 0.62;
      const thL = Math.PI * 0.98;
      const outer = new THREE.Mesh(
        new THREE.CylinderGeometry(1.7, 1.7, 1.05, 48, 1, true, th0, thL),
        new THREE.MeshStandardMaterial({ color: '#bfdbfe', roughness: 0.45, side: THREE.DoubleSide }),
      );
      outer.position.y = 0.55;
      outer.castShadow = outer.receiveShadow = true;
      outer.userData.stationId = 'classic-offense';
      cg.add(outer);
      const top = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.76, 48, 1, th0, thL), M.woodLight);
      top.rotation.x = -Math.PI / 2;
      top.position.y = 1.08;
      top.userData.stationId = 'classic-offense';
      cg.add(top);
    }
    addPlaceholderAvatar(2.35, 3.05, 1.35, '#e11d48', false, 'classic-offense');
    addChair(5.05, 1.4, -Math.PI / 2, '#1e293b', 'classic-offense');
    addChair(5.05, 2.55, -Math.PI / 2, '#1e293b', 'classic-offense');
    addPlant(1.1, 4.55, 0.95);
    addPlant(5.45, 0.55, 0.8);

    // Floating clickable hotspot rings per station
    const ringTex = texRing();
    const hotspotDefs: { id: CyberStationId; pos: [number, number, number] }[] = [
      { id: 'blue-curated', pos: [-3.5, 1.95, -1.5] },
      { id: 'classic-blue', pos: [0.86, 1.75, -2.42] },
      { id: 'classic-cloud', pos: [4.62, 2.35, -2.8] },
      { id: 'ai-curated', pos: [-4.3, 1.8, 2.2] },
      { id: 'web-curated', pos: [-1.4, 1.8, 3.7] },
      { id: 'classic-offense', pos: [2.7, 1.85, 2.9] },
    ];
    const hotspots = hotspotDefs.map((d) => {
      const color = stationMeta[d.id]?.color || '#38bdf8';
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: ringTex, color, transparent: true, opacity: 0.9, depthTest: false }),
      );
      sp.position.set(...d.pos);
      sp.scale.setScalar(0.55);
      sp.renderOrder = 10;
      sp.userData.stationId = d.id;
      scene.add(sp);
      return { sp, id: d.id };
    });

    // Raycasting for hover tooltip + click select
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos: [number, number] | null = null;

    const getHitStation = (ev: PointerEvent): CyberStationId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(pointer, camera);
      const hits = ray.intersectObjects([...hotspots.map((h) => h.sp), world], true);
      for (const hit of hits) {
        if (hit.object.userData?.stationId) {
          return hit.object.userData.stationId as CyberStationId;
        }
      }
      return null;
    };

    const onPointerMove = (ev: PointerEvent) => {
      const id = getHitStation(ev);
      renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
      if (id && stationMeta[id]) {
        const rect = container.getBoundingClientRect();
        const m = stationMeta[id];
        setTooltip({
          x: ev.clientX - rect.left,
          y: ev.clientY - rect.top,
          title: m.shortLabel,
          subtitle: `${m.count} ${m.collection === 'curated' ? 'curated free' : 'classic'} · click to open`,
          color: m.color,
        });
      } else {
        setTooltip(null);
      }
    };

    const onPointerDown = (ev: PointerEvent) => {
      downPos = [ev.clientX, ev.clientY];
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerUp = (ev: PointerEvent) => {
      renderer.domElement.style.cursor = 'grab';
      if (!downPos) return;
      const dx = ev.clientX - downPos[0];
      const dy = ev.clientY - downPos[1];
      downPos = null;
      if (dx * dx + dy * dy > 36) return;
      const id = getHitStation(ev);
      if (id) onSelectRef.current(id);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const targetBg = new THREE.Color();
    const targetWall = new THREE.Color();
    const targetWood = new THREE.Color();
    const targetCarpet = new THREE.Color();
    const targetGlass = new THREE.Color();
    const targetHemiSky = new THREE.Color();
    const targetHemiGround = new THREE.Color();
    const targetSun = new THREE.Color();
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const th = OFFICE_THEMES[themeRef.current] || OFFICE_THEMES.Light;
      const lerpFactor = 1 - Math.exp(-dt * 4);
      (scene.background as THREE.Color).lerp(targetBg.set(th.bg), lerpFactor);
      if (scene.fog) (scene.fog as THREE.Fog).color.lerp(targetBg, lerpFactor);
      M.wall.color.lerp(targetWall.set(th.wall), lerpFactor);
      M.floorWood.color.lerp(targetWood.set(th.wood), lerpFactor);
      M.floorGrey.color.lerp(targetCarpet.set(th.carpet), lerpFactor);
      M.glassWin.emissive.lerp(targetGlass.set(th.glass), lerpFactor);
      hemi.color.lerp(targetHemiSky.set(th.hemiSky), lerpFactor);
      hemi.groundColor.lerp(targetHemiGround.set(th.hemiGround), lerpFactor);
      hemi.intensity += (th.hemiInt - hemi.intensity) * lerpFactor;
      sun.color.lerp(targetSun.set(th.sun), lerpFactor);
      sun.intensity += (th.sunInt - sun.intensity) * lerpFactor;

      avatarList.forEach((a) => {
        a.head.rotation.y = Math.sin(t * 0.55 + a.phase) * 0.18;
        a.chest.scale.y = 1 + Math.sin(t * 1.8 + a.phase) * 0.014;
      });
      hotspots.forEach((h, i) => {
        const isActive = activeRef.current === h.id;
        const base = isActive ? 0.72 : 0.48;
        h.sp.scale.setScalar(base + Math.sin(t * 2.6 + i) * 0.08);
        h.sp.material.opacity = isActive ? 1 : 0.65 + Math.sin(t * 2.6 + i) * 0.25;
      });
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [stationMeta]);

  return (
    <div className="relative h-[400px] w-full overflow-hidden rounded-xl border bg-[#dfe6ef] lg:h-full lg:min-h-0">
      <div ref={mountRef} className="h-full w-full" />

      {tooltip && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[125%] rounded-lg border bg-slate-950/90 px-2.5 py-1.5 text-white shadow-xl backdrop-blur"
          style={{ left: tooltip.x, top: tooltip.y, borderColor: tooltip.color }}
        >
          <div className="text-[11px] font-semibold leading-tight">{tooltip.title}</div>
          <div className="text-[10px] text-slate-300">{tooltip.subtitle}</div>
        </div>
      )}

      {/* Minimal Free-Camera controls */}
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={resetCamera}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-900/15 bg-white/85 px-2.5 text-[11px] font-medium text-slate-800 shadow-sm backdrop-blur transition hover:bg-white"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset View
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-slate-900/10 bg-white/80 px-3.5 py-1 text-[10.5px] font-medium text-slate-700 shadow-sm backdrop-blur">
        Drag to orbit · Scroll to zoom · Right-drag to pan · Click any desk or person
      </div>
    </div>
  );
}
