import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Box,
  Cpu,
  Database,
  Github,
  Layers,
  Layout,
  Server,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import Reveal, { ScrollDepthStage } from './motion/Reveal';
import SpotlightBezel from './motion/SpotlightBezel';
import MagneticWrap from './motion/MagneticWrap';
import { CountUp } from './motion/TelemetryText';
import JobSparkManifold3D from './three/JobSparkManifold3D';

interface PipelineStage {
  num: string;
  title: string;
  spec: string;
  desc: string;
  detail: string;
  icon: React.ReactNode;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    num: '01',
    title: 'Input Stream',
    spec: '17,880 Rows',
    desc: 'Raw employment listings & descriptions ingested',
    detail:
      'Structured titles, company attributes, and posting text parsed across 17,880 annotated records (17,014 legit / 866 fraud).',
    icon: <Database className="w-4 h-4" aria-hidden="true" />,
  },
  {
    num: '02',
    title: 'Preprocess',
    spec: 'TF-IDF · SMOTE',
    desc: 'Synthetic minority oversampling balancing the training split',
    detail:
      'Dense unigram/bigram TF-IDF vectors balanced with SMOTE on the training split only.',
    icon: <Layers className="w-4 h-4" aria-hidden="true" />,
  },
  {
    num: '03',
    title: 'ML Model',
    spec: 'RBF SVC',
    desc: 'Non-linear RBF margin classifier for rare fraud detection',
    detail: 'RBF SVC trained on the SMOTE-balanced training split and evaluated on one held-out split.',
    icon: <Cpu className="w-4 h-4" aria-hidden="true" />,
  },
  {
    num: '04',
    title: 'REST API',
    spec: 'FastAPI ASGI',
    desc: 'Asynchronous FastAPI microservice serving predictions',
    detail: 'Vectorized inference served over asynchronous FastAPI ASGI endpoints.',
    icon: <Server className="w-4 h-4" aria-hidden="true" />,
  },
  {
    num: '05',
    title: 'Result Dispatch',
    spec: '90.4% P · 0.86 F1',
    desc: 'Held-out split classification & confidence breakdown',
    detail:
      'One held-out split achieved 90.4% precision, 82.1% recall, F1 0.86, ROC-AUC 0.982 (98.7% accuracy vs 95.2% baseline). One split, model also chosen on it, so scores likely optimistic.',
    icon: <Layout className="w-4 h-4" aria-hidden="true" />,
  },
];

const METRIC_BARS = [
  { label: 'Fraud Precision', value: '90.4%', pct: 0.904 },
  { label: 'Fraud Recall', value: '82.1%', pct: 0.821 },
  { label: 'F1 Score', value: '0.86', pct: 0.86 },
  { label: 'ROC-AUC', value: '0.982', pct: 0.982 },
  { label: 'Accuracy (95.2% baseline)', value: '98.7%', pct: 0.987 },
];

const EVIDENCE_ITEMS = [
  {
    label: 'Corpus Dataset Scale',
    headline: '17,880 Annotated Postings',
    body: '17,014 legitimate vs 866 fraudulent listings vectorized via unigram and bigram TF-IDF.',
  },
  {
    label: 'Positive Class Sparsity',
    headline: '4.84% Fraud Minority',
    body: 'Prevented majority-class collapse where naive classifiers falsely score 95.2% by predicting all legitimate.',
  },
  {
    label: 'Train-Split SMOTE',
    headline: 'One Held-Out Split',
    body: 'Resampled minority TF-IDF vectors on the training split after partitioning into train and held-out sets.',
  },
  {
    label: 'FastAPI Inference',
    headline: 'RBF SVC Serving',
    body: 'Serialized TF-IDF + RBF SVC artifact evaluated in real time via a deployed asynchronous microservice.',
  },
];

const TRACE_SAMPLES = [
  {
    id: 'legit',
    label: 'Sample A: Structured Role',
    tokens: 'backend · sqlalchemy · pytest',
    outcome: 'LEGITIMATE_POSTING',
    stageTarget: 4,
  },
  {
    id: 'fraud',
    label: 'Sample B: Anomalous Bait',
    tokens: 'wire_transfer · zero_exp · urgent',
    outcome: 'FLAGGED_ANOMALY',
    stageTarget: 2,
  },
] as const;

const TECH_STACK = ['Python', 'FastAPI', 'React', 'RBF SVC', 'Scikit-learn', 'TF-IDF', 'SMOTE'];

const LEGIT_POINTS = [
  [36, 46], [52, 68], [70, 42], [86, 82], [62, 108], [108, 60],
  [124, 92], [44, 134], [94, 128], [140, 118], [76, 152], [122, 148],
];
const FRAUD_POINTS = [
  [214, 52], [238, 72], [256, 46], [228, 98],
];
const SYNTHETIC_SMOTE_POINTS = [
  [226, 60], [244, 58], [220, 76], [246, 84], [234, 88], [262, 66], [212, 82], [250, 102],
];

function ProjectShowcaseBase() {
  const [selectedStage, setSelectedStage] = useState<number>(2);
  const [boundaryMode, setBoundaryMode] = useState<'smote' | 'naive'>('smote');
  const [plotView, setPlotView] = useState<'3d' | '2d'>('3d');
  const [sampleId, setSampleId] = useState<'legit' | 'fraud'>('fraud');
  const shouldReduceMotion = useReducedMotion();

  const activeStage = PIPELINE_STAGES[selectedStage];
  const activeSample = TRACE_SAMPLES.find((s) => s.id === sampleId) ?? TRACE_SAMPLES[1];

  return (
    <ScrollDepthStage id="jobspark">
      <SpotlightBezel ariaLabel="JobSpark AI">
        <div className="overflow-hidden rounded-[calc(1.5rem-6px)]">
          {/* Top Metadata Rail */}
          <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-[#FF5526] font-semibold tracking-[0.02em] flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5526]" aria-hidden="true" />
              Applied ML &amp; Class Imbalance Serving
            </span>
            <span className="text-[#B2B6C2]">
              17,880 Postings · One Held-Out Split · RBF SVC
            </span>
          </div>

          {/* Row 1: Case Study Identity & Tabular Benchmark Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 md:p-8 lg:p-10 border-b border-white/[0.08] items-center">
            <div className="lg:col-span-7">
              <h3 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4F2ED] tracking-tight mb-2">
                JobSpark AI{' '}
                <span className="font-editorial italic font-normal text-[#B2B6C2]">
                  Fraud Engine
                </span>
              </h3>
              <p className="text-base sm:text-lg text-[#B2B6C2] leading-relaxed max-w-2xl mb-5">
                Flags fake job posts with TF-IDF, SMOTE and SVM, served by FastAPI. 90.4% precision, 82.1% recall on 3,576 held-out posts.
              </p>

              <div className="flex flex-wrap gap-2 mb-6">
                {TECH_STACK.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-mono text-[#B2B6C2] bg-[#161A22] border border-white/[0.08] px-3 py-1 rounded-md hover:border-white/[0.2] transition-colors"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3.5">
                <MagneticWrap strength={0.18}>
                  <a
                    href="https://fraud-job-detection-ml.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-primary rounded-full group pl-6 pr-2.5 py-2.5"
                  >
                    <span>Launch Live Demo</span>
                    <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </a>
                </MagneticWrap>

                <MagneticWrap strength={0.14}>
                  <a
                    href="https://github.com/PRAHULREDD/fraud-job-detection-ml"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-secondary rounded-full px-5 py-3"
                  >
                    <Github className="w-4 h-4 text-[#FF5526]" aria-hidden="true" />
                    <span>Inspect Source Code</span>
                  </a>
                </MagneticWrap>

                <MagneticWrap strength={0.14}>
                  <a
                    href="https://fraud-job-detection-ml-osbp.onrender.com/docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-secondary rounded-full px-5 py-3"
                  >
                    <Server className="w-4 h-4 text-[#FF5526]" aria-hidden="true" />
                    <span>API Docs</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </MagneticWrap>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#0C0E12] border border-white/[0.09] p-6 space-y-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                <div>
                  <div className="text-xs font-mono font-semibold text-[#FF5526] tracking-[0.02em] mb-1">
                    Fraud Precision (Held-Out Split)
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-headline font-bold text-5xl sm:text-6xl text-[#F4F2ED] metric-nums tracking-tight">
                      <CountUp end={90.4} decimals={1} />
                      <span className="text-[#FF5526]">%</span>
                    </div>
                    <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-[#161A22] border border-white/[0.09] text-[#FF5526]">
                      RBF SVC
                    </span>
                  </div>
                </div>

                {/* Clean Tabular Breakdown (no near-identical decorative bar noise) */}
                <div className="divide-y divide-white/[0.08] pt-3 border-t border-white/[0.08]">
                  {METRIC_BARS.map((m) => (
                    <div key={m.label} className="flex items-center justify-between py-2.5 text-xs font-mono">
                      <span className="text-[#B2B6C2]">{m.label}</span>
                      <span className="text-[#F4F2ED] font-semibold metric-nums">{m.value}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#848A99] leading-relaxed pt-2 border-t border-white/[0.08]">
                  One split, model also chosen on it, so scores likely optimistic.
                </p>
              </div>
            </div>
          </div>

          {/* Row 2: 3D SVM Decision Manifold (persistent mount) + Sliding 5-Stage Pipeline */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-white/[0.08]">
            {/* Left: Interactive 3D / 2D Decision Boundary */}
            <div className="lg:col-span-5 p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0C0E12]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <div className="text-xs font-mono font-semibold text-[#F4F2ED] tracking-[0.02em]">
                    Imbalance &amp; RBF SVC Boundary
                  </div>
                  <div className="text-xs text-[#848A99] mt-0.5">
                    Illustration · Cluster boundary shift under SMOTE
                  </div>
                </div>

                <div className="inline-flex p-0.5 rounded-lg bg-[#07080A] border border-white/[0.1] text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => setPlotView('3d')}
                    aria-pressed={plotView === '3d'}
                    className={`inline-flex items-center justify-center gap-1 px-3 py-1.5 min-h-[44px] min-w-[44px] rounded-md active:scale-[0.96] transition-[background-color,color,transform] duration-100 cursor-pointer ${
                      plotView === '3d' ? 'bg-[#161A22] text-[#FF5526] font-semibold' : 'text-[#848A99] hover:text-[#F4F2ED]'
                    }`}
                  >
                    <Box className="w-3 h-3" aria-hidden="true" />
                    <span>3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlotView('2d')}
                    aria-pressed={plotView === '2d'}
                    className={`inline-flex items-center justify-center px-3 py-1.5 min-h-[44px] min-w-[44px] rounded-md active:scale-[0.96] transition-[background-color,color,transform] duration-100 cursor-pointer ${
                      plotView === '2d' ? 'bg-[#161A22] text-[#FF5526] font-semibold' : 'text-[#848A99] hover:text-[#F4F2ED]'
                    }`}
                  >
                    2D
                  </button>
                </div>
              </div>

              {/* Sliding Pill Toggle */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#07080A] border border-white/[0.1] mb-4">
                {[
                  { id: 'naive' as const, label: 'Naive (Skewed 5:95)' },
                  { id: 'smote' as const, label: 'SMOTE + RBF SVC' },
                ].map((opt) => {
                  const active = boundaryMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBoundaryMode(opt.id)}
                      aria-pressed={active}
                      className={`relative px-3 py-2 rounded-lg text-xs font-mono font-semibold active:scale-[0.97] transition-[color,transform] duration-100 cursor-pointer min-h-[44px] ${
                        active ? 'text-white' : 'text-[#848A99] hover:text-[#F4F2ED]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={shouldReduceMotion ? undefined : 'jobsparkModePill'}
                          className={`absolute inset-0 rounded-lg ${
                            opt.id === 'smote' ? 'bg-[#D93814]' : 'bg-[#161A22] border border-white/[0.14]'
                          }`}
                          transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Fixed-height switcher frame preventing layout jump and WebGL teardown */}
              <div className="space-y-2.5">
                <div className="relative h-[224px] w-full">
                  <div className={plotView === '3d' ? 'block h-full' : 'hidden'}>
                    <JobSparkManifold3D mode={boundaryMode} paused={plotView !== '3d'} />
                  </div>

                  {plotView === '2d' && (
                    <div className="h-[224px] rounded-xl bg-[#07080A] border border-white/[0.1] p-2.5 flex items-center justify-center">
                      <svg
                        viewBox="0 0 300 180"
                        preserveAspectRatio="xMidYMid meet"
                        className="w-full h-full block"
                        role="img"
                        aria-label={
                          boundaryMode === 'smote'
                            ? 'SVM hyperplane separating legitimate postings from SMOTE-balanced fraudulent postings'
                            : 'Naive classifier boundary collapsed toward the edge under 4.84 percent minority skew'
                        }
                      >
                        <g stroke="#222630" strokeWidth="0.75">
                          <line x1="20" y1="45" x2="285" y2="45" />
                          <line x1="20" y1="90" x2="285" y2="90" />
                          <line x1="20" y1="135" x2="285" y2="135" />
                          <line x1="80" y1="15" x2="80" y2="165" />
                          <line x1="160" y1="15" x2="160" y2="165" />
                          <line x1="240" y1="15" x2="240" y2="165" />
                        </g>

                        <motion.line
                          animate={{ opacity: boundaryMode === 'smote' ? 0.45 : 0 }}
                          x1="158"
                          y1="16"
                          x2="188"
                          y2="164"
                          stroke="#FF5526"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                          transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                        />
                        <motion.line
                          animate={{ opacity: boundaryMode === 'smote' ? 0.45 : 0 }}
                          x1="178"
                          y1="16"
                          x2="208"
                          y2="164"
                          stroke="#FF5526"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                          transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                        />

                        {/* Compositor-only transform hyperplane */}
                        <motion.g
                          initial={false}
                          animate={{
                            x: boundaryMode === 'smote' ? 0 : 94,
                            opacity: boundaryMode === 'smote' ? 1 : 0.72,
                          }}
                          transition={{ type: 'spring', bounce: 0, duration: 0.34 }}
                        >
                          <line
                            x1="168"
                            y1="16"
                            x2="198"
                            y2="164"
                            stroke={boundaryMode === 'smote' ? '#FF5526' : '#848A99'}
                            strokeWidth="2.2"
                            strokeDasharray={boundaryMode === 'smote' ? '0' : '5 4'}
                          />
                        </motion.g>

                        {LEGIT_POINTS.map(([cx, cy], i) => (
                          <circle key={`l-${i}`} cx={cx} cy={cy} r="4" fill="#848A99" opacity="0.85" />
                        ))}

                        <AnimatePresence>
                          {boundaryMode === 'smote' &&
                            SYNTHETIC_SMOTE_POINTS.map(([cx, cy], i) => (
                              <motion.circle
                                key={`s-${i}`}
                                cx={cx}
                                cy={cy}
                                r="3.8"
                                fill="none"
                                stroke="#FF5526"
                                strokeWidth="1.5"
                                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                                initial={shouldReduceMotion ? false : { scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={shouldReduceMotion ? undefined : { scale: 0, opacity: 0 }}
                                transition={{
                                  delay: shouldReduceMotion ? 0 : i * 0.02,
                                  type: 'spring',
                                  bounce: 0,
                                  duration: 0.24,
                                }}
                              />
                            ))}
                        </AnimatePresence>

                        {FRAUD_POINTS.map(([cx, cy], i) => (
                          <circle key={`f-${i}`} cx={cx} cy={cy} r="4.5" fill="#FF5526" />
                        ))}
                      </svg>
                    </div>
                  )}
                </div>

                <div className="rounded-lg bg-[#07080A] border border-white/[0.1] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div className="flex items-center gap-3 text-[#B2B6C2]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#848A99]" /> Legit
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#FF5526]" /> Fraud
                    </span>
                    {boundaryMode === 'smote' && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full border border-[#FF5526]" /> SMOTE
                      </span>
                    )}
                  </div>
                  <span className={boundaryMode === 'smote' ? 'text-[#FF5526] font-semibold' : 'text-[#B2B6C2]'}>
                    {boundaryMode === 'smote' ? 'F1: 0.86' : 'Majority-class bias'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: 5-Stage Interactive Pipeline + Sample Trace Simulator */}
            <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h4 className="text-xs font-mono font-semibold text-[#F4F2ED] tracking-[0.02em]">
                      Inference Pipeline // 5-Stage Architecture
                    </h4>
                    <p className="text-xs text-[#848A99] mt-0.5">
                      Illustration · Inspect transform stages or sample trace below.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#FF5526] font-semibold metric-nums">
                    Stage {activeStage.num} / 05
                  </span>
                </div>

                {/* Live Stage Progress Bar (hidden when vertical on <sm so bar direction stays synced with columns) */}
                <div className="hidden sm:block h-1.5 w-full rounded-full bg-[#07080A] border border-white/[0.1] overflow-hidden mb-4">
                  <motion.div
                    animate={{ scaleX: (selectedStage + 1) / PIPELINE_STAGES.length }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.14 }
                        : { type: 'spring', bounce: 0, duration: 0.3 }
                    }
                    className="h-full w-full bg-[#D93814] origin-left"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 mb-4">
                  {PIPELINE_STAGES.map((stage, idx) => {
                    const isSelected = idx === selectedStage;
                    return (
                      <button
                        key={stage.num}
                        type="button"
                        onClick={() => setSelectedStage(idx)}
                        aria-pressed={isSelected}
                        className={`relative text-left rounded-xl p-3.5 border active:scale-[0.97] transition-[border-color,transform] duration-100 flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? 'border-[#FF5526]/75'
                            : 'bg-[#0C0E12] border-white/[0.09] hover:border-white/[0.2]'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId={shouldReduceMotion ? undefined : 'jobsparkStageBg'}
                            className="absolute inset-0 rounded-xl bg-[#161A22]"
                            transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                            aria-hidden="true"
                          />
                        )}
                        <div className="relative z-10">
                          <div className="flex items-center justify-between gap-1 mb-2.5">
                            <span
                              className={`text-xs font-mono font-bold ${
                                isSelected ? 'text-[#FF5526]' : 'text-[#848A99]'
                              }`}
                            >
                              {stage.num}
                            </span>
                            <span className={isSelected ? 'text-[#FF5526]' : 'text-[#B2B6C2]'}>
                              {stage.icon}
                            </span>
                          </div>
                          <div className="text-xs font-headline font-bold text-[#F4F2ED] mb-1">
                            {stage.title}
                          </div>
                          <p className="text-xs text-[#848A99] leading-snug">
                            {stage.desc}
                          </p>
                        </div>
                        <div
                          className={`relative z-10 mt-3 text-xs font-mono font-semibold leading-snug ${
                            isSelected ? 'text-[#FF5526]' : 'text-[#B2B6C2]'
                          }`}
                        >
                          {stage.spec}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <div
                  aria-live="polite"
                  className="rounded-xl bg-[#0C0E12] border border-white/[0.09] px-4 py-3 text-xs sm:text-sm min-h-[56px] flex items-center"
                >
                  <motion.div
                    key={activeStage.num}
                    initial={shouldReduceMotion ? false : { opacity: 0.65, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.12 }
                        : { type: 'spring', bounce: 0, duration: 0.22 }
                    }
                    className="text-[#B2B6C2]"
                  >
                    <span className="font-mono font-semibold text-[#FF5526] mr-2">
                      STAGE {activeStage.num} // {activeStage.title.toUpperCase()}:
                    </span>
                    {activeStage.detail}
                  </motion.div>
                </div>

                {/* Quick Token Trace Switcher */}
                <div
                  aria-live="polite"
                  className="rounded-xl bg-[#07080A] border border-white/[0.09] p-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono min-w-0">
                    <Terminal className="w-3.5 h-3.5 text-[#FF5526] shrink-0" aria-hidden="true" />
                    <span className="text-[#848A99] shrink-0">Illustration:</span>
                    <span className="text-[#F4F2ED]">{activeSample.tokens}</span>
                    <span className="inline-block px-2 py-0.5 rounded bg-[#161A22] border border-white/[0.1] text-[#FF5526] font-semibold shrink-0">
                      {activeSample.outcome}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {TRACE_SAMPLES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSampleId(s.id);
                          setSelectedStage(s.stageTarget);
                        }}
                        aria-pressed={sampleId === s.id}
                        className={`px-3 py-1.5 min-h-[44px] rounded-md text-xs font-mono font-semibold active:scale-[0.96] transition-[background-color,border-color,color,transform] duration-100 cursor-pointer ${
                          sampleId === s.id
                            ? 'bg-[#D93814] text-white'
                            : 'bg-[#161A22] text-[#B2B6C2] border border-white/[0.1] hover:text-[#F4F2ED]'
                        }`}
                      >
                        {s.id === 'legit' ? 'Legit Token' : 'Fraud Signal'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Empirical Proof */}
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#FF5526] tracking-[0.02em] mb-4">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Empirical Proof &amp; Class-Imbalance Mitigation</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {EVIDENCE_ITEMS.map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={shouldReduceMotion ? false : { opacity: 0.15, y: 20, scale: 0.93 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 'some' }}
                  whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                  transition={{
                    type: 'spring',
                    bounce: 0,
                    duration: 0.42,
                    delay: shouldReduceMotion ? 0 : idx * 0.06,
                  }}
                  className="p-4 rounded-xl bg-[#0C0E12] border border-white/[0.1] hover:border-white/[0.22] hover:bg-[#101319] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors"
                >
                  <div className="text-xs font-mono font-semibold text-[#FF5526] mb-1.5">
                    {item.label}
                  </div>
                  <div className="text-base font-headline font-bold text-[#F4F2ED] mb-1.5">
                    {item.headline}
                  </div>
                  <p className="text-xs sm:text-sm text-[#B2B6C2] leading-relaxed">
                    {item.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </SpotlightBezel>
    </ScrollDepthStage>
  );
}

const ProjectShowcase = React.memo(ProjectShowcaseBase);
export default ProjectShowcase;
