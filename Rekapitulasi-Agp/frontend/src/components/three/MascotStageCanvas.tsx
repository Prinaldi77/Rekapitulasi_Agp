'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RotateCcw, Pause, Play, Sparkles, Move3d, X, Shield, Trophy, Compass } from 'lucide-react';

type CameraPresetId = 'full' | 'mascot' | 'shield' | 'podium';

interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

interface HotspotInfo {
  id: Exclude<CameraPresetId, 'full'>;
  badge: string;
  title: string;
  description: string;
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'full',
    label: 'Penuh',
    position: [0.82, 1.48, 4.75],
    target: [0, 1.06, 0.0],
  },
  {
    id: 'mascot',
    label: 'Maskot',
    position: [0.46, 1.52, 2.48],
    target: [0, 1.34, -0.02],
  },
  {
    id: 'shield',
    label: 'Perisai',
    position: [-1.45, 1.85, 3.25],
    target: [0, 1.50, -0.25],
  },
  {
    id: 'podium',
    label: 'Podium',
    position: [0.65, 0.82, 2.55],
    target: [0, 0.24, 0.12],
  },
];

const HOTSPOT_DETAILS: Record<Exclude<CameraPresetId, 'full'>, HotspotInfo> = {
  mascot: {
    id: 'mascot',
    badge: 'MASKOT RESMI • AGP IV',
    title: 'Harimau Pramuka AGP',
    description:
      'Mengenakan seragam lapangan Dark Forest, kacu merah putih, tali komando kuning limau, patch KIRANI di lengan kiri, dan lencana AGP IV — simbol ketangguhan dan sportivitas.',
  },
  shield: {
    id: 'shield',
    badge: 'AMBALAN 04.105–04.106',
    title: 'Perisai Kehormatan KIRANI',
    description:
      'Identitas resmi Ambalan Ki Hajar Dewantara & R.A. Kartini SMKN 1 Soreang dengan sayap emas, tunas kelapa, bintang, dan pancaran gelombang sinyal kepanduan.',
  },
  podium: {
    id: 'podium',
    badge: 'TUAN RUMAH • JAWA BARAT',
    title: 'Panggung SMKN 1 Soreang',
    description:
      'Arena kejuaraan tingkat Penggalang SD/SMP & Penegak SMA/SMK se-Jawa Barat yang memperebutkan 106 kategori piala sesuai acuan PERPANG TNI No. 58 Tahun 2018.',
  },
};

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(227, 239, 38, 1)');
    grad.addColorStop(0.32, 'rgba(227, 239, 38, 0.55)');
    grad.addColorStop(1, 'rgba(227, 239, 38, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpotlightConeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(227, 239, 38, 0.24)');
    grad.addColorStop(0.45, 'rgba(94, 234, 212, 0.08)');
    grad.addColorStop(1, 'rgba(7, 32, 27, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function resolveHotspotFromObject(obj: THREE.Object3D | null): Exclude<CameraPresetId, 'full'> | null {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (cur.name === 'Kirani_Shield') return 'shield';
    if (cur.name === 'AGP_Podium') return 'podium';
    if (cur.name === 'Mascot_Tiger') return 'mascot';
    cur = cur.parent;
  }
  return null;
}

export default function MascotStageCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('full');
  const [activeHotspot, setActiveHotspot] = useState<HotspotInfo | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isHoveringHotspot, setIsHoveringHotspot] = useState<boolean>(false);

  const autoRotateRef = useRef<boolean>(true);
  const pointerParallaxRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const scrollProgressRef = useRef<number>(0);
  const transitionRef = useRef<{
    active: boolean;
    desiredPos: THREE.Vector3;
    desiredTarget: THREE.Vector3;
  }>({
    active: false,
    desiredPos: new THREE.Vector3(...CAMERA_PRESETS[0].position),
    desiredTarget: new THREE.Vector3(...CAMERA_PRESETS[0].target),
  });

  const applyPreset = useCallback((presetId: CameraPresetId, showInfo = true) => {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId) ?? CAMERA_PRESETS[0];
    setActivePreset(preset.id);
    transitionRef.current.desiredPos.set(...preset.position);
    transitionRef.current.desiredTarget.set(...preset.target);
    transitionRef.current.active = true;

    if (presetId === 'full' || !showInfo) {
      setActiveHotspot(null);
    } else {
      setActiveHotspot(HOTSPOT_DETAILS[presetId]);
    }
  }, []);

  const toggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => {
      const next = !prev;
      autoRotateRef.current = next;
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    applyPreset('full', false);
    setAutoRotate(true);
    autoRotateRef.current = true;
  }, [applyPreset]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setAutoRotate(false);
      autoRotateRef.current = false;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setLoadError('Perangkat tidak mendukung tampilan 3D WebGL.');
      return;
    }

    const initW = container.clientWidth || 540;
    const initH = container.clientHeight || 540;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(initW, initH);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.outline = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07201B');
    scene.fog = new THREE.FogExp2('#07201B', 0.055);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.58;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS[0].position);

    // Post-processing with calibrated UnrealBloomPass for emissive championship glow
    const renderTarget = new THREE.WebGLRenderTarget(initW * pixelRatio, initH * pixelRatio, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    const composer = new EffectComposer(renderer, renderTarget);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.24, 0.36, 1.18);
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS[0].target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 1.85;
    controls.maxDistance = 6.6;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.54;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.85;
    controls.update();

    const onControlStart = () => {
      transitionRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // =====================================================================
    // DARK FOREST CHAMPIONSHIP LIGHTING
    // =====================================================================
    const hemiLight = new THREE.HemisphereLight('#d6f5ea', '#07201B', 0.82);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff5e4', 1.55);
    keyLight.position.set(2.8, 4.6, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -1;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#5eead4', 0.72);
    fillLight.position.set(-3.4, 2.2, 2.1);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#E3EF26', 1.55);
    rimLight.position.set(0.2, 3.3, -3.5);
    scene.add(rimLight);

    const podiumGlowLight = new THREE.PointLight('#E3EF26', 1.45, 4.8, 1.8);
    podiumGlowLight.position.set(0, 0.55, 0.6);
    scene.add(podiumGlowLight);

    // Stage Group (subtle cursor parallax & scroll choreography)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Volumetric championship spotlight cone
    const spotTex = createSpotlightConeTexture();
    const spotConeGeo = new THREE.CylinderGeometry(0.42, 1.65, 3.4, 32, 1, true);
    const spotConeMat = new THREE.MeshBasicMaterial({
      map: spotTex,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const spotCone = new THREE.Mesh(spotConeGeo, spotConeMat);
    spotCone.position.set(0, 1.68, 0);
    stageGroup.add(spotCone);

    // Subtle ground glow disc + tactical Scout compass ring beneath podium
    const glowSpriteTex = createGlowSpriteTexture();
    const floorGlowGeo = new THREE.CircleGeometry(1.75, 48);
    const floorGlowMat = new THREE.MeshBasicMaterial({
      map: glowSpriteTex,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const floorGlow = new THREE.Mesh(floorGlowGeo, floorGlowMat);
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.y = -0.01;
    stageGroup.add(floorGlow);

    const outerDeckRingGeo = new THREE.RingGeometry(1.16, 1.19, 72);
    const outerDeckRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#E3EF26'),
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const outerDeckRing = new THREE.Mesh(outerDeckRingGeo, outerDeckRingMat);
    outerDeckRing.rotation.x = -Math.PI / 2;
    outerDeckRing.position.y = 0.005;
    stageGroup.add(outerDeckRing);

    // =====================================================================
    // KIRANI SIGNAL WAVE RINGS (3 expanding telemetry arcs behind shield)
    // =====================================================================
    const signalWaves: THREE.Mesh[] = [];
    const signalWaveGeo = new THREE.TorusGeometry(0.45, 0.006, 8, 56, Math.PI * 1.15);
    const signalWaveMats: THREE.MeshBasicMaterial[] = [];
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#E3EF26'),
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const wave = new THREE.Mesh(signalWaveGeo, mat);
      wave.position.set(0, 1.62, -0.52);
      wave.rotation.z = -Math.PI * 0.075;
      stageGroup.add(wave);
      signalWaves.push(wave);
      signalWaveMats.push(mat);
    }

    // =====================================================================
    // FLOATING AGP LIME-GOLD SPARKLE PARTICLES
    // =====================================================================
    const particleCount = 60;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleMeta: Array<{ angle: number; radius: number; speed: number; yBase: number; amp: number }> = [];

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + (i % 7) * 0.31;
      const radius = 0.85 + ((i * 37) % 100) / 100 * 1.05;
      const yBase = 0.18 + ((i * 53) % 100) / 100 * 2.25;
      const speed = 0.14 + ((i * 19) % 100) / 100 * 0.22;
      const amp = 0.05 + ((i * 13) % 100) / 100 * 0.08;
      particleMeta.push({ angle, radius, speed, yBase, amp });
      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = yBase;
      particlePositions[i * 3 + 2] = Math.sin(angle) * radius;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particlesMat = new THREE.PointsMaterial({
      map: glowSpriteTex,
      size: 0.09,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color('#E3EF26'),
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    stageGroup.add(particles);

    // =====================================================================
    // LOAD BLENDER GLB MODEL (/models/mascot-agp.glb)
    // =====================================================================
    let mascotNode: THREE.Object3D | null = null;
    let mascotBaseY = 0;
    let shieldNode: THREE.Object3D | null = null;
    let shieldBaseY = 0;
    let orbitRingNode: THREE.Object3D | null = null;
    let loadedRoot: THREE.Group | null = null;
    let disposed = false;

    const loader = new GLTFLoader();
    loader.load(
      '/models/mascot-agp.glb',
      (gltf) => {
        if (disposed) return;

        const root = gltf.scene;
        loadedRoot = root;

        root.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((m) => {
              if (m instanceof THREE.MeshStandardMaterial) {
                m.envMapIntensity = 0.92;
                // Slightly boost emissive lime-gold materials so Bloom catches them crisply
                if (m.name === 'AGP_Lime_Glow') {
                  m.emissiveIntensity = 1.65;
                }
              }
            });
          }
        });

        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        root.position.x -= center.x;
        root.position.y -= box.min.y;
        root.position.z -= center.z;

        stageGroup.add(root);

        mascotNode = root.getObjectByName('Mascot_Tiger') ?? null;
        if (mascotNode) mascotBaseY = mascotNode.position.y;
        shieldNode = root.getObjectByName('Kirani_Shield') ?? null;
        if (shieldNode) shieldBaseY = shieldNode.position.y;
        orbitRingNode = root.getObjectByName('Kirani_Shield_Orbit_Ring') ?? null;

        setLoadProgress(100);
        setIsLoaded(true);
      },
      (progress) => {
        if (disposed) return;
        if (progress.total > 0) {
          setLoadProgress(Math.min(99, Math.round((progress.loaded / progress.total) * 100)));
        }
      },
      () => {
        if (disposed) return;
        setLoadError('Gagal memuat aset model 3D maskot AGP.');
      }
    );

    // =====================================================================
    // RAYCAST CLICK HOTSPOTS & POINTER PARALLAX
    // =====================================================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updateNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      updateNdc(e);
      pointerParallaxRef.current.x = pointerNdc.x;
      pointerParallaxRef.current.y = pointerNdc.y;

      if (!loadedRoot) return;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(loadedRoot, true);
      const hitTarget = hits.length > 0 ? resolveHotspotFromObject(hits[0].object) : null;
      setIsHoveringHotspot(Boolean(hitTarget));
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6 || !loadedRoot) return; // Ignore drag-orbit gestures

      updateNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(loadedRoot, true);
      if (hits.length > 0) {
        const target = resolveHotspotFromObject(hits[0].object);
        if (target) {
          applyPreset(target, true);
        }
      }
    };

    const onPointerLeave = () => {
      pointerParallaxRef.current.x = 0;
      pointerParallaxRef.current.y = 0;
      setIsHoveringHotspot(false);
    };

    const onScroll = () => {
      const progress = Math.min(1, Math.max(0, window.scrollY / 650));
      scrollProgressRef.current = progress;
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    // =====================================================================
    // RESPONSIVE RESIZE OBSERVER
    // =====================================================================
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        composer.setSize(w, h);
        bloomPass.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // =====================================================================
    // ANIMATION LOOP
    // =====================================================================
    const timer = new THREE.Timer();
    timer.connect(document);

    renderer.setAnimationLoop(() => {
      timer.update();
      const elapsed = timer.getElapsed();
      const delta = Math.min(timer.getDelta(), 0.05);

      controls.autoRotate = autoRotateRef.current && !transitionRef.current.active;

      if (transitionRef.current.active) {
        const alpha = 1 - Math.exp(-5.5 * delta);
        camera.position.lerp(transitionRef.current.desiredPos, alpha);
        controls.target.lerp(transitionRef.current.desiredTarget, alpha);
        if (
          camera.position.distanceTo(transitionRef.current.desiredPos) < 0.015 &&
          controls.target.distanceTo(transitionRef.current.desiredTarget) < 0.015
        ) {
          transitionRef.current.active = false;
        }
      }

      if (!prefersReducedMotion) {
        // Subtle cursor + scroll parallax on stage group
        const targetRotY = pointerParallaxRef.current.x * 0.08 + scrollProgressRef.current * 0.25;
        const targetRotX = -pointerParallaxRef.current.y * 0.035;
        const pAlpha = 1 - Math.exp(-4.0 * delta);
        stageGroup.rotation.y += (targetRotY - stageGroup.rotation.y) * pAlpha;
        stageGroup.rotation.x += (targetRotX - stageGroup.rotation.x) * pAlpha;

        if (mascotNode) {
          mascotNode.position.y = mascotBaseY + Math.sin(elapsed * 1.75) * 0.012;
        }
        if (shieldNode) {
          shieldNode.position.y = shieldBaseY + Math.sin(elapsed * 1.18 + 0.6) * 0.04;
          shieldNode.rotation.y = Math.sin(elapsed * 0.7) * 0.045;
        }
        if (orbitRingNode) {
          orbitRingNode.rotation.z = elapsed * 0.45;
        }

        // Expanding KIRANI signal wave arcs behind shield
        for (let i = 0; i < signalWaves.length; i++) {
          const phase = (elapsed * 0.34 + i / signalWaves.length) % 1;
          const scale = 0.85 + phase * 1.55;
          signalWaves[i].scale.setScalar(scale);
          signalWaveMats[i].opacity = Math.sin(phase * Math.PI) * 0.42;
        }

        outerDeckRing.rotation.z = -elapsed * 0.12;
        outerDeckRingMat.opacity = 0.26 + Math.sin(elapsed * 1.8) * 0.1;

        const posAttr = particlesGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          const meta = particleMeta[i];
          const a = meta.angle + elapsed * meta.speed;
          const y = ((meta.yBase + elapsed * 0.13) % 2.4) + 0.12;
          posAttr.setXYZ(
            i,
            Math.cos(a) * meta.radius,
            y + Math.sin(elapsed * 1.5 + i) * meta.amp,
            Math.sin(a) * meta.radius
          );
        }
        posAttr.needsUpdate = true;

        podiumGlowLight.intensity = 1.32 + Math.sin(elapsed * 2.1) * 0.26;
      }

      controls.update();
      composer.render();
    });

    return () => {
      disposed = true;
      timer.dispose();
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);

      if (loadedRoot) {
        loadedRoot.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((mat) => {
              if (!mat) return;
              for (const val of Object.values(mat)) {
                if (val instanceof THREE.Texture) val.dispose();
              }
              mat.dispose();
            });
          }
        });
      }

      spotConeGeo.dispose();
      spotConeMat.dispose();
      spotTex.dispose();
      floorGlowGeo.dispose();
      floorGlowMat.dispose();
      outerDeckRingGeo.dispose();
      outerDeckRingMat.dispose();
      signalWaveGeo.dispose();
      signalWaveMats.forEach((m) => m.dispose());
      particlesGeo.dispose();
      particlesMat.dispose();
      glowSpriteTex.dispose();
      envRT.dispose();
      composer.dispose();
      renderTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [applyPreset]);

  const HotspotIcon =
    activeHotspot?.id === 'shield' ? Shield : activeHotspot?.id === 'podium' ? Trophy : Compass;

  return (
    <div className="relative w-full h-[450px] sm:h-[510px] lg:h-[560px] rounded-3xl bg-[#07201B] overflow-hidden select-none">
      {/* Three.js Canvas Mount */}
      <div
        ref={containerRef}
        className={`w-full h-full ${
          isHoveringHotspot ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        }`}
        aria-label="Tampilan 3D interaktif Maskot Harimau AGP IV dan Perisai KIRANI SMKN 1 Soreang"
      />

      {/* Seamless Dark-Forest Edge Blend Vignette (merges stage organically into Hero background) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          boxShadow: 'inset 0 0 56px 24px #07201B',
        }}
      />

      {/* Top HUD Bar */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#07201B]/80 border border-[#17483D] backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-[#E3EF26]" />
          <span className="text-[11px] font-mono font-bold tracking-wider text-[#E3EF26] uppercase">
            MASKOT 3D • KIRANI AGP IV
          </span>
        </div>

        <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#07201B]/75 border border-[#17483D]/90 backdrop-blur-md text-[11px] font-mono text-[#A7C7BE]">
          <Move3d className="w-3.5 h-3.5 text-[#E3EF26]" />
          <span>Klik bagian / Geser 360°</span>
        </div>
      </div>

      {/* Interactive Raycast Hotspot Info Popover */}
      {activeHotspot && isLoaded && (
        <div className="absolute top-14 left-3 right-3 sm:left-auto sm:right-3 sm:max-w-xs z-20 rounded-2xl bg-[#08231D]/92 border border-[#E3EF26]/55 p-4 backdrop-blur-md shadow-xl">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-wider text-[#E3EF26] uppercase">
              <HotspotIcon className="w-3.5 h-3.5" />
              <span>{activeHotspot.badge}</span>
            </div>
            <button
              type="button"
              onClick={() => applyPreset('full', false)}
              aria-label="Tutup detail hotspot"
              className="text-[#A7C7BE] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <h3 className="text-sm font-bold text-white leading-snug">{activeHotspot.title}</h3>
          <p className="text-xs text-[#C5E0D8] mt-1 leading-relaxed">{activeHotspot.description}</p>
        </div>
      )}

      {/* Loading Overlay */}
      {!isLoaded && !loadError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#07201B]/90 backdrop-blur-sm px-6 text-center">
          <div className="w-12 h-12 rounded-full border-2 border-[#17483D] border-t-[#E3EF26] animate-spin mb-4" />
          <p className="text-xs font-mono font-bold tracking-wider text-[#E3EF26] uppercase">
            Memuat Maskot 3D AGP IV
          </p>
          <div className="w-44 h-1.5 rounded-full bg-[#0D362C] overflow-hidden mt-3">
            <div
              className="h-full bg-[#E3EF26] transition-all duration-200"
              style={{ width: `${Math.max(12, loadProgress)}%` }}
            />
          </div>
          <span className="text-[11px] font-mono text-[#A7C7BE] mt-1.5">
            {loadProgress > 0 ? `${loadProgress}%` : 'Menyiapkan panggung WebGL...'}
          </span>
        </div>
      )}

      {/* Fallback Error State */}
      {loadError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#07201B]/95 px-6 text-center gap-3">
          <img
            src="/images/kirani-color.png"
            alt="Logo KIRANI SMKN 1 Soreang"
            className="w-28 h-28 object-contain"
          />
          <p className="text-sm font-semibold text-white">Perisai KIRANI • AGP IV</p>
          <p className="text-xs text-[#A7C7BE] max-w-xs">{loadError}</p>
        </div>
      )}

      {/* Bottom Interactive Controls */}
      {isLoaded && !loadError && (
        <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#07201B]/85 border border-[#17483D] backdrop-blur-md">
            {CAMERA_PRESETS.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id, preset.id !== 'full')}
                  className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold tracking-wide transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#E3EF26] text-[#0C342C]'
                      : 'text-[#C5E0D8] hover:text-white hover:bg-[#0E332B]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleAutoRotate}
              aria-label={autoRotate ? 'Jeda putaran otomatis' : 'Jalankan putaran otomatis'}
              title={autoRotate ? 'Jeda putaran' : 'Putar otomatis'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#07201B]/85 border border-[#17483D] text-[#C5E0D8] hover:text-[#E3EF26] hover:border-[#E3EF26] transition-colors backdrop-blur-md cursor-pointer"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset sudut kamera 3D"
              title="Reset sudut kamera"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#07201B]/85 border border-[#17483D] text-[#C5E0D8] hover:text-[#E3EF26] hover:border-[#E3EF26] transition-colors backdrop-blur-md cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
