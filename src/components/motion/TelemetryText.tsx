import { useEffect, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

interface CountUpProps {
  end: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
}

export function CountUp({
  end,
  decimals = 0,
  prefix = '',
  suffix = '',
  durationMs = 420,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const shouldReduceMotion = useReducedMotion();
  const hasAnimatedRef = useRef(false);

  const formatValue = (v: number) =>
    `${prefix}${decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString()}${suffix}`;

  useEffect(() => {
    if (shouldReduceMotion || !inView || hasAnimatedRef.current || !ref.current) return;
    hasAnimatedRef.current = true;

    let rafId = 0;
    const start = performance.now();
    const baseline = end * 0.85;
    const step = (now: number) => {
      if (!ref.current) return;
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      ref.current.textContent = formatValue(baseline + (end - baseline) * eased);
      if (p < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        ref.current.textContent = formatValue(end);
      }
    };
    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [durationMs, end, decimals, prefix, suffix, inView, shouldReduceMotion]);

  return (
    <span ref={ref} className="metric-nums">
      {formatValue(end)}
    </span>
  );
}

/**
 * Crisp telemetry kicker reveal without gibberish glyph artifacts during rapid scroll.
 */
export function TextScramble({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <motion.span
      initial={{ opacity: 0.72, y: 4 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {text}
    </motion.span>
  );
}
