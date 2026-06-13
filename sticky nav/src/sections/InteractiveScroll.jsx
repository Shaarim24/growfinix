import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function InteractiveScroll() {
  const containerRef = useRef(null);
  const rotatingCompassRef = useRef(null);
  const [activeStep, setActiveStep] = useState(1);
  // Live ratio display for the telemetry panel — updated via motion value event
  const [progressDisplay, setProgressDisplay] = useState('0.0');

  // Framer Motion scroll tracking scoped to this section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // --- All hooks called at top level (Rules of Hooks) ---
  const timelineScaleY = useSpring(
    useTransform(scrollYProgress, [0.05, 0.95], [0, 1]),
    { stiffness: 100, damping: 30, restDelta: 0.001 }
  );

  const ballProgress = useTransform(scrollYProgress, [0.1, 0.4], [0, 100]);

  // Parallax layers — must be top-level, not inside JSX
  const layer1Y = useTransform(scrollYProgress, [0.7, 0.95], [-15, 15]);
  const layer3Y = useTransform(scrollYProgress, [0.7, 0.95], [20, -20]);

  // Update text display for the telemetry readout reactively
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setProgressDisplay((latest * 100).toFixed(1));
  });

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Rotating background compass driven by scroll
      gsap.fromTo(
        rotatingCompassRef.current,
        { rotate: 0, scale: 0.9 },
        {
          rotate: 360,
          scale: 1.1,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
          },
        }
      );

      // Text mask reveals
      gsap.utils.toArray('.mask-reveal-txt').forEach((txt) => {
        gsap.fromTo(
          txt,
          { y: '100%' },
          {
            y: '0%',
            duration: 1.2,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: txt,
              start: 'top 85%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });
    }, containerRef);

    // Track which step panel is active via scroll ratio
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const ratio = -rect.top / (rect.height - window.innerHeight);
      if (ratio < 0.33) setActiveStep(1);
      else if (ratio < 0.66) setActiveStep(2);
      else setActiveStep(3);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      ctx.revert();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <section
      id="experience"
      ref={containerRef}
      className="relative px-[8%] py-0 border-b border-industrial-border/40 select-none min-h-[300vh]"
    >
      {/* Rotating blueprint compass — GSAP ScrollTrigger controlled */}
      <div className="absolute inset-0 pointer-events-none z-0 flex items-center justify-center overflow-hidden">
        <div
          ref={rotatingCompassRef}
          className="w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] border border-dashed border-industrial-gray/10 rounded-full flex items-center justify-center opacity-30"
        >
          <div className="w-[80%] h-[80%] border border-dashed border-industrial-gray/15 rounded-full flex items-center justify-center">
            <div className="absolute w-full h-[1px] bg-industrial-gray/20" />
            <div className="absolute h-full w-[1px] bg-industrial-gray/20" />
            <div className="w-[60%] h-[60%] border border-dashed border-industrial-gray/20 rounded-full" />
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row relative">
        {/* LEFT: Sticky progress indicator */}
        <div className="w-full md:w-5/12 md:h-screen md:sticky md:top-0 flex flex-col justify-center py-20 md:py-0 z-10">
          <span className="font-mono text-xs text-construction font-bold tracking-widest block mb-4 uppercase">
            // INTERACTIVE_CHRONICLE
          </span>

          <div className="relative pl-12 border-l border-industrial-border/60">
            {/* Vertical growing progress line */}
            <motion.div
              style={{ scaleY: timelineScaleY }}
              className="absolute left-[-1px] top-0 bottom-0 w-[1.5px] bg-cobalt origin-top"
            />

            <div className="font-display text-8xl font-black text-rich-black leading-none mb-6">
              0{activeStep} <span className="text-industrial-gray/40 text-4xl">/ 03</span>
            </div>

            <h3 className="font-mono text-xs uppercase tracking-wider text-rich-black font-bold">
              {activeStep === 1 && 'PHYSICALITY & EASE'}
              {activeStep === 2 && 'INTUITIVE OBSERVATIONS'}
              {activeStep === 3 && 'SPATIAL COORDINATES'}
            </h3>

            <p className="font-sans text-xs text-rich-black/60 mt-4 leading-relaxed max-w-xs font-light">
              {activeStep === 1 && 'Designing scroll kinetics around physics. We replace immediate jumps with inertial momentum to build weight and realism.'}
              {activeStep === 2 && 'Computing viewport dimensions asynchronously. Leveraging passive observation cycles to maintain high framerates.'}
              {activeStep === 3 && 'Animating across axes. Drawing depth transformations as 3D layers translate along depth layers on vertical scroll.'}
            </p>
          </div>
        </div>

        {/* RIGHT: Scrolling content cards */}
        <div className="w-full md:w-7/12 py-10 md:py-32 flex flex-col gap-[40vh] z-10">

          {/* Card 1 */}
          <div className="relative border border-industrial-border bg-[#ECECE6]/40 p-8 md:p-12 min-h-[450px] flex flex-col justify-between">
            <div>
              <span className="font-mono text-[9px] text-industrial-gray tracking-wider block mb-4">
                [ MODULE_SEC // 01 ]
              </span>
              <h4 className="text-3xl font-display uppercase tracking-tight text-rich-black mb-6 overflow-hidden">
                <span className="block mask-reveal-txt">SCROLL DYNAMICS ARE</span>
                <span className="block mask-reveal-txt text-cobalt">KINETIC SYSTEMS.</span>
              </h4>
              <p className="font-sans text-sm text-rich-black/75 font-light leading-relaxed mb-8">
                Inertia transforms input. By mapping device input into high-order polynomial scroll functions, Lenis yields a physical connection between finger swipe and layout motion.
              </p>
            </div>

            {/* Physics ball widget */}
            <div className="border border-industrial-border bg-[#F4F4F0] p-6 relative overflow-hidden">
              <div className="font-mono text-[8px] text-industrial-gray uppercase mb-4">// EASE_SPEED_TRACTOR</div>
              <div className="relative h-[2px] bg-industrial-border w-full flex items-center">
                <div className="absolute left-[25%] w-1 h-1 bg-industrial-gray/40 rounded-full" />
                <div className="absolute left-[50%] w-1 h-1 bg-industrial-gray/40 rounded-full" />
                <div className="absolute left-[75%] w-1 h-1 bg-industrial-gray/40 rounded-full" />
                <motion.div
                  style={{ x: ballProgress }}
                  className="w-4 h-4 bg-construction rounded-full flex items-center justify-center absolute left-0"
                >
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                </motion.div>
              </div>
              <div className="flex justify-between font-mono text-[8px] text-industrial-gray uppercase mt-4">
                <span>POS: 0.0</span>
                <span>VELOCITY: STATIC</span>
                <span>ACCEL: 9.8 M/S²</span>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="relative border border-industrial-border bg-[#ECECE6]/40 p-8 md:p-12 min-h-[450px] flex flex-col justify-between">
            <div>
              <span className="font-mono text-[9px] text-industrial-gray tracking-wider block mb-4">
                [ MODULE_SEC // 02 ]
              </span>
              <h4 className="text-3xl font-display uppercase tracking-tight text-rich-black mb-6 overflow-hidden">
                <span className="block mask-reveal-txt">COMPUTATIONAL</span>
                <span className="block mask-reveal-txt text-cobalt">VIEWPORT TARGETING.</span>
              </h4>
              <p className="font-sans text-sm text-rich-black/75 font-light leading-relaxed mb-8">
                Instead of executing heavy recalculations on every scroll tick, the Intersection Observer API computes overlap ratios inside idle execution frames, preserving system performance.
              </p>
            </div>

            {/* Live observer telemetry terminal */}
            <div className="border border-industrial-border bg-rich-black text-[#DCDCD6] p-6 font-mono text-[10px] space-y-1.5">
              <div className="text-construction font-bold">// REAL-TIME OBSERVER TELEMETRY</div>
              <div className="flex justify-between border-b border-industrial-gray/20 pb-2">
                <span>NODE_ID: #experience</span>
                <span className="text-green-400">STATUS: ACTIVE</span>
              </div>
              <div className="flex justify-between text-industrial-gray">
                <span>INTERSECTING: TRUE</span>
                {/* Reactive display via useMotionValueEvent — no .get() in JSX */}
                <span>RATIO: {progressDisplay}%</span>
              </div>
              <div className="flex justify-between text-industrial-gray">
                <span>THRESHOLD_MET: TRUE</span>
                <span>FPS: 60 / LOCK</span>
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="relative border border-industrial-border bg-[#ECECE6]/40 p-8 md:p-12 min-h-[450px] flex flex-col justify-between">
            <div>
              <span className="font-mono text-[9px] text-industrial-gray tracking-wider block mb-4">
                [ MODULE_SEC // 03 ]
              </span>
              <h4 className="text-3xl font-display uppercase tracking-tight text-rich-black mb-6 overflow-hidden">
                <span className="block mask-reveal-txt">DEPTH LAYERING</span>
                <span className="block mask-reveal-txt text-cobalt">AND PERSPECTIVE.</span>
              </h4>
              <p className="font-sans text-sm text-rich-black/75 font-light leading-relaxed mb-8">
                Layers move at different speeds relative to the scroll vector, building architectural depth. Parallax maps scroll displacement to visual translation coordinates.
              </p>
            </div>

            {/* 3D parallax layer stack */}
            <div className="border border-industrial-border bg-[#F4F4F0] p-8 h-48 flex items-center justify-center relative overflow-hidden">
              {/* Layer 1 — Back (slow) */}
              <motion.div
                style={{ y: layer1Y }}
                className="absolute w-36 h-20 border border-dashed border-industrial-gray/30 bg-[#F4F4F0]/80 z-0 flex items-center justify-center"
              >
                <span className="font-mono text-[7px] text-industrial-gray">[LAYER_01 / SLOW]</span>
              </motion.div>

              {/* Layer 2 — Middle (static) */}
              <div className="absolute w-36 h-20 border border-industrial-gray bg-[#ECECE6]/90 z-10 shadow-md flex items-center justify-center">
                <span className="font-mono text-[7px] text-rich-black font-bold">[LAYER_02 / STAT]</span>
              </div>

              {/* Layer 3 — Front (fast) */}
              <motion.div
                style={{ y: layer3Y }}
                className="absolute w-36 h-20 border-2 border-cobalt bg-[#0B3C9B] text-white z-20 shadow-xl flex flex-col justify-between p-2"
              >
                <div className="flex justify-between font-mono text-[6px] uppercase">
                  <span>[LAYER_03 / FAST]</span>
                  <span className="text-construction font-bold">ACTIVE</span>
                </div>
                <div className="h-1 bg-construction w-2/3" />
              </motion.div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
