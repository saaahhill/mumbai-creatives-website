// Mumbai Creatives • distances in the drawing are measured from the floor.
(() => {
  const root = document.querySelector('.guide');
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const note = root.querySelector('.guide-note');
  const restore = root.querySelector('.guide-return');
  const sections = [...document.querySelectorAll('main [data-guide]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = '#09090b', paper = '#fffdf6', blue = '#0978ff', lime = '#c3f20a';
  const tau = Math.PI * 2;
  const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(x, hi));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const paths = new Map();

  function paint(path, fill, width, stroke = ink) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (width) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
  }
  function shape(d, fill, width = 3.3, stroke) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    paint(paths.get(d), fill, width, stroke);
  }
  function oval(x, y, rx, ry, color, width = 0, rotation = 0) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, rotation, 0, tau);
    paint(p, color, width);
  }
  function line(points, width, color = ink) {
    const p = new Path2D();
    p.moveTo(...points[0]);
    for (const point of points.slice(1)) p.lineTo(...point);
    paint(p, null, width, color);
  }
  function at(x, y, angle = 0, sx = 1, sy = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(sx, sy);
  }
  const end = () => ctx.restore();

  // Project the glasses, fringe, brim and ear cups around the skull as he turns.
  function head(x, y, yaw, tilt, blink, speech, curious) {
    const turn = Math.min(1, Math.abs(yaw));
    at(x, y, tilt, yaw < 0 ? -1 : 1);
    shape('M-30 -5 Q-34 -31 1 -31 Q34 -29 31 3 L34 16 L29 14 Q30 23 35 24 Q30 28 24 25 Q25 31 18 34 L15 29 Q7 35 -13 30 L-12 35 Q-23 35 -25 27 Q-32 30 -36 24 Q-31 24 -30 17 Z', ink);
    const ear = 31 - 16 * turn;
    oval(31 - 21 * turn, 7, 9, 14, blue, 3);
    at(turn * 8, 0, 0, 1 - .14 * turn);
    shape('M-26 2 Q-29 -23 0 -24 Q27 -24 26 7 C27 21 17 32 1 32 Q-23 31 -26 2Z', paper);
    shape('M-28 16 L-30 -6 Q-15 -24 22 -13 L28 1 L17 -6 L20 -2 Q11 -3 6 -9 L-4 -4 L-2 -8 Q-10 -3 -17 -2 L-22 11 L-24 6 Z', ink, 1.4);
    end();
    const near = -11 + 22 * turn, far = 12 + 22 * turn;
    const nose = 1 + 30 * turn;
    line([[-ear, 4], [near - 7, 3], [near + 8, 5], [Math.min(29, far), 5]], 3.4);
    at(nose, 0);
    shape('M-2 9 Q6 13 0 15', paper, 2.2);
    end();
    for (const side of [1, -1]) {
      const depth = side > 0 ? 1 - smooth((turn - .3) / .62) : 1 - .16 * turn;
      if (depth < .02) continue;
      at(side > 0 ? far : near, 5, 0, depth);
      oval(0, 0, 10, 10.5, paper, 3.6);
      if (blink > .7) line([[-3, 1], [0, 0], [3, 1]], 2.3);
      else oval(turn * 2, -.6, 2.4, 4.6 * (1 - blink), ink);
      at(0, -13 - speech * 2 - (side < 0 ? curious * 3 : 0), side * (.15 + curious * .18));
      shape('M-5 0 Q0 -3 5 0', null, 2.6);
      end();
      end();
    }
    at(1 + 19 * turn, 19, -.08, 1 - .43 * turn, .64 + speech * .75);
    shape('M-9 -1 Q0 3 9 -1 Q5 7 0 7 Q-6 7 -9 -1Z', ink, 1.8);
    shape('M-6 1 Q0 2 6 1 Q1 5 -6 1Z', paper, 0);
    if (speech > .25) oval(0, 5, 3.4, 1, '#fa8876');
    end();
    // Two-tone cap, stitched front panel and curved visor.
    shape('M-31 -7 Q-34 -37 -3 -39 Q24 -41 30 -16 L29 -9 Q5 -19 -27 0 Z', lime);
    at(turn * 12, 0, 0, 1 - .28 * turn);
    shape('M-21 -8 C-21 -32 -12 -39 3 -39 Q23 -39 27 -14 Q6 -19 -21 -8Z', paper, 2.7);
    end();
    at(turn * 11, -1, -.12 * turn, 1 + .28 * turn);
    shape('M-26 -5 Q-12 -20 15 -16 Q29 -15 33 -9 Q15 -13 -26 -5Z', paper, 2.7);
    shape('M-19 -7 Q20 -15 34 -9 Q33 -4 22 -5 Q9 -13 -19 -7Z', ink, 1.8);
    end();
    at(-turn * 8, 0, 0, 1 - turn * .23);
    shape('M-33 1 C-40 -42 10 -58 30 -23 C8 -48 -32 -35 -28 1 Z', blue, 2.7);
    end();
    for (const side of [1, -1]) {
      if (side > 0 && turn > .48) continue;
      at(side > 0 ? 32 : -ear, 7, -.1, side > 0 ? 1 - turn * 1.7 : -1 - .28 * turn);
      shape('M-4 -9 L-4 -18 L3 -18 L4 -7Z', blue, 2.6);
      oval(0, 0, 9.6, 14.6, blue, 3.4);
      oval(2, 0, 6.6, 11, '#0564ed', 1.9);
      shape('M1 -8 Q5 -7 6 -3', null, 1.6, '#85ddff');
      end();
    }
    end();
  }

  function sneaker(x, y, angle, facing) {
    // Reverse the shoe around the ankle, passing through a front view.
    at(x, y, angle);
    const turn = smooth(Math.abs(facing) / .55);
    if (turn < 1) {
      ctx.globalAlpha = 1 - turn * turn;
      shape('M-15 10 L-13 -10 Q0 -17 13 -10 L15 10 L15 15 Q1 19 -15 15 Z', ink);
      oval(0, 8, 14, 6, paper, 2);
      shape('M-6 -8 L6 -8 M-6 -4 L6 -4 M-14 13 Q0 17 14 13', null, 2, paper);
    }
    ctx.globalAlpha = turn;
    ctx.scale(Math.sign(facing || 1) * (.66 + .34 * Math.abs(facing)), 1);
    shape('M-15 -6 Q-15 -11 -9 -12 L7 -11 Q9 -18 16 -15 L24 -7 Q37 -5 37 8 Q36 16 -14 13 Q-18 5 -15 -6Z', ink);
    shape('M-16 6 Q-6 5 3 9 Q22 11 37 5 L37 13 Q24 20 -16 15Z', paper, 2.9);
    shape('M-15 10 Q-4 10 2 16 L-15 15Z', blue, 1.7);
    shape('M16 8 Q18 -4 26 -4 Q35 -3 37 5 Q31 9 16 8Z', paper, 2.2);
    shape('M6 -11 L14 -8 M3 -7 L11 -4 M0 -3 L9 0', null, 2.1, paper);
    end();
  }

  // A support foot travels backwards at ground speed. During recovery it
  // rolls off the toe, folds beneath the hip, then reaches for heel strike.
  function leg(side, phase, hip, direction, drive, run) {
    const reach = mix(43, 50, run);
    const support = 2 * reach / mix(141, 294, run);
    const swing = clamp((phase - support) / (1 - support));
    const toe = smooth((phase / support - .72) / .28);
    const roll = toe * (1 - smooth((swing - .27) / .58));
    const heel = 1 - smooth(Math.min(phase, 1 - phase) / .10);
    const angle = direction * (roll * (.86 + run * .48) - heel * .21);
    const lift = Math.sin(Math.PI * swing) ** 2;
    // In flight both shoes leave the floor, with the rear toe following last.
    const air = run * smooth(swing / .22) * smooth((1 - swing) / .24);
    const travel = reach * (1 - 2 * clamp(phase / support))
      + (2 * reach + 20) * smooth((swing - .15) / .78)
      - 20 * smooth(swing / .24) + 8 * Math.sin(tau * swing + Math.PI);
    const hx = side * (15 - 12 * Math.abs(direction));
    const ax = side * (20 - 16 * Math.abs(direction)) + direction * travel;
    const ay = -17 * Math.cos(angle) - Math.sin(Math.abs(angle)) * (angle * direction > 0 ? 35 : 15)
      - drive * (lift * (8 + 19 * run) + air * 14);
    const dx = ax - hx, dy = ay - hip;
    const length = Math.hypot(dx, dy);
    const flex = Math.sqrt(Math.max(0, 47 ** 2 - length ** 2 / 4)) * direction;
    const kx = hx + dx / 2 + flex * dy / length;
    const ky = hip + dy / 2 - flex * dx / length;
    const cloth = side * direction > .25 ? '#b2df0a' : lime;
    const joints = [[hx, hip], [kx, ky], [ax, ay - 4]];
    line(joints, 33, ink);
    line(joints, 26, cloth);
    sneaker(ax, ay, angle, side * .8 * (1 - Math.abs(direction)) + direction);
    at(ax, ay, -Math.atan2(ax - kx, ay - ky));
    shape('M-16 -19 Q-3 -15 16 -19 L16 -6 Q0 -2 -16 -6Z', cloth, 3);
    shape('M-11 -14 L-10 -9', null, 1.7);
    end();
  }

  function arm(side, phase, shoulder, direction, run, gesture, pose, wave) {
    const reach = Math.cos(tau * (phase - .04)) * (.57 + .64 * run);
    const front = Math.abs(direction);
    const sx = shoulder[0] + side * (24 - 21 * front);
    const sy = shoulder[1] + 3;
    let upper = side * .17 * (1 - front) - direction * (reach + .12 + run * .38);
    let lower = upper + direction * (.32 + run * (.86 - .27 * reach));
    const sign = pose === 'wave' ? -1 : 1;
    const acting = side === sign ? smooth(gesture) : 0;
    const thinking = pose === 'think';
    const greeting = pose === 'wave';
    const salute = pose === 'salute';
    if (acting) {
      upper = mix(upper, salute ? 1.75 : thinking ? -.06 : sign * (greeting ? 1.2 : .85), acting);
      lower = mix(lower, salute ? 3.62 : thinking ? -2.79 : sign * (greeting ? 2.82 + wave : 2.24), acting);
    }
    const ex = sx + 35 * Math.sin(upper), ey = sy + 35 * Math.cos(upper);
    const wx = ex + 31 * Math.sin(lower), wy = ey + 31 * Math.cos(lower);
    const joints = [[sx, sy], [ex, ey], [wx, wy]];
    line(joints, 14, ink);
    line(joints, 8, paper);
    at(sx, sy, -upper, side);
    shape('M-11 1 Q-10 -9 0 -9 Q11 -9 12 7 L15 28 Q2 33 -11 29Z', paper);
    end();
    at(wx, wy, -lower, side);
    if (acting > .56 && salute) {
      shape('M-5 -2 Q-9 2 -7 8 L6 20 Q12 21 10 15 L5 1', paper, 2.9);
      shape('M-3 6 L6 15', null, 1.6);
    } else if (acting > .56 && greeting) {
      shape('M-5 -2 Q-11 1 -12 6 Q-15 11 -11 10 L-7 8 L-8 15 Q-7 21 -4 17 L-3 10 L-2 19 Q0 23 2 18 L2 10 L4 17 Q8 20 8 14 L7 8 Q12 16 12 9 Q10 1 5 -2', paper, 2.6);
    } else if (acting > .56 && !thinking) {
      shape('M-5 -2 Q-11 9 -5 10 L2 10 L4 19 Q6 23 9 18 L7 4 Q6 0 4 -2', paper, 2.8);
      shape('M-6 3 L-2 4 M-6 7 L-2 8', null, 1.6);
    } else {
      shape('M-4 -2 Q-10 2 -8 9 Q-7 14 -3 12 Q4 16 7 10 Q11 6 4 -2', paper, 2.8);
      shape('M-7 6 Q-4 2 0 6 M-2 9 L-3 12 M2 10 L2 12', null, 1.7);
    }
    end();
  }

  const poses = {hero: 'wave', welcome: 'point', about: 'think',
    services: 'point', why: 'point', contact: 'salute'};
  function draw(phase, direction, drive, run, gesture, pose, t, talk, blink, load = 0) {
    const pitch = Math.sin(tau * (phase * 2 - .37));
    const dip = Math.cos(tau * (phase * 2 - .24));
    const hip = mix(-109, mix(-104 + 4 * dip, -100 + 12 * dip, run), drive) + 7 * load;
    const tilt = direction * (.07 + .39 * run + .1 * load);
    const neck = 72 + Math.sin(t * 3) * gesture * 1.25;
    const shoulder = [Math.sin(tilt) * (neck - 10), hip - Math.cos(tilt) * (neck - 10)];
    const back = direction < 0 ? -1 : 1;
    const step = side => (phase + (side < 0 ? .5 : 0)) % 1;
    const renderArm = side => arm(side, step(side), shoulder, direction, run, gesture, pose, .22 * Math.sin(12 * t));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = canvas.width / 280;
    at(canvas.width / 2, canvas.height - 3 * scale, 0, scale, scale);
    oval(0, 0, 51 + drive * run * 10 * dip, 3.2, 'rgba(15,15,5,.24)');
    const profile = Math.abs(direction) > .43;
    if (profile) renderArm(back);
    for (const side of [back, -back]) leg(side, step(side), hip, direction, drive, run);
    at(0, hip, tilt, 1 - .22 * Math.abs(direction));
    shape('M-29 -5 L-29 6 Q-24 11 -14 11 L12 10 Q25 8 29 4 L28 -5Z', lime, 0);
    shape('M-29 0 Q-29 -36 -31 -56 Q-30 -68 -10 -74 L10 -74 Q30 -68 31 -56 Q29 -34 31 0 Q0 7 -29 0Z', paper);
    shape('M-10 -83 L-10 -70 Q0 -59 10 -70 L10 -83Z', paper, 3);
    shape('M26 -18 Q24 -13 16 -10 M-23 -6 Q-14 -3 -7 -4', null, 1.7);
    end();
    if (!profile) renderArm(back);
    renderArm(-back);
    const thinking = gesture * (pose === 'think');
    head(Math.sin(tilt) * (neck + 30) + 3 * thinking,
      hip - Math.cos(tilt) * (neck + 30) + pitch * drive * 1.6 + 3 * thinking,
      direction + .25 * thinking, tilt * .25 - .07 * gesture + .23 * thinking + .035 * talk,
      blink, talk, thinking);
    end();
  }

  // Follow the document and the physical stride separately. A rapid fling
  // can cover several pages while a runner has time for only a few steps.
  const state = { path: 0, y: 0, speed: 0, phase: 0, drive: 0, run: 0, facing: 0, gesture: 1 };
  let width, margin, scale, span, ratio, balloon, stops, maxScroll;
  let current = -1, pose, lastTime, lastTip, blinkAt, frame, timer, start = true;
  let hidden = false;

  function showSection(index, now) {
    if (index === current) return;
    current = index;
    note.querySelector('.guide-number').textContent = String(index + 1).padStart(2, '0');
    note.querySelector('.guide-line').textContent = sections[index].dataset.guide;
    lastTip = now;
  }

  function measure() {
    if (hidden) return;
    const size = canvas.getBoundingClientRect().height;
    const pixels = Math.round(size * Math.min(devicePixelRatio || 1, 2.5));
    if (canvas.width !== pixels || canvas.height !== pixels) {
      canvas.width = canvas.height = pixels;
      ctx.lineCap = ctx.lineJoin = 'round';
    }
    width = root.clientWidth;
    balloon = note.offsetWidth;
    scale = size / 280;
    margin = Math.ceil(size * .45);
    span = Math.max(1, width - 2 * margin);
    maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    // A phone needs shorter traversals than a desktop, even for a long swipe.
    ratio = Math.min(.38, span / 1080);
    stops = sections.map(section => Math.min(maxScroll, section.getBoundingClientRect().top + scrollY - innerHeight * .46));
    if (start) {
      state.y = clamp(scrollY, 0, maxScroll);
      state.path = state.y * ratio / span;
    }
    wake();
  }

  function wake() {
    if (frame || hidden || document.hidden) return;
    clearTimeout(timer);
    frame = requestAnimationFrame(update);
  }

  function update(now) {
    frame = 0;
    if (hidden || document.hidden) return;
    const dt = now - lastTime <= 60 ? clamp((now - lastTime) / 1000, .001, .034) : 1 / 60;
    lastTime = now;
    const target = clamp(scrollY, 0, maxScroll);
    const s = state;
    const still = reduced.matches;
    const approach = (a, b, rate) => mix(a, b, 1 - Math.exp(-rate * dt));
    // Keep neighbouring sections in order even on Home, End or a nav click.
    const gap = target - s.y;
    const amount = still || Math.abs(gap) < .2 ? gap :
      clamp(approach(0, gap, 15), -4600 * dt, 4600 * dt);
    s.y += amount;
    const wanted = clamp(amount * ratio / (scale * dt), -525, 525);
    s.speed = still ? 0 : approach(s.speed, wanted, 24);
    if (Math.abs(s.speed) < .05) s.speed = 0;
    const delta = s.speed * dt;
    s.path += delta * scale / span;
    const travel = Math.abs(s.path - 2 * Math.round(s.path / 2));
    // Round the last half step into a turn, instead of bouncing off a wall.
    const brake = Math.min(.22, 46 * scale / span);
    const edge = Math.min(travel, 1 - travel);
    const progress = clamp(edge / brake);
    const bend = edge * (1 - progress) ** 2;
    const x = margin + (still ? 0 : (travel + (travel > .5 ? bend : -bend)) * span);
    const velocity = Math.abs(s.speed);
    const movement = smooth(velocity / 48);
    s.drive = still ? 0 : approach(s.drive, movement, movement > s.drive ? 23 : 12);
    s.run = still ? 0 : approach(s.run, smooth((velocity - 168) / 215), 12);
    const heading = Math.sign(s.speed) * (Math.floor(s.path) % 2 ? -1 : 1);
    const turn = smooth(progress * 1.65);
    s.facing = still ? 0 : approach(s.facing, heading * movement * turn, 18);
    s.phase = (s.phase + Math.abs(delta) / mix(141, 294, s.run)) % 1;
    const index = Math.max(0, stops.findLastIndex(stop => s.y >= stop));
    showSection(index, now);
    const next = poses[sections[index].id] || 'point';
    if (start || still || s.gesture < .025) pose = next;
    const show = pose === next && s.drive < .16;
    s.gesture = still ? 1 : approach(s.gesture, show ? 1 : 0, show ? 9 : 19);
    const elapsed = (now - lastTip) / 1000;
    const talk = still ? 0 : smooth(1.6 - elapsed) * (.5 + .5 * Math.sin(21 * elapsed));
    if (start || now >= blinkAt + 160) blinkAt = now + 3200 + Math.random() * 2100;
    const blink = still || now <= blinkAt ? 0 : Math.sin(Math.PI * (now - blinkAt) / 160);
    canvas.style.transform = 'translate3d(' + (x - scale * 140) + 'px,0,0)';
    note.style.transform = 'translate3d(' + clamp(x - balloon * .5, 12, width - balloon - 12) + 'px,0,0)';
    const busy = !still && (s.y !== target || s.speed !== 0 || s.drive > .001 || Math.abs(s.facing) > .001 ||
      s.gesture < .999 || elapsed < 1.65 || blink > 0);
    const load = s.drive * (1 - Math.abs(s.facing));
    draw(s.phase, s.facing, s.drive, s.run, s.gesture, pose,
      still ? 0 : Math.min(elapsed, 1.65), talk, blink, load);
    start = false;
    if (busy) wake();
    else if (!still) timer = setTimeout(wake, Math.max(20, blinkAt - now));
  }

  function toggle(off) {
    hidden = off;
    canvas.hidden = note.hidden = off;
    restore.hidden = !off;
    if (off) {
      clearTimeout(timer);
      restore.focus({ preventScroll: true });
    } else {
      start = true;
      measure();
      note.querySelector('button').focus({ preventScroll: true });
    }
  }
  note.querySelector('button').addEventListener('click', () => toggle(true));
  restore.addEventListener('click', () => toggle(false));
  root.hidden = false;
  measure();
  const resize = new ResizeObserver(measure);
  sections.forEach(section => resize.observe(section));
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  reduced.addEventListener('change', wake);
})();
