import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Mail, Github, Linkedin, Code2, ArrowUpRight, Copy, Check, FileText } from 'lucide-react';
import Reveal, { MaskedHeading } from './motion/Reveal';
import SpotlightBezel from './motion/SpotlightBezel';
import Tilt3DCard from './motion/Tilt3DCard';
import MagneticWrap from './motion/MagneticWrap';
import { TextScramble } from './motion/TelemetryText';

const SOCIAL_PROFILES = [
  {
    href: 'https://github.com/PRAHULREDD',
    icon: <Github className="w-4 h-4" aria-hidden="true" />,
    label: 'GitHub',
    handle: 'PRAHULREDD',
  },
  {
    href: 'https://linkedin.com/in/rahulreddypulicharla',
    icon: <Linkedin className="w-4 h-4" aria-hidden="true" />,
    label: 'LinkedIn',
    handle: 'rahulreddypulicharla',
  },
  {
    href: 'https://leetcode.com/u/PULICHARLARAHUL',
    icon: <Code2 className="w-4 h-4" aria-hidden="true" />,
    label: 'LeetCode',
    handle: 'PULICHARLARAHUL',
  },
];

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const mailtoHref = 'mailto:rahulreddyp24@gmail.com';

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('rahulreddyp24@gmail.com').catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      id="contact"
      className="relative bg-[#0C0E12] text-[#F4F2ED] py-20 md:py-24"
    >
      <div className="container-studio relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left */}
          <div className="lg:col-span-7">
            <Reveal direction="up" distance={14}>
              <TextScramble
                text="07 · Contact"
                className="text-xs font-mono font-semibold text-[#FF5526] tracking-[0.04em] mb-4 inline-block"
              />
            </Reveal>

            <MaskedHeading delay={0.04}>
              <h2 className="font-headline font-bold text-3xl sm:text-5xl lg:text-6xl text-[#F4F2ED] tracking-tight leading-[1.04] mb-5">
                Get in touch
              </h2>
            </MaskedHeading>

            <Reveal direction="up" delay={0.08} distance={16}>
              <p className="text-base sm:text-lg text-[#B2B6C2] max-w-xl leading-relaxed mb-6">
                Looking for full-time AI/ML, computer vision, and NLP roles. Based in Chennai, India — open to relocation and remote teams.
              </p>
            </Reveal>

            <Reveal direction="up" delay={0.12} distance={14}>
              <div className="flex flex-wrap items-center gap-3">
                <MagneticWrap strength={0.18}>
                  <a
                    href={mailtoHref}
                    className="chamber-btn-primary rounded-full text-sm sm:text-base pl-6 pr-3 py-2.5 min-h-[52px] group max-w-full"
                  >
                    <Mail className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span className="font-mono font-semibold truncate">rahulreddyp24@gmail.com</span>
                    <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0">
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </a>
                </MagneticWrap>

                <MagneticWrap strength={0.14}>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className={`chamber-btn-secondary rounded-full py-2.5 px-5 min-h-[52px] cursor-pointer ${
                      copied ? '!border-[#FF5526]/65 !bg-[#D93814]/15' : ''
                    }`}
                    aria-label="Copy email address"
                  >
                    <span className="inline-flex items-center gap-2" aria-live="polite">
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-[#FF5526]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-[#FF5526]" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </span>
                  </button>
                </MagneticWrap>

                <MagneticWrap strength={0.14}>
                  <a
                    href={`${import.meta.env.BASE_URL}resume/Rahul_Reddy_Resume.pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chamber-btn-secondary rounded-full py-2.5 px-5 min-h-[52px] group"
                  >
                    <FileText className="w-4 h-4 text-[#FF5526] shrink-0" aria-hidden="true" />
                    <span>Resume</span>
                    <ArrowUpRight className="w-4 h-4 text-[#848A99] group-hover:text-[#FF5526] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" aria-hidden="true" />
                  </a>
                </MagneticWrap>
              </div>
            </Reveal>
          </div>

          {/* Right: 3D Spotlight Double-Bezel Directory */}
          <div className="lg:col-span-5">
            <Reveal direction="up" delay={0.12} distance={16}>
              <Tilt3DCard maxDeg={4} glareTone="dark" className="rounded-[1.5rem]">
                <SpotlightBezel coreClassName="overflow-hidden">
                  <div className="px-6 py-3.5 bg-[#161A22] border-b border-white/[0.08] flex items-center justify-between text-xs font-mono">
                    <span className="font-semibold text-[#F4F2ED] tracking-[0.02em]">
                      Direct Channels
                    </span>
                    <span className="text-[#848A99]">Chennai, IN</span>
                  </div>

                  <div className="divide-y divide-white/[0.08]">
                    {SOCIAL_PROFILES.map((link, idx) => (
                      <motion.a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        initial={shouldReduceMotion ? false : { opacity: 0.15, y: 14, scale: 0.96 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{
                          type: 'spring',
                          bounce: 0,
                          duration: 0.4,
                          delay: shouldReduceMotion ? 0 : idx * 0.06,
                        }}
                        className="group px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#161A22] active:scale-[0.99] transition-[background-color,transform] duration-150"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-lg bg-[#0C0E12] border border-white/[0.09] flex items-center justify-center text-[#B2B6C2] group-hover:text-[#FF5526] group-hover:border-[#FF5526]/40 transition-colors shrink-0">
                            {link.icon}
                          </span>
                          <div className="min-w-0">
                            <div className="font-headline font-bold text-base text-[#F4F2ED] group-hover:text-[#FF5526] transition-colors">
                              {link.label}
                            </div>
                            <div className="text-xs font-mono text-[#848A99] truncate">
                              {link.handle}
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight
                          className="w-4 h-4 text-[#848A99] group-hover:text-[#FF5526] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
                          aria-hidden="true"
                        />
                      </motion.a>
                    ))}
                  </div>
                </SpotlightBezel>
              </Tilt3DCard>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
