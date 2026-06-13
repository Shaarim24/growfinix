import { useEffect, useState, useRef } from 'react';

/**
 * Custom hook to track active section in navigation based on scrolling position.
 * Uses Intersection Observer API with edge-case fallbacks for top/bottom of page.
 *
 * @param {string[]} sectionIds - Array of section DOM IDs to monitor.
 * @returns {string} - ID of the currently active section.
 */
export function useScrollSpy(sectionIds) {
  const [activeSection, setActiveSection] = useState('');
  // Stable ref to avoid re-running effect when sectionIds array identity changes
  const sectionIdsRef = useRef(sectionIds);
  sectionIdsRef.current = sectionIds;

  useEffect(() => {
    const ids = sectionIdsRef.current;

    // rootMargin: trigger when section enters the upper 20%-30% zone of the viewport
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0,
    };

    const observerCallback = (entries) => {
      // Skip if a programmatic nav scroll is in progress (set by useLenis.scrollTo)
      if (window.__scrollSpyLocked) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    // Edge-case fallback: handle top-of-page and bottom-of-page
    const handleScrollEdges = () => {
      if (window.__scrollSpyLocked) return;
      const scrollY = window.scrollY;

      if (scrollY < 80 && ids.length > 0) {
        setActiveSection(ids[0]);
        return;
      }

      const totalHeight = document.documentElement.scrollHeight;
      const viewHeight = window.innerHeight;
      if (scrollY + viewHeight >= totalHeight - 20 && ids.length > 0) {
        setActiveSection(ids[ids.length - 1]);
      }
    };

    window.addEventListener('scroll', handleScrollEdges, { passive: true });
    // Run once immediately on mount to set the initial active section
    handleScrollEdges();

    return () => {
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.unobserve(el);
      });
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollEdges);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps — we use a ref to access sectionIds; the observer is set up once

  return activeSection;
}
