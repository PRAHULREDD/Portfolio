import { useState } from 'react';
import { Award, Download, Eye, Calendar, Compass } from 'lucide-react';
import { CertificateModal, CertificateData } from './CertificateComponents';
import Reveal, { MaskedHeading, ScrollDepthStage, SectionRule } from './motion/Reveal';
import SpotlightBezel from './motion/SpotlightBezel';
import Tilt3DCard from './motion/Tilt3DCard';
import MagneticWrap from './motion/MagneticWrap';
import { TextScramble } from './motion/TelemetryText';

const HACKATHON_DATA: CertificateData = {
  title: 'Bharatiya Antariksh Hackathon 2025',
  issuer: 'ISRO & Hack2Skill',
  date: '2025',
  credentialId: '2025H2S06BAH25-P06739',
  previewUrl: `${import.meta.env.BASE_URL}certifications/ISRO Bharatiya Antariksh Hackathon 2025.webp`,
  pdfUrl: `${import.meta.env.BASE_URL}certifications/ISRO Bharatiya Antariksh Hackathon 2025.pdf`,
  achievement: 'National Level Idea Submission',
  role: 'Innovator',
  description:
    'Submitted an innovative idea addressing real-world challenges in space technology, satellites, and remote sensing applications for the national-level Bharatiya Antariksh Hackathon 2025 organized by ISRO.',
  tech: ['Edge AI', 'Computer Vision', 'Space Tech Research', 'Analytical Problem Solving'],
};

export default function Hackathons() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <section
      id="hackathons"
      className="bg-[#07080A] optical-grid-dark text-[#F4F2ED] py-20 md:py-24 border-b border-white/[0.08]"
    >
      <div className="container-studio">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10">
          <div className="lg:col-span-7">
            <Reveal direction="up" distance={16}>
              <TextScramble
                text="06 // National Competitions"
                className="text-xs font-mono font-semibold text-[#FF5526] tracking-[0.04em] mb-3 inline-block"
              />
            </Reveal>
            <MaskedHeading delay={0.05}>
              <h2 className="font-headline font-bold text-3xl sm:text-5xl text-[#F4F2ED] tracking-tight">
                Hackathons &amp;{' '}
                <span className="font-editorial italic font-normal text-[#B2B6C2]">
                  Applied Research
                </span>
              </h2>
            </MaskedHeading>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <Reveal direction="up" delay={0.1} distance={16}>
              <p className="text-sm sm:text-base text-[#B2B6C2] max-w-md lg:ml-auto leading-relaxed">
                Developing applied computer vision and edge intelligence concepts for real-world space challenges.
              </p>
            </Reveal>
          </div>
        </div>
        <SectionRule className="mb-12" />

        {/* Unified 3D Spotlight Editorial Split Feature */}
        <ScrollDepthStage>
          <SpotlightBezel coreClassName="overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Certificate 3D Visual Preview */}
            <div className="lg:col-span-5 bg-[#0C0E12] border-b lg:border-b-0 lg:border-r border-white/[0.08] p-6 flex flex-col justify-between gap-4">
              <Tilt3DCard maxDeg={5} glareTone="dark" className="rounded-xl">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="group relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/[0.1] hover:border-[#FF5526] transition-colors bg-[#07080A] cursor-pointer block"
                  aria-label={`Preview ${HACKATHON_DATA.title} certificate`}
                >
                  <img
                    src={HACKATHON_DATA.previewUrl}
                    alt={`Certificate for ${HACKATHON_DATA.title}`}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-[#07080A]/60 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                    <span className="bg-[#F4F2ED] text-[#07080A] px-4 py-2 rounded-full font-mono font-semibold text-xs shadow">
                      Quick View
                    </span>
                  </div>
                </button>
              </Tilt3DCard>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#848A99]">
                <span>ID: {HACKATHON_DATA.credentialId}</span>
                <span className="inline-flex items-center gap-1 text-[#F4F2ED] font-medium">
                  <Calendar className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
                  {HACKATHON_DATA.date}
                </span>
              </div>
            </div>

            {/* Right: Project Focus, Tags & Actions */}
            <div className="lg:col-span-7 p-6 md:p-8 lg:p-10 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#FF5526] tracking-[0.02em]">
                    <Award className="w-4 h-4" aria-hidden="true" />
                    {HACKATHON_DATA.issuer}
                  </span>
                  <span className="text-xs font-mono bg-[#161A22] border border-white/[0.1] px-2.5 py-0.5 rounded text-[#F4F2ED] font-medium">
                    {HACKATHON_DATA.achievement}
                  </span>
                </div>

                <h3 className="font-headline text-2xl sm:text-3xl font-bold text-[#F4F2ED] tracking-tight mb-4">
                  {HACKATHON_DATA.title}
                </h3>

                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#848A99] tracking-[0.02em] mb-2">
                  <Compass className="w-3.5 h-3.5 text-[#FF5526]" aria-hidden="true" />
                  <span>Project Focus &amp; Impact</span>
                </div>

                <p className="text-sm sm:text-base text-[#B2B6C2] leading-relaxed mb-6">
                  {HACKATHON_DATA.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {HACKATHON_DATA.tech?.map((t) => (
                    <span
                      key={t}
                      className="text-xs font-mono font-medium text-[#B2B6C2] bg-[#161A22] border border-white/[0.08] px-3 py-1 rounded-md"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-3">
                <MagneticWrap strength={0.14}>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    aria-label={`View ${HACKATHON_DATA.title} certificate`}
                    className="chamber-btn-secondary py-2.5 px-5 text-xs font-mono min-h-[44px] cursor-pointer"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>View Certificate</span>
                  </button>
                </MagneticWrap>
                <MagneticWrap strength={0.14}>
                  <a
                    href={HACKATHON_DATA.pdfUrl}
                    download
                    className="chamber-btn-primary py-2.5 px-5 text-xs font-mono min-h-[44px]"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download PDF</span>
                  </a>
                </MagneticWrap>
              </div>
            </div>
          </SpotlightBezel>
        </ScrollDepthStage>
      </div>

      <CertificateModal
        cert={HACKATHON_DATA}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </section>
  );
}
