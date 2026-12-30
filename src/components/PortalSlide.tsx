import React, { useEffect, useMemo, useRef } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { PORTAL_PAGES, PortalScrollContainerContext, usePortal } from '../context/PortalContext';

interface PortalSlideProps {
  index: number;
  children: React.ReactNode;
}

/**
 * Full-screen Portal Slide hosting an independently scrollable portfolio world.
 * Scrolling past top/bottom edges launches the Wildline circular Portal transition.
 */
export default function PortalSlide({ index, children }: PortalSlideProps) {
  const {
    activeIndex,
    transition,
    modalBlocked,
    stepPage,
    navigateToPage,
    registerScrollHost,
    notifyHostScroll,
    slideFrameRefs,
    slideInnerRefs,
  } = usePortal();

  const scrollHostRef = useRef<HTMLDivElement>(null);
  const wheelAccumRef = useRef(0);
  const wheelResetTimerRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const isActive = activeIndex === index;
  const isTransitionParticipant =
    transition.active && (transition.fromIndex === index || transition.toIndex === index);
  const visible = isActive || isTransitionParticipant;
  const pageMeta = PORTAL_PAGES[index];
  const nextPage = PORTAL_PAGES[(index + 1) % PORTAL_PAGES.length];
  const prevPage = index > 0 ? PORTAL_PAGES[index - 1] : null;

  useEffect(() => {
    registerScrollHost(index, scrollHostRef.current);
    return () => registerScrollHost(index, null);
  }, [index, registerScrollHost]);

  // Trigger portal transition on wheel overscroll at page boundaries
  useEffect(() => {
    const host = scrollHostRef.current;
    if (!host) return;

    const onWheel = (e: WheelEvent) => {
      if (activeIndex !== index || transition.active || modalBlocked) return;
      if (Math.abs(e.deltaY) < 2) return;

      const maxScroll = Math.max(0, host.scrollHeight - host.clientHeight);
      const atTop = host.scrollTop <= 4;
      const atBottom = maxScroll <= 4 || host.scrollTop >= maxScroll - 4;

      const pushingDown = e.deltaY > 0 && atBottom;
      const pushingUp = e.deltaY < 0 && atTop && index > 0;

      if (!pushingDown && !pushingUp) {
        wheelAccumRef.current = 0;
        return;
      }

      if (e.cancelable) e.preventDefault();
      wheelAccumRef.current += e.deltaY;

      if (wheelResetTimerRef.current) window.clearTimeout(wheelResetTimerRef.current);
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccumRef.current = 0;
      }, 400);

      if (wheelAccumRef.current > 42 && pushingDown) {
        wheelAccumRef.current = 0;
        stepPage(1);
      } else if (wheelAccumRef.current < -42 && pushingUp) {
        wheelAccumRef.current = 0;
        stepPage(-1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (activeIndex !== index || transition.active || modalBlocked || touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - endY;
      touchStartYRef.current = null;

      const maxScroll = Math.max(0, host.scrollHeight - host.clientHeight);
      const atTop = host.scrollTop <= 4;
      const atBottom = maxScroll <= 4 || host.scrollTop >= maxScroll - 4;

      if (deltaY > 48 && atBottom) {
        stepPage(1);
      } else if (deltaY < -48 && atTop && index > 0) {
        stepPage(-1);
      }
    };

    host.addEventListener('wheel', onWheel, { passive: false });
    host.addEventListener('touchstart', onTouchStart, { passive: true });
    host.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      host.removeEventListener('wheel', onWheel);
      host.removeEventListener('touchstart', onTouchStart);
      host.removeEventListener('touchend', onTouchEnd);
      if (wheelResetTimerRef.current) window.clearTimeout(wheelResetTimerRef.current);
    };
  }, [activeIndex, index, modalBlocked, stepPage, transition.active]);

  const contextValue = useMemo(
    () => ({
      scrollContainerRef: scrollHostRef,
      isActivePage: isActive || isTransitionParticipant,
    }),
    [isActive, isTransitionParticipant],
  );

  return (
    <section
      ref={(el) => {
        slideFrameRefs.current[index] = el;
      }}
      data-portal-page={pageMeta.id}
      aria-hidden={!visible}
      style={{
        visibility: visible ? 'visible' : 'hidden',
        zIndex: isTransitionParticipant ? undefined : isActive ? 5 : 1,
        willChange: isTransitionParticipant ? 'clip-path' : 'auto',
      }}
      className="portal-slide absolute inset-0 bg-[#07080A]"
    >
      <div
        ref={(el) => {
          slideInnerRefs.current[index] = el;
        }}
        style={{
          willChange: isTransitionParticipant ? 'transform' : 'auto',
        }}
        className="portal-in absolute inset-0"
      >
        <div
          ref={scrollHostRef}
          onScroll={() => notifyHostScroll(index)}
          className="portal-scroll-host h-full w-full overflow-y-auto overflow-x-hidden overscroll-y-contain"
        >
          <PortalScrollContainerContext.Provider value={contextValue}>
            {children}

            {/* Portal Gateway Bar at the Base of Every Chapter */}
            <div className="bg-[#07080A] border-t border-white/[0.08] py-8 sm:py-10">
              <div className="container-studio flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs font-mono text-[#848A99]">
                  {prevPage && (
                    <button
                      type="button"
                      onClick={() => navigateToPage(index - 1)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-full bg-[#101319] border border-white/[0.1] text-[#B2B6C2] hover:text-[#F4F2ED] hover:border-white/[0.22] active:scale-[0.97] transition-[color,border-color,transform] duration-150 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Prev: {prevPage.label}</span>
                    </button>
                  )}
                  <span>
                    Chapter {pageMeta.code} / 06 · Keep scrolling or trigger portal
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => navigateToPage((index + 1) % PORTAL_PAGES.length)}
                  className="chrome-translucent inline-flex items-center gap-2.5 px-4 py-2.5 min-h-[44px] sm:min-h-[38px] rounded-full bg-[#101319]/80 border border-white/[0.18] text-xs font-mono font-semibold text-[#F4F2ED] hover:border-[#FF5526] hover:text-[#FF5526] active:scale-[0.97] transition-[color,border-color,transform] duration-150 cursor-pointer"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: nextPage.accent }}
                    aria-hidden="true"
                  />
                  <span>
                    Portal to {nextPage.code} {nextPage.label}
                  </span>
                  <ArrowDown className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </PortalScrollContainerContext.Provider>
        </div>
      </div>
    </section>
  );
}
