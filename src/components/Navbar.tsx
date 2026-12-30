import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Command } from 'lucide-react';
import MagneticWrap from './motion/MagneticWrap';
import { usePortal } from '../context/PortalContext';

const NAV_LINKS = [
  { name: 'Systems', href: '#projects', matchIds: ['projects', 'jobspark', 'scos', 'edge-ai', 'recsys'] },
  { name: 'Experience', href: '#experience', matchIds: ['experience'] },
  { name: 'Capabilities', href: '#skills', matchIds: ['skills'] },
  { name: 'Profile', href: '#about', matchIds: ['about'] },
  { name: 'Credentials', href: '#education', matchIds: ['education', 'hackathons'] },
  { name: 'Contact', href: '#contact', matchIds: ['contact'] },
];

const TRACKED_SECTIONS = [
  'home',
  'projects',
  'jobspark',
  'scos',
  'edge-ai',
  'recsys',
  'experience',
  'skills',
  'about',
  'education',
  'hackathons',
  'contact',
];

interface NavbarProps {
  onOpenResume: () => void;
  onOpenQuickJump: () => void;
}

export default function Navbar({ onOpenResume, onOpenQuickJump }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { activeSectionId: activeSection, scrollProgressPct, navigateToSection } = usePortal();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const targetId = href.replace('#', '');
    navigateToSection(targetId);
    setIsOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 lg:px-6 xl:px-10 pt-3 pointer-events-none">
      {/* Apple-style progressive scroll edge fade beneath floating capsule */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-28 z-[-2] bg-gradient-to-b from-[#07080A]/92 via-[#07080A]/48 to-transparent"
      />
      {/* Click outside drawer to close */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            aria-hidden="true"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={shouldReduceMotion ? { duration: 0.12 } : { type: 'spring', bounce: 0, duration: 0.24 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[-1] bg-[#07080A]/65 pointer-events-auto lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          shouldReduceMotion
            ? { duration: 0.12 }
            : { delay: 0.08, type: 'spring', bounce: 0, duration: 0.38 }
        }
        className="chrome-translucent pointer-events-auto max-w-[1380px] mx-auto rounded-2xl border border-white/[0.18] bg-[#0C0E12]/62 text-[#F4F2ED] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(255,255,255,0.06),0_22px_50px_-14px_rgba(0,0,0,0.82)]"
      >
        <nav aria-label="Primary navigation" className="px-4 sm:px-5 xl:px-6 h-[60px] flex items-center justify-between gap-2 xl:gap-3">
          {/* Monogram & Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('home');
              setIsOpen(false);
            }}
            className="flex items-center gap-3 py-1.5 shrink-0 group active:scale-[0.97] transition-transform duration-100"
          >
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-md bg-[#161A22] text-[#F4F2ED] border border-white/[0.14] flex items-center justify-center font-mono text-xs font-bold relative transition-transform duration-150 group-hover:scale-105"
            >
              PR
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#FF5526]" />
            </span>
            <span className="font-headline text-sm sm:text-base font-bold">
              P. Rahul Reddy
            </span>
          </a>

          {/* Desktop Dynamic Island Links */}
          <div className="hidden lg:flex items-center gap-1 p-1 rounded-xl">
            {NAV_LINKS.map((link) => {
              const isActive = link.matchIds.includes(activeSection);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => scrollToSection(e, link.href)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative px-2.5 xl:px-3.5 py-2 rounded-lg text-[13px] xl:text-sm font-medium active:scale-[0.96] transition-[color,transform] duration-100 whitespace-nowrap ${
                    isActive ? 'text-[#F4F2ED] font-semibold' : 'text-[#B2B6C2] hover:text-[#F4F2ED]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={shouldReduceMotion ? undefined : 'obsidianNavPill'}
                      className="liquid-pill absolute inset-0 rounded-lg"
                      transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#FF5526]" aria-hidden="true" />}
                    <span>{link.name}</span>
                  </span>
                </a>
              );
            })}
          </div>

          {/* Right Controls: Imperative Depth %, Quick Jump (Ctrl+K), Magnetic Resume */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-2.5 shrink-0">
            <span
              aria-hidden="true"
              className="hidden xl:inline-flex font-mono text-xs tabular-nums px-2.5 py-1.5 rounded-lg border border-white/[0.1] bg-[#101319] text-[#F4F2ED]/85"
            >
              {String(scrollProgressPct).padStart(2, '0')}%
            </span>

            <button
              type="button"
              onClick={onOpenQuickJump}
              aria-label="Open quick section jumper (Ctrl+K)"
              title="Quick Jump (Ctrl+K or /)"
              className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg border border-white/[0.1] bg-[#101319] text-[#B2B6C2] hover:border-[#FF5526] hover:text-[#F4F2ED] active:scale-[0.96] text-xs font-mono font-semibold transition-[border-color,color,transform] duration-100 cursor-pointer"
            >
              <Command className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">Ctrl+K</span>
              <span className="xl:hidden">K</span>
            </button>

            <MagneticWrap strength={0.18}>
              <button
                type="button"
                onClick={onOpenResume}
                className="group inline-flex items-center gap-2 pl-4 pr-2 py-1.5 rounded-full text-xs font-mono font-semibold bg-[#D93814] hover:bg-[#B92D0E] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_18px_-8px_rgba(0,0,0,0.85)] transition-[background-color,transform] duration-150 active:scale-[0.96] cursor-pointer"
              >
                <span>Resume</span>
                <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            </MagneticWrap>
          </div>

          {/* Mobile Controls */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenQuickJump}
              aria-label="Quick section jump"
              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-white/[0.12] bg-[#101319] text-[#B2B6C2] hover:text-[#F4F2ED] active:scale-[0.96] transition-[color,transform] duration-100 cursor-pointer"
            >
              <Command className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="p-2.5 min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#101319] text-[#F4F2ED] hover:bg-[#161A22] active:scale-[0.96] transition-[background-color,transform] duration-100 cursor-pointer"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              <span
                aria-hidden="true"
                className={`block w-4 h-[1.5px] bg-current transition-transform duration-200 ${
                  isOpen ? 'translate-y-[3.5px] rotate-45' : ''
                }`}
              />
              <span
                aria-hidden="true"
                className={`block w-4 h-[1.5px] bg-current transition-transform duration-200 ${
                  isOpen ? '-translate-y-[3.5px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </nav>

        {/* Mobile Staggered Obsidian Drawer (transform+opacity only, zero height layout thrash) */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.14 }
                  : { type: 'spring', bounce: 0, duration: 0.28 }
              }
              className="lg:hidden border-t border-white/[0.08] rounded-b-2xl bg-[#0C0E12] text-[#F4F2ED]"
            >
              <div className="px-4 py-4 flex flex-col gap-1">
                {NAV_LINKS.map((link, idx) => {
                  const isActive = link.matchIds.includes(activeSection);
                  return (
                    <motion.a
                      key={link.name}
                      href={link.href}
                      onClick={(e) => scrollToSection(e, link.href)}
                      aria-current={isActive ? 'location' : undefined}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { delay: idx * 0.025, type: 'spring', bounce: 0, duration: 0.24 }
                      }
                      className={`px-4 py-3 rounded-xl text-base font-medium active:scale-[0.98] transition-[background-color,color,transform] duration-100 flex items-center justify-between min-h-[44px] ${
                        isActive
                          ? 'bg-[#161A22] text-[#FF5526] font-semibold'
                          : 'text-[#B2B6C2] hover:bg-[#101319]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-xs opacity-60">0{idx + 1}</span>
                        <span>{link.name}</span>
                      </span>
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#FF5526]" aria-hidden="true" />}
                    </motion.a>
                  );
                })}
                <button
                  type="button"
                  className="mt-3 chamber-btn-primary w-full py-3.5 text-sm min-h-[44px]"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenResume();
                  }}
                >
                  <span>View Resume PDF</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  );
}
