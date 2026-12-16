'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CHARACTER_BUILDERS } from '@/lib/characters-3d/builders';
import { CHARACTER_THEMES, type CharacterId } from '@/lib/characters-3d/themes';
import type { BuiltCharacter } from '@/lib/characters-3d/textures-and-rig';

interface Pet3DCompanionProps {
  charId: CharacterId;
  triggerSeq: number;
  fallbackImage: string;
}

export function Pet3DCompanion({ charId, triggerSeq, fallbackImage }: Pet3DCompanionProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const charRef = useRef<BuiltCharacter | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (triggerSeq > 0 && charRef.current) {
      charRef.current.setAnim('a1');
      if (resetTimerRef.current) globalThis.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = globalThis.setTimeout(() => {
        charRef.current?.setAnim('a0');
      }, 2800);
    }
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

    const w = host.clientWidth || 140;
    const h = host.clientHeight || 175;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const scene = new THREE.Scene();
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 30);
    camera.position.set(0.36, 1.32, 3.15);
    camera.lookAt(0, 0.96, 0);

    const th = CHARACTER_THEMES[charId];
    scene.add(new THREE.HemisphereLight(0xffffff, 0x22201c, 0.85));
    const key = new THREE.DirectionalLight(th.three.key, 2.3);
    key.position.set(2.2, 3.2, 2.8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(th.three.rim, 1.7);
    rim.position.set(-2.4, 2.0, -2.0);
    scene.add(rim);

    // Subtle floating pedestal disc
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 0.06, 28),
      new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.35, metalness: 0.45 }),
    );
    disc.position.set(0, -0.03, 0);
    scene.add(disc);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.015, 8, 36),
      new THREE.MeshStandardMaterial({ color: th.three.rim, emissive: th.three.rim, emissiveIntensity: 1.5, roughness: 0.25 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);

    const built = CHARACTER_BUILDERS[charId]();
    charRef.current = built;
    scene.add(built.root);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      built.update(dt, 1, 0.45);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (resetTimerRef.current) globalThis.clearTimeout(resetTimerRef.current);
      cancelAnimationFrame(rafId);
      charRef.current = null;
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [charId]);

  if (webglFailed) {
    return <img className="theme-pet-image" src={fallbackImage} alt="" draggable={false} />;
  }

  return <div ref={hostRef} className="h-[155px] w-[130px] sm:h-[185px] sm:w-[154px]" />;
}
