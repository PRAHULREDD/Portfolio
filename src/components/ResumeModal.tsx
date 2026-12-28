import { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { X, Download, ExternalLink } from 'lucide-react';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = (
          Array.from(
            modalRef.current.querySelectorAll(
              'button:not([disabled]), [href], iframe, [tabindex="0"]',
            ),
          ) as HTMLElement[]
        ).filter((el) => el.offsetParent !== null);
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          last?.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first?.focus();
          e.preventDefault();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resume PDF Preview"
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-10 pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              shouldReduceMotion ? { duration: 0.14 } : { type: 'spring', bounce: 0, duration: 0.24 }
            }
            onClick={onClose}
            className="chrome-translucent absolute inset-0 bg-[#07080A]/90 backdrop-blur-md cursor-pointer"
          />

          <motion.div
            ref={modalRef}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            transition={
              shouldReduceMotion ? { duration: 0.14 } : { type: 'spring', bounce: 0, duration: 0.3 }
            }
            className="relative w-full max-w-5xl h-[85vh] bg-[#101319] border border-white/[0.14] shadow-2xl flex flex-col rounded-2xl overflow-hidden z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-4 border-b border-white/[0.08] bg-[#161A22]">
              <h2 className="text-[#F4F2ED] font-mono font-semibold text-xs sm:text-sm truncate min-w-0">
                P_RAHUL_REDDY_RESUME.PDF
              </h2>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`${import.meta.env.BASE_URL}Rahul_Reddy_Resume_Fresher.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] border border-white/[0.14] text-[#B2B6C2] hover:border-[#FF5526] hover:text-[#F4F2ED] active:scale-[0.96] transition-[border-color,color,transform] duration-100 rounded-lg font-mono font-semibold text-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open</span>
                </a>
                <a
                  href={`${import.meta.env.BASE_URL}Rahul_Reddy_Resume_Fresher.pdf`}
                  download="Rahul_Reddy_Resume_Fresher.pdf"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] bg-[#D93814] hover:bg-[#E2411D] text-white active:scale-[0.96] transition-[background-color,transform] duration-100 rounded-lg font-mono font-semibold text-xs"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Download</span>
                  <span className="sm:hidden">PDF</span>
                </a>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#B2B6C2] hover:text-[#F4F2ED] hover:bg-white/[0.08] active:scale-[0.94] rounded-lg transition-[background-color,color,transform] duration-100 cursor-pointer"
                  aria-label="Close resume preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* PDF Content */}
            <div className="flex-1 bg-[#07080A] w-full h-full relative">
              <iframe
                src={`${import.meta.env.BASE_URL}Rahul_Reddy_Resume_Fresher.pdf#view=FitH`}
                className="w-full h-full border-0"
                title="Rahul Reddy Resume PDF"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
