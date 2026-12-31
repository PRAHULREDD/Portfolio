import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Car,
  CircuitBoard,
  Compass,
  Film,
  Github,
  Radio,
  Server,
  Table2,
} from 'lucide-react';
import Reveal, { MaskedHeading, ScrollDepthStage, SectionRule } from './motion/Reveal';
import SpotlightBezel from './motion/SpotlightBezel';
import MagneticWrap from './motion/MagneticWrap';
import { TextScramble } from './motion/TelemetryText';
import ProjectShowcase from './ProjectShowcase';
import EdgeVision3D from './three/EdgeVision3D';
import { PROJECT_METRICS } from '../data/projects';
import { usePortal } from '../context/PortalContext';

const CARD_PAD = 'p-6 md:p-8';
const MEDIA_FRAME_CLASS =
  'relative aspect-video w-full overflow-hidden rounded-xl border border-white/[0.1] bg-[#07080A]';

function CAMAIVideo() {
  const shouldReduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const posterSrc = `${import.meta.env.BASE_URL}projects/camai-demo.jpg`;
  const videoSrc = `${import.meta.env.BASE_URL}projects/camai-demo.mp4`;

  useEffect(() => {
    if (shouldReduceMotion) return;
    const video = videoRef.current;
    if (!video) return;

    let inView = false;
    const syncPlayback = () => {
      if (inView && !document.hidden) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      video.pause();
    };
  }, [shouldReduceMotion]);

  if (shouldReduceMotion) {
    return (
      <img
        src={posterSrc}
        alt="CAMAI vehicle speed estimation demo frame showing highway vehicles with speed bounding boxes and blurred plates"
        width={640}
        height={360}
        loading="lazy"
        className="w-full h-full object-cover block"
      />
    );
  }

  return (
    <video
      ref={videoRef}
      src={videoSrc}
      poster={posterSrc}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      width={640}
      height={360}
      aria-label="CAMAI vehicle speed estimation demo on Roboflow sample highway video with blurred plates"
      className="w-full h-full object-cover block"
    />
  );
}

const SCOS_STAGES = [
  {
    step: '01',
    label: 'PENDING',
    owner: 'Citizen',
    detail: 'Citizen files ticket with media proof; transactional DB write creates initial PENDING state.',
  },
  {
    step: '02',
    label: 'ASSIGNED',
    owner: 'Admin',
    detail: 'Admin claims and assigns complaint via compare-and-set transition guard to ASSIGNED.',
  },
  {
    step: '03',
    label: 'RESOLVED',
    owner: 'Driver',
    detail: 'Driver completes pickup and closes the ticket to RESOLVED with post-commit WebSocket broadcast.',
  },
];

const SCOS_ROLES = [
  {
    id: 'Citizen',
    desc: 'Submits civic reports with media attachments and tracks live post-commit ticket state transitions.',
    stages: [0, 2],
  },
  {
    id: 'Admin',
    desc: 'Dispatches fleet workloads with strict compare-and-set transition rules preventing race conflicts.',
    stages: [1, 2],
  },
  {
    id: 'Driver',
    desc: 'Mobile Ionic Android client executing assigned routes and updating ticket state to RESOLVED.',
    stages: [1, 2],
  },
] as const;

const DIRECTOR_WEIGHT_MODES = [
  {
    weight: 1,
    label: '1× Equal',
    thetaDeg: 38,
    note: 'Flat tag bag weighting across cast, genre, keywords, and director.',
    ranked: [
      { id: 'c1', title: 'Action / Ensemble Cluster', tag: 'Genre + Cast Overlap' },
      { id: 'c2', title: 'Shared Keyword Sci-Fi', tag: 'Keyword Bigrams' },
      { id: 'c3', title: 'Same-Director Feature', tag: '1× Director Token' },
    ],
  },
  {
    weight: 2,
    label: '2× Balanced',
    thetaDeg: 18,
    note: 'Moderate director token emphasis sharpening director style grouping.',
    ranked: [
      { id: 'c3', title: 'Same-Director Feature', tag: '2× Director Token' },
      { id: 'c1', title: 'Action / Ensemble Cluster', tag: 'Genre + Cast Overlap' },
      { id: 'c2', title: 'Shared Keyword Sci-Fi', tag: 'Keyword Bigrams' },
    ],
  },
  {
    weight: 3,
    label: '3× Director Focus',
    thetaDeg: 8,
    note: 'Strong director token weighting aligns top neighbors along director axis.',
    ranked: [
      { id: 'c3', title: 'Same-Director Feature', tag: '3× Director Priority' },
      { id: 'c2', title: 'Shared Keyword Sci-Fi', tag: 'Same Genre + Tone' },
      { id: 'c1', title: 'Action / Ensemble Cluster', tag: 'Ensemble Fallback' },
    ],
  },
] as const;

const CAMAISection = React.memo(function CAMAISection() {
  return (
    <ScrollDepthStage id="camai">
      <SpotlightBezel ariaLabel="CAMAI: Vehicle speed from video">
        <div className="overflow-hidden rounded-[calc(1.5rem-6px)]">
          <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-[#FF5526] font-semibold tracking-[0.02em] flex items-center gap-2">
              <Car className="w-3.5 h-3.5" aria-hidden="true" />
              CAMAI · Vehicle Speed from Video
            </span>
            <span className="text-[#B2B6C2]">
              6 Vehicles · One Clip
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch">
            <div className={`${CARD_PAD} flex flex-col justify-between gap-6`}>
              <div className="space-y-3">
                <h3 className="font-headline text-2xl sm:text-3xl font-bold text-[#F4F2ED] tracking-tight">
                  CAMAI
                </h3>
                <p className="text-sm sm:text-base text-[#B2B6C2] leading-relaxed">
                  {PROJECT_METRICS.camai.summary}
                </p>
                <p className="text-xs font-mono text-[#848A99]">
                  {PROJECT_METRICS.camai.limitNote}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['YOLO11n / YOLO26s', 'OpenVINO', 'ByteTrack', 'Homography'].map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-mono text-[#B2B6C2] bg-[#161A22] border border-white/[0.08] px-3 py-1 rounded-md hover:border-white/[0.2] transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <MagneticWrap strength={0.16}>
                  <a
                    href="https://github.com/PRAHULREDD/CAMAI"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-primary rounded-full group pl-5 pr-2.5 py-2.5"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    <span>CAMAI Repository</span>
                    <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </MagneticWrap>
              </div>
            </div>

            <div className={`${CARD_PAD} bg-[#0C0E12] border-t lg:border-t-0 lg:border-l border-white/[0.08] flex flex-col justify-center gap-2.5`}>
              <figure className="m-0">
                <div className={MEDIA_FRAME_CLASS}>
                  <CAMAIVideo />
                </div>
                <figcaption className="mt-2.5 text-xs font-mono text-[#848A99]">
                  Demo on Roboflow sample video. Plates blurred.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </SpotlightBezel>
    </ScrollDepthStage>
  );
});

const TabmlSection = React.memo(function TabmlSection() {
  return (
    <ScrollDepthStage id="tabml">
      <SpotlightBezel ariaLabel="tabml: Tabular data to ranked ONNX models">
        <div className="overflow-hidden rounded-[calc(1.5rem-6px)]">
          <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-[#FF5526] font-semibold tracking-[0.02em] flex items-center gap-2">
              <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
              tabml · Tabular Data to Ranked ONNX Models
            </span>
            <span className="text-[#B2B6C2]">
              ROC AUC {PROJECT_METRICS.tabml.cvRocAuc} CV · Breast Cancer Data
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch">
            <div className={`${CARD_PAD} flex flex-col justify-between gap-6`}>
              <div className="space-y-3">
                <h3 className="font-headline text-2xl sm:text-3xl font-bold text-[#F4F2ED] tracking-tight">
                  tabml
                </h3>
                <p className="text-sm sm:text-base text-[#B2B6C2] leading-relaxed">
                  {PROJECT_METRICS.tabml.summary}
                </p>
                <p className="text-xs font-mono text-[#848A99]">
                  {PROJECT_METRICS.tabml.limitNote}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['Tabular ML', 'ONNX Export', `ROC AUC ${PROJECT_METRICS.tabml.cvRocAuc} CV`].map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-mono text-[#B2B6C2] bg-[#161A22] border border-white/[0.08] px-3 py-1 rounded-md hover:border-white/[0.2] transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <MagneticWrap strength={0.16}>
                  <a
                    href="https://github.com/PRAHULREDD/tabml"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-primary rounded-full group pl-5 pr-2.5 py-2.5"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    <span>tabml Repository</span>
                    <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </MagneticWrap>
              </div>
            </div>

            <div className={`${CARD_PAD} bg-[#0C0E12] border-t lg:border-t-0 lg:border-l border-white/[0.08] flex flex-col justify-center gap-2.5`}>
              <figure className="m-0">
                <div className={`${MEDIA_FRAME_CLASS} bg-[#F8F9FA]`}>
                  <img
                    src={`${import.meta.env.BASE_URL}work/tabml.png`}
                    alt={`tabml leaderboard screenshot on breast cancer data showing SVM ranked first with CV ROC AUC ${PROJECT_METRICS.tabml.cvRocAuc} and holdout ${PROJECT_METRICS.tabml.holdoutRocAuc}`}
                    width={1020}
                    height={870}
                    loading="lazy"
                    className="w-full h-full object-cover object-top block"
                  />
                </div>
                <figcaption className="mt-2.5 text-xs font-mono text-[#848A99]">
                  Model ranking leaderboard on breast cancer dataset.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </SpotlightBezel>
    </ScrollDepthStage>
  );
});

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
    else if (idx === 2) setScosRole('Driver');
  };

  return (
    <ScrollDepthStage id="scos">
      <SpotlightBezel ariaLabel="SCOS: Smart Waste Collection and Management System">
        <div className="overflow-hidden rounded-[calc(1.5rem-6px)]">
          <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-[#FF5526] font-semibold tracking-[0.02em] flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              College Project · Web + Android
            </span>
            <span className="text-[#B2B6C2]">
              Full-Stack Web &amp; Android
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Narrative + Tech Stack + Links */}
            <div className="lg:col-span-5 p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-headline text-2xl sm:text-3xl font-bold text-[#F4F2ED] tracking-tight mb-3">
                  SCOS — Smart Waste Collection and Management System (college project)
                </h3>
                <p className="text-sm sm:text-base text-[#B2B6C2] leading-relaxed mb-5">
                  {PROJECT_METRICS.scos.summary}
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
                    href="https://scos-app.onrender.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-primary rounded-full group pl-5 pr-2.5 py-2.5"
                  >
                    <span>Launch Live Demo</span>
                    <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </MagneticWrap>

                <MagneticWrap strength={0.14}>
                  <a
                    href="https://github.com/PRAHULREDD/SCOS-App"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-secondary rounded-full px-5 py-2.5"
                  >
                    <Github className="w-4 h-4 text-[#FF5526]" aria-hidden="true" />
                    <span>SCOS Repository</span>
                  </a>
                </MagneticWrap>

                <MagneticWrap strength={0.14}>
                  <a
                    href="https://scos-app.onrender.com/docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-secondary rounded-full px-4 py-2.5"
                  >
                    <Server className="w-4 h-4 text-[#FF5526]" aria-hidden="true" />
                    <span>API Docs</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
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
                          className={`relative px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-mono font-semibold active:scale-[0.96] transition-[color,transform] duration-100 cursor-pointer min-h-[44px] ${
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

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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

              <div>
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
              </div>
            </div>
          </div>
        </div>
      </SpotlightBezel>
    </ScrollDepthStage>
  );
});

const EdgeVisionSection = React.memo(function EdgeVisionSection() {
  const { navigateToSection } = usePortal();
  const [distanceMeters, setDistanceMeters] = useState<number>(3.5);

  return (
    <ScrollDepthStage id="edge-ai">
      <SpotlightBezel ariaLabel="Face Recognition on Raspberry Pi 5">
        <div className="overflow-hidden rounded-[calc(1.5rem-6px)]">
          <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-[#F4F2ED] font-semibold tracking-[0.02em] flex items-center gap-1.5">
              <CircuitBoard className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
              Raspberry Pi 5 Edge Vision
            </span>
            <a
              href="#pipra-experience"
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('pipra-experience');
              }}
              className="inline-flex items-center gap-1.5 text-[#B2B6C2] bg-[#07080A] px-2.5 py-1 rounded border border-white/[0.1] hover:border-[#FF5526] hover:text-[#F4F2ED] active:scale-[0.97] transition-[border-color,color,transform] duration-100 min-h-[44px] sm:min-h-[28px]"
            >
              <span>{PROJECT_METRICS.pipra.badge}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FF5526] shrink-0" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: 3D Single Raspberry Pi Viewport */}
            <div className="lg:col-span-5 p-6 md:p-8 bg-[#0C0E12] border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col justify-center">
              <div className="rounded-xl bg-[#101319] border border-white/[0.09] p-4">
                {/* Isolated Interactive 3D Single Raspberry Pi + Diverging Depth Frustum */}
                <EdgeVision3D
                  distanceMeters={distanceMeters}
                  detectorMode="modern"
                  precisionMode="int8"
                />
                <div className="text-xs font-mono text-[#848A99] mb-3">
                  Illustration · 3D Raspberry Pi 5 scene
                </div>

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
                        className={`px-2.5 py-1.5 min-h-[44px] min-w-[44px] rounded text-xs font-mono active:scale-[0.95] transition-[background-color,color,transform] duration-100 cursor-pointer ${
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

            {/* Right: Narrative */}
            <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-center gap-6">
              <div>
                <h3 className="font-headline text-2xl sm:text-3xl font-bold text-[#F4F2ED] tracking-tight mb-4">
                  Face Recognition on Raspberry Pi 5
                </h3>

                <p className="text-sm sm:text-base text-[#B2B6C2] leading-relaxed mb-5">
                  {PROJECT_METRICS.pipra.summary}
                </p>

                <div className="flex flex-wrap gap-2">
                  {[PROJECT_METRICS.pipra.stack, PROJECT_METRICS.pipra.runtime, PROJECT_METRICS.pipra.chipAccuracy].map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-mono text-[#B2B6C2] bg-[#161A22] border border-white/[0.08] px-3 py-1 rounded-md"
                    >
                      {tech}
                    </span>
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

const MovieRecSysSection = React.memo(function MovieRecSysSection() {
  const shouldReduceMotion = useReducedMotion();
  const [directorWeightIdx, setDirectorWeightIdx] = useState<number>(2);
  const activeRec = DIRECTOR_WEIGHT_MODES[directorWeightIdx];

  return (
    <ScrollDepthStage id="recsys">
      <SpotlightBezel ariaLabel="Movie Recommendation Prototype">
        <div className="overflow-hidden rounded-[calc(1.5rem-6px)]">
          <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-[#FF5526] font-semibold tracking-[0.02em] flex items-center gap-2">
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
              Content-Based Similarity Prototype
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
                {PROJECT_METRICS.movie.summary}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <MagneticWrap strength={0.16}>
                  <a
                    href="https://github.com/PRAHULREDD/MovieRecommendationSystem-Using-ML"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-secondary rounded-full pl-5 pr-3 py-2.5 group"
                  >
                    <Github className="w-4 h-4 text-[#FF5526]" aria-hidden="true" />
                    <span>Repository</span>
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
                      className={`relative px-2.5 py-1.5 min-h-[44px] rounded text-xs font-mono font-semibold active:scale-[0.96] transition-[color,transform] duration-100 cursor-pointer ${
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
                  </svg>
                </div>
                <div className="sm:col-span-7 space-y-2.5">
                  <div className="text-xs font-mono text-[#848A99]">
                    Illustration · Qualitative Direction Shift
                  </div>
                  <p className="text-xs text-[#B2B6C2] leading-relaxed">{activeRec.note}</p>
                </div>
              </div>

              {/* Smooth Position-Only Layout Reordering List (prevents text squish on mobile) */}
              <div className="pt-3 border-t border-white/[0.08] space-y-1.5">
                <div className="text-xs font-mono text-[#848A99] tracking-[0.02em]">
                  Illustration · Sample Ranking Order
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
                        {row.tag}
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
                text="01 · Selected Engineering Projects"
                className="text-xs font-mono font-semibold text-[#FF5526] tracking-[0.04em] mb-3 inline-block"
              />
            </Reveal>
            <MaskedHeading delay={0.04}>
              <h2 className="font-headline font-bold text-3xl sm:text-5xl text-[#F4F2ED] tracking-tight">
                Applied ML,{' '}
                <span className="font-editorial italic font-normal text-[#B2B6C2]">
                  Edge Vision &amp; Web Systems
                </span>
              </h2>
            </MaskedHeading>
          </div>
          </div>
          <SectionRule />
        </div>

        <EdgeVisionSection />
        <CAMAISection />
        <ProjectShowcase />
        <TabmlSection />
        <SCOSSection />
        <MovieRecSysSection />
      </div>
    </section>
  );
}
