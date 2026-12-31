import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from 'motion/react';
import { PROJECT_METRICS } from '../../data/projects';
import { hasWebGLSupport } from './webglSupport';

interface JobSparkManifold3DProps {
  mode: 'smote' | 'naive';
  paused?: boolean;
}

/**
 * Interactive 3D SVM Decision Hyperplane & SMOTE Minority Cluster Manifold.
 * Keeps mounted when hidden (`paused`) to retain user orbit state; handles reduced-motion,
 * pointer capture, touch-none drag, keyboard arrow orbit, and full GPU disposal.
 */
function JobSparkManifold3DBase({ mode, paused = false }: JobSparkManifold3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const clusterBadgeRef = useRef<HTMLSpanElement>(null);
  const modeRef = useRef(mode);
  const pausedRef = useRef(paused);
  const renderSnapshotRef = useRef<(() => void) | null>(null);
  const resumeLoopRef = useRef<(() => void) | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [webglOk, setWebglOk] = useState(() => hasWebGLSupport());

  useEffect(() => {
    modeRef.current = mode;
    if (shouldReduceMotion) renderSnapshotRef.current?.();
  }, [mode, shouldReduceMotion]);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) resumeLoopRef.current?.();
  }, [paused]);

  useEffect(() => {
    const host = hostRef.current;
    const container = containerRef.current;
    if (!host || !container || !hasWebGLSupport()) {
      setWebglOk(false);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglOk(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglOk(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 16 / 10, 0.1, 50);
    camera.position.set(0, 0.75, 4.4);

    scene.add(new THREE.AmbientLight(0xf4f2ed, 0.75));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(3, 4, 3);
    scene.add(dirLight);
    const emberLight = new THREE.PointLight(0xff5526, 2.4, 10);
    emberLight.position.set(2.2, 0.5, 2.0);
    scene.add(emberLight);

    const root = new THREE.Group();
    scene.add(root);

    const grid = new THREE.GridHelper(3.4, 8, 0x3e434e, 0x202327);
    grid.position.y = -1.05;
    root.add(grid);

    const seeded = (n: number) => {
      const x = Math.sin(n * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };

    // ── Legit Cluster ──
    const sphereGeo = new THREE.SphereGeometry(0.055, 14, 14);
    const legitMat = new THREE.MeshStandardMaterial({
      color: 0x848a99,
      metalness: 0.35,
      roughness: 0.45,
    });
    const legitInst = new THREE.InstancedMesh(sphereGeo, legitMat, 36);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 36; i++) {
      const x = -0.35 - seeded(i + 1) * 1.15;
      const y = (seeded(i + 41) - 0.5) * 1.45;
      const z = (seeded(i + 83) - 0.5) * 1.35;
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(0.85 + seeded(i + 120) * 0.45);
      dummy.updateMatrix();
      legitInst.setMatrixAt(i, dummy.matrix);
    }
    legitInst.instanceMatrix.needsUpdate = true;
    root.add(legitInst);

    // ── Original Fraud Minority ──
    const fraudMat = new THREE.MeshStandardMaterial({
      color: 0xff5526,
      emissive: 0xd93814,
      emissiveIntensity: 1.25,
      roughness: 0.28,
    });
    const fraudInst = new THREE.InstancedMesh(sphereGeo, fraudMat, 8);
    for (let i = 0; i < 8; i++) {
      const x = 0.48 + seeded(i + 201) * 0.9;
      const y = (seeded(i + 241) - 0.5) * 1.1;
      const z = (seeded(i + 281) - 0.5) * 1.0;
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(1.25);
      dummy.updateMatrix();
      fraudInst.setMatrixAt(i, dummy.matrix);
    }
    fraudInst.instanceMatrix.needsUpdate = true;
    root.add(fraudInst);

    // ── Synthetic SMOTE Cluster ──
    const smoteGroup = new THREE.Group();
    const smoteGeo = new THREE.OctahedronGeometry(0.062, 0);
    const smoteMat = new THREE.MeshStandardMaterial({
      color: 0xff5526,
      emissive: 0xd93814,
      emissiveIntensity: 0.9,
      wireframe: true,
    });
    const smoteNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 20; i++) {
      const m = new THREE.Mesh(smoteGeo, smoteMat);
      m.position.set(
        0.34 + seeded(i + 305) * 1.05,
        (seeded(i + 355) - 0.5) * 1.25,
        (seeded(i + 405) - 0.5) * 1.1,
      );
      smoteGroup.add(m);
      smoteNodes.push(m);
    }
    root.add(smoteGroup);

    // ── 3D RBF SVC Hyperplane (reuse planeGeometry to prevent EdgesGeometry leak) ──
    const planeGroup = new THREE.Group();
    const planeGeo = new THREE.PlaneGeometry(1.9, 1.9);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0xd93814,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const planeMesh = new THREE.Mesh(planeGeo, planeMat);
    planeMesh.rotation.y = Math.PI / 2;
    planeGroup.add(planeMesh);

    const planeEdges = new THREE.EdgesGeometry(planeGeo);
    const edgeLine = new THREE.LineSegments(
      planeEdges,
      new THREE.LineBasicMaterial({ color: 0xff5526, transparent: true, opacity: 0.9 }),
    );
    edgeLine.rotation.y = Math.PI / 2;
    planeGroup.add(edgeLine);

    // Dual SVM Margin Support Slabs flanking the optimal hyperplane
    const marginSlabMat = new THREE.MeshBasicMaterial({
      color: 0xff5526,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
    });
    const marginLeft = new THREE.Mesh(planeGeo, marginSlabMat);
    marginLeft.rotation.y = Math.PI / 2;
    planeGroup.add(marginLeft);
    const marginRight = new THREE.Mesh(planeGeo, marginSlabMat);
    marginRight.rotation.y = Math.PI / 2;
    planeGroup.add(marginRight);

    root.add(planeGroup);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const inspectTargets: THREE.Object3D[] = [legitInst, fraudInst, smoteGroup, planeMesh];
    legitInst.userData.clusterLabel = 'LEGIT CLUSTER (17,014)';
    fraudInst.userData.clusterLabel = 'FRAUD ANCHOR (866)';
    smoteGroup.userData.clusterLabel = 'SMOTE SYNTHETIC SAMPLES';
    planeMesh.userData.clusterLabel = 'RBF SVC ILLUSTRATION';

    const updateSize = () => {
      const w = host.clientWidth || 380;
      const h = host.clientHeight || 225;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const defaultYaw = 0.45;
    const defaultPitch = 0.18;
    let yaw = defaultYaw;
    let pitch = defaultPitch;
    let curYaw = yaw;
    let curPitch = pitch;
    let activePointerId: number | null = null;
    let lx = 0;
    let ly = 0;
    let smoteProgress = modeRef.current === 'smote' ? 1 : 0;

    const applyTransform = (p: number, ry: number, rx: number) => {
      planeGroup.position.x = (1 - p) * 1.12;
      planeGroup.rotation.z = (1 - p) * -0.45 + p * 0.12;
      planeGroup.rotation.x = (1 - p) * 0.2;
      planeMat.opacity = 0.14 + p * 0.18;
      marginSlabMat.opacity = p * 0.1;
      marginLeft.position.x = -(0.04 + p * 0.3);
      marginRight.position.x = 0.04 + p * 0.3;
      smoteGroup.scale.setScalar(Math.max(0.001, p));
      smoteGroup.visible = p > 0.02;
      root.rotation.set(rx, ry, 0);
    };

    const renderSnapshot = () => {
      const p = modeRef.current === 'smote' ? 1 : 0;
      smoteProgress = p;
      curYaw = yaw;
      curPitch = pitch;
      applyTransform(p, curYaw, curPitch);
      renderer.render(scene, camera);
    };
    renderSnapshotRef.current = renderSnapshot;

    updateSize();
    const ro = new ResizeObserver(() => {
      updateSize();
      if (shouldReduceMotion) renderSnapshot();
    });
    ro.observe(host);

    let velYaw = 0;
    let velPitch = 0;
    let idleOffset = 0;
    let cachedRect: DOMRect | null = null;
    let hoverClient: { x: number; y: number } | null = null;
    let lastMoveTs = performance.now();

    const invalidateRect = () => {
      cachedRect = null;
    };
    window.addEventListener('scroll', invalidateRect, { passive: true });
    window.addEventListener('resize', invalidateRect, { passive: true });

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activePointerId = e.pointerId;
      velYaw = 0;
      velPitch = 0;
      lx = e.clientX;
      ly = e.clientY;
      lastMoveTs = performance.now();
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (e.target === renderer.domElement && activePointerId === null) {
        hoverClient = { x: e.clientX, y: e.clientY };
      } else {
        hoverClient = null;
      }
      if (activePointerId !== e.pointerId) return;
      const now = performance.now();
      const stepDt = Math.max(0.008, (now - lastMoveTs) / 1000);
      lastMoveTs = now;
      const dYaw = (e.clientX - lx) * 0.01;
      const nextPitch = Math.max(-0.55, Math.min(0.65, pitch + (e.clientY - ly) * 0.008));
      const dPitch = nextPitch - pitch;
      yaw += dYaw;
      pitch = nextPitch;
      velYaw = velYaw * 0.5 + (dYaw / stepDt) * 0.5;
      velPitch = velPitch * 0.5 + (dPitch / stepDt) * 0.5;
      lx = e.clientX;
      ly = e.clientY;
      if (shouldReduceMotion) renderSnapshot();
    };
    const releasePointer = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      if (performance.now() - lastMoveTs > 90) {
        velYaw = 0;
        velPitch = 0;
      } else {
        velYaw = Math.max(-4.5, Math.min(4.5, velYaw));
        velPitch = Math.max(-2.5, Math.min(2.5, velPitch));
      }
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const step = 0.14;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        yaw -= step;
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        yaw += step;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        pitch = Math.max(-0.55, pitch - step);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        pitch = Math.min(0.65, pitch + step);
      } else if (e.key.toLowerCase() === 'r' || e.key === '0') {
        yaw = defaultYaw;
        pitch = defaultPitch;
      } else {
        return;
      }
      if (shouldReduceMotion) renderSnapshot();
    };

    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);
    host.addEventListener('keydown', onKeyDown);

    let visible = true;
    let docVisible = typeof document !== 'undefined' ? !document.hidden : true;
    let rafId = 0;
    const clock = new THREE.Clock();

    const startLoop = () => {
      if (shouldReduceMotion || rafId !== 0 || !visible || !docVisible || pausedRef.current) return;
      clock.getDelta();
      rafId = window.requestAnimationFrame(loop);
    };
    resumeLoopRef.current = startLoop;

    const io = new IntersectionObserver((e) => {
      visible = e[0]?.isIntersecting ?? true;
      if (visible) startLoop();
    });
    io.observe(container);
    const onVis = () => {
      docVisible = !document.hidden;
      if (docVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVis);

    const loop = () => {
      if (!visible || !docVisible || pausedRef.current) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, clock.getDelta()));
      const t = clock.elapsedTime;
      const damp = (speed: number) => 1 - Math.exp(-speed * dt);

      if (hoverClient && activePointerId === null && clusterBadgeRef.current) {
        if (!cachedRect) cachedRect = renderer.domElement.getBoundingClientRect();
        const rect = cachedRect;
        pointerNdc.x = ((hoverClient.x - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        pointerNdc.y = -((hoverClient.y - rect.top) / Math.max(1, rect.height)) * 2 + 1;
        hoverClient = null;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(inspectTargets, true);
        if (hits.length > 0) {
          let obj: THREE.Object3D | null = hits[0].object;
          while (obj && !obj.userData.clusterLabel) obj = obj.parent;
          clusterBadgeRef.current.textContent = obj?.userData.clusterLabel || '3D TF-IDF LATENT SPACE · HOVER CLUSTERS';
        } else {
          clusterBadgeRef.current.textContent = '3D TF-IDF LATENT SPACE · DRAG TO ORBIT';
        }
      }

      const isDragging = activePointerId !== null;
      if (!isDragging && (Math.abs(velYaw) > 0.002 || Math.abs(velPitch) > 0.002)) {
        yaw += velYaw * dt;
        pitch = Math.max(-0.55, Math.min(0.65, pitch + velPitch * dt));
        const decay = Math.exp(-5.5 * dt);
        velYaw *= decay;
        velPitch *= decay;
      }

      const targetSmote = modeRef.current === 'smote' ? 1 : 0;
      smoteProgress += (targetSmote - smoteProgress) * damp(7);

      smoteNodes.forEach((n, idx) => {
        n.rotation.y = t * 0.9 + idx * 0.4;
        n.rotation.x = t * 0.6;
      });

      if (!isDragging) {
        idleOffset += dt * 0.14;
      }
      curYaw += (yaw - curYaw) * damp(6.5);
      curPitch += (pitch - curPitch) * damp(6.5);
      applyTransform(smoteProgress, curYaw + idleOffset, curPitch);

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(loop);
    };

    if (shouldReduceMotion) {
      renderSnapshot();
    } else {
      startLoop();
    }

    return () => {
      renderSnapshotRef.current = null;
      resumeLoopRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', invalidateRect);
      window.removeEventListener('resize', invalidateRect);
      document.removeEventListener('visibilitychange', onVis);
      el.removeEventListener('webglcontextlost', onContextLost);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', releasePointer);
      window.removeEventListener('pointercancel', releasePointer);
      host.removeEventListener('keydown', onKeyDown);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (el.parentNode === host) host.removeChild(el);
    };
  }, [shouldReduceMotion]);

  if (!webglOk) {
    return (
      <div className="h-[224px] rounded-xl bg-[#07080A] border border-white/[0.09] flex items-center justify-center px-4 text-center text-xs font-mono text-[#B2B6C2]">
        {mode === 'smote'
          ? `SMOTE + RBF SVC (F1: ${PROJECT_METRICS.jobspark.f1})`
          : 'Illustration · Naive Skewed 5:95 Bias'}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[224px] rounded-xl bg-[#07080A] border border-white/[0.09] overflow-hidden select-none"
    >
      <div
        ref={hostRef}
        role="img"
        tabIndex={0}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-pan-y focus-visible:outline-2 focus-visible:outline-[#FF5526] focus-visible:-outline-offset-2"
        aria-label={`3D SVM Hyperplane visualization in ${mode} mode. Drag with pointer or use arrow keys to orbit.`}
      />
      <div className="pointer-events-none absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 text-xs font-mono">
        <span
          ref={clusterBadgeRef}
          className="text-[#848A99] bg-[#101319]/90 px-2 py-0.5 rounded border border-white/[0.09] truncate"
        >
          ILLUSTRATION · 3D LATENT SPACE
        </span>
        <span className={mode === 'smote' ? 'text-[#FF5526] font-semibold shrink-0' : 'text-[#848A99] shrink-0'}>
          {mode === 'smote' ? 'OPT_MARGIN' : 'COLLAPSED'}
        </span>
      </div>
    </div>
  );
}

const JobSparkManifold3D = React.memo(JobSparkManifold3DBase);
export default JobSparkManifold3D;
