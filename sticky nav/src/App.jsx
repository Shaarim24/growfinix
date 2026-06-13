import React, { useState, useCallback, useRef } from 'react';
import Navbar from './components/Navbar';
import Hero from './sections/Hero';
import FeaturesGrid from './sections/FeaturesGrid';
import InteractiveScroll from './sections/InteractiveScroll';
import TechStack from './sections/TechStack';
import KeyboardDemo from './sections/KeyboardDemo';
import FinalShowcase from './sections/FinalShowcase';
import GridBackground from './components/GridBackground';
import NoiseOverlay from './components/NoiseOverlay';
import CustomCursor from './components/CustomCursor';

import { useLenis } from './hooks/useLenis';
import { useScrollSpy } from './hooks/useScrollSpy';

const sectionIds = [
  'home',
  'features',
  'experience',
  'tech',
  'navigation-demo',
  'showcase'
];

export default function App() {
  // Manual override — set immediately on click for instant visual feedback
  const [manualActive, setManualActive] = useState(null);
  const overrideTimerRef = useRef(null);

  // Observer-driven active section (takes over after scroll animation ends)
  const observedActive = useScrollSpy(sectionIds);

  // Merge: manual click override wins during scroll animation, observer takes over after
  const activeSection = manualActive || observedActive;

  const { scrollTo: rawScrollTo } = useLenis();

  const scrollTo = useCallback((target) => {
    // 1. Instantly update the active highlight — no waiting for observer
    const sectionId = target.replace('#', '');
    setManualActive(sectionId);

    // 2. Clear any previous override timer
    if (overrideTimerRef.current) {
      clearTimeout(overrideTimerRef.current);
    }

    // 3. After Lenis finishes animating (~1.7s), hand control back to observer
    overrideTimerRef.current = setTimeout(() => {
      setManualActive(null);
    }, 1700);

    // 4. Trigger the smooth scroll
    rawScrollTo(target);
  }, [rawScrollTo]);

  return (
    <>
      {/* Background aesthetics */}
      <CustomCursor />
      <NoiseOverlay />
      <GridBackground />

      {/* Persistent sticky header */}
      <Navbar activeSection={activeSection} scrollToSection={scrollTo} />

      {/* Main Content Sections */}
      <main className="relative z-10 w-full min-h-screen">
        <Hero scrollToSection={scrollTo} />
        <FeaturesGrid />
        <InteractiveScroll />
        <TechStack />
        <KeyboardDemo scrollToSection={scrollTo} />
        <FinalShowcase />
      </main>
    </>
  );
}
