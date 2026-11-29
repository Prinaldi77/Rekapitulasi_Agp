'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Lock, Trophy, Sparkles } from 'lucide-react';

interface TrophyShowcaseCanvasProps {
  mode?: 'sealed' | 'unlocked' | 'landing';
  jenjangLabel?: string;
  compact?: boolean;
}

export default function TrophyShowcaseCanvas({
  mode = 'landing',
  jenjangLabel,
  compact = false,
}: TrophyShowcaseCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const w = container.clientWidth || 360;
    const h = container.clientHeight || 320;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.9;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
    camera.position.set(0.7, 1.35, 3.65);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.95, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.autoRotate = !prefersReducedMotion;
    controls.autoRotateSpeed = 1.25;
    controls.update();

    // Lighting
    scene.add(new THREE.HemisphereLight('#d6f5ea', '#07201B', 0.7));
    const keyLight = new THREE.DirectionalLight('#fff6df', 2.2);
    keyLight.position.set(2.5, 4.0, 3.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#E3EF26', 1.8);
    rimLight.position.set(-2.5, 2.4, -2.6);
    scene.add(rimLight);

    // Materials
    const goldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F2CA52'),
      metalness: 0.92,
      roughness: 0.18,
    });
    const darkBaseMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#08231D'),
      metalness: 0.35,
      roughness: 0.32,
    });
    const emeraldAccentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0E4F3F'),
      metalness: 0.4,
      roughness: 0.25,
    });
    const limeGlowMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E3EF26'),
      emissive: new THREE.Color('#E3EF26'),
      emissiveIntensity: 1.25,
      roughness: 0.2,
      metalness: 0.2,
    });

    const trophyGroup = new THREE.Group();
    scene.add(trophyGroup);

    // 1. Stepped Dark-Forest Octagonal Pedestal Base
    const baseBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.16, 8), darkBaseMat);
    baseBottom.position.y = 0.08;
    trophyGroup.add(baseBottom);

    const baseMid = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.18, 8), emeraldAccentMat);
    baseMid.position.y = 0.25;
    trophyGroup.add(baseMid);

    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.016, 12, 48), limeGlowMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.17;
    trophyGroup.add(baseRing);

    const goldPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.03), goldMat);
    goldPlaque.position.set(0, 0.25, 0.49);
    trophyGroup.add(goldPlaque);

    // 2. Lathe-Sculpted Championship Cup (Stem + Goblet)
    const lathePts: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.34),
      new THREE.Vector2(0.32, 0.34),
      new THREE.Vector2(0.28, 0.40),
      new THREE.Vector2(0.14, 0.46),
      new THREE.Vector2(0.085, 0.62),
      new THREE.Vector2(0.14, 0.72),
      new THREE.Vector2(0.09, 0.80),
      new THREE.Vector2(0.24, 0.96),
      new THREE.Vector2(0.42, 1.25),
      new THREE.Vector2(0.48, 1.56),
      new THREE.Vector2(0.51, 1.62),
      new THREE.Vector2(0.45, 1.63),
      new THREE.Vector2(0.40, 1.50),
      new THREE.Vector2(0.30, 1.15),
      new THREE.Vector2(0.0, 0.96),
    ];
    const cupGeo = new THREE.LatheGeometry(lathePts, 48);
    const cupMesh = new THREE.Mesh(cupGeo, goldMat);
    trophyGroup.add(cupMesh);

    // 3. Sculpted Side Handles (Left & Right)
    const handleShape = (sign: number) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 0.45, 1.52, 0),
        new THREE.Vector3(sign * 0.68, 1.48, 0),
        new THREE.Vector3(sign * 0.64, 1.16, 0),
        new THREE.Vector3(sign * 0.33, 1.00, 0),
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.032, 10, false);
      return new THREE.Mesh(tubeGeo, goldMat);
    };
    trophyGroup.add(handleShape(1));
    trophyGroup.add(handleShape(-1));

    // 4. Floating Crown Star Emblem above Cup
    const starShape = new THREE.Shape();
    const spikes = 5;
    const outerR = 0.16;
    const innerR = 0.068;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = -Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();

    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    starGeo.center();
    const starMesh = new THREE.Mesh(starGeo, limeGlowMat);
    starMesh.position.y = 1.88;
    trophyGroup.add(starMesh);

    // 5. Orbiting Championship Halo Ring (or Vault Security Cage when sealed)
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.012, 12, 64), limeGlowMat);
    haloRing.position.y = 1.24;
    haloRing.rotation.x = Math.PI * 0.38;
    haloRing.rotation.y = Math.PI * 0.12;
    trophyGroup.add(haloRing);

    let vaultRing: THREE.Mesh | null = null;
    if (mode === 'sealed') {
      const vaultMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#34D399'),
        wireframe: true,
        transparent: true,
        opacity: 0.24,
      });
      vaultRing = new THREE.Mesh(new THREE.IcosahedronGeometry(1.06, 1), vaultMat);
      vaultRing.position.y = 1.12;
      trophyGroup.add(vaultRing);
    }

    // Floating gold dust sparkles
    const dustCount = 34;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const a = (i / dustCount) * Math.PI * 2;
      const r = 0.62 + ((i * 29) % 100) / 100 * 0.55;
      dustPos[i * 3] = Math.cos(a) * r;
      dustPos[i * 3 + 1] = 0.2 + ((i * 47) % 100) / 100 * 1.9;
      dustPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: new THREE.Color('#E3EF26'),
      size: 0.042,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = Math.max(1, Math.floor(entry.contentRect.width));
        const nh = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh, false);
      }
    });
    resizeObserver.observe(container);

    const timer = new THREE.Timer();
    timer.connect(document);

    renderer.setAnimationLoop(() => {
      timer.update();
      const t = timer.getElapsed();
      if (!prefersReducedMotion) {
        starMesh.rotation.y = t * 1.4;
        starMesh.position.y = 1.88 + Math.sin(t * 2.0) * 0.04;
        haloRing.rotation.z = t * 0.65;
        if (vaultRing) {
          vaultRing.rotation.y = -t * 0.28;
          vaultRing.rotation.x = Math.sin(t * 0.3) * 0.2;
        }
        dust.rotation.y = t * 0.16;
      }
      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      timer.dispose();
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      controls.dispose();
      trophyGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
        }
      });
      goldMat.dispose();
      darkBaseMat.dispose();
      emeraldAccentMat.dispose();
      limeGlowMat.dispose();
      if (vaultRing && vaultRing.material instanceof THREE.Material) {
        vaultRing.material.dispose();
      }
      dustGeo.dispose();
      dustMat.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  return (
    <div
      className={`relative w-full ${
        compact ? 'h-[260px] sm:h-[290px]' : 'h-[300px] sm:h-[340px]'
      } bg-gradient-to-b from-[#0A2C25] via-[#07201B] to-[#051713] overflow-hidden select-none`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(227, 239, 38, 0.16) 0%, rgba(12, 52, 44, 0.18) 45%, rgba(7, 32, 27, 0) 75%)',
        }}
      />

      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <div className="pointer-events-none absolute top-3.5 left-3.5 inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#07201B]/85 border border-[#E3EF26]/45 text-[11px] font-mono font-bold uppercase tracking-wider text-[#E3EF26] backdrop-blur-sm">
        {mode === 'sealed' ? (
          <>
            <Lock className="w-3.5 h-3.5" />
            <span>BRANKAS PIALA 3D</span>
          </>
        ) : mode === 'unlocked' ? (
          <>
            <Trophy className="w-3.5 h-3.5" />
            <span>PIALA JUARA {jenjangLabel || 'AGP IV'}</span>
          </>
        ) : (
          <>
            <Sparkles className="w-3.5 h-3.5" />
            <span>106 KATEGORI PIALA • 3D</span>
          </>
        )}
      </div>

      <div className="pointer-events-none absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#07201B]/80 border border-[#17483D] text-[10px] font-mono text-[#A7C7BE]">
        Geser untuk putar piala
      </div>
    </div>
  );
}
