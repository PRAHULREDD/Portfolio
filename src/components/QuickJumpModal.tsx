import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Command,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  Search,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';

interface QuickJumpItem {
  id: string;
  label: string;
  meta: string;
  keywords: string;
  icon: React.ReactNode;
  run: () => void;
}

interface QuickJumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenResume: () => void;
}

export default function QuickJumpModal({ isOpen, onClose, onOpenResume }: QuickJumpModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const skipRestoreRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  const onOpenResumeRef = useRef(onOpenResume);
  const { navigateToSection } = usePortal();
  const pendingActionRef = useRef<(() => void) | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    onOpenResumeRef.current = onOpenResume;
  }, [onOpenResume]);

  const jumpTo = (sectionId: string) => {
    skipRestoreRef.current = true;
    pendingActionRef.current = () => {
      navigateToSection(sectionId);
    };
    onCloseRef.current();
  };

  const items = useMemo<QuickJumpItem[]>(() => {
    return [
      {
        id: 'sec-home',
        label: 'Overview & Raspberry Pi 5 3D Stage',
        meta: '00 // Hero',
        keywords: 'home overview hero raspberry pi 3d',
        icon: <Command className="w-4 h-4" aria-hidden="true" />,
        run: () => jumpTo('home'),
      },
      {
        id: 'sec-jobspark',
        label: 'System 01 — JobSpark AI Fraud Engine',
        meta: '98.7% · SMOTE + SVM',
        keywords: 'jobspark fraud ml svm smote fastapi',
        icon: <ArrowUpRight className="w-4 h-4" aria-hidden="true" />,
        run: () => jumpTo('jobspark'),
      },
      {
        id: 'sec-edge',
        label: 'System 02 — Raspberry Pi Edge Vision Rig',
        meta: 'RPi 5 · Edge CV',
        keywords: 'raspberry pi edge vision face detection opencv',
        icon: <ArrowUpRight className="w-4 h-4" aria-hidden="true" />,
        run: () => jumpTo('edge-ai'),
      },
      {
        id: 'sec-scos',
        label: 'System 03 — SCOS Smart City Ops Platform',
        meta: 'FastAPI · Async · WS',
        keywords: 'scos smart city operations fastapi websocket android',
        icon: <ArrowUpRight className="w-4 h-4" aria-hidden="true" />,
        run: () => jumpTo('scos'),
      },
      {
        id: 'sec-recsys',
        label: 'System 04 — Movie Recommendation Prototype',
        meta: 'Cosine · CountVectorizer',
        keywords: 'movie recsys cosine similarity nlp recommendation',
        icon: <ArrowUpRight className="w-4 h-4" aria-hidden="true" />,
        run: () => jumpTo('recsys'),
      },
      {
        id: 'sec-experience',
        label: 'Industry Experience (RealMeds & Pipra NDA)',
        meta: '02 // Internships',
        keywords: 'experience internships pipra realmeds',
        icon: <ArrowUpRight className="w-4 h-4" aria-hidden="true" />,
        run: () => jumpTo('experience'),
      },
      {
        id: 'sec-skills',
        label: 'Technical Capabilities & Stack Matrix',
        meta: '03 // Capabilities',
        keywords: 'skills stack python pytorch fastapi opencv',
        icon: <ArrowUpRight className="w-4 h-4" aria-hidden="true" />,
        run: () => jumpTo('skills'),
      },
      {
        id: 'sec-about',
        label: 'Engineering Monograph & Dossier',
        meta: '04 // Profile',
        keywords: 'about profile monograph dossier chennai saveetha',
        icon: <ArrowUpRight className="w-4 h-4" aria-hidden="true" />,
        run: () => jumpTo('about'),
      },
      {
        id: 'sec-credentials',
        label: 'Education, Certifications & ISRO Hackathon',
        meta: '05 // Credentials',
        keywords: 'education saveetha oracle nptel iot isro hackathon',
        icon: <ArrowUpRight className="w-4 h-4" aria-hidden="true" />,
        run: () => jumpTo('education'),
      },
      {
        id: 'act-resume',
        label: 'Open Resume PDF Preview',
        meta: 'PDF',
        keywords: 'resume cv pdf download',
        icon: <FileText className="w-4 h-4" aria-hidden="true" />,
        run: () => {
          skipRestoreRef.current = true;
          pendingActionRef.current = () => onOpenResumeRef.current();
          onCloseRef.current();
        },
      },
      {
        id: 'act-copy-email',
        label: copiedEmail ? 'Copied rahulreddyp24@gmail.com' : 'Copy Email Address',
        meta: 'rahulreddyp24@gmail.com',
        keywords: 'email mail contact copy gmail',
        icon: copiedEmail ? (
          <Check className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Copy className="w-4 h-4" aria-hidden="true" />
        ),
        run: () => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText('rahulreddyp24@gmail.com').catch(() => {});
          }
          setCopiedEmail(true);
          if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
          copyTimerRef.current = window.setTimeout(() => {
            setCopiedEmail(false);
            onCloseRef.current();
          }, 650);
        },
      },
      {
        id: 'act-github',
        label: 'Open GitHub (@PRAHULREDD)',
        meta: 'External ↗',
        keywords: 'github repositories code prahulredd',
        icon: <Github className="w-4 h-4" aria-hidden="true" />,
        run: () => {
          window.open('https://github.com/PRAHULREDD', '_blank', 'noopener,noreferrer');
          onCloseRef.current();
        },
      },
      {
        id: 'act-linkedin',
        label: 'Open LinkedIn Profile',
        meta: 'External ↗',
        keywords: 'linkedin profile network connect',
        icon: <Linkedin className="w-4 h-4" aria-hidden="true" />,
        run: () => {
          window.open('https://linkedin.com/in/rahulreddypulicharla', '_blank', 'noopener,noreferrer');
          onCloseRef.current();
        },
      },
      {
        id: 'act-mail',
        label: 'Jump to Contact Section',
        meta: '07 // Contact',
        keywords: 'contact direct email links',
        icon: <Mail className="w-4 h-4" aria-hidden="true" />,
        run: () => jumpTo('contact'),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copiedEmail, shouldReduceMotion]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.keywords.includes(q) || i.meta.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return undefined;
    skipRestoreRef.current = false;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setQuery('');
    setSelectedIndex(0);

    const onWindowEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onWindowEscape);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onWindowEscape);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      document.body.style.overflow = prevOverflow;
      if (!skipRestoreRef.current) {
        prevFocusRef.current?.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onCloseRef.current();
      return;
    }
    if (e.key === 'Tab' && dialogRef.current) {
      const candidates = (
        Array.from(
          dialogRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex="0"]',
          ),
        ) as HTMLElement[]
      ).filter((el) => el.offsetParent !== null);
      const first = candidates[0];
      const last = candidates[candidates.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        last?.focus();
        e.preventDefault();
      } else if (!e.shiftKey && document.activeElement === last) {
        first?.focus();
        e.preventDefault();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = filtered.length ? (selectedIndex + 1) % filtered.length : 0;
      setSelectedIndex(next);
      optionRefs.current[next]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = filtered.length ? (selectedIndex - 1 + filtered.length) % filtered.length : 0;
      setSelectedIndex(prev);
      optionRefs.current[prev]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSelectedIndex(0);
      optionRefs.current[0]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'End' && filtered.length) {
      e.preventDefault();
      const lastIdx = filtered.length - 1;
      setSelectedIndex(lastIdx);
      optionRefs.current[lastIdx]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      const focusedIdx = optionRefs.current.findIndex((b) => b === document.activeElement);
      const target = focusedIdx >= 0 ? filtered[focusedIdx] : filtered[selectedIndex];
      if (target) {
        e.preventDefault();
        target.run();
      }
    }
  };

  return (
    <AnimatePresence
      onExitComplete={() => {
        const fn = pendingActionRef.current;
        pendingActionRef.current = null;
        fn?.();
      }}
    >
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-jump-title"
          className="fixed inset-0 z-[220] flex items-start justify-center pt-16 sm:pt-24 px-4"
          onKeyDown={handleKeyDown}
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              shouldReduceMotion ? { duration: 0.12 } : { type: 'spring', bounce: 0, duration: 0.24 }
            }
            onClick={onClose}
            className="chrome-translucent fixed inset-0 bg-[#07080A]/84 backdrop-blur-md cursor-pointer"
          />

          <motion.div
            ref={dialogRef}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -12, scale: 0.97 }
            }
            transition={
              shouldReduceMotion ? { duration: 0.14 } : { type: 'spring', bounce: 0, duration: 0.28 }
            }
            className="relative z-10 w-full max-w-xl rounded-2xl border border-white/[0.14] bg-[#101319] text-[#F4F2ED] shadow-2xl overflow-hidden"
          >
            <h2 id="quick-jump-title" className="sr-only">
              Quick section and action jumper
            </h2>
            {/* Header Bar */}
            <div className="px-4 py-3 bg-[#161A22] border-b border-white/[0.08] flex items-center gap-3 focus-within:border-[#FF5526] focus-within:ring-1 focus-within:ring-[#FF5526]/70 transition-colors">
              <Search className="w-4 h-4 text-[#FF5526] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to project, section, or action…"
                aria-label="Filter sections and portfolio actions"
                aria-activedescendant={filtered[selectedIndex] ? `qj-${filtered[selectedIndex].id}` : undefined}
                className="w-full bg-transparent text-sm text-[#F4F2ED] placeholder:text-[#848A99] focus-visible:outline-none min-h-[32px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="text-xs font-mono text-[#B2B6C2] hover:text-[#F4F2ED] active:scale-[0.95] px-2.5 py-1.5 min-h-[36px] rounded border border-white/[0.1] transition-[color,transform] duration-100 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick jump menu"
                className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#B2B6C2] hover:text-[#F4F2ED] hover:bg-white/[0.08] active:scale-[0.94] transition-[background-color,color,transform] duration-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Option List */}
            <div role="listbox" aria-label="Navigation destinations" className="max-h-[380px] overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-[#848A99]">
                  No matching section or command.
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      id={`qj-${item.id}`}
                      role="option"
                      aria-selected={isActive}
                      ref={(el) => {
                        optionRefs.current[idx] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={item.run}
                      className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left active:scale-[0.99] transition-[background-color,color,transform] duration-100 cursor-pointer min-h-[44px] ${
                        isActive
                          ? 'bg-[#D93814] text-white'
                          : 'text-[#F4F2ED] hover:bg-[#161A22]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={isActive ? 'text-white' : 'text-[#FF5526]'}>{item.icon}</span>
                        <span className="text-sm font-medium truncate">{item.label}</span>
                      </div>
                      <span
                        className={`text-xs font-mono shrink-0 ${
                          isActive ? 'text-white/95' : 'text-[#848A99]'
                        }`}
                      >
                        {item.meta}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Shortcuts */}
            <div className="px-4 py-2.5 bg-[#0C0E12] border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#848A99]">
              <span>↑↓ Navigate · Enter Open</span>
              <span>Esc Close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
