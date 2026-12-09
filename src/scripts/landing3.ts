import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Plan = {
  id: string;
  name: string;
  speed: number;
  price: number;
  tagline: string;
  features: string[];
  popular?: boolean;
  bg: string;
  on: string;
};

const peso = (n: number) => '₱' + n.toLocaleString('en-PH');
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const dataEl = document.getElementById('l2-plans');
const plans: Plan[] = dataEl ? JSON.parse(dataEl.textContent || '[]') : [];

let select: (i: number) => void = () => {};
let setPlansMode: (mode: 'carousel' | 'grid') => void = () => {};

const warp = initWarp();
const coverflow = initCoverflow();
initPlansViewToggle();
if (plans.length) initPicker();
initHeroIntro();
initHeadlineRotator();
initTilt();
initHorizontal();
initReveals();
initForm();
initChrome();

/* ------------------------------------------------------------------ */
/* 3D fiber light tunnel                                               */
/* ------------------------------------------------------------------ */
function initWarp() {
  const canvas = document.getElementById('l2-warp') as HTMLCanvasElement | null;
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  type Star = { x: number; y: number; z: number; pz: number; c: number };
  const palette = ['tier', 'tier', 'tier', 'tier', '#3B82F6', '#60A5FA', '#FF8A00', '#FFC21A', '#FFFFFF'];
  const count = window.innerWidth < 768 ? 120 : 280;
  const stars: Star[] = [];
  let w = 0, h = 0, cx = 0, cy = 0;
  let tier = '#BE185D';
  let speed = 0.5;
  let target = 0.5;
  let running = false;
  let last = performance.now();

  const spawn = (s: Star, far: boolean) => {
    const a = Math.random() * Math.PI * 2;
    const r = 0.12 + Math.random() * 1.3;
    s.x = Math.cos(a) * r;
    s.y = Math.sin(a) * r * 0.75;
    s.z = far ? 1 : 0.05 + Math.random() * 0.95;
    s.pz = s.z;
    s.c = Math.floor(Math.random() * palette.length);
    return s;
  };
  for (let i = 0; i < count; i++) stars.push(spawn({} as Star, false));

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = w >= 1024 ? w * 0.7 : w * 0.5;
    cy = w >= 1024 ? h * 0.5 : h * 0.7;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const draw = (dt: number) => {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const f = Math.max(w, h) * 0.32;
    for (const s of stars) {
      if (!reduce) s.z -= speed * dt;
      s.pz = Math.min(1.2, s.z + 0.012 + speed * 0.045);
      if (s.z <= 0.02) {
        spawn(s, true);
        continue;
      }
      const x2 = cx + (s.x / s.z) * f;
      const y2 = cy + (s.y / s.z) * f;
      if (x2 < -80 || x2 > w + 80 || y2 < -80 || y2 > h + 80) {
        spawn(s, true);
        continue;
      }
      const x1 = cx + (s.x / s.pz) * f;
      const y1 = cy + (s.y / s.pz) * f;
      const t = 1 - s.z;
      ctx.strokeStyle = palette[s.c] === 'tier' ? tier : palette[s.c];
      ctx.globalAlpha = Math.min(0.95, t * t * 1.15);
      ctx.lineWidth = 0.5 + t * 3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };

  const loop = (now: number) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    speed += (target - speed) * Math.min(1, dt * 2.5);
    draw(dt);
    requestAnimationFrame(loop);
  };

  if (reduce) {
    draw(0);
  } else {
    new IntersectionObserver(([e]) => {
      const was = running;
      running = e.isIntersecting && !document.hidden;
      if (running && !was) {
        last = performance.now();
        requestAnimationFrame(loop);
      }
    }).observe(canvas);
  }

  return {
    set(color: string, mbps: number) {
      tier = color;
      target = 0.16 + (mbps / 300) * 1.05;
      if (!reduce) speed = Math.min(speed + 0.3, 1.8);
      else draw(0);
    },
  };
}

/* ------------------------------------------------------------------ */
/* 3D coverflow (zero mobile bleed-through + reliable dot clicks)      */
/* ------------------------------------------------------------------ */
function initCoverflow() {
  const root = document.getElementById('l2-coverflow');
  if (!root) return null;
  const cards = $$('[data-cf]', root);
  const dots = $$<HTMLButtonElement>('[data-cf-dot]');
  let active = 0;

  const layout = (i: number) => {
    active = i;
    const n = cards.length;
    const width = root.clientWidth || window.innerWidth;
    const isMobile = width < 640;
    const sp = isMobile ? width * 1.05 : Math.min(340, width * 0.25);

    cards.forEach((c, k) => {
      let d = k - i;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const ad = Math.abs(d);

      if (isMobile) {
        // Mobile: keep ONLY the active card visible, crisp, centered, and opaque (zero side-card bleed-through or edge slicing)
        c.style.transform = `translate3d(${d * sp}px, 0, ${ad ? -180 : 0}px) scale(${ad ? 0.9 : 1})`;
        c.style.opacity = ad === 0 ? '1' : '0';
        c.style.zIndex = String(20 - ad);
        c.style.filter = 'none';
        c.style.pointerEvents = ad === 0 ? 'auto' : 'none';
      } else {
        // Desktop: rich 3D fanned coverflow with opaque front card & clean depth separation
        c.style.transform = `translate3d(${d * sp}px, 0, ${-ad * 220}px) rotateY(${-d * 32}deg) scale(${ad ? 0.88 : 1})`;
        c.style.opacity = ad > 2 ? '0' : ad === 0 ? '1' : String(Math.max(0.55, 0.92 - ad * 0.18));
        c.style.zIndex = String(20 - ad);
        c.style.filter = ad ? `brightness(${1 - ad * 0.2})` : 'none';
        c.style.pointerEvents = ad > 2 ? 'none' : 'auto';
      }

      c.toggleAttribute('data-active', ad === 0);
      c.setAttribute('aria-hidden', String(ad !== 0));
      $$<HTMLAnchorElement>('a', c).forEach((a) => (a.tabIndex = ad === 0 ? 0 : -1));
    });

    dots.forEach((dot) => {
      const match = Number(dot.dataset.cfDot) === i;
      if (match) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };

  let user = false;
  const markUser = () => (user = true);
  const go = (i: number) => select((i + cards.length) % cards.length);

  root.addEventListener('pointerdown', markUser);
  document.querySelector('[data-cf-prev]')?.addEventListener('click', () => (markUser(), go(active - 1)));
  document.querySelector('[data-cf-next]')?.addEventListener('click', () => (markUser(), go(active + 1)));

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      markUser();
      go(Number(dot.dataset.cfDot || 0));
    });
  });

  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') (markUser(), go(active - 1));
    if (e.key === 'ArrowRight') (markUser(), go(active + 1));
  });

  // Drag / swipe
  let x0 = 0;
  let dragging = false;
  let moved = false;
  root.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = false;
    x0 = e.clientX;
  });
  window.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 40) {
      moved = true;
      go(active + (dx < 0 ? 1 : -1));
    }
  });

  // Clicking a side card brings it to the front instead of following its link
  root.addEventListener(
    'click',
    (e) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('[data-cf]');
      if (moved || (card && !card.hasAttribute('data-active'))) {
        e.preventDefault();
        e.stopPropagation();
        if (!moved && card) go(Number(card.dataset.cf));
      }
      moved = false;
    },
    true,
  );

  let inView = false;
  new IntersectionObserver(([e]) => (inView = e.isIntersecting), { threshold: 0.35 }).observe(root);
  if (!reduce) {
    window.setInterval(() => {
      if (inView && !user && !document.hidden) go(active + 1);
    }, 4200);
  }
  window.addEventListener('resize', () => layout(active), { passive: true });

  return { layout };
}

/* ------------------------------------------------------------------ */
/* 3D Carousel <-> Compare All 8 Grid Toggle                           */
/* ------------------------------------------------------------------ */
function initPlansViewToggle() {
  const carouselView = document.getElementById('l2-plans-carousel-view');
  const gridView = document.getElementById('l2-plans-grid-view');
  const buttons = $$<HTMLButtonElement>('[data-l2-plans-mode]');
  if (!carouselView || !gridView || !buttons.length) return;

  setPlansMode = (mode: 'carousel' | 'grid') => {
    const isGrid = mode === 'grid';
    carouselView.classList.toggle('hidden', isGrid);
    gridView.classList.toggle('hidden', !isGrid);

    buttons.forEach((btn) => {
      const active = btn.dataset.l2PlansMode === mode;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('bg-sun', active);
      btn.classList.toggle('text-night', active);
      btn.classList.toggle('text-white/80', !active);
    });

    if (!isGrid) {
      const range = document.getElementById('l2-range') as HTMLInputElement | null;
      coverflow?.layout(Number(range?.value ?? 6));
    }
    ScrollTrigger.refresh();
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setPlansMode(btn.dataset.l2PlansMode === 'grid' ? 'grid' : 'carousel');
    });
  });

  // Hero "Compare all 8" link switches straight to the full comparison grid
  $$('[data-open-grid]').forEach((el) => {
    el.addEventListener('click', () => setPlansMode('grid'));
  });
}

/* ------------------------------------------------------------------ */
/* Shared plan state: hero picker, coverflow, warp, form               */
/* ------------------------------------------------------------------ */
function initPicker() {
  const picker = document.getElementById('l2-picker');
  const range = document.getElementById('l2-range') as HTMLInputElement | null;
  const planSelect = document.getElementById('l2-plan') as HTMLSelectElement | null;
  let current = Number(range?.value ?? 0);
  let touched = false;
  const counter = { v: plans[current].speed };
  const set = (k: string, v: string) => $$(`[data-bind="${k}"]`).forEach((el) => (el.textContent = v));

  function render(i: number) {
    current = i;
    const p = plans[i];
    $$('[data-tier-scope]').forEach((el) => {
      el.style.setProperty('--tier', p.bg);
      el.style.setProperty('--on', p.on);
    });
    if (picker) {
      picker.style.setProperty('--pct', String(p.speed / 300));
      picker.style.setProperty('--pct-i', String(i / Math.max(1, plans.length - 1)));
      picker.style.setProperty('--flow', (3.4 - (p.speed / 300) * 2.6).toFixed(2) + 's');
    }
    set('name', p.name);
    set('price', peso(p.price));
    set('tagline', p.tagline);
    set('daily', '₱' + Math.round(p.price / 30));
    if (reduce) set('speed', String(p.speed));
    else {
      gsap.to(counter, {
        v: p.speed,
        duration: 0.65,
        ease: 'power3.out',
        overwrite: true,
        onUpdate: () => set('speed', String(Math.round(counter.v))),
      });
    }
    $$('[data-bind="features"]').forEach((ul) =>
      ul.replaceChildren(
        ...p.features.map((f) => {
          const li = document.createElement('li');
          li.textContent = f;
          return li;
        }),
      ),
    );
    $$('[data-bind="popular"]').forEach((el) => (el.hidden = !p.popular));
    if (range) {
      range.value = String(i);
      range.setAttribute('aria-valuetext', `${p.name}, ${p.speed} Mbps, ${peso(p.price)} per month`);
    }
    $$('[data-tick]').forEach((t) => t.toggleAttribute('data-active', Number(t.dataset.tick) === i));
    coverflow?.layout(i);
    warp?.set(p.bg, p.speed);
    if (!reduce) {
      gsap.fromTo('#l2-picker [data-bind="speed"]', { scale: 1.09 }, { scale: 1, duration: 0.45, ease: 'back.out(2.5)', overwrite: true });
    }
  }

  select = (i: number) => {
    touched = true;
    render(i);
  };

  range?.addEventListener('input', () => select(Number(range.value)));

  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const sel = target.closest<HTMLElement>('[data-select]');
    if (sel) {
      select(Number(sel.dataset.select));
      const dest = sel.dataset.scroll && document.querySelector(sel.dataset.scroll);
      if (dest) {
        setPlansMode('carousel');
        dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    if (target.closest('[data-apply]')) {
      if (planSelect) {
        planSelect.value = plans[current].id;
        planSelect.dispatchEvent(new Event('change'));
      }
      window.dispatchEvent(new CustomEvent('ek:select-plan', { detail: { index: current } }));
    }
  });

  // Initial state + gentle desktop load sweep
  coverflow?.layout(current);
  warp?.set(plans[current].bg, plans[current].speed);
  if (!reduce && window.innerWidth >= 1024) {
    const end = current;
    let i = 0;
    render(0);
    const step = () => {
      if (touched) return;
      i += 1;
      if (i > end) return;
      render(i);
      window.setTimeout(step, 150 + i * 26);
    };
    window.setTimeout(step, 700);
  } else {
    render(current);
  }
}

/* ------------------------------------------------------------------ */
/* Hero entrance (desktop choreography; instant clear paint on mobile) */
/* ------------------------------------------------------------------ */
function initHeroIntro() {
  if (reduce || window.innerWidth < 1024) {
    document.documentElement.classList.remove('l2-js');
    return;
  }
  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => document.documentElement.classList.remove('l2-js'),
  });
  tl.fromTo('.l2-word', { opacity: 0, rotateX: -65, y: 36 }, { opacity: 1, rotateX: 0, y: 0, duration: 0.85, stagger: 0.07, ease: 'back.out(1.4)' })
    .fromTo('.l2-hero-in', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08 }, '-=0.5')
    .fromTo('#l2-picker', { opacity: 0, rotateY: -22, x: 56 }, { opacity: 1, rotateY: 0, x: 0, duration: 1.1, ease: 'expo.out' }, 0.2);
}

/* ------------------------------------------------------------------ */
/* Rotating hero word ("home / family / gamer / student / business")   */
/* ------------------------------------------------------------------ */
function initHeadlineRotator() {
  const words = $$('.l2-rot-word');
  if (words.length < 2 || reduce) return;
  let idx = 0;

  window.setInterval(() => {
    if (document.hidden) return;
    const outWord = words[idx];
    idx = (idx + 1) % words.length;
    const inWord = words[idx];

    gsap.to(outWord, { yPercent: -100, opacity: 0, duration: 0.42, ease: 'power2.in' });
    gsap.fromTo(
      inWord,
      { yPercent: 100, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.52, ease: 'back.out(1.4)' },
    );
  }, 2400);
}

/* ------------------------------------------------------------------ */
/* Subtle pointer tilt for the Hero speed picker only                  */
/* ------------------------------------------------------------------ */
function initTilt() {
  if (reduce || !finePointer) return;
  const picker = document.getElementById('l2-picker');
  const hero = document.getElementById('top');
  if (!picker || !hero) return;

  const rx = gsap.quickTo(picker, 'rotationX', { duration: 0.7, ease: 'power3' });
  const ry = gsap.quickTo(picker, 'rotationY', { duration: 0.7, ease: 'power3' });
  hero.addEventListener('pointermove', (e) => {
    const r = picker.getBoundingClientRect();
    const px = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
    const py = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
    ry(px * 16);
    rx(-py * 12);
    picker.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`);
    picker.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`);
  });
  hero.addEventListener('pointerleave', () => (rx(0), ry(0)));
}

/* ------------------------------------------------------------------ */
/* Pinned sideways scroll + clickable quick-jump lifestyle tabs        */
/* ------------------------------------------------------------------ */
function initHorizontal() {
  const pin = document.querySelector<HTMLElement>('.l2-hs-pin');
  const track = document.getElementById('l2-hs-track');
  const bar = document.getElementById('l2-hs-progress');
  const tabs = $$<HTMLButtonElement>('[data-use-tab]');
  if (!pin || !track) return;

  const panels = $$('.l2-hs-panel', track);
  let pinST: ScrollTrigger | null = null;

  const setActiveTab = (idx: number) => {
    tabs.forEach((tab, k) => {
      if (k === idx) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    });
    panels.forEach((panel, k) => {
      panel.toggleAttribute('data-focus', k === idx);
    });
  };

  const setBar = (p: number) => {
    const clamped = Math.min(1, Math.max(0, p));
    if (bar) bar.style.transform = `scaleX(${0.25 + 0.75 * clamped})`;
    const active = Math.min(panels.length - 1, Math.round(clamped * (panels.length - 1)));
    setActiveTab(active);
  };

  // Mobile swipe progress sync
  track.addEventListener(
    'scroll',
    () => {
      const max = track.scrollWidth - track.clientWidth;
      if (max > 0) setBar(track.scrollLeft / max);
    },
    { passive: true },
  );

  // Quick-jump tabs work on BOTH desktop (scroll to pin progress) and mobile (smooth scroll track)
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.useTab || 0);
      if (pinST) {
        const frac = idx / Math.max(1, panels.length - 1);
        const y = pinST.start + frac * (pinST.end - pinST.start);
        window.scrollTo({ top: y, behavior: 'smooth' });
      } else {
        const targetPanel = panels[idx];
        if (targetPanel) {
          track.scrollTo({ left: targetPanel.offsetLeft - 20, behavior: 'smooth' });
        }
      }
      setActiveTab(idx);
    });
  });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    track.classList.add('l2-hs-js');
    track.scrollLeft = 0;
    const dist = () => {
      const lastPanel = panels[panels.length - 1];
      const padL = parseFloat(getComputedStyle(track).paddingLeft);
      return Math.max(0, lastPanel.offsetLeft + lastPanel.offsetWidth + padL - track.clientWidth);
    };
    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: () => '+=' + Math.round(dist() * 0.78),
        pin: true,
        scrub: 0.65,
        invalidateOnRefresh: true,
        onUpdate: (self) => setBar(self.progress),
      },
    });
    pinST = tween.scrollTrigger ?? null;

    return () => {
      pinST = null;
      track.classList.remove('l2-hs-js');
    };
  });
}

/* ------------------------------------------------------------------ */
/* Crisp, distortion-free scroll reveals                               */
/* ------------------------------------------------------------------ */
function initReveals() {
  if (reduce) return;

  $$('.l2-reveal').forEach((el) =>
    gsap.from(el, {
      y: 34,
      opacity: 0,
      duration: 0.75,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    }),
  );

  // Draw section title swooshes cleanly on scroll
  $$<SVGPathElement>('.l2-title-swoosh path').forEach((path) => {
    gsap.fromTo(
      path,
      { strokeDashoffset: 100 },
      {
        strokeDashoffset: 0,
        duration: 0.9,
        delay: 0.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: path.closest('h2') ?? path, start: 'top 90%', once: true },
      },
    );
  });

  // Clean upright lift-in for benefits (no awkward stuck card tilt)
  gsap.from('.l2-benefit', {
    y: 36,
    opacity: 0,
    duration: 0.7,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.l2-benefits', start: 'top 88%', once: true },
  });

  // Steps laser line + clean upright step pop (never tiny dots!)
  const line = document.getElementById('l2-steps-line');
  if (line) {
    gsap.fromTo(
      line,
      { scaleX: 0 },
      { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#l2-steps', start: 'top 80%', end: 'bottom 60%', scrub: 0.5 } },
    );
  }
  gsap.from('.l2-step-num', {
    scale: 0.75,
    opacity: 0,
    duration: 0.65,
    stagger: 0.12,
    ease: 'back.out(1.7)',
    clearProps: 'transform',
    scrollTrigger: { trigger: '#l2-steps', start: 'top 88%', once: true },
  });

  // Straight, crisp coverage dispatch stage reveal (ZERO 3D trapezoidal skew!)
  gsap.from('#l2-coverage-stage', {
    y: 28,
    opacity: 0,
    duration: 0.75,
    ease: 'power3.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '#l2-coverage-stage', start: 'top 90%', once: true },
  });

  $$('.l2-streaks').forEach((el) =>
    gsap.fromTo(el, { xPercent: 25 }, { xPercent: -8, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }),
  );

  window.addEventListener('load', () => ScrollTrigger.refresh());
}

/* ------------------------------------------------------------------ */
/* Form validation + Tuburan barangay quick-select chips               */
/* ------------------------------------------------------------------ */
function initForm() {
  const form = document.getElementById('l2-form') as HTMLFormElement | null;
  const status = document.getElementById('l2-form-status');
  const barangayInput = document.getElementById('f-barangay') as HTMLInputElement | null;
  const brgyBadge = document.getElementById('l2-brgy-badge');
  const selectedBrgyLabel = document.getElementById('l2-selected-brgy');
  const planSelect = document.getElementById('l2-plan') as HTMLSelectElement | null;
  const ticketPlan = document.getElementById('l2-ticket-plan');
  const brgyButtons = $$<HTMLButtonElement>('[data-l2-brgy]');

  const syncPlanSummary = () => {
    if (!planSelect || !ticketPlan) return;
    const text = planSelect.selectedOptions[0]?.textContent?.trim();
    if (text) ticketPlan.textContent = text;
  };
  planSelect?.addEventListener('change', syncPlanSummary);
  syncPlanSummary();

  const syncBrgyHighlight = (value: string) => {
    const normalized = value.trim().toLowerCase();
    let matchedName = '';
    brgyButtons.forEach((btn) => {
      const name = btn.dataset.l2Brgy || '';
      const on = Boolean(name) && normalized.includes(name.toLowerCase());
      btn.toggleAttribute('data-selected', on);
      btn.setAttribute('aria-pressed', String(on));
      if (on) matchedName = name;
    });
    if (brgyBadge) brgyBadge.hidden = !matchedName;
    if (selectedBrgyLabel) {
      selectedBrgyLabel.textContent = matchedName ? `${matchedName} selected` : 'Tap to select';
    }
  };

  // Quick-fill Tuburan barangays from dark directory
  brgyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.l2Brgy;
      if (!name || !barangayInput) return;
      barangayInput.value = `${name}, Tuburan`;
      barangayInput.setAttribute('aria-invalid', 'false');
      form?.querySelector('[data-error-for="f-barangay"]')?.classList.add('hidden');
      syncBrgyHighlight(barangayInput.value);
      barangayInput.focus({ preventScroll: true });
    });
  });

  barangayInput?.addEventListener('input', () => syncBrgyHighlight(barangayInput.value));

  if (!form) return;

  const checks: Record<string, (v: string) => boolean> = {
    'f-name': (v) => v.trim().length >= 2,
    'f-mobile': (v) => /^(09\d{9}|\+639\d{9})$/.test(v.replace(/[\s-]/g, '')),
    'f-barangay': (v) => v.trim().length >= 2,
    'f-address': (v) => v.trim().length >= 3,
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstBad: HTMLInputElement | null = null;
    for (const [id, ok] of Object.entries(checks)) {
      const input = document.getElementById(id) as HTMLInputElement;
      const err = form.querySelector<HTMLElement>(`[data-error-for="${id}"]`);
      const good = ok(input.value);
      input.setAttribute('aria-invalid', String(!good));
      err?.classList.toggle('hidden', good);
      if (!good && !firstBad) firstBad = input;
    }
    if (firstBad) {
      firstBad.focus();
      if (status) status.textContent = 'Some details are missing. Check the highlighted fields.';
      return;
    }

    const fd = new FormData(form);
    const planEl = form.querySelector<HTMLSelectElement>('#l2-plan');
    const planText = planEl?.selectedOptions[0]?.textContent?.trim() ?? '';
    const body = [
      'Hi EKCOMZ! I would like to check Express Home Fiber coverage.',
      `Name: ${fd.get('name')}`,
      `Mobile: ${fd.get('mobile')}`,
      `Barangay: ${fd.get('barangay')}`,
      `Address: ${fd.get('address')}`,
      `Plan: ${planText}`,
    ].join('\n');

    if (status) status.textContent = '';
    const done = document.getElementById('l2-form-done');
    const summary = document.getElementById('l2-summary');
    const sms = document.getElementById('l2-send-sms') as HTMLAnchorElement | null;
    if (summary) summary.textContent = body;
    if (sms) sms.href = `sms:+639662482651?&body=${encodeURIComponent(body)}`;
    if (done) {
      done.hidden = false;
      done.focus();
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const copyBtn = document.getElementById('l2-copy');
    if (copyBtn) {
      copyBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(body);
          copyBtn.textContent = 'Copied!';
        } catch {
          copyBtn.textContent = 'Select the text above to copy';
        }
        setTimeout(() => (copyBtn.textContent = 'Copy details'), 2500);
      };
    }
  });
}

/* ------------------------------------------------------------------ */
/* Header scroll chrome, auto-close mobile menu, non-occluding dock    */
/* ------------------------------------------------------------------ */
function initChrome() {
  const header = document.getElementById('l2-header');
  const mobileNav = document.getElementById('l2-mobile-nav') as HTMLDetailsElement | null;
  const bar = document.getElementById('l2-actionbar');

  // Close mobile dropdown cleanly when clicking any link
  $$('[data-l2-mobile-link]').forEach((link) => {
    link.addEventListener('click', () => {
      if (mobileNav) mobileNav.open = false;
    });
  });

  const updateScroll = () => {
    header?.toggleAttribute('data-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // Hide mobile actionbar whenever a section with its own CTAs or footer is on screen
  if (bar && 'IntersectionObserver' in window) {
    const quietZones = ['#top', '#plans', '#uses', '#availability', '#l2-footer']
      .map((s) => document.querySelector(s))
      .filter(Boolean) as Element[];
    const visibleZones = new Set<Element>();

    const syncBar = () => {
      bar.toggleAttribute('data-show', visibleZones.size === 0);
    };

    quietZones.forEach((zone) => {
      new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) visibleZones.add(zone);
          else visibleZones.delete(zone);
          syncBar();
        },
        { threshold: 0.12 },
      ).observe(zone);
    });
  }
}
