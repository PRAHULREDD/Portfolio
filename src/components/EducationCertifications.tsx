import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { GraduationCap, Shield } from 'lucide-react';
import Reveal, { MaskedHeading, SectionRule } from './motion/Reveal';
import SpotlightBezel from './motion/SpotlightBezel';
import Tilt3DCard from './motion/Tilt3DCard';
import { CountUp, TextScramble } from './motion/TelemetryText';
import { CertificateCard, CertificateModal, CertificateData } from './CertificateComponents';

const CERTIFICATIONS: CertificateData[] = [
  {
    title: 'Agentic AI Certified Foundations Associate',
    issuer: 'Oracle University',
    date: 'September 2026',
    credentialId: '100914473AAI26OFA',
    previewUrl: `${import.meta.env.BASE_URL}certifications/Oracle Agentic AI Foundations Associate.webp`,
    pdfUrl: `${import.meta.env.BASE_URL}certifications/Oracle Agentic AI Foundations Associate.pdf`,
  },
  {
    title: 'Introduction to Internet of Things (IoT)',
    issuer: 'NPTEL — IIT Kharagpur',
    date: 'Jan – Apr 2025',
    credentialId: 'NPTEL25CS44S243303391',
    achievement: 'Elite Certificate',
    previewUrl: `${import.meta.env.BASE_URL}certifications/Introduction To Internet Of Things.webp`,
    pdfUrl: `${import.meta.env.BASE_URL}certifications/Introduction To Internet Of Things.pdf`,
  },
  {
    title: 'Oracle Database SQL Certified Specialist',
    issuer: 'Oracle University',
    date: 'November 2024',
    credentialId: '100914473OCSSQL12C',
    previewUrl: `${import.meta.env.BASE_URL}certifications/Oracle SQL Certified Specialist.webp`,
    pdfUrl: `${import.meta.env.BASE_URL}certifications/Oracle SQL Certified Specialist.pdf`,
  },
];

export default function EducationCertifications() {
  const [activeCert, setActiveCert] = useState<CertificateData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleViewCert = (cert: CertificateData) => {
    setActiveCert(cert);
    setIsModalOpen(true);
  };

  return (
    <section
      id="education"
      className="bg-[#0C0E12] text-[#F4F2ED] py-20 md:py-24 border-b border-white/[0.08]"
    >
      <div className="container-studio">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10">
          <div className="lg:col-span-7">
            <Reveal direction="up" distance={16}>
              <TextScramble
                text="05 · Academics & Verified Credentials"
                className="text-xs font-mono font-semibold text-[#FF5526] tracking-[0.04em] mb-3 inline-block"
              />
            </Reveal>
            <MaskedHeading delay={0.05}>
              <h2 className="font-headline font-bold text-3xl sm:text-5xl text-[#F4F2ED] tracking-tight">
                Education &amp;{' '}
                <span className="font-editorial italic font-normal text-[#B2B6C2]">
                  Certifications
                </span>
              </h2>
            </MaskedHeading>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <Reveal direction="up" delay={0.1} distance={16}>
              <p className="text-sm sm:text-base text-[#B2B6C2] max-w-md lg:ml-auto leading-relaxed">
                B.Tech in AI &amp; Data Science, with certifications in agentic AI, IoT and databases.
              </p>
            </Reveal>
          </div>
        </div>
        <SectionRule className="mb-12" />

        {/* 4-Column Credentials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {/* Card 01: Formal Degree */}
          <Reveal direction="up" distance={18} className="h-full">
            <Tilt3DCard maxDeg={4} glareTone="dark" className="h-full rounded-[1.5rem]">
              <SpotlightBezel className="h-full" coreClassName="overflow-hidden h-full flex flex-col justify-between">
                <div className="bg-[#161A22] border-b border-white/[0.08] px-6 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#B2B6C2]">
                    <GraduationCap className="w-4 h-4 text-[#FF5526]" aria-hidden="true" />
                    <span>Formal Education</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#07080A] border border-white/[0.1] text-[#F4F2ED] rounded-md text-xs font-mono font-medium">
                    <Shield className="w-3 h-3 text-[#FF5526]" aria-hidden="true" /> Enrolled
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-[#161A22] border border-white/[0.1] flex items-center justify-center text-[#FF5526] mb-4">
                      <GraduationCap className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-headline font-bold text-xl text-[#F4F2ED] mb-1.5">
                      Saveetha School of Engineering
                    </h3>
                    <p className="text-sm font-semibold text-[#FF5526] mb-1">
                      B.Tech — AI &amp; Data Science
                    </p>
                    <p className="text-xs font-mono text-[#848A99]">
                      Chennai, India · 2023 – 2027
                    </p>
                  </div>

                  <div className="pt-5 border-t border-white/[0.08] mt-6">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-mono font-semibold text-[#848A99] tracking-[0.02em]">
                        Cumulative CGPA
                      </span>
                      <div className="font-headline font-bold text-3xl text-[#F4F2ED] metric-nums">
                        <CountUp end={8.5} decimals={1} /> <span className="text-sm text-[#848A99] font-normal">/ 10</span>
                      </div>
                    </div>
                  </div>
                </div>
              </SpotlightBezel>
            </Tilt3DCard>
          </Reveal>

          {/* Cards 02 & 03: Verified Certifications with Lightbox Preview + PDF */}
          {CERTIFICATIONS.map((cert, idx) => (
            <div key={cert.title} className="h-full">
              <Reveal direction="up" delay={(idx + 1) * 0.06} distance={16} className="h-full">
                <CertificateCard cert={cert} onView={handleViewCert} />
              </Reveal>
            </div>
          ))}
        </div>
      </div>

      <CertificateModal
        cert={activeCert}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </section>
  );
}
