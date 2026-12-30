import { useEffect, useState } from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

function getISTTimeString(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export default function Footer({ onOpenResume }: { onOpenResume: () => void }) {
  const { navigateToSection } = usePortal();
  const [istTime, setIstTime] = useState<string>(() => getISTTimeString());

  useEffect(() => {
    const id = window.setInterval(() => {
      setIstTime(getISTTimeString());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="bg-[#07080A] text-[#F4F2ED] border-t border-white/[0.08] py-12">
      <div className="container-studio">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 items-start">
          {/* Left - Identity */}
          <div>
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection('home');
                }}
                className="font-headline text-lg font-bold text-[#F4F2ED] hover:text-[#FF5526] transition-colors inline-block mb-2"
              >
              P. Rahul Reddy
            </a>
            <p className="text-sm text-[#B2B6C2]">
              Applied AI/ML &amp; Systems Engineer
            </p>
            <p className="text-xs text-[#848A99] mt-2 leading-relaxed max-w-xs">
              Shipping ML pipelines, async FastAPI backends, and Raspberry Pi computer vision software.
            </p>
          </div>

          {/* Center - Quick Links */}
          <div>
            <p className="text-xs font-mono font-semibold text-[#848A99] mb-4">
              Quick Navigation
            </p>
            <div className="flex flex-col gap-1">
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection('projects');
                }}
                className="text-sm text-[#B2B6C2] hover:text-[#FF5526] transition-colors w-fit py-1.5 min-h-[44px] sm:min-h-[34px] inline-flex items-center"
              >
                Systems &amp; Projects
              </a>
              <a
                href="#experience"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection('experience');
                }}
                className="text-sm text-[#B2B6C2] hover:text-[#FF5526] transition-colors w-fit py-1.5 min-h-[44px] sm:min-h-[34px] inline-flex items-center"
              >
                Experience
              </a>
              <a
                href="#skills"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection('skills');
                }}
                className="text-sm text-[#B2B6C2] hover:text-[#FF5526] transition-colors w-fit py-1.5 min-h-[44px] sm:min-h-[34px] inline-flex items-center"
              >
                Capabilities
              </a>
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection('about');
                }}
                className="text-sm text-[#B2B6C2] hover:text-[#FF5526] transition-colors w-fit py-1.5 min-h-[44px] sm:min-h-[34px] inline-flex items-center"
              >
                Profile
              </a>
              <a
                href="#education"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection('education');
                }}
                className="text-sm text-[#B2B6C2] hover:text-[#FF5526] transition-colors w-fit py-1.5 min-h-[44px] sm:min-h-[34px] inline-flex items-center"
              >
                Credentials
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection('contact');
                }}
                className="text-sm text-[#B2B6C2] hover:text-[#FF5526] transition-colors w-fit py-1.5 min-h-[44px] sm:min-h-[34px] inline-flex items-center"
              >
                Contact
              </a>
              <button
                type="button"
                onClick={onOpenResume}
                className="text-sm text-[#B2B6C2] hover:text-[#FF5526] transition-colors text-left w-fit py-1.5 min-h-[44px] sm:min-h-[34px] inline-flex items-center cursor-pointer"
              >
                Resume PDF
              </button>
            </div>
          </div>

          {/* Right - Social + Studio Time */}
          <div>
            <p className="text-xs font-mono font-semibold text-[#848A99] mb-4">
              Connect
            </p>
            <div className="flex gap-3 mb-5">
              <a
                href="https://github.com/PRAHULREDD"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 min-w-[44px] min-h-[44px] rounded-xl bg-[#101319] border border-white/[0.09] text-[#B2B6C2] hover:text-[#FF5526] hover:border-[#FF5526]/40 transition-colors flex items-center justify-center"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>

              <a
                href="https://linkedin.com/in/rahulreddypulicharla"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 min-w-[44px] min-h-[44px] rounded-xl bg-[#101319] border border-white/[0.09] text-[#B2B6C2] hover:text-[#FF5526] hover:border-[#FF5526]/40 transition-colors flex items-center justify-center"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>

              <a
                href="mailto:rahulreddyp24@gmail.com"
                className="p-3 min-w-[44px] min-h-[44px] rounded-xl bg-[#101319] border border-white/[0.09] text-[#B2B6C2] hover:text-[#FF5526] hover:border-[#FF5526]/40 transition-colors flex items-center justify-center"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#101319] border border-white/[0.09] text-xs font-mono text-[#B2B6C2] metric-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5526]" aria-hidden="true" />
              <span>Chennai · {istTime} IST</span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 border-t border-white/[0.08]">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-mono text-[#848A99]">
            <div>© 2026 P. Rahul Reddy. Built with React + Three.js + Motion.</div>
            <div>Chennai, India · Open to Relocation</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
