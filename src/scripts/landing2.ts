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

const warp = initWarp();
const coverflow = initCoverflow();
if (plans.length) initPicker();
initHeroIntro();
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
  const count = window.innerWidth < 768 ? 140 : 300;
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
    cy = w >= 1024 ? h * 0.5 : h * 0.72;
  };
  resize();
  window.addEventListener('resize', resize);

  const draw = (dt: number) => {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const f = Math.max(w, h) * 0.32;
    for (const s of stars) {
      if (!reduce) s.z -= speed * dt;
      // Streak length depends on speed only, so it looks the same at any frame rate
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
      if (!reduce) speed = Math.min(speed + 0.3, 1.8); // whoosh on change
      else draw(0);
    },
  };
}

/* ------------------------------------------------------------------ */
/* 3D coverflow                                                        */
/* ------------------------------------------------------------------ */
function initCoverflow() {
  const root = document.getElementById('l2-coverflow');
  if (!root) return null;
  const cards = $$('[data-cf]', root);
  const dots = $$('.l2-cf-dot');
  let active = 0;

  const layout = (i: number) => {
    active = i;
    const n = cards.length;
    const width = root.clientWidth;
    const sp = width < 640 ? width * 0.6 : Math.min(320, width * 0.22);
    cards.forEach((c, k) => {
      let d = k - i;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const ad = Math.abs(d);
      c.style.transform = `translateX(${d * sp}px) translateZ(${-ad * 210}px) rotateY(${-d * 34}deg) scale(${ad ? 0.9 : 1})`;
      c.style.opacity = ad > 2 ? '0' : String(1 - ad * 0.22);
      c.style.zIndex = String(20 - ad);
      c.style.filter = ad ? `brightness(${1 - ad * 0.18}) saturate(${1 - ad * 0.1})` : 'none';
      c.style.pointerEvents = ad > 2 ? 'none' : 'auto';
      c.toggleAttribute('data-active', ad === 0);
      c.setAttribute('aria-hidden', String(ad !== 0));
      $$<HTMLAnchorElement>('a', c).forEach((a) => (a.tabIndex = ad === 0 ? 0 : -1));
    });
    dots.forEach((d) => d.setAttribute('aria-current', String(Number(d.dataset.select) === i)));
  };

  let user = false;
  const markUser = () => (user = true);
  const go = (i: number) => select((i + cards.length) % cards.length);

  root.addEventListener('pointerdown', markUser);
  document.querySelector('[data-cf-prev]')?.addEventListener('click', () => (markUser(), go(active - 1)));
  document.querySelector('[data-cf-next]')?.addEventListener('click', () => (markUser(), go(active + 1)));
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

  // Autoplay until the visitor interacts
  let inView = false;
  new IntersectionObserver(([e]) => (inView = e.isIntersecting), { threshold: 0.4 }).observe(root);
  if (!reduce) {
    window.setInterval(() => {
      if (inView && !user && !document.hidden) go(active + 1);
    }, 3800);
  }
  window.addEventListener('resize', () => layout(active));

  // Entrance
  if (!reduce) {
    gsap.from($$('.l2-cf-face', root), {
      y: 140,
      rotateX: -35,
      opacity: 0,
      duration: 1.1,
      stagger: 0.06,
      ease: 'power3.out',
      scrollTrigger: { trigger: root, start: 'top 80%' },
    });
  }

  return { layout };
}

/* ------------------------------------------------------------------ */
/* Shared plan state: hero picker, coverflow, warp, form               */
/* ------------------------------------------------------------------ */
function initPicker() {
  const range = document.getElementById('l2-range') as HTMLInputElement | null;
  const planSelect = document.getElementById('l2-plan') as HTMLSelectElement | null;
  let current = Number(range?.value ?? 0);
  let touched = false;
  const counter = { v: plans[current].speed, price: plans[current].price };
  const picker = document.getElementById('l2-picker');
  let first = true;
  const set = (k: string, v: string) => $$(`[data-bind="${k}"]`).forEach((el) => (el.textContent = v));

  function render(i: number) {
    current = i;
    const p = plans[i];
    $$('[data-tier-scope]').forEach((el) => {
      el.style.setProperty('--tier', p.bg);
      el.style.setProperty('--on', p.on);
    });
    set('name', p.name);
    set('tagline', p.tagline);
    set('daily', '₱' + Math.round(p.price / 30));
    if (picker) {
      picker.style.setProperty('--pct', String(p.speed / 300));
      picker.style.setProperty('--pct-i', String(i / (plans.length - 1)));
      picker.style.setProperty('--flow', (3.4 - (p.speed / 300) * 2.6).toFixed(2) + 's');
    }
    if (reduce) {
      set('speed', String(p.speed));
      set('price', peso(p.price));
    } else {
      gsap.to(counter, {
        v: p.speed,
        price: p.price,
        duration: 0.7,
        ease: 'power3.out',
        overwrite: true,
        onUpdate: () => {
          set('speed', String(Math.round(counter.v)));
          set('price', peso(Math.round(counter.price)));
        },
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
    if (!reduce && !first) {
      gsap.fromTo('#l2-picker .l2-pk-name', { rotateX: -90, opacity: 0, y: -8 }, { rotateX: 0, opacity: 1, y: 0, duration: 0.5, ease: 'back.out(2)', overwrite: true });
      gsap.fromTo('#l2-picker .l2-pk-tag', { opacity: 0, x: -14 }, { opacity: 0.9, x: 0, duration: 0.5, ease: 'power2.out', overwrite: true });
      gsap.fromTo('#l2-picker [data-bind="features"] li', { opacity: 0, y: 12, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.07, ease: 'back.out(2)' });
    }
    first = false;
    if (!reduce) {
      gsap.fromTo('#l2-picker [data-bind="speed"]', { scale: 1.12 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', overwrite: true });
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
      if (dest) dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (target.closest('[data-apply]') && planSelect) planSelect.value = plans[current].id;
  });

  // Load moment: sweep up through every tier, accelerating the light tunnel
  coverflow?.layout(current);
  warp?.set(plans[current].bg, plans[current].speed);
  if (!reduce) {
    const end = current;
    let i = 0;
    render(0);
    const step = () => {
      if (touched) return;
      i += 1;
      if (i > end) return;
      render(i);
      window.setTimeout(step, 170 + i * 30);
    };
    window.setTimeout(step, 900);
  }
}

/* ------------------------------------------------------------------ */
/* Hero entrance                                                       */
/* ------------------------------------------------------------------ */
function initHeroIntro() {
  initRotator();
  if (reduce) return;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.fromTo('.l2-word', { opacity: 0, rotateX: -95, y: 50 }, { opacity: 1, rotateX: 0, y: 0, duration: 1, stagger: 0.07, ease: 'back.out(1.5)' })
    .fromTo('.l2-hero-in', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, '-=0.6')
    .fromTo('#l2-picker', { opacity: 0, rotateY: -35, rotateX: 12, z: -300, x: 80 }, { opacity: 1, rotateY: 0, rotateX: 0, z: 0, x: 0, duration: 1.4, ease: 'expo.out' }, 0.25);
}

/* Cycles "home / family / gamer / student / business" with a 3D roll */
function initRotator() {
  const words = $$('.l2-rot-word');
  if (words.length < 2 || reduce) return;
  let i = 0;
  gsap.set(words.slice(1), { yPercent: 110, opacity: 0 });
  window.setInterval(() => {
    if (document.hidden) return;
    const out = words[i];
    i = (i + 1) % words.length;
    const inn = words[i];
    gsap.to(out, { yPercent: -110, rotateX: 70, opacity: 0, duration: 0.55, ease: 'power3.in' });
    gsap.fromTo(inn, { yPercent: 110, rotateX: -70, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.7)', delay: 0.35 });
  }, 2400);
}

/* ------------------------------------------------------------------ */
/* Pointer tilt for the picker and the benefit tiles                   */
/* ------------------------------------------------------------------ */
function initTilt() {
  if (reduce || !finePointer) return;
  const picker = document.getElementById('l2-picker');
  const hero = document.getElementById('top');
  if (picker && hero) {
    const rx = gsap.quickTo(picker, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(picker, 'rotationY', { duration: 0.8, ease: 'power3' });
    hero.addEventListener('pointermove', (e) => {
      const r = picker.getBoundingClientRect();
      const px = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const py = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      ry(px * 22);
      rx(-py * 16);
      picker.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`);
      picker.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
    hero.addEventListener('pointerleave', () => (rx(0), ry(0)));
  }

  $$('.l2-tilt').forEach((el) => {
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 18);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
    });
    el.addEventListener('pointerleave', () => (rx(0), ry(0)));
  });
}

/* ------------------------------------------------------------------ */
/* Pinned sideways scroll through the use-case panels                  */
/* ------------------------------------------------------------------ */
function initHorizontal() {
  const pin = document.querySelector<HTMLElement>('.l2-hs-pin');
  const track = document.getElementById('l2-hs-track');
  const bar = document.getElementById('l2-hs-progress');
  if (!pin || !track) return;
  const panels = $$('.l2-hs-panel', track);
  const setBar = (p: number) => bar && (bar.style.transform = `scaleX(${0.25 + 0.75 * p})`);

  // Swipe version (phones, reduced motion)
  track.addEventListener(
    'scroll',
    () => {
      const max = track.scrollWidth - track.clientWidth;
      if (max > 0) setBar(track.scrollLeft / max);
    },
    { passive: true },
  );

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
        end: () => '+=' + dist(),
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (self) => setBar(self.progress),
      },
    });
    // Each panel swings in on its own Y axis as it slides past
    panels.forEach((p) => {
      gsap.fromTo(
        p,
        { rotateY: -14, scale: 0.92, opacity: 0.55 },
        {
          rotateY: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 95%', end: 'left 40%', scrub: true },
        },
      );
    });
    return () => track.classList.remove('l2-hs-js');
  });
}

/* ------------------------------------------------------------------ */
/* Scroll reveals                                                      */
/* ------------------------------------------------------------------ */
function initReveals() {
  if (reduce) return;
  $$('.l2-reveal').forEach((el) =>
    gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }),
  );

  gsap.from('.l2-benefit', {
    rotateX: -80,
    y: 90,
    opacity: 0,
    transformOrigin: '50% 100%',
    duration: 1.1,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.l2-benefits', start: 'top 82%' },
  });

  const line = document.getElementById('l2-steps-line');
  if (line)
    gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#l2-steps', start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } });
  gsap.from('.l2-step-num', {
    scale: 0,
    rotate: -180,
    duration: 0.9,
    stagger: 0.18,
    ease: 'back.out(2)',
    scrollTrigger: { trigger: '#l2-steps', start: 'top 75%' },
  });

  gsap.from('#l2-form', { rotateY: 18, x: 80, opacity: 0, transformPerspective: 1200, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '#l2-form', start: 'top 85%' } });

  $$('.l2-streaks').forEach((el) =>
    gsap.fromTo(el, { xPercent: 30 }, { xPercent: -10, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }),
  );

  // Fonts and images change layout; recompute trigger positions once settled
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

function initForm() {
  const form = document.getElementById('l2-form') as HTMLFormElement | null;
  const status = document.getElementById('l2-form-status');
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
          copyBtn.textContent = 'Copied';
        } catch {
          copyBtn.textContent = 'Select the text above to copy';
        }
        setTimeout(() => (copyBtn.textContent = 'Copy details'), 2500);
      };
    }
  });
}

function initChrome() {
  const header = document.getElementById('l2-header');
  const bar = document.getElementById('l2-actionbar');
  const hero = document.getElementById('top');
  const coverage = document.getElementById('availability');
  let pastHero = false;
  let atCoverage = false;

  const update = () => {
    header?.toggleAttribute('data-scrolled', window.scrollY > 24);
    bar?.toggleAttribute('data-show', pastHero && !atCoverage);
  };
  window.addEventListener('scroll', update, { passive: true });
  update();

  if ('IntersectionObserver' in window) {
    if (hero)
      new IntersectionObserver(([e]) => {
        pastHero = !e.isIntersecting;
        update();
      }).observe(hero);
    if (coverage)
      new IntersectionObserver(([e]) => {
        atCoverage = e.isIntersecting;
        update();
      }).observe(coverage);
  }
}
