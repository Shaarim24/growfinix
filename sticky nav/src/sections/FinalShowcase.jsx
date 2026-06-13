import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function FinalShowcase() {
  const [particles, setParticles] = useState([]);
  const buttonRef = useRef(null);
  
  // Magnetic button coordinates driven by Framer Motion springs
  const buttonX = useMotionValue(0);
  const buttonY = useMotionValue(0);

  // Soft spring config for elegant, organic magnetic lag
  const springConfig = { stiffness: 120, damping: 15, mass: 0.35 };
  const smoothX = useSpring(buttonX, springConfig);
  const smoothY = useSpring(buttonY, springConfig);

  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!buttonRef.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = buttonRef.current.getBoundingClientRect();
    
    // Magnetic drag calculation (0.4 multiplier for subtle drag effect)
    const x = (clientX - (left + width / 2)) * 0.4;
    const y = (clientY - (top + height / 2)) * 0.4;
    
    buttonX.set(x);
    buttonY.set(y);
  };

  const handleMouseLeave = () => {
    buttonX.set(0);
    buttonY.set(0);
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  // Sparkle burst effect on click
  const triggerBurst = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const newParticles = Array.from({ length: 15 }).map((_, i) => ({
      id: Date.now() + i,
      x: clickX,
      y: clickY,
      angle: Math.random() * Math.PI * 2,
      speed: Math.random() * 8 + 4,
      size: Math.random() * 6 + 3,
      color: i % 2 === 0 ? '#0B3C9B' : '#FF5500',
    }));

    setParticles((prev) => [...prev, ...newParticles]);

    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !newParticles.find((np) => np.id === p.id)));
    }, 1000);
  };

  const underlineVariants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: { duration: 1.2, ease: 'easeInOut', delay: 0.4 },
    },
  };

  return (
    <section 
      id="showcase" 
      className="relative px-[8%] py-36 flex flex-col items-center justify-center border-b border-industrial-border/40 select-none overflow-hidden bg-matte-bg"
    >
      <div className="absolute left-[16%] right-[16%] h-[1px] bg-industrial-border/20 pointer-events-none" />
      
      <div className="text-center max-w-4xl mx-auto z-10 flex flex-col items-center">
        <span className="font-mono text-xs text-construction font-bold tracking-widest block mb-4 uppercase">
          // EXPERIENCE_EPILOGUE
        </span>
        
        {/* Large Statement Title */}
        <div className="relative inline-block mb-16">
          <h2 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-display font-extrabold uppercase tracking-tight leading-[0.85] text-rich-black">
            BUILT TO FEEL <br />
            <span className="text-cobalt">ALIVE.</span>
          </h2>
          
          {/* Animated underline path */}
          <div className="absolute left-0 bottom-[-15px] w-full h-4">
            <svg className="w-full h-full" viewBox="0 0 600 20" fill="none" preserveAspectRatio="none">
              <motion.path
                d="M 10 10 Q 150 18, 300 10 T 590 10"
                stroke="#FF5500"
                strokeWidth="4.5"
                strokeLinecap="round"
                variants={underlineVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, margin: '-50px' }}
              />
            </svg>
          </div>
        </div>

        <p className="font-sans text-sm sm:text-base text-rich-black/70 max-w-xl mx-auto mb-12 font-light leading-relaxed">
          Scrolling is more than shifting pixels. It is the core dialogue between human query and physical digital reaction.
        </p>

        {/* Magnetic Button */}
        <div className="relative">
          <motion.button
            ref={buttonRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseEnter={handleMouseEnter}
            onClick={triggerBurst}
            className="relative px-8 py-5 font-mono text-[11px] font-bold uppercase tracking-widest border border-rich-black bg-[#F4F4F0] text-rich-black shadow-md cursor-pointer select-none overflow-hidden group focus-visible:outline-none"
            style={{
              x: smoothX,
              y: smoothY,
            }}
            animate={{
              boxShadow: isHovered 
                ? '0 12px 24px -10px rgba(11, 60, 155, 0.25)' 
                : '0 4px 6px -2px rgba(0, 0, 0, 0.05)'
            }}
            transition={{ type: 'spring', stiffness: 250, damping: 20 }}
          >
            {/* Smooth spring-animated hover background */}
            <motion.span
              className="absolute inset-0 stripes-accent pointer-events-none"
              initial={{ y: '-100%' }}
              animate={{ y: isHovered ? '0%' : '-100%' }}
              transition={{ type: 'spring', stiffness: 180, damping: 20, mass: 0.6 }}
            />
            
            <span className={`relative z-10 flex items-center gap-2 transition-colors duration-300 ${
              isHovered ? 'text-white' : 'text-rich-black'
            }`}>
              <Sparkles className="w-3.5 h-3.5" /> Initialize Particle Burst <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>

            <AnimatePresence>
              {particles.map((p) => (
                <motion.div
                  key={p.id}
                  className="absolute rounded-full pointer-events-none"
                  style={{
                    left: p.x,
                    top: p.y,
                    width: p.size,
                    height: p.size,
                    backgroundColor: p.color,
                  }}
                  initial={{ opacity: 1, scale: 1 }}
                  animate={{
                    x: Math.cos(p.angle) * p.speed * 8,
                    y: Math.sin(p.angle) * p.speed * 8,
                    opacity: 0,
                    scale: 0.1,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              ))}
            </AnimatePresence>
          </motion.button>
        </div>

      </div>

      {/* Blueprint Coordinates footer details */}
      <div className="w-full mt-36 pt-8 border-t border-industrial-border/30 flex flex-col sm:flex-row justify-between items-center gap-6 font-mono text-[9px] text-industrial-gray uppercase">
        <div>
          <p>© 2026 STICKY NAV EXPERIMENTAL DIRECTORY</p>
        </div>
        <div className="flex gap-6">
          <a href="#home" className="hover:text-cobalt transition-colors">[ BACK_TO_TOP ]</a>
          <span>[ STABLE_BUILD // v1.0.0 ]</span>
        </div>
      </div>
    </section>
  );
}
