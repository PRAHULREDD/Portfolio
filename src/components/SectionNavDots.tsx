import { motion, useReducedMotion } from 'motion/react';
import { PORTAL_PAGES, usePortal } from '../context/PortalContext';

export default function SectionNavDots() {
  const { activeIndex, navigateToPage } = usePortal();
  const shouldReduceMotion = useReducedMotion();

  const progressScaleY = (activeIndex + 1) / PORTAL_PAGES.length;

  return (
    <nav
      aria-label="Chapter telemetry bar"
      className="chrome-translucent fixed right-3 top-1/2 -translate-y-1/2 z-[48] hidden 2xl:flex items-center gap-1.5 py-2.5 px-1.5 rounded-xl bg-[#0C0E12]/62 border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.26),0_18px_40px_rgba(0,0,0,0.75)]"
    >
      {/* Vertical Progress Track */}
      <div
        aria-hidden="true"
        className="w-[3px] self-stretch rounded-full bg-white/[0.12] overflow-hidden relative my-1"
      >
        {shouldReduceMotion ? (
          <div className="w-full h-full bg-[#D93814] origin-top" style={{ transform: `scaleY(${progressScaleY})` }} />
        ) : (
          <motion.div
            animate={{ scaleY: progressScaleY }}
            transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
            className="w-full h-full bg-[#D93814] origin-top"
          />
        )}
      </div>

      {/* Clickable Portal Chapter Ticks */}
      <div className="flex flex-col items-center gap-0.5">
        {PORTAL_PAGES.map((section, idx) => {
          const isActive = activeIndex === idx;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => navigateToPage(idx)}
              aria-label={`Jump to ${section.label}`}
              aria-current={isActive ? 'location' : undefined}
              className="group relative flex items-center justify-center w-6 h-6 rounded active:scale-[0.94] transition-transform duration-100 cursor-pointer"
            >
              <span className="absolute right-8 px-2.5 py-1 rounded-lg bg-[#0C0E12] border border-white/[0.12] text-xs font-mono text-[#F4F2ED] font-medium whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-[opacity,transform] duration-150 pointer-events-none shadow-lg">
                <span className="text-[#FF5526] mr-1.5">{section.code}</span>
                {section.label}
              </span>

              {isActive && (
                <motion.span
                  layoutId={shouldReduceMotion ? undefined : 'chapterRailIndicator'}
                  className="absolute inset-0.5 rounded bg-[#161A22] border border-[#D93814]"
                  transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                  aria-hidden="true"
                />
              )}

              <span
                aria-hidden="true"
                className={`relative z-10 w-2 h-2 rounded-full transition-[transform,background-color] duration-150 ${
                  isActive
                    ? 'scale-100 bg-[#FF5526]'
                    : 'scale-75 bg-[#848A99] group-hover:bg-[#F4F2ED]'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
