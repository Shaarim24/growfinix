import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { FEATURES_DATA } from '../constants/navigation';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';

function Card({ icon: Icon, title, desc, coord, index }) {
  const cardRef = useRef(null);
  
  // Custom scroll reveal hook
  const [revealRef, isIntersecting] = useIntersectionObserver({
    threshold: 0.15,
    triggerOnce: false
  });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty('--mouse-x', `${x}px`);
    cardRef.current.style.setProperty('--mouse-y', `${y}px`);
  };

  // Combine mouse track ref and intersection observer ref
  const setRefs = (node) => {
    cardRef.current = node;
    revealRef.current = node;
  };

  return (
    <motion.div
      ref={setRefs}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 40 }}
      animate={isIntersecting ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.8, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="group relative border border-industrial-border bg-[#ECECE6]/40 p-8 flex flex-col justify-between h-[300px] overflow-hidden"
    >
      {/* Background Radial Glow */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(350px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), rgba(11, 60, 155, 0.08), transparent 80%)`
        }}
      />
      
      {/* Decorative Technical Corner elements */}
      <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-industrial-gray/40 opacity-40 group-hover:opacity-100 group-hover:border-cobalt transition-colors" />
      <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-industrial-gray/40 opacity-40 group-hover:opacity-100 group-hover:border-cobalt transition-colors" />
      <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l border-industrial-gray/40 opacity-40 group-hover:opacity-100 group-hover:border-cobalt transition-colors" />
      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-industrial-gray/40 opacity-40 group-hover:opacity-100 group-hover:border-cobalt transition-colors" />

      {/* Card Info */}
      <div className="flex items-start justify-between">
        <span className="font-mono text-[9px] text-industrial-gray tracking-widest">{coord}</span>
        <div className="p-2.5 border border-industrial-border bg-[#F4F4F0]/60 group-hover:border-cobalt group-hover:bg-[#F4F4F0] text-rich-black group-hover:text-cobalt transition-all duration-300">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div>
        <h3 className="font-display text-xl uppercase tracking-tight text-rich-black mb-3 group-hover:text-cobalt transition-colors duration-300">
          {title}
        </h3>
        {/* High contrast body text class text-rich-black/75 */}
        <p className="font-sans text-xs text-rich-black/75 leading-relaxed font-light">
          {desc}
        </p>
      </div>
    </motion.div>
  );
}

export default function FeaturesGrid() {
  const [sectionRef, isVisible] = useIntersectionObserver({
    threshold: 0.05,
    triggerOnce: false
  });

  return (
    <section 
      id="features" 
      ref={sectionRef}
      className="relative px-[8%] py-32 border-b border-industrial-border/40 select-none"
    >
      {/* Header section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-20">
        <motion.div 
          className="md:col-span-8"
          initial={{ opacity: 0, x: -30 }}
          animate={isVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
          transition={{ duration: 0.8 }}
        >
          <span className="font-mono text-xs text-construction font-bold tracking-widest block mb-4 uppercase">
            // SPECIFICATION_MANIFEST
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold uppercase tracking-tight leading-[0.95] text-rich-black">
            ENGINEERED NAVIGATIONAL <br className="hidden md:inline" />
            <span className="text-cobalt">STANDARDS.</span>
          </h2>
        </motion.div>
        
        <motion.div 
          className="md:col-span-4 flex items-end"
          initial={{ opacity: 0, y: 20 }}
          animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, delay: 0.15 }}
        >
          <p className="font-sans text-sm text-rich-black/75 font-light leading-relaxed">
            Delivering tactile feedback systems and predictive observation states, compiled for optimal page flow and responsiveness.
          </p>
        </motion.div>
      </div>

      {/* Grid of features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES_DATA.map((feature, idx) => (
          <Card key={idx} {...feature} index={idx} />
        ))}
      </div>
    </section>
  );
}
