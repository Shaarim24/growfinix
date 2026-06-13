import React, { useState, useEffect } from 'react';
import { Keyboard, Eye, EyeOff, Shield } from 'lucide-react';
import { HOTKEYS_DATA } from '../constants/navigation';

export default function KeyboardDemo({ scrollToSection }) {
  const [activeFocus, setActiveFocus] = useState('None');
  const [highContrast, setHighContrast] = useState(false);
  const [emulatedReducedMotion, setEmulatedReducedMotion] = useState(false);
  
  // Track document active focus nodes for accessibility telemetry
  useEffect(() => {
    const handleFocus = () => {
      const activeEl = document.activeElement;
      if (activeEl) {
        const name = 
          activeEl.getAttribute('aria-label') || 
          activeEl.textContent?.slice(0, 20) || 
          activeEl.id || 
          activeEl.tagName;
        setActiveFocus(name);
      }
    };

    const handleBlur = () => {
      setTimeout(() => {
        if (!document.hasFocus()) {
          setActiveFocus('None');
        } else {
          handleFocus();
        }
      }, 50);
    };

    window.addEventListener('focusin', handleFocus);
    window.addEventListener('focusout', handleBlur);
    return () => {
      window.removeEventListener('focusin', handleFocus);
      window.removeEventListener('focusout', handleBlur);
    };
  }, []);

  // Set contrast state class
  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('dark');
      document.body.style.filter = 'contrast(1.2) saturate(1.1)';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.filter = '';
    }
  }, [highContrast]);

  // Set motion state class
  useEffect(() => {
    if (emulatedReducedMotion) {
      document.documentElement.classList.add('emulate-reduced-motion');
      const styleEl = document.createElement('style');
      styleEl.id = 'emulated-reduced-motion-styles';
      styleEl.innerHTML = `
        *, *::before, *::after {
          animation-duration: 0.001ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.001ms !important;
          scroll-behavior: auto !important;
        }
      `;
      document.head.appendChild(styleEl);
    } else {
      document.documentElement.classList.remove('emulate-reduced-motion');
      document.getElementById('emulated-reduced-motion-styles')?.remove();
    }
  }, [emulatedReducedMotion]);

  // Listen to keyboard hotkeys globally
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        return;
      }

      const key = e.key.toLowerCase();
      const match = HOTKEYS_DATA.find((h) => h.key.toLowerCase() === key);
      
      if (match) {
        e.preventDefault();
        if (match.target === 'contrast') {
          setHighContrast((prev) => !prev);
        } else if (match.target === 'motion') {
          setEmulatedReducedMotion((prev) => !prev);
        } else {
          scrollToSection(match.target);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scrollToSection]);

  return (
    <section 
      id="navigation-demo" 
      className="relative px-[8%] py-32 border-b border-industrial-border/40 select-none bg-[#ECECE6]/20"
    >
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-20">
          <div className="md:col-span-8">
            <span className="font-mono text-xs text-construction font-bold tracking-widest block mb-4 uppercase">
              // ACCESSIBILITY_LABS
            </span>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold uppercase tracking-tight leading-[0.95] text-rich-black">
              ACCESSIBILITY & <br />
              <span className="text-cobalt">TACTILE CONTROL.</span>
            </h2>
          </div>
          <div className="md:col-span-4 flex items-end">
            <p className="font-sans text-xs sm:text-sm text-rich-black/75 font-light leading-relaxed">
              We design web applications to adapt to diverse interaction needs, supporting keyboard controls, high contrast ratios, and motion-inhibited states.
            </p>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Controls Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="border border-industrial-border bg-[#ECECE6]/40 p-8 corner-mark corner-mark-tl">
              <h3 className="font-display text-xl uppercase tracking-tight mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-cobalt" /> Adaptive Overrides
              </h3>
              <p className="font-sans text-xs text-rich-black/70 leading-relaxed mb-6 font-light">
                Override browser parameters to preview contrast alignments and motion reductions. Active changes update document styles immediately.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => setHighContrast(!highContrast)}
                  className={`flex items-center justify-between p-4 border font-mono text-[10px] font-bold uppercase transition-all duration-300 cursor-pointer ${
                    highContrast
                      ? 'border-cobalt bg-cobalt text-white'
                      : 'border-industrial-border hover:border-rich-black text-rich-black bg-[#F4F4F0]'
                  }`}
                  aria-label={`Toggle high contrast mode. Currently ${highContrast ? 'Enabled' : 'Disabled'}`}
                >
                  <span className="flex items-center gap-2">
                    {highContrast ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    High Contrast
                  </span>
                  <span>[ {highContrast ? 'ON' : 'OFF'} ]</span>
                </button>

                <button
                  onClick={() => setEmulatedReducedMotion(!emulatedReducedMotion)}
                  className={`flex items-center justify-between p-4 border font-mono text-[10px] font-bold uppercase transition-all duration-300 cursor-pointer ${
                    emulatedReducedMotion
                      ? 'border-construction bg-construction text-white'
                      : 'border-industrial-border hover:border-rich-black text-rich-black bg-[#F4F4F0]'
                  }`}
                  aria-label={`Toggle reduced motion emulation. Currently ${emulatedReducedMotion ? 'Enabled' : 'Disabled'}`}
                >
                  <span className="flex items-center gap-2">
                    <Keyboard className="w-4 h-4" />
                    Reduce Motion
                  </span>
                  <span>[ {emulatedReducedMotion ? 'ON' : 'OFF'} ]</span>
                </button>
              </div>
            </div>

            <div className="border border-industrial-border bg-[#ECECE6]/40 p-8 corner-mark corner-mark-tl">
              <h3 className="font-display text-xl uppercase tracking-tight mb-4 flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-construction" /> System Hotkeys
              </h3>
              <p className="font-sans text-xs text-rich-black/70 leading-relaxed mb-6 font-light">
                Press any of the following keys anywhere on the page to skip scrolling and jump directly to relevant target modules.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {HOTKEYS_DATA.map((hotkey) => (
                  <div 
                    key={hotkey.key}
                    className="flex items-center justify-between p-3 border border-industrial-border bg-[#F4F4F0]/65 text-[10px] font-mono"
                  >
                    <span className="text-rich-black/70 uppercase">{hotkey.action}</span>
                    <span className="bg-rich-black text-[#F4F4F0] px-2 py-0.5 font-bold rounded-sm border border-industrial-gray/25 shadow-sm">
                      {hotkey.key}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Telemetry Column */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="border border-industrial-border bg-rich-black text-[#DCDCD6] p-8 flex flex-col justify-between h-full corner-mark corner-mark-tl font-mono">
              <div>
                <div className="flex items-center justify-between border-b border-industrial-gray/20 pb-4 mb-6">
                  <span className="text-construction font-bold tracking-widest text-xs uppercase">// FOCUS_TELEMETRY</span>
                  <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] text-industrial-gray block uppercase">ACTIVE_FOCUS_NODE</span>
                    <span className="text-lg text-white font-bold tracking-tight block truncate mt-1">
                      {activeFocus}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-industrial-gray/10 space-y-2">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-industrial-gray">CONTRAST_MODE</span>
                      <span className={highContrast ? 'text-green-400 font-bold' : 'text-industrial-gray'}>
                        {highContrast ? 'HIGH_CONTRAST' : 'STANDARD'}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-industrial-gray">MOTION_STATE</span>
                      <span className={emulatedReducedMotion ? 'text-construction font-bold' : 'text-industrial-gray'}>
                        {emulatedReducedMotion ? 'REDUCED_MOTION' : 'FULL_MOTION'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-industrial-gray/50 mt-12 leading-relaxed border-t border-industrial-gray/10 pt-4">
                * Pressing [Tab] shifts focus outline highlights to indicate screen reader anchor boundaries.
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
