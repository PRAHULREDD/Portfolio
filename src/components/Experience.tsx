import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion, type MotionValue } from 'motion/react';
import { CheckCircle2, Download, Calendar, MapPin, Building2, Eye, Lock } from 'lucide-react';
import Reveal, { MaskedHeading, ScrollDepthStage, SectionRule } from './motion/Reveal';
import SpotlightBezel from './motion/SpotlightBezel';
import MagneticWrap from './motion/MagneticWrap';
import { TextScramble } from './motion/TelemetryText';
import { CertificateModal, type CertificateData } from './CertificateComponents';
import { usePortalPage } from '../context/PortalContext';

interface ExperienceItem {
  company: string;
  monogram: string;
  accentStyle: string;
  role: string;
  domain: string;
  duration: string;
  location: string;
  ndaProtected?: boolean;
  tags: string[];
  achievements: string[];
  certificate: CertificateData;
}

const EXPERIENCES: ExperienceItem[] = [
  {
    company: 'RealMeds Technologies Pvt. Ltd.',
    monogram: 'RM',
    accentStyle: 'bg-[#181C24] text-[#F4F2ED] border-white/[0.14]',
    role: 'AI / ML Intern',
    domain: 'Site Safety CV & Data Pipelines',
    duration: 'Oct 2025 – Dec 2025 · 3 months',
    location: 'Thiruvananthapuram, Kerala',
    tags: ['Python', 'Computer Vision', 'Pandas', 'NumPy', 'Pipeline Integration'],
    achievements: [
      'Built construction site safety monitoring and applied computer vision workflows within an engineering team.',
      'Engineered Python, Pandas, and NumPy preprocessing modules supporting reproducible dataset validation.',
      'Standardized dataset loading and formatting stages to reduce pipeline preparation overhead.',
      'Integrated tested inference components into production workflows following internal engineering checks.',
    ],
    certificate: {
      title: 'Internship Certificate — RealMeds Technologies',
      issuer: 'RealMeds Technologies Pvt. Ltd.',
      date: 'Oct 2025 – Dec 2025',
      previewUrl: `${import.meta.env.BASE_URL}certifications/Realmeds Internship.webp`,
      pdfUrl: `${import.meta.env.BASE_URL}certifications/Realmeds Internship.pdf`,
    },
  },
  {
    company: 'Pipra Solutions Pvt. Ltd.',
    monogram: 'PS',
    accentStyle: 'bg-[#D93814]/18 text-[#FF5526] border-[#FF5526]/35',
    role: 'AI / ML Intern',
    domain: 'NDA-Protected Edge AI & Computer Vision',
    duration: 'Jul 2025 – Oct 2025 · 4 months',
    location: 'Hyderabad, India',
    ndaProtected: true,
    tags: ['Computer Vision', 'Edge Inference', 'Raspberry Pi', 'Python', 'ONNX'],
    achievements: [
      'Contributed applied computer vision and edge inference development inside a production-focused team under NDA.',
      'Worked across camera capture, dataset preparation, model evaluation, and hardware execution constraints.',
      'Evaluated model optimization trade-offs for low-power Raspberry Pi hosts while respecting client IP boundaries.',
      'Detailed proprietary architecture metrics, internal stages, and client tooling remain confidential under agreement.',
    ],
    certificate: {
      title: 'Internship Certificate — Pipra Solutions',
      issuer: 'Pipra Solutions Pvt. Ltd.',
      date: 'Jul 2025 – Oct 2025',
      previewUrl: `${import.meta.env.BASE_URL}certifications/Pipra Internship.webp`,
      pdfUrl: `${import.meta.env.BASE_URL}certifications/Pipra Internship.pdf`,
    },
  },
];

function TimelineSectionBody({ onPreviewCert }: { onPreviewCert: (cert: CertificateData) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const portalPage = usePortalPage();
  const { scrollYProgress } = useScroll({
    container: portalPage?.scrollContainerRef,
    target: containerRef,
    offset: ['start 75%', 'end 85%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.5,
    restDelta: 0.001,
  });
  const node1Scale = useTransform(smoothProgress, [0.08, 0.22], [0.75, 1]);
  const node2Scale = useTransform(smoothProgress, [0.48, 0.62], [0.75, 1]);

  return (
    <div ref={containerRef} className="relative max-w-5xl mx-auto">
      <div
        aria-hidden="true"
        className="absolute left-[15px] top-10 bottom-1/3 w-[2px] bg-white/[0.1] hidden md:block"
      />
      <motion.div
        aria-hidden="true"
        style={{ scaleY: smoothProgress }}
        className="absolute left-[15px] top-10 bottom-1/3 w-[2px] bg-[#D93814] origin-top hidden md:block"
      />
      <div className="space-y-10">
        {EXPERIENCES.map((exp, index) => (
          <div key={exp.company}>
            <ExperienceRow
              exp={exp}
              index={index}
              nodeScale={index === 0 ? node1Scale : node2Scale}
              onPreviewCert={onPreviewCert}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function ExperienceRow({
  exp,
  index,
  nodeScale,
  onPreviewCert,
}: {
  exp: ExperienceItem;
  index: number;
  nodeScale?: MotionValue<number>;
  onPreviewCert: (cert: CertificateData) => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <ScrollDepthStage>
      <div className="relative md:pl-14">
        <div aria-hidden="true" className="absolute left-0 top-7 hidden md:flex items-center justify-center w-8 h-8 z-10">
          <motion.span
            style={nodeScale ? { scale: nodeScale } : undefined}
            className="w-4 h-4 rounded-full bg-[#FF5526] border-[3px] border-[#07080A]"
          />
        </div>

        <SpotlightBezel>
          <article className="overflow-hidden rounded-[calc(1.5rem-6px)]">
            <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[#FF5526] font-semibold tracking-[0.02em] flex items-center gap-2">
                {exp.ndaProtected && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                Track 0{index + 1} // {exp.domain}
              </span>
              <span className="text-[#B2B6C2]">{exp.duration}</span>
            </div>

            <div className="p-6 md:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/[0.08]">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-14 h-14 rounded-xl border flex items-center justify-center font-headline font-bold text-xl shrink-0 ${exp.accentStyle}`}
                  >
                    {exp.monogram}
                  </div>
                  <div>
                    <h3 className="font-headline text-2xl sm:text-3xl font-bold text-[#F4F2ED] tracking-tight">
                      {exp.company}
                    </h3>
                    <div className="text-sm sm:text-base font-semibold text-[#FF5526] mt-0.5 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4" aria-hidden="true" />
                      <span>{exp.role}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#B2B6C2]">
                  <span className="inline-flex items-center gap-1.5 bg-[#161A22] px-3 py-1.5 rounded-lg border border-white/[0.08]">
                    <MapPin className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
                    {exp.location}
                  </span>
                </div>
              </div>

              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                {exp.achievements.map((achievement, i) => (
                  <motion.li
                    key={i}
                    initial={shouldReduceMotion ? false : { opacity: 0.18, y: 16, scale: 0.94 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      type: 'spring',
                      bounce: 0,
                      duration: 0.42,
                      delay: shouldReduceMotion ? 0 : i * 0.05,
                    }}
                    className="p-4 rounded-xl bg-[#0C0E12] border border-white/[0.08] hover:border-white/[0.16] transition-colors flex items-start gap-2.5 text-sm text-[#B2B6C2] leading-relaxed"
                  >
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#FF5526] mt-2 shrink-0"
                    />
                    <span>{achievement}</span>
                  </motion.li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2 mb-6">
                {exp.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono font-medium text-[#B2B6C2] bg-[#161A22] border border-white/[0.08] px-3 py-1 rounded-md"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#B2B6C2]">
                  <CheckCircle2 className="w-4 h-4 text-[#FF5526]" aria-hidden="true" />
                  <span>Verified Internship Completion Certificate</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MagneticWrap strength={0.14}>
                    <button
                      type="button"
                      onClick={() => onPreviewCert(exp.certificate)}
                      aria-label={`Preview internship certificate for ${exp.company}`}
                      className="chamber-btn-secondary py-2 px-4 text-xs font-mono min-h-[44px] cursor-pointer"
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                  </MagneticWrap>
                  <MagneticWrap strength={0.14}>
                    <a
                      href={exp.certificate.pdfUrl}
                      download
                      className="chamber-btn-primary py-2 px-5 text-xs font-mono min-h-[44px]"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Download PDF</span>
                    </a>
                  </MagneticWrap>
                </div>
              </div>
            </div>
          </article>
        </SpotlightBezel>
      </div>
    </ScrollDepthStage>
  );
}

export default function Experience() {
  const shouldReduceMotion = useReducedMotion();
  const [previewCert, setPreviewCert] = useState<CertificateData | null>(null);

  return (
    <section
      id="experience"
      className="bg-[#07080A] optical-grid-dark text-[#F4F2ED] py-20 md:py-24 border-b border-white/[0.08]"
    >
      <div className="container-studio">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10">
          <div className="lg:col-span-7">
            <Reveal direction="up" distance={14}>
              <TextScramble
                text="02 // Industry Experience"
                className="text-xs font-mono font-semibold text-[#FF5526] tracking-[0.04em] mb-3 inline-block"
              />
            </Reveal>
            <MaskedHeading delay={0.04}>
              <h2 className="font-headline font-bold text-3xl sm:text-5xl text-[#F4F2ED] tracking-tight">
                Production{' '}
                <span className="font-editorial italic font-normal text-[#B2B6C2]">
                  Track Record
                </span>
              </h2>
            </MaskedHeading>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <Reveal direction="up" delay={0.08} distance={14}>
              <p className="text-sm sm:text-base text-[#B2B6C2] max-w-md lg:ml-auto leading-relaxed">
                Two verified 2025 AI/ML engineering internships shipping vision and data workflows with formal NDA discipline.
              </p>
            </Reveal>
          </div>
        </div>
        <SectionRule className="mb-14" />

        {/* Synchronized Timeline (no scroll springs subscribed under reduced motion) */}
        {shouldReduceMotion ? (
          <div className="relative max-w-5xl mx-auto">
            <div aria-hidden="true" className="absolute left-[15px] top-10 bottom-1/3 w-[2px] bg-[#D93814] hidden md:block" />
            <div className="space-y-10">
              {EXPERIENCES.map((exp, index) => (
                <div key={exp.company}>
                  <ExperienceRow exp={exp} index={index} onPreviewCert={setPreviewCert} />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <TimelineSectionBody onPreviewCert={setPreviewCert} />
        )}
      </div>

      <CertificateModal
        cert={previewCert}
        isOpen={previewCert !== null}
        onClose={() => setPreviewCert(null)}
      />
    </section>
  );
}
