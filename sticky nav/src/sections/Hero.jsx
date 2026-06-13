import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

export default function Hero({ scrollToSection }) {
  const containerRef = useRef(null);

  // Scroll parallax vectors
  const { scrollY } = useScroll();
  const yText = useTransform(scrollY, [0, 600], [0, 120]);
  const yShapes = useTransform(scrollY, [0, 600], [0, -80]);
  const rotateShapes = useTransform(scrollY, [0, 1000], [0, 45]);
  const opacityFade = useTransform(scrollY, [0, 400], [1, 0]);

  const line1 = "SCROLL IS AN".split(" ");
  const line2 = "INTERACTION.".split(" ");

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2,
      },
    },
  };

  const wordVariants = {
    hidden: { y: '100%' },
    visible: {
      y: 0,
      transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <section 
      id="home" 
      ref={containerRef}
      className="relative min-h-[96svh] flex flex-col justify-between items-center px-[8%] pt-36 pb-12 overflow-hidden border-b border-industrial-border/40 select-none"
    >
      {/* Dynamic backdrop geometries */}
      <motion.div 
        style={{ y: yShapes, rotate: rotateShapes, opacity: opacityFade }} 
        className="absolute top-1/3 right-[15%] w-48 h-48 border border-cobalt/25 rounded-full pointer-events-none hidden md:flex items-center justify-between p-8"
      >
        <div className="w-full h-full border border-dashed border-cobalt/15 rounded-full flex items-center justify-center">
          <div className="w-4 h-4 bg-construction rounded-full" />
        </div>
      </motion.div>

      <motion.div 
        style={{ y: useTransform(scrollY, [0, 800], [0, -120]), opacity: opacityFade }}
        className="absolute bottom-1/4 left-[10%] w-32 h-32 pointer-events-none hidden md:block"
      >
        <div className="absolute inset-0 border border-industrial-gray/20 rotate-12" />
        <div className="absolute inset-0 border border-dashed border-industrial-gray/10 -rotate-12 scale-90" />
      </motion.div>

      {/* Main cinematic text reveal */}
      <motion.div 
        style={{ y: yText, opacity: opacityFade }}
        className="my-auto text-center z-10 w-full"
      >
        <motion.h1 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-[9vw] sm:text-[8.5vw] md:text-[8vw] font-display font-extrabold leading-[0.9] tracking-tighter text-rich-black uppercase"
        >
          <span className="block overflow-hidden pb-1 px-8 mx-[-32px]">
            {line1.map((word, i) => (
              <motion.span 
                key={i} 
                variants={wordVariants} 
                className="inline-block mr-[0.25em] origin-bottom cursor-text-mask"
              >
                {word}
              </motion.span>
            ))}
          </span>
          <span className="block overflow-hidden pb-1 text-cobalt px-8 mx-[-32px]">
            {line2.map((word, i) => (
              <motion.span 
                key={i} 
                variants={wordVariants} 
                className="inline-block mr-[0.25em] origin-bottom cursor-text-mask"
              >
                {word}
              </motion.span>
            ))}
          </span>
        </motion.h1>

        {/* Subtitle Details grid */}
        <div className="mt-12 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 text-left border-t border-industrial-border/60 pt-8">
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="md:col-span-7 font-sans text-base sm:text-lg text-rich-black/70 leading-relaxed font-light"
          >
            Crafting intelligent navigation experiences with motion, precision, and modern frontend engineering. A study of micro-interactions on the spatial web.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="md:col-span-5 flex flex-wrap gap-4 items-start md:justify-end"
          >
            <button
              onClick={() => scrollToSection('#features')}
              className="px-6 py-3 font-mono text-[11px] font-bold uppercase tracking-wider bg-rich-black text-[#F4F4F0] border border-rich-black hover:bg-cobalt hover:border-cobalt transition-all duration-300 cursor-pointer"
            >
              Explore Experience
            </button>
            <button
              onClick={() => scrollToSection('#showcase')}
              className="px-6 py-3 font-mono text-[11px] font-bold uppercase tracking-wider border border-rich-black text-rich-black hover:bg-rich-black hover:text-[#F4F4F0] transition-all duration-300 cursor-pointer"
            >
              View Showcase
            </button>
          </motion.div>
        </div>
      </motion.div>

      {/* Footer layout markers */}
      <motion.div 
        style={{ opacity: opacityFade }}
        className="w-full flex items-end justify-between font-mono text-[9px] text-industrial-gray border-t border-industrial-border/20 pt-6"
      >
        <div className="hidden sm:block">
          <span className="text-construction font-bold">// INIT_SEQUENCE</span>
          <p>READY FOR INTERACTION</p>
        </div>
        
        <button 
          onClick={() => scrollToSection('#features')}
          className="flex flex-col items-center gap-2 group mx-auto sm:mx-0 focus-visible:outline-none cursor-pointer"
          aria-label="Scroll to features specifications grid"
        >
          <span className="text-rich-black tracking-widest uppercase text-[10px] font-bold transition-colors group-hover:text-cobalt">
            Scroll down
          </span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="p-1 border border-rich-black/35 rounded-full group-hover:border-cobalt group-hover:bg-cobalt/5 transition-colors"
          >
            <ArrowDown className="w-3.5 h-3.5 text-rich-black group-hover:text-cobalt" />
          </motion.div>
        </button>

        <div className="text-right hidden sm:block">
          <p>LATITUDE: 51.5074° N</p>
          <p>LONGITUDE: 0.1278° W</p>
        </div>
      </motion.div>
    </section>
  );
}
