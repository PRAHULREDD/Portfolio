import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Code, Database, Brain, Eye, Cpu, Server } from 'lucide-react';
import Reveal, { MaskedHeading, SectionRule } from './motion/Reveal';
import SpotlightBezel from './motion/SpotlightBezel';
import Tilt3DCard from './motion/Tilt3DCard';
import { TextScramble } from './motion/TelemetryText';

// Complete factual skill-to-deployed-system/credential trace across all capabilities
const SKILL_PROJECT_MAP: Record<string, { label: string; href: string }[]> = {
  Python: [
    { label: 'CAMAI', href: '#camai' },
    { label: 'tabml', href: '#tabml' },
    { label: 'JobSpark AI', href: '#jobspark' },
    { label: 'SCOS', href: '#scos' },
    { label: 'Edge Vision', href: '#edge-ai' },
    { label: 'Movie RecSys', href: '#recsys' },
  ],
  TypeScript: [{ label: 'SCOS', href: '#scos' }],
  JavaScript: [
    { label: 'JobSpark AI', href: '#jobspark' },
    { label: 'SCOS', href: '#scos' },
  ],
  SQL: [
    { label: 'SCOS', href: '#scos' },
    { label: 'Oracle SQL Cert', href: '#education' },
  ],
  Java: [{ label: 'B.Tech Core CS', href: '#education' }],
  'Scikit-learn': [
    { label: 'tabml', href: '#tabml' },
    { label: 'JobSpark AI', href: '#jobspark' },
    { label: 'Movie RecSys', href: '#recsys' },
  ],
  SVM: [
    { label: 'tabml', href: '#tabml' },
    { label: 'JobSpark AI', href: '#jobspark' },
  ],
  'TF-IDF / BoW': [
    { label: 'JobSpark AI', href: '#jobspark' },
    { label: 'Movie RecSys', href: '#recsys' },
  ],
  SMOTE: [{ label: 'JobSpark AI', href: '#jobspark' }],
  'Pandas / NumPy': [
    { label: 'tabml', href: '#tabml' },
    { label: 'JobSpark AI', href: '#jobspark' },
    { label: 'Movie RecSys', href: '#recsys' },
  ],
  PyTorch: [{ label: 'CAMAI', href: '#camai' }],
  CNN: [{ label: 'CAMAI', href: '#camai' }],
  TensorFlow: [{ label: 'B.Tech AI & DS', href: '#education' }],
  Keras: [{ label: 'B.Tech AI & DS', href: '#education' }],
  OpenCV: [
    { label: 'CAMAI', href: '#camai' },
    { label: 'RealMeds CV', href: '#experience' },
  ],
  'Face Recognition': [{ label: 'Pipra Solutions', href: '#experience' }],
  'Object Detection': [
    { label: 'CAMAI', href: '#camai' },
    { label: 'RealMeds CV', href: '#experience' },
  ],
  'RF-DETR': [{ label: 'RealMeds CV', href: '#experience' }],
  MediaPipe: [{ label: 'B.Tech AI & DS', href: '#education' }],
  'Raspberry Pi 5': [{ label: 'Edge Vision', href: '#edge-ai' }],
  'ONNX Runtime': [
    { label: 'tabml', href: '#tabml' },
    { label: 'Edge Vision', href: '#edge-ai' },
  ],
  Quantization: [{ label: 'B.Tech AI & DS', href: '#education' }],
  'Linux Embedded': [
    { label: 'Edge Vision', href: '#edge-ai' },
    { label: 'NPTEL IoT', href: '#education' },
  ],
  FastAPI: [
    { label: 'JobSpark AI', href: '#jobspark' },
    { label: 'SCOS', href: '#scos' },
  ],
  'SQLAlchemy 2': [{ label: 'SCOS', href: '#scos' }],
  WebSockets: [{ label: 'SCOS', href: '#scos' }],
  'Ionic Capacitor': [{ label: 'SCOS', href: '#scos' }],
  'Git / Docker': [
    { label: 'CAMAI', href: '#camai' },
    { label: 'tabml', href: '#tabml' },
    { label: 'JobSpark AI', href: '#jobspark' },
    { label: 'SCOS', href: '#scos' },
  ],
};

interface SkillItem {
  name: string;
  level: 'expert' | 'proficient' | 'familiar';
}

interface SkillCategory {
  category: string;
  index: string;
  icon: React.ReactNode;
  skills: SkillItem[];
}

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    index: '01',
    category: 'Languages & Web',
    icon: <Code className="w-4 h-4" aria-hidden="true" />,
    skills: [
      { name: 'Python', level: 'expert' },
      { name: 'TypeScript', level: 'proficient' },
      { name: 'JavaScript', level: 'proficient' },
      { name: 'SQL', level: 'proficient' },
      { name: 'Java', level: 'familiar' },
    ],
  },
  {
    index: '02',
    category: 'Classical ML & NLP',
    icon: <Database className="w-4 h-4" aria-hidden="true" />,
    skills: [
      { name: 'Scikit-learn', level: 'expert' },
      { name: 'SVM', level: 'expert' },
      { name: 'TF-IDF / BoW', level: 'expert' },
      { name: 'SMOTE', level: 'proficient' },
      { name: 'Pandas / NumPy', level: 'expert' },
    ],
  },
  {
    index: '03',
    category: 'Deep Learning',
    icon: <Brain className="w-4 h-4" aria-hidden="true" />,
    skills: [
      { name: 'PyTorch', level: 'expert' },
      { name: 'CNN', level: 'proficient' },
      { name: 'TensorFlow', level: 'proficient' },
      { name: 'Keras', level: 'familiar' },
    ],
  },
  {
    index: '04',
    category: 'Computer Vision',
    icon: <Eye className="w-4 h-4" aria-hidden="true" />,
    skills: [
      { name: 'OpenCV', level: 'expert' },
      { name: 'Face Recognition', level: 'expert' },
      { name: 'Object Detection', level: 'proficient' },
      { name: 'RF-DETR', level: 'proficient' },
      { name: 'MediaPipe', level: 'familiar' },
    ],
  },
  {
    index: '05',
    category: 'Edge AI & Hardware',
    icon: <Cpu className="w-4 h-4" aria-hidden="true" />,
    skills: [
      { name: 'Raspberry Pi 5', level: 'expert' },
      { name: 'ONNX Runtime', level: 'proficient' },
      { name: 'Quantization', level: 'proficient' },
      { name: 'Linux Embedded', level: 'proficient' },
    ],
  },
  {
    index: '06',
    category: 'Backend & Mobile Ops',
    icon: <Server className="w-4 h-4" aria-hidden="true" />,
    skills: [
      { name: 'FastAPI', level: 'expert' },
      { name: 'SQLAlchemy 2', level: 'proficient' },
      { name: 'WebSockets', level: 'proficient' },
      { name: 'Ionic Capacitor', level: 'proficient' },
      { name: 'Git / Docker', level: 'proficient' },
    ],
  },
];

function getChipClasses(
  level: SkillItem['level'],
  isHighlighted: boolean,
  isDirect: boolean,
  isRelated: boolean,
) {
  if (!isHighlighted) {
    return 'bg-[#0C0E12] border-white/[0.06] text-[#848A99] opacity-55';
  }
  if (isDirect) {
    return 'bg-[#D93814] border-[#FF5526] text-white font-semibold shadow-[0_6px_14px_-6px_rgba(0,0,0,0.85)]';
  }
  if (isRelated) {
    return 'bg-[#161A22] border-[#FF5526]/55 text-[#F4F2ED] font-semibold';
  }
  switch (level) {
    case 'expert':
      return 'bg-[#161A22] border-white/[0.14] text-[#F4F2ED] font-semibold hover:border-white/[0.28]';
    case 'proficient':
      return 'bg-[#0C0E12] border-white/[0.1] text-[#B2B6C2] font-medium hover:border-white/[0.24] hover:text-[#F4F2ED]';
    case 'familiar':
      return 'bg-[#07080A] border-white/[0.08] text-[#848A99] font-normal hover:border-white/[0.2] hover:text-[#B2B6C2]';
  }
}

const BENTO_SPAN_BY_INDEX = [
  'lg:col-span-4',
  'lg:col-span-5',
  'lg:col-span-3',
  'lg:col-span-4',
  'lg:col-span-3',
  'lg:col-span-5',
] as const;

const SkillDomainCard = React.memo(function SkillDomainCard({
  category,
  catIdx,
  activeLevelFilter,
  selectedSkill,
  relatedHrefs,
  onSelectSkill,
}: {
  category: SkillCategory;
  catIdx: number;
  activeLevelFilter: 'expert' | 'proficient' | 'familiar' | null;
  selectedSkill: string | null;
  relatedHrefs: Set<string>;
  shouldReduceMotion: boolean;
  onSelectSkill: (name: string) => void;
}) {
  const spanClass = BENTO_SPAN_BY_INDEX[catIdx % BENTO_SPAN_BY_INDEX.length];
  return (
    <Reveal direction="up" delay={catIdx * 0.03} distance={14} className={`md:col-span-1 ${spanClass} h-full`}>
      <Tilt3DCard maxDeg={4} glareTone="dark" className="h-full rounded-[1.5rem]">
        <SpotlightBezel className="h-full" coreClassName="h-full p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-[#161A22] border border-white/[0.1] flex items-center justify-center text-[#FF5526]">
                  {category.icon}
                </span>
                <h3 className="font-headline font-bold text-lg text-[#F4F2ED]">
                  {category.category}
                </h3>
              </div>
              <span className="font-mono text-xs text-[#848A99]">{category.index}</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {category.skills.map((skill) => {
                const isHighlighted = activeLevelFilter === null || activeLevelFilter === skill.level;
                const isDirect = selectedSkill === skill.name;
                const isRelated =
                  !isDirect &&
                  relatedHrefs.size > 0 &&
                  (SKILL_PROJECT_MAP[skill.name] || []).some((p) => relatedHrefs.has(p.href));

                return (
                  <button
                    key={skill.name}
                    type="button"
                    aria-pressed={isDirect}
                    onClick={() => onSelectSkill(skill.name)}
                    className={`px-3.5 py-2 min-h-[44px] sm:min-h-[36px] rounded-lg border text-xs font-mono active:scale-[0.96] cursor-pointer transition-[background-color,border-color,color,opacity,transform] duration-100 ${getChipClasses(
                      skill.level,
                      isHighlighted,
                      isDirect,
                      isRelated,
                    )}`}
                  >
                    {skill.name}
                  </button>
                );
              })}
            </div>
          </div>
        </SpotlightBezel>
      </Tilt3DCard>
    </Reveal>
  );
});

export default function Skills() {
  const [activeLevelFilter, setActiveLevelFilter] = useState<'expert' | 'proficient' | 'familiar' | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string>('Python');
  const shouldReduceMotion = useReducedMotion() ?? false;

  const activeProjects = SKILL_PROJECT_MAP[selectedSkill] || [];
  const relatedHrefs = useMemo(() => new Set(activeProjects.map((p) => p.href)), [activeProjects]);

  return (
    <section
      id="skills"
      className="bg-[#0C0E12] text-[#F4F2ED] py-20 md:py-24 border-b border-white/[0.08]"
    >
      <div className="container-studio">
        {/* Header & Sliding Filter Pill Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10">
          <div className="lg:col-span-6">
            <Reveal direction="up" distance={14}>
              <TextScramble
                text="03 · Technical Stack & Tooling"
                className="text-xs font-mono font-semibold text-[#FF5526] tracking-[0.04em] mb-3 inline-block"
              />
            </Reveal>
            <MaskedHeading delay={0.04}>
              <h2 className="font-headline font-bold text-3xl sm:text-5xl text-[#F4F2ED] tracking-tight">
                Core{' '}
                <span className="font-editorial italic font-normal text-[#B2B6C2]">
                  Capabilities
                </span>
              </h2>
            </MaskedHeading>
          </div>

          <div className="lg:col-span-6 flex lg:justify-end">
            <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#101319] border border-white/[0.09]">
              {[
                { id: null, label: 'All' },
                { id: 'expert' as const, label: 'Core Stack' },
                { id: 'proficient' as const, label: 'Project Stack' },
                { id: 'familiar' as const, label: 'Exploring' },
              ].map((filter) => {
                const active = activeLevelFilter === filter.id;
                return (
                  <button
                    key={filter.label}
                    type="button"
                    onClick={() => setActiveLevelFilter(filter.id)}
                    aria-pressed={active}
                    className={`relative px-4 py-2 min-h-[44px] sm:min-h-[40px] rounded-lg text-xs font-mono font-semibold active:scale-[0.96] transition-[color,transform] duration-100 cursor-pointer ${
                      active ? 'text-white' : 'text-[#B2B6C2] hover:text-[#F4F2ED]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={shouldReduceMotion ? undefined : 'skillFilterPill'}
                        className="absolute inset-0 rounded-lg bg-[#D93814]"
                        transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{filter.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <SectionRule className="mb-10" />

        {/* Asymmetric 6-Domain Bento Grid with Memoized Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-stretch">
          {SKILL_CATEGORIES.map((category, catIdx) => (
            <SkillDomainCard
              key={category.category}
              category={category}
              catIdx={catIdx}
              activeLevelFilter={activeLevelFilter}
              selectedSkill={selectedSkill}
              relatedHrefs={relatedHrefs}
              shouldReduceMotion={shouldReduceMotion}
              onSelectSkill={setSelectedSkill}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
