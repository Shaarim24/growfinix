/**
 * GROWFINIX EVENTS — Countdown Experience Engine
 * ─────────────────────────────────────────────
 * Modules:
 *  1. Config          — events data & theme tokens
 *  2. DigitSlot       — slot-machine flip animation per digit
 *  3. CountdownTimer  — drift-free RAF-based timer
 *  4. ParticleSystem  — ambient + celebration particles
 *  5. NoiseCanvas     — film grain overlay
 *  6. CustomCursor    — lerp-lagged cursor ring
 *  7. EventManager    — switches events, updates theme
 *  8. UI              — DOM updates, separator pulse, etc.
 *  9. Init            — boot sequence
 */

'use strict';

/* ================================================================
   1. CONFIG — Event definitions
   ================================================================
   Change TARGET_DATE to update the event. All times are local.
   ================================================================ */

const EVENTS = [
  {
    id:       'signal',
    name:     'SIGNAL DROP',
    sub:      'The defining moment in electronic music',
    date:     new Date('2026-07-04T23:00:00'),
    dateStr:  '04 JUL 2026',
    venue:    'Crypto.com Arena',
    location: 'Los Angeles, CA',
    cta:      'Secure Your Spot',
    /* Accent CSS values — injected as custom properties */
    accent:      '#818cf8',
    accentGlow:  'rgba(129,140,248,0.28)',
    accentDim:   'rgba(129,140,248,0.07)',
    accentSolid: '#4f46e5',
  },
  {
    id:       'horizon',
    name:     'HORIZON LAUNCH',
    sub:      'The future of spatial computing, unveiled',
    date:     new Date('2026-12-31T20:00:00'),
    dateStr:  '31 DEC 2026',
    venue:    'Moscone Center',
    location: 'San Francisco, CA',
    cta:      'Reserve Access',
    accent:      '#22d3ee',
    accentGlow:  'rgba(34,211,238,0.25)',
    accentDim:   'rgba(34,211,238,0.07)',
    accentSolid: '#0891b2',
  },
  {
    id:       'nova',
    name:     'NOVA PREMIERE',
    sub:      'A cinematic universe — the curtain rises',
    date:     new Date('2027-03-15T19:00:00'),
    dateStr:  '15 MAR 2027',
    venue:    'Madison Square Garden',
    location: 'New York, NY',
    cta:      'Get Tickets',
    accent:      '#fb923c',
    accentGlow:  'rgba(251,146,60,0.25)',
    accentDim:   'rgba(251,146,60,0.07)',
    accentSolid: '#ea580c',
  },
];

/* ================================================================
   2. DIGIT SLOT — slot-machine flip animation
   ================================================================ */

class DigitSlot {
  /**
   * @param {HTMLElement} el — the .digit-slot container
   */
  constructor(el) {
    this.el      = el;
    this.track   = el.querySelector('.ds__track');
    this.numA    = el.querySelector('.ds__num--a');  // top (current)
    this.numB    = el.querySelector('.ds__num--b');  // bottom (incoming)
    this.current = null;
    this._timer  = null;
  }

  /**
   * Update this digit to a new single character value.
   * Triggers the slot animation if the value changed.
   * @param {string} val  — single character ('0'–'9')
   * @param {boolean} [animate=true]
   */
  update(val, animate = true) {
    if (val === this.current) return;

    const prev    = this.current;
    this.current  = val;

    /* First render — no animation */
    if (prev === null || !animate) {
      this.numA.textContent = val;
      this.numB.textContent = val;
      this.track.style.transition = 'none';
      this.track.style.transform  = 'translateY(0)';
      return;
    }

    /* Set up: A = old value (currently visible at top) */
    /*         B = new value (waiting below, hidden)    */
    this.numA.textContent = prev;
    this.numB.textContent = val;

    /* Snap track to top position without transition */
    this.track.style.transition = 'none';
    this.track.style.transform  = 'translateY(0)';

    /* Force a reflow so the snap is committed */
    void this.track.offsetHeight;

    /* Remove is-flipping (CSS handles the transition) */
    this.el.classList.remove('is-flipping');

    /* Use rAF to start the flip on the next paint */
    requestAnimationFrame(() => {
      /* The slot height in px — used for exact pixel translation */
      const h = this.el.offsetHeight;
      this.track.style.transition = 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)';
      this.track.style.transform  = `translateY(-${h}px)`;

      /* After animation: park A on the new value and reset */
      clearTimeout(this._timer);
      this._timer = setTimeout(() => {
        this.numA.textContent       = val;
        this.numB.textContent       = val;
        this.track.style.transition = 'none';
        this.track.style.transform  = 'translateY(0)';
      }, 420);
    });
  }

  destroy() { clearTimeout(this._timer); }
}

/* ================================================================
   3. COUNTDOWN TIMER — drift-free RAF loop
   ================================================================ */

class CountdownTimer {
  /**
   * @param {Date}     targetDate  — event target date
   * @param {Function} onTick      — called each new second with {days,hours,minutes,seconds,total}
   * @param {Function} onComplete  — called when total reaches 0
   */
  constructor(targetDate, onTick, onComplete) {
    this.targetDate  = targetDate;
    this.onTick      = onTick;
    this.onComplete  = onComplete;
    this.isPaused    = false;
    this.isComplete  = false;
    this._rafId      = null;
    this._lastSecond = -1;
  }

  /** Compute remaining time from Date.now() — always accurate. */
  _remaining() {
    const total = Math.max(0, this.targetDate.getTime() - Date.now());
    return {
      total,
      days:    Math.floor(total / 86_400_000),
      hours:   Math.floor((total % 86_400_000) / 3_600_000),
      minutes: Math.floor((total % 3_600_000) / 60_000),
      seconds: Math.floor((total % 60_000) / 1_000),
    };
  }

  start() {
    const tick = () => {
      if (!this.isPaused && !this.isComplete) {
        const r        = this._remaining();
        const secFloor = Math.floor(r.total / 1_000);

        /* Only fire onTick when the second changes */
        if (secFloor !== this._lastSecond) {
          this._lastSecond = secFloor;
          this.onTick(r);

          if (r.total === 0) {
            this.isComplete = true;
            this.onComplete();
            return;   /* stop the loop */
          }
        }
      }
      this._rafId = requestAnimationFrame(tick);
    };

    this._rafId = requestAnimationFrame(tick);
  }

  pause()  { this.isPaused = true; }
  resume() { this.isPaused = false; }

  stop() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._rafId = null;
  }

  /** Seamlessly switch to a new target date. */
  changeTarget(newDate) {
    this.targetDate  = newDate;
    this.isComplete  = false;
    this._lastSecond = -1;
    /* If stopped, restart */
    if (!this._rafId) this.start();
  }
}

/* ================================================================
   4. PARTICLE SYSTEM — ambient + celebration
   ================================================================ */

class ParticleSystem {
  constructor(canvas) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    this.ambient = [];
    this.bursts  = [];
    this._rafId  = null;
    this._color  = '#818cf8';  /* synced with current event accent */
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
    /* Rebuild ambient particles on resize */
    this._buildAmbient();
  }

  _buildAmbient() {
    const count = Math.min(60, Math.floor(this.canvas.width * this.canvas.height / 18000));
    this.ambient = Array.from({ length: count }, () => this._newAmbient());
  }

  _newAmbient() {
    return {
      x:     Math.random() * this.canvas.width,
      y:     Math.random() * this.canvas.height,
      r:     Math.random() * 1.5 + 0.4,
      vx:    (Math.random() - 0.5) * 0.18,
      vy:    -(Math.random() * 0.4 + 0.1),   /* drift upward */
      alpha: Math.random() * 0.35 + 0.05,
      life:  1,
    };
  }

  /** Change accent color for ambient particles */
  setColor(hex) { this._color = hex; }

  /** Spawn a celebration burst from screen center */
  burst(cx, cy, count = 220) {
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const angle  = Math.random() * Math.PI * 2;
      const speed  = Math.random() * 9 + 2;
      const hue    = Math.floor(Math.random() * 60) + 240;  /* blue–purple range */
      this.bursts.push({
        x:       cx,
        y:       cy,
        r:       Math.random() * 4 + 1,
        vx:      Math.cos(angle) * speed,
        vy:      Math.sin(angle) * speed - Math.random() * 5,
        alpha:   1,
        decay:   Math.random() * 0.012 + 0.008,
        gravity: 0.12,
        color:   `hsl(${hue},80%,65%)`,
        born:    now,
      });
    }
  }

  start() {
    const draw = () => {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      /* ── Ambient particles ── */
      for (let i = 0; i < this.ambient.length; i++) {
        const p = this.ambient[i];
        p.x += p.vx;
        p.y += p.vy;

        /* Wrap horizontally, respawn at bottom when reaching top */
        if (p.x < 0) p.x = this.canvas.width;
        if (p.x > this.canvas.width) p.x = 0;
        if (p.y < -10) {
          /* Respawn at bottom */
          Object.assign(p, this._newAmbient());
          p.y = this.canvas.height + 5;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = this._hexToRgba(this._color, p.alpha);
        ctx.fill();
      }

      /* ── Burst particles ── */
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const p = this.bursts[i];
        p.x     += p.vx;
        p.y     += p.vy;
        p.vy    += p.gravity;
        p.alpha -= p.decay;

        if (p.alpha <= 0) { this.bursts.splice(i, 1); continue; }

        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      this._rafId = requestAnimationFrame(draw);
    };

    this._rafId = requestAnimationFrame(draw);
  }

  stop() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
  }

  /** Convert hex to rgba string */
  _hexToRgba(hex, a) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${a})`;
  }
}

/* ================================================================
   5. NOISE CANVAS — film grain overlay
   ================================================================ */

class NoiseCanvas {
  constructor(canvas) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    this._rafId  = null;
    this._last   = 0;
    this._fps    = 12;   /* grain changes at 12fps to feel organic */
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    /* Use a smaller resolution for perf — scale up via CSS */
    const dpr  = Math.min(window.devicePixelRatio, 1);
    this.canvas.width  = Math.ceil(window.innerWidth  * dpr);
    this.canvas.height = Math.ceil(window.innerHeight * dpr);
    this.canvas.style.width  = '100vw';
    this.canvas.style.height = '100vh';
  }

  start() {
    const draw = (ts) => {
      if (ts - this._last > 1000 / this._fps) {
        this._last = ts;
        const d = this.ctx.createImageData(this.canvas.width, this.canvas.height);
        const buf = d.data;
        for (let i = 0; i < buf.length; i += 4) {
          const v  = Math.random() * 255 | 0;
          buf[i]   = v;
          buf[i+1] = v;
          buf[i+2] = v;
          buf[i+3] = 255;
        }
        this.ctx.putImageData(d, 0, 0);
      }
      this._rafId = requestAnimationFrame(draw);
    };
    this._rafId = requestAnimationFrame(draw);
  }

  stop() { if (this._rafId) cancelAnimationFrame(this._rafId); }
}

/* ================================================================
   6. CUSTOM CURSOR — lerp-lagged ring
   ================================================================ */

class CustomCursor {
  constructor() {
    this.el   = document.getElementById('cursor');
    this.dot  = this.el?.querySelector('.cursor__dot');
    this.ring = this.el?.querySelector('.cursor__ring');
    if (!this.el) return;

    this.mx = 0; this.my = 0;   /* mouse coords */
    this.rx = 0; this.ry = 0;   /* ring lerp coords */
    this._rafId = null;
  }

  start() {
    if (!this.el) return;

    document.addEventListener('mousemove', (e) => {
      this.mx = e.clientX;
      this.my = e.clientY;
      if (this.dot) {
        this.dot.style.left = `${e.clientX}px`;
        this.dot.style.top  = `${e.clientY}px`;
      }
    });

    const animate = () => {
      this.rx += (this.mx - this.rx) * 0.1;
      this.ry += (this.my - this.ry) * 0.1;
      if (this.ring) {
        this.ring.style.left = `${this.rx}px`;
        this.ring.style.top  = `${this.ry}px`;
      }
      this._rafId = requestAnimationFrame(animate);
    };
    this._rafId = requestAnimationFrame(animate);

    /* Hover states */
    const targets = 'a, button, [role="tab"], input, textarea, .work__card';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(targets)) this.el.classList.add('cursor--hover');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(targets)) this.el.classList.remove('cursor--hover');
    });

    /* Hide on touch */
    document.addEventListener('touchstart', () => {
      if (this.el) this.el.style.display = 'none';
      document.body.style.cursor = 'auto';
    }, { once: true });
  }
}

/* ================================================================
   7. EVENT MANAGER — switches events, updates theme colors
   ================================================================ */

class EventManager {
  constructor(events) {
    this.events  = events;
    this.current = 0;   /* index into EVENTS array */
  }

  /** Apply a specific event's theme to CSS variables */
  applyTheme(eventIdx) {
    const ev   = this.events[eventIdx];
    const root = document.documentElement.style;
    root.setProperty('--accent',       ev.accent);
    root.setProperty('--accent-glow',  ev.accentGlow);
    root.setProperty('--accent-dim',   ev.accentDim);
    root.setProperty('--accent-solid', ev.accentSolid);
  }

  getEvent(idx) { return this.events[idx]; }
  getCount()    { return this.events.length; }
}

/* ================================================================
   8. UI HELPERS
   ================================================================ */

/** Update the heading, meta bar, and watermark for the active event. */
function updateEventUI(ev) {
  setText('eventTitle',   ev.name);
  setText('eventSub',     ev.sub);
  setText('metaDate',     ev.dateStr);
  setText('metaVenue',    ev.venue);
  setText('metaLocation', ev.location);
  setText('watermark',    ev.name);
  setText('celebTitle',   ev.name);

  const ctaEl = document.getElementById('ctaBtn');
  if (ctaEl) {
    const textEl = ctaEl.querySelector('.cta-btn__text');
    if (textEl) textEl.textContent = ev.cta;
    ctaEl.setAttribute('aria-label', `${ev.cta} for ${ev.name}`);
  }
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/** Flash the separator dots on each second tick. */
function pulseSeparators() {
  const seps = document.querySelectorAll('.c-sep');
  seps.forEach(sep => {
    sep.classList.add('is-ticking');
    setTimeout(() => sep.classList.remove('is-ticking'), 80);
  });
}

/** Update the hidden screen-reader timer text. */
function updateSRTimer({ days, hours, minutes, seconds }) {
  setText('srTimer',
    `${days} day${days !== 1 ? 's' : ''}, ` +
    `${hours} hour${hours !== 1 ? 's' : ''}, ` +
    `${minutes} minute${minutes !== 1 ? 's' : ''}, ` +
    `${seconds} second${seconds !== 1 ? 's' : ''} remaining.`
  );
}

/* ================================================================
   9. INIT — Boot sequence
   ================================================================ */

function init() {

  /* ── Feature & motion detection ── */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice        = window.matchMedia('(hover: none)').matches;

  /* Restore cursor for touch/reduced-motion */
  if (isTouchDevice || prefersReducedMotion) {
    document.body.style.cursor = 'auto';
    const cursorEl = document.getElementById('cursor');
    if (cursorEl) cursorEl.style.display = 'none';
  }

  /* ── DOM references ── */
  const slots = {
    d0: document.getElementById('slot-d0'),
    d1: document.getElementById('slot-d1'),
    h0: document.getElementById('slot-h0'),
    h1: document.getElementById('slot-h1'),
    m0: document.getElementById('slot-m0'),
    m1: document.getElementById('slot-m1'),
    s0: document.getElementById('slot-s0'),
    s1: document.getElementById('slot-s1'),
  };

  const pillBtns  = document.querySelectorAll('.ev-pill');
  const pauseBtn  = document.getElementById('pauseBtn');
  const pauseLabel = document.getElementById('pauseLabel');
  const celebEl   = document.getElementById('celeb');
  const celebCanvas = document.getElementById('celebCanvas');

  /* ── Create DigitSlot instances ── */
  const digits = {};
  for (const [key, el] of Object.entries(slots)) {
    if (el) digits[key] = new DigitSlot(el);
  }

  /* ── Subsystems ── */
  const evManager = new EventManager(EVENTS);

  const particles = new ParticleSystem(document.getElementById('particleCanvas'));
  particles.start();

  if (!prefersReducedMotion) {
    const noise = new NoiseCanvas(document.getElementById('noiseCanvas'));
    noise.start();
  }

  if (!isTouchDevice && !prefersReducedMotion) {
    const cursor = new CustomCursor();
    cursor.start();
  }

  /* ── Apply initial theme ── */
  evManager.applyTheme(0);
  particles.setColor(EVENTS[0].accent);
  updateEventUI(EVENTS[0]);

  /* ── Timer tick handler ── */
  function onTick(r) {
    const str = {
      days:    String(r.days).padStart(2, '0'),
      hours:   String(r.hours).padStart(2, '0'),
      minutes: String(r.minutes).padStart(2, '0'),
      seconds: String(r.seconds).padStart(2, '0'),
    };

    const doAnimate = !prefersReducedMotion;

    digits.d0?.update(str.days[0],    doAnimate);
    digits.d1?.update(str.days[1],    doAnimate);
    digits.h0?.update(str.hours[0],   doAnimate);
    digits.h1?.update(str.hours[1],   doAnimate);
    digits.m0?.update(str.minutes[0], doAnimate);
    digits.m1?.update(str.minutes[1], doAnimate);
    digits.s0?.update(str.seconds[0], doAnimate);
    digits.s1?.update(str.seconds[1], doAnimate);

    if (!prefersReducedMotion) pulseSeparators();
    updateSRTimer(r);
  }

  /* ── Timer complete handler — celebration state ── */
  function onComplete() {
    /* Flash to all zeros first */
    onTick({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    updateSRTimer({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    /* Short pause, then celebration */
    setTimeout(() => {
      celebEl.setAttribute('aria-hidden', 'false');
      celebEl.classList.add('is-active');

      /* Resize celebration canvas to full viewport */
      celebCanvas.width  = window.innerWidth;
      celebCanvas.height = window.innerHeight;

      /* Particle burst from center */
      if (!prefersReducedMotion) {
        const cx = window.innerWidth  / 2;
        const cy = window.innerHeight / 2;
        /* Create a local celebration particle system on the celeb canvas */
        const celebParticles = new ParticleSystem(celebCanvas);
        setTimeout(() => celebParticles.burst(cx, cy, 280), 600);
        setTimeout(() => celebParticles.burst(cx - 200, cy + 100, 140), 1100);
        setTimeout(() => celebParticles.burst(cx + 200, cy + 100, 140), 1400);
        celebParticles.start();
      }
    }, 500);
  }

  /* ── Create and start the timer ── */
  let timer = new CountdownTimer(EVENTS[0].date, onTick, onComplete);
  timer.start();

  /* ── Event Pill switching ── */
  pillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.eventIdx, 10);
      if (idx === evManager.current) return;

      /* Deactivate old pill */
      document.querySelector('.ev-pill--active')?.classList.remove('ev-pill--active');
      document.querySelectorAll('.ev-pill').forEach(b => {
        b.classList.remove('ev-pill--active');
        b.setAttribute('aria-pressed', 'false');
      });

      /* Activate new pill */
      btn.classList.add('ev-pill--active');
      btn.setAttribute('aria-pressed', 'true');

      /* Animate heading and meta out */
      const heading = document.getElementById('eventHeading');
      const meta    = document.getElementById('eventMeta');
      heading?.classList.add('is-transitioning');
      meta?.classList.add('is-transitioning');

      /* Switch event */
      evManager.current = idx;
      const ev = EVENTS[idx];

      /* Apply new theme */
      evManager.applyTheme(idx);
      particles.setColor(ev.accent);

      /* Update UI content mid-transition */
      setTimeout(() => {
        updateEventUI(ev);
        /* Reset digit slots for new timer */
        for (const d of Object.values(digits)) d.current = null;
        heading?.classList.remove('is-transitioning');
        meta?.classList.remove('is-transitioning');
      }, 350);

      /* Switch timer target */
      timer.changeTarget(ev.date);
    });
  });

  /* ── Pause / Resume ── */
  let paused = false;
  pauseBtn?.addEventListener('click', () => {
    paused = !paused;
    paused ? timer.pause() : timer.resume();
    pauseBtn.classList.toggle('is-paused', paused);
    pauseBtn.setAttribute('aria-pressed', String(paused));
    if (pauseLabel) pauseLabel.textContent = paused ? 'Resume' : 'Pause';
    pauseBtn.setAttribute('aria-label', paused ? 'Resume countdown' : 'Pause countdown');
  });

  /* ── Keyboard nav ── */
  document.addEventListener('keydown', (e) => {
    /* Arrow keys to switch events */
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const dir    = e.key === 'ArrowRight' ? 1 : -1;
      const newIdx = (evManager.current + dir + EVENTS.length) % EVENTS.length;
      pillBtns[newIdx]?.click();
      pillBtns[newIdx]?.focus();
    }
    /* Space to pause */
    if (e.key === ' ' && document.activeElement === pauseBtn) {
      /* Let default click handle it */
    }
  });

  /* ── Orb mouse parallax ── */
  if (!prefersReducedMotion && !isTouchDevice) {
    const orbs = document.querySelectorAll('.orb');
    document.addEventListener('mousemove', (e) => {
      const cx = (e.clientX / window.innerWidth  - 0.5) * 2;
      const cy = (e.clientY / window.innerHeight - 0.5) * 2;
      orbs.forEach((orb, i) => {
        const depth = (i + 1) * 0.4;
        orb.style.transform = `translate(${cx * depth * 18}px, ${cy * depth * 14}px)`;
      });
    });
  }

  /* ── CTA magnetic effect ── */
  if (!prefersReducedMotion && !isTouchDevice) {
    document.querySelectorAll('.cta-btn').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r  = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width  / 2)) * 0.22;
        const dy = (e.clientY - (r.top  + r.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx}px, ${dy}px) translateY(-3px) scale(1.02)`;
        btn.style.boxShadow = `0 0 50px var(--accent-glow), 0 10px 30px rgba(0,0,0,0.4)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
        btn.style.boxShadow = '';
      });
    });
  }

  /* ── Entrance animation — stagger in digits on load ── */
  if (!prefersReducedMotion) {
    const countdownEl = document.getElementById('countdown');
    if (countdownEl) {
      countdownEl.style.opacity  = '0';
      countdownEl.style.transform = 'translateY(30px)';

      setTimeout(() => {
        countdownEl.style.transition = 'opacity 1.1s cubic-bezier(0.16,1,0.3,1), transform 1.1s cubic-bezier(0.16,1,0.3,1)';
        countdownEl.style.opacity  = '1';
        countdownEl.style.transform = 'translateY(0)';
      }, 150);
    }

    /* Stagger in heading elements */
    const heading = document.getElementById('eventHeading');
    if (heading) {
      heading.style.opacity  = '0';
      heading.style.transform = 'translateY(20px)';
      setTimeout(() => {
        heading.style.transition = 'opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1)';
        heading.style.opacity  = '1';
        heading.style.transform = 'translateY(0)';
      }, 80);
    }

    const meta = document.getElementById('eventMeta');
    if (meta) {
      meta.style.opacity = '0';
      meta.style.transform = 'translateY(15px)';
      setTimeout(() => {
        meta.style.transition = 'opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1)';
        meta.style.opacity = '1';
        meta.style.transform = 'translateY(0)';
      }, 250);
    }
  }

}

/* ── Boot ── */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
