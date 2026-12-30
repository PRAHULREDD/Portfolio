import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export default function ScrollToTop() {
  const { activeIndex, scrollProgressPct, scrollHostToTop } = usePortal();
  const isVisible = activeIndex > 0 || scrollProgressPct > 8;
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.94 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.15 }
              : { type: 'spring', bounce: 0, duration: 0.28 }
          }
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 sm:bottom-7 sm:right-7 z-[90]"
        >
          <button
            type="button"
            onClick={scrollHostToTop}
            className="chrome-translucent w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#101319]/64 text-[#F4F2ED] border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_28px_rgba(0,0,0,0.7)] flex items-center justify-center hover:bg-[#D93814] hover:border-[#FF5526] hover:text-white active:scale-[0.94] transition-[background-color,border-color,transform] duration-150 cursor-pointer"
            aria-label="Scroll to top or return to Hero"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
