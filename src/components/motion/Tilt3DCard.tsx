import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxDeg?: number;
  glare?: boolean;
  glareTone?: 'light' | 'dark';
}

/**
 * Hardware-accelerated 3D perspective card driven exclusively via Framer Motion values
 * with optional dynamic specular glare sweep (zero React state re-renders).
 */
export default function Tilt3DCard({
  children,
  className = '',
  maxDeg = 5,
  glare = true,
  glareTone = 'dark',
}: Tilt3DCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(hover: hover) and (pointer: fine)').matches : true,
  );
  const cardRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHover(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const gx = useMotionValue(0);
  const gy = useMotionValue(0);
  const gOpacity = useMotionValue(0);

  const sx = useSpring(px, { bounce: 0, duration: 0.35 });
  const sy = useSpring(py, { bounce: 0, duration: 0.35 });
  const sgx = useSpring(gx, { bounce: 0, duration: 0.3 });
  const sgy = useSpring(gy, { bounce: 0, duration: 0.3 });
  const sgOp = useSpring(gOpacity, { bounce: 0, duration: 0.25 });

  const rotateY = useTransform(sx, [-0.5, 0.5], [-maxDeg, maxDeg]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [maxDeg, -maxDeg]);

  useEffect(() => {
    const invalidate = () => {
      rectRef.current = null;
    };
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    return () => {
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('resize', invalidate);
    };
  }, []);

  const onPointerEnter = () => {
    if (cardRef.current) rectRef.current = cardRef.current.getBoundingClientRect();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType === 'touch' || !cardRef.current) return;
    if (!rectRef.current) rectRef.current = cardRef.current.getBoundingClientRect();
    const r = rectRef.current;
    if (!r.width || !r.height) return;
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    px.set(nx - 0.5);
    py.set(ny - 0.5);
    gx.set((nx - 0.5) * r.width * 0.55);
    gy.set((ny - 0.5) * r.height * 0.55);
    gOpacity.set(1);
  };

  const onPointerLeave = () => {
    rectRef.current = null;
    px.set(0);
    py.set(0);
    gx.set(0);
    gy.set(0);
    gOpacity.set(0);
  };

  if (shouldReduceMotion || !canHover) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <motion.div
        ref={cardRef}
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        style={{ rotateX, rotateY }}
        className={`relative h-full overflow-hidden rounded-[inherit] ${className}`}
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden="true"
            style={{
              opacity: sgOp,
              x: sgx,
              y: sgy,
              background:
                glareTone === 'dark'
                  ? 'radial-gradient(280px circle at center, rgba(244, 242, 237, 0.08), transparent 68%)'
                  : 'radial-gradient(280px circle at center, rgba(255, 255, 255, 0.36), transparent 65%)',
            }}
            className="pointer-events-none absolute -inset-16 rounded-[inherit] z-20"
          />
        )}
      </motion.div>
    </div>
  );
}
