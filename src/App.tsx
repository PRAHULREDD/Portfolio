import React, { Suspense, lazy, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ScrollToTop from './components/ScrollToTop';
import PortalSlide from './components/PortalSlide';
import PortalCursor from './components/PortalCursor';
import { PortalProvider } from './context/PortalContext';

const loadProjects = () => import('./components/Projects');
const loadExperience = () => import('./components/Experience');
const loadSkills = () => import('./components/Skills');
const loadAbout = () => import('./components/About');
const loadEducation = () => import('./components/EducationCertifications');
const loadHackathons = () => import('./components/Hackathons');
const loadContact = () => import('./components/Contact');
const loadFooter = () => import('./components/Footer');

const Projects = lazy(loadProjects);
const Experience = lazy(loadExperience);
const Skills = lazy(loadSkills);
const About = lazy(loadAbout);
const EducationCertifications = lazy(loadEducation);
const Hackathons = lazy(loadHackathons);
const Contact = lazy(loadContact);
const Footer = lazy(loadFooter);

function ChapterFallback() {
  return <div className="min-h-[100svh] bg-[#07080A]" aria-hidden="true" />;
}

export default function App() {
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

  return (
    <MotionConfig reducedMotion="user">
      <PortalProvider>
        <div id="app" className="h-[100svh] w-full overflow-hidden bg-[#07080A] text-[#F4F2ED] relative">
          {/* Subtle fixed GPU-safe surface film grain */}
          <div
            aria-hidden="true"
            className="grain-overlay pointer-events-none fixed inset-0 z-[45] opacity-[0.032]"
          />
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <Navbar />

          <main id="main-content" className="relative z-10 h-full w-full overflow-hidden">
            <PortalSlide index={0}>
              <Hero />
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
                <Footer />
              </Suspense>
            </PortalSlide>
          </main>

          <PortalCursor />
          <ScrollToTop />
        </div>
      </PortalProvider>
    </MotionConfig>
  );
}
