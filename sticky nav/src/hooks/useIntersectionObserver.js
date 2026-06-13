import { useEffect, useRef, useState } from 'react';

/**
 * Custom hook to monitor viewport intersection for scroll reveals.
 * @param {object} options - Configuration options for the observer
 * @param {number|number[]} options.threshold - Percent of target visible before triggering (default: 0.1)
 * @param {string} options.rootMargin - Margin box around root (default: '0px')
 * @param {boolean} options.triggerOnce - Stop observing after intersecting once (default: true)
 * @returns {[React.RefObject, boolean]} - Element ref and intersection state
 */
export function useIntersectionObserver(options = {}) {
  const { threshold = 0.1, rootMargin = '0px', triggerOnce = true } = options;
  const [isIntersecting, setIsIntersecting] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
      
      // Stop tracking if only animating entrance once
      if (entry.isIntersecting && triggerOnce) {
        observer.unobserve(element);
      }
    }, { threshold, rootMargin });

    observer.observe(element);

    return () => {
      if (element && !triggerOnce) {
        observer.unobserve(element);
      }
      observer.disconnect();
    };
  }, [threshold, rootMargin, triggerOnce]);

  return [elementRef, isIntersecting];
}
