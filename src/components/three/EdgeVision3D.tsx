import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from 'motion/react';
import { hasWebGLSupport } from './webglSupport';

interface EdgeVision3DProps {
  distanceMeters: number;
  detectorMode: 'modern' | 'haar';
  precisionMode: 'int8' | 'fp32';
}

/**
 * Interactive 3D single Raspberry Pi 5 edge rig + optical viewing frustum & target lock box.
 * Frustum widens authentically with distance from the static CSI lens; only the detected
 * target reticle jitters during Haar scale drift at >= 4.0m. Supports keyboard orbit,
 * pointer capture, touch-none, reduced motion interactivity, and clean WebGL disposal.
 */
function EdgeVision3DBase({
  distanceMeters,
  detectorMode,
  precisionMode,
}: EdgeVision3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({ distanceMeters, detectorMode, precisionMode });
  const renderSnapshotRef = useRef<(() => void) | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [webglOk, setWebglOk] = useState(() => hasWebGLSupport());

  useEffect(() => {
    propsRef.current = { distanceMeters, detectorMode, precisionMode };
    if (shouldReduceMotion) renderSnapshotRef.current?.();
  }, [distanceMeters, detectorMode, precisionMode, shouldReduceMotion]);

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
    const camera = new THREE.PerspectiveCamera(38, 16 / 10, 0.1, 60);
    camera.position.set(1.2, 1.35, 3.85);
    camera.lookAt(0, 0, 0.35);

    scene.add(new THREE.AmbientLight(0xf4f2ed, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(3, 5, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9ec5ff, 1.1);
    rim.position.set(-2.5, 2.5, -3.5);
    scene.add(rim);
    const ember = new THREE.PointLight(0xff5526, 2.5, 10);
    ember.position.set(-1.5, 1.2, 2.4);
    scene.add(ember);

    const root = new THREE.Group();
    scene.add(root);

    const grid = new THREE.GridHelper(4.8, 12, 0x3e434e, 0x1c1f24);
    grid.position.y = -0.65;
    root.add(grid);

    // ═══ Single Raspberry Pi 5 Board Assembly (Aligned with Reference Hardware) ═══
    const piGroup = new THREE.Group();
    piGroup.position.set(0, -0.35, -0.85);

    const pcbMat = new THREE.MeshStandardMaterial({ color: 0x0f3b22, metalness: 0.28, roughness: 0.5 });
    const innerRecessMat = new THREE.MeshStandardMaterial({ color: 0x0b0d12, metalness: 0.25, roughness: 0.82 });
    const sinkMat = new THREE.MeshStandardMaterial({ color: 0x525a6a, metalness: 0.88, roughness: 0.24 });
    const rfCanMat = new THREE.MeshStandardMaterial({ color: 0xd0d6df, metalness: 0.94, roughness: 0.18 });
    const siliconMat = new THREE.MeshStandardMaterial({ color: 0x181b23, metalness: 0.6, roughness: 0.28 });
    const blueUsbMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.3, roughness: 0.42 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6ba4c, metalness: 0.94, roughness: 0.2 });
    const portMat = new THREE.MeshStandardMaterial({ color: 0xc0c6d1, metalness: 0.9, roughness: 0.22 });

    // Rounded-corner extruded PCB
    const ew = 1.45;
    const ed = 0.96;
    const er = 0.055;
    const hw = ew * 0.5;
    const hd = ed * 0.5;
    const eShape = new THREE.Shape();
    eShape.moveTo(-hw + er, -hd);
    eShape.lineTo(hw - er, -hd);
    eShape.absarc(hw - er, -hd + er, er, -Math.PI / 2, 0, false);
    eShape.lineTo(hw, hd - er);
    eShape.absarc(hw - er, hd - er, er, 0, Math.PI / 2, false);
    eShape.lineTo(-hw + er, hd);
    eShape.absarc(-hw + er, hd - er, er, Math.PI / 2, Math.PI, false);
    eShape.lineTo(-hw, -hd + er);
    eShape.absarc(-hw + er, -hd + er, er, Math.PI, Math.PI * 1.5, false);
    const ePcbGeo = new THREE.ExtrudeGeometry(eShape, {
      depth: 0.052,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      curveSegments: 10,
    });
    ePcbGeo.rotateX(-Math.PI / 2);
    ePcbGeo.translate(0, -0.026, 0);
    piGroup.add(new THREE.Mesh(ePcbGeo, pcbMat));

    // Four annular corner mounting pads
    const padRingGeo = new THREE.RingGeometry(0.024, 0.05, 16);
    padRingGeo.rotateX(-Math.PI / 2);
    for (const [mx, mz] of [
      [-0.63, -0.39],
      [0.58, -0.39],
      [-0.63, 0.39],
      [0.58, 0.39],
    ]) {
      const mPad = new THREE.Mesh(padRingGeo, goldMat);
      mPad.position.set(mx, 0.032, mz);
      piGroup.add(mPad);
    }

    // 40-pin Dual-Row GPIO Header (nylon shroud + 40 instanced gold pins)
    const gpioShroud = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.048, 0.105), innerRecessMat);
    gpioShroud.position.set(-0.14, 0.052, -0.39);
    piGroup.add(gpioShroud);
    const ePinGeo = new THREE.CylinderGeometry(0.008, 0.01, 0.12, 6);
    const eGpioPins = new THREE.InstancedMesh(ePinGeo, goldMat, 40);
    const pDummy = new THREE.Object3D();
    let pIdx = 0;
    for (let c = 0; c < 20; c++) {
      for (let r = 0; r < 2; r++) {
        pDummy.position.set(-0.54 + c * 0.042, 0.105, -0.412 + r * 0.044);
        pDummy.updateMatrix();
        eGpioPins.setMatrixAt(pIdx++, pDummy.matrix);
      }
    }
    eGpioPins.instanceMatrix.needsUpdate = true;
    piGroup.add(eGpioPins);

    // Silver RF Shield Can + Broadcom SoC + Finned Heatsink + LPDDR4X DRAM
    const rfShield = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.042, 0.2), rfCanMat);
    rfShield.position.set(-0.48, 0.052, -0.18);
    piGroup.add(rfShield);

    const dramChip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.034, 0.16), siliconMat);
    dramChip.position.set(-0.1, 0.048, 0.25);
    piGroup.add(dramChip);

    const hsBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.38), sinkMat);
    hsBase.position.set(-0.1, 0.075, -0.02);
    piGroup.add(hsBase);
    for (let f = -3; f <= 3; f++) {
      const hsFin = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.095, 0.022), sinkMat);
      hsFin.position.set(-0.1, 0.14, -0.02 + f * 0.05);
      piGroup.add(hsFin);
    }

    // Shielded RJ45 + Dual-Bay USB3 + Dual-Bay USB2 Stack along +X
    const rj = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.26), portMat);
    rj.position.set(0.61, 0.135, -0.28);
    piGroup.add(rj);
    const rjCav = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.15, 0.18), innerRecessMat);
    rjCav.position.set(0.755, 0.125, -0.28);
    piGroup.add(rjCav);

    for (const [uz, isUsb3] of [
      [0.02, true],
      [0.31, false],
    ] as const) {
      const usbShell = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.23, 0.22), portMat);
      usbShell.position.set(0.61, 0.14, uz);
      piGroup.add(usbShell);
      for (const by of [0.09, 0.19]) {
        const bay = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.065, 0.17), innerRecessMat);
        bay.position.set(0.752, by, uz);
        piGroup.add(bay);
        const tongue = new THREE.Mesh(
          new THREE.BoxGeometry(0.028, 0.02, 0.14),
          isUsb3 ? blueUsbMat : siliconMat,
        );
        tongue.position.set(0.748, by + 0.01, uz);
        piGroup.add(tongue);
      }
    }

    // USB-C & Dual Micro-HDMI along +Z
    const usbcPort = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.14), portMat);
    usbcPort.position.set(-0.52, 0.055, 0.43);
    piGroup.add(usbcPort);
    for (const mx of [-0.26, -0.06]) {
      const mHdmi = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.12), portMat);
      mHdmi.position.set(mx, 0.05, 0.44);
      piGroup.add(mHdmi);
    }

    // CSI Camera Module Mounted on Front Edge
    const camBoard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.06), pcbMat);
    camBoard.position.set(0, 0.28, 0.48);
    piGroup.add(camBoard);

    const camLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.12, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0x1a1e26, metalness: 0.8, roughness: 0.25 }),
    );
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0, 0.28, 0.56);
    piGroup.add(camLens);

    const lensRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.1, 0.015, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0xd93814, emissive: 0xd93814, emissiveIntensity: 0.7 }),
    );
    lensRing.position.set(0, 0.28, 0.62);
    piGroup.add(lensRing);

    root.add(piGroup);

    // ═══ Anchored Diverging Optical Viewing Frustum ═══
    const frustumGeo = new THREE.BufferGeometry();
    const frustumVerts = new Float32Array(16 * 3);
    frustumGeo.setAttribute('position', new THREE.BufferAttribute(frustumVerts, 3));
    const frustumMat = new THREE.LineBasicMaterial({ color: 0xff5526, transparent: true, opacity: 0.5 });
    root.add(new THREE.LineSegments(frustumGeo, frustumMat));

    // ═══ 3D Subject Reticle Bounding Frame (dispose temporary source BoxGeometry) ═══
    const targetGroup = new THREE.Group();
    const reticleSrcBox = new THREE.BoxGeometry(0.55, 0.55, 0.22);
    const boxEdges = new THREE.EdgesGeometry(reticleSrcBox);
    reticleSrcBox.dispose();
    const reticleMat = new THREE.LineBasicMaterial({ color: 0xff5526 });
    targetGroup.add(new THREE.LineSegments(boxEdges, reticleMat));

    const coreHead = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.16, 1),
      new THREE.MeshStandardMaterial({
        color: 0xb2b6c2,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      }),
    );
    targetGroup.add(coreHead);

    // Sweeping horizontal optical scan plane across reticle bounds
    const scanPlaneMat = new THREE.MeshBasicMaterial({
      color: 0xff5526,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    const scanPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.2), scanPlaneMat);
    scanPlane.rotation.x = Math.PI / 2;
    targetGroup.add(scanPlane);

    root.add(targetGroup);

    const updateSize = () => {
      const w = host.clientWidth || 360;
      const h = host.clientHeight || 200;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const syncFrustum = (tz: number) => {
      const camX = 0;
      const camY = -0.07;
      const camZ = -0.23;
      // Scale FOV cone linearly with focal depth so rays diverge realistically
      const dist = Math.max(0.4, tz - camZ);
      const hw = dist * 0.27;
      const hh = dist * 0.23;
      const cy = -0.04;
      const corners = [
        [-hw, cy + hh, tz],
        [hw, cy + hh, tz],
        [hw, cy - hh, tz],
        [-hw, cy - hh, tz],
      ];
      const pos = frustumGeo.attributes.position as THREE.BufferAttribute;
      let idx = 0;
      for (const c of corners) {
        pos.setXYZ(idx++, camX, camY, camZ);
        pos.setXYZ(idx++, c[0], c[1], c[2]);
      }
      for (let i = 0; i < 4; i++) {
        const a = corners[i];
        const b = corners[(i + 1) % 4];
        pos.setXYZ(idx++, a[0], a[1], a[2]);
        pos.setXYZ(idx++, b[0], b[1], b[2]);
      }
      pos.needsUpdate = true;
    };

    const defaultYaw = -0.35;
    const defaultPitch = 0.06;
    let yaw = defaultYaw;
    let pitch = defaultPitch;
    let curYaw = yaw;
    let curPitch = pitch;
    let activePointerId: number | null = null;
    let lx = 0;
    let ly = 0;
    let curZ = 0.45 + ((propsRef.current.distanceMeters - 1.5) / 4.5) * 1.4;

    const renderSnapshot = () => {
      const { distanceMeters: dm, detectorMode: dmMode, precisionMode: prMode } = propsRef.current;
      const tz = 0.45 + ((dm - 1.5) / 4.5) * 1.4;
      curZ = tz;
      curYaw = yaw;
      curPitch = pitch;
      syncFrustum(tz);
      targetGroup.position.set(0, -0.04, tz);
      targetGroup.scale.setScalar(prMode === 'int8' ? 1 : 0.96);
      reticleMat.color.setHex(dmMode === 'modern' ? 0xff5526 : 0x848a99);
      frustumMat.color.setHex(dmMode === 'modern' ? 0xff5526 : 0x6b7280);
      frustumMat.opacity = dmMode === 'modern' ? 0.5 : 0.25;
      root.rotation.set(curPitch, curYaw, 0);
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
    let idleBlend = 1;
    let lastMoveTs = performance.now();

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
      if (activePointerId !== e.pointerId) return;
      const now = performance.now();
      const stepDt = Math.max(0.008, (now - lastMoveTs) / 1000);
      lastMoveTs = now;
      const dYaw = (e.clientX - lx) * 0.009;
      const nextPitch = Math.max(-0.4, Math.min(0.5, pitch + (e.clientY - ly) * 0.007));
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
        pitch = Math.max(-0.4, pitch - step);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        pitch = Math.min(0.5, pitch + step);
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
    let scrollRatioTarget = 0;
    let curScrollRatio = 0;
    const syncScrollRatio = () => {
      if (!visible) return;
      const vh = Math.max(400, window.innerHeight || 900);
      const top = container.getBoundingClientRect().top;
      scrollRatioTarget = Math.max(-1, Math.min(1, (vh * 0.45 - top) / vh));
    };
    window.addEventListener('scroll', syncScrollRatio, { passive: true });
    let rafId = 0;
    const clock = new THREE.Clock();

    const startLoop = () => {
      if (shouldReduceMotion || rafId !== 0 || !visible || !docVisible) return;
      syncScrollRatio();
      clock.getDelta();
      rafId = window.requestAnimationFrame(renderLoop);
    };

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

    const renderLoop = () => {
      if (!visible || !docVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, clock.getDelta()));
      const t = clock.elapsedTime;
      const damp = (speed: number) => 1 - Math.exp(-speed * dt);
      const { distanceMeters: dm, detectorMode: dmMode, precisionMode: prMode } = propsRef.current;

      const isDragging = activePointerId !== null;
      if (!isDragging && (Math.abs(velYaw) > 0.002 || Math.abs(velPitch) > 0.002)) {
        yaw += velYaw * dt;
        pitch = Math.max(-0.4, Math.min(0.5, pitch + velPitch * dt));
        const decay = Math.exp(-5.5 * dt);
        velYaw *= decay;
        velPitch *= decay;
      }

      const targetZ = 0.45 + ((dm - 1.5) / 4.5) * 1.4;
      curZ += (targetZ - curZ) * damp(9);

      const isHaarFar = dmMode === 'haar' && dm >= 4.0;
      const jitterX = isHaarFar ? Math.sin(t * 11) * 0.065 : 0;
      const jitterY = isHaarFar ? Math.cos(t * 9) * 0.045 : 0;

      targetGroup.position.set(jitterX, -0.04 + jitterY, curZ);
      targetGroup.scale.setScalar(prMode === 'int8' ? 1 : 0.96);

      reticleMat.color.setHex(dmMode === 'modern' ? 0xff5526 : 0x848a99);
      frustumMat.color.setHex(dmMode === 'modern' ? 0xff5526 : 0x6b7280);
      frustumMat.opacity = dmMode === 'modern' ? 0.5 : 0.25;
      scanPlaneMat.color.setHex(dmMode === 'modern' ? 0xff5526 : 0x848a99);
      scanPlaneMat.opacity = dmMode === 'modern' ? 0.24 : 0.1;
      scanPlane.position.y = Math.sin(t * 2.6) * 0.22;

      syncFrustum(curZ);
      coreHead.rotation.y = t * 0.7;

      idleBlend += ((isDragging ? 0 : 1) - idleBlend) * damp(6);
      curScrollRatio += (scrollRatioTarget - curScrollRatio) * damp(6);
      curYaw += (yaw - curYaw) * damp(6.5);
      curPitch += (pitch - curPitch) * damp(6.5);
      root.rotation.y = curYaw + curScrollRatio * 0.22 + idleBlend * Math.sin(t * 0.4) * 0.06;
      root.rotation.x = curPitch;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderLoop);
    };

    if (shouldReduceMotion) {
      renderSnapshot();
    } else {
      startLoop();
    }

    return () => {
      renderSnapshotRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', syncScrollRatio);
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
      <div className="h-[200px] rounded-xl bg-[#07080A] border border-white/[0.09] flex flex-col items-center justify-center gap-1 px-4 text-center text-xs font-mono text-[#B2B6C2] mb-3">
        <span className="text-[#FF5526] font-semibold">SINGLE RASPBERRY PI 5 // OPTICAL RETICLE</span>
        <span>
          {detectorMode === 'modern' ? 'Modern Multi-Scale Lock' : 'Legacy Cascade'} · {precisionMode.toUpperCase()} · {distanceMeters.toFixed(1)}m
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[200px] rounded-xl bg-[#07080A] border border-white/[0.09] overflow-hidden select-none mb-3"
    >
      <div
        ref={hostRef}
        role="img"
        tabIndex={0}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-pan-y focus-visible:outline-2 focus-visible:outline-[#FF5526] focus-visible:-outline-offset-2"
        aria-label={`Interactive 3D Raspberry Pi 5 edge camera rig tracking subject at ${distanceMeters.toFixed(1)} meters. Drag or use arrow keys to orbit.`}
      />
      <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[#848A99] bg-[#101319]/90 px-2 py-0.5 rounded border border-white/[0.09]">
          {detectorMode === 'modern' ? 'LOCKED // SCRFD + ONNX' : distanceMeters >= 4.0 ? 'DRIFT // HAAR DEGRADED' : 'COARSE // HAAR CASCADE'}
        </span>
        <span className={detectorMode === 'modern' ? 'text-[#FF5526] font-semibold' : 'text-[#848A99]'}>
          {precisionMode.toUpperCase()} · {distanceMeters.toFixed(1)}M
        </span>
      </div>
    </div>
  );
}

const EdgeVision3D = React.memo(EdgeVision3DBase);
export default EdgeVision3D;
