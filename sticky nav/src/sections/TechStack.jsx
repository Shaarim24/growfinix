import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { TECH_STACK_DATA } from '../constants/navigation';

export default function TechStack() {
  const containerRef = useRef(null);

  useEffect(() => {
    const cards = gsap.utils.toArray('.tech-card-floating');
    
    // Animate each card with an individual float timeline for organic layout drift
    cards.forEach((card, index) => {
      gsap.to(card, {
        y: 'random(-12, 12)',
        x: 'random(-8, 8)',
        rotation: 'random(-2.5, 2.5)',
        duration: 'random(3.5, 6)',
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: index * 0.15
      });
    });
  }, []);

  return (
    <section 
      id="tech" 
      ref={containerRef}
      className="relative px-[8%] py-32 border-b border-industrial-border/40 select-none overflow-hidden"
    >
      {/* Decorative blueprint grids */}
      <div className="absolute top-1/2 left-[5%] w-64 h-[1px] bg-industrial-border/45 pointer-events-none" />
      <div className="absolute top-1/2 right-[5%] w-64 h-[1px] bg-industrial-border/45 pointer-events-none" />

      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-24">
        <span className="font-mono text-xs text-construction font-bold tracking-widest block mb-4 uppercase">
          // COMPILED_DEPENDENCY_STACK
        </span>
        <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold uppercase tracking-tight leading-[0.95] text-rich-black">
          THE TECHNOLOGY <br />
          <span className="text-cobalt">MATRIX.</span>
        </h2>
        <p className="font-sans text-xs sm:text-sm text-rich-black/60 font-light leading-relaxed mt-6">
          Six foundational layers assembled to deliver high-fidelity spatial interactions, smooth navigation triggers, and optimized performance standards.
        </p>
      </div>

      {/* Floating Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto relative z-10">
        {TECH_STACK_DATA.map((tech, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.025, zIndex: 20 }}
            className="tech-card-floating border border-industrial-border bg-[#ECECE6]/40 p-6 flex flex-col justify-between h-[220px] shadow-sm corner-mark corner-mark-tl cursor-grab active:cursor-grabbing"
          >
            {/* Top Row */}
            <div className="flex items-center justify-between border-b border-industrial-border pb-3 mb-4">
              <span className="font-mono text-[9px] text-cobalt font-bold uppercase tracking-wider">
                [ {tech.category} ]
              </span>
              <span className="font-mono text-[9px] bg-construction/10 text-construction px-2 py-0.5 font-bold">
                {tech.version}
              </span>
            </div>

            {/* Content */}
            <div className="my-auto">
              <h3 className="font-display text-xl uppercase tracking-tight text-rich-black mb-2">
                {tech.name}
              </h3>
              <p className="font-sans text-xs text-rich-black/75 font-light leading-relaxed">
                {tech.desc}
              </p>
            </div>

            {/* Bottom Row */}
            <div className="mt-4 pt-2 flex items-center justify-between font-mono text-[8px] text-industrial-gray border-t border-dashed border-industrial-border/60">
              <span>SYS_DDR // 00{idx + 1}</span>
              <span>STATE: OPERATIONAL</span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
