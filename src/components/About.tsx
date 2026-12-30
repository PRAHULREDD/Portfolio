import { motion, useReducedMotion } from 'motion/react';
import Reveal, { MaskedHeading, SectionRule } from './motion/Reveal';
import SpotlightBezel from './motion/SpotlightBezel';
import Tilt3DCard from './motion/Tilt3DCard';
import { TextScramble } from './motion/TelemetryText';

const PROFILE_LEDGER = [
  {
    label: 'Location',
    value: 'Chennai, India',
    note: 'Open to relocation & remote engineering teams',
  },
  {
    label: 'Academics',
    value: 'B.Tech AI & Data Science',
    note: 'Saveetha School of Engineering · 8.5 CGPA · 2023–2027',
  },
  {
    label: 'Internships',
    value: 'Pipra Solutions · RealMeds',
    note: '28 Jul – 28 Oct 2025 (Face Detection) · 30 Oct – 30 Dec 2025 (Car & Number Plate Detection)',
  },
  {
    label: 'Availability',
    value: 'Software, ML & Edge AI Roles',
    note: 'Full-stack FastAPI systems · Applied ML · Computer Vision',
  },
];

export default function About() {
  const shouldReduceMotion = useReducedMotion();
  return (
    <section
      id="about"
      className="bg-[#07080A] optical-grid-dark text-[#F4F2ED] py-20 md:py-24 border-b border-white/[0.08]"
    >
      <div className="container-studio">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Editorial Monograph */}
          <div className="lg:col-span-7">
            <Reveal direction="up" distance={14}>
              <TextScramble
                text="04 // Engineering Monograph"
                className="text-xs font-mono font-semibold text-[#FF5526] tracking-[0.04em] mb-3 inline-block"
              />
            </Reveal>

            <MaskedHeading delay={0.04}>
              <h2 className="font-headline font-bold text-3xl sm:text-5xl text-[#F4F2ED] tracking-tight mb-6">
                Systems built for{' '}
                <span className="font-editorial italic font-normal text-[#B2B6C2]">
                  verifiable behavior.
                </span>
              </h2>
            </MaskedHeading>

            <Reveal direction="up" delay={0.08} distance={16}>
              <div className="space-y-5 text-base sm:text-lg text-[#B2B6C2] leading-relaxed max-w-2xl">
                <p className="text-lg sm:text-xl text-[#F4F2ED] font-medium leading-relaxed">
                  I build <span className="text-[#FF5526] font-semibold">Applied AI/ML systems, async FastAPI backends, and Raspberry Pi computer vision workflows</span> focused on explicit trade-offs and honest engineering.
                </p>
                <p>
                  Across industry internships at RealMeds Technologies (car and number plate detection) and Pipra Solutions (face detection under company policy), alongside projects like CAMAI, tabml, JobSpark AI, and SCOS, I focus on reliable end-to-end execution rather than fragile demos.
                </p>
                <p>
                  That discipline covers held-out split evaluation on skewed datasets, transactional state guards for multi-user fleet apps, and testing vision inference pipelines within low-power hardware envelopes.
                </p>
                <p className="pt-4 border-t border-white/[0.08] text-base">
                  Currently pursuing <strong className="text-[#F4F2ED] font-semibold">B.Tech in AI &amp; Data Science</strong> at Saveetha School of Engineering (<strong className="text-[#FF5526] font-semibold">8.5 CGPA</strong>), open to software engineering, applied ML, and computer vision roles.
                </p>
              </div>
            </Reveal>
            <SectionRule className="mt-8 lg:hidden" />
          </div>

          {/* Right Column: 3D Spotlight Engineer Dossier */}
          <div className="lg:col-span-5">
            <Reveal direction="up" delay={0.1} distance={18}>
              <Tilt3DCard maxDeg={4} glareTone="dark" className="rounded-[1.5rem]">
                <SpotlightBezel coreClassName="overflow-hidden">
                  <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex items-center justify-between text-xs font-mono">
                    <span className="font-semibold text-[#FF5526] tracking-[0.02em]">
                      Engineer Dossier
                    </span>
                    <span className="text-[#B2B6C2]">P. Rahul Reddy</span>
                  </div>

                  <dl className="divide-y divide-white/[0.08]">
                    {PROFILE_LEDGER.map((row, idx) => (
                      <motion.div
                        key={row.label}
                        initial={shouldReduceMotion ? false : { opacity: 0.18, y: 16, scale: 0.96 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{
                          type: 'spring',
                          bounce: 0,
                          duration: 0.42,
                          delay: shouldReduceMotion ? 0 : idx * 0.06,
                        }}
                        className="px-6 py-4"
                      >
                        <dt className="text-xs font-mono font-semibold text-[#FF5526] tracking-[0.02em] mb-1">
                          {row.label}
                        </dt>
                        <dd className="font-headline font-bold text-lg text-[#F4F2ED]">
                          {row.value}
                        </dd>
                        <dd className="text-xs sm:text-sm text-[#B2B6C2] mt-0.5">
                          {row.note}
                        </dd>
                      </motion.div>
                    ))}
                  </dl>
                </SpotlightBezel>
              </Tilt3DCard>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
