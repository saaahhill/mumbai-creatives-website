/* Mumbai Creatives — small touches.
   Blue-pencil marks that draw themselves in, words that lift near the cursor,
   button shine, a little tilt on the pictures, a breeze through the proofs, and headings that lean with scroll speed. */
(() => {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const touch = matchMedia('(hover: none)').matches;
  const rnd = gsap.utils.random, clamp = gsap.utils.clamp;
  const LIME = '#b5e33b', LIMED = '#86b818', COBALT = '#0047ab', PAPER = '#fffdf6';

  // after the loader has gone
  const whenReady = (fn, wait = 1100) => {
    if (!document.body.classList.contains('is-loading')) return setTimeout(fn, wait);
    const mo = new MutationObserver(() => { if (!document.body.classList.contains('is-loading')) { mo.disconnect(); setTimeout(fn, wait); } });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  };

  /* ---------- pencil marks ---------- */
  const SHAPES = {
    spark: { vb: '0 0 40 40', d: 'M20 2C22 14 26 18 38 20C26 22 22 26 20 38C18 26 14 22 2 20C14 18 18 14 20 2Z', fill: true },
    squig: { vb: '0 0 96 40', d: 'M3 20C13 2 23 38 33 20S53 2 63 20S83 38 93 20' },
    loop:  { vb: '0 0 92 44', d: 'M4 32C20 32 30 6 44 12C58 18 40 40 30 30C20 20 60 20 88 28' },
    under: { vb: '0 0 160 24', d: 'M4 15C44 6 96 6 156 10C116 13 66 16 34 21' },
    ring:  { vb: '0 0 124 64', d: 'M64 8C22 6 4 24 8 38C14 58 98 60 114 38C126 20 96 4 50 12' },
    tick:  { vb: '0 0 60 50', d: 'M5 28L22 44C30 24 42 12 56 5' },
  };
  const svg = (k, color, extra = '') => {
    const s = SHAPES[k];
    const paint = s.fill ? `fill="${color}" stroke="#111110" stroke-width="2"` : `stroke="${color}" stroke-width="3.4" pathLength="1"`;
    return `<svg viewBox="${s.vb}" fill="none" ${extra}><path d="${s.d}" ${paint} stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  };
  const SPOTS = [
    { in: '#hero',     k: 'spark', c: LIME,   css: 'right:5%;top:128px;width:40px', sp: -.25 },
    { in: '#hero',     k: 'spark', c: COBALT, css: 'left:47%;top:150px;width:20px', sp: -.4, dsk: 1 },
    { in: '#welcome',  k: 'spark', c: LIME,   css: 'left:3%;bottom:16%;width:38px', sp: -.3, dsk: 1 },
    { in: '#welcome',  k: 'squig', c: COBALT, css: 'left:12%;bottom:9%;width:84px', sp: -.18, dsk: 1 },
    { in: '#about',    k: 'loop',  c: COBALT, css: 'right:5%;top:9%;width:104px', sp: -.3, dsk: 1 },
    { in: '#about',    k: 'spark', c: LIME,   css: 'left:2%;top:46%;width:34px', sp: -.4 },
    { in: '#ad',       k: 'tick',  c: COBALT, css: 'right:7%;top:9%;width:54px', sp: 0 },
    { in: '#services', k: 'spark', c: LIME,   css: 'right:8%;top:84px;width:40px', sp: -.3 },
    { in: '#services', k: 'squig', c: COBALT, css: 'right:15%;top:150px;width:84px', sp: -.18, dsk: 1 },
    { in: '#why',      k: 'spark', c: LIME,   css: 'right:6%;top:70px;width:40px', sp: -.3 },
    { in: '#contact',  k: 'spark', c: PAPER,  css: 'right:6%;top:34px;width:34px', sp: -.3 },
    { in: '#contact',  k: 'spark', c: COBALT, css: 'left:5%;bottom:60px;width:24px', sp: -.4, dsk: 1 },
    { in: '.footer',   k: 'spark', c: LIME,   css: 'right:5%;top:16px;width:36px', sp: -.2 },
  ];
  const doodles = [];
  SPOTS.forEach(s => {
    const host = $(s.in); if (!host) return;
    const el = document.createElement('div');
    el.className = 'doodle' + (s.dsk ? ' dsk' : ''); el.setAttribute('aria-hidden', 'true');
    el.style.cssText = s.css; el.innerHTML = svg(s.k, s.c);
    host.append(el); doodles.push({ el, s, fill: SHAPES[s.k].fill, hero: s.in === '#hero' });
  });

  // scribble under the hero line
  const sub = $('.hero-sub');
  const MARK = 'need to be noticed';
  if (sub && sub.textContent.includes(MARK)) {
    sub.innerHTML = sub.innerHTML.replace(MARK, `<span class="scrib">${MARK}${svg('under', LIMED, 'preserveAspectRatio="none"')}</span>`);
  }
  // hand-drawn ring around each superlative, drawn on hover
  $$('.grow strong').forEach(st => st.insertAdjacentHTML('beforeend', svg('ring', COBALT, 'class="ring" preserveAspectRatio="none" aria-hidden="true"')));

  function drawIn(d, delay = 0) {
    const path = $('path', d.el), tl = gsap.timeline({ delay });
    if (d.fill) tl.fromTo(d.el.firstElementChild, { scale: 0, rotate: -120 }, { scale: 1, rotate: 0, duration: .9, ease: 'back.out(2.4)' }, 0);
    else tl.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0);
    tl.add(() => idle(d));
  }
  function idle(d) {
    const inner = d.el.firstElementChild;
    if (d.fill) gsap.to(inner, { scale: .78, rotate: rnd(-25, 25), duration: rnd(1.6, 2.6), yoyo: true, repeat: -1, ease: 'sine.inOut' });   // twinkle
    else gsap.to(d.el, { y: '+=7', rotate: rnd(-4, 4), duration: rnd(2.6, 3.8), yoyo: true, repeat: -1, ease: 'sine.inOut' });         // drift
  }
  doodles.forEach(d => {
    if (d.fill) gsap.set(d.el.firstElementChild, { scale: 0 }); else gsap.set($('path', d.el), { strokeDashoffset: 1 });
    if (!d.hero) {
      ScrollTrigger.create({ trigger: d.el, start: 'top 88%', once: true, onEnter: () => drawIn(d, d.s.k === 'tick' ? 1.6 : 0) });
      if (d.s.sp) gsap.to(d.el, { yPercent: d.s.sp * 240, ease: 'none', scrollTrigger: { trigger: d.el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  });
  whenReady(() => {
    doodles.filter(d => d.hero).forEach((d, i) => drawIn(d, i * .12));
    const u = $('.scrib path'); if (u) gsap.fromTo(u, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .9, delay: .5, ease: 'power2.inOut' });
    // the note above the proofs: written in, then its arrow
    const note = $('.rope-note');
    if (note) gsap.timeline({ delay: 1.3 })
      .fromTo(note, { clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0% -20% 0)', duration: 1, ease: 'power1.inOut' })
      .fromTo($('path', note), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6, ease: 'power2.inOut' }, '-=.35')
      .to($('svg', note), { x: 6, duration: .7, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });
  gsap.set('.rope-note', { clipPath: 'inset(-20% 100% -20% 0)' });

  /* ---------- words lift near the cursor (hero + footer) ---------- */
  const foot = $('.footer-big');
  if (foot) foot.innerHTML = [...foot.textContent].map(ch => ch === ' ' ? '<span class="sp"> </span>' : `<span class="ch">${ch}</span>`).join('');
  if (!touch) whenReady(() => {
    const groups = [[$$('.hero-title .hw'), 230, .07, 3], [$$('.footer-big .ch'), 150, .12, 8]].map(([list, reach, lift, tilt]) => ({ reach, lift, tilt,
      items: list.map(c => ({ c, y: gsap.quickTo(c, 'y', { duration: .55, ease: 'power3' }), r: gsap.quickTo(c, 'rotation', { duration: .55, ease: 'power3' }) })) }));
    let raf = 0, mx = 0, my = 0;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        groups.forEach(g => g.items.forEach(o => {
          const b = o.c.getBoundingClientRect();
          if (b.bottom < -200 || b.top > innerHeight + 200) return;
          const dx = mx - (b.left + b.width / 2), dy = my - (b.top + b.height / 2), k = Math.max(0, 1 - Math.hypot(dx, dy) / g.reach);
          o.y(-k * b.height * g.lift); o.r(k * clamp(-g.tilt, g.tilt, -dx / 14));
        }));
      });
    }, { passive: true });
  }, 3600);

  /* ---------- nav links roll on hover ---------- */
  $$('.nav-links a, .nav-ghost, .footer-row nav a').forEach(a => {
    const t = a.textContent.trim();
    a.innerHTML = `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
  });

  /* ---------- pictures tilt toward the cursor ---------- */
  if (!touch) $$('.tv-frame, #adPic').forEach(el => {
    const strength = 6;
    gsap.set(el, { transformPerspective: 1000 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(el, 'rotationY', { duration: .6, ease: 'power3' });
    el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); rx(-((e.clientY - b.top) / b.height - .5) * strength); ry(((e.clientX - b.left) / b.width - .5) * strength * 1.3); });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  /* ---------- big headings lean with scroll speed ---------- */
  const leaners = $$('.h2, .statement, .ad-head, .contact-title, .footer-big').map(el => gsap.quickSetter(el, 'skewY', 'deg'));
  let lean = 0, want = 0;
  ScrollTrigger.create({ onUpdate: s => { want = clamp(-1.8, 1.8, s.getVelocity() / -520); } });
  gsap.ticker.add(() => {
    want *= .9; const n = lean + (want - lean) * .12;
    if (Math.abs(n - lean) > .002 || Math.abs(n) > .002) { lean = Math.abs(n) < .002 ? 0 : n; leaners.forEach(set => set(lean)); }
  });

  /* ---------- a breeze through the proofs ---------- */
  const R = window.__mcRope;
  if (R) {
    let heroIn = true;
    new IntersectionObserver(([e]) => heroIn = e.isIntersecting).observe($('#hero'));
    whenReady(() => setInterval(() => {
      if (!heroIn || document.hidden) return;
      R.hangs.slice().sort((a, b) => a.el.getBoundingClientRect().left - b.el.getBoundingClientRect().left)
        .forEach((h, i) => setTimeout(() => { h.kv += rnd(.55, .9); }, i * 70));
    }, 6500), 3000);
  }
})();
