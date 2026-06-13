// Custom transition curves for portfolio-grade motion physics
export const TRANSITIONS = {
  springComfortable: {
    type: 'spring',
    stiffness: 260,
    damping: 30,
    mass: 0.8
  },
  springSnappy: {
    type: 'spring',
    stiffness: 350,
    damping: 28,
    mass: 0.5
  },
  springBouncy: {
    type: 'spring',
    stiffness: 180,
    damping: 12
  },
  easeOutQuart: {
    type: 'tween',
    ease: [0.16, 1, 0.3, 1],
    duration: 0.8
  },
  easeOutExpo: {
    type: 'tween',
    ease: [0.16, 1, 0.3, 1],
    duration: 1.2
  }
};

// Reusable Framer Motion configurations
export const VARIANTS = {
  fadeInUp: {
    hidden: { opacity: 0, y: 30 },
    visible: (custom = 0) => ({
      opacity: 1,
      y: 0,
      transition: {
        ...TRANSITIONS.easeOutQuart,
        delay: custom
      }
    })
  },
  fadeIn: {
    hidden: { opacity: 0 },
    visible: (custom = 0) => ({
      opacity: 1,
      transition: {
        duration: 0.6,
        delay: custom
      }
    })
  },
  scaleUp: {
    hidden: { opacity: 0, scale: 0.95 },
    visible: (custom = 0) => ({
      opacity: 1,
      scale: 1,
      transition: {
        ...TRANSITIONS.springComfortable,
        delay: custom
      }
    })
  },
  staggerContainer: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1
      }
    }
  }
};
