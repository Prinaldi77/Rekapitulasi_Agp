'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function AmbientSignalBackdrop() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 80);
    camera.position.set(0, 1.6, 11);

    // 1. Subtle Scout Constellation Starfield (#E3EF26 & #5EEAD4)
    const starCount = 110;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const colLime = new THREE.Color('#E3EF26');
    const colMint = new THREE.Color('#34D399');

    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 26;
      starPos[i * 3 + 1] = (((i * 41) % 100) / 100 - 0.5) * 16;
      starPos[i * 3 + 2] = -(((i * 29) % 100) / 100) * 14 - 1.5;

      const c = i % 3 === 0 ? colLime : colMint;
      starCol[i * 3] = c.r;
      starCol[i * 3 + 1] = c.g;
      starCol[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.095,
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 2. Subtle Topographical Scout Terrain Contour Grid at the bottom
    const planeGeo = new THREE.PlaneGeometry(34, 18, 36, 20);
    planeGeo.rotateX(-Math.PI / 2);
    const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
    const baseY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const h = Math.sin(x * 0.35) * Math.cos(z * 0.4) * 0.48;
      posAttr.setY(i, h);
      baseY[i] = h;
    }
    const planeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#17483D'),
      wireframe: true,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const terrain = new THREE.Mesh(planeGeo, planeMat);
    terrain.position.set(0, -4.4, -5);
    scene.add(terrain);

    const pointer = { x: 0, y: 0 };
    let scrollY = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onScroll = () => {
      scrollY = window.scrollY || 0;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const timer = new THREE.Timer();
    timer.connect(document);

    renderer.setAnimationLoop(() => {
      if (document.hidden) return;
      timer.update();
      const elapsed = timer.getElapsed();

      stars.rotation.y = elapsed * 0.018 + pointer.x * 0.08;
      stars.rotation.x = pointer.y * 0.04;
      stars.position.y = Math.min(2.5, scrollY * 0.0008);

      // Gentle undulating wave on topographical contour
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        posAttr.setY(i, baseY[i] + Math.sin(x * 0.45 + elapsed * 0.65) * Math.cos(z * 0.45 + elapsed * 0.5) * 0.14);
      }
      posAttr.needsUpdate = true;

      terrain.position.z = -5 + (scrollY * 0.0015) % 2;
      camera.position.x += (pointer.x * 0.45 - camera.position.x) * 0.03;
      camera.position.y += (1.6 + pointer.y * 0.25 - camera.position.y) * 0.03;
      camera.lookAt(0, -0.4, -4);

      renderer.render(scene, camera);
    });

    return () => {
      timer.dispose();
      renderer.setAnimationLoop(null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      starGeo.dispose();
      starMat.dispose();
      planeGeo.dispose();
      planeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  );
}
