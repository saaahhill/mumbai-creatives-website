/* Mumbai Creatives — motion */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const hasGsap = typeof gsap !== 'undefined';

  /* ---------- split text into words ---------- */
  const splitWords = (root, cls, emWhole) => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t.trim()) { f.append(t); return; }
          const s = document.createElement('span'); s.className = cls; s.textContent = t; f.append(s);
        });
        n.replaceWith(f);
      } else if (emWhole && n.tagName === 'EM') n.classList.add(cls);
      else walk(n);
    });
    walk(root);
  };
  $$('[data-words]').forEach(el => splitWords(el, 'hw'));
  $$('#statement .row').forEach(row => splitWords(row, 'w', true));

  /* ---------- today's date in the dateline ---------- */
  const today = $('#today');
  if (today) today.textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  /* ---------- hero: proofs drying on a line ---------- */
  const HANG = [
    { img: 'assets/work-1.jpg', t: 'Branding',       s: 'Identities built to last' },
    { img: 'assets/work-5.jpg', t: 'Social',         s: 'Content people save and share' },
    { img: 'assets/work-4.jpg', t: 'Reels & Film',   s: 'Stories that win the first second' },
    { img: 'assets/work-3.jpg', t: 'Campaigns',      s: 'One idea, every channel' },
    { img: 'assets/work-2.jpg', t: 'Product shoots', s: 'Shot and styled in-house' },
    { img: 'assets/work-8.jpg', t: 'Web & Design',   s: 'Sites that move like this one' },
    { img: 'assets/work-6.jpg', t: 'Content',        s: 'Made for the feed' },
  ];
  const rope = $('#rope'), ropePath = $('#ropePath');
  const small = () => innerWidth < 900;
  const R = { w: 0, cw: 180, gap: 216, sag: 62, top: 22, span: 0, L: 0, off: 0, vel: 0, drag: null, hangs: [] };
  function buildRope() {
    R.w = rope.clientWidth; R.cw = small() ? 142 : 176; R.gap = small() ? 164 : 214;
    R.sag = small() ? 44 : 60; R.top = small() ? 14 : 20; R.span = R.w * .62;
    const need = Math.ceil((R.w + R.gap * 3) / R.gap);
    const n = Math.max(HANG.length, Math.ceil(need / HANG.length) * HANG.length);
    if (R.hangs.length !== n) {
      R.hangs.forEach(h => h.el.remove()); R.hangs = [];
      for (let i = 0; i < n; i++) {
        const d = HANG[i % HANG.length], el = document.createElement('figure');
        el.className = 'hang'; if (i >= HANG.length) el.setAttribute('aria-hidden', 'true');
        el.innerHTML = `<div class="hang-in"><i class="clip"></i><div class="hang-card"><img src="${d.img}" alt="" draggable="false"><figcaption><b>${d.t}</b><span>${d.s}</span></figcaption></div></div>`;
        rope.append(el); R.hangs.push({ el, i, kick: 0, kv: 0 });
      }
    }
    rope.style.setProperty('--cw', R.cw + 'px');
    R.L = n * R.gap;
    let d = ''; for (let x = -R.w * .1; x <= R.w * 1.1; x += 16) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + ropeY(x).toFixed(1);
    ropePath.setAttribute('d', d);
  }
  const ropeY = x => { const u = (x - R.w / 2) / R.span; return R.top + R.sag * (1 - u * u); };
  const ropeA = x => Math.atan(-2 * R.sag * ((x - R.w / 2) / R.span) / R.span) * 57.2958;
  function placeRope(t) {
    R.hangs.forEach(h => {
      const x = ((h.i * R.gap + R.off) % R.L + R.L) % R.L - R.gap * 1.2;
      h.kv += (-h.kick * .06) - h.kv * .08; h.kick += h.kv;                         // little spring, so they swing after a tug
      const sway = Math.sin(t * 1.25 + h.i * 1.9) * 1.8 + h.kick;
      h.el.style.transform = `translate3d(${(x - R.cw / 2).toFixed(1)}px,${ropeY(x).toFixed(1)}px,0) rotate(${(ropeA(x) + sway).toFixed(2)}deg)`;
    });
  }
  buildRope(); placeRope(0);
  window.__mcRope = R;   // flair.js sends a breeze through it
  addEventListener('resize', buildRope);

  /* ---------- services: five small ads ---------- */
  const SERVICES = [
    { name: 'Branding', hook: 'Identities people recognise at a glance.', img: 'assets/work-1.jpg', cap: 'Jewellery campaign poster.',
      desc: 'A brand is what people say about you when you are not in the room. We shape that perception and build the system behind it: naming, identity, colour, typography and tone of voice. The full kundli.',
      list: ['Naming & visual identity', 'Brand strategy & positioning', 'Packaging design', 'Brand guidelines your team will use'],
      steps: [['Discover', 'Research into your market, audience and competitors'], ['Define', 'Three distinct creative routes, each with a clear rationale'], ['Deliver', 'A complete, production-ready asset library']] },
    { name: 'Social Media', hook: 'Content built for the feed, and the group chat.', img: 'assets/work-5.jpg', cap: 'Instagram grid design.',
      desc: 'We plan social like a film release: months of strategy, executed so it feels effortless. The measure of success is simple. Content that people save, share and talk about.',
      list: ['Content strategy & calendars', 'Posts, carousels & grid design', 'Copywriting with a distinct voice', 'Community management & reporting'],
      steps: [['Plan', 'Content pillars, calendar and tone agreed upfront'], ['Produce', 'Designed, written and scheduled by one team'], ['Optimise', 'Monthly reporting with clear actions on what to change']] },
    { name: 'Reels & Film', hook: 'Stories designed to win the first second.', img: 'assets/work-4.jpg', cap: 'Editorial portrait.',
      desc: 'Audiences decide within a second whether to keep watching. We script for that moment, then earn the attention that follows. Scripting, production, editing and grading are all handled in-house.',
      list: ['Concepts & scripts', 'Production at any scale', 'Editing, grading & sound design', 'Trend-led formats, chosen selectively'],
      steps: [['Script', 'The opening line comes first'], ['Shoot', 'Our crew or yours, to the same standard'], ['Edit', 'Cut until every frame earns its place']] },
    { name: 'Campaigns', hook: 'One idea, strong enough for every channel.', img: 'assets/work-3.jpg', cap: 'Magazine cover design.',
      desc: 'A great campaign rests on one idea: big enough for a hoarding on the Sea Link, sharp enough to work as a meme. If it needs a paragraph of explanation, we keep working.',
      list: ['Campaign concepts', 'Key visuals & brand films', 'Launch planning', 'Creator partnerships'],
      steps: [['Concept', 'One line that carries the entire campaign'], ['Craft', 'Photography, design and film produced together'], ['Launch', 'A coordinated roll-out across every channel']] },
    { name: 'Web & Design', hook: 'Websites and decks that move people to act.', img: 'assets/work-2.jpg', cap: 'Product shoot.',
      desc: 'Websites with the motion and polish of this one. Pitch decks that win the room. Design that works as well on an old phone as it does on a studio monitor.',
      list: ['Websites', 'Landing pages', 'Pitch & investor decks', 'Motion graphics'],
      steps: [['Map', 'Structure and user journeys, defined first'], ['Make', 'Design, motion and copy developed together'], ['Launch', 'Tested across devices, then released']] },
  ];
  const svc = $('#svc'), rows = [];
  const refresh = () => { if (hasGsap && window.ScrollTrigger) ScrollTrigger.refresh(); };
  function toggle(i, instant) {
    rows.forEach((r, j) => {
      const open = j === i && !r.li.classList.contains('is-open');
      r.li.classList.toggle('is-open', open);
      r.btn.setAttribute('aria-expanded', open);
      r.more.inert = !open;
      if (open && !instant && hasGsap && !reduce) {
        gsap.fromTo($$('.svc-fig, .svc-copy > *, .svc-list li, .svc-steps > *', r.li), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .035, delay: .18, ease: 'power3.out', overwrite: true });
        gsap.fromTo($('.svc-frame', r.li), { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 1.1, delay: .2, ease: 'power3.inOut', clearProps: 'clipPath' });
      }
    });
    if (!instant) setTimeout(refresh, 720);   // page height changed: tell the scroll triggers below
  }
  SERVICES.forEach((s, i) => {
    const li = document.createElement('li'); li.className = 'svc-row';
    li.innerHTML = `<button class="svc-top" type="button" aria-expanded="false" aria-controls="svc-${i}"><span class="svc-no">0${i + 1}</span><span class="svc-name">${s.name}</span><span class="svc-hook">${s.hook}</span><span class="svc-plus" aria-hidden="true">+</span></button>
      <div class="svc-more" id="svc-${i}"><div class="svc-in"><div class="svc-body">
        <figure class="svc-fig"><div class="svc-frame"><img src="${s.img}" alt="" loading="lazy"></div><figcaption class="cap"><b>${s.name}</b>${s.cap}</figcaption></figure>
        <div class="svc-copy"><p class="dropcap">${s.desc}</p><ul class="svc-list">${s.list.map(l => `<li>${l}</li>`).join('')}</ul></div>
        <div class="svc-steps"><h4>How it goes down</h4>${s.steps.map((st, k) => `<div><span>0${k + 1}</span><p><b>${st[0]}</b><em>${st[1]}</em></p></div>`).join('')}</div>
      </div></div></div>`;
    svc.append(li);
    const r = { li, btn: $('.svc-top', li), more: $('.svc-more', li) }; r.more.inert = true; rows.push(r);
    r.btn.addEventListener('click', () => toggle(i));
  });
  toggle(0, true);

  /* ---------- form (demo: not wired to a backend) ---------- */
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, msg = $('#formMsg');
    if (!f.elements.name.value.trim() || !/^\S+@\S+\.\S+$/.test(f.elements.email.value)) { msg.textContent = 'Please add your name and a valid email address.'; return; }
    msg.textContent = 'Thank you. (Note: this form is not yet connected to an inbox, so nothing was sent.)';
    f.reset();
  });

  /* ---------- welcome video ---------- */
  (() => {
    const tv = $('#tv'), vid = $('#tvVideo'); if (!tv || !vid) return;
    const hit = $('.tv-frame', tv), snd = $('#tvSound'), time = $('#tvTime'), prog = $('#tvProg');
    let userPaused = false;
    const two = n => String(Math.floor(n)).padStart(2, '0');
    const sync = () => { const on = !vid.paused && tv.classList.contains('is-live'); tv.classList.toggle('is-playing', on); snd.textContent = vid.muted ? 'Sound off' : 'Sound on'; };
    vid.addEventListener('timeupdate', () => { time.textContent = two(vid.currentTime / 60) + ':' + two(vid.currentTime % 60); if (vid.duration) prog.style.transform = `scaleX(${vid.currentTime / vid.duration})`; });
    ['play', 'pause', 'volumechange'].forEach(e => vid.addEventListener(e, sync));
    hit.addEventListener('click', () => {
      if (!tv.classList.contains('is-live')) { tv.classList.add('is-live'); vid.muted = false; vid.currentTime = 0; userPaused = false; vid.play().catch(() => {}); }
      else if (vid.paused) { userPaused = false; vid.play().catch(() => {}); }
      else { userPaused = true; vid.pause(); }
      sync();
    });
    snd.addEventListener('click', () => { vid.muted = !vid.muted; sync(); });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused && !reduce) vid.play().catch(() => {}); else if (!e.isIntersecting) vid.pause();
    }, { threshold: .25 }).observe(tv);
  })();

  /* ---------- no GSAP? show everything, stop here ---------- */
  if (!hasGsap) { $('#loader').remove(); document.body.classList.remove('is-loading'); $$('.statement .w').forEach(w => w.style.opacity = 1); return; }
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ force3D: true });
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !reduce) {
    lenis = new Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  /* ---------- mobile menu: opens as a circle from the button (after Zajno) ---------- */
  const menu = $('#menu'), menuBtn = $('#menuBtn'), menuLabel = $('#menuLabel');
  let menuOpen = false, menuTl = null;
  function setMenu(open) {
    if (open === menuOpen) return; menuOpen = open;
    const r = menuBtn.getBoundingClientRect(), at = `${Math.round(r.left + r.width / 2)}px ${Math.round(r.top + r.height / 2)}px`;
    menuBtn.setAttribute('aria-expanded', open); menuLabel.textContent = open ? 'Close' : 'Menu';
    document.body.classList.toggle('menu-open', open);
    menu.inert = !open; menu.setAttribute('aria-hidden', !open);
    menuTl && menuTl.kill();
    if (open) {
      lenis && lenis.stop();
      menu.classList.add('is-on');
      if (reduce) { menu.style.clipPath = 'none'; return; }
      menuTl = gsap.timeline()
        .fromTo(menu, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: .85, ease: 'power3.inOut' })
        .fromTo($$('.menu-links span, .menu-links small', menu), { yPercent: 115 }, { yPercent: 0, duration: .75, stagger: .045, ease: 'power4.out' }, .28)
        .fromTo($$('.menu-foot > *', menu), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .08, ease: 'power3.out' }, .55);
    } else {
      lenis && lenis.start();
      if (reduce) { menu.classList.remove('is-on'); return; }
      menuTl = gsap.timeline({ onComplete: () => menu.classList.remove('is-on') })
        .to(menu, { clipPath: `circle(0% at ${at})`, duration: .6, ease: 'power3.inOut' });
    }
  }
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));   // runs before the scroll-to below
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 900) setMenu(false); });

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) { e.preventDefault(); return; }
    const t = $(id); if (!t) return; e.preventDefault();
    const off = small() ? -64 : 0;   // phones keep the bar on screen, so don't land under it
    lenis ? lenis.scrollTo(t, { duration: 1.4, offset: off }) : scrollTo({ top: t.getBoundingClientRect().top + scrollY + off, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- magnetic buttons ---------- */
  if (!touch) {
    $$('.magnetic').forEach(m => {
      m.addEventListener('mousemove', e => { const r = m.getBoundingClientRect(); gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .3, duration: .4 }); });
      m.addEventListener('mouseleave', () => gsap.to(m, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
    });
  }

  /* ---------- rope: drift, drag, tug ---------- */
  let ropeVis = true;
  new IntersectionObserver(([e]) => ropeVis = e.isIntersecting).observe(rope);
  rope.addEventListener('pointerdown', e => { R.drag = { x: e.clientX, last: e.clientX, t: performance.now() }; rope.classList.add('is-drag'); rope.setPointerCapture(e.pointerId); });
  rope.addEventListener('pointermove', e => {
    if (!R.drag) return;
    const dx = e.clientX - R.drag.last; R.drag.last = e.clientX; R.off += dx; R.vel = dx * .6;
    R.hangs.forEach(h => h.kv -= dx * .02);
  });
  const endDrag = () => { if (!R.drag) return; R.drag = null; rope.classList.remove('is-drag'); };
  rope.addEventListener('pointerup', endDrag); rope.addEventListener('pointercancel', endDrag);
  rope.addEventListener('pointerover', e => { const f = e.target.closest('.hang'); if (f) { const h = R.hangs.find(k => k.el === f); if (h) h.kv += (Math.random() < .5 ? -1 : 1) * .9; } });
  ScrollTrigger.create({ onUpdate: s => { const v = s.getVelocity(); R.vel += v / 900; R.hangs.forEach(h => h.kv += v / 9000); } });
  let ropeT = 0;
  gsap.ticker.add(() => {
    const dt = Math.min(gsap.ticker.deltaRatio(60), 3); ropeT += dt / 60;
    if (!R.drag) { R.off += (reduce ? 0 : .45 + R.vel) * dt; R.vel *= Math.pow(.93, dt); }
    if (ropeVis) placeRope(ropeT);
  });

  /* ---------- hero: the headline gets edited in blue pencil ---------- */
  const h1 = $('.hero-title'), cut = $('.cut', h1), ins = $('.ins', h1);
  function editHeadline() {
    ins.style.display = 'inline-block';
    const w = ins.offsetWidth;
    gsap.set(ins, { width: 0, opacity: 0 });
    gsap.timeline({ onComplete: () => { h1.classList.remove('is-editing'); ins.style.display = ''; gsap.set([ins, cut], { clearProps: 'all' }); } })
      .to(cut, { '--st': 1, duration: .45, ease: 'power2.inOut' })                                   // strike it out
      .to(cut, { width: 0, opacity: 0, duration: .5, ease: 'power3.inOut' }, '+=.28')               // ...and it's gone
      .to(ins, { width: w, opacity: 1, duration: .5, ease: 'power3.inOut' }, '<')
      .fromTo(ins, { yPercent: -34, rotate: -9 }, { yPercent: 0, rotate: 0, duration: .8, ease: 'back.out(2.6)' }, '<.05');
  }

  /* ---------- hero intro ---------- */
  const heroWords = $$('.hero-title .hw, .hero-title .edit');
  if (!reduce) h1.classList.add('is-editing');
  gsap.set(heroWords, { yPercent: 70, opacity: 0, rotate: 3 });
  gsap.set('.dateline', { opacity: 0, y: -8 });
  gsap.set('.hero .hi', { '--hi': '0%' });
  gsap.set('.hero-side > *', { y: 24, opacity: 0 });
  gsap.set('.hang-in', { y: -560, rotate: () => gsap.utils.random(-30, 30) });
  gsap.set('#ropePath', { strokeDasharray: 4000, strokeDashoffset: 4000 });
  gsap.set('.logos', { opacity: 0 });
  gsap.set('.nav', { yPercent: -120 });
  const intro = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' }, onComplete: () => ScrollTrigger.refresh() })
    .to('.nav', { yPercent: 0, duration: .9 }, 0)
    .to('.dateline', { y: 0, opacity: 1, duration: .7 }, .05)
    .to(heroWords, { yPercent: 0, opacity: 1, rotate: 0, duration: .9, stagger: .05 }, .12)
    .to('.hero .hi', { '--hi': '100%', duration: .7, ease: 'power2.inOut' }, .75)
    .to('.hero-side > *', { y: 0, opacity: 1, duration: .8, stagger: .1 }, .6)
    .to('#ropePath', { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, .55)
    .to('.hang-in', { y: 0, rotate: 0, duration: 1.5, stagger: { each: .07, from: 'center' }, ease: 'elastic.out(1,.55)' }, .85)
    .to('.logos', { opacity: 1, duration: 1 }, 1.4)
    .add(() => { if (!reduce) editHeadline(); }, 1.55);

  /* ---------- loader orbit: a row of proofs folds into a spinning ring (after Jitter's "Orbit") ---------- */
  const orbitImgs = $$('#orbit img');
  const O = { p: 0, rot: 0, spin: 0, r: 1 };
  const tickOrbit = () => {
    const n = orbitImgs.length, iw = orbitImgs[0].offsetWidth;
    const R = Math.min(innerWidth * (small() ? .43 : .3), innerHeight * .36) * O.r;
    const Rx = Math.max(R, ($('.loader-row').offsetWidth / 2 + iw * .9) * O.r);   // an ellipse wide enough to clear the words
    const gap = Math.min(iw * 1.14, (innerWidth - 32) / n), rowY = small() ? 150 : Math.max(110, innerHeight * .17);
    O.rot += .0042 * O.spin * Math.min(gsap.ticker.deltaRatio(60), 3);
    orbitImgs.forEach((img, i) => {
      const a = i / n * Math.PI * 2 + O.rot - Math.PI / 2;
      const rx = (i - (n - 1) / 2) * gap, cx = Math.cos(a) * Rx, cy = Math.sin(a) * R;
      img.style.transform = `translate3d(${(rx + (cx - rx) * O.p).toFixed(1)}px,${(rowY + (cy - rowY) * O.p).toFixed(1)}px,0) rotate(${((i % 2 ? 3 : -3) * (1 - O.p)).toFixed(2)}deg)`;
    });
  };

  /* ---------- loader ---------- */
  const st = { v: 0 }, bar = $('.loader-bar');
  const ready = Promise.all([document.fonts ? document.fonts.ready : 0, new Promise(r => { const i = $('.nav-logo img'); i.complete ? r() : (i.onload = i.onerror = r); })]);
  const start = () => {
    document.body.classList.remove('is-loading');
    gsap.to(O, { r: 2.1, duration: 1, ease: 'power3.in' });
    gsap.to(orbitImgs, { opacity: 0, duration: .5, delay: .35, stagger: .02 });
    gsap.timeline()
      .to('.loader-row > *, .loader-note', { yPercent: -140, opacity: 0, duration: .5, stagger: .05, ease: 'power3.in' })
      .to('#loader', { clipPath: 'polygon(0 0,100% 0,100% 0,0 0)', duration: .9, ease: 'expo.inOut' }, '-=.15')
      .add(() => { intro.play(); lenis && lenis.start(); }, '-=.55')
      .set('#loader', { display: 'none' })
      .add(() => gsap.ticker.remove(tickOrbit));
  };
  gsap.set('#loader', { clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)' });
  if (!reduce && orbitImgs.length) {
    gsap.ticker.add(tickOrbit);
    gsap.timeline()
      .to(orbitImgs, { opacity: 1, duration: .3, stagger: .05, ease: 'power2.out' }, .05)
      .to(O, { p: 1, duration: 1, ease: 'power3.inOut' }, .55)
      .to(O, { spin: 1, duration: 1, ease: 'power2.in' }, .7);
  }
  if (reduce) { $('#loader').style.display = 'none'; document.body.classList.remove('is-loading'); intro.progress(1); }
  else gsap.to(st, { v: 100, duration: 2, ease: 'power2.inOut',
    onUpdate: () => { $('#loaderNum').textContent = Math.round(st.v); gsap.set('#loaderFill', { scaleX: st.v / 100 }); gsap.set('#loaderDot', { x: (bar.clientWidth - 6) * st.v / 100 - $('#loaderDot').offsetWidth * st.v / 100 }); },
    onComplete: () => ready.then(start) });

  /* ---------- marquees (react to scroll speed) ---------- */
  function marquee(el, speed) {
    const half = () => el.scrollWidth / 2; let x = 0, vel = 0, dir = 1;
    ScrollTrigger.create({ onUpdate: s => { vel = s.getVelocity() / 260; if (vel) dir = vel > 0 ? 1 : -1; } });
    gsap.ticker.add(() => { vel *= .92; x -= (speed * dir) + vel; const hw = half(); if (x <= -hw) x += hw; if (x > 0) x -= hw; el.style.transform = `translate3d(${x}px,0,0)`; });
  }
  if (!reduce) { marquee($('#strip'), 1.6); marquee($('#logos'), .5); }

  /* ---------- nav hide/show ---------- */
  ScrollTrigger.create({ start: 80, end: 'max', onUpdate: s => { $('#nav').classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 400); $('#nav').classList.toggle('is-solid', s.scroll() > 80); }, onLeaveBack: () => $('#nav').classList.remove('is-solid', 'is-hidden') });

  if (reduce) { $$('.statement .w').forEach(w => w.style.opacity = 1); return; }

  /* ---------- hero scroll-out ---------- */
  gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero-title', { yPercent: -22, ease: 'none' }, 0)
    .to('.hero-side, .dateline', { yPercent: -50, opacity: 0, ease: 'none' }, 0)
    .to('#rope', { yPercent: -12, ease: 'none' }, 0);

  /* ---------- progress bar ---------- */
  gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  /* ---------- section heads: words rise, the highlighter swipes ---------- */
  $$('.head').forEach(h => {
    const words = $$('.h2 .hw', h), em = $('.h2 em', h), sub = $('.head-sub', h);
    const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 82%' } });
    if (words.length) tl.from(words, { yPercent: 80, opacity: 0, rotate: 4, duration: .85, stagger: .07, ease: 'power4.out' });
    if (em) tl.fromTo(em, { '--hi': '0%' }, { '--hi': '100%', duration: .7, ease: 'power2.inOut' }, '-=.4');
    if (sub) tl.from(sub, { y: 18, opacity: 0, duration: .6, ease: 'power3.out' }, '-=.5');
  });
  /* ---------- blue-pencil notes write themselves in ---------- */
  $$('.lesson').forEach(l => {
    const hero = !!l.closest('.hero');
    const tl = gsap.timeline(hero ? { paused: true } : { scrollTrigger: { trigger: l, start: 'top 90%' } });
    tl.from($('b', l), { opacity: 0, x: -10, duration: .4, ease: 'power2.out' })
      .fromTo($('span', l), { clipPath: 'inset(-12% 100% -12% 0)' }, { clipPath: 'inset(-12% 0% -12% 0)', duration: 1.2, ease: 'power1.inOut' }, .1);
    if (hero) intro.add(() => tl.play(), 1.1);
  });

  /* ---------- the film ---------- */
  // circle-mask reveal (after Zajno's masking principle)
  gsap.fromTo('.tv-screen', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 1.4, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '#tv', start: 'top 78%' } });
  gsap.fromTo('#tv', { scale: .88, rotate: -2.5, yPercent: 8 }, { scale: 1, rotate: 0, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '#tv', start: 'top bottom', end: 'center 62%', scrub: true } });
  gsap.from('.tv .cap', { y: 14, opacity: 0, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: '.tv-bar', start: 'top 92%' } });

  /* ---------- about: statement, then the rejected ad ---------- */
  gsap.to('#statement .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#statement', start: 'top 82%', end: 'bottom 55%', scrub: true } });
  $$('#statement .row').forEach((r, i) => gsap.from(r, { x: (i % 2 ? 1 : -1) * (small() ? 24 : 70), ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'top 50%', scrub: true } }));
  gsap.from('#ad', { y: 90, rotate: 1.6, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '#ad', start: 'top 88%' } });
  gsap.timeline({ scrollTrigger: { trigger: '.ad-stage', start: 'center 68%' } })
    .from('#adPic', { y: -60, rotate: -16, opacity: 0, duration: .9, ease: 'back.out(1.5)' })
    .fromTo('#stamp', { scale: 3.4, opacity: 0, rotate: -34 }, { scale: 1, opacity: .92, rotate: -14, duration: .26, ease: 'power4.in' }, '+=.3')   // thump
    .to('.ad-stage', { keyframes: { x: [0, -8, 6, -4, 2, 0], y: [0, 5, -3, 2, 0, 0] }, duration: .42, ease: 'none' })
    .from('.ad-head', { yPercent: 40, opacity: 0, duration: .7, ease: 'power4.out' }, '-=.3')
    .from('.ad-cols p', { y: 22, opacity: 0, duration: .6, stagger: .06, ease: 'power3.out' }, '-=.45')
    .from('.ad-foot', { opacity: 0, duration: .6 }, '-=.3');

  /* ---------- services ---------- */
  gsap.from('.svc-row', { y: 44, opacity: 0, duration: .75, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '#svc', start: 'top 84%' } });

  /* ---------- gallery: pinned 3D room ---------- */
  const track = $('#track'), figs = $$('figure', track);
  const bend = () => figs.forEach(f => {
    const r = f.getBoundingClientRect(), d = gsap.utils.clamp(-1.5, 1.5, (r.left + r.width / 2 - innerWidth / 2) / (innerWidth / 2));
    gsap.set(f, { transformPerspective: 900, rotationY: -d * (small() ? 24 : 40), scale: 1 + Math.abs(d) * (small() ? .07 : .16) });
  });
  gsap.from('.room-wall', { scaleY: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '#work', start: 'top 70%' } });
  gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: 'none',
    scrollTrigger: { trigger: '#work', pin: '.gallery-pin', start: 'top top', end: () => '+=' + (track.scrollWidth - innerWidth), scrub: true, invalidateOnRefresh: true, onUpdate: bend, onRefresh: bend } });
  bend();

  /* ---------- dividers draw in, led by a dot (after Zajno) ---------- */
  [['.welcome', 1], ['.svc', 2], ['.gallery', 1], ['.why-rows', 2], ['.footer-row', 1]].forEach(([sel, b]) => {
    const host = $(sel); if (!host) return;
    const rule = document.createElement(host.tagName === 'OL' ? 'li' : 'span');
    rule.className = 'rule'; rule.setAttribute('aria-hidden', 'true'); rule.style.setProperty('--b', b + 'px'); rule.innerHTML = '<i></i>';
    host.classList.add('has-rule'); host.prepend(rule);
    const dot = $('i', rule);
    gsap.timeline({ scrollTrigger: { trigger: host, start: 'top 90%' } })
      .fromTo(rule, { clipPath: 'inset(-8px 100% -8px 0)' }, { clipPath: 'inset(-8px 0% -8px 0)', duration: 1.3, ease: 'power3.inOut' })
      .fromTo(dot, { x: 0, scale: 0 }, { scale: 1, duration: .25, ease: 'back.out(3)' }, 0)
      .to(dot, { x: () => rule.offsetWidth, duration: 1.3, ease: 'power3.inOut' }, 0)
      .to(dot, { scale: 0, duration: .35, ease: 'power2.in' }, '>-.05');
  });

  /* ---------- why: big, bigger, biggest ---------- */
  if (touch) $$('.why-row').forEach(r => ScrollTrigger.create({ trigger: r, start: 'top 70%', onEnter: () => r.classList.add('is-in') }));   // no hover on phones: rings draw on scroll
  $$('.why-row').forEach(r => {
    gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 92%', end: 'top 48%', scrub: .5 } })
      .from($$('.grow > *', r), { yPercent: 14, opacity: 0, scale: .55, stagger: .28, ease: 'back.out(1.7)' })
      .from($('p', r), { opacity: 0, x: 24, ease: 'none' }, '-=.3');
  });

  /* ---------- contact: the coupon ---------- */
  const coupon = $('.coupon'), snip = $('#snip');
  // the lime opens up as a circle (after Zajno's masking principle)
  gsap.fromTo('.contact', { clipPath: 'circle(14% at 50% 36%)' }, { clipPath: 'circle(120% at 50% 36%)', ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 20%', scrub: true } });
  gsap.from(coupon, { yPercent: 12, rotate: 3, scale: .93, ease: 'none', scrollTrigger: { trigger: coupon, start: 'top bottom', end: 'top 40%', scrub: true } });
  gsap.from('.contact-title span', { yPercent: 80, opacity: 0, duration: .8, stagger: .1, ease: 'power4.out', scrollTrigger: { trigger: '.contact-title', start: 'top 80%' } });
  gsap.fromTo('.contact-title em', { '--hi': '0%' }, { '--hi': '100%', duration: .7, ease: 'power2.inOut', scrollTrigger: { trigger: '.contact-title', start: 'top 62%' } });
  gsap.from('.madlib > *, .coupon-fine', { y: 26, opacity: 0, duration: .6, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.madlib', start: 'top 88%' } });
  // scissors work their way round the dotted line
  const box = { w: 0, h: 0 }, M = 10;
  const measure = () => { box.w = coupon.clientWidth - M * 2; box.h = coupon.clientHeight - M * 2; };
  measure(); new ResizeObserver(measure).observe(coupon);
  let sp = 0, cVis = false;
  new IntersectionObserver(([e]) => cVis = e.isIntersecting).observe(coupon);
  gsap.ticker.add(() => {
    if (!cVis) return;
    const { w, h } = box, P = 2 * (w + h); if (P <= 0) return;
    sp = (sp + 1.15 * Math.min(gsap.ticker.deltaRatio(60), 3)) % P;
    let d = sp, x, y, a;
    if (d < w) { x = d; y = 0; a = 0; }
    else if ((d -= w) < h) { x = w; y = d; a = 90; }
    else if ((d -= h) < w) { x = w - d; y = h; a = 180; }
    else { d -= w; x = 0; y = h - d; a = 270; }
    snip.style.transform = `translate3d(${(M + x).toFixed(1)}px,${(M + y).toFixed(1)}px,0) rotate(${a}deg)`;
  });

  /* ---------- footer ---------- */
  gsap.from('.footer-big', { yPercent: 50, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.from('.bars i', { scaleX: 0, transformOrigin: '0 50%', duration: .5, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.footer', start: 'top 92%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
