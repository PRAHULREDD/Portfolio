import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { usePortalPage } from '../../context/PortalContext';

interface RevealProps {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  delay?: number;
  duration?: number;
  className?: string;
  distance?: number;
  scale?: number;
  once?: boolean;
}

export default function Reveal({
  children,
  direction = 'up',
  delay = 0,
  className = '',
  distance = 26,
  scale = 0.94,
  once = true,
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <motion.div
        initial={{ opacity: 0.65 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once, amount: 'some' }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  const getInitialPosition = () => {
    switch (direction) {
      case 'up':
        return { y: distance, x: 0 };
      case 'down':
        return { y: -distance, x: 0 };
      case 'left':
        return { x: distance, y: 0 };
      case 'right':
        return { x: -distance, y: 0 };
      case 'none':
        return { x: 0, y: 0 };
      default:
        return { y: distance, x: 0 };
    }
  };

  const initialPos = getInitialPosition();

  return (
    <motion.div
      initial={{
        opacity: 0.1,
        ...initialPos,
        scale,
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      }}
      viewport={{ once, amount: 'some' }}
      transition={{
        type: 'spring',
        bounce: 0,
        duration: 0.52,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Masked display headline sweep unifying downstream section entrances with the Hero typography motion.
 */
export function MaskedHeading({
  children,
  className = '',
  delay = 0.04,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }
  return (
    <div className={`overflow-hidden pb-1 ${className}`}>
      <motion.div
        initial={{ y: '88%', opacity: 0.15 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ type: 'spring', bounce: 0, duration: 0.58, delay }}
      >
        {children}
      </motion.div>
    </div>
  );
}

function ScrollDepthStageAnimated({
  id,
  children,
  className = '',
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const portalPage = usePortalPage();
  const { scrollYProgress } = useScroll({
    container: portalPage?.scrollContainerRef,
    target: containerRef,
    offset: ['start 99%', 'start 84%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 28,
    mass: 0.55,
  });
  const scale = useTransform(smoothProgress, [0, 1], [0.92, 1]);
  const y = useTransform(smoothProgress, [0, 1], [40, 0]);
  const opacity = useTransform(smoothProgress, [0, 1], [0.68, 1]);

  return (
    <div id={id} ref={containerRef} className={className}>
      <motion.div style={{ scale, y, opacity }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked spatial depth stage (1:1 fluid spring glide locked to entry band).
 */
export function ScrollDepthStage({
  id,
  children,
  className = '',
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  if (shouldReduceMotion) {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    );
  }
  return (
    <ScrollDepthStageAnimated id={id} className={className}>
      {children}
    </ScrollDepthStageAnimated>
  );
}

/**
 * Scroll-drawn ember-to-hairline architectural section divider (compositor scaleX only).
 */
export function SectionRule({ className = '' }: { className?: string }) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={`h-px w-full bg-white/[0.08] ${className}`} aria-hidden="true" />;
  }

  return (
    <div className={`h-px w-full bg-white/[0.05] overflow-hidden ${className}`} aria-hidden="true">
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
        className="h-full w-full bg-gradient-to-r from-[#FF5526]/75 via-white/[0.2] to-white/[0.06] origin-left"
      />
    </div>
  );
}
