import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useReducedMotion } from 'motion/react';
import { X, ZoomIn, ZoomOut, RotateCcw, Download, ExternalLink, Award, Calendar, CheckCircle2 } from 'lucide-react';
import SpotlightBezel from './motion/SpotlightBezel';
import Tilt3DCard from './motion/Tilt3DCard';

export interface CertificateData {
  title: string;
  issuer: string;
  date: string;
  credentialId?: string;
  previewUrl: string;
  pdfUrl: string;
  verifyUrl?: string;
  achievement?: string;
  role?: string;
  description?: string;
  tech?: string[];
}

interface CertificateCardProps {
  cert: CertificateData;
  onView: (cert: CertificateData) => void;
}

export function CertificateCard({ cert, onView }: CertificateCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <Tilt3DCard maxDeg={4} glareTone="dark" className="h-full rounded-[1.5rem]">
      <SpotlightBezel className="h-full" coreClassName="overflow-hidden flex flex-col h-full group">
        {/* Thumbnail Container */}
        <button
          type="button"
          onClick={() => onView(cert)}
          className="relative aspect-[16/10] w-full bg-[#07080A] overflow-hidden cursor-pointer text-left border-b border-white/[0.08]"
          aria-label={`Preview certificate: ${cert.title}`}
        >
          <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 bg-[#07080A]/90 border border-white/[0.12] text-[#F4F2ED] px-2.5 py-1 rounded-md text-xs font-mono font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
            <span>Verified</span>
          </div>

          <img
            src={cert.previewUrl}
            alt={`Preview of ${cert.title}`}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-cover object-top transition-opacity duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <div className="absolute inset-0 bg-[#07080A]/65 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 flex items-center justify-center">
            <span className="bg-[#F4F2ED] text-[#07080A] px-4 py-2 rounded-full font-mono font-semibold text-xs uppercase tracking-wider shadow">
              Quick View
            </span>
          </div>
        </button>

        {/* Info Content */}
        <div className="p-6 flex flex-col flex-1">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-4 h-4 text-[#FF5526] shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#848A99] uppercase tracking-wider font-mono">
                {cert.issuer}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-[#F4F2ED] font-headline leading-snug mb-2">
              {cert.title}
            </h3>

            {cert.achievement && (
              <p className="text-xs text-[#FF5526] font-semibold font-mono mb-2">
                {cert.achievement}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#B2B6C2] mb-4">
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#848A99]" aria-hidden="true" />
                <span>{cert.date}</span>
              </div>
              {cert.credentialId && (
                <div className="font-mono text-xs bg-[#161922] border border-white/[0.08] px-2 py-0.5 rounded text-[#B2B6C2] truncate max-w-full">
                  ID: {cert.credentialId}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() => onView(cert)}
              aria-label={`View certificate details for ${cert.title}`}
              className="w-full text-center border border-white/[0.14] hover:border-[#FF5526] text-[#F4F2ED] py-2.5 min-h-[44px] rounded-full font-mono font-semibold text-xs transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.96] bg-[#161A22]/60 hover:bg-[#161A22] cursor-pointer"
            >
              View
            </button>

            <a
              href={cert.pdfUrl}
              download
              className="w-full text-center bg-[#D93814] hover:bg-[#B92D0E] text-white py-2.5 min-h-[44px] rounded-full font-mono font-semibold text-xs transition-[background-color,transform] duration-150 active:scale-[0.96] flex items-center justify-center gap-1.5"
              aria-label={`Download PDF for ${cert.title}`}
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" /> PDF
            </a>

            {cert.verifyUrl && (
              <a
                href={cert.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-2 text-center border border-white/[0.1] hover:border-[#FF5526] text-[#FF5526] py-2 min-h-[44px] rounded-full font-mono font-semibold text-xs transition-[border-color,transform] duration-150 active:scale-[0.97] flex items-center justify-center gap-1.5 bg-[#161A22]"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" /> Verify Certificate
              </a>
            )}
          </div>
        </div>
      </SpotlightBezel>
    </Tilt3DCard>
  );
}

interface CertificateModalProps {
  cert: CertificateData | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CertificateModal({ cert, isOpen, onClose }: CertificateModalProps) {
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);

  const panX = useMotionValue(0);
  const panY = useMotionValue(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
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
    setZoom(1);
    panX.set(0);
    panY.set(0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = (
          Array.from(
            modalRef.current.querySelectorAll(
              'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]',
            ),
          ) as HTMLElement[]
        ).filter((el) => el.offsetParent !== null);
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement?.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement?.focus();
            e.preventDefault();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 60);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen, panX, panY]);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.5, 3));
  const handleZoomOut = () => {
    setZoom((prev) => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) {
        panX.set(0);
        panY.set(0);
      }
      return next;
    });
  };
  const handleZoomReset = () => {
    setZoom(1);
    panX.set(0);
    panY.set(0);
  };

  if (!cert) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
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
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-white/[0.08] bg-[#161A22] gap-2">
              <h2 id="modal-title" className="text-[#F4F2ED] font-headline font-bold text-sm truncate min-w-0">
                {cert.title}
              </h2>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={cert.pdfUrl}
                  download
                  className="flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] bg-[#D93814] hover:bg-[#B92D0E] text-white active:scale-[0.96] transition-[background-color,transform] duration-100 rounded-lg font-mono font-semibold text-xs"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PDF</span>
                </a>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#B2B6C2] hover:text-[#F4F2ED] hover:bg-white/[0.08] active:scale-[0.94] rounded-lg transition-[background-color,color,transform] duration-100 cursor-pointer"
                  aria-label="Close certificate preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Viewer Viewport */}
            <div
              ref={viewportRef}
              className="relative flex-1 bg-[#07080A] overflow-hidden flex items-center justify-center p-4 md:p-8 select-none"
            >
              <motion.div
                drag={zoom > 1}
                dragConstraints={viewportRef}
                dragElastic={0.18}
                onDragStart={() => setIsDragging(true)}
                onDragEnd={() => setIsDragging(false)}
                style={{ x: panX, y: panY }}
                animate={{ scale: zoom }}
                transition={
                  shouldReduceMotion ? { duration: 0.12 } : { type: 'spring', bounce: 0, duration: 0.28 }
                }
                className={`relative max-w-full max-h-full flex items-center justify-center ${
                  zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''
                }`}
              >
                <img
                  src={cert.previewUrl}
                  alt={cert.title}
                  className={`max-w-full max-h-[65vh] object-contain rounded border border-white/[0.1] ${
                    isDragging ? 'pointer-events-none' : ''
                  }`}
                  draggable={false}
                />
              </motion.div>

              {/* Zoom Toolbar */}
              <div className="chrome-translucent absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#101319]/95 border border-white/[0.14] px-3 py-1.5 rounded-xl z-20">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={zoom <= 1}
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#B2B6C2] hover:text-[#F4F2ED] active:scale-[0.94] disabled:opacity-30 rounded transition-[color,transform] duration-100 cursor-pointer"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-[#F4F2ED] min-w-[44px] text-center font-semibold metric-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={zoom >= 3}
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#B2B6C2] hover:text-[#F4F2ED] active:scale-[0.94] disabled:opacity-30 rounded transition-[color,transform] duration-100 cursor-pointer"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                {zoom > 1 && (
                  <>
                    <div className="w-px h-4 bg-white/[0.12] mx-1" />
                    <button
                      type="button"
                      onClick={handleZoomReset}
                      className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#B2B6C2] hover:text-[#FF5526] active:scale-[0.94] rounded transition-[color,transform] duration-100 cursor-pointer"
                      aria-label="Reset zoom"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-white/[0.08] bg-[#161A22] flex flex-wrap items-center justify-between gap-4 text-xs text-[#B2B6C2]">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                <span>
                  Issuer: <strong className="text-[#F4F2ED]">{cert.issuer}</strong>
                </span>
                <span>
                  Date: <strong className="text-[#F4F2ED]">{cert.date}</strong>
                </span>
                {cert.credentialId && (
                  <span className="font-mono">
                    ID: <span className="text-[#FF5526]">{cert.credentialId}</span>
                  </span>
                )}
              </div>
              {cert.verifyUrl && (
                <a
                  href={cert.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[#FF5526] hover:underline font-semibold"
                >
                  Verify Authenticity <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
