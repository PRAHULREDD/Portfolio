import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import HeroSpatialScene from './three/HeroSpatialScene';
import MagneticWrap from './motion/MagneticWrap';
import SpotlightBezel from './motion/SpotlightBezel';
import { CountUp, TextScramble } from './motion/TelemetryText';
import { usePortal } from '../context/PortalContext';
import { PROJECT_METRICS } from '../data/projects';

interface BenchmarkSpec {
  index: string;
  metric: string;
  countVal?: number;
  countDecimals?: number;
  countSuffix?: string;
  fillPercent: number;
  title: string;
  detail: string;
  targetId: string;
}

const BENCHMARKS: BenchmarkSpec[] = [
  {
    index: '01',
    metric: PROJECT_METRICS.pipra.accuracy,
    fillPercent: 93,
    title: 'Face Recognition on RPi 5',
    detail: `${PROJECT_METRICS.pipra.stack} · ${PROJECT_METRICS.pipra.range} range`,
    targetId: 'edge-ai',
  },
  {
    index: '02',
    metric: PROJECT_METRICS.camai.meanDiffLabel,
    countVal: PROJECT_METRICS.camai.meanDiffKmh,
    countDecimals: 1,
    countSuffix: ' km/h',
    fillPercent: 90,
    title: 'CAMAI',
    detail: `${PROJECT_METRICS.camai.meanDiffPct} mean difference · ${PROJECT_METRICS.camai.vehicles} vehicles, ${PROJECT_METRICS.camai.clips}`,
    targetId: 'camai',
  },
  {
    index: '03',
    metric: PROJECT_METRICS.jobspark.precision,
    fillPercent: PROJECT_METRICS.jobspark.precisionVal,
    title: 'JobSpark AI',
    detail: `Precision · ${PROJECT_METRICS.jobspark.recall} recall · F1 ${PROJECT_METRICS.jobspark.f1} · one split`,
    targetId: 'jobspark',
  },
  {
    index: '04',
    metric: PROJECT_METRICS.tabml.cvRocAuc,
    fillPercent: 99,
    title: 'tabml',
    detail: `CV ROC-AUC · ${PROJECT_METRICS.tabml.dataset}`,
    targetId: 'tabml',
  },
];

const STACK_TICKER = [
  'Python',
  'FastAPI',
  'Three.js WebGL',
  'Scikit-learn',
  'PyTorch',
  'OpenCV',
  'SQLAlchemy 2 Async',
  'WebSockets',
  'Raspberry Pi 5',
  'ONNX Runtime',
  'Docker',
  'TypeScript',
];

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const enableStory = !shouldReduceMotion && isDesktop;
  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const smoothPtrX = useSpring(ptrX, { stiffness: 120, damping: 24, mass: 0.4 });
  const smoothPtrY = useSpring(ptrY, { stiffness: 120, damping: 24, mass: 0.4 });
  const line1ParallaxX = useTransform(smoothPtrX, (v) => (enableStory ? v * -14 : 0));
  const line2ParallaxX = useTransform(smoothPtrX, (v) => (enableStory ? v * 18 : 0));
  const headlineParallaxY = useTransform(smoothPtrY, (v) => (enableStory ? v * -6 : 0));

  useEffect(() => {
    if (!enableStory) {
      ptrX.set(0);
      ptrY.set(0);
      return;
    }
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      ptrX.set(nx);
      ptrY.set(ny);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [enableStory, ptrX, ptrY]);

  const { navigateToSection, stepPage } = usePortal();

  const scrollToTarget = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    navigateToSection(targetId);
  };

  return (
    <section
      id="home"
      className="relative bg-[#07080A] text-[#F4F2ED] border-b border-white/[0.08]"
    >
      {/* ═══ Floating Full-Page Sticky 3D Raspberry Pi 5 Stage (Desktop >=1024px only; never behind phone text) ═══ */}
      {isDesktop && (
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden z-0 -mb-[100svh] pointer-events-auto">
          <HeroSpatialScene />

          {/* Non-blocking Portal Focal Origin Anchor centered over floating RPi 5 core */}
          <div
            data-portal-disc="true"
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute right-[24%] top-[47%] w-16 h-16 -translate-x-1/2 -translate-y-1/2 rounded-full"
          />

          {/* Subtle Editorial Watermark Texture behind 3D Silicon */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-x-0 bottom-16 lg:bottom-20 z-0 flex justify-center overflow-hidden opacity-[0.035]"
          >
            <span className="font-headline font-bold text-[22vw] leading-none tracking-[-0.05em] text-[#F4F2ED] whitespace-nowrap">
              RPi 5 · BCM2712
            </span>
          </div>

          {/* Directional Legibility Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background:
                'linear-gradient(90deg, rgba(7, 8, 10, 0.90) 0%, rgba(7, 8, 10, 0.52) 44%, rgba(7, 8, 10, 0.06) 100%)',
            }}
          />
        </div>
      )}

      {/* ═══ Opening Hero Viewport Floating Over 3D RPi 5 Backdrop ═══ */}
      <div className="relative z-10 min-h-[100svh] w-full flex flex-col justify-between pointer-events-none">
        {/* Main Calm Negative-Space Hero Typography */}
        <div className="container-studio relative flex-1 min-h-0 flex flex-col justify-center pt-28 pb-8 sm:pt-32 sm:pb-10 lg:pt-24 lg:pb-6 pointer-events-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Hero Narrative Typography Column */}
            <div className="lg:col-span-6 relative">
              <div>
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.02, type: 'spring', bounce: 0, duration: 0.36 }}
                    className="chrome-translucent pointer-events-auto inline-flex items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#101319]/62 border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] mb-5 sm:mb-7 max-w-full"
                  >
                    <span className="inline-flex rounded-full h-1.5 w-1.5 bg-[#FF5526] shrink-0" aria-hidden="true" />
                    <TextScramble
                      text="AI/ML Engineer · CV · NLP · B.Tech 2027"
                      className="font-mono text-xs font-medium tracking-[0.02em] text-[#F4F2ED]/95 sm:whitespace-nowrap"
                    />
                  </motion.div>

                  {/* Monumental Hero Display Headline */}
                  <h1 className="font-headline font-bold tracking-[-0.04em] leading-[0.94] text-[2.75rem] sm:text-[4.25rem] xl:text-[5.15rem] text-[#F4F2ED] mb-5 sm:mb-7">
                    <motion.span
                      style={{ x: line1ParallaxX, y: headlineParallaxY }}
                      className="block overflow-hidden pb-1"
                    >
                      <motion.span
                        initial={shouldReduceMotion ? false : { y: '112%', rotate: 3.5, opacity: 0 }}
                        animate={{ y: '0%', rotate: 0, opacity: 1 }}
                        transition={{ delay: 0.04, duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
                        className="inline-block origin-bottom-left"
                      >
                        Intelligence
                      </motion.span>{' '}
                      <motion.span
                        initial={shouldReduceMotion ? false : { y: '112%', rotate: 3.5, opacity: 0 }}
                        animate={{ y: '0%', rotate: 0, opacity: 1 }}
                        transition={{ delay: 0.09, duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
                        className="inline-block origin-bottom-left font-editorial italic font-normal text-[#B2B6C2]"
                      >
                        at the
                      </motion.span>
                    </motion.span>{' '}
                    <motion.span
                      style={{ x: line2ParallaxX, y: headlineParallaxY }}
                      className="block overflow-hidden pb-1"
                    >
                      <motion.span
                        initial={shouldReduceMotion ? false : { y: '112%', rotate: 3.5, opacity: 0 }}
                        animate={{ y: '0%', rotate: 0, opacity: 1 }}
                        transition={{ delay: 0.14, duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                        className="inline-block origin-bottom-left text-[#F4F2ED]"
                      >
                        physical
                      </motion.span>{' '}
                      <motion.span
                        initial={shouldReduceMotion ? false : { y: '112%', rotate: 3.5, opacity: 0 }}
                        animate={{ y: '0%', rotate: 0, opacity: 1 }}
                        transition={{ delay: 0.19, duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                        className="inline-block origin-bottom-left text-[#F4F2ED]"
                      >
                        edge<span className="text-[#FF5526]">.</span>
                      </motion.span>
                    </motion.span>
                  </h1>

                  <motion.p
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.21, duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                    className="text-sm sm:text-lg text-[#B2B6C2] leading-relaxed max-w-xl mb-6 sm:mb-8"
                  >
                    <strong className="text-[#F4F2ED] font-semibold">P. Rahul Reddy</strong> — I build ML, computer vision and NLP systems. Looking for full-time AI/ML, computer vision and NLP roles.
                  </motion.p>

                  {/* Primary & Secondary Magnetic Pill Actions */}
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.25, type: 'spring', bounce: 0, duration: 0.38 }}
                    className="pointer-events-auto flex flex-wrap items-center gap-3 sm:gap-4 mb-6 sm:mb-8"
                  >
                    <MagneticWrap strength={0.2}>
                      <a
                        href="#projects"
                        onClick={(e) => scrollToTarget(e, 'projects')}
                        className="chamber-btn-primary group pl-6 pr-2.5 py-2.5"
                      >
                        <span>View projects</span>
                        <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </a>
                    </MagneticWrap>
                    <MagneticWrap strength={0.14}>
                      <a
                        href={`${import.meta.env.BASE_URL}resume/Rahul_Reddy_Resume.pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chamber-btn-secondary group px-6 py-2.5 min-h-[52px]"
                      >
                        <span>Resume</span>
                        <ArrowUpRight className="w-4 h-4 text-[#FF5526] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                      </a>
                    </MagneticWrap>
                  </motion.div>

                  {/* Direct Channel Links + Academic Anchor */}
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.28, duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-auto flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-[#848A99]"
                  >
                    <a
                      href="https://github.com/PRAHULREDD"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 py-1.5 min-h-[44px] text-[#B2B6C2] hover:text-[#FF5526] active:scale-[0.96] transition-[color,transform] duration-100 font-medium"
                      aria-label="GitHub Profile"
                    >
                      <Github className="w-4 h-4" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                    <a
                      href="https://linkedin.com/in/rahulreddypulicharla"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 py-1.5 min-h-[44px] text-[#B2B6C2] hover:text-[#FF5526] active:scale-[0.96] transition-[color,transform] duration-100 font-medium"
                      aria-label="LinkedIn Profile"
                    >
                      <Linkedin className="w-4 h-4" aria-hidden="true" />
                      <span>LinkedIn</span>
                    </a>
                    <a
                      href="mailto:rahulreddyp24@gmail.com"
                      className="inline-flex items-center gap-1.5 py-1.5 min-h-[44px] text-[#B2B6C2] hover:text-[#FF5526] active:scale-[0.96] transition-[color,transform] duration-100 font-medium"
                      aria-label="Email Contact"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      <span>Email</span>
                    </a>
                    <span className="hidden sm:inline text-white/20" aria-hidden="true">|</span>
                    <span className="text-[#B2B6C2]">Chennai, IN · B.Tech AI &amp; DS (8.5 CGPA)</span>
                  </motion.div>

                  {/* Isolated Mobile/Tablet 3D RPi 5 Stage (keeps text fully readable on <1024px) */}
                  {!isDesktop && (
                    <div className="pointer-events-auto mt-6 rounded-2xl overflow-hidden bg-[#0C0E12] border border-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                      <div className="relative h-[220px] sm:h-[260px] w-full">
                        <HeroSpatialScene />
                      </div>
                      <div className="px-4 py-2 bg-[#101319] border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#848A99]">
                        <span className="text-[#F4F2ED] font-medium">Interactive 3D RPi 5</span>
                        <span>Drag to orbit</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
          </div>
        </div>

        {/* Clean Portal Entry & Overview Rail */}
        <div className="chrome-translucent relative z-10 shrink-0 border-t border-white/[0.12] bg-[#07080A]/62 min-h-12 py-1.5 flex items-center pointer-events-auto">
          <div className="container-studio flex items-center justify-between gap-3 text-xs font-mono text-[#B2B6C2]">
            <span className="hidden lg:inline">Illustration · Interactive 3D RPi 5 · Drag or use arrow keys to orbit</span>

            <button
              type="button"
              onClick={() => stepPage(1)}
              aria-label="Enter Systems portal"
              title="Portal to Systems (or scroll past metrics)"
              className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[36px] whitespace-nowrap text-[#F4F2ED] hover:text-[#FF5526] active:scale-[0.94] transition-[color,transform] duration-150 cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="w-[18px] h-[28px] rounded-full border-[1.5px] border-current flex justify-center pt-1.5 shrink-0"
              >
                <span className="w-[2px] h-[5px] rounded-full bg-[#FF5526]" />
              </span>
              <span className="text-xs font-mono font-medium">Enter Portal</span>
            </button>

            <a
              href="#overview-bento"
              onClick={(e) => scrollToTarget(e, 'overview-bento')}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] whitespace-nowrap text-[#F4F2ED] hover:text-[#FF5526] active:scale-[0.96] transition-[color,transform] duration-100 font-medium"
            >
              <span>Metrics &amp; Systems</span>
              <ArrowDown className="w-3.5 h-3.5 text-[#FF5526] shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

  {/* ═══ Asymmetric Weighted Frosted Bento Showcase Grid (floating over live 3D stage) ═══ */}
  <div id="overview-bento" className="relative z-10 border-t border-white/[0.08] bg-gradient-to-b from-[#07080A]/35 via-[#07080A]/75 to-[#07080A]/92 py-14 sm:py-16 pointer-events-none">
    <div className="container-studio pointer-events-auto">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        {/* Bento Lead Tile (01 JobSpark AI — Wider Focal Metric Card) */}
        <motion.a
          href={`#${BENCHMARKS[0].targetId}`}
          onClick={(e) => scrollToTarget(e, BENCHMARKS[0].targetId)}
          initial={shouldReduceMotion ? false : { opacity: 0.15, y: 26, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          whileHover={shouldReduceMotion ? undefined : { y: -3 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
          transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
          className="md:col-span-6 lg:col-span-5 block group"
        >
          <SpotlightBezel className="h-full" coreClassName="h-full p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between text-xs font-mono text-[#B2B6C2]">
              <span className="inline-flex items-center gap-2 text-[#FF5526] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF5526]" aria-hidden="true" />
                <span>{BENCHMARKS[0].index} · Face Recognition</span>
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#161A22] border border-white/[0.1] text-[#F4F2ED]">
                Pipra Solutions
              </span>
            </div>
            <div>
              <div className="font-headline font-bold text-4xl sm:text-5xl text-[#F4F2ED] group-hover:text-[#FF5526] transition-colors metric-nums tracking-tight">
                {BENCHMARKS[0].metric}
              </div>
              <div className="text-lg font-headline font-bold text-[#F4F2ED] mt-2">
                {BENCHMARKS[0].title}
              </div>
              <div className="text-xs font-mono text-[#B2B6C2] mt-1">
                {BENCHMARKS[0].detail}
              </div>
            </div>
            <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#848A99]">
              <span>Internship work · RPi 5</span>
              <ArrowRight className="w-4 h-4 text-[#FF5526] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
          </SpotlightBezel>
        </motion.a>

        {/* Bento Hardware Tile (02 RPi 5 Edge Computer Vision Rig) */}
        <motion.a
          href={`#${BENCHMARKS[1].targetId}`}
          onClick={(e) => scrollToTarget(e, BENCHMARKS[1].targetId)}
          initial={shouldReduceMotion ? false : { opacity: 0.15, y: 26, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          whileHover={shouldReduceMotion ? undefined : { y: -3 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
          transition={{ type: 'spring', bounce: 0, duration: 0.45, delay: shouldReduceMotion ? 0 : 0.06 }}
          className="md:col-span-6 lg:col-span-4 block group"
        >
          <SpotlightBezel className="h-full" coreClassName="h-full p-6 sm:p-7 flex flex-col justify-between gap-6 bg-[#0C0E12]">
            <div className="flex items-center justify-between text-xs font-mono text-[#B2B6C2]">
              <span className="inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF5526]" aria-hidden="true" />
                <span>{BENCHMARKS[1].index} · Vehicle Speed</span>
              </span>
              <ArrowRight className="w-4 h-4 text-[#848A99] group-hover:text-[#FF5526] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-headline font-bold text-3xl sm:text-4xl text-[#F4F2ED] group-hover:text-[#FF5526] transition-colors metric-nums tracking-tight">
                <CountUp
                  end={BENCHMARKS[1].countVal ?? PROJECT_METRICS.camai.meanDiffKmh}
                  decimals={BENCHMARKS[1].countDecimals ?? 1}
                  suffix={BENCHMARKS[1].countSuffix ?? ' km/h'}
                />
              </div>
              <div className="text-base font-headline font-bold text-[#F4F2ED] mt-2">
                {BENCHMARKS[1].title}
              </div>
              <div className="text-xs font-mono text-[#B2B6C2] mt-1">
                {BENCHMARKS[1].detail}
              </div>
            </div>
            <div className="pt-4 border-t border-white/[0.08] flex flex-wrap gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-md bg-[#161A22] border border-white/[0.09] text-[#F4F2ED]">YOLO + ByteTrack</span>
              <span className="px-2.5 py-1 rounded-md bg-[#161A22] border border-white/[0.09] text-[#B2B6C2]">6 Vehicles · 1 Clip</span>
            </div>
          </SpotlightBezel>
        </motion.a>

        {/* Bento Stacked Right Column (03 SCOS + 04 Industry Roles) */}
        <div className="md:col-span-12 lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
          {BENCHMARKS.slice(2).map((item, bIdx) => (
            <motion.a
              key={item.targetId}
              href={`#${item.targetId}`}
              onClick={(e) => scrollToTarget(e, item.targetId)}
              initial={shouldReduceMotion ? false : { opacity: 0.15, y: 22, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 'some' }}
              whileHover={shouldReduceMotion ? undefined : { y: -2 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.42, delay: shouldReduceMotion ? 0 : 0.12 + bIdx * 0.06 }}
              className="group block rounded-2xl p-5 bg-[#101319] border border-white/[0.12] hover:border-[#FF5526]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] flex flex-col justify-between gap-2 transition-colors"
            >
              <div className="flex items-center justify-between text-xs font-mono text-[#848A99]">
                <span>{item.index}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#848A99] group-hover:text-[#FF5526] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
              <div>
                <div className="font-headline font-bold text-2xl text-[#F4F2ED] group-hover:text-[#FF5526] transition-colors tracking-tight">
                  {item.metric}
                </div>
                <div className="text-sm font-semibold text-[#F4F2ED] mt-0.5">
                  {item.title}
                </div>
                <div className="text-xs font-mono text-[#B2B6C2] mt-0.5 leading-relaxed">
                  {item.detail}
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </div>
  </div>

  {/* Clean Static Engineering Stack Strip (fixed single-line height prevents font-load CLS) */}
  <div className="border-t border-white/[0.08] bg-[#0C0E12] h-11 flex items-center overflow-hidden">
    <div className="container-studio flex items-center justify-between gap-x-5 text-xs font-mono text-[#B2B6C2] whitespace-nowrap overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {STACK_TICKER.map((tech) => (
        <span key={tech} className="inline-flex items-center gap-2 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF5526]" aria-hidden="true" />
          <span>{tech}</span>
        </span>
      ))}
    </div>
  </div>
</section>
  );
}
