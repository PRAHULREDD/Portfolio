import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export interface PortalPageMeta {
  id: string;
  code: string;
  label: string;
  accent: string;
  matchIds: readonly string[];
}

export const PORTAL_PAGES: readonly PortalPageMeta[] = [
  { id: 'home', code: '00', label: 'Overview', accent: '#FF5526', matchIds: ['home', 'overview-bento'] },
  {
    id: 'projects',
    code: '01',
    label: 'Systems',
    accent: '#FF5526',
    matchIds: ['projects', 'camai', 'tabml', 'jobspark', 'edge-ai', 'scos', 'recsys'],
  },
  { id: 'experience', code: '02', label: 'Experience', accent: '#E8B86D', matchIds: ['experience', 'pipra-experience'] },
  { id: 'skills', code: '03', label: 'Capabilities', accent: '#F4F2ED', matchIds: ['skills'] },
  { id: 'about', code: '04', label: 'Monograph', accent: '#B2B6C2', matchIds: ['about'] },
  { id: 'education', code: '05', label: 'Credentials', accent: '#FF5526', matchIds: ['education', 'hackathons'] },
  { id: 'contact', code: '06', label: 'Contact', accent: '#FF5526', matchIds: ['contact'] },
] as const;

export interface PortalTransitionState {
  active: boolean;
  fromIndex: number;
  toIndex: number;
  originX: number;
  originY: number;
  targetAccent: string;
}

interface PortalContextValue {
  activeIndex: number;
  activeSectionId: string;
  scrollProgressPct: number;
  transition: PortalTransitionState;
  modalBlocked: boolean;
  setModalBlocked: (blocked: boolean) => void;
  navigateToPage: (index: number, anchorId?: string) => void;
  navigateToSection: (sectionId: string) => void;
  stepPage: (delta: 1 | -1) => void;
  registerScrollHost: (index: number, el: HTMLDivElement | null) => void;
  notifyHostScroll: (index: number) => void;
  scrollHostToTop: () => void;
  portalProgressRef: React.MutableRefObject<{
    u: number;
    capsuleProgress: number;
    elapsed: number;
    fromIndex: number;
    toIndex: number;
    originX: number;
    originY: number;
  }>;
  slideFrameRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  slideInnerRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

const PortalScrollContainerContext = createContext<{
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  isActivePage: boolean;
} | null>(null);

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}

export function usePortalPage() {
  return useContext(PortalScrollContainerContext);
}

// Wildline exact bezier evaluator via Newton-Raphson solver
function solveCubicBezier(p1x: number, p1y: number, p2x: number, p2y: number) {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-4) break;
      const d = sampleDX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return Math.max(0, Math.min(1, sampleY(t)));
  };
}

const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeCircleOpen = solveCubicBezier(0.6, 0, 0.18, 1);
const easeOutgoingFly = solveCubicBezier(0.5, 0, 0.25, 1);

export function findPageIndexForSection(sectionId: string): number {
  const clean = sectionId.replace('#', '');
  const idx = PORTAL_PAGES.findIndex((p) => p.matchIds.includes(clean) || p.id === clean);
  return idx >= 0 ? idx : 0;
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState('home');
  const [scrollProgressPct, setScrollProgressPct] = useState(0);
  const [modalBlocked, setModalBlocked] = useState(false);

  const [transition, setTransition] = useState<PortalTransitionState>({
    active: false,
    fromIndex: 0,
    toIndex: 0,
    originX: 0,
    originY: 0,
    targetAccent: '#FF5526',
  });

  const activeIndexRef = useRef(0);
  const transitioningRef = useRef(false);
  const scrollHostsRef = useRef<(HTMLDivElement | null)[]>([]);
  const slideFrameRefs = useRef<(HTMLElement | null)[]>([]);
  const slideInnerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef(0);
  const finishTimerRef = useRef(0);

  const portalProgressRef = useRef({
    u: 0,
    capsuleProgress: 0,
    elapsed: 0,
    fromIndex: 0,
    toIndex: 0,
    originX: 0,
    originY: 0,
  });

  const computeOriginPoint = useCallback((fromIdx: number): { x: number; y: number } => {
    const w = window.innerWidth || 1440;
    const h = window.innerHeight || 900;
    const frameEl = slideFrameRefs.current[fromIdx];
    if (frameEl) {
      const discEl = frameEl.querySelector('[data-portal-disc="true"]') as HTMLElement | null;
      if (discEl) {
        const rect = discEl.getBoundingClientRect();
        if (rect.width > 0 && rect.bottom > 40 && rect.top < h - 40) {
          return {
            x: rect.left + rect.width * 0.5,
            y: rect.top + rect.height * 0.5,
          };
        }
      }
    }
    // Fallback centered focal disc aligned with RPi 5 / solar center
    if (fromIdx === 0 && w >= 1024) {
      return { x: w * 0.69, y: h * 0.41 };
    }
    return { x: w * 0.5, y: h * 0.45 };
  }, []);

  const notifyHostScroll = useCallback((index: number) => {
    if (index !== activeIndexRef.current) return;
    const host = scrollHostsRef.current[index];
    if (!host) return;
    const maxHostScroll = Math.max(1, host.scrollHeight - host.clientHeight);
    const localFrac = host.scrollHeight <= host.clientHeight + 4 ? 0 : Math.min(1, Math.max(0, host.scrollTop / maxHostScroll));
    const totalPct = Math.round(((index + localFrac) / PORTAL_PAGES.length) * 100);
    setScrollProgressPct(Math.min(100, Math.max(0, totalPct)));

    // Resolve closest sub-section inside current portal world
    const pageMeta = PORTAL_PAGES[index];
    if (!pageMeta) return;
    const probeY = window.innerHeight * 0.36;
    let resolved = pageMeta.id;
    for (const candidate of pageMeta.matchIds) {
      const el = document.getElementById(candidate);
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.top <= probeY) resolved = candidate;
      }
    }
    setActiveSectionId((prev) => (prev === resolved ? prev : resolved));
  }, []);

  const registerScrollHost = useCallback((index: number, el: HTMLDivElement | null) => {
    scrollHostsRef.current[index] = el;
  }, []);

  const getOffsetTopWithin = (el: HTMLElement, host: HTMLElement) => {
    let top = 0;
    let cur: HTMLElement | null = el;
    while (cur && cur !== host) {
      top += cur.offsetTop;
      cur = cur.offsetParent as HTMLElement | null;
    }
    if (cur === host) return top;
    return host.scrollTop + (el.getBoundingClientRect().top - host.getBoundingClientRect().top);
  };

  const scrollTargetWithinHost = useCallback((pageIdx: number, anchorId?: string) => {
    const host = scrollHostsRef.current[pageIdx];
    if (!host) return;
    if (!anchorId || anchorId === PORTAL_PAGES[pageIdx]?.id) {
      host.scrollTop = 0;
      return;
    }
    const el = document.getElementById(anchorId);
    if (el) {
      const targetTop = getOffsetTopWithin(el, host) - 96;
      host.scrollTop = Math.max(0, targetTop);
    }
  }, []);

  const clearPortalStyles = useCallback((idx: number) => {
    const frame = slideFrameRefs.current[idx];
    const inner = slideInnerRefs.current[idx];
    if (frame) {
      frame.style.clipPath = '';
      frame.style.zIndex = '';
      frame.style.opacity = '';
    }
    if (inner) {
      inner.style.transform = '';
      inner.style.transformOrigin = '';
    }
  }, []);

  const navigateToPage = useCallback(
    (targetIdx: number, anchorId?: string) => {
      const clampedIdx = ((targetIdx % PORTAL_PAGES.length) + PORTAL_PAGES.length) % PORTAL_PAGES.length;
      const fromIdx = activeIndexRef.current;

      if (fromIdx === clampedIdx) {
        const host = scrollHostsRef.current[clampedIdx];
        if (host) {
          if (!anchorId || anchorId === PORTAL_PAGES[clampedIdx]?.id) {
            host.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
          } else {
            const el = document.getElementById(anchorId);
            if (el) {
              const hostRect = host.getBoundingClientRect();
              const elRect = el.getBoundingClientRect();
              const topPos = host.scrollTop + (elRect.top - hostRect.top) - 88;
              host.scrollTo({
                top: Math.max(0, topPos),
                behavior: shouldReduceMotion ? 'auto' : 'smooth',
              });
            }
          }
        }
        return;
      }

      if (transitioningRef.current) return;

      // Instant accessible transition under reduced motion
      if (shouldReduceMotion) {
        scrollTargetWithinHost(clampedIdx, anchorId);
        activeIndexRef.current = clampedIdx;
        setActiveIndex(clampedIdx);
        setActiveSectionId(anchorId || PORTAL_PAGES[clampedIdx].id);
        notifyHostScroll(clampedIdx);
        return;
      }

      const origin = computeOriginPoint(fromIdx);
      const targetAccent = PORTAL_PAGES[clampedIdx].accent;
      transitioningRef.current = true;

      // Pre-align incoming page scroll position & sync navigation indicators immediately
      scrollTargetWithinHost(clampedIdx, anchorId);
      activeIndexRef.current = clampedIdx;
      setActiveIndex(clampedIdx);
      setActiveSectionId(anchorId || PORTAL_PAGES[clampedIdx].id);
      notifyHostScroll(clampedIdx);

      portalProgressRef.current = {
        u: 0,
        capsuleProgress: 0,
        elapsed: 0,
        fromIndex: fromIdx,
        toIndex: clampedIdx,
        originX: origin.x,
        originY: origin.y,
      };

      setTransition({
        active: true,
        fromIndex: fromIdx,
        toIndex: clampedIdx,
        originX: origin.x,
        originY: origin.y,
        targetAccent,
      });

      const outFrame = slideFrameRefs.current[fromIdx];
      const outInner = slideInnerRefs.current[fromIdx];
      const inFrame = slideFrameRefs.current[clampedIdx];
      const inInner = slideInnerRefs.current[clampedIdx];

      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      const maxCorner = Math.max(
        Math.hypot(origin.x, origin.y),
        Math.hypot(vw - origin.x, origin.y),
        Math.hypot(origin.x, vh - origin.y),
        Math.hypot(vw - origin.x, vh - origin.y),
      );
      const maxR = maxCorner * 1.03;
      const minR = 14;

      if (outFrame) {
        outFrame.style.visibility = 'visible';
        outFrame.style.zIndex = '10';
        outFrame.style.clipPath = 'none';
      }
      if (inFrame) {
        inFrame.style.visibility = 'visible';
        inFrame.style.zIndex = '12';
        inFrame.style.clipPath = `circle(0px at ${origin.x}px ${origin.y}px)`;
      }
      if (outInner) {
        outInner.style.transformOrigin = `${origin.x}px ${origin.y}px`;
      }
      if (inInner) {
        inInner.style.transformOrigin = `${origin.x}px ${origin.y}px`;
        inInner.style.transform = 'scale(0.46)';
      }

      const startTime = performance.now();
      const TOTAL_MS = 1140;
      const CAPSULE_MS = 260;
      const CIRCLE_MS = 880;
      let settled = false;

      const finishTransition = () => {
        if (settled) return;
        settled = true;
        if (rafRef.current) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
        if (finishTimerRef.current) {
          window.clearTimeout(finishTimerRef.current);
          finishTimerRef.current = 0;
        }
        transitioningRef.current = false;
        clearPortalStyles(fromIdx);
        clearPortalStyles(clampedIdx);
        if (outFrame && fromIdx !== clampedIdx) {
          outFrame.style.visibility = 'hidden';
        }
        setTransition((prev) => ({ ...prev, active: false }));
        notifyHostScroll(clampedIdx);
      };

      const step = () => {
        if (settled) return;
        const elapsed = performance.now() - startTime;
        const capP = Math.min(1, elapsed / CAPSULE_MS);
        const u = Math.min(1, Math.max(0, (elapsed - CAPSULE_MS) / CIRCLE_MS));
        const outP = Math.min(1, Math.max(0, (elapsed - 220) / (TOTAL_MS - 220)));

        portalProgressRef.current.elapsed = elapsed;
        portalProgressRef.current.capsuleProgress = easeInOutCubic(capP);
        portalProgressRef.current.u = u;

        // Phase 2: Outgoing scale past camera (1.0 -> 1.58) + smooth early opacity fade
        if (outInner && outP > 0) {
          const easedOut = easeOutgoingFly(outP);
          const outScale = 1 + easedOut * 0.58;
          outInner.style.transform = `scale(${outScale.toFixed(4)})`;
          if (outFrame) {
            outFrame.style.opacity = outP > 0.35 ? String(Math.max(0, 1 - (outP - 0.35) / 0.65)) : '1';
          }
        }

        // Phase 2: Incoming portal aperture circle expansion + settle scale (0.52 -> 1.0)
        if (elapsed >= CAPSULE_MS) {
          const circleEased = easeCircleOpen(u);
          const r = minR + circleEased * (maxR - minR);
          if (inFrame) {
            inFrame.style.clipPath = `circle(${r.toFixed(1)}px at ${origin.x}px ${origin.y}px)`;
          }
          if (inInner) {
            const settleT = Math.min(1, u / 0.62);
            const inScale = 0.52 + easeOutCubic(settleT) * 0.48;
            inInner.style.transform = `scale(${inScale.toFixed(4)})`;
          }
        }

        if (elapsed < TOTAL_MS) {
          rafRef.current = window.requestAnimationFrame(step);
          return;
        }

        finishTransition();
      };

      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
      rafRef.current = window.requestAnimationFrame(step);
      finishTimerRef.current = window.setTimeout(finishTransition, TOTAL_MS + 90);
    },
    [clearPortalStyles, computeOriginPoint, notifyHostScroll, scrollTargetWithinHost, shouldReduceMotion],
  );

  const stepPage = useCallback(
    (delta: 1 | -1) => {
      const cur = activeIndexRef.current;
      if (delta === -1 && cur === 0) return;
      const next = (cur + delta + PORTAL_PAGES.length) % PORTAL_PAGES.length;
      navigateToPage(next);
    },
    [navigateToPage],
  );

  const navigateToSection = useCallback(
    (sectionId: string) => {
      const clean = sectionId.replace('#', '');
      const idx = findPageIndexForSection(clean);
      navigateToPage(idx, clean);
    },
    [navigateToPage],
  );

  const scrollHostToTop = useCallback(() => {
    const cur = activeIndexRef.current;
    const host = scrollHostsRef.current[cur];
    if (host && host.scrollTop > 120) {
      host.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      return;
    }
    navigateToPage(0, 'home');
  }, [navigateToPage, shouldReduceMotion]);

  // Global Keyboard Navigation (ArrowUp/Down/Left/Right, PageUp/Down, Space at boundary)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalBlocked || transitioningRef.current) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName?.toLowerCase();
      if (
        el?.isContentEditable ||
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        el?.getAttribute('role') === 'img' ||
        el?.closest('[role="dialog"]')
      ) {
        return;
      }

      const cur = activeIndexRef.current;
      const host = scrollHostsRef.current[cur];
      const atTop = !host || host.scrollTop <= 6;
      const atBottom = !host || host.scrollTop + host.clientHeight >= host.scrollHeight - 6;

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === 'ArrowDown' && atBottom) || (e.key === ' ' && atBottom)) {
        e.preventDefault();
        stepPage(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === 'ArrowUp' && atTop)) {
        if (cur > 0) {
          e.preventDefault();
          stepPage(-1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalBlocked, stepPage]);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    };
  }, []);

  const value = useMemo<PortalContextValue>(
    () => ({
      activeIndex,
      activeSectionId,
      scrollProgressPct,
      transition,
      modalBlocked,
      setModalBlocked,
      navigateToPage,
      navigateToSection,
      stepPage,
      registerScrollHost,
      notifyHostScroll,
      scrollHostToTop,
      portalProgressRef,
      slideFrameRefs,
      slideInnerRefs,
    }),
    [
      activeIndex,
      activeSectionId,
      scrollProgressPct,
      transition,
      modalBlocked,
      navigateToPage,
      navigateToSection,
      stepPage,
      registerScrollHost,
      notifyHostScroll,
      scrollHostToTop,
    ],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export { PortalScrollContainerContext };
