import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  ArrowUpRight,
  CircuitBoard,
  Compass,
  Crosshair,
  Film,
  Github,
  Lock,
  Radio,
  Server,
  Terminal,
} from 'lucide-react';
import Reveal, { MaskedHeading, ScrollDepthStage, SectionRule } from './motion/Reveal';
import SpotlightBezel from './motion/SpotlightBezel';
import MagneticWrap from './motion/MagneticWrap';
import { TextScramble } from './motion/TelemetryText';
import ProjectShowcase from './ProjectShowcase';
import ProjectFlowDiagram from './motion/ProjectFlowDiagram';
import EdgeVision3D from './three/EdgeVision3D';
import npuMacroImg from '../assets/npu-macro.webp';

const SCOS_STAGES = [
  {
    step: '01',
    label: 'Submit',
    owner: 'Citizen',
    wsEvent: '{ guard: "TX_OPEN", state: "PENDING", ws: "ticket.created" }',
    detail: 'Citizen files ticket with media proof; transactional DB write creates initial PENDING state.',
  },
  {
    step: '02',
    label: 'Assign',
    owner: 'Admin',
    wsEvent: '{ guard: "CAS_OK", state: "PENDING->ASSIGNED", ws: "fleet.dispatch" }',
    detail: 'Dispatcher claims & assigns verified complaint via compare-and-set transition guard.',
  },
  {
    step: '03',
    label: 'Collect',
    owner: 'Driver',
    wsEvent: '{ guard: "CAS_OK", state: "ASSIGNED->EN_ROUTE", ws: "driver.ack" }',
    detail: 'Ionic Capacitor Android driver receives push assignment and executes field pickup.',
  },
  {
    step: '04',
    label: 'Proof',
    owner: 'Driver',
    wsEvent: '{ guard: "MEDIA_HASH_OK", state: "PROOF_UPLOADED", ws: "audit.attached" }',
    detail: 'Driver attaches completion proof before closing ticket, preventing unverified resolution.',
  },
  {
    step: '05',
    label: 'Track',
    owner: 'All',
    wsEvent: '{ guard: "POST_COMMIT", broadcast: "citizen+admin+driver", lock: false }',
    detail: 'Post-commit WebSocket broadcast syncs citizen, admin, and field states without stale locks.',
  },
];

const SCOS_ROLES = [
  {
    id: 'Citizen',
    desc: 'Submits civic reports with media attachments and tracks live post-commit ticket state transitions.',
    stages: [0, 4],
  },
  {
    id: 'Admin',
    desc: 'Dispatches fleet workloads with strict compare-and-set transition rules preventing race conflicts.',
    stages: [1, 4],
  },
  {
    id: 'Driver',
    desc: 'Mobile Ionic Android client executing routes and uploading field proof-of-collection artifacts.',
    stages: [2, 3, 4],
  },
] as const;

const DIRECTOR_WEIGHT_MODES = [
  {
    weight: 1,
    label: '1× Equal',
    thetaDeg: 38,
    similarity: 0.58,
    note: 'Flat tag bag weighting across cast, genre, keywords, and director.',
    ranked: [
      { id: 'c1', title: 'Action / Ensemble Cluster', score: 0.58, tag: 'Genre + Cast Overlap' },
      { id: 'c2', title: 'Shared Keyword Sci-Fi', score: 0.54, tag: 'Keyword Bigrams' },
      { id: 'c3', title: 'Same-Director Feature', score: 0.49, tag: '1× Director Token' },
    ],
  },
  {
    weight: 2,
    label: '2× Balanced',
    thetaDeg: 18,
    similarity: 0.81,
    note: 'Moderate director token emphasis sharpening auteur style grouping.',
    ranked: [
      { id: 'c3', title: 'Same-Director Feature', score: 0.81, tag: '2× Director Token' },
      { id: 'c1', title: 'Action / Ensemble Cluster', score: 0.61, tag: 'Genre + Cast Overlap' },
      { id: 'c2', title: 'Shared Keyword Sci-Fi', score: 0.52, tag: 'Keyword Bigrams' },
    ],
  },
  {
    weight: 3,
    label: '3× Author Focus',
    thetaDeg: 8,
    similarity: 0.94,
    note: 'Strong director token weighting aligns top neighbors along director axis.',
    ranked: [
      { id: 'c3', title: 'Same-Director Feature', score: 0.94, tag: '3× Director Priority' },
      { id: 'c2', title: 'Shared Keyword Sci-Fi', score: 0.64, tag: 'Same Genre + Tone' },
      { id: 'c1', title: 'Action / Ensemble Cluster', score: 0.51, tag: 'Ensemble Fallback' },
    ],
  },
] as const;

const SCOSSection = React.memo(function SCOSSection() {
  const shouldReduceMotion = useReducedMotion();
  const [scosRole, setScosRole] = useState<'Citizen' | 'Admin' | 'Driver'>('Citizen');
  const [scosStageIdx, setScosStageIdx] = useState<number>(0);

  const activeScosRole = SCOS_ROLES.find((r) => r.id === scosRole) ?? SCOS_ROLES[0];
  const activeScosStage = SCOS_STAGES[scosStageIdx];

  const handleStageSelect = (idx: number) => {
    setScosStageIdx(idx);
    // Keep role boundary indicator synchronized with selected transition step
    if (idx === 0) setScosRole('Citizen');
    else if (idx === 1) setScosRole('Admin');
    else if (idx === 2 || idx === 3) setScosRole('Driver');
  };

  return (
    <ScrollDepthStage id="scos">
      <SpotlightBezel ariaLabel="System 03: Smart City Operations System (SCOS)">
        <div className="overflow-hidden rounded-[calc(1.5rem-6px)]">
          <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-[#FF5526] font-semibold tracking-[0.02em] flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              System 03 // Civic Fleet &amp; Async Operations Platform
            </span>
            <span className="text-[#B2B6C2]">
              Pure Software Engineering · Zero AI/IoT Bloat
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Narrative + Tech Stack + Links */}
            <div className="lg:col-span-5 p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-headline text-2xl sm:text-3xl font-bold text-[#F4F2ED] tracking-tight mb-3">
                  SCOS — Smart City Operations System
                </h3>
                <p className="text-sm sm:text-base text-[#B2B6C2] leading-relaxed mb-5">
                  Full-stack complaint intake, dispatch, and field fleet proof platform connecting citizens, web admins, and an Ionic Capacitor Android driver app behind compare-and-set state guards and post-commit WebSocket broadcasts.
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {[
                    'FastAPI',
                    'SQLAlchemy 2 Async',
                    'Alembic',
                    'WebSockets',
                    'JWT + bcrypt',
                    'Ionic Capacitor',
                  ].map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-mono text-[#B2B6C2] bg-[#161A22] border border-white/[0.08] px-3 py-1 rounded-md hover:border-white/[0.2] transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <MagneticWrap strength={0.18}>
                  <a
                    href="https://github.com/PRAHULREDD/SCOS-App"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-primary rounded-full group pl-5 pr-2.5 py-2.5"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    <span>SCOS Repository</span>
                    <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </MagneticWrap>
              </div>
            </div>

            {/* Right Interactive Role Switcher, Animated State Bar & Live WebSocket Transition Feed */}
            <div className="lg:col-span-7 p-6 md:p-8 bg-[#0C0E12] flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono font-semibold text-[#F4F2ED] tracking-[0.02em] flex items-center gap-2">
                    <Server className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
                    3-Role RBAC &amp; State Machine
                  </span>

                  <div className="inline-flex p-1 rounded-xl bg-[#07080A] border border-white/[0.1] gap-1">
                    {SCOS_ROLES.map((r) => {
                      const active = scosRole === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            setScosRole(r.id);
                            setScosStageIdx(r.stages[0]);
                          }}
                          aria-pressed={active}
                          className={`relative px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-mono font-semibold active:scale-[0.96] transition-[color,transform] duration-100 cursor-pointer min-h-[40px] sm:min-h-[36px] ${
                            active ? 'text-white' : 'text-[#848A99] hover:text-[#F4F2ED]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId={shouldReduceMotion ? undefined : 'scosRolePill'}
                              className="absolute inset-0 rounded-lg bg-[#D93814]"
                              transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{r.id}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#B2B6C2] bg-[#101319] border border-white/[0.09] rounded-xl px-4 py-3 flex flex-wrap items-center gap-x-2">
                  <strong className="text-[#FF5526] font-mono">{activeScosRole.id.toUpperCase()} BOUNDARY:</strong>
                  <span>{activeScosRole.desc}</span>
                </p>

                {/* Animated Workflow Bar */}
                <div className="space-y-2.5">
                  <div className="hidden sm:block h-1.5 w-full rounded-full bg-[#07080A] border border-white/[0.1] overflow-hidden">
                    <motion.div
                      animate={{ scaleX: (scosStageIdx + 1) / SCOS_STAGES.length }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.14 }
                          : { type: 'spring', bounce: 0, duration: 0.3 }
                      }
                      className="h-full w-full bg-[#D93814] origin-left"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {SCOS_STAGES.map((s, idx) => {
                      const isSelected = idx === scosStageIdx;
                      const isOwned = (activeScosRole.stages as readonly number[]).includes(idx);
                      return (
                        <button
                          key={s.step}
                          type="button"
                          onClick={() => handleStageSelect(idx)}
                          aria-pressed={isSelected}
                          className={`relative p-3 rounded-xl border text-left cursor-pointer active:scale-[0.97] transition-[border-color,background-color,transform] duration-100 ${
                            isSelected
                              ? 'border-[#FF5526]'
                              : isOwned
                                ? 'bg-[#101319] border-[#FF5526]/40 hover:border-[#FF5526]'
                                : 'bg-[#0C0E12] border-white/[0.09] hover:border-white/[0.2]'
                          }`}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId={shouldReduceMotion ? undefined : 'scosStageBg'}
                              className="absolute inset-0 rounded-xl bg-[#161A22]"
                              transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                              aria-hidden="true"
                            />
                          )}
                          <div className="relative z-10 space-y-1">
                            <div className="flex items-center justify-between text-xs font-mono">
                              <span className={isSelected ? 'text-[#FF5526] font-bold' : 'text-[#848A99]'}>
                                {s.step}
                              </span>
                              {isOwned && (
                                <span
                                  className="w-1.5 h-1.5 rounded-full bg-[#FF5526]"
                                  title={`Permitted for ${activeScosRole.id}`}
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <div className="font-headline font-bold text-sm text-[#F4F2ED]">
                              {s.label}
                            </div>
                            <div className="text-xs font-mono text-[#848A99]">
                              {s.owner}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div
                  aria-live="polite"
                  className="rounded-xl bg-[#101319] border border-white/[0.09] px-4 py-3 min-h-[60px] flex items-center text-xs sm:text-sm text-[#B2B6C2]"
                >
                  <motion.div
                    key={activeScosStage.step}
                    initial={shouldReduceMotion ? false : { opacity: 0.65, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.12 }
                        : { type: 'spring', bounce: 0, duration: 0.22 }
                    }
                  >
                    <span className="font-mono font-semibold text-[#FF5526] mr-2">
                      TRANSITION {activeScosStage.step} ({activeScosStage.label}):
                    </span>
                    {activeScosStage.detail}
                  </motion.div>
                </div>

                <div
                  aria-live="polite"
                  className="rounded-lg bg-[#07080A] border border-white/[0.09] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#848A99]"
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-[#FF5526] shrink-0">
                      <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                      WS_FRAME:
                    </span>
                    <span className="text-[#F4F2ED] break-all sm:break-normal">{activeScosStage.wsEvent}</span>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#161A22] border border-white/[0.08] text-[#B2B6C2] shrink-0">
                    GUARD: CAS
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SpotlightBezel>
    </ScrollDepthStage>
  );
});

const EdgeVisionSection = React.memo(function EdgeVisionSection() {
  const shouldReduceMotion = useReducedMotion();
  const [distanceMeters, setDistanceMeters] = useState<number>(3.5);
  const [detectorMode, setDetectorMode] = useState<'modern' | 'haar'>('modern');
  const [precisionMode, setPrecisionMode] = useState<'int8' | 'fp32'>('int8');

  const isModernCv = detectorMode === 'modern';

  return (
    <ScrollDepthStage id="edge-ai">
      <SpotlightBezel ariaLabel="System 02: Raspberry Pi Edge Vision & Optical Calibration">
        <div className="overflow-hidden rounded-[calc(1.5rem-6px)]">
          <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-[#F4F2ED] font-semibold tracking-[0.02em] flex items-center gap-1.5">
              <CircuitBoard className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
              System 02 // Raspberry Pi Edge Computer Vision R&amp;D
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#B2B6C2] bg-[#07080A] px-2.5 py-1 rounded border border-white/[0.1]">
              <Lock className="w-3 h-3 text-[#FF5526]" aria-hidden="true" />
              Client Internships Held Under NDA
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: 3D Single Raspberry Pi Viewport & Calibration Controls */}
            <div className="lg:col-span-5 p-6 md:p-8 bg-[#0C0E12] border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col justify-between gap-5">
              <div>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#07080A] border border-white/[0.1] mb-4">
                  {[
                    { id: 'haar' as const, label: 'Legacy Cascade' },
                    { id: 'modern' as const, label: 'Modern Multi-Scale' },
                  ].map((mode) => {
                    const active = detectorMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setDetectorMode(mode.id)}
                        aria-pressed={active}
                        className={`relative px-3 py-2 rounded-lg text-xs font-mono font-semibold active:scale-[0.97] transition-[color,transform] duration-100 cursor-pointer min-h-[40px] ${
                          active ? 'text-white' : 'text-[#848A99] hover:text-[#F4F2ED]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={shouldReduceMotion ? undefined : 'cvModePill'}
                            className={`absolute inset-0 rounded-lg ${
                              mode.id === 'modern' ? 'bg-[#D93814]' : 'bg-[#161A22] border border-white/[0.14]'
                            }`}
                            transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-[#101319] border border-white/[0.09] p-4">
                  <div className="flex items-center justify-between text-xs font-mono text-[#B2B6C2] mb-2.5">
                    <span className="flex items-center gap-1.5">
                      <Crosshair className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
                      Distance: {distanceMeters.toFixed(1)}m
                    </span>
                    <span className={isModernCv ? 'text-[#FF5526] font-semibold' : 'text-[#848A99]'}>
                      {isModernCv ? 'Stable lock' : distanceMeters >= 4.0 ? 'Scale drift' : 'Coarse box'}
                    </span>
                  </div>

                  {/* Isolated Interactive 3D Single Raspberry Pi + Diverging Depth Frustum */}
                  <EdgeVision3D
                    distanceMeters={distanceMeters}
                    detectorMode={detectorMode}
                    precisionMode={precisionMode}
                  />

                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-[#B2B6C2] mb-1">
                      <label htmlFor="face-range-slider">Camera Focal Range</label>
                      <span className="text-[#F4F2ED] font-semibold metric-nums">
                        {distanceMeters.toFixed(1)}m
                      </span>
                    </div>
                    <input
                      id="face-range-slider"
                      type="range"
                      min={1.5}
                      max={6.0}
                      step={0.5}
                      value={distanceMeters}
                      onChange={(e) => setDistanceMeters(parseFloat(e.target.value))}
                      className="w-full accent-[#D93814] cursor-pointer min-h-[44px]"
                    />
                    <div className="flex items-center justify-between gap-1 mt-1">
                      {[1.5, 3.0, 4.5, 6.0].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setDistanceMeters(preset)}
                          className={`px-2.5 py-1.5 min-h-[38px] rounded text-xs font-mono active:scale-[0.95] transition-[background-color,color,transform] duration-100 cursor-pointer ${
                            Math.abs(distanceMeters - preset) < 0.01
                              ? 'bg-[#D93814]/25 border border-[#FF5526]/40 text-[#FF5526] font-semibold'
                              : 'text-[#848A99] hover:text-[#F4F2ED]'
                          }`}
                        >
                          {preset.toFixed(1)}m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Hardware Runtime Comparison Panel */}
              <div className="rounded-xl bg-[#101319] border border-white/[0.09] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#F4F2ED] font-semibold tracking-[0.02em]">
                    Runtime Profile
                  </span>
                  <Activity className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
                </div>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#07080A] border border-white/[0.1]">
                  {[
                    { id: 'fp32' as const, label: 'FP32 Baseline' },
                    { id: 'int8' as const, label: 'Quantized Edge' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPrecisionMode(p.id)}
                      aria-pressed={precisionMode === p.id}
                      className={`py-2 min-h-[40px] rounded text-xs font-mono font-semibold active:scale-[0.96] cursor-pointer transition-[background-color,color,transform] duration-100 ${
                        precisionMode === p.id
                          ? 'bg-[#D93814] text-white'
                          : 'text-[#848A99] hover:text-[#F4F2ED]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div className="divide-y divide-white/[0.08] text-xs font-mono">
                  <div className="flex justify-between py-1.5 text-[#B2B6C2]">
                    <span>Quantization Target</span>
                    <span className="text-[#F4F2ED] font-semibold">
                      {precisionMode === 'int8' ? 'INT8 Edge Graph' : 'FP32 Full Precision'}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1.5 text-[#B2B6C2]">
                    <span>Thermal Budget</span>
                    <span className="text-[#FF5526] font-semibold">
                      {precisionMode === 'int8' ? 'High FPS · Low Thermal' : 'Baseline Reference'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Narrative + Flow + Single Raspberry Pi Bench Visual */}
            <div className="lg:col-span-7 p-6 md:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-headline text-2xl sm:text-3xl font-bold text-[#F4F2ED] tracking-tight mb-3">
                  Raspberry Pi Edge Vision &amp; Face Detection
                </h3>

                <ProjectFlowDiagram
                  accent="ember"
                  nodes={[
                    { label: 'CSI CAM' },
                    { label: 'ALIGN', metric: 'Preprocess' },
                    { label: 'RPI 5', metric: 'Host' },
                    { label: 'EDGE CV', metric: 'Detect' },
                    { label: 'EVENT', metric: 'Stream' },
                  ]}
                />

                <p className="text-sm sm:text-base text-[#B2B6C2] leading-relaxed mb-5">
                  Hands-on Raspberry Pi computer vision and face detection engineering across camera capture, frame preprocessing, quantized edge inference, and real-time event streaming under embedded thermal and compute budgets.
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {['Raspberry Pi 5', 'Python', 'OpenCV', 'ONNX Runtime', 'Face Detection', 'Quantization'].map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-mono text-[#B2B6C2] bg-[#161A22] border border-white/[0.08] px-3 py-1 rounded-md"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <motion.figure
                initial={shouldReduceMotion ? false : { opacity: 0.4, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
                className="rounded-xl overflow-hidden border border-white/[0.09] bg-[#0C0E12]"
              >
                <img
                  src={npuMacroImg}
                  alt="Single Raspberry Pi 5 embedded vision bench rig beside optical glass prism"
                  width={1408}
                  height={768}
                  loading="lazy"
                  className="w-full h-44 sm:h-52 object-cover block"
                />
                <figcaption className="px-4 py-2.5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-1.5 text-xs font-mono text-[#848A99]">
                  <span>Embedded Vision Workbench // Raspberry Pi Host</span>
                  <span className="text-[#F4F2ED]">Confidential Details Under NDA</span>
                </figcaption>
              </motion.figure>
            </div>
          </div>
        </div>
      </SpotlightBezel>
    </ScrollDepthStage>
  );
});

const MovieRecSysSection = React.memo(function MovieRecSysSection() {
  const shouldReduceMotion = useReducedMotion();
  const [directorWeightIdx, setDirectorWeightIdx] = useState<number>(2);
  const activeRec = DIRECTOR_WEIGHT_MODES[directorWeightIdx];

  return (
    <ScrollDepthStage id="recsys">
      <SpotlightBezel ariaLabel="System 04: Movie Recommendation Prototype">
        <div className="overflow-hidden rounded-[calc(1.5rem-6px)]">
          <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-[#FF5526] font-semibold tracking-[0.02em] flex items-center gap-2">
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
              System 04 // Content-Based Similarity Prototype
            </span>
            <span className="text-[#B2B6C2]">
              CountVectorizer · Cosine Neighborhood Sensitivity
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 md:p-8">
            <div className="lg:col-span-6 space-y-4">
              <h3 className="font-headline text-2xl sm:text-3xl font-bold text-[#F4F2ED] tracking-tight">
                Movie Recommendation System
              </h3>
              <p className="text-sm sm:text-base text-[#B2B6C2] leading-relaxed">
                Turns structured movie metadata (cast, keywords, genres, and director priority) into normalized{' '}
                <code className="font-mono text-xs text-[#F4F2ED] bg-[#161A22] px-1.5 py-0.5 rounded border border-white/[0.1]">
                  CountVectorizer(ngram_range=(1, 2), max_features=15000)
                </code>{' '}
                vectors ranked via cosine similarity. Illustrative sensitivity simulator shows how director multipliers re-sort candidate neighborhoods.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <MagneticWrap strength={0.16}>
                  <a
                    href="https://github.com/PRAHULREDD/MovieRecSys-ML"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-secondary rounded-full pl-5 pr-3 py-2.5 group"
                  >
                    <Github className="w-4 h-4 text-[#FF5526]" aria-hidden="true" />
                    <span>MovieRecSys-ML</span>
                    <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </MagneticWrap>
              </div>
            </div>

            {/* Right: Animated Vector Cosine Meter + Position-Locked Ranking Stack */}
            <div className="lg:col-span-6 rounded-xl bg-[#0C0E12] border border-white/[0.09] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono text-[#F4F2ED] font-semibold tracking-[0.02em] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
                  Director Weight Multiplier
                </span>
                <div className="inline-flex p-1 rounded-lg bg-[#07080A] border border-white/[0.1] gap-1">
                  {DIRECTOR_WEIGHT_MODES.map((m, idx) => (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => setDirectorWeightIdx(idx)}
                      aria-pressed={directorWeightIdx === idx}
                      className={`relative px-2.5 py-1.5 min-h-[38px] sm:min-h-[36px] rounded text-xs font-mono font-semibold active:scale-[0.96] transition-[color,transform] duration-100 cursor-pointer ${
                        directorWeightIdx === idx ? 'text-white' : 'text-[#848A99] hover:text-[#F4F2ED]'
                      }`}
                    >
                      {directorWeightIdx === idx && (
                        <motion.span
                          layoutId={shouldReduceMotion ? undefined : 'recsysWeightPill'}
                          className="absolute inset-0 rounded bg-[#D93814]"
                          transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-5 bg-[#07080A] border border-white/[0.09] rounded-lg p-3">
                  <svg viewBox="0 0 200 104" className="w-full h-24" aria-hidden="true">
                    {/* Coordinate axes */}
                    <line x1="20" y1="86" x2="184" y2="86" stroke="rgba(244,242,237,0.16)" strokeWidth="1.5" />
                    <line x1="20" y1="86" x2="20" y2="14" stroke="rgba(244,242,237,0.16)" strokeWidth="1.5" />
                    {/* Steep Reference Vector (-39.5 deg) so thetaDeg 8..38 rotates cleanly inside quadrant */}
                    <line x1="20" y1="86" x2="105" y2="16" stroke="#B2B6C2" strokeWidth="2.5" />
                    <motion.line
                      x1="20"
                      y1="86"
                      x2="105"
                      y2="16"
                      stroke="#FF5526"
                      strokeWidth="2.5"
                      style={{ transformOrigin: '20px 86px', transformBox: 'view-box' }}
                      animate={{ rotate: activeRec.thetaDeg }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.14 }
                          : { type: 'spring', bounce: 0, duration: 0.34 }
                      }
                    />
                    <text x="114" y="20" fill="#B2B6C2" fontSize="10" fontFamily="monospace">
                      REF_AXIS
                    </text>
                    <text x="134" y="76" fill="#FF5526" fontSize="11" fontFamily="monospace">
                      θ ≈ {activeRec.thetaDeg}°
                    </text>
                  </svg>
                </div>
                <div className="sm:col-span-7 space-y-2.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-[#848A99]">Top Neighbor Cosine Score</span>
                    <span className="text-[#FF5526] font-bold metric-nums">
                      {Math.round(activeRec.similarity * 100)}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
                    <motion.div
                      animate={{ scaleX: activeRec.similarity }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.14 }
                          : { type: 'spring', bounce: 0, duration: 0.32 }
                      }
                      className="h-full w-full bg-[#D93814] origin-left"
                    />
                  </div>
                  <p className="text-xs text-[#B2B6C2] leading-relaxed">{activeRec.note}</p>
                </div>
              </div>

              {/* Smooth Position-Only Layout Reordering List (prevents text squish on mobile) */}
              <div className="pt-3 border-t border-white/[0.08] space-y-1.5">
                <div className="text-xs font-mono text-[#848A99] tracking-[0.02em]">
                  Illustrative Neighborhood Ranking
                </div>
                <div className="space-y-1.5">
                  {activeRec.ranked.map((row, rIdx) => (
                    <motion.div
                      key={row.id}
                      layout={shouldReduceMotion ? false : 'position'}
                      transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
                      className={`px-3 py-2 rounded-lg border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 text-xs font-mono ${
                        rIdx === 0
                          ? 'bg-[#161A22] border-[#FF5526]/55 text-[#F4F2ED]'
                          : 'bg-[#07080A] border-white/[0.08] text-[#B2B6C2]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className={rIdx === 0 ? 'text-[#FF5526] font-bold shrink-0' : 'text-[#848A99] shrink-0'}>
                          #0{rIdx + 1}
                        </span>
                        <span className="font-semibold">{row.title}</span>
                      </span>
                      <span className="text-xs text-[#848A99] pl-6 sm:pl-0 shrink-0">
                        {row.tag} · {row.score.toFixed(2)}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </SpotlightBezel>
    </ScrollDepthStage>
  );
});

export default function Projects() {
  return (
    <section
      className="relative bg-[#0C0E12] text-[#F4F2ED] py-20 md:py-24 border-b border-white/[0.08]"
      id="projects"
    >
      <div className="container-studio space-y-10 relative z-10">
        {/* ═══ Dark Optical Chamber Header ═══ */}
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <Reveal direction="up" distance={14}>
              <TextScramble
                text="01 // Selected Engineering Systems"
                className="text-xs font-mono font-semibold text-[#FF5526] tracking-[0.04em] mb-3 inline-block"
              />
            </Reveal>
            <MaskedHeading delay={0.04}>
              <h2 className="font-headline font-bold text-3xl sm:text-5xl text-[#F4F2ED] tracking-tight">
                Production ML,{' '}
                <span className="font-editorial italic font-normal text-[#B2B6C2]">
                  Edge Vision &amp; Civic Ops
                </span>
              </h2>
            </MaskedHeading>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <Reveal direction="up" delay={0.08} distance={14}>
              <p className="text-sm sm:text-base text-[#B2B6C2] max-w-md lg:ml-auto leading-relaxed">
                Interactive architectures inspecting 3D SVM manifolds, single-board Raspberry Pi vision, async WebSocket civic operations, and cosine similarity ranking.
              </p>
            </Reveal>
          </div>
          </div>
          <SectionRule />
        </div>

        <ProjectShowcase />
        <EdgeVisionSection />
        <SCOSSection />
        <MovieRecSysSection />
      </div>
    </section>
  );
}
