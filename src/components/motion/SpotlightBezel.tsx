import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface SpotlightBezelProps {
  children: React.ReactNode;
  className?: string;
  coreClassName?: string;
  id?: string;
  ariaLabel?: string;
}

/**
 * Machined Obsidian Double-Bezel container with cursor-following radial optical spotlight
 * on the chassis rim and inner core surface (zero React re-renders, cached DOMRect).
 */
export default function SpotlightBezel({
  children,
  className = '',
  coreClassName = '',
  id,
  ariaLabel,
}: SpotlightBezelProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const invalidate = () => {
      rectRef.current = null;
    };
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    return () => {
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('resize', invalidate);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerEnter = () => {
    if (outerRef.current) rectRef.current = outerRef.current.getBoundingClientRect();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType === 'touch' || !outerRef.current || !overlayRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const el = outerRef.current;
      const overlay = overlayRef.current;
      if (!el || !overlay) return;
      if (!rectRef.current) rectRef.current = el.getBoundingClientRect();
      const rect = rectRef.current;
      overlay.style.setProperty('--mx', `${clientX - rect.left}px`);
      overlay.style.setProperty('--my', `${clientY - rect.top}px`);
      overlay.style.opacity = '1';
    });
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    if (!overlayRef.current) return;
    overlayRef.current.style.opacity = '0';
  };

  return (
    <div
      ref={outerRef}
      id={id}
      aria-label={ariaLabel}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group/bezel relative bezel-shell-dark ${className}`}
    >
      {!shouldReduceMotion && (
        <div
          ref={overlayRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[1.5rem] opacity-0 transition-opacity duration-300"
          style={
            {
              '--mx': '50%',
              '--my': '0px',
              background:
                'radial-gradient(460px circle at var(--mx) var(--my), rgba(244, 242, 237, 0.085), transparent 65%)',
            } as React.CSSProperties
          }
        />
      )}

      <div className={`relative bezel-core-dark ${coreClassName}`}>
        {children}
      </div>
    </div>
  );
}
