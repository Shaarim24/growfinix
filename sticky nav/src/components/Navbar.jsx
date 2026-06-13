import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUpRight } from 'lucide-react';
import { NAV_LINKS } from '../constants/navigation';

export default function Navbar({ activeSection, scrollToSection }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  const hamburgerRef = useRef(null);

  // Scroll handler to track scrolled state for padding and shadow transitions
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard focus trap and page lock when mobile menu overlay is visible
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      const focusable = mobileMenuRef.current?.querySelectorAll(
        'a[href], button, textarea, input, select'
      );
      if (focusable && focusable.length > 0) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        const trapKey = (e) => {
          if (e.key === 'Tab') {
            if (e.shiftKey) {
              if (document.activeElement === first) {
                last.focus();
                e.preventDefault();
              }
            } else {
              if (document.activeElement === last) {
                first.focus();
                e.preventDefault();
              }
            }
          }
          if (e.key === 'Escape') {
            setIsMobileMenuOpen(false);
            hamburgerRef.current?.focus();
          }
        };

        document.addEventListener('keydown', trapKey);
        first.focus();
        return () => document.removeEventListener('keydown', trapKey);
      }
    } else {
      document.body.style.overflow = '';
    }
  }, [isMobileMenuOpen]);

  // Read once on mount and memoize — avoids calling window.matchMedia on every render
  const prefersReducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
          isScrolled 
            ? 'py-3.5 backdrop-blur-md bg-[#F4F4F0]/85 border-b border-industrial-border/40 shadow-md' 
            : 'py-6 bg-transparent border-b border-transparent'
        }`}
        role="banner"
      >
        <div className="max-w-[84%] mx-auto flex items-center justify-between">
          
          {/* Brand Logo */}
          <button 
            onClick={() => scrollToSection('#home')}
            className="flex items-center gap-2 group focus-visible:outline-none cursor-pointer"
            aria-label="Scroll to home page"
          >
            <span className="font-mono text-xs bg-rich-black text-[#F4F4F0] px-2 py-1 font-bold tracking-widest transition-colors duration-300 group-hover:bg-cobalt">
              STK // NAV
            </span>
            <span className="font-display text-sm tracking-wider font-extrabold uppercase hidden sm:inline-block">
              Sticky Navigation
            </span>
          </button>

          {/* Navigation Items (Desktop) */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Desktop Primary Navigation">
            {NAV_LINKS.map((link) => {
              const cleanId = link.id.replace('#', '');
              const isActive = activeSection === cleanId;

              return (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className={`relative px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors duration-300 focus-visible:outline-none cursor-pointer ${
                    isActive ? 'text-cobalt' : 'text-rich-black/60 hover:text-rich-black'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="relative z-10">{link.name}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeUnderline"
                      className="absolute bottom-0 left-4 right-4 h-0.5 bg-construction"
                      transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 350, damping: 28 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Call-to-action button */}
          <div className="hidden md:flex items-center">
            <a 
              href="#showcase"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#showcase');
              }}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase border border-rich-black px-4 py-2 hover:bg-rich-black hover:text-matte-bg transition-all duration-300 cursor-pointer"
            >
              Interactive Showcase <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Mobile hamburger menu control */}
          <button
            ref={hamburgerRef}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-rich-black focus-visible:outline-none cursor-pointer"
            aria-expanded={isMobileMenuOpen ? 'true' : 'false'}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <div className="relative w-6 h-5 flex flex-col justify-between">
              <span className={`w-full h-0.5 bg-rich-black transition-transform duration-300 ${isMobileMenuOpen ? 'rotate-45 translate-y-[9px]' : ''}`} />
              <span className={`w-full h-0.5 bg-rich-black transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
              <span className={`w-full h-0.5 bg-rich-black transition-transform duration-300 ${isMobileMenuOpen ? '-rotate-45 translate-y-[-9px]' : ''}`} />
            </div>
          </button>
        </div>
      </header>

      {/* Mobile navigation overlay drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            ref={mobileMenuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="fixed inset-0 w-full h-full z-50 bg-[#F4F4F0] flex flex-col justify-between p-8 md:hidden"
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between border-b border-industrial-border pb-4">
              <span className="font-mono text-xs bg-rich-black text-[#F4F4F0] px-2 py-1 font-bold tracking-widest">
                STK // NAV
              </span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-rich-black focus-visible:outline-none cursor-pointer"
                aria-label="Close interactive drawer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex flex-col gap-6 my-auto" aria-label="Mobile Secondary Navigation">
              {NAV_LINKS.map((link, idx) => {
                const isActive = activeSection === link.id.replace('#', '');
                return (
                  <motion.div
                    key={link.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 + 0.1 }}
                  >
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setTimeout(() => scrollToSection(link.id), 250);
                      }}
                      className="font-display text-4xl font-extrabold uppercase tracking-tight text-left w-full hover:text-cobalt transition-colors duration-200 flex items-center justify-between group cursor-pointer"
                    >
                      <span className={`${isActive ? 'text-cobalt border-l-4 border-construction pl-3' : ''}`}>
                        {link.name}
                      </span>
                      <ArrowUpRight className="w-6 h-6 opacity-0 group-hover:opacity-100 text-construction transition-all" />
                    </button>
                  </motion.div>
                );
              })}
            </nav>

            <div className="border-t border-industrial-border/60 pt-6">
              <div className="grid grid-cols-2 gap-4 font-mono text-[10px] text-industrial-gray uppercase">
                <div>
                  <p className="font-bold text-rich-black">Creative Direction</p>
                  <p>Antigravity Studio</p>
                </div>
                <div>
                  <p className="font-bold text-rich-black">Build Config</p>
                  <p>Awwwards Intern</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
