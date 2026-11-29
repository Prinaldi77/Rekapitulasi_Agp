'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DynamicBarackItem } from '@/lib/dynamicStore';
import { Compass, RotateCcw, MapPin, X } from 'lucide-react';

interface BarackCampusMap3DProps {
  items: DynamicBarackItem[];
  selectedRoom: string | null;
  onSelectRoom: (roomName: string | null) => void;
}

interface RoomCluster {
  roomName: string;
  teams: DynamicBarackItem[];
  jenjangSet: string[];
  position: [number, number, number];
  rotationY: number;
}

const DEFAULT_SAMPLE_ROOMS = [
  'Ruang R.01 (Gedung A)',
  'Ruang R.02 (Gedung A)',
  'Ruang R.03 (Gedung A)',
  'Ruang R.04 (Gedung B)',
  'Ruang R.05 (Gedung B)',
  'Ruang R.06 (Gedung B)',
  'Ruang R.07 (Gedung C)',
  'Ruang R.08 (Gedung C)',
];

// U-shaped campus block slots surrounding the central 20x12m LKBB Arena
const CAMPUS_SLOTS: Array<{ pos: [number, number, number]; rotY: number }> = [
  // North Wing (Gedung Utama - 4 rooms)
  { pos: [-3.6, 0, -3.5], rotY: 0 },
  { pos: [-1.2, 0, -3.5], rotY: 0 },
  { pos: [1.2, 0, -3.5], rotY: 0 },
  { pos: [3.6, 0, -3.5], rotY: 0 },
  // West Wing (4 rooms)
  { pos: [-5.1, 0, -1.4], rotY: Math.PI / 2 },
  { pos: [-5.1, 0, 0.8], rotY: Math.PI / 2 },
  { pos: [-5.1, 0, 3.0], rotY: Math.PI / 2 },
  // East Wing (4 rooms)
  { pos: [5.1, 0, -1.4], rotY: -Math.PI / 2 },
  { pos: [5.1, 0, 0.8], rotY: -Math.PI / 2 },
  { pos: [5.1, 0, 3.0], rotY: -Math.PI / 2 },
  // North Outer Wing (overflow if > 10 rooms)
  { pos: [-2.4, 0, -5.6], rotY: 0 },
  { pos: [0.0, 0, -5.6], rotY: 0 },
  { pos: [2.4, 0, -5.6], rotY: 0 },
  { pos: [-4.8, 0, -5.6], rotY: 0 },
  { pos: [4.8, 0, -5.6], rotY: 0 },
];

function createRoomLabelSprite(title: string, subtitle: string, active: boolean): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 96);
    ctx.fillStyle = active ? 'rgba(227, 239, 38, 0.96)' : 'rgba(7, 32, 27, 0.88)';
    ctx.strokeStyle = active ? '#FFFFFF' : '#1E564A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 80, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? '#0C342C' : '#FFFFFF';
    ctx.font = 'bold 24px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shortTitle = title.length > 16 ? title.slice(0, 15) + '…' : title;
    ctx.fillText(shortTitle, 128, 36);

    ctx.fillStyle = active ? '#0C342C' : '#E3EF26';
    ctx.font = 'bold 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(subtitle, 128, 66);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.85, 0.7, 1);
  return sprite;
}

export default function BarackCampusMap3D({
  items,
  selectedRoom,
  onSelectRoom,
}: BarackCampusMap3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredRoom, setHoveredRoom] = useState<string | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);

  const clusters = useMemo<RoomCluster[]>(() => {
    const map = new Map<string, DynamicBarackItem[]>();
    items.forEach((item) => {
      const key = item.roomName?.trim() || 'Ruang Transit';
      const arr = map.get(key) ?? [];
      arr.push(item);
      map.set(key, arr);
    });

    const roomNames =
      map.size > 0 ? Array.from(map.keys()).sort() : DEFAULT_SAMPLE_ROOMS;

    return roomNames.slice(0, CAMPUS_SLOTS.length).map((roomName, idx) => {
      const teams = map.get(roomName) ?? [];
      const jenjangSet = Array.from(new Set(teams.map((t) => t.jenjang)));
      const slot = CAMPUS_SLOTS[idx];
      return {
        roomName,
        teams,
        jenjangSet,
        position: slot.pos,
        rotationY: slot.rotY,
      };
    });
  }, [items]);

  const activeCluster = useMemo(
    () => clusters.find((c) => c.roomName === selectedRoom) ?? null,
    [clusters, selectedRoom]
  );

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

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 380;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#07201B', 0.032);

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 80);
    const defaultCamPos = new THREE.Vector3(0, 9.6, 11.4);
    const defaultTarget = new THREE.Vector3(0, 0.2, -0.4);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 6.5;
    controls.maxDistance = 19;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.update();

    const transition = {
      active: false,
      pos: defaultCamPos.clone(),
      target: defaultTarget.clone(),
    };

    resetCamRef.current = () => {
      transition.pos.copy(defaultCamPos);
      transition.target.copy(defaultTarget);
      transition.active = true;
    };

    const onControlStart = () => {
      transition.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // Lighting
    scene.add(new THREE.HemisphereLight('#d6f5ea', '#051713', 0.9));
    const sun = new THREE.DirectionalLight('#fff5e0', 1.75);
    sun.position.set(7, 13, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -10;
    sun.shadow.camera.right = 10;
    sun.shadow.camera.top = 10;
    sun.shadow.camera.bottom = -10;
    scene.add(sun);

    const rim = new THREE.DirectionalLight('#E3EF26', 0.85);
    rim.position.set(-8, 6, -7);
    scene.add(rim);

    // =====================================================================
    // CAMPUS GROUND & CENTRAL LKBB 20x12m ARENA FIELD
    // =====================================================================
    const groundMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#061A15'),
      roughness: 0.9,
      metalness: 0.05,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(34, 28), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const gridHelper = new THREE.GridHelper(24, 24, '#17483D', '#0D3028');
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // Central LKBB 20m x 12m Field (scaled 1:3.5 -> 5.7 x 3.4 units)
    const fieldGeo = new THREE.BoxGeometry(5.8, 0.08, 3.5);
    const fieldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0B362B'),
      roughness: 0.72,
      metalness: 0.1,
    });
    const field = new THREE.Mesh(fieldGeo, fieldMat);
    field.position.set(0, 0.04, 0.45);
    field.receiveShadow = true;
    scene.add(field);

    // Glowing LKBB Perimeter Line
    const borderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(5.6, 0.02, 3.3));
    const borderMat = new THREE.LineBasicMaterial({ color: '#E3EF26' });
    const fieldBorder = new THREE.LineSegments(borderGeo, borderMat);
    fieldBorder.position.set(0, 0.095, 0.45);
    scene.add(fieldBorder);

    // Center Arena Label Sprite
    const arenaLabel = createRoomLabelSprite('ARENA LKBB', 'KAVLING 20×12 M', false);
    arenaLabel.position.set(0, 0.75, 0.45);
    arenaLabel.scale.set(2.1, 0.78, 1);
    scene.add(arenaLabel);

    // South Gate / Sekretariat Panitia Landmark
    const gateMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0E3B31'),
      roughness: 0.5,
      metalness: 0.25,
    });
    const gateBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 0.36), gateMat);
    gateBar.position.set(0, 1.05, 4.1);
    gateBar.castShadow = true;
    scene.add(gateBar);

    const pillarGeo = new THREE.BoxGeometry(0.32, 1.05, 0.36);
    const pillarL = new THREE.Mesh(pillarGeo, gateMat);
    pillarL.position.set(-1.42, 0.525, 4.1);
    pillarL.castShadow = true;
    const pillarR = pillarL.clone();
    pillarR.position.x = 1.42;
    scene.add(pillarL, pillarR);

    // =====================================================================
    // INTERACTIVE BARRACK CLASSROOM BLOCKS
    // =====================================================================
    const clickableMeshes: THREE.Mesh[] = [];
    const disposableMats: THREE.Material[] = [];
    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableSprites: THREE.Sprite[] = [];

    const roomGeo = new THREE.BoxGeometry(1.92, 0.92, 1.32);
    const roofGeo = new THREE.BoxGeometry(2.04, 0.14, 1.44);
    disposableGeos.push(roomGeo, roofGeo);

    let activeBeacon: THREE.Mesh | null = null;
    const beaconGeo = new THREE.OctahedronGeometry(0.22, 0);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E3EF26'),
      emissive: new THREE.Color('#E3EF26'),
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    disposableGeos.push(beaconGeo);
    disposableMats.push(beaconMat);

    clusters.forEach((cluster) => {
      const isSelected = cluster.roomName === selectedRoom;
      const hasTeams = cluster.teams.length > 0;

      const group = new THREE.Group();
      group.position.set(...cluster.position);
      group.rotation.y = cluster.rotationY;

      const bodyMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(isSelected ? '#E3EF26' : hasTeams ? '#0F4B3D' : '#092B23'),
        emissive: new THREE.Color(isSelected ? '#E3EF26' : hasTeams ? '#0D4538' : '#000000'),
        emissiveIntensity: isSelected ? 0.38 : hasTeams ? 0.22 : 0,
        roughness: 0.42,
        metalness: 0.18,
      });
      const roofMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(isSelected ? '#FFFFFF' : '#175C4B'),
        roughness: 0.35,
        metalness: 0.28,
      });
      disposableMats.push(bodyMat, roofMat);

      const body = new THREE.Mesh(roomGeo, bodyMat);
      body.position.y = 0.46;
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData = { roomName: cluster.roomName };
      clickableMeshes.push(body);
      group.add(body);

      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.y = 0.99;
      roof.castShadow = true;
      roof.userData = { roomName: cluster.roomName };
      clickableMeshes.push(roof);
      group.add(roof);

      const sub = hasTeams ? `${cluster.teams.length} REGU` : 'SIAGA TRANSIT';
      const label = createRoomLabelSprite(cluster.roomName, sub, isSelected);
      label.position.set(0, isSelected ? 1.95 : 1.55, 0);
      group.add(label);
      disposableSprites.push(label);

      if (isSelected) {
        activeBeacon = new THREE.Mesh(beaconGeo, beaconMat);
        activeBeacon.position.set(cluster.position[0], 1.52, cluster.position[2]);
        scene.add(activeBeacon);

        // Smoothly focus camera slightly toward selected room
        transition.target.set(cluster.position[0] * 0.45, 0.35, cluster.position[2] * 0.45);
        transition.pos.set(
          cluster.position[0] * 0.55,
          7.8,
          cluster.position[2] * 0.45 + 9.2
        );
        transition.active = true;
      }

      scene.add(group);
    });

    // Raycaster for hover + click room selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const getHitRoom = (e: PointerEvent): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData?.roomName as string) || null;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = getHitRoom(e);
      setHoveredRoom(hit);
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const hit = getHitRoom(e);
      if (hit) {
        onSelectRoom(hit === selectedRoom ? null : hit);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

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
      const dt = Math.min(timer.getDelta(), 0.05);

      if (transition.active) {
        const alpha = 1 - Math.exp(-5.0 * dt);
        camera.position.lerp(transition.pos, alpha);
        controls.target.lerp(transition.target, alpha);
        if (
          camera.position.distanceTo(transition.pos) < 0.03 &&
          controls.target.distanceTo(transition.target) < 0.03
        ) {
          transition.active = false;
        }
      }

      if (activeBeacon && !prefersReducedMotion) {
        activeBeacon.rotation.y = t * 2.2;
        activeBeacon.position.y = 1.52 + Math.sin(t * 3.0) * 0.1;
      }

      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      timer.dispose();
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);

      ground.geometry.dispose();
      groundMat.dispose();
      fieldGeo.dispose();
      fieldMat.dispose();
      borderGeo.dispose();
      borderMat.dispose();
      gateBar.geometry.dispose();
      pillarGeo.dispose();
      gateMat.dispose();
      arenaLabel.material.map?.dispose();
      arenaLabel.material.dispose();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableSprites.forEach((s) => {
        s.material.map?.dispose();
        s.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [clusters, selectedRoom, onSelectRoom]);

  return (
    <div className="rounded-2xl bg-[#08231D] border border-[#17483D] overflow-hidden shadow-sm">
      {/* Header Bar */}
      <div className="px-5 py-3.5 border-b border-[#123E34] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Compass className="w-4 h-4 text-[#E3EF26]" />
          <div>
            <span className="text-xs font-mono font-bold tracking-wider text-[#E3EF26] uppercase block">
              DENAH KAMPUS 3D INTERAKTIF • SMKN 1 SOREANG
            </span>
            <span className="text-xs text-[#A7C7BE]">
              Klik gedung ruang barak di peta 3D untuk memfilter daftar regu di bawah
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedRoom && (
            <button
              type="button"
              onClick={() => onSelectRoom(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E3EF26] text-[#0C342C] text-xs font-mono font-bold cursor-pointer hover:bg-[#d8e420] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{selectedRoom}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => resetCamRef.current?.()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A2620] border border-[#1E564A] text-xs font-mono font-semibold text-[#C5E0D8] hover:text-[#E3EF26] hover:border-[#E3EF26] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Peta</span>
          </button>
        </div>
      </div>

      {/* 3D Campus Viewport */}
      <div className="relative w-full h-[320px] sm:h-[380px] bg-gradient-to-b from-[#07201B] to-[#051713] select-none">
        <div
          ref={containerRef}
          className={`w-full h-full ${
            hoveredRoom ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
          }`}
          aria-label="Denah 3D Interaktif Kampus dan Barak Kontingen SMKN 1 Soreang"
        />

        {/* Hover Tooltip */}
        {hoveredRoom && (
          <div className="pointer-events-none absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-[#07201B]/90 border border-[#E3EF26]/60 text-xs font-mono text-white backdrop-blur-sm">
            Klik untuk pilih: <strong className="text-[#E3EF26]">{hoveredRoom}</strong>
          </div>
        )}

        {/* Selected Room Summary Chip */}
        {activeCluster && (
          <div className="absolute bottom-3 left-3 max-w-xs rounded-xl bg-[#07201B]/92 border border-[#E3EF26]/55 p-3 backdrop-blur-md">
            <div className="text-[11px] font-mono font-bold text-[#E3EF26] uppercase">
              {activeCluster.roomName}
            </div>
            <div className="text-xs text-[#C5E0D8] mt-0.5">
              {activeCluster.teams.length > 0
                ? `Ditempati ${activeCluster.teams.length} regu (${activeCluster.jenjangSet.join(', ')})`
                : 'Blok ruang kelas transit siap alokasi'}
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="pointer-events-none absolute bottom-3 right-3 hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#07201B]/85 border border-[#17483D] text-[11px] font-mono text-[#A7C7BE] backdrop-blur-sm">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0F4B3D] border border-[#1E564A]" />
            Barak Terisi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#E3EF26]" />
            Dipilih
          </span>
        </div>
      </div>
    </div>
  );
}
