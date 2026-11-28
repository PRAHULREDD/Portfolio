import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, ExternalLink } from 'lucide-react';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resume PDF Preview"
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-10 pointer-events-auto"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/90 backdrop-blur-sm cursor-pointer"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute inset-4 md:inset-10 max-w-5xl mx-auto bg-surface/95 backdrop-blur-2xl border border-border/80 shadow-[0_0_60px_rgba(0,0,0,0.60)] flex flex-col rounded-2xl overflow-hidden mt-20 md:mt-10"
          >
            {/* Elegant Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/50 bg-surface-raised/60">
              <div className="flex items-center gap-4">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
                  <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                  <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
                </div>
                <h3 className="text-text-primary font-headline font-bold tracking-wider text-sm">P_RAHUL_REDDY_RESUME.PDF</h3>
              </div>
              <div className="flex items-center gap-2 md:gap-4">
                <a
                  href={`${import.meta.env.BASE_URL}Rahul_Reddy_Resume_Fresher.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden md:flex items-center gap-2 px-4 py-2 border border-border/80 text-text-secondary hover:border-primary hover:text-primary transition-all rounded-md font-bold text-xs uppercase tracking-widest"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open
                </a>
                <a
                  href={`${import.meta.env.BASE_URL}Rahul_Reddy_Resume_Fresher.pdf`}
                  download="Rahul_Reddy_Resume_Fresher.pdf"
                  className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-[#1A1B1E] transition-all rounded-md font-bold text-xs uppercase tracking-widest"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
                <button
                  onClick={onClose}
                  className="p-2 text-text-secondary hover:text-text-primary hover:bg-surface-raised rounded-full transition-all"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {/* PDF Viewer */}
            <div className="flex-1 w-full bg-background/60 overflow-hidden relative p-4 md:p-8 flex justify-center">
              <div className="w-full h-full max-w-4xl bg-surface-raised rounded-lg overflow-hidden border border-border/80 shadow-2xl relative">
                <iframe 
                  src={`${import.meta.env.BASE_URL}Rahul_Reddy_Resume_Fresher.pdf#toolbar=0`} 
                  className="absolute inset-0 w-full h-full border-none"
                  title="Resume PDF Viewer"
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
