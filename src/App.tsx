import React, { Suspense, lazy, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ScrollToTop from './components/ScrollToTop';
import SectionNavDots from './components/SectionNavDots';
import PortalSlide from './components/PortalSlide';
import PortalCursor from './components/PortalCursor';
import { PortalProvider, usePortal } from './context/PortalContext';

const loadProjects = () => import('./components/Projects');
const loadExperience = () => import('./components/Experience');
const loadSkills = () => import('./components/Skills');
const loadAbout = () => import('./components/About');
const loadEducation = () => import('./components/EducationCertifications');
const loadHackathons = () => import('./components/Hackathons');
const loadContact = () => import('./components/Contact');
const loadFooter = () => import('./components/Footer');
const loadResumeModal = () => import('./components/ResumeModal');
const loadQuickJumpModal = () => import('./components/QuickJumpModal');

const Projects = lazy(loadProjects);
const Experience = lazy(loadExperience);
const Skills = lazy(loadSkills);
const About = lazy(loadAbout);
const EducationCertifications = lazy(loadEducation);
const Hackathons = lazy(loadHackathons);
const Contact = lazy(loadContact);
const Footer = lazy(loadFooter);
const ResumeModal = lazy(loadResumeModal);
const QuickJumpModal = lazy(loadQuickJumpModal);

function ChapterFallback() {
  return <div className="min-h-[100svh] bg-[#07080A]" aria-hidden="true" />;
}

function ModalPortalSync({ blocked }: { blocked: boolean }) {
  const { setModalBlocked } = usePortal();
  useEffect(() => {
    setModalBlocked(blocked);
  }, [blocked, setModalBlocked]);
  return null;
}

export default function App() {
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isQuickJumpOpen, setIsQuickJumpOpen] = useState(false);
  const [resumeMounted, setResumeMounted] = useState(false);
  const [quickJumpMounted, setQuickJumpMounted] = useState(false);

  const openResume = () => {
    setResumeMounted(true);
    setIsResumeOpen(true);
  };

  const openQuickJump = () => {
    setQuickJumpMounted(true);
    setIsQuickJumpOpen(true);
  };

  // Prefetch secondary chapters smoothly once Hero initial paint settles
  useEffect(() => {
    const prefetchAll = () => {
      void loadProjects();
      void loadExperience();
      void loadSkills();
      void loadAbout();
      void loadEducation();
      void loadHackathons();
      void loadContact();
      void loadFooter();
      void loadResumeModal();
      void loadQuickJumpModal();
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(prefetchAll, { timeout: 900 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetchAll, 450);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isResumeOpen) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickJumpMounted(true);
        setIsQuickJumpOpen((prev) => !prev);
        return;
      }
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName?.toLowerCase();
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !el?.isContentEditable &&
        tag !== 'input' &&
        tag !== 'textarea' &&
        tag !== 'select'
      ) {
        e.preventDefault();
        openQuickJump();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isResumeOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <PortalProvider>
        <ModalPortalSync blocked={isResumeOpen || isQuickJumpOpen} />
        <div id="app" className="h-[100svh] w-full overflow-hidden bg-[#07080A] text-[#F4F2ED] relative">
          {/* Subtle fixed GPU-safe surface film grain */}
          <div
            aria-hidden="true"
            className="grain-overlay pointer-events-none fixed inset-0 z-[45] opacity-[0.032]"
          />
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <Navbar
            onOpenResume={openResume}
            onOpenQuickJump={openQuickJump}
          />
          <SectionNavDots />

          <main id="main-content" className="relative z-10 h-full w-full overflow-hidden">
            <PortalSlide index={0}>
              <Hero onOpenResume={openResume} />
            </PortalSlide>
            <PortalSlide index={1}>
              <Suspense fallback={<ChapterFallback />}>
                <Projects />
              </Suspense>
            </PortalSlide>
            <PortalSlide index={2}>
              <Suspense fallback={<ChapterFallback />}>
                <Experience />
              </Suspense>
            </PortalSlide>
            <PortalSlide index={3}>
              <Suspense fallback={<ChapterFallback />}>
                <Skills />
              </Suspense>
            </PortalSlide>
            <PortalSlide index={4}>
              <Suspense fallback={<ChapterFallback />}>
                <About />
              </Suspense>
            </PortalSlide>
            <PortalSlide index={5}>
              <Suspense fallback={<ChapterFallback />}>
                <EducationCertifications />
                <Hackathons />
              </Suspense>
            </PortalSlide>
            <PortalSlide index={6}>
              <Suspense fallback={<ChapterFallback />}>
                <Contact />
                <Footer onOpenResume={openResume} />
              </Suspense>
            </PortalSlide>
          </main>

          <PortalCursor />
          {resumeMounted && (
            <Suspense fallback={null}>
              <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} />
            </Suspense>
          )}
          {quickJumpMounted && (
            <Suspense fallback={null}>
              <QuickJumpModal
                isOpen={isQuickJumpOpen}
                onClose={() => setIsQuickJumpOpen(false)}
                onOpenResume={openResume}
              />
            </Suspense>
          )}
          <ScrollToTop />
        </div>
      </PortalProvider>
    </MotionConfig>
  );
}
