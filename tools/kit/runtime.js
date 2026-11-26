/* ClearCut History rig runtime (series kit).
 * Deterministic: every visible property is a pure function of composition time T.
 * Driven from the HyperFrames/GSAP timeline: CC.mount(rootId) returns update(T).
 * No timers, no Math.random, no CSS animation.
 */
(function () {
  const TAU = Math.PI * 2;
  const E = {
    l: (x) => x,
    io: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x),
    o: (x) => 1 - Math.pow(1 - x, 3),
    i: (x) => x * x * x,
    b: (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    d: (x) => { // drop with a small bounce (stamp thud / pin drop)
      if (x < 0.7) return (x / 0.7) * (x / 0.7);
      const u = (x - 0.7) / 0.3; return 1 - 0.06 * Math.sin(Math.PI * u);
    },
    s: (x) => (x < 1 ? 0 : 1),
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const DEF = { x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, o: 1 };

  function kfAt(kf, t) {
    if (t <= kf[0][0]) return Object.assign({}, DEF, kf[0][1]);
    for (let i = 0; i < kf.length - 1; i++) {
      const [t0, a, e] = kf[i], [t1, b] = kf[i + 1];
      if (t < t1) {
        const p = (E[kf[i + 1][2] || e || 'io'] || E.io)(clamp((t - t0) / (t1 - t0), 0, 1));
        const A = Object.assign({}, DEF, a), B = Object.assign({}, DEF, b), o = {};
        for (const k in A) o[k] = A[k] + (B[k] - A[k]) * p;
        return o;
      }
    }
    return Object.assign({}, DEF, kf[kf.length - 1][1]);
  }
  function applyXf(el, v) {
    const sx = v.s * v.sx, sy = v.s * v.sy;
    if (el instanceof SVGElement) {
      el.setAttribute('transform', `translate(${v.x.toFixed(2)} ${v.y.toFixed(2)}) rotate(${v.r.toFixed(3)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
      el.setAttribute('opacity', clamp(v.o, 0, 1).toFixed(3));
    } else {
      el.style.transform = `translate(${v.x.toFixed(2)}px,${v.y.toFixed(2)}px) rotate(${v.r.toFixed(3)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
      el.style.opacity = clamp(v.o, 0, 1).toFixed(3);
    }
  }
  const rot = (el, a) => { if (el) el.setAttribute('transform', `rotate(${a.toFixed(2)})`); };
  const vis = (el, on) => { if (el) el.setAttribute('opacity', on ? 1 : 0); };

  /* ---------- character rig ---------- */
  const POSES = {
    idle:    { uR: 6, lR: -14, uL: -5, lL: -12, tor: 0, hd: 0, hand: 'open' },
    hold:    { uR: -16, lR: -74, uL: -4, lL: -12, tor: 0, hd: 2, hand: 'grip' },
    holdHigh:{ uR: -44, lR: -92, uL: -4, lL: -12, tor: -1, hd: -4, hand: 'grip' },
    point:   { uR: -84, lR: -6, uL: 4, lL: -14, tor: -3, hd: -4, hand: 'point' },
    gesture: { uR: -26, lR: -72, uL: -3, lL: -12, tor: -1, hd: -2, hand: 'open', osc: 1 },
    weigh:   { uR: -26, lR: -70, uL: -32, lL: -64, tor: 0, hd: 3, hand: 'grip', seesaw: 1 },
    react:   { uR: 16, lR: -46, uL: -16, lL: -44, tor: 4, hd: 5, hand: 'open', brow: 1 },
    fist:    { uR: -158, lR: -16, uL: -2, lL: -12, tor: -2, hd: -6, hand: 'fist' },
    crop:    { uR: -12, lR: -60, uL: -4, lL: -12, tor: 0, hd: 0, hand: 'grip', tap: 1 },
    reins:   { uR: -22, lR: -58, uL: -24, lL: -52, tor: -2, hd: 0, hand: 'grip' },
    offer:   { uR: -40, lR: -40, uL: -8, lL: -14, tor: -4, hd: 3, hand: 'grip' },
    chest:   { uR: -10, lR: -118, uL: -4, lL: -12, tor: 1, hd: -3, hand: 'open' },
    slump:   { uR: 20, lR: -10, uL: 10, lL: -8, tor: 12, hd: 18, hand: 'open' },
    hammer:  { uR: -120, lR: -40, uL: -30, lL: -50, tor: -4, hd: 6, hand: 'grip', hammer: 1 },
    write:   { uR: -30, lR: -66, uL: -14, lL: -40, tor: -3, hd: 8, hand: 'grip', scribble: 1 },
    drum:    { uR: -40, lR: -60, uL: -40, lL: -60, tor: 0, hd: 0, hand: 'grip', drum: 1 },
  };
  const LEGP = { stand: [0, 0, 0, 0], sit: [-86, 84, -82, 80], ride: [-64, 70, -60, 66] };
  function poseAt(list, t) {
    let cur = list[0][1], prev = cur, tc = -99;
    for (const [tt, p] of list) if (t >= tt) { prev = cur; cur = p; tc = tt; }
    const P = POSES[cur] || POSES.idle, Q = POSES[prev] || POSES.idle;
    const k = E.io(clamp((t - tc) / 0.45, 0, 1));
    const o = {};
    for (const key of ['uR', 'lR', 'uL', 'lL', 'tor', 'hd']) o[key] = Q[key] + (P[key] - Q[key]) * k;
    o.P = P; o.k = k; o.hand = k > 0.5 ? P.hand : Q.hand; o.brow = (P.brow || 0) * k + (Q.brow || 0) * (1 - k);
    return o;
  }
  function inWin(wins, t) { if (!Array.isArray(wins)) return null; for (const w of wins) if (t >= w[0] && t < w[1]) return w; return null; }

  function charRig(el, cfg) {
    const q = (c) => el.querySelector('.' + c);
    const J = { tor: q('j-tor'), hd: q('j-hd'), uR: q('j-uR'), lR: q('j-lR'), uL: q('j-uL'), lL: q('j-lL'),
      gRu: q('j-gRu'), gRl: q('j-gRl'), gLu: q('j-gLu'), gLl: q('j-gLl'), eyes: q('eyes'), brows: q('brows'),
      face: q('face'), m: [q('m0'), q('m1'), q('m2')], body: q('j-body'),
      hands: ['open', 'grip', 'point', 'fist'].map((h) => el.querySelector('.hR-' + h)), propR: q('propR') };
    const seed = cfg.seed || 1, bper = 3.2 + 1.6 * hash(seed);
    const legs = cfg.legs || 'stand';
    return (t) => {
      const p = poseAt(cfg.poses || [[0, 'idle']], t);
      const ph = t * 1.1 + seed;
      let uR = p.uR, lR = p.lR, uL = p.uL, lL = p.lL;
      if (p.P.osc) { lR += 10 * Math.sin(ph * TAU * 0.9) * p.k; uR += 4 * Math.sin(ph * TAU * 0.45) * p.k; }
      if (p.P.seesaw) { const s = Math.sin(t * TAU * 0.5 + seed); lR += 12 * s * p.k; lL -= 12 * s * p.k; }
      if (p.P.tap) lR += 7 * Math.max(0, Math.sin(t * TAU * 1.6)) * p.k;
      if (p.P.hammer) { const s = Math.pow(Math.max(0, Math.sin(t * TAU * 1.1)), 0.6); uR += 70 * s * p.k; lR += 30 * s * p.k; }
      if (p.P.scribble) lR += 4 * Math.sin(t * TAU * 3) * p.k;
      if (p.P.drum) { const s1 = Math.max(0, Math.sin(t * TAU * 2.2)), s2 = Math.max(0, Math.sin(t * TAU * 2.2 + Math.PI)); uR += 26 * s1; uL += 26 * s2; }
      // idle sway so nothing is ever still
      uR += 2.5 * Math.sin(t * 1.3 + seed); uL += 2 * Math.sin(t * 1.1 + seed * 2);
      let gRu = LEGP[legs][0], gRl = LEGP[legs][1], gLu = LEGP[legs][2], gLl = LEGP[legs][3], bob = 0;
      const w = inWin(cfg.walk, t);
      if (w && legs === 'stand') {
        const f = (w[2] || 1.0), a = (t - w[0]) * f * TAU;
        gRu = -22 * Math.sin(a); gLu = 22 * Math.sin(a);
        gRl = 34 * Math.max(0, Math.sin(a + 1.6)); gLl = 34 * Math.max(0, Math.sin(a + 1.6 + Math.PI));
        uR += 14 * Math.sin(a); uL -= 14 * Math.sin(a); bob = -5 * Math.abs(Math.sin(a));
      }
      if (cfg.bob) bob += cfg.bob(t);
      rot(J.uR, uR); rot(J.lR, lR); rot(J.uL, uL); rot(J.lL, lL);
      rot(J.gRu, gRu); rot(J.gRl, gRl); rot(J.gLu, gLu); rot(J.gLl, gLl);
      const br = 1 + 0.012 * Math.sin(t * TAU * 0.26 + seed);
      if (J.tor) J.tor.setAttribute('transform', `rotate(${p.tor.toFixed(2)}) scale(${(2 - br).toFixed(4)} ${br.toFixed(4)})`);
      if (J.body) J.body.setAttribute('transform', `translate(0 ${bob.toFixed(2)})`);
      // head: tilt + look (turn)
      let look = 0; if (cfg.look) for (const [tt, dx] of cfg.look) if (t >= tt) look = dx;
      const nod = 1.5 * Math.sin(t * 0.9 + seed);
      if (J.hd) J.hd.setAttribute('transform', `rotate(${(p.hd + nod).toFixed(2)})`);
      if (J.face) J.face.setAttribute('transform', `translate(${look} 0)`);
      // blink
      const bp = (t + seed * 1.37) % bper;
      const bl = bp < 0.13 ? 0.12 : 1;
      if (J.eyes) { const ey = parseFloat(J.eyes.dataset.ey || 0); J.eyes.setAttribute('transform', `translate(0 ${(ey * (1 - bl)).toFixed(2)}) scale(1 ${bl})`); }
      if (J.brows) J.brows.setAttribute('transform', `translate(0 ${(-9 * p.brow).toFixed(1)})`);
      // talk
      let mi = 0;
      if (inWin(cfg.talk, t)) { const n = Math.floor(t * 9); mi = [1, 2, 1, 0, 2, 1, 2, 0][(n + seed) % 8]; }
      J.m.forEach((m, i) => vis(m, i === mi));
      J.hands.forEach((h, i) => vis(h, ['open', 'grip', 'point', 'fist'][i] === p.hand));
      if (J.propR) vis(J.propR, p.hand === 'grip');
    };
  }

  /* ---------- animal rigs ---------- */
  function gaitAt(list, t) { let g = list[0][1]; for (const [tt, gg] of list) if (t >= tt) g = gg; return g; }
  const HORSE = {
    stand: { T: 4, A: 0, F: 0, bob: 0, nod: 2, pitch: 0, ph: [0, 0, 0, 0] },
    walk: { T: 1.0, A: 17, F: 42, bob: 2.5, nod: 4, pitch: 0.6, ph: [0, 0.25, 0.5, 0.75] },
    trot: { T: 0.7, A: 24, F: 55, bob: 5, nod: 5, pitch: 1, ph: [0, 0.5, 0.5, 0] },
    gallop: { T: 0.48, A: 34, F: 72, bob: 9, nod: 7, pitch: 4, ph: [0, 0.12, 0.5, 0.62] },
  };
  function horseRig(el, cfg) {
    const q = (c) => el.querySelector('.' + c);
    const L = ['LH', 'LF', 'RH', 'RF'].map((n) => [q('h-' + n + 'u'), q('h-' + n + 'l'), n[1] === 'H']);
    const body = q('h-body'), neck = q('h-neck'), head = q('h-head'), tail = q('h-tail'), rider = q('h-rider'), rarm = q('h-rarm');
    const ph0 = cfg.ph || 0;
    return (t) => {
      const G = HORSE[gaitAt(cfg.gait || [[0, 'walk']], t)];
      const p = (t / G.T + ph0) % 1;
      L.forEach(([u, l, hind], i) => {
        const a = (p + G.ph[i]) * TAU;
        const swing = Math.sin(a);
        const flex = Math.max(0, Math.cos(a));
        if (hind) { rot(u, -G.A * 0.9 * swing + 4); rot(l, -G.F * 0.55 * flex - 4); }
        else { rot(u, -G.A * swing); rot(l, G.F * flex); }
      });
      const b2 = Math.sin(p * TAU * 2);
      if (body) body.setAttribute('transform', `translate(0 ${(-G.bob * Math.abs(Math.sin(p * TAU))).toFixed(2)}) rotate(${(G.pitch * Math.sin(p * TAU)).toFixed(2)})`);
      rot(neck, G.nod * b2 + (G === HORSE.stand ? 2 * Math.sin(t * 0.7 + ph0 * 9) : 0));
      rot(head, -G.nod * 0.6 * b2);
      rot(tail, 7 * Math.sin(p * TAU + 1) + 3 * Math.sin(t * 1.7 + ph0 * 5));
      if (rider) rider.setAttribute('transform', `translate(0 ${(G.bob * 0.6 * Math.sin(p * TAU * 2 + 0.6)).toFixed(2)})`);
      if (rarm) rot(rarm, 4 * Math.sin(p * TAU * 2));
    };
  }
  function elephantRig(el, cfg) {
    const q = (c) => el.querySelector('.' + c);
    const L = ['LH', 'LF', 'RH', 'RF'].map((n) => [q('e-' + n + 'u'), q('e-' + n + 'l')]);
    const tr = [1, 2, 3, 4, 5].map((i) => q('e-tr' + i));
    const ear = q('e-ear'), body = q('e-body'), tail = q('e-tail'), head = q('e-head');
    const ph = [0, 0.25, 0.5, 0.75];
    return (t) => {
      const walking = inWin(cfg.walk, t) || (cfg.walk === true);
      const p = (t / 1.6) % 1;
      L.forEach(([u, l], i) => {
        const a = (p + ph[i]) * TAU;
        rot(u, walking ? -10 * Math.sin(a) : 0); rot(l, walking ? 14 * Math.max(0, Math.cos(a)) : 0);
      });
      if (body) body.setAttribute('transform', `translate(0 ${walking ? (-3 * Math.abs(Math.sin(p * TAU * 2))).toFixed(2) : 0})`);
      tr.forEach((s, k) => rot(s, 9 * Math.sin(t * TAU / 2.3 - k * 0.75) + (cfg.curl || 6)));
      if (ear) ear.setAttribute('transform', `scale(${(0.96 + 0.08 * Math.sin(t * TAU / 2.6)).toFixed(3)} 1)`);
      rot(tail, 10 * Math.sin(t * TAU / 1.8));
      rot(head, 2 * Math.sin(t * TAU / 1.6));
    };
  }

  /* ---------- small motions ---------- */
  function sway(el, c) { return (t) => el.setAttribute('transform', `skewY(${(c.a * Math.sin(t * TAU * c.f + (c.p || 0))).toFixed(2)}) scale(${(1 - 0.06 * Math.abs(Math.sin(t * TAU * c.f * 0.5 + (c.p || 0)))).toFixed(3)} 1)`); }
  function drift(el, c) { // dust speck / ember: wraps inside a box
    return (t) => {
      const x = ((c.x + c.vx * t) % c.w + c.w) % c.w, y = c.y + c.vy * t + (c.a || 6) * Math.sin(t * (c.f || 0.8) + c.x);
      el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    };
  }
  function wipe(el, c) { // clipPath rect reveal
    return (t) => {
      const p = E[c.e || 'o'](clamp((t - c.t0) / c.d, 0, 1));
      if (c.dir === 'x') { el.setAttribute('x', c.x); el.setAttribute('width', (c.w * p).toFixed(1)); }
      else if (c.dir === '-x') { el.setAttribute('x', (c.x + c.w * (1 - p)).toFixed(1)); el.setAttribute('width', (c.w * p).toFixed(1)); }
      else if (c.dir === 'y') { el.setAttribute('y', c.y); el.setAttribute('height', (c.h * p).toFixed(1)); }
      else { el.setAttribute('y', (c.y + c.h * (1 - p)).toFixed(1)); el.setAttribute('height', (c.h * p).toFixed(1)); }
    };
  }
  function draw(el, c) { return (t) => { const p = E[c.e || 'io'](clamp((t - c.t0) / c.d, 0, 1)); el.style.strokeDashoffset = (1 - p).toFixed(4); }; }
  function follow(el, c, root) {
    let path = null, L = 0;
    return (t) => {
      if (!path) { path = root.querySelector('#' + c.path); L = path ? path.getTotalLength() : 0; }
      if (!path) return;
      const p = E[c.e || 'io'](clamp((t - c.t0) / c.d, 0, 1));
      const pt = path.getPointAtLength(p * L), pt2 = path.getPointAtLength(Math.min(L, p * L + 2));
      const ang = c.rot ? Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI : 0;
      const on = t >= c.t0 - 0.05 && (!c.hide || t < c.t0 + c.d + 0.4);
      el.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${c.s || 1})`);
      el.setAttribute('opacity', on ? 1 : 0);
    };
  }
  function pulse(el, c) {
    return (t) => {
      if (t < c.t0) { el.setAttribute('opacity', 0); return; }
      const u = ((t - c.t0) % (c.p || 1.4)) / (c.p || 1.4);
      el.setAttribute('transform', `scale(${(1 + 1.4 * u).toFixed(3)})`); el.setAttribute('opacity', (0.9 * (1 - u)).toFixed(3));
    };
  }
  function typeOn(el, c) {
    const ws = Array.from(el.querySelectorAll('.w'));
    return (t) => ws.forEach((w, i) => {
      const p = E.o(clamp((t - c.t0 - i * (c.r || 0.18)) / 0.22, 0, 1));
      w.style.opacity = p.toFixed(3); w.style.transform = `translateY(${((1 - p) * 18).toFixed(1)}px)`;
    });
  }
  function count(el, c) { return (t) => { const p = E.o(clamp((t - c.t0) / c.d, 0, 1)); el.textContent = (c.pre || '') + Math.round(c.a + (c.b - c.a) * p).toLocaleString('en-US') + (c.suf || ''); }; }
  function flick(el, c) { // crisp flame / smoke puff shape cycling
    const kids = Array.from(el.children);
    return (t) => { const n = Math.floor(t * (c.f || 8) + (c.p || 0)); kids.forEach((k, i) => k.setAttribute('opacity', i === n % kids.length ? 1 : 0)); };
  }
  function grain(el) { return (t) => { const f = Math.floor(t * 30); el.style.backgroundPosition = `${Math.floor(hash(f) * 512)}px ${Math.floor(hash(f + 7.3) * 512)}px`; }; }
  function inwipe(el, c) { // 0.25 s hard-edged wipe in for a shot
    return (t) => { const p = E.o(clamp((t - (c.t0 || 0)) / (c.d || 0.25), 0, 1)); el.style.clipPath = p >= 1 ? 'none' : (c.dir === 'l' ? `inset(0 0 0 ${((1 - p) * 100).toFixed(2)}%)` : `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`); };
  }

  const MAKERS = { char: charRig, horse: horseRig, elephant: elephantRig, sway, drift, wipe, draw, follow, pulse, type: typeOn, count, flick, grain, inwipe };

  function mount(rootSel) {
    const root = document.querySelector(rootSel);
    const shots = Array.from(root.querySelectorAll('[data-shot]')).map((s) => {
      const st = parseFloat(s.dataset.start), du = parseFloat(s.dataset.duration);
      const fns = [];
      s.querySelectorAll('[data-a]').forEach((el) => {
        const a = JSON.parse(el.dataset.a);
        if (a.kf) { const kf = a.kf; fns.push((t) => applyXf(el, kfAt(kf, t))); }
        for (const k in a) if (MAKERS[k]) fns.push(MAKERS[k](el, a[k], s));
      });
      return { st, du, fns };
    });
    const glob = Array.from(root.querySelectorAll('[data-g]')).map((el) => { const a = JSON.parse(el.dataset.g); const f = []; for (const k in a) if (MAKERS[k]) f.push(MAKERS[k](el, a[k], root)); return f; }).flat();
    return function update(T) {
      for (const sh of shots) { if (T >= sh.st - 0.02 && T < sh.st + sh.du + 0.02) { const lt = T - sh.st; for (const f of sh.fns) f(lt); } }
      for (const f of glob) f(T);
    };
  }
  window.CC = { mount, E, hash };
})();
