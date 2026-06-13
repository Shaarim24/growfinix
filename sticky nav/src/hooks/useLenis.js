import { useEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useLenis() {
  const lenisRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      // Reduced motion: skip Lenis, use native browser scroll
      return;
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      infinite: false,
    });

    lenisRef.current = lenis;

    // Sync Lenis scroll events → GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    // Run a standard requestAnimationFrame loop for Lenis
    let rafId;
    const update = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Stable scrollTo function — useCallback prevents re-creating on every render
  const scrollTo = useCallback((target, options = {}) => {
    // Lock scrollspy observer so active section doesn't flicker mid-animation
    window.__scrollSpyLocked = true;

    const releaseLock = () => {
      window.__scrollSpyLocked = false;
    };

    // Safety fallback: release lock after 1.7s even if onComplete never fires
    const lockTimeout = setTimeout(releaseLock, 1700);

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        offset: -72, // Sticky navbar height offset
        duration: 1.5,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        onComplete: () => {
          clearTimeout(lockTimeout);
          releaseLock();
        },
        ...options,
      });
    } else {
      // Fallback for reduced-motion users — native smooth scroll
      const element = typeof target === 'string'
        ? document.querySelector(target)
        : target;

      if (element) {
        const offset = 72;
        const top =
          element.getBoundingClientRect().top +
          window.scrollY -
          offset;

        window.scrollTo({ top, behavior: 'smooth' });
      }

      setTimeout(() => {
        clearTimeout(lockTimeout);
        releaseLock();
      }, 600);
    }
  }, []); // No deps — lenisRef is a ref, not state

  return { scrollTo };
}
