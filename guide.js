/* Mumbai Creatives — the guide.
   The guy from the logo stands on the header letters, walks off them, jumps to the floor
   and walks you through the page. Three drawn poses (stand / walk / jump) + motion.
   Every trip picks a new way of moving, and fast scrolling makes him jump. */
(() => {
  const wrap = document.getElementById('walker');
  if (!wrap || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const q = s => wrap.querySelector(s);
  const bub = q('.walker-bubble'), shadow = q('.walker-shadow'), air = q('.w-air'), squ = q('.w-squash'), flip = q('.w-flip');
  const logo = document.querySelector('.nav-logo .logo-text');
  if (!logo) return;
  document.body.classList.add('has-guide');

  /* ---------- size ---------- */
  const SPR = { stand: [147, 336], walk: [214, 361], jump: [253, 336] };   // sprite pixels, all drawn at one scale
  const W = () => innerWidth, small = () => innerWidth < 820;
  const H = () => small() ? 64 : 98;                                       // standing height on the floor, px
  const SIT = () => (small() ? 28 : 36) / H();                             // scale while standing on the logo
  const fit = () => {
    const d = H() / 336;
    Object.entries(SPR).forEach(([k, [w, h]]) => { const i = q('.p-' + k); i.style.width = w * d + 'px'; i.style.height = h * d + 'px'; });
    wrap.style.height = H() + 'px';
  };
  fit(); addEventListener('resize', fit);

  /* ---------- how he moves ---------- */
  const STYLES = {                       // stride & bob are fractions of his height
    walk:  { stride: .5,  bob: .05,  tilt: 3.5, lean: 2,  sp: 1 },
    strut: { stride: .42, bob: .085, tilt: 7,   lean: -4, sp: .75 },
    run:   { stride: .72, bob: .06,  tilt: 3,   lean: 11, sp: 1.9 },
    skip:  { stride: .55, bob: .04,  tilt: 4,   lean: 3,  sp: 1.15 },
    moon:  { stride: .5,  bob: 0,    tilt: 1.5, lean: -6, sp: .8, back: 1 },
    leap:  { stride: .5,  bob: .05,  tilt: 3.5, lean: 2,  sp: 1 },
  };
  const TRAVEL = Object.keys(STYLES), FLAIR = ['hop', 'spin', 'flip', 'star', 'twist', 'backflip'];
  const STOPS = [
    { el: '#welcome',  side: 'r', say: ["Press play. I'll wait.", 'Best with the sound on.', 'Worth every second.'] },
    { el: '#about',    side: 'l', say: ['This one never ran.', 'One rule. No exceptions.', 'Every idea passes this test.'] },
    { el: '#services', side: 'r', say: ['Select a service to open it.', 'Five disciplines, one team.', 'The detail is inside each one.'] },
    { el: '#work',     side: 'l', say: ["Walk with me. It's a long wall.", 'This wall scrolls sideways.'], follow: true },
    { el: '#why',      side: 'r', say: ['Bold claims. We back them.', 'Hover the big ones.', 'Make it bigger, she said.'] },
    { el: '#contact',  side: 'l', say: ["Bol na. We're listening.", 'Fill in the blanks.', 'Your brief starts here.'] },
  ];

  const clamp = gsap.utils.clamp, rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr, not) => { let v; do v = arr[Math.random() * arr.length | 0]; while (arr.length > 1 && v === not); return v; };
  const edge = () => Math.max(H() * .55, W() * (small() ? .1 : .06));
  const ground = () => innerHeight - (small() ? 8 : 14);
  const seat = () => { const r = logo.getBoundingClientRect(); return { x: r.left + r.width * .5, y: r.top + r.height * .14, w: r.width }; };
  const pin = () => ScrollTrigger.getAll().find(s => s.pin);
  const GRAV = .56;

  const cur = { x: 0, y: 0, s: SIT() };
  const st = { mode: 'sit', stop: -1, spot: .9, style: 'walk', lastStyle: '', lastFlair: '', pending: null, pose: '',
    v: 0, m: 0, phase: 0, face: 1, f: 1, jy: 0, jv: 0, grounded: true, leaping: false, airT: 0, airLen: 1,
    flair: 'hop', fdir: 1, rot: 0, spin: 1, sq: 1, sqv: 0, cool: 0, sv: 0, t: 0, tl: null };
  ScrollTrigger.create({ onUpdate: s => { st.sv = s.getVelocity(); } });

  /* ---------- talking ---------- */
  let hideT;
  const hush = () => { clearTimeout(hideT); bub.classList.remove('is-on'); };
  const say = lines => { bub.textContent = pick(lines, bub.textContent); bub.classList.add('is-on'); clearTimeout(hideT); hideT = setTimeout(hush, 4200); };

  /* ---------- moves ---------- */
  const squash = (v, kick) => { st.sq = v; st.sqv = kick; };
  function jump(power, flair) {
    st.grounded = false; st.jv = power; st.jy = .01; st.airT = 0; st.airLen = 2 * power / GRAV;
    st.flair = flair; st.lastFlair = flair; st.fdir = flair === 'backflip' ? -1 : (Math.sign(st.f) || 1);
    squash(1.22, .02);
  }
  function go(i) {
    if (i === st.stop) return; st.stop = i; hush(); if (i < 0) return;
    const s = STOPS[i]; st.pending = s.say;
    st.spot = s.side === 'r' ? 1 - rnd(0, .17) : rnd(0, .17);   // a slightly different spot every visit
    st.style = pick(TRAVEL, st.lastStyle); st.lastStyle = st.style;
  }
  const spotX = () => { const a = edge(), b = W() - edge(); return a + (b - a) * st.spot; };
  STOPS.forEach((s, i) => ScrollTrigger.create({ trigger: s.el, start: 'top 55%', end: 'bottom 55%', onEnter: () => go(i), onEnterBack: () => go(i) }));

  // off the logo: stroll along the letters, then jump down to the floor
  function exit() {
    st.mode = 'exit'; if (st.stop < 0) go(0);
    const h = seat(), tx = spotX(), dir = tx > h.x ? 1 : -1, u = { v: 0 };
    let x0, y0;
    st.tl && st.tl.kill();
    st.tl = gsap.timeline()
      .to(cur, { x: h.x + dir * h.w * .4, duration: .8, ease: 'sine.inOut' })
      .add(() => { st.leaping = true; st.flair = 'flip'; st.fdir = dir; x0 = cur.x; y0 = cur.y; squash(1.25, .02); })
      .to(u, { v: 1, duration: 1.05, ease: 'power1.inOut', onUpdate: () => {
        cur.x = x0 + (tx - x0) * u.v;
        cur.y = y0 + (ground() - y0) * Math.pow(u.v, 1.6) - Math.sin(Math.PI * u.v) * 80;
        cur.s = SIT() + (1 - SIT()) * u.v; st.rot = u.v * 360 * dir;
      } })
      .add(() => { st.mode = 'floor'; st.leaping = false; st.rot = 0; st.v = 0; st.grounded = true; st.jy = 0; squash(.66, .03); st.cool = st.t * 60 + 40; });
  }
  // back to the top: one jump home, stand on the letters again
  function home() {
    st.mode = 'return'; hush(); st.stop = -1; st.pending = null;
    const u = { v: 0 }, x0 = cur.x, y0 = cur.y, s0 = cur.s;
    st.tl && st.tl.kill();
    st.tl = gsap.timeline()
      .add(() => { st.leaping = true; st.flair = 'spin'; squash(1.22, .02); })
      .to(u, { v: 1, duration: 1, ease: 'power1.inOut', onUpdate: () => {
        const h = seat(); cur.x = x0 + (h.x - x0) * u.v; cur.y = y0 + (h.y - y0) * u.v - Math.sin(Math.PI * u.v) * 70;
        cur.s = s0 + (SIT() - s0) * u.v; st.spin = Math.cos(u.v * Math.PI * 2);
      } })
      .add(() => { st.leaping = false; st.spin = 1; st.face = 1; squash(.72, .03); st.mode = 'sit'; });
  }

  /* ---------- every frame ---------- */
  const h0 = seat(); cur.x = h0.x; cur.y = h0.y;
  gsap.to(wrap, { opacity: 1, duration: .6, delay: 2.4 });
  gsap.ticker.add(() => {
    const dt = Math.min(gsap.ticker.deltaRatio(60), 3), ez = k => 1 - Math.pow(1 - k, dt);
    st.t += dt / 60; const px = cur.x;
    if (st.mode === 'sit') { const h = seat(); cur.x = h.x; cur.y = h.y; cur.s = SIT(); if (scrollY > 70) exit(); }
    else if (st.mode === 'exit' && !st.leaping) { cur.y = seat().y; }
    else if (st.mode === 'floor') {
      if (scrollY < 26 && st.grounded) home();
      else {
        const s = STOPS[st.stop], p = pin(), a = edge(), b = W() - edge(), sty = STYLES[st.style];
        const tx = s.follow && p ? a + (b - a) * clamp(0, 1, p.progress) : spotX();
        const dx = tx - cur.x, max = Math.max(2.6, W() * .0036) * (s.follow ? 1.3 : sty.sp);
        if (st.grounded) {
          st.v += (clamp(-max, max, dx * .075) - st.v) * ez(.15);
          const fast = Math.abs(st.sv);
          if (st.style === 'leap' && Math.abs(dx) > W() * .3 && !s.follow) {            // one big jump across the room
            const pw = 12.5; jump(pw, pick(['spin', 'flip', 'star'], st.lastFlair)); st.v = dx / (2 * pw / GRAV); st.leaping = true; st.style = 'walk';
          } else if (fast > 480 && st.t * 60 > st.cool) {                               // you scroll, he jumps
            jump(clamp(6, 12, fast / 260), pick(FLAIR, st.lastFlair)); st.cool = st.t * 60 + 34;
          } else if (st.style === 'skip' && Math.abs(dx) > 40 && st.t * 60 > st.cool) { jump(5, 'hop'); st.cool = st.t * 60 + 9; }
        }
        cur.x += st.v * dt; cur.y += (ground() - cur.y) * ez(.2); cur.s += (1 - cur.s) * ez(.15);
        if (!st.grounded) {
          st.jv -= GRAV * dt; st.jy += st.jv * dt; st.airT += dt;
          const k = clamp(0, 1, st.airT / st.airLen), e = k * k * (3 - 2 * k), d = st.fdir;
          st.rot = st.flair === 'flip' || st.flair === 'backflip' ? e * 360 * d
                 : st.flair === 'star' ? Math.sin(Math.PI * k) * 14 * d
                 : st.flair === 'twist' ? Math.sin(Math.PI * 2 * k) * 22 : 0;
          st.spin = st.flair === 'spin' ? Math.cos(e * Math.PI * 2) : 1;
          if (st.jy <= 0) { st.jy = 0; st.grounded = true; st.leaping = false; st.rot = 0; st.spin = 1; squash(.7, .03); }
        }
        if (st.pending && st.grounded && (s.follow || (Math.abs(dx) < 10 && Math.abs(st.v) < .5))) { say(st.pending); st.pending = null; }
      }
    }
    st.sv *= Math.pow(.86, dt);

    // gait comes from distance covered, so feet never skate
    const vx = (cur.x - px) / dt, sty = STYLES[st.style] || STYLES.walk, hp = H() * cur.s;
    const moving = Math.abs(vx) > .3 && st.grounded && !st.leaping && st.mode !== 'sit';
    st.m += ((moving ? 1 : 0) - st.m) * ez(.25);
    st.phase += Math.abs(cur.x - px) / (sty.stride * hp) * Math.PI;
    if (Math.abs(vx) > .3) st.face = Math.sign(vx) * (sty.back && moving && st.mode === 'floor' ? -1 : 1);
    else if (st.mode === 'floor' && st.m < .2) st.face = cur.x > W() / 2 ? -1 : 1;   // turns to face the page
    st.f += (st.face - st.f) * ez(.22);                                              // paper turn

    const pose = (!st.grounded || st.leaping) ? 'jump' : (st.m > .3 ? 'walk' : 'stand');
    if (pose !== st.pose) { st.pose = pose; wrap.dataset.pose = pose; }

    const s = Math.sin(st.phase), talking = bub.classList.contains('is-on');
    let bob = Math.abs(s) * sty.bob * hp * st.m, rot = (s * sty.tilt + sty.lean * Math.sign(st.f || 1)) * st.m, breathe = 1;
    if (pose === 'stand') {
      rot += Math.sin(st.t * 5.4) * 1.6;                                 // nodding to the headphones
      breathe = 1 + Math.sin(st.t * 2.2) * .012;
      if (talking) bob += Math.abs(Math.sin(st.t * 7)) * hp * .03;
    }
    if (pose === 'jump') rot = st.rot;

    st.sqv += (1 - st.sq) * .2 * dt; st.sqv *= Math.pow(.72, dt); st.sq += st.sqv * dt * 4;   // squash & stretch
    const sq = clamp(.6, 1.3, st.sq), sw = 1 / Math.sqrt(sq);
    const sx = pose === 'jump' ? (Math.sign(st.f) || 1) * st.spin : st.f;

    wrap.style.transform = `translate3d(${cur.x.toFixed(2)}px,${(cur.y - H()).toFixed(2)}px,0) scale(${cur.s.toFixed(4)})`;
    air.style.transform = `translate3d(0,${(-(st.jy + bob)).toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg)`;
    squ.style.transform = `scale(${sw.toFixed(4)},${(sq * breathe).toFixed(4)})`;
    flip.style.transform = `scaleX(${(Math.abs(sx) < .04 ? .04 * Math.sign(sx || 1) : sx).toFixed(3)})`;
    const sh = clamp(.3, 1, 1 - st.jy / 220);
    shadow.style.transform = `translateX(-50%) scale(${sh.toFixed(3)})`;
    shadow.style.opacity = st.mode === 'floor' ? sh : 0;
    wrap.classList.toggle('on-left', cur.x < W() / 2);
  });
})();
