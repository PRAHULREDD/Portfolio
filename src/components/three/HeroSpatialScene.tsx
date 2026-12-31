import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useReducedMotion } from 'motion/react';
import { hasWebGLSupport } from './webglSupport';
import { usePortalPage } from '../../context/PortalContext';

export type PiSubsystemId = 'soc' | 'heatsink' | 'gpio' | 'csi';

interface HeroSpatialSceneProps {
  exploded?: boolean;
  wireframe?: boolean;
  resetSignal?: number;
  activeSubsys?: PiSubsystemId | null;
  onSelectSubsys?: (id: PiSubsystemId | null) => void;
  readoutRef?: React.RefObject<HTMLSpanElement | null>;
  onWebGLStatusChange?: (ok: boolean) => void;
}

/**
 * Full-bleed interactive Three.js Hero stage showcasing a single Raspberry Pi 5 SBC:
 * - RoomEnvironment IBL reflections + 4-point lighting + recessed silver IO ports
 * - Responsive aspect-safe gimbal rings & vertical Explode CAD stack
 * - Distance-fogged procedural GPU-vertex wireframe terrain
 * - Imperative DOM angle updates (zero React re-renders), keyboard & touch-pan-y support,
 *   full reduced-motion static snapshot interactivity, and clean disposal.
 */
export default function HeroSpatialScene({
  exploded = false,
  wireframe = false,
  resetSignal = 0,
  activeSubsys = null,
  onSelectSubsys,
  readoutRef,
  onWebGLStatusChange,
}: HeroSpatialSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const explodedRef = useRef(exploded);
  const wireframeRef = useRef(wireframe);
  const resetRef = useRef(resetSignal);
  const activeSubsysRef = useRef<PiSubsystemId | null>(activeSubsys);
  const selectSubsysCbRef = useRef(onSelectSubsys);
  const readoutRefMirror = useRef(readoutRef);
  const statusCbRef = useRef(onWebGLStatusChange);
  const renderSnapshotRef = useRef<(() => void) | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const portalPage = usePortalPage();
  const isActivePage = portalPage?.isActivePage ?? true;
  const isActivePageRef = useRef(isActivePage);
  const resumeLoopRef = useRef<(() => void) | null>(null);
  const [webglOk, setWebglOk] = useState(() => hasWebGLSupport());

  useEffect(() => {
    isActivePageRef.current = isActivePage;
    if (isActivePage) resumeLoopRef.current?.();
  }, [isActivePage]);

  useEffect(() => {
    statusCbRef.current?.(webglOk);
  }, [webglOk]);

  useEffect(() => {
    explodedRef.current = exploded;
    if (shouldReduceMotion) renderSnapshotRef.current?.();
  }, [exploded, shouldReduceMotion]);

  useEffect(() => {
    wireframeRef.current = wireframe;
    if (shouldReduceMotion) renderSnapshotRef.current?.();
  }, [wireframe, shouldReduceMotion]);

  useEffect(() => {
    resetRef.current = resetSignal;
    if (shouldReduceMotion) renderSnapshotRef.current?.();
  }, [resetSignal, shouldReduceMotion]);

  useEffect(() => {
    activeSubsysRef.current = activeSubsys;
    if (shouldReduceMotion) renderSnapshotRef.current?.();
  }, [activeSubsys, shouldReduceMotion]);

  useEffect(() => {
    selectSubsysCbRef.current = onSelectSubsys;
  }, [onSelectSubsys]);

  useEffect(() => {
    readoutRefMirror.current = readoutRef;
  }, [readoutRef]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !hasWebGLSupport()) {
      setWebglOk(false);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglOk(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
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
    scene.fog = new THREE.Fog(0x07080a, 8.5, 20.5);

    // Procedural Studio IBL for real brushed-metal & gold reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 100);
    camera.position.set(0, 1.0, 6.25);
    camera.lookAt(0, 0.18, 0);

    // ═══ Studio 4-Point + Ember Lighting ═══
    scene.add(new THREE.AmbientLight(0xf4f2ed, 0.65));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4.5, 6.5, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xb8cff2, 1.3);
    fillLight.position.set(-4.5, 3.8, 4.8);
    scene.add(fillLight);

    const rearRim = new THREE.DirectionalLight(0x9ec5ff, 1.25);
    rearRim.position.set(-2.5, 2.8, -5.0);
    scene.add(rearRim);

    const emberLight = new THREE.PointLight(0xff5526, 4.2, 14);
    emberLight.position.set(1.6, 1.2, 2.6);
    scene.add(emberLight);

    // ═══ GPU Shader Wireframe Terrain (Zero per-frame CPU loop) ═══
    const terrainGeo = new THREE.PlaneGeometry(34, 24, 56, 36);
    terrainGeo.rotateX(-Math.PI / 2);
    const uTimeUniform = { value: 0 };
    const terrainMat = new THREE.MeshBasicMaterial({
      color: 0x262b36,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
      fog: true,
    });
    terrainMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uTimeUniform;
      shader.vertexShader = `uniform float uTime;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         transformed.y += sin(position.x * 0.45 + uTime * 0.7) * 0.22 + cos(position.z * 0.5 + uTime * 0.55) * 0.18;`,
      );
    };
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, -2.25, -5.5);
    scene.add(terrainMesh);

    // ═══ GPU Helical Ember & Bone Kinetic Z-Stream ═══
    const particleCount = 380;
    const pGeo = new THREE.BufferGeometry();
    const pVerts = new Float32Array(particleCount * 3);
    const pSeeds = new Float32Array(particleCount);
    const pSizes = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      // Pseudo-random golden-ratio distribution concentrated in a wide cylindrical tunnel around the RPi 5
      const h1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const h2 = Math.sin(i * 78.233 + 4.56) * 24634.6345;
      const h3 = Math.sin(i * 39.425 + 7.89) * 19531.2134;
      const r1 = h1 - Math.floor(h1);
      const r2 = h2 - Math.floor(h2);
      const r3 = h3 - Math.floor(h3);
      const angle = r1 * Math.PI * 2;
      const radius = 1.85 + Math.pow(r2, 0.72) * 5.8;
      pVerts[i * 3] = Math.cos(angle) * radius;
      pVerts[i * 3 + 1] = Math.sin(angle) * radius * 0.68 + 0.15;
      pVerts[i * 3 + 2] = -14 + r3 * 22;
      pSeeds[i] = r1;
      pSizes[i] = 2.0 + r2 * 4.4;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pVerts, 3));
    pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeeds, 1));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSizes, 1));
    const uStreamOffset = { value: 0 };
    const uStreamCamZ = { value: camera.position.z };
    const uStreamPixelRatio = { value: Math.min(window.devicePixelRatio || 1, 1.5) };
    const uStreamVelBoost = { value: 0 };
    const streamMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uOffset: uStreamOffset,
        uCamZ: uStreamCamZ,
        uPixelRatio: uStreamPixelRatio,
        uVelBoost: uStreamVelBoost,
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        attribute float aSize;
        uniform float uOffset;
        uniform float uCamZ;
        uniform float uPixelRatio;
        uniform float uVelBoost;
        varying float vAlpha;
        varying vec3 vColor;
        void main() {
          vec3 p = position;
          float range = 22.0;
          float z = mod(p.z + uOffset * (0.55 + aSeed * 0.95) - uCamZ + range, range) - range * 0.68;
          p.z = uCamZ + z;
          float ang = z * 0.055 + uOffset * 0.075 * (aSeed - 0.5);
          float c = cos(ang);
          float s = sin(ang);
          p.xy = mat2(c, -s, s, c) * p.xy;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float dist = max(1.2, -mv.z);
          gl_PointSize = clamp(aSize * uPixelRatio * (1.0 + uVelBoost * 0.35) * (6.2 / dist), 1.2, 20.0);
          float edgeFade = smoothstep(-16.0, -4.5, z) * smoothstep(7.0, 1.2, z);
          vAlpha = edgeFade * (0.45 + uVelBoost * 0.3);
          vec3 ember = vec3(1.0, 0.333, 0.149);
          vec3 bone = vec3(0.957, 0.949, 0.929);
          vec3 deepCopper = vec3(0.851, 0.220, 0.078);
          vec3 baseCol = mix(ember, bone, smoothstep(0.58, 0.96, aSeed));
          vColor = mix(baseCol, deepCopper, smoothstep(0.32, 0.0, aSeed) * 0.65);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float a = pow(smoothstep(0.5, 0.0, d), 1.65) * vAlpha;
          gl_FragColor = vec4(vColor, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const particles = new THREE.Points(pGeo, streamMaterial);
    scene.add(particles);

    // ═══ Primary Hero Anchor: Single Raspberry Pi 5 SBC ═══
    const rigAnchor = new THREE.Group();
    scene.add(rigAnchor);

    const piRoot = new THREE.Group();
    rigAnchor.add(piRoot);

    const wireMaterials: THREE.MeshStandardMaterial[] = [];
    const makeMat = (color: number, metalness = 0.78, roughness = 0.28) => {
      const m = new THREE.MeshStandardMaterial({ color, metalness, roughness, fog: false });
      wireMaterials.push(m);
      return m;
    };

    const pcbGreenMat = makeMat(0x0f3b22, 0.24, 0.52);
    const pcbDarkTraceMat = makeMat(0x0a2616, 0.34, 0.48);
    const silverPortMat = makeMat(0xc4cad4, 0.92, 0.19);
    const brushedCanMat = makeMat(0xd4d9e2, 0.94, 0.16);
    const portInnerMat = makeMat(0x0b0d12, 0.25, 0.82);
    const heatsinkMat = makeMat(0x525a69, 0.88, 0.24);
    const siliconMat = makeMat(0x181b23, 0.6, 0.28);
    const goldMat = makeMat(0xe6ba4c, 0.96, 0.17);
    const copperMat = makeMat(0xc77d48, 0.88, 0.28);
    const nylonIvoryMat = makeMat(0xd9d4c7, 0.15, 0.62);
    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xff5526,
      emissive: 0xd93814,
      emissiveIntensity: 0.95,
      metalness: 0.4,
      roughness: 0.28,
      fog: false,
    });
    wireMaterials.push(emberMat);

    // ── Layer 1: Extruded Rounded-Corner PCB + Corner Drill Holes + Procedural Silkscreen + Shielded IO ──
    const pcbLayer = new THREE.Group();
    const boardW = 2.65;
    const boardD = 1.76;
    const boardR = 0.095;
    const cornerHoleCoords: [number, number][] = [
      [-1.16, -0.72],
      [1.06, -0.72],
      [-1.16, 0.72],
      [1.06, 0.72],
    ];

    const makeRoundedBoardShape = (w: number, d: number, r: number, withHoles: boolean) => {
      const hw = w * 0.5;
      const hd = d * 0.5;
      const shape = new THREE.Shape();
      shape.moveTo(-hw + r, -hd);
      shape.lineTo(hw - r, -hd);
      shape.absarc(hw - r, -hd + r, r, -Math.PI / 2, 0, false);
      shape.lineTo(hw, hd - r);
      shape.absarc(hw - r, hd - r, r, 0, Math.PI / 2, false);
      shape.lineTo(-hw + r, hd);
      shape.absarc(-hw + r, hd - r, r, Math.PI / 2, Math.PI, false);
      shape.lineTo(-hw, -hd + r);
      shape.absarc(-hw + r, -hd + r, r, Math.PI, Math.PI * 1.5, false);
      if (withHoles) {
        for (const [hx, hz] of cornerHoleCoords) {
          const hole = new THREE.Path();
          // Shape XY maps to XZ with -Y -> +Z when rotated -PI/2 around X
          hole.absarc(hx, -hz, 0.044, 0, Math.PI * 2, true);
          shape.holes.push(hole);
        }
      }
      return shape;
    };

    const pcbShape = makeRoundedBoardShape(boardW, boardD, boardR, true);
    const pcbExtrudeGeo = new THREE.ExtrudeGeometry(pcbShape, {
      depth: 0.072,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.007,
      bevelSegments: 2,
      curveSegments: 16,
    });
    pcbExtrudeGeo.rotateX(-Math.PI / 2);
    pcbExtrudeGeo.translate(0, -0.036, 0);
    pcbLayer.add(new THREE.Mesh(pcbExtrudeGeo, pcbGreenMat));

    // Procedural PCB copper trace & white silkscreen CanvasTexture (zero network payload)
    let pcbTraceTex: THREE.CanvasTexture | null = null;
    const pcbCanvas = document.createElement('canvas');
    pcbCanvas.width = 1024;
    pcbCanvas.height = 680;
    const ctx = pcbCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0D3820';
      ctx.fillRect(0, 0, 1024, 680);
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < 1024; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 680);
        ctx.stroke();
      }
      for (let gy = 0; gy < 680; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(1024, gy);
        ctx.stroke();
      }
      // Subtle copper differential trace pairs (CSI-0/1, PCIe, GPIO bus)
      ctx.strokeStyle = 'rgba(205, 152, 82, 0.48)';
      ctx.lineWidth = 2;
      for (let tIdx = 0; tIdx < 10; tIdx++) {
        const yOff = 232 + tIdx * 12;
        ctx.beginPath();
        ctx.moveTo(775, yOff);
        ctx.lineTo(615, yOff);
        ctx.lineTo(548, yOff - 28);
        ctx.lineTo(410, yOff - 28);
        ctx.stroke();
      }
      for (let tIdx = 0; tIdx < 16; tIdx++) {
        const xOff = 138 + tIdx * 34;
        ctx.beginPath();
        ctx.moveTo(xOff, 84);
        ctx.lineTo(xOff, 168);
        ctx.lineTo(xOff + 20, 224);
        ctx.stroke();
      }
      // White CAD silkscreen frames & labels matching RPi reference markings
      ctx.strokeStyle = 'rgba(244, 242, 237, 0.48)';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, 976, 632);
      ctx.strokeRect(334, 222, 198, 198);
      ctx.fillStyle = 'rgba(244, 242, 237, 0.72)';
      ctx.font = '600 17px monospace';
      ctx.fillText('RASPBERRY PI 5 · BCM2712', 42, 620);
      ctx.font = '500 13px monospace';
      ctx.fillText('J8 40-PIN GPIO', 290, 126);
      ctx.fillText('RP1 I/O', 614, 446);
      ctx.fillText('CSI-0 / CSI-1', 756, 288);
      ctx.fillText('RUN  GLOBAL_EN', 76, 248);
      // Pin-1 corner orientation triangle & LED indicator
      ctx.fillStyle = '#FF5526';
      ctx.fillRect(42, 578, 12, 12);
      ctx.fillStyle = '#F4F2ED';
      ctx.fillRect(108, 62, 10, 10);
      pcbTraceTex = new THREE.CanvasTexture(pcbCanvas);
      pcbTraceTex.anisotropy = 4;
    }
    const pcbSilkMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pcbTraceTex,
      metalness: 0.22,
      roughness: 0.5,
      fog: false,
    });
    wireMaterials.push(pcbSilkMat);
    const pcbTopShape = makeRoundedBoardShape(boardW - 0.02, boardD - 0.02, boardR - 0.01, true);
    const pcbTopGeo = new THREE.ShapeGeometry(pcbTopShape, 16);
    // Normalize ShapeGeometry UVs across [0..1]
    const posAttr = pcbTopGeo.attributes.position as THREE.BufferAttribute;
    const uvArr = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      uvArr[i * 2] = (posAttr.getX(i) + boardW * 0.5) / boardW;
      uvArr[i * 2 + 1] = (posAttr.getY(i) + boardD * 0.5) / boardD;
    }
    pcbTopGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    pcbTopGeo.rotateX(-Math.PI / 2);
    pcbTopGeo.translate(0, 0.044, 0);
    pcbLayer.add(new THREE.Mesh(pcbTopGeo, pcbSilkMat));

    // Annular copper/gold corner mounting pads framing the drilled holes
    const ringPadGeo = new THREE.RingGeometry(0.044, 0.092, 24);
    ringPadGeo.rotateX(-Math.PI / 2);
    for (const [mx, mz] of cornerHoleCoords) {
      const topPad = new THREE.Mesh(ringPadGeo, goldMat);
      topPad.position.set(mx, 0.046, mz);
      pcbLayer.add(topPad);
      const holeSleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.044, 0.044, 0.088, 18, 1, true),
        goldMat,
      );
      holeSleeve.position.set(mx, 0, mz);
      pcbLayer.add(holeSleeve);
    }

    const busTrace = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.088, 0.24), pcbDarkTraceMat);
    busTrace.position.set(-0.22, 0, 0.18);
    pcbLayer.add(busTrace);

    // ── Stacked Shielded Ports (+X edge): RJ45 + Dual-Bay USB 3.0 + Dual-Bay USB 2.0 ──
    // RJ45 Gigabit Ethernet with stepped shield bezel, modular cavity, gold contacts & corner link LEDs
    const rj45 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.48), silverPortMat);
    rj45.position.set(1.12, 0.24, -0.52);
    pcbLayer.add(rj45);
    const rj45Lip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.45, 0.51), silverPortMat);
    rj45Lip.position.set(1.39, 0.24, -0.52);
    pcbLayer.add(rj45Lip);
    const rj45Recess = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.34), portInnerMat);
    rj45Recess.position.set(1.395, 0.22, -0.52);
    pcbLayer.add(rj45Recess);
    for (let pinIdx = 0; pinIdx < 4; pinIdx++) {
      const pinBlade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 0.022), goldMat);
      pinBlade.position.set(1.39, 0.12, -0.59 + pinIdx * 0.046);
      pcbLayer.add(pinBlade);
    }
    const rj45LedGreen = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.045, 0.055), makeMat(0x22c55e, 0.2, 0.3));
    rj45LedGreen.position.set(1.4, 0.4, -0.7);
    pcbLayer.add(rj45LedGreen);
    const rj45LedAmber = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.045, 0.055), emberMat);
    rj45LedAmber.position.set(1.4, 0.4, -0.34);
    pcbLayer.add(rj45LedAmber);

    // Dual-Bay USB 3.0 Stack (top & bottom discrete bays, blue internal tongues, stamped metal divider)
    const blueTongueMat = makeMat(0x2563eb, 0.3, 0.42);
    const addDualUsbStack = (zPos: number, isUsb3: boolean) => {
      const shell = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.4), silverPortMat);
      shell.position.set(1.12, 0.25, zPos);
      pcbLayer.add(shell);
      const frontRim = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.46, 0.42), silverPortMat);
      frontRim.position.set(1.385, 0.25, zPos);
      pcbLayer.add(frontRim);
      for (const bayY of [0.16, 0.34]) {
        const bayRecess = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.125, 0.32), portInnerMat);
        bayRecess.position.set(1.388, bayY, zPos);
        pcbLayer.add(bayRecess);
        const tongue = new THREE.Mesh(
          new THREE.BoxGeometry(0.045, 0.036, 0.26),
          isUsb3 ? blueTongueMat : siliconMat,
        );
        tongue.position.set(1.384, bayY + 0.018, zPos);
        pcbLayer.add(tongue);
      }
      // Stamped retention cutouts along top metal lid matching reference photo
      for (const tabZ of [zPos - 0.09, zPos + 0.09]) {
        const springSlot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.06), portInnerMat);
        springSlot.position.set(1.22, 0.472, tabZ);
        pcbLayer.add(springSlot);
      }
    };
    addDualUsbStack(0.04, true);
    addDualUsbStack(0.56, false);

    // USB-C Power + Dual Micro-HDMI along +Z edge with folded shield rims & copper/gold contact blades
    const usbc = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.24), silverPortMat);
    usbc.position.set(-0.98, 0.1, 0.8);
    pcbLayer.add(usbc);
    const usbcRim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.145, 0.025), silverPortMat);
    usbcRim.position.set(-0.98, 0.1, 0.918);
    pcbLayer.add(usbcRim);
    const usbcRecess = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.065, 0.035), portInnerMat);
    usbcRecess.position.set(-0.98, 0.1, 0.922);
    pcbLayer.add(usbcRecess);
    const usbcTongue = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.04), copperMat);
    usbcTongue.position.set(-0.98, 0.1, 0.916);
    pcbLayer.add(usbcTongue);

    for (const hx of [-0.52, -0.14]) {
      const hdmi = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.22), silverPortMat);
      hdmi.position.set(hx, 0.095, 0.81);
      pcbLayer.add(hdmi);
      const hdmiRim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.125, 0.024), silverPortMat);
      hdmiRim.position.set(hx, 0.095, 0.918);
      pcbLayer.add(hdmiRim);
      const hdmiRecess = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.055, 0.034), portInnerMat);
      hdmiRecess.position.set(hx, 0.095, 0.922);
      pcbLayer.add(hdmiRecess);
      const hdmiBlade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.042), goldMat);
      hdmiBlade.position.set(hx, 0.095, 0.916);
      pcbLayer.add(hdmiBlade);
    }

    // Raspberry Pi 5 Tactile Power Button (-X edge) + Status LED + Wireless RF Shield Can
    const pwrHousing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.14), silverPortMat);
    pwrHousing.position.set(-1.26, 0.072, 0.28);
    pcbLayer.add(pwrHousing);
    const pwrActuator = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.08), nylonIvoryMat);
    pwrActuator.position.set(-1.31, 0.072, 0.28);
    pcbLayer.add(pwrActuator);

    const led = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.06), emberMat);
    led.position.set(-1.26, 0.06, 0.62);
    pcbLayer.add(led);

    // Brushed Nickel Wireless RF Shield Can (top-left RF zone visible in reference photo)
    const rfCanBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.065, 0.34), brushedCanMat);
    rfCanBase.position.set(-0.92, 0.072, -0.34);
    pcbLayer.add(rfCanBase);
    const rfCanLid = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.28), silverPortMat);
    rfCanLid.position.set(-0.92, 0.11, -0.34);
    pcbLayer.add(rfCanLid);

    // RP1 I/O Controller, Rectangular LPDDR4X SDRAM Package, PMIC & Power Inductors
    const rp1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.052, 0.32), siliconMat);
    rp1.position.set(0.45, 0.066, 0.24);
    pcbLayer.add(rp1);

    const dram = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.056, 0.3), siliconMat);
    dram.position.set(-0.22, 0.068, 0.44);
    pcbLayer.add(dram);

    const pmic = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.048, 0.22), siliconMat);
    pmic.position.set(-0.88, 0.064, 0.46);
    pcbLayer.add(pmic);

    // Instanced SMD Ceramic Capacitors & Ferrite Inductors for Dense Reference Detail
    const smdCoords: [number, number][] = [
      [-0.64, 0.42], [-0.58, 0.42], [-0.64, 0.52], [-0.58, 0.52],
      [-0.72, 0.3], [-0.72, 0.38], [-0.72, 0.56], [-0.82, 0.62],
      [0.14, 0.34], [0.14, 0.42], [0.22, 0.42], [0.22, 0.34],
      [0.36, -0.12], [0.36, -0.04], [0.36, 0.04], [0.44, -0.12],
      [-0.54, -0.22], [-0.54, -0.12], [-0.54, -0.02], [-0.54, 0.08],
      [0.06, -0.36], [0.14, -0.36], [0.22, -0.36], [0.3, -0.36],
    ];
    const smdCapGeo = new THREE.BoxGeometry(0.045, 0.024, 0.026);
    const smdCaps = new THREE.InstancedMesh(smdCapGeo, copperMat, smdCoords.length);
    const smdDummy = new THREE.Object3D();
    smdCoords.forEach(([sx, sz], i) => {
      smdDummy.position.set(sx, 0.054, sz);
      smdDummy.rotation.y = i % 3 === 0 ? Math.PI / 2 : 0;
      smdDummy.updateMatrix();
      smdCaps.setMatrixAt(i, smdDummy.matrix);
    });
    smdCaps.instanceMatrix.needsUpdate = true;
    pcbLayer.add(smdCaps);

    // Dual Two-Tone CSI/DSI Flat-Flex Locking Ribbon Connectors
    const csiGroup = new THREE.Group();
    for (const cz of [-0.14, 0.26]) {
      const csiBody = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.095, 0.36), nylonIvoryMat);
      csiBody.position.set(0.68, 0.085, cz);
      csiBody.userData.subsysId = 'csi';
      csiGroup.add(csiBody);
      const csiLatch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.036, 0.38), portInnerMat);
      csiLatch.position.set(0.68, 0.132, cz);
      csiLatch.userData.subsysId = 'csi';
      csiGroup.add(csiLatch);
    }
    const csiRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.38, 0.28), copperMat);
    csiRibbon.position.set(0.7, 0.26, 0.26);
    csiRibbon.rotation.z = -0.18;
    csiRibbon.userData.subsysId = 'csi';
    csiGroup.add(csiRibbon);
    pcbLayer.add(csiGroup);

    // Optical Telemetry Data Packets streaming along CSI -> BCM2712 bus
    const pulseGeo = new THREE.SphereGeometry(0.026, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xff5526, fog: false });
    const pulseInst = new THREE.InstancedMesh(pulseGeo, pulseMat, 5);
    pcbLayer.add(pulseInst);

    piRoot.add(pcbLayer);

    // ── Layer 2: 40-Pin Dual-Row Gold GPIO Header ──
    const gpioLayer = new THREE.Group();
    const gpioBase = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.085, 0.19), portInnerMat);
    gpioBase.position.set(-0.28, 0.082, -0.73);
    gpioBase.userData.subsysId = 'gpio';
    gpioLayer.add(gpioBase);

    const pinGeo = new THREE.CylinderGeometry(0.014, 0.018, 0.22, 6);
    const gpioPins = new THREE.InstancedMesh(pinGeo, goldMat, 40);
    gpioPins.userData.subsysId = 'gpio';
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let col = 0; col < 20; col++) {
      for (let row = 0; row < 2; row++) {
        dummy.position.set(-1.02 + col * 0.078, 0.18, -0.77 + row * 0.078);
        dummy.updateMatrix();
        gpioPins.setMatrixAt(idx++, dummy.matrix);
      }
    }
    gpioPins.instanceMatrix.needsUpdate = true;
    gpioLayer.add(gpioPins);
    piRoot.add(gpioLayer);

    // ── Layer 3: Broadcom BCM2712 SoC Die Package (Chamfered Silver Heatspreader) ──
    const socLayer = new THREE.Group();
    const substrate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.042, 0.56), pcbDarkTraceMat);
    substrate.position.set(-0.22, 0.065, -0.05);
    substrate.userData.subsysId = 'soc';
    socLayer.add(substrate);

    const heatspreaderLower = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.036, 0.47), brushedCanMat);
    heatspreaderLower.position.set(-0.22, 0.098, -0.05);
    heatspreaderLower.userData.subsysId = 'soc';
    socLayer.add(heatspreaderLower);

    const heatspreader = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.026, 0.41), silverPortMat);
    heatspreader.position.set(-0.22, 0.124, -0.05);
    heatspreader.userData.subsysId = 'soc';
    socLayer.add(heatspreader);
    piRoot.add(socLayer);

    // ── Layer 4: Compact CNC Anodized Cooling Heatsink + Vermilion Brace (Exposes RF Can, DRAM & CSI) ──
    const heatsinkLayer = new THREE.Group();
    const hsBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.062, 0.68), heatsinkMat);
    hsBase.position.set(-0.22, 0.17, -0.05);
    hsBase.userData.subsysId = 'heatsink';
    heatsinkLayer.add(hsBase);

    for (let i = -4; i <= 4; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.03), heatsinkMat);
      fin.position.set(-0.22, 0.3, -0.05 + i * 0.072);
      fin.userData.subsysId = 'heatsink';
      heatsinkLayer.add(fin);
    }

    const bridgeBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.048, 0.72), emberMat);
    bridgeBar.position.set(-0.22, 0.425, -0.05);
    bridgeBar.userData.subsysId = 'heatsink';
    heatsinkLayer.add(bridgeBar);

    piRoot.add(heatsinkLayer);

    // Active Subsystem Highlight Beacon Ring
    const selectorRingMat = new THREE.MeshBasicMaterial({
      color: 0xff5526,
      transparent: true,
      opacity: 0,
      fog: false,
    });
    const selectorRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.015, 8, 48), selectorRingMat);
    selectorRing.rotation.x = Math.PI / 2;
    piRoot.add(selectorRing);

    const hotspotObjects: THREE.Object3D[] = [csiGroup, gpioBase, gpioPins, substrate, heatspreader, heatsinkLayer];
    const raycaster = new THREE.Raycaster();
    const ndcPointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    // ── Orbiting CAD Calibration Rings + Orbital Satellites + Radar Telemetry Pulses ──
    const gimbalOuterPivot = new THREE.Group();
    gimbalOuterPivot.rotation.x = Math.PI / 2.5;
    gimbalOuterPivot.rotation.z = 0.22;
    const gimbalOuter = new THREE.Mesh(
      new THREE.TorusGeometry(1.88, 0.011, 10, 96),
      new THREE.MeshBasicMaterial({ color: 0xff5526, transparent: true, opacity: 0.42, fog: false }),
    );
    const satOuter = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.062, 0),
      new THREE.MeshBasicMaterial({ color: 0xff5526, fog: false }),
    );
    satOuter.position.set(1.88, 0, 0);
    gimbalOuter.add(satOuter);
    gimbalOuterPivot.add(gimbalOuter);
    rigAnchor.add(gimbalOuterPivot);

    const gimbalMidPivot = new THREE.Group();
    gimbalMidPivot.rotation.y = Math.PI / 3;
    const gimbalMid = new THREE.Mesh(
      new THREE.TorusGeometry(1.54, 0.009, 10, 84),
      new THREE.MeshBasicMaterial({ color: 0xb2b6c2, transparent: true, opacity: 0.26, fog: false }),
    );
    const satMid = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.05, 0),
      new THREE.MeshBasicMaterial({ color: 0xf4f2ed, fog: false }),
    );
    satMid.position.set(-1.54, 0, 0);
    gimbalMid.add(satMid);
    gimbalMidPivot.add(gimbalMid);
    rigAnchor.add(gimbalMidPivot);

    const radarRings = [
      {
        mesh: new THREE.Mesh(
          new THREE.TorusGeometry(0.56, 0.007, 8, 64),
          new THREE.MeshBasicMaterial({ color: 0xff5526, transparent: true, opacity: 0, fog: false }),
        ),
        offset: 0,
      },
      {
        mesh: new THREE.Mesh(
          new THREE.TorusGeometry(0.56, 0.006, 8, 64),
          new THREE.MeshBasicMaterial({ color: 0xb2b6c2, transparent: true, opacity: 0, fog: false }),
        ),
        offset: 0.5,
      },
    ];
    for (const r of radarRings) {
      r.mesh.rotation.x = Math.PI / 2;
      r.mesh.position.y = -0.06;
      r.mesh.visible = !shouldReduceMotion;
      rigAnchor.add(r.mesh);
    }

    // ═══ Responsive Placement (Never Clips Frustum Edges) ═══
    const applyLayout = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      if (w >= 1024) {
        const xShift = w >= 1280 ? Math.min(1.9, camera.aspect * 1.18) : Math.min(1.62, camera.aspect * 1.0);
        const yShift = 0.22;
        rigAnchor.position.set(xShift, yShift, 0);
        rigAnchor.scale.setScalar(w >= 1280 ? 0.84 : 0.74);
      } else if (w >= 640) {
        rigAnchor.position.set(0, -0.05, -0.2);
        rigAnchor.scale.setScalar(0.72);
      } else {
        rigAnchor.position.set(0, 0.28, -0.2);
        rigAnchor.scale.setScalar(0.58);
      }
    };

    // ═══ Orbit Controls + Keyboard Support ═══
    const defaultYaw = -0.52;
    const defaultPitch = 0.44;
    let targetYaw = defaultYaw;
    let targetPitch = defaultPitch;
    let curYaw = shouldReduceMotion ? defaultYaw : defaultYaw - 1.65;
    let curPitch = shouldReduceMotion ? defaultPitch : defaultPitch - 0.24;
    let curIntroScale = shouldReduceMotion ? 1 : 0.72;
    let curCamDist = shouldReduceMotion ? 6.25 : 10.4;
    let hoverX = 0;
    let hoverY = 0;
    let activePointerId: number | null = null;
    let lx = 0;
    let ly = 0;
    let curExplode = 0;
    let prevReset = resetRef.current;
    let prevYawDeg: number | null = null;
    let prevPitchDeg: number | null = null;

    const writeAnglesDOM = () => {
      const yDeg = Math.round(((piRoot.rotation.y * 180) / Math.PI) % 360);
      const pDeg = Math.round((piRoot.rotation.x * 180) / Math.PI);
      if (yDeg !== prevYawDeg || pDeg !== prevPitchDeg) {
        prevYawDeg = yDeg;
        prevPitchDeg = pDeg;
        if (readoutRefMirror.current?.current) {
          readoutRefMirror.current.current.textContent = `${yDeg}° / ${pDeg}°`;
        }
      }
    };

    const syncTelemetryMeshes = (t: number, ex: number) => {
      const subsys = activeSubsysRef.current;
      // Optical fiber packet flow along CSI -> BCM2712 trace bus
      for (let p = 0; p < 5; p++) {
        const phase = ((t * 0.42 + p * 0.2) % 1 + 1) % 1;
        const px = 0.7 - phase * 0.92;
        const py = phase < 0.22 ? 0.34 - phase * 1.15 : 0.072;
        const pz = 0.26 - phase * 0.31;
        dummy.position.set(px, py, pz);
        dummy.scale.setScalar(phase < 0.08 || phase > 0.92 ? 0.65 : 1.0);
        dummy.updateMatrix();
        pulseInst.setMatrixAt(p, dummy.matrix);
      }
      pulseInst.instanceMatrix.needsUpdate = true;

      if (subsys) {
        const map: Record<PiSubsystemId, [number, number, number, number]> = {
          soc: [-0.22, ex * 0.16 + 0.14, -0.05, 0.85],
          heatsink: [-0.22, ex * 0.68 + 0.46, -0.02, 1.35],
          gpio: [-0.28, ex * 0.38 + 0.22, -0.73, 1.1],
          csi: [0.7, -ex * 0.3 + 0.26, 0.12, 0.72],
        };
        const [rx, ry, rz, rs] = map[subsys];
        selectorRing.position.set(rx, ry, rz);
        const pulseScale = rs * (1 + (shouldReduceMotion ? 0 : Math.sin(t * 4) * 0.06));
        selectorRing.scale.setScalar(pulseScale);
        selectorRingMat.opacity = 0.85;
      } else {
        selectorRingMat.opacity = 0;
      }
    };

    const renderSnapshot = () => {
      const wf = wireframeRef.current;
      for (const m of wireMaterials) {
        if (m.wireframe !== wf) m.wireframe = wf;
      }
      if (resetRef.current !== prevReset) {
        prevReset = resetRef.current;
        targetYaw = defaultYaw;
        targetPitch = defaultPitch;
      }
      const ex = explodedRef.current ? 1 : 0;
      curExplode = ex;
      pcbLayer.position.y = -ex * 0.3;
      socLayer.position.y = ex * 0.16;
      gpioLayer.position.y = ex * 0.38;
      heatsinkLayer.position.y = ex * 0.68;
      syncTelemetryMeshes(0.35, ex);

      curYaw = targetYaw;
      curPitch = targetPitch;
      piRoot.rotation.set(curPitch, curYaw, 0);
      writeAnglesDOM();
      renderer.render(scene, camera);
    };
    renderSnapshotRef.current = renderSnapshot;

    applyLayout();
    const ro = new ResizeObserver(() => {
      applyLayout();
      if (shouldReduceMotion) renderSnapshot();
    });
    ro.observe(host);

    const scrollHostEl: HTMLElement | Window =
      portalPage?.scrollContainerRef.current ??
      (host.closest('.portal-scroll-host') as HTMLElement | null) ??
      window;
    const readScrollY = () =>
      scrollHostEl instanceof HTMLElement ? scrollHostEl.scrollTop : window.scrollY;

    let scrollFracTarget = 0;
    let curScrollFrac = 0;
    let prevScrollY = readScrollY();
    let prevScrollTs = performance.now();
    let scrollVelTarget = 0;
    let smoothScrollVel = 0;
    let streamAccum = 0;
    const onScroll = () => {
      const now = performance.now();
      const y = readScrollY();
      const dtMs = Math.max(8, now - prevScrollTs);
      const instantVel = ((y - prevScrollY) / dtMs) * 16;
      scrollVelTarget = Math.max(-4.5, Math.min(4.5, scrollVelTarget * 0.45 + instantVel * 0.14));
      prevScrollY = y;
      prevScrollTs = now;

      const vh = Math.max(400, window.innerHeight || 900);
      scrollFracTarget = Math.max(0, Math.min(1, y / vh));
    };
    onScroll();
    scrollHostEl.addEventListener('scroll', onScroll, { passive: true });

    let velYaw = 0;
    let velPitch = 0;
    let idleBlend = 1;
    let lastMoveTs = performance.now();

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if ((e.target as HTMLElement).closest('a, button, input')) return;
      activePointerId = e.pointerId;
      velYaw = 0;
      velPitch = 0;
      lx = e.clientX;
      ly = e.clientY;
      downX = e.clientX;
      downY = e.clientY;
      lastMoveTs = performance.now();
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        hoverX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.22;
        hoverY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.16;
      }
      if (activePointerId !== e.pointerId) return;
      const now = performance.now();
      const stepDt = Math.max(0.008, (now - lastMoveTs) / 1000);
      lastMoveTs = now;
      const dYaw = (e.clientX - lx) * 0.008;
      const nextPitch = Math.max(-0.35, Math.min(1.05, targetPitch + (e.clientY - ly) * 0.007));
      const dPitch = nextPitch - targetPitch;
      targetYaw += dYaw;
      targetPitch = nextPitch;
      velYaw = velYaw * 0.5 + (dYaw / stepDt) * 0.5;
      velPitch = velPitch * 0.5 + (dPitch / stepDt) * 0.5;
      lx = e.clientX;
      ly = e.clientY;
      if (shouldReduceMotion) renderSnapshot();
    };

    const releasePointer = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      activePointerId = null;
      if (performance.now() - lastMoveTs > 90) {
        velYaw = 0;
        velPitch = 0;
      } else {
        velYaw = Math.max(-4.5, Math.min(4.5, velYaw));
        velPitch = Math.max(-2.5, Math.min(2.5, velPitch));
      }
      renderer.domElement.releasePointerCapture?.(e.pointerId);
      if (moved < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        ndcPointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        ndcPointer.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
        raycaster.setFromCamera(ndcPointer, camera);
        const hits = raycaster.intersectObjects(hotspotObjects, true);
        if (hits.length > 0) {
          let node: THREE.Object3D | null = hits[0].object;
          while (node && !node.userData.subsysId) node = node.parent;
          const hitId = node?.userData.subsysId as PiSubsystemId | undefined;
          if (hitId) {
            selectSubsysCbRef.current?.(activeSubsysRef.current === hitId ? null : hitId);
          }
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('a, button, input')) return;
      const step = 0.12;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        targetYaw -= step;
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        targetYaw += step;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        targetPitch = Math.max(-0.35, targetPitch - step);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        targetPitch = Math.min(1.05, targetPitch + step);
      } else if (e.key.toLowerCase() === 'r' || e.key === '0') {
        targetYaw = defaultYaw;
        targetPitch = defaultPitch;
      } else {
        return;
      }
      if (shouldReduceMotion) renderSnapshot();
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);
    host.addEventListener('keydown', onKeyDown);

    let inViewport = true;
    let docVisible = typeof document !== 'undefined' ? !document.hidden : true;
    let rafId = 0;
    const clock = new THREE.Clock();

    const startLoop = () => {
      if (shouldReduceMotion || rafId !== 0 || !inViewport || !docVisible || !isActivePageRef.current) return;
      clock.getDelta();
      rafId = window.requestAnimationFrame(tick);
    };
    resumeLoopRef.current = startLoop;

    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
        if (inViewport) startLoop();
      },
      { threshold: 0.02 },
    );
    io.observe(host);

    const onVisibility = () => {
      docVisible = !document.hidden;
      if (docVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const tick = () => {
      if (!inViewport || !docVisible || !isActivePageRef.current) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, clock.getDelta()));
      const t = clock.elapsedTime;
      const damp = (speed: number) => 1 - Math.exp(-speed * dt);
      uTimeUniform.value = t;

      if (resetRef.current !== prevReset) {
        prevReset = resetRef.current;
        targetYaw = defaultYaw;
        targetPitch = defaultPitch;
        velYaw = 0;
        velPitch = 0;
      }

      const wf = wireframeRef.current;
      for (const m of wireMaterials) {
        if (m.wireframe !== wf) m.wireframe = wf;
      }

      // Brief cinematic CAD assemble flourish in the first 1.25s on desktop load (interruptible)
      const isDragging = activePointerId !== null;
      if (!isDragging && (Math.abs(velYaw) > 0.002 || Math.abs(velPitch) > 0.002)) {
        targetYaw += velYaw * dt;
        targetPitch = Math.max(-0.35, Math.min(1.05, targetPitch + velPitch * dt));
        const decay = Math.exp(-5.5 * dt);
        velYaw *= decay;
        velPitch *= decay;
      }

      const introBurst = !isDragging && !explodedRef.current && t < 0.9
        ? Math.sin((t / 0.9) * Math.PI) * 0.42
        : 0;
      const scrollExplode = !isDragging && !explodedRef.current && curScrollFrac > 0.04
        ? Math.sin(Math.min(1, curScrollFrac / 0.92) * Math.PI) * 0.85
        : 0;
      const targetExplode = explodedRef.current ? 1 : Math.max(introBurst, scrollExplode);
      curExplode += (targetExplode - curExplode) * damp(7.5);
      pcbLayer.position.y = -curExplode * 0.3;
      socLayer.position.y = curExplode * 0.16;
      gpioLayer.position.y = curExplode * 0.38;
      heatsinkLayer.position.y = curExplode * 0.68;
      syncTelemetryMeshes(t, curExplode);

      curScrollFrac += (scrollFracTarget - curScrollFrac) * damp(6.5);
      smoothScrollVel += (scrollVelTarget - smoothScrollVel) * damp(8.5);
      scrollVelTarget *= Math.exp(-9.0 * dt);
      const speedMag = Math.min(3.5, Math.abs(smoothScrollVel));

      const targetCamDist = 6.25 - curScrollFrac * 1.28;
      curCamDist += (targetCamDist - curCamDist) * damp(5.4);

      const swingX = Math.sin(curScrollFrac * Math.PI) * 0.42 + hoverX * 1.55;
      const swingY = 1.0 + curScrollFrac * 0.44 - hoverY * 1.05;
      camera.position.set(swingX, swingY, curCamDist);
      camera.lookAt(0, 0.18 + curScrollFrac * 0.12, 0);
      camera.rotation.z += Math.max(-0.048, Math.min(0.048, smoothScrollVel * 0.014)) - hoverX * 0.085;

      const targetFov = 40 + Math.min(8.5, speedMag * 2.45);
      if (Math.abs(camera.fov - targetFov) > 0.025) {
        camera.fov += (targetFov - camera.fov) * damp(7.0);
        camera.updateProjectionMatrix();
      }

      streamAccum += dt * (1.2 + speedMag * 1.9);
      uStreamOffset.value = streamAccum;
      uStreamCamZ.value = camera.position.z;
      uStreamVelBoost.value = Math.min(1, speedMag * 0.45);

      emberLight.position.x = Math.cos(t * 0.72) * 2.15;
      emberLight.position.y = 1.2 + Math.sin(t * 0.95) * 0.45;
      emberLight.position.z = 2.5 + Math.sin(t * 0.72) * 0.9;

      particles.rotation.z = t * 0.02 + curScrollFrac * 0.24;
      gimbalOuterPivot.rotation.y = t * 0.22 + curScrollFrac * 0.65;
      gimbalOuter.rotation.z = t * 0.42;
      gimbalMidPivot.rotation.x = t * 0.16 + curScrollFrac * 0.42;
      gimbalMid.rotation.z = -t * 0.34;
      satOuter.rotation.y = t * 1.6;
      satMid.rotation.x = t * 1.4;

      for (const r of radarRings) {
        const ph = (t * 0.26 + r.offset) % 1;
        const ringScale = 1 + ph * 3.15;
        r.mesh.scale.set(ringScale, ringScale, 1);
        (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * (1 - ph) * 0.32;
      }

      idleBlend += ((isDragging ? 0 : 1) - idleBlend) * damp(6);
      curYaw += (targetYaw + hoverX - curYaw) * damp(4.5);
      curPitch += (targetPitch + hoverY - curPitch) * damp(5);
      curIntroScale += (1 - curIntroScale) * damp(5);
      piRoot.scale.setScalar(curIntroScale);

      const scrollOrbitYaw = curScrollFrac * 0.68;
      const scrollOrbitPitch = Math.sin(curScrollFrac * Math.PI) * 0.14;
      piRoot.rotation.y = curYaw + scrollOrbitYaw + idleBlend * Math.sin(t * 0.42) * 0.11;
      piRoot.rotation.x = curPitch + scrollOrbitPitch + idleBlend * Math.cos(t * 0.55) * 0.04;

      writeAnglesDOM();
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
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
      scrollHostEl.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', releasePointer);
      window.removeEventListener('pointercancel', releasePointer);
      host.removeEventListener('keydown', onKeyDown);
      pcbTraceTex?.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === host) host.removeChild(canvasEl);
    };
  }, [shouldReduceMotion]);

  if (!webglOk) return null;

  return (
    <div
      ref={hostRef}
      role="img"
      tabIndex={0}
      className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing touch-pan-y focus-visible:outline-2 focus-visible:outline-[#FF5526] focus-visible:-outline-offset-2"
      aria-label="Interactive 3D Raspberry Pi 5 compute board stage. Drag with pointer or use arrow keys to orbit."
    />
  );
}
