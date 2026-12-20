// Figures from the sketchbook, drawn on any <canvas data-figure="name">. Each figure is a
// function of time returning 3D polylines and dots, turned and projected. Canvases animate
// only while on screen (the menu's only while it is open).
const TAU = Math.PI * 2;
const range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const circle = (r, y = 0) => range(160, (u) => [Math.cos(u * TAU) * r, y, Math.sin(u * TAU) * r]);
// tilt a ring's plane by b, then turn that tilt round by f
const precess = ([x, y0, z0], b, f) => {
  const y = y0 * Math.cos(b) - z0 * Math.sin(b), z = y0 * Math.sin(b) + z0 * Math.cos(b);
  return [x * Math.cos(f) + z * Math.sin(f), y, -x * Math.sin(f) + z * Math.cos(f)];
};

// axes through a centre, each ending in a ring perpendicular to it, with a dot travelling out
// along every half-axis
const PHI = (1 + Math.sqrt(5)) / 2, unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const axesFig = (t, m, dirs) => {
  const lines = [], tint = [], dots = [], dotTints = [];
  dirs.forEach((d, i) => {
    const hue = (i / (dirs.length - 1)) * 60 - 30;
    // two directions perpendicular to the axis, to draw its end rings
    const a = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const e1 = unit([d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]]);
    const e2 = [d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0]];
    const r = (i % 2 ? 0.14 + 0.04 * Math.sin(3 * t + i) : 0.24 + 0.05 * Math.sin(2 * t + i)) * (1 + 0.8 * m.h);
    lines.push([d.map((v) => -v), d]); tint.push([-0.2, hue]);
    for (const s of [1, -1]) {
      lines.push(range(60, (u) => d.map((v, k) => s * v + (Math.cos(u * TAU) * e1[k] + Math.sin(u * TAU) * e2[k]) * r)));
      tint.push([0.3, hue]);
      const u = (t * 0.25 + i * 0.17 + (s < 0 ? 0.5 : 0)) % 1;
      dots.push(d.map((v) => s * v * u)); dotTints.push([0, hue]);
    }
  });
  return { a: t * 0.3, tilt: 0.35, lines, tint, dots, dotTints };
};

// [figure, half-width, half-height, centre height] in figure units, so each fits its canvas
const figs = {
  axes: [(t, m = { h: 0, x: 0, y: 0 }) => {
    // three axes, each slowly splitting in two until they are the six axes of an icosahedron,
    // then closing again; the pointer opens them further
    const th = Math.atan(1 / PHI) * Math.min(1, 0.5 - 0.5 * Math.cos(t * 0.35) + 0.4 * m.h), c = Math.cos(th), sn = Math.sin(th);
    return axesFig(t, m, [[c, 0, sn], [c, 0, -sn], [sn, c, 0], [-sn, c, 0], [0, sn, c], [0, -sn, c]]);
  }, 1.25, 1.25, 0],

  home: [(t, m = { h: 0, x: 0, y: 0 }) => {
    // from the sketchbook: a jagged mountain island, roots hanging below like a reflection,
    // a house with a smoking chimney, the light cone on the peak, an antenna, the halo and the sun
    const h = (k) => Math.abs(Math.sin(k * 127.1) * 43758.5) % 1, G = -0.35, Z = 0.15;
    const ridge = (z, s) => [[-0.95, 0], [-0.8, 0.28], [-0.72, 0.18], [-0.5, 0.42], [-0.38, 0.62], [-0.22, 0.36], [-0.05, 0.48], [0.12, 0.3], [0.32, 0.95], [0.48, 0.45], [0.62, 0.58], [0.78, 0.2], [0.9, 0.32], [0.95, 0]].map(([x, v]) => [x, G + v * 0.8 * s, z]);
    const under = (z, s) => range(40, (u) => { const x = -0.95 + 1.9 * u, i = Math.round(u * 40), e = 1 - Math.abs(x) / 0.95;
      return [x + (0.006 + 0.008 * m.h) * Math.sin(t * 2 + i), 0.02 * s * Math.sin(t * 1.6 - x * 6) + G - 0.05 - (i % 2 ? (0.05 + 0.2 * h(i)) * e * s : 0.01) - 0.75 * s * Math.exp(-(((x - 0.02) / 0.05) ** 2)), z]; });
    const ground = range(160, (u) => [Math.cos(u * TAU) * 0.95, G, Math.sin(u * TAU) * 0.45]);
    // the lake: its surface rises and falls in waves, and rings spread out from the middle
    const water = range(160, (u) => { const g = u * TAU; return [Math.cos(g) * 0.7, G - 0.03 + (0.018 + 0.015 * m.h) * Math.sin(6 * g - t * 1.6), Math.sin(g) * 0.3]; });
    const ripples = [0, 1, 2].map((k) => { const f = (t * 0.12 + k / 3) % 1, r = 0.08 + 0.62 * f;
      return range(90, (u) => { const g = u * TAU; return [0.02 + Math.cos(g) * r, G - 0.06 + Math.sin(g) * r * 0.13 + 0.008 * Math.sin(5 * g + t * 2), 0.3]; }); });
    // the house: body, roof with eaves, round window with a cross, arched door, chimney with smoke
    const hx = -0.08, hz = Z + 0.4, k = 2.1, H = (pts) => pts.map(([x, y]) => [hx + x * k, G + y * k, hz]);
    const arc = (cx, cy, r, a0, a1, n = 16) => range(n, (u) => { const a = a0 + (a1 - a0) * u; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const house = [H([[-0.08, 0], [-0.08, 0.12], [0.08, 0.12], [0.08, 0]]), H([[-0.11, 0.11], [0, 0.2], [0.11, 0.11]]),
      H([[0.045, 0.14], [0.045, 0.2], [0.07, 0.2], [0.07, 0.165]]), H(arc(0, 0.085, 0.024, 0, TAU, 20)), H([[-0.024, 0.085], [0.024, 0.085]]), H([[0, 0.061], [0, 0.109]]),
      H([[-0.018, 0], ...arc(0, 0.032, 0.018, Math.PI, 0, 10), [0.018, 0]])];
    const smoke = range(5, (q) => { const u = ((q + t * 0.35) % 1); return [hx + 0.058 * k + 0.04 * Math.sin(u * 7 + t), G + 0.21 * k + u * 0.26, hz]; }).slice(1);
    const c = [0.32, G + 0.76 + 0.2, Z], r = 0.13, hh = 0.19;
    const cone = [1, -1].flatMap((s) => [range(48, (u) => [c[0] + Math.cos(u * TAU) * r, c[1] + s * hh, c[2] + Math.sin(u * TAU) * r]),
      ...[0, 1, 2, 3].map((k) => { const g = k * Math.PI / 2 + t * 0.5; return [c, [c[0] + Math.cos(g) * r, c[1] + s * hh, c[2] + Math.sin(g) * r]]; }),
      range(120, (u) => { const g = u * 5 * TAU + t * s; return [c[0] + Math.cos(g) * r * u, c[1] + s * hh * u, c[2] + Math.sin(g) * r * u]; })]);
    const antenna = [[0.62, G + 0.46, Z], [0.62, G + 0.62, Z]];
    const hc = [0.1, 1.12, 0];
    const halo = range(200, (u) => { const g = u * TAU, R = 0.5 + (0.05 + 0.06 * m.h) * Math.cos(7 * g - t * 0.8); return [hc[0] + Math.cos(g) * R, hc[1], hc[2] + Math.sin(g) * R]; });
    const events = range(6, (q) => { const g = q * TAU + t * 0.1, R = 0.64 + 0.1 * m.h + 0.03 * Math.sin(t + q * 20); return [hc[0] + Math.cos(g) * R, hc[1] + 0.03 * Math.sin(t * 1.3 + q * 9), hc[2] + Math.sin(g) * R]; }).slice(1);
    const sun = [0.1, 1.45, 0], rays = range(7, (q) => { const g = q * TAU + t * 0.2; return [[sun[0] + Math.cos(g) * 0.07, sun[1] + Math.sin(g) * 0.07, 0], [sun[0] + Math.cos(g) * (0.12 + 0.06 * m.h), sun[1] + Math.sin(g) * (0.12 + 0.06 * m.h), 0]]; }).slice(1);
    return { a: 0.3 * Math.sin(t * 0.12), tilt: 0.15,
      lines: [ridge(Z, 1), ridge(-0.2, 0.6), under(Z, 1), under(-0.2, 0.5), ground, water, ...house, ...cone, antenna, halo, ...rays, ...ripples],
      dots: [c, antenna[1], sun, ...events, ...smoke],
      tint: [[-0.1, -8], [0.35, 10], '25, 135, 175', '110, 185, 210', [0.25, 15], [0.15, 160], ...house.map(() => [-0.3, -12]), ...cone.map(() => [0.05, -25]), [-0.1, 0], [0.3, 25], ...rays.map(() => [0.2, 30]), '70, 165, 200', '110, 190, 220', '150, 210, 230'],
      dotTints: [[0, -25], [-0.1, 0], [0.2, 30], ...events.map((_, i) => ['255, 120, 140', '255, 190, 60', '120, 220, 140', '90, 170, 255', '180, 120, 255', '255, 130, 220'][i % 6]), ...smoke.map(() => [0.45, 0])] };
  }, 1.0, 1.45, 0.2],

  crystal: [(t, m = { h: 0, x: 0, y: 0 }) => {
    const h = (k) => Math.abs(Math.sin(k * 127.1) * 43758.5) % 1;
    const oct = (r, hh, s) => { const v = range(3, (u) => [Math.cos(u * 1.5 * Math.PI + s) * r, 0.05, Math.sin(u * 1.5 * Math.PI + s) * r]); return [[...v, v[0]], ...v.flatMap((p) => [[[0, 0.05 + hh, 0], p], [[0, 0.05 - hh, 0], p]])]; };
    // ten pillars round the crystal. Slowly they quantize: each slides out onto its corner of the
    // decagon and its ends settle onto even steps, then they loosen back to chance
    const qz = Math.max(0, Math.min(1, 1.6 * (0.5 - 0.5 * Math.cos(t * 0.3)) - 0.3)), mix = (a, b) => a + (b - a) * qz, step = (v) => Math.round(v * 4) / 4;
    const ants = range(9, (q) => { const k = Math.round(q * 9), g = k * TAU / 10 + 0.3, R = mix(0.55 + 0.35 * h(k), 1.1);
      const top0 = -0.1 + 0.9 * h(k + 3), foot0 = -0.55 - 0.5 * h(k + 7);
      const top = mix(top0, step(top0)) + 0.08 * Math.sin(t * 1.5 + k) * (1 - qz) + 0.45 * m.h * (0.5 + 0.5 * Math.cos(g - t * 0.2 - Math.atan2(m.y, m.x)));
      const foot = mix(foot0, step(foot0)) + 0.07 * Math.sin(t * 1.2 + k * 2) * (1 - qz);
      return [[Math.cos(g) * R, foot, Math.sin(g) * R], [Math.cos(g) * R, top, Math.sin(g) * R]]; });
    // a decagon, one corner for each pillar's direction
    const ring = range(10, (u) => [Math.cos(u * TAU + 0.3) * 1.1, -0.35, Math.sin(u * TAU + 0.3) * 1.1]);
    const hue = (k) => (h(k + 11) - 0.5) * 120, light = (k) => (h(k + 13) - 0.5) * 0.7;
    return { a: t * 0.2, tilt: 0.22, lines: [...oct(0.38, 0.5, t * 0.5), ...oct(0.2, 0.28, -t), ring, [[0, -1.3, 0], [0, 1, 0]], ...ants], dots: ants.flatMap((l) => l),
      tint: [...Array(9).fill([-0.15, 0]), ...Array(9).fill([0.3, -18]), [0.35, 22], [0.2, 0], ...ants.map((_, k) => [light(k), hue(k)])],
      dotTints: ants.flatMap((_, k) => [[light(k) - 0.1, hue(k)], [light(k) + 0.2, hue(k)]]) };
  }, 1.15, 1.2, -0.15],

  emit: [(t, m = { h: 0, x: 0, y: 0 }) => {
    // the pointer moves both sources, so where their wavefronts cross shifts
    const y1 = 0.25 + 0.45 * m.h * m.y, y2 = -0.25 + 0.45 * m.h * m.y * -1 + 0.3 * m.h * m.x;
    const arcs = (x0, y0, dir) => range(6, (q) => { const r = 0.08 + ((q * 6 + t * 0.6) % 7) / 7 * 1.1; return range(40, (u) => { const g = (u - 0.5) * 1.3; return [x0 + dir * Math.cos(g) * r, y0 + Math.sin(g) * r * 1.2, 0]; }); });
    return { a: 0.3 * Math.sin(t * 0.2), tilt: 0, lines: [...arcs(-0.9, y1, 1), ...arcs(0.9, y2, -1)], dots: [[-0.9, y1, 0], [0.9, y2, 0]],
      tint: [...range(6, (u) => [u * 0.45 - 0.1, -22]), ...range(6, (u) => [u * 0.45 - 0.1, 22])], dotTints: [[-0.15, -22], [-0.15, 22]] };
  }, 1.05, 1.1, 0],

  planes: [(t, m = { h: 0, x: 0, y: 0 }) => {
    const rect = (x) => [[x, -0.7, -0.45], [x, 0.7, -0.45], [x, 0.7, 0.45], [x, -0.7, 0.45], [x, -0.7, -0.45]];
    const spiral = (x, d) => range(200, (u) => { const a = u * (4 + 3 * m.h) * TAU * d + t, r = 0.38 * u; return [x, Math.sin(a) * r, Math.cos(a) * r]; });
    const w = (u) => { const g = u * 3 * TAU - t * 2, e = 0.2 * (1 + 1.2 * m.h) * Math.sin(Math.PI * u); return [-0.8 + 1.4 * u, Math.sin(g) * e, Math.cos(g) * e]; };
    return { a: -0.7 + 0.25 * Math.sin(t * 0.2), tilt: 0.2, lines: [rect(-0.8), rect(0.6), spiral(-0.8, 1), spiral(0.6, -1), range(200, w)],
      tint: [[0.35, 10], [0.35, -10], [-0.05, 20], [-0.05, -20], [-0.25, 0]],
      dots: [[-0.8, 0, 0], [0.6, 0, 0], w((t * 0.15) % 1)] };
  }, 1.05, 0.85, 0],

  standing: [(t, m = { h: 0, x: 0, y: 0 }) => {
    const ax = [0, 1, 2, 3].map((k) => { const g = k * Math.PI / 4; return [[-Math.cos(g) * 1.1, -Math.sin(g) * 1.1, 0], [Math.cos(g) * 1.1, Math.sin(g) * 1.1, 0]]; });
    // across the symbol the pointer picks the standing wave's mode, 2 to 10 loops
    const N = 6 + Math.round(4 * m.h * m.x);
    const sw = (n, s) => range(200, (u) => [-1 + 2 * u, s * 0.12 * (1 + 0.6 * m.h) * Math.sin(n * Math.PI * u) * Math.cos(t * 2.2), 0]);
    const q = t * 0.3, rot = ([x, y]) => [x * Math.cos(q) - y * Math.sin(q), x * Math.sin(q) + y * Math.cos(q), 0];
    const S = [...range(60, (u) => { const g = Math.PI / 2 - u * Math.PI; return [0.5 * Math.cos(g), 0.5 + 0.5 * Math.sin(g)]; }), ...range(60, (u) => { const g = Math.PI / 2 + u * Math.PI; return [0.5 * Math.cos(g), -0.5 + 0.5 * Math.sin(g)]; })].map(rot);
    return { a: 0.3 * Math.sin(t * 0.2), tilt: 0, lines: [range(160, (u) => [Math.cos(u * TAU), Math.sin(u * TAU), 0]), ...ax, sw(N, 1), sw(N, -1), S],
      tint: [[0.25, 0], ...ax.map(() => [0.4, 15]), [-0.15, -15], [-0.15, 15], [-0.3, -25]],
      dots: range(7, (u) => [Math.cos(u * TAU * 7 / 8 + Math.PI / 8), Math.sin(u * TAU * 7 / 8 + Math.PI / 8), 0]) };
  }, 1.15, 1.15, 0],

  collide: [(t, m = { h: 0, x: 0, y: 0 }) => {
    // particle collide, harmonic spread: from the point of impact, arcs land at 1/n of
    // the span (the overtone series), each vibrating n times as fast; the left side
    // mirrors it downward. A wave summed from the same overtones runs through, pinned
    // at both ends, and every arc starts and lands on it, so the dots ride the wave.
    const S = 1.45, w = (x) => { let y = 0; for (let n = 1; n <= 6; n++) y += (0.05 * (1 + m.h) / n) * Math.sin(n * (x * 4 - t * 1.5)); return y * (1 - (x / S) ** 2); };
    const ends = [], arcs = [1, -1].flatMap((s) => range(6, (q) => {
      const n = Math.round(q * 6) + 1, L = s * S / n, h = 0.75 / n ** 0.7 * (1 + 0.15 * Math.sin(t * n * 1.5)) * (1 + 0.9 * m.h * Math.exp(-(((m.x * S - L) / 0.15) ** 2))), y0 = w(0), y1 = w(L);
      ends.push([L, y1, 0]);
      return range(60, (u) => [L * u, y0 + (y1 - y0) * u + s * h * Math.sin(Math.PI * u ** 0.75), 0]);
    }));
    return { a: 0.35 * Math.sin(t * 0.2), tilt: 0.1, lines: [...arcs, range(300, (u) => { const x = -S + 2 * S * u; return [x, w(x), 0]; })], dots: [[0, w(0), 0], ...ends],
      tint: [...[1, -1].flatMap((s) => range(6, (u) => [u * 0.5 - 0.15, s * (10 + u * 30)])), [-0.3, 0]], dotTints: [[-0.3, 0], ...[1, -1].flatMap((s) => range(6, (u) => [u * 0.5 - 0.15, s * (10 + u * 30)]))] };
  }, 1.5, 0.95, 0],

  phases: [(t, m = { h: 0, x: 0, y: 0 }) => {
    const lines = [[[-1.4, 0, 0], [1.4, 0, 0]]], dots = [];
    for (let k = 0; k < 9; k++) {
      const x = -1.2 + k * 0.3, th = k * Math.PI / 8 * (1 + 1.5 * m.h * m.x) + t * 0.5;
      const rot = ([px, py, pz]) => [x + px, py * Math.cos(th) - pz * Math.sin(th), py * Math.sin(th) + pz * Math.cos(th)];
      const rim = (r) => range(40, (u) => rot([Math.cos(u * TAU) * r, Math.sin(u * TAU) * r, 0.16]));
      lines.push(rim(0.11), rim(0.07), rim(0.035));
      for (let j = 0; j < 6; j++) { const g = j * TAU / 6; lines.push([rot([0, 0, 0]), rot([Math.cos(g) * 0.11, Math.sin(g) * 0.11, 0.16])]); }
      dots.push(rot([0, 0, 0]));
    }
    return { a: 0, tilt: 0.1, lines, dots, tint: lines.map((_, i) => i ? [Math.floor((i - 1) / 9) * 0.06 - 0.2, Math.floor((i - 1) / 9) * 6 - 24] : [0.3, 0]), dotTints: dots.map((_, k) => [k * 0.06 - 0.2, k * 6 - 24]) };
  }, 1.45, 0.24],

  comet: [(t, m = { h: 0, x: 0, y: 0 }) => {
    const P = (u) => [-1.2 + 2.3 * u, -0.9 + 1.6 * Math.sin(u * Math.PI * 0.85)];
    const loops = range(500, (u) => { const [x, y] = P(u), r = 0.04 + 0.3 * (1 + 0.5 * m.h) * u, a = u * 8 * TAU - t * 1.5; return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, Math.sin(a) * r * 0.5]; });
    const [sx, sy] = P(1);
    const rays = range(9, (q) => { const g = q * TAU, l = 0.1 + (0.08 + 0.12 * m.h) * Math.abs(Math.sin(t * 3 + q * 30)); return [[sx + Math.cos(g) * 0.05, sy + Math.sin(g) * 0.05, 0], [sx + Math.cos(g) * l, sy + Math.sin(g) * l, 0]]; }).slice(1);
    return { a: 0.2 * Math.sin(t * 0.15), tilt: 0, lines: [loops, range(100, (u) => [...P(u), 0]), ...rays], dots: [[sx, sy, 0]],
      tint: ['130, 195, 255', '30, 100, 255', ...rays.map(() => '255, 200, 0')], dotTint: '255, 200, 0' };
  }, 1.55, 1.05],

  wave2: [(t, m = { h: 0, x: 0, y: 0 }) => {
    // two strands of dots braided round a ring that wobbles like a spun coin
    const at = (a, p) => { const g = 8 * a - t * 0.8 + p, r = 1.1 + 0.12 * (1 + m.h) * Math.cos(g); return precess([Math.cos(a) * r, 0.15 * (1 + m.h) * Math.sin(g), Math.sin(a) * r], 0.35, -t * 0.5); };
    return { a: 0, tilt: 0.45, lines: [], dots: [0, Math.PI].flatMap((p) => range(95, (u) => at(u * TAU * 95 / 96 + t * 0.25, p))),
      dotTints: [...Array(96).fill([-0.15, -18]), ...Array(96).fill([0.3, 18])] };
  }, 1.35, 1.05],

  field: [(t, m = { h: 0, x: 0, y: 0 }) => {
    // a neutron star's dipole field: three nested shells of lines r = L sin^2 theta
    // near the pointer the magnetic axis leans towards it, like a compass needle
    const lean = -0.7 * m.h * m.x, turn = ([x, y, z]) => [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean), z];
    const ribs = [0.5, 0.8, 1.1].flatMap((L, j) => range(7, (q) => { const f = q * TAU * 7 / 8 + j * 0.4 + t * 0.15;
      return range(80, (u) => { const th = 0.12 + u * (Math.PI - 0.24), r = L * Math.sin(th) ** 2; return turn([Math.cos(f) * r * Math.sin(th), r * Math.cos(th), Math.sin(f) * r * Math.sin(th)]); }); }));
    return { a: t * 0.06, tilt: 0.3, lines: [...ribs, circle(0.06, 0)], dots: [[0, 0, 0]],
      tint: [...ribs.map((_, i) => [Math.floor(i / 8) * 0.25 - 0.2, Math.floor(i / 8) * 18 - 18]), [-0.3, 0]], dotTint: [-0.3, 0] };
  }, 1.2, 0.75],

  yin: [(t, m = { h: 0, x: 0, y: 0 }) => {
    const turns = 2.2 + 0.6 * Math.sin(t * 0.8) + 1.4 * m.h * m.x, spin = t * 0.3;
    const rot = ([x, y]) => [x * Math.cos(spin) - y * Math.sin(spin), x * Math.sin(spin) + y * Math.cos(spin), 0];
    const half = (s) => [...range(200, (u) => { const a = -Math.PI / 2 - (1 - u) * turns * TAU, r = 0.44 * u; return [s * Math.cos(a) * r, s * (0.48 + Math.sin(a) * r)]; }), [0, 0]].map(rot);
    const S = [...half(1), ...half(-1).reverse()], k = Math.floor(((t * 0.08) % 1) * S.length);
    return { a: 0.35 * Math.sin(t * 0.4), tilt: 0, lines: [range(160, (u) => [Math.cos(u * TAU), Math.sin(u * TAU), 0]), half(1), half(-1)], dots: [[0, 0, 0], S[k]],
      tint: [[0.3, 0], [-0.2, -20], [0.15, 20]], dotTints: [[-0.3, 0], [0.2, 0]] };
  }, 1.05, 1.05],
};

const project = ([x, y, z], a, tilt) => {
  const c = Math.cos(a), s = Math.sin(a), X = x * c + z * s, Z0 = -x * s + z * c;
  const Y = y * Math.cos(tilt) - Z0 * Math.sin(tilt), Z = y * Math.sin(tilt) + Z0 * Math.cos(tilt), f = 6 / (6 + Z);
  return [X * f, Y * f, Z];
};

// Glow · violet: every line becomes a scatter of grains; a blurred violet haze of them is
// multiplied onto white, then the grains themselves are screened on top as white cores.
const VIOLET = '112, 96, 255';
let seed = 1, calm = true;
const rand = () => (calm ? (seed = (seed * 16807) % 2147483647) / 2147483647 : Math.random());
const gauss = () => rand() + rand() + rand() - 1.5;
const acc = document.createElement('canvas'), mips = [0, 1, 2].map(() => document.createElement('canvas'));
const blur = (src) => mips.reduce((prev, m, i) => {
  const w = Math.ceil(src.width / 2 ** (i + 1)), h = Math.ceil(src.height / 2 ** (i + 1));
  if (m.width !== w || m.height !== h) { m.width = w; m.height = h; }
  const x = m.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(prev, 0, 0, w, h);
  return m;
}, src);

// st: per-canvas cursor state. h (0..1) is how close the pointer is; mx, my its position in
// the canvas (0..1). The figure gets it as m = { h, x, y } (x, y from -1 to 1) and turns it
// into a change in its own motion; nothing is pushed out of shape.
// lighten a colour towards white, so the symbols read light and bright
// shift a colour's hue by hd degrees, then lighten (l > 0) or deepen (l < 0) it
const tone = (c, [l = 0, hd = 0]) => {
  let [r, g, b] = c.split(',').map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), L = (mx + mn) / 2, d = mx - mn;
  const S = d ? d / (1 - Math.abs(2 * L - 1)) : 0;
  let H = !d ? 0 : mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  H = (H * 60 + hd + 360) % 360;
  const C = (1 - Math.abs(2 * L - 1)) * S, X = C * (1 - Math.abs(((H / 60) % 2) - 1)), m0 = L - C / 2;
  [r, g, b] = H < 60 ? [C, X, 0] : H < 120 ? [X, C, 0] : H < 180 ? [0, C, X] : H < 240 ? [0, X, C] : H < 300 ? [X, 0, C] : [C, 0, X];
  return [r, g, b].map((v) => { v = (v + m0) * 255; return Math.round(l > 0 ? v + (255 - v) * l : v * (1 + l)); }).join(',');
};
const pale = (c, k = 0.3) => c.split(',').map((v) => Math.round(+v + (255 - v) * k)).join(',');

const draw = (cv, [fig, hw, hh, oy = 0], t, st = { h: 0, mx: 0.5, my: 0.5, k: 1 }) => {
  const dpr = devicePixelRatio, w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  if (acc.width !== w || acc.height !== h) { acc.width = w; acc.height = h; }
  // the same grains every frame: they move with the figure instead of shimmering
  calm = true; seed = 1;
  const S0 = Math.min(w / (2 * hw), h / (2 * hh)) * 0.9, px = 1.1 * dpr, core = 0.5 * dpr;
  const dens = 260 * Math.min(1.6, Math.max(0.6, S0 / (300 * dpr)));
  const clamp = (v) => Math.max(-1, Math.min(1, v));
  const f = fig(t, { h: st.h, x: clamp((st.mx - 0.5) * 2), y: clamp((0.5 - st.my) * 2) });
  // a figure may colour its own lines and dots (tint[i] for line i, dotTint for the dots)
  const raw = cv.dataset.color || VIOLET, base = pale(raw), groups = new Map();
  // a tint is either a colour of its own ('r, g, b') or [lighten, hue shift] of the symbol's colour
  const colour = (t) => (!t ? base : typeof t === 'string' ? pale(t, 0.08) : pale(tone(raw, t)));
  const put = (p, c) => { const [x, y] = project(p, f.a, f.tilt); (groups.get(c) || groups.set(c, []).get(c)).push([x, y]); };
  f.lines.forEach((l, j) => {
    const c = colour(f.tint?.[j]);
    for (let i = 1; i < l.length; i++) {
      const p = l[i - 1], r = l[i];
      for (let k = 0, n = Math.max(1, Math.round(Math.hypot(r[0] - p[0], r[1] - p[1], r[2] - p[2]) * dens + rand() - 0.5)); k < n; k++) {
        const u = rand();
        put([p[0] + (r[0] - p[0]) * u + gauss() * 0.008, p[1] + (r[1] - p[1]) * u + gauss() * 0.008, p[2] + (r[2] - p[2]) * u + gauss() * 0.008], c);
      }
    }
  });
  const per = f.dots.length > 20 ? 10 : 40;
  f.dots.forEach((d, i) => { const dc = colour(f.dotTints?.[i] ?? f.dotTint); for (let k = 0; k < per; k++) put([d[0] + gauss() * 0.02, d[1] + gauss() * 0.02, d[2] + gauss() * 0.02], dc); });
  // keep the whole figure inside its frame: shrink at once if it grows past the edge
  // (when the pointer stirs it), then ease back to full size
  let ex = 1e-3, ey = 1e-3;
  for (const q of groups.values()) for (const [x, y] of q) { ex = Math.max(ex, Math.abs(x)); ey = Math.max(ey, Math.abs(y - oy)); }
  st.k = Math.min(0.96 * Math.min(w / 2 / ex, h / 2 / ey) / S0, Math.min(1, (st.k ?? 1) + 0.004));
  const S = S0 * st.k, cx = w / 2, cy = h / 2 + oy * S;
  for (const q of groups.values()) for (const p of q) { p[0] = cx + p[0] * S; p[1] = cy - p[1] * S; }
  // drawn on a transparent ground, so a symbol sits cleanly over photos as well as white
  const g = acc.getContext('2d');
  g.clearRect(0, 0, w, h);
  for (const [c, q] of groups) { g.fillStyle = `rgba(${c},${0.5 + 0.15 * st.h})`; for (const [X, Y] of q) g.fillRect(X - px / 2, Y - px / 2, px, px); }
  blur(acc);
  const o = cv.getContext('2d');
  o.clearRect(0, 0, w, h); o.imageSmoothingEnabled = true;
  // mostly the sharp grains, with only a thin glow around them
  for (const [m, k] of [[mips[1], 0.35], [mips[0], 0.45], [acc, 0.85]]) { o.globalAlpha = k; o.drawImage(m, 0, 0, w, h); }
  o.globalAlpha = 1; o.fillStyle = `rgba(255,255,255,${0.5 + 0.25 * st.h})`;
  for (const q of groups.values()) for (const [X, Y] of q) o.fillRect(X - core / 2, Y - core / 2, core, core);
};


const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const live = new Set(), state = new Map();
const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target))));
document.querySelectorAll('canvas[data-figure]').forEach((cv) => {
  if (!figs[cv.dataset.figure]) return;
  state.set(cv, { h: 0, mx: 0.5, my: 0.5, t: 0, k: 1 });
  io.observe(cv);
  draw(cv, figs[cv.dataset.figure], 0);
});
let px = -1e4, py = -1e4;
addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { px = py = -1e4; });
let last = 0;
const loop = (ms) => {
  const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms;
  live.forEach((cv) => {
    const st = state.get(cv), b = cv.getBoundingClientRect();
    const mx = (px - b.left) / b.width, my = (py - b.top) / b.height;
    // reach: full inside the canvas, fading over half its size outside it
    const out = Math.max(Math.abs(mx - 0.5) - 0.5, Math.abs(my - 0.5) - 0.5, 0), near = Math.max(0, 1 - out * 2);
    st.h += (near - st.h) * 0.08;
    if (near > 0) { st.mx += (mx - st.mx) * 0.1; st.my += (my - st.my) * 0.1; }
    st.t += dt * (1 + 0.8 * st.h);
    draw(cv, figs[cv.dataset.figure], st.t, st);
  });
  if (!still) requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
