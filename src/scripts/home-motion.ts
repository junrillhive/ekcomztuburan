import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface PlanItem {
  id: string;
  name: string;
  speed: number;
  price: number;
  tier: 'home' | 'power';
  popular?: boolean;
  tagline: string;
  devices: string;
  features: string[];
  accent: string;
  accentLight: string;
  glow: string;
  gradient: string;
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const plansEl = document.getElementById('ek-plans-json');
const plans: PlanItem[] = plansEl ? JSON.parse(plansEl.textContent || '[]') : [];

const peso = (n: number) => `₱${n.toLocaleString('en-PH')}`;

function formatDownloadTime(mbps: number, gigabytes = 5): string {
  // 5 GB = 40,000 megabits
  const seconds = Math.max(15, Math.round((gigabytes * 8000) / Math.max(mbps, 1)));
  if (seconds < 60) return `~${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem >= 5 ? `~${mins}m ${rem}s` : `~${mins}m`;
}

// Shared reactive plan controller
let selectPlan: (index: number, opts?: { fromUser?: boolean }) => void = () => {};

initScrollProgressBar();
initPlansDeckAndSimulator();
initCinemaLifestyleSlides();
initCard3DTiltAndSpotlight();
initScrollChoreography();
initTuburanRadarAndForm();
initFloatingDock();

/* =========================================================================
   1. NEON SCROLL PROGRESS FIBER BEAM
   ========================================================================= */
function initScrollProgressBar() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;

  const update = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    bar.style.transform = `scaleX(${ratio})`;
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

/* =========================================================================
   2. 3D HOLOGRAPHIC PRISM COVERFLOW + SPEED DIAL + LIVE SIMULATOR + GRID VIEW
   ========================================================================= */
function initPlansDeckAndSimulator() {
  if (!plans.length) return;

  const root = document.querySelector<HTMLElement>('[data-active-plan-root]');
  const aura = document.getElementById('plans-aura');
  const stage = document.getElementById('prism-coverflow');
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-prism-card]'));
  const slider = document.getElementById('speed-scrub-slider') as HTMLInputElement | null;
  const ticks = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-select-plan-idx]'));
  const prevBtn = document.getElementById('prism-prev');
  const nextBtn = document.getElementById('prism-next');

  // Simulator elements
  const simDot = document.getElementById('sim-dot');
  const simApplyBtn = document.getElementById('sim-apply-btn');
  const simName = document.querySelector<HTMLElement>('[data-sim="plan-name"]');
  const simSpeed = document.querySelector<HTMLElement>('[data-sim="plan-speed"]');
  const simPrice = document.querySelector<HTMLElement>('[data-sim="plan-price"]');
  const simMovie = document.querySelector<HTMLElement>('[data-sim="movie-time"]');
  const simDevices = document.querySelector<HTMLElement>('[data-sim="devices"]');
  const simIdeal = document.querySelector<HTMLElement>('[data-sim="ideal"]');
  const simDaily = document.querySelector<HTMLElement>('[data-sim="daily-cost"]');
  const simSpeedBar = document.querySelector<HTMLElement>('[data-sim-bar="speed"]');
  const simDeviceBar = document.querySelector<HTMLElement>('[data-sim-bar="devices"]');

  // Synced elements in Form & Floating Dock
  const planSelect = document.getElementById('preferred-plan') as HTMLSelectElement | null;
  const formBanner = document.getElementById('form-selected-banner');
  const formAccent = document.getElementById('form-top-accent');
  const dockDot = document.getElementById('dock-dot');
  const dockName = document.getElementById('dock-plan-name');
  const dockPrice = document.getElementById('dock-plan-price');

  let activeIdx = Number(slider?.value ?? 6);
  let userInteracted = false;
  const speedAnim = { val: plans[activeIdx]?.speed ?? 200 };

  const layoutCoverflow = (idx: number) => {
    if (!stage || !cards.length) return;
    const n = cards.length;
    const width = stage.clientWidth || window.innerWidth;
    const spacing = width < 640 ? width * 0.56 : Math.min(285, width * 0.24);

    cards.forEach((card, k) => {
      let diff = k - idx;
      if (diff > n / 2) diff -= n;
      if (diff < -n / 2) diff += n;
      const abs = Math.abs(diff);

      const tx = diff * spacing;
      const tz = -abs * 185;
      const ry = -diff * 30;
      const sc = abs === 0 ? 1 : Math.max(0.76, 0.92 - abs * 0.05);

      card.style.transform = `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${sc})`;
      card.style.opacity = abs > 2 ? '0' : String(Math.max(0.28, 1 - abs * 0.26));
      card.style.zIndex = String(30 - abs);
      card.style.filter = abs === 0 ? 'none' : `brightness(${Math.max(0.5, 1 - abs * 0.2)})`;
      card.style.pointerEvents = abs > 2 ? 'none' : 'auto';
      card.setAttribute('data-active', String(abs === 0));
      card.setAttribute('aria-hidden', String(abs !== 0));

      const face = card.querySelector<HTMLElement>('.prism-face');
      if (face && abs !== 0) {
        face.style.transform = '';
      }
      card.querySelectorAll<HTMLAnchorElement>('a').forEach((a) => {
        a.tabIndex = abs === 0 ? 0 : -1;
      });
    });
  };

  const syncAllDisplays = (idx: number) => {
    const p = plans[idx];
    if (!p) return;

    root?.style.setProperty('--active-tier', p.accent);
    root?.style.setProperty('--active-glow', p.glow);

    if (aura) {
      aura.style.background = `radial-gradient(circle, ${p.accent}, transparent 68%)`;
    }

    if (slider) {
      slider.value = String(idx);
      slider.setAttribute('aria-valuetext', `${p.name} ${p.speed} Mbps ${peso(p.price)} per month`);
    }

    ticks.forEach((btn, i) => {
      const on = i === idx;
      btn.classList.toggle('text-white', on);
      btn.classList.toggle('bg-white/10', on);
      btn.classList.toggle('text-slate-400', !on);
    });

    // Live Simulator updates
    if (simDot) {
      simDot.style.background = p.accent;
      simDot.style.color = p.accent;
    }
    if (simApplyBtn) simApplyBtn.dataset.applyPlan = String(idx);
    if (simName) simName.textContent = p.name;
    if (simPrice) simPrice.textContent = `${peso(p.price)}/mo`;
    if (simMovie) simMovie.textContent = formatDownloadTime(p.speed, 5);
    if (simDevices) simDevices.textContent = p.devices;
    if (simIdeal) simIdeal.textContent = p.features.join(' · ');
    if (simDaily) simDaily.textContent = `Only ~₱${Math.round(p.price / 30)}/day · Zero Lock-In`;

    const speedPct = Math.max(12, Math.min(100, Math.round((p.speed / 300) * 100)));
    const devPct = Math.max(18, Math.min(100, Math.round(((idx + 1) / plans.length) * 100)));
    if (simSpeedBar) simSpeedBar.style.width = `${speedPct}%`;
    if (simDeviceBar) simDeviceBar.style.width = `${devPct}%`;

    if (simSpeed) {
      if (reduceMotion) {
        simSpeed.textContent = String(p.speed);
      } else {
        gsap.to(speedAnim, {
          val: p.speed,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: true,
          onUpdate: () => {
            simSpeed.textContent = String(Math.round(speedAnim.val));
          },
        });
      }
    }

    // Sync Form Banner + Select Dropdown
    const optionValue = `${p.name} — ${p.speed} Mbps (${peso(p.price)}/mo)`;
    if (planSelect) {
      planSelect.value = optionValue;
    }
    if (formBanner) {
      formBanner.textContent = `${p.name} — ${p.speed} Mbps · ${peso(p.price)}/mo`;
    }
    if (formAccent) {
      formAccent.style.background = p.gradient;
    }

    // Sync Floating Dock
    if (dockDot) {
      dockDot.style.background = p.accent;
      dockDot.style.boxShadow = `0 0 12px ${p.accent}`;
    }
    if (dockName) dockName.textContent = `${p.name} ${p.speed} Mbps`;
    if (dockPrice) dockPrice.textContent = `${peso(p.price)}/mo`;
  };

  selectPlan = (idx: number, opts?: { fromUser?: boolean }) => {
    if (opts?.fromUser) userInteracted = true;
    activeIdx = ((idx % plans.length) + plans.length) % plans.length;
    layoutCoverflow(activeIdx);
    syncAllDisplays(activeIdx);
  };

  // Initial state
  selectPlan(activeIdx);
  window.addEventListener('resize', () => layoutCoverflow(activeIdx), { passive: true });

  // Controls
  prevBtn?.addEventListener('click', () => selectPlan(activeIdx - 1, { fromUser: true }));
  nextBtn?.addEventListener('click', () => selectPlan(activeIdx + 1, { fromUser: true }));
  slider?.addEventListener('input', () => selectPlan(Number(slider.value), { fromUser: true }));

  ticks.forEach((btn) => {
    btn.addEventListener('click', () => selectPlan(Number(btn.dataset.selectPlanIdx || 0), { fromUser: true }));
  });

  stage?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') selectPlan(activeIdx - 1, { fromUser: true });
    if (e.key === 'ArrowRight') selectPlan(activeIdx + 1, { fromUser: true });
  });

  // Pointer drag / swipe + side-card click to focus
  if (stage) {
    let startX = 0;
    let dragging = false;
    let dragged = false;

    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      dragged = false;
      startX = e.clientX;
    });

    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 42) {
        dragged = true;
        selectPlan(activeIdx + (dx < 0 ? 1 : -1), { fromUser: true });
      }
    });

    stage.addEventListener(
      'click',
      (e) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>('[data-prism-card]');
        if (dragged || (card && card.getAttribute('data-active') !== 'true')) {
          e.preventDefault();
          e.stopPropagation();
          if (!dragged && card) {
            selectPlan(Number(card.dataset.prismCard || 0), { fromUser: true });
          }
        }
        dragged = false;
      },
      true
    );

    // 3D Tilt + Prismatic Foil Glare on active front prism face
    if (!reduceMotion && finePointer) {
      stage.addEventListener('pointermove', (e) => {
        const activeCard = stage.querySelector<HTMLElement>('[data-prism-card][data-active="true"]');
        const face = activeCard?.querySelector<HTMLElement>('.prism-face');
        if (!activeCard || !face) return;

        const r = face.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          face.style.transform = '';
          return;
        }
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rotY = (px - 0.5) * 16;
        const rotX = -(py - 0.5) * 12;
        face.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        face.style.setProperty('--gx', `${Math.round(px * 100)}%`);
        face.style.setProperty('--gy', `${Math.round(py * 100)}%`);
      });

      stage.addEventListener('pointerleave', () => {
        stage.querySelectorAll<HTMLElement>('.prism-face').forEach((f) => {
          f.style.transform = '';
        });
      });
    }

    // Gentle autoplay while in viewport until visitor interacts
    if (!reduceMotion && 'IntersectionObserver' in window) {
      let visible = false;
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      }, { threshold: 0.35 }).observe(stage);

      window.setInterval(() => {
        if (visible && !userInteracted && !document.hidden) {
          selectPlan(activeIdx + 1);
        }
      }, 4200);
    }
  }

  // Global plan apply & jump buttons
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;

    const applyEl = target.closest<HTMLElement>('[data-apply-plan]');
    if (applyEl) {
      const idx = Number(applyEl.dataset.applyPlan);
      if (!Number.isNaN(idx)) selectPlan(idx, { fromUser: true });
    }

    const jumpEl = target.closest<HTMLElement>('[data-jump-plan]');
    if (jumpEl) {
      const idx = Number(jumpEl.dataset.jumpPlan);
      if (!Number.isNaN(idx)) {
        selectPlan(idx, { fromUser: true });
        document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });

  // Sync manual dropdown changes back to the banner & deck
  planSelect?.addEventListener('change', () => {
    const selectedOpt = planSelect.selectedOptions[0];
    const idxAttr = selectedOpt?.dataset.planIdx;
    if (idxAttr !== undefined) {
      selectPlan(Number(idxAttr), { fromUser: true });
    } else if (formBanner) {
      formBanner.textContent = planSelect.value;
    }
  });

  // View Switcher: 3D Stage <-> Compare All 8 Grid
  const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-plans-view-btn]'));
  const deckView = document.getElementById('plans-view-deck');
  const gridView = document.getElementById('plans-view-grid');

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.plansViewBtn;
      const isDeck = mode === 'deck';

      viewBtns.forEach((b) => {
        const active = b === btn;
        b.setAttribute('aria-selected', String(active));
        b.classList.toggle('bg-gradient-to-r', active);
        b.classList.toggle('from-electric-blue', active);
        b.classList.toggle('to-electric-magenta', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('shadow-[0_0_20px_rgba(236,34,184,0.45)]', active);
        b.classList.toggle('text-slate-300', !active);
      });

      deckView?.classList.toggle('hidden', !isDeck);
      gridView?.classList.toggle('hidden', isDeck);

      if (isDeck) {
        layoutCoverflow(activeIdx);
      } else if (!reduceMotion && gridView) {
        gsap.fromTo(
          gridView.querySelectorAll('article'),
          { y: 26, opacity: 0, scale: 0.94 },
          { y: 0, opacity: 1, scale: 1, duration: 0.45, stagger: 0.04, ease: 'back.out(1.4)', clearProps: 'transform' }
        );
      }
      ScrollTrigger.refresh();
    });
  });
}

/* =========================================================================
   3. CINEMATIC PINNED 3D LIFESTYLE SLIDES
   ========================================================================= */
function initCinemaLifestyleSlides() {
  const pinEl = document.getElementById('cinema-pin');
  const slides = Array.from(document.querySelectorAll<HTMLElement>('[data-cinema-slide]'));
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cinema-tab]'));
  const counterEl = document.getElementById('cinema-counter');
  const progressBar = document.getElementById('cinema-progress-bar');
  const aura = document.getElementById('cinema-aura');
  const prevBtn = document.getElementById('cinema-prev');
  const nextBtn = document.getElementById('cinema-next');

  if (!slides.length) return;

  const accents = ['#00D4FF', '#3B82F6', '#A78BFA', '#FACC15'];
  let activeSlide = 0;
  let pinTrigger: ScrollTrigger | null = null;

  const setSlide = (idx: number) => {
    const clamped = ((idx % slides.length) + slides.length) % slides.length;
    activeSlide = clamped;

    slides.forEach((s, i) => {
      const state = i === clamped ? 'active' : i < clamped ? 'prev' : 'next';
      s.setAttribute('data-state', state);
      s.setAttribute('aria-hidden', String(i !== clamped));
    });

    tabs.forEach((t, i) => {
      const on = i === clamped;
      t.setAttribute('aria-pressed', String(on));
      t.classList.toggle('border-electric-cyan', on);
      t.classList.toggle('bg-electric-cyan/15', on);
      t.classList.toggle('text-white', on);
      t.classList.toggle('shadow-[0_0_20px_rgba(0,212,255,0.3)]', on);
      t.classList.toggle('border-white/15', !on);
      t.classList.toggle('bg-white/[0.04]', !on);
      t.classList.toggle('text-slate-300', !on);
    });

    if (counterEl) counterEl.textContent = `0${clamped + 1} / 0${slides.length}`;
    if (progressBar) {
      progressBar.style.transform = `scaleX(${(clamped + 1) / slides.length})`;
    }
    if (aura) {
      aura.style.background = `radial-gradient(circle, ${accents[clamped] || '#00D4FF'}, transparent 68%)`;
    }
  };

  const navigateSlide = (targetIdx: number) => {
    const wrapped = ((targetIdx % slides.length) + slides.length) % slides.length;
    if (pinTrigger && pinTrigger.isActive) {
      const frac = wrapped / Math.max(1, slides.length - 1);
      const y = pinTrigger.start + frac * (pinTrigger.end - pinTrigger.start);
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      setSlide(wrapped);
    }
  };

  setSlide(0);

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => navigateSlide(Number(tab.dataset.cinemaTab || 0)));
  });
  prevBtn?.addEventListener('click', () => navigateSlide(activeSlide - 1));
  nextBtn?.addEventListener('click', () => navigateSlide(activeSlide + 1));

  // Pin & scrub slides smoothly on desktop scroll
  if (pinEl) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      pinTrigger = ScrollTrigger.create({
        trigger: pinEl,
        start: 'top top',
        end: () => `+=${slides.length * 480}`,
        pin: true,
        scrub: 0.35,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const nextIndex = Math.min(slides.length - 1, Math.floor(self.progress * slides.length));
          if (nextIndex !== activeSlide) {
            setSlide(nextIndex);
          }
          if (progressBar) {
            const p = Math.max(0.25, 0.25 + self.progress * 0.75);
            progressBar.style.transform = `scaleX(${p})`;
          }
        },
      });

      return () => {
        pinTrigger?.kill();
        pinTrigger = null;
      };
    });
  }
}

/* =========================================================================
   4. 3D PERSPECTIVE TILT & CURSOR SPOTLIGHT ACROSS HOLO CARDS
   ========================================================================= */
function initCard3DTiltAndSpotlight() {
  document.querySelectorAll<HTMLElement>('[data-spotlight-tile]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  if (reduceMotion || !finePointer) return;

  document.querySelectorAll<HTMLElement>('[data-tilt-card]').forEach((card) => {
    const rxTo = gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: 'power3.out' });
    const ryTo = gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: 'power3.out' });

    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ryTo(px * 14);
      rxTo(-py * 11);
    });

    card.addEventListener('pointerleave', () => {
      rxTo(0);
      ryTo(0);
    });
  });
}

/* =========================================================================
   5. GSAP SCROLLTRIGGER CHOREOGRAPHY (3D FLIPS, LASER BEAM, DEPTH EXITS)
   ========================================================================= */
function initScrollChoreography() {
  if (reduceMotion) return;

  // Generic crisp kinetic heading/block reveals
  gsap.utils.toArray<HTMLElement>('.scroll-reveal').forEach((el) => {
    gsap.from(el, {
      y: 34,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
    });
  });

  // Hero subtle 3D scroll depth glide
  const heroVisual = document.getElementById('hero-visual-stage');
  const heroSection = document.getElementById('top');
  if (heroVisual && heroSection) {
    gsap.to(heroVisual, {
      yPercent: -8,
      scale: 0.96,
      ease: 'none',
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  // Benefits 3D Perspective Fold-In Wave
  const benefitsGrid = document.getElementById('benefits-grid');
  if (benefitsGrid) {
    gsap.from('.benefit-card', {
      rotateX: -48,
      y: 64,
      opacity: 0,
      transformOrigin: '50% 100%',
      duration: 0.9,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: benefitsGrid,
        start: 'top 84%',
        once: true,
      },
    });
  }

  // Steps Scrubbed Laser Fiber Conduit + Orb Pop
  const laser = document.getElementById('steps-laser-beam');
  const timeline = document.getElementById('steps-timeline');
  if (laser && timeline) {
    gsap.to(laser, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: timeline,
        start: 'top 78%',
        end: 'bottom 58%',
        scrub: 0.5,
      },
    });
  }

  if (timeline) {
    gsap.from('.step-orb', {
      scale: 0.35,
      rotate: -35,
      opacity: 0,
      duration: 0.75,
      stagger: 0.14,
      ease: 'back.out(2)',
      scrollTrigger: {
        trigger: timeline,
        start: 'top 80%',
        once: true,
      },
    });
  }

  // Coverage Console 3D Perspective Entrance
  const consoleEl = document.getElementById('coverage-console');
  if (consoleEl) {
    gsap.from(consoleEl, {
      rotateY: 12,
      x: 42,
      opacity: 0,
      duration: 0.95,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: consoleEl,
        start: 'top 85%',
        once: true,
      },
    });
  }

  // Testimonials Stagger
  const testimonials = document.querySelectorAll('.testimonial-card');
  if (testimonials.length) {
    gsap.from(testimonials, {
      y: 44,
      rotateX: -24,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: testimonials[0],
        start: 'top 86%',
        once: true,
      },
    });
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
}

/* =========================================================================
   6. INTERACTIVE TUBURAN RADAR + APPLICATION FORM + SPARK BURST
   ========================================================================= */
function initTuburanRadarAndForm() {
  const barangayInput = document.getElementById('barangay') as HTMLInputElement | null;
  const radarButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-radar-barangay]'));

  radarButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.radarBarangay;
      if (!name || !barangayInput) return;

      barangayInput.value = `${name}, Tuburan`;
      barangayInput.setAttribute('aria-invalid', 'false');
      document.querySelector('[data-error-for="barangay"]')?.classList.add('hidden');

      // Highlight matching chips
      document.querySelectorAll<HTMLButtonElement>('.radar-chip').forEach((chip) => {
        const match = chip.dataset.radarBarangay === name;
        chip.classList.toggle('border-electric-cyan', match);
        chip.classList.toggle('bg-electric-cyan/20', match);
        chip.classList.toggle('text-white', match);
      });

      if (!reduceMotion) {
        gsap.fromTo(
          barangayInput,
          { boxShadow: '0 0 0 4px rgba(0, 212, 255, 0.55)' },
          { boxShadow: '0 0 0 0px rgba(0, 212, 255, 0)', duration: 0.9, ease: 'power2.out' }
        );
      }

      if (window.innerWidth < 1024) {
        barangayInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      barangayInput.focus({ preventScroll: true });
    });
  });

  // Form submission & dispatch
  const form = document.getElementById('availability-form') as HTMLFormElement | null;
  const formContainer = document.getElementById('availability-form-container');
  const successBox = document.getElementById('availability-success');
  const summaryPre = document.getElementById('inquiry-summary');
  const smsBtn = document.getElementById('send-sms-btn') as HTMLAnchorElement | null;
  const copyBtn = document.getElementById('copy-summary-btn') as HTMLButtonElement | null;
  const resetBtn = document.getElementById('reset-form-btn');
  const sparkLayer = document.getElementById('spark-layer');

  let latestSummary = '';

  const showError = (id: string, bad: boolean) => {
    const input = document.getElementById(id);
    const err = document.querySelector(`[data-error-for="${id}"]`);
    if (input) {
      input.classList.toggle('border-rose-500', bad);
      input.setAttribute('aria-invalid', String(bad));
    }
    err?.classList.toggle('hidden', !bad);
  };

  const fireSparkBurst = () => {
    if (reduceMotion || !sparkLayer) return;
    const colors = ['#00D4FF', '#FACC15', '#EC22B8', '#38BDF8', '#FFFFFF'];
    sparkLayer.innerHTML = '';

    for (let i = 0; i < 24; i++) {
      const dot = document.createElement('span');
      const size = 4 + Math.random() * 6;
      dot.style.position = 'absolute';
      dot.style.left = '50%';
      dot.style.top = '32%';
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.borderRadius = '999px';
      dot.style.background = colors[i % colors.length];
      dot.style.boxShadow = `0 0 12px ${colors[i % colors.length]}`;
      sparkLayer.appendChild(dot);

      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const dist = 80 + Math.random() * 140;
      gsap.fromTo(
        dot,
        { x: 0, y: 0, scale: 1, opacity: 1 },
        {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          scale: 0,
          opacity: 0,
          duration: 0.75 + Math.random() * 0.35,
          ease: 'power3.out',
          onComplete: () => dot.remove(),
        }
      );
    }
  };

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('full-name') as HTMLInputElement;
    const mobileInput = document.getElementById('mobile-number') as HTMLInputElement;
    const brgyInput = document.getElementById('barangay') as HTMLInputElement;
    const addrInput = document.getElementById('complete-address') as HTMLTextAreaElement;
    const planInput = document.getElementById('preferred-plan') as HTMLSelectElement;

    const nameVal = nameInput.value.trim();
    const mobileVal = mobileInput.value.trim();
    const brgyVal = brgyInput.value.trim();
    const addrVal = addrInput.value.trim();
    const planVal = planInput.value;

    let valid = true;
    showError('full-name', nameVal.length < 2);
    if (nameVal.length < 2) valid = false;

    const digits = mobileVal.replace(/\D/g, '');
    const mobileOk = digits.length >= 10;
    showError('mobile-number', !mobileOk);
    if (!mobileOk) valid = false;

    showError('barangay', brgyVal.length < 2);
    if (brgyVal.length < 2) valid = false;

    showError('complete-address', addrVal.length < 3);
    if (addrVal.length < 3) valid = false;

    if (!valid) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    latestSummary = [
      'Hi EKCOMZ! I would like to check Express Home Fiber availability:',
      `• Name: ${nameVal}`,
      `• Mobile: ${mobileVal}`,
      `• Barangay / Area: ${brgyVal}`,
      `• Address / Landmark: ${addrVal}`,
      `• Preferred Plan: ${planVal}`,
    ].join('\n');

    if (summaryPre) summaryPre.textContent = latestSummary;
    if (smsBtn) smsBtn.href = `sms:+639662482651?body=${encodeURIComponent(latestSummary)}`;

    formContainer?.classList.add('hidden');
    successBox?.classList.remove('hidden');
    fireSparkBurst();
  });

  copyBtn?.addEventListener('click', async () => {
    if (!latestSummary || !copyBtn) return;
    try {
      await navigator.clipboard.writeText(latestSummary);
      const prev = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = prev;
      }, 2000);
    } catch {
      // Fallback ignored gracefully
    }
  });

  resetBtn?.addEventListener('click', () => {
    successBox?.classList.add('hidden');
    formContainer?.classList.remove('hidden');
  });
}

/* =========================================================================
   7. FLOATING QUICK-ACTION GLASS DOCK
   ========================================================================= */
function initFloatingDock() {
  const dock = document.getElementById('floating-dock');
  const hero = document.getElementById('top');
  const plansSec = document.getElementById('plans');
  const coverage = document.getElementById('availability');
  const footer = document.getElementById('contact');
  if (!dock || !('IntersectionObserver' in window)) return;

  let heroVisible = true;
  let hideZoneVisible = false;

  const sync = () => {
    dock.setAttribute('data-visible', String(!heroVisible && !hideZoneVisible));
  };

  if (hero) {
    new IntersectionObserver(([e]) => {
      heroVisible = e.isIntersecting;
      sync();
    }, { threshold: 0.15 }).observe(hero);
  }

  const hideZones = [plansSec, coverage, footer].filter(Boolean) as Element[];
  const visibleHideZones = new Set<Element>();

  hideZones.forEach((el) => {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) visibleHideZones.add(el);
      else visibleHideZones.delete(el);
      hideZoneVisible = visibleHideZones.size > 0;
      sync();
    }, { threshold: 0.1 }).observe(el);
  });
}
