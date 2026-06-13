import React from 'react';

export default function GridBackground() {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden select-none bg-[#F4F4F0]">
      {/* Primary blueprint grid */}
      <div className="absolute inset-0 blueprint-grid opacity-60" />
      <div className="absolute inset-0 blueprint-grid-accent opacity-30" />

      {/* Grid Border Accents */}
      <div className="absolute left-[8%] right-[8%] top-0 bottom-0 border-x border-[#DCDCD6]/50" />
      <div className="absolute left-[16%] right-[16%] top-0 bottom-0 border-x border-[#DCDCD6]/20" />

      {/* Technical Labels */}
      <div className="absolute top-24 left-[2%] font-mono text-[10px] text-industrial-gray opacity-40 uppercase tracking-widest hidden md:block">
        [ SYS_REF // 01-A ]
      </div>
      <div className="absolute top-[40vh] left-[2%] font-mono text-[10px] text-industrial-gray opacity-40 uppercase tracking-widest hidden md:block">
        [ GRID_AXIS // Y_08 ]
      </div>
      <div className="absolute top-[70vh] right-[2%] font-mono text-[10px] text-industrial-gray opacity-40 uppercase tracking-widest hidden md:block text-right">
        [ FLOW_CTRL // INTL_NAV_v1 ]
      </div>
      <div className="absolute bottom-24 left-[2%] font-mono text-[10px] text-industrial-gray opacity-40 uppercase tracking-widest hidden md:block">
        [ LOC_REF // 2026.05 ]
      </div>

      {/* Industrial Diagonal Corner Stripe */}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5 pointer-events-none overflow-hidden">
        <div className="stripes-dark absolute inset-0 w-[200%] h-[200%] -translate-x-12 -translate-y-12 rotate-45" />
      </div>
      <div className="absolute bottom-0 left-0 w-40 h-40 opacity-5 pointer-events-none overflow-hidden">
        <div className="stripes-dark absolute inset-0 w-[200%] h-[200%] -translate-x-12 -translate-y-12 rotate-45" />
      </div>

      {/* Tech crosshairs */}
      <svg className="absolute top-36 right-[8.3%] w-6 h-6 text-industrial-gray opacity-35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
        <line x1="12" y1="0" x2="12" y2="24" />
        <line x1="0" y1="12" x2="24" y2="12" />
        <circle cx="12" cy="12" r="6" />
      </svg>

      <svg className="absolute bottom-48 left-[8.3%] w-6 h-6 text-industrial-gray opacity-35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
        <line x1="12" y1="0" x2="12" y2="24" />
        <line x1="0" y1="12" x2="24" y2="12" />
        <circle cx="12" cy="12" r="6" />
      </svg>
    </div>
  );
}
