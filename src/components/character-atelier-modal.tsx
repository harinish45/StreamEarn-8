'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowLeft, Check, RotateCcw, Sparkles, X, ZoomIn, ZoomOut } from 'lucide-react';
import { CHARACTER_BUILDERS } from '@/lib/characters-3d/builders';
import { CHARACTER_ORDER, CHARACTER_THEMES, type CharacterId } from '@/lib/characters-3d/themes';
import { Particles, type BuiltCharacter } from '@/lib/characters-3d/textures-and-rig';
import { useTheme } from '@/components/theme-provider';

interface CharacterAtelierModalProps {
  open: boolean;
  initialCharId: CharacterId;
  onClose: () => void;
}

export function CharacterAtelierModal({ open, initialCharId, onClose }: CharacterAtelierModalProps) {
  const { setTheme } = useTheme();
  const [charId, setCharId] = useState<CharacterId>(initialCharId);
  const [animId, setAnimId] = useState<'a0' | 'a1' | 'a2'>('a0');
  const [turntable, setTurntable] = useState(true);
  const [appliedToast, setAppliedToast] = useState(false);

  const stageHostRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const builtRef = useRef<BuiltCharacter | null>(null);
  const turntableRef = useRef(turntable);

  useEffect(() => {
    setCharId(initialCharId);
    setAnimId('a0');
  }, [initialCharId, open]);

  useEffect(() => {
    turntableRef.current = turntable;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = turntable;
    }
  }, [turntable]);

  useEffect(() => {
    if (builtRef.current) {
      builtRef.current.setAnim(animId);
    }
  }, [animId]);

  useEffect(() => {
    if (!open) return;
    const host = stageHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const w = host.clientWidth || 640;
    const h = host.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const th = CHARACTER_THEMES[charId];
    const scene = new THREE.Scene();
    scene.environment = envTex;
    scene.background = new THREE.Color(th.three.bg);
    scene.fog = new THREE.FogExp2(th.three.fog, th.three.fogD);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    camera.position.set(0.45, 1.48, 3.6);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 6.5;
    controls.maxPolarAngle = 1.55;
    controls.target.set(0, 1.02, 0);
    controls.autoRotate = turntableRef.current;
    controls.autoRotateSpeed = 0.85;
    controls.update();
    controlsRef.current = controls;

    // Pedestal & Studio Lighting
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.22, 0.12, 48),
      new THREE.MeshStandardMaterial({ color: 0x1c1a18, roughness: 0.35, metalness: 0.45 }),
    );
    ped.position.set(0, 0.06, 0);
    ped.receiveShadow = true;
    scene.add(ped);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.17, 0.02, 12, 48),
      new THREE.MeshStandardMaterial({ color: th.three.rim, emissive: th.three.rim, emissiveIntensity: 1.8, roughness: 0.25 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.125;
    scene.add(ring);

    scene.add(new THREE.HemisphereLight(th.three.key, 0x0d0b09, 0.55));
    const key = new THREE.SpotLight(th.three.key, 70, 18, 0.52, 0.55, 1.4);
    key.position.set(2.6, 3.6, 2.8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.target.position.set(0, 1, 0);
    scene.add(key, key.target);

    const rim = new THREE.DirectionalLight(th.three.rim, 2.3);
    rim.position.set(-3, 2.4, -2.6);
    scene.add(rim);

    const acc = new THREE.PointLight(th.three.accent, 4.5, 6);
    acc.position.set(0, 0.6, 1.7);
    scene.add(acc);

    const particles = new Particles(scene, {
      count: 340,
      mode: th.particle.mode,
      color: th.particle.color,
      size: th.particle.size,
      opacity: 0.78,
      box: [3.0, 3.4, 3.0],
      density: 0.75,
    });

    const pivot = new THREE.Group();
    pivot.position.y = 0.12;
    scene.add(pivot);

    const built = CHARACTER_BUILDERS[charId]();
    built.setAnim(animId);
    builtRef.current = built;
    pivot.add(built.root);

    const onResize = () => {
      if (!host) return;
      const nw = host.clientWidth || 640;
      const nh = host.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      built.update(dt, 1, 0.55);
      particles.update(dt, t);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      builtRef.current = null;
      controls.dispose();
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [open, charId]);

  if (!open) return null;

  const th = CHARACTER_THEMES[charId];

  const zoom = (factor: number) => {
    if (!cameraRef.current || !controlsRef.current) return;
    const dir = cameraRef.current.position.clone().sub(controlsRef.current.target);
    const nextLen = Math.min(6.5, Math.max(1.6, dir.length() * factor));
    cameraRef.current.position.copy(controlsRef.current.target.clone().add(dir.normalize().multiplyScalar(nextLen)));
    controlsRef.current.update();
  };

  const resetCam = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(0.45, 1.48, 3.6);
    controlsRef.current.target.set(0, 1.02, 0);
    controlsRef.current.update();
  };

  const applyTheme = () => {
    setTheme(th.appThemeName);
    setAppliedToast(true);
    globalThis.setTimeout(() => setAppliedToast(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="3D Character Atelier & Gallery"
      className="fixed inset-0 z-[260] flex flex-col bg-black/85 backdrop-blur-xl"
    >
      {/* Top 8-Character Gallery Rail */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-black/50 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-medium text-white transition hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return
          </button>
          <span className="hidden text-xs font-semibold tracking-wider text-white/70 sm:inline">
            EIGHT WORLDS · 3D AVATAR GALLERY
          </span>
        </div>

        <nav className="flex flex-1 items-center justify-start gap-1.5 overflow-x-auto px-2 py-0.5 sm:justify-center">
          {CHARACTER_ORDER.map((id) => {
            const item = CHARACTER_THEMES[id];
            const active = id === charId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setCharId(id);
                  setAnimId('a0');
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                  active ? 'border-white/50 bg-white/15 text-white' : 'border-white/10 bg-white/5 text-white/65 hover:text-white'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: item.ui.acc }} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close atelier"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      {/* Main Split: 3D Stage + Detailed Info & Animation Controls */}
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1.4fr)_400px]">
        {/* 3D Inspection Stage */}
        <div className="relative min-h-[340px] flex-1 overflow-hidden">
          <div ref={stageHostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

          {/* Zoom & Turntable Controls */}
          <div className="absolute bottom-4 right-4 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => zoom(0.8)}
              title="Zoom in"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/60 text-white backdrop-blur hover:border-white/40"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => zoom(1.25)}
              title="Zoom out"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/60 text-white backdrop-blur hover:border-white/40"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetCam}
              title="Reset view"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/60 text-white backdrop-blur hover:border-white/40"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="pointer-events-none absolute bottom-4 left-4 rounded-full border border-white/10 bg-black/55 px-3 py-1 text-[11px] text-white/75 backdrop-blur">
            Drag to rotate 360° · Scroll to zoom
          </div>
        </div>

        {/* Right Character Info + Animations */}
        <aside className="flex min-h-0 flex-col overflow-y-auto border-t border-white/10 bg-neutral-950/90 p-5 text-white lg:border-l lg:border-t-0">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: th.ui.acc2 }}>
            <Sparkles className="h-3 w-3" /> {th.name} · {th.world}
          </div>
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight">{th.charName}</h2>
          <div className="text-xs font-medium uppercase tracking-widest text-white/60">{th.role}</div>

          <p className="mt-3 text-xs leading-relaxed text-white/80">{th.desc}</p>

          {/* Character-Specific Animations */}
          <div className="mt-4">
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/50">Animations</div>
            <div className="grid grid-cols-3 gap-1.5">
              {th.anims.map((label, i) => {
                const key = (['a0', 'a1', 'a2'] as const)[i];
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setAnimId(key)}
                    className={`rounded-lg border px-2 py-2 text-[11px] font-medium transition ${
                      animId === key ? 'border-white/50 bg-white/15 text-white' : 'border-white/10 bg-white/5 text-white/65 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <label className="mt-2.5 flex cursor-pointer items-center justify-between text-xs text-white/75">
              <span>Auto-rotate turntable</span>
              <input
                type="checkbox"
                checked={turntable}
                onChange={(e) => setTurntable(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
            </label>
          </div>

          {/* Personality Traits */}
          <div className="mt-4">
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/50">Personality</div>
            <div className="flex flex-wrap gap-1.5">
              {th.traits.map((tr) => (
                <span key={tr} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-white/85">
                  {tr}
                </span>
              ))}
            </div>
          </div>

          {/* Profile Metrics */}
          <div className="mt-4 space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-white/50">Profile Metrics</div>
            {th.stats.map(([label, val]) => (
              <div key={label}>
                <div className="mb-1 flex justify-between text-[11px] text-white/75">
                  <span>{label}</span>
                  <span className="font-semibold" style={{ color: th.ui.acc2 }}>{val}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${val}%`, background: th.ui.acc }} />
                </div>
              </div>
            ))}
          </div>

          {/* Signature Abilities */}
          <div className="mt-4 space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-white/50">Signature Abilities</div>
            {th.abilities.map(([, title, desc]) => (
              <div key={title} className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                <div className="text-xs font-semibold text-white">{title}</div>
                <div className="mt-0.5 text-[11px] text-white/65">{desc}</div>
              </div>
            ))}
          </div>

          {/* Field Notes */}
          <div className="mt-4 space-y-1.5">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-white/50">Field Notes</div>
            {th.notes.map((n) => (
              <p key={n} className="rounded-lg border-l-2 border-white/30 bg-white/[0.03] px-2.5 py-1.5 text-[11px] italic text-white/70">
                {n}
              </p>
            ))}
          </div>

          <button
            type="button"
            onClick={applyTheme}
            className="mt-5 inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl text-xs font-semibold text-black transition hover:brightness-110"
            style={{ background: th.ui.acc }}
          >
            {appliedToast ? <Check className="h-4 w-4" /> : null}
            {appliedToast ? `${th.name} Applied!` : `Set ${th.name} as Active Theme`}
          </button>
        </aside>
      </div>
    </div>
  );
}
