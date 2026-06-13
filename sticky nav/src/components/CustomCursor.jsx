import React, { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export default function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [hoverState, setHoverState] = useState('default'); // 'default' | 'hovered' | 'text'

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Spring config for outer ring — slightly laggy for premium feel
  const springConfig = { damping: 28, stiffness: 200, mass: 0.5 };
  const ringX = useSpring(cursorX, springConfig);
  const ringY = useSpring(cursorY, springConfig);

  // Offset inner dot by 13px so it centers at the actual cursor tip
  const dotX = useTransform(cursorX, (v) => v + 13);
  const dotY = useTransform(cursorY, (v) => v + 13);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    if (prefersReducedMotion || isTouchDevice) {
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    setVisible(true);
    document.documentElement.classList.add('has-custom-cursor');

    const moveCursor = (e) => {
      cursorX.set(e.clientX - 16);
      cursorY.set(e.clientY - 16);
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      if (!target) return;

      const isInteractive =
        target.tagName === 'A' ||
        target.tagName === 'BUTTON' ||
        target.closest('a') ||
        target.closest('button') ||
        target.closest('[role="button"]') ||
        target.closest('.interactive-target');

      const isTextMask =
        target.classList?.contains('cursor-text-mask') ||
        target.closest?.('.cursor-text-mask');

      if (isTextMask) {
        setHoverState('text');
      } else if (isInteractive) {
        setHoverState('hovered');
      } else {
        setHoverState('default');
      }
    };

    window.addEventListener('mousemove', moveCursor, { passive: true });
    window.addEventListener('mouseover', handleMouseOver, { passive: true });

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [cursorX, cursorY]);

  if (!visible) return null;

  return (
    <>
      {/* Outer spring-lagged ring */}
      <motion.div
        className="custom-cursor fixed top-0 left-0 w-8 h-8 rounded-full pointer-events-none z-[9998] mix-blend-difference hidden md:block border"
        style={{
          x: ringX,
          y: ringY,
          borderColor: hoverState === 'text' ? '#0B3C9B' : '#FF5500',
          borderWidth: hoverState === 'text' ? '0px' : '1.5px',
          backgroundColor: hoverState === 'text' ? '#0B3C9B' : 'transparent',
        }}
        animate={{
          scale: hoverState === 'text' ? 2.5 : hoverState === 'hovered' ? 1.6 : 1,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      />

      {/* Inner pinpoint — tracks cursor directly via motion values, no animation delay */}
      <motion.div
        className="custom-cursor fixed top-0 left-0 w-1.5 h-1.5 bg-[#FF5500] rounded-full pointer-events-none z-[9998] mix-blend-difference hidden md:block"
        style={{
          x: dotX,
          y: dotY,
        }}
        animate={{
          scale: hoverState === 'text' ? 0 : hoverState === 'hovered' ? 0.5 : 1,
          opacity: hoverState === 'text' ? 0 : 1,
        }}
        transition={{ type: 'tween', duration: 0.1 }}
      />
    </>
  );
}
