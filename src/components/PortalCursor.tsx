import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { usePortal } from '../context/PortalContext';

/**
 * Custom 22px pointer ring + Wildline capsule-to-portal morph overlay.
 * Only rendered on pointer-fine desktop environments with reduced motion disabled.
 */
export default function PortalCursor() {
  const shouldReduceMotion = useReducedMotion();
  const { transition, portalProgressRef } = usePortal();
  const [pointerFine, setPointerFine] = useState(false);

  const ringRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const solarRef = useRef<HTMLDivElement>(null);

  const curPosRef = useRef({ x: -100, y: -100 });
  const targetPosRef = useRef({ x: -100, y: -100 });
  const visibleRef = useRef(false);
  const interactiveRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion) {
      setPointerFine(false);
      document.documentElement.classList.remove('portal-cursor-none');
      return;
    }

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => {
      setPointerFine(mq.matches);
      document.documentElement.classList.toggle('portal-cursor-none', mq.matches);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      document.documentElement.classList.remove('portal-cursor-none');
    };
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (!pointerFine || shouldReduceMotion) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetPosRef.current.x = e.clientX;
      targetPosRef.current.y = e.clientY;
      if (!visibleRef.current) {
        curPosRef.current.x = e.clientX;
        curPosRef.current.y = e.clientY;
        visibleRef.current = true;
      }
      const el = e.target as HTMLElement | null;
      interactiveRef.current = Boolean(el?.closest('a, button, [role="button"], input, textarea, [data-portal-disc="true"]'));
    };

    const onLeave = () => {
      visibleRef.current = false;
    };

    let rafId = 0;
    const renderLoop = () => {
      rafId = 0;
      const ring = ringRef.current;
      const fill = fillRef.current;
      const solar = solarRef.current;
      const state = portalProgressRef.current;
      let keepRunning = false;

      if (ring && fill) {
        if (transition.active) {
          keepRunning = true;
          const elapsed = state.elapsed;
          const capP = state.capsuleProgress;
          if (solar) {
            if (elapsed > 100 && elapsed < 640) {
              const sT = Math.min(1, (elapsed - 100) / 540);
              const solarScale = 0.25 + sT * 1.45;
              const solarOpacity = Math.sin(sT * Math.PI) * 0.72;
              solar.style.opacity = solarOpacity.toFixed(2);
              solar.style.borderColor = transition.targetAccent;
              solar.style.transform = `translate3d(${(state.originX - 56).toFixed(1)}px, ${(state.originY - 56).toFixed(1)}px, 0) scale(${solarScale.toFixed(3)})`;
            } else {
              solar.style.opacity = '0';
            }
          }
          if (elapsed < 280) {
            const startX = curPosRef.current.x > 0 ? curPosRef.current.x : window.innerWidth * 0.5;
            const startY = curPosRef.current.y > 0 ? curPosRef.current.y : window.innerHeight * 0.5;
            const px = startX + (state.originX - startX) * capP;
            const py = startY + (state.originY - startY) * capP;
            const height = 22 + 20 * Math.sin(Math.PI * capP);
            const fillOpacity = elapsed < 80 ? 0 : Math.min(1, (elapsed - 80) / 140);

            ring.style.opacity = '1';
            ring.style.width = '22px';
            ring.style.height = `${height.toFixed(1)}px`;
            ring.style.borderRadius = '999px';
            ring.style.borderColor = '#F4F2ED';
            ring.style.transform = `translate3d(${(px - 11).toFixed(1)}px, ${(py - height * 0.5).toFixed(1)}px, 0)`;

            fill.style.backgroundColor = transition.targetAccent;
            fill.style.opacity = fillOpacity.toFixed(2);
          } else {
            ring.style.opacity = '0';
          }
        } else if (visibleRef.current) {
          const dx = targetPosRef.current.x - curPosRef.current.x;
          const dy = targetPosRef.current.y - curPosRef.current.y;
          curPosRef.current.x += dx * 0.25;
          curPosRef.current.y += dy * 0.25;

          const size = interactiveRef.current ? 28 : 22;
          ring.style.opacity = '1';
          ring.style.width = `${size}px`;
          ring.style.height = `${size}px`;
          ring.style.borderRadius = '999px';
          ring.style.borderColor = interactiveRef.current ? '#FF5526' : 'rgba(244, 242, 237, 0.88)';
          ring.style.transform = `translate3d(${(curPosRef.current.x - size * 0.5).toFixed(1)}px, ${(curPosRef.current.y - size * 0.5).toFixed(1)}px, 0)`;

          fill.style.opacity = '0';
          if (solar) solar.style.opacity = '0';
          if (Math.hypot(dx, dy) > 0.35) {
            keepRunning = true;
          } else {
            curPosRef.current.x = targetPosRef.current.x;
            curPosRef.current.y = targetPosRef.current.y;
          }
        } else {
          ring.style.opacity = '0';
          if (solar) solar.style.opacity = '0';
        }
      }

      if (keepRunning) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    const wakeLoop = () => {
      if (!rafId) rafId = window.requestAnimationFrame(renderLoop);
    };

    const onMoveWake = (e: PointerEvent) => {
      onMove(e);
      wakeLoop();
    };

    const onLeaveWake = () => {
      onLeave();
      wakeLoop();
    };

    window.addEventListener('pointermove', onMoveWake, { passive: true });
    document.addEventListener('mouseleave', onLeaveWake);

    if (transition.active || visibleRef.current) wakeLoop();

    return () => {
      window.removeEventListener('pointermove', onMoveWake);
      document.removeEventListener('mouseleave', onLeaveWake);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pointerFine, portalProgressRef, shouldReduceMotion, transition.active, transition.targetAccent]);

  if (!pointerFine || shouldReduceMotion) return null;

  return (
    <>
      <div
        ref={solarRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[219] pointer-events-none w-[112px] h-[112px] rounded-full border-2 border-[#FF5526] opacity-0"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[220] pointer-events-none border-[1.5px] border-[#F4F2ED] opacity-0 transition-[border-color] duration-150"
        style={{ width: 22, height: 22 }}
      >
        <div
          ref={fillRef}
          className="absolute inset-[2px] rounded-full opacity-0"
        />
      </div>
    </>
  );
}
