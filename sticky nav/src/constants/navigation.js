import { Anchor, Navigation, Eye, Cpu, Smartphone, ShieldCheck } from 'lucide-react';

export const NAV_LINKS = [
  { name: 'Home', id: '#home' },
  { name: 'Features', id: '#features' },
  { name: 'Experience', id: '#experience' },
  { name: 'Tech Stack', id: '#tech' },
  { name: 'A11y Demo', id: '#navigation-demo' },
];

export const FEATURES_DATA = [
  {
    icon: Anchor,
    title: 'Sticky Navbar',
    desc: 'Adaptive header that reacts to scroll velocity, shrinking to preserve viewport estate, and expanding on scroll up.',
    coord: 'POS_Y_LOCK',
  },
  {
    icon: Eye,
    title: 'Scroll Spy',
    desc: 'Intersection Observer tracks which page section is currently dominant, synchronizing the navigation indicators in real-time.',
    coord: 'OBS_SECT_02',
  },
  {
    icon: Navigation,
    title: 'Smooth Scrolling',
    desc: 'High-performance, physics-based inertial scrolling system using Lenis, delivering buttery-smooth 60fps scrolling dynamics.',
    coord: 'LENIS_RAF_03',
  },
  {
    icon: Cpu,
    title: 'Intersection Observer',
    desc: 'Native browser APIs drive performant visibility trackers, replacing slow scroll-bound recalculations.',
    coord: 'API_OBS_04',
  },
  {
    icon: Smartphone,
    title: 'Responsive Nav',
    desc: 'Fluid layouts and responsive menu interactions designed specifically for devices from mobile viewports to ultrawide displays.',
    coord: 'RESP_GRID_05',
  },
  {
    icon: ShieldCheck,
    title: 'Accessibility First',
    desc: 'Full keyboard navigation, focus trap states for modal layers, aria attributes, and native reduced-motion configuration support.',
    coord: 'A11Y_WCAG_06',
  },
];

export const TECH_STACK_DATA = [
  { name: 'React', category: 'Library', version: 'v19.0', desc: 'Component architecture, state reactivity, and layout orchestration.' },
  { name: 'Tailwind CSS', category: 'Styling', version: 'v4.0', desc: 'High-speed style compiling, CSS variables theme, and layout control.' },
  { name: 'Framer Motion', category: 'Motion', version: 'v11.5', desc: 'Spring physics micro-interactions, layoutId transitions, and state animations.' },
  { name: 'GSAP', category: 'Timelines', version: 'v3.12', desc: 'Timeline synchronization, ScrollTrigger triggers, and floating physics.' },
  { name: 'Lenis', category: 'Physics', version: 'v1.1', desc: 'Inertial smooth scrolling engine, scroll updates, and custom easing curves.' },
  { name: 'Intersection Observer', category: 'Telemetry', version: 'Native', desc: 'Performant viewport tracking, section active checking, and load triggers.' },
];

export const HOTKEYS_DATA = [
  { key: 'H', action: 'Navigate to Home', target: '#home' },
  { key: 'F', action: 'Navigate to Features', target: '#features' },
  { key: 'E', action: 'Navigate to Scroll Experience', target: '#experience' },
  { key: 'T', action: 'Navigate to Tech Stack', target: '#tech' },
  { key: 'A', action: 'Navigate to Accessibility Demo', target: '#navigation-demo' },
  { key: 'C', action: 'Toggle Contrast Mode', target: 'contrast' },
  { key: 'R', action: 'Toggle Reduced Motion', target: 'motion' },
];
