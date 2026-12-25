// One machine per project. Each builder fills a group and returns update(seconds); nothing is random, so a frame can be repeated.
import { C, T, arc, ball, box, bubble, check, clamp, cross, cyl, group, lerp, on, mesh, page, plate, pop, put, range, s, size, slab, tube } from './kit.js';

const JADE = 0x12a57c;
const belt = (g, w, y = 0.62, d = 1.15) => {
  put(g, box(w, 0.26, d, C.ink, 0.13), 0, y, 0);
  const n = Math.max(3, Math.round(w / 3));
  range(n).forEach((i) => put(g, box(0.2, y, d * 0.7, C.white, 0.06), ((i + 0.5) / n - 0.5) * w * 0.94, y / 2 - 0.06, 0));
};
// repeatable scatter, so the mess is the same mess every time
const jumble = (i) => Math.sin(i * 12.9898) * 0.5 + Math.sin(i * 4.1414) * 0.5;
const peg = (color) => { const p = group(); put(p, cyl(0.24, 0.5, color, 0.13), 0, 0.25, 0); put(p, ball(0.19, color), 0, 0.64, 0); return p; };
const star = (r, color) => {
  const sh = new T.Shape();
  range(10).forEach((i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.52 : r; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); });
  const geo = new T.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 });
  geo.translate(0, 0, -0.08);
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.35 })); m.castShadow = m.receiveShadow = true;
  return m;
};

export const scenes = {
  // the first screen: jumbled tables go in, SQL tidies them and throws out the junk, Power BI turns them into reports
  hero: { still: 6.3, unit: 72, eye: [0, 4.6, 17.4], span: 15, pan: 7.4, yaw: 0, build(g) {
    belt(g, 32, 0.62, 1.5);
    const A = -3.7, B = 3.3, N = 14, L = 31;
    const machine = (x, color, label, w, fg) => {
      const m = put(g, group(), x, 0.75, 0);
      put(m, box(2.5, 2.1, 2.1, color, 0.32), 0, 1.05, 0);
      for (const k of [-1.24, 1.24]) put(m, box(0.12, 1.55, 1.5, C.ink, 0.05), k, 0.86, 0);
      put(m, plate(label, w, 0.66, C.white, { size: 0.42, d: 0.1, r: 0.16, fg }), 0, 1.12, 1.1);
      return m;
    };
    const sql = machine(A, C.cobalt, 'SQL', 1.35), bi = machine(B, C.butter, 'Power BI', 2.1);
    const hop = put(sql, group(), 0, 2.1, 0); put(hop, cyl(0.42, 0.42, C.coral, 0.7), 0, 0.2, 0); put(hop, cyl(0.58, 0.05, C.ink, 0.58), 0, 0.41, 0);
    const tops = range(4).map((i) => put(bi, box(0.36, 1, 0.5, [C.coral, C.white, C.cobalt, C.white][i], 0.08), -0.69 + i * 0.46, 0, 0));

    const tone = [C.coral, C.white, C.butter, C.cobalt, C.white, C.lilac, C.white, C.coral, C.sky];
    const items = range(N).map((n) => {
      const all = put(g, group());
      const raw = put(all, group()), cells = tone.map((_, i) => {
        const j = n * 9 + i, c = put(raw, box(0.46, 0.32, 0.16, tone[(i * 4 + n) % 9], 0.06), -0.52 + (i % 3) * 0.52 + 0.2 * jumble(j), 0.35 + Math.floor(i / 3) * 0.42 + 0.16 * jumble(j + 40), 0.34 * jumble(j + 80));
        c.rotation.set(0.4 * jumble(j + 11), 0.5 * jumble(j + 23), 0.9 * jumble(j + 37)); return c;
      });
      const tidy = put(all, group());
      range(12).forEach((i) => put(tidy, box(0.48, 0.3, 0.16, i > 8 ? C.ink : [C.white, C.sky, C.lilac][i % 3], 0.06), -0.52 + (i % 3) * 0.52, 0.24 + Math.floor(i / 3) * 0.34, 0));
      const rep = put(all, group()); put(rep, slab(1.8, 1.55, C.white, { d: 0.12, r: 0.14 }), 0, 0.85, 0);
      put(rep, box(0.8, 0.13, 0.05, C.ink, 0.02), -0.33, 1.4, 0.1);
      [0.34, 0.52, 0.46, 0.76].forEach((h, i) => put(rep, box(0.24, h, 0.16, i === 3 ? C.coral : C.cobalt, 0.05), -0.54 + i * 0.36, 0.26 + h / 2, 0.14));
      return { all, raw, cells, tidy, rep };
    });

    const bin = put(g, group(), A - 1.35, 0, 2.1); put(bin, box(1.7, 0.72, 0.9, C.coral, 0.12), 0, 0.36, 0); put(bin, box(1.46, 0.06, 0.66, C.ink, 0.02), 0, 0.71, 0);
    const junk = ['#N/A', 'NULL', '???'].map((w, i) => put(g, plate(w, 0.96, 0.46, [C.white, C.butter, C.white][i], { size: 0.29, d: 0.12, r: 0.12 })));
    // the storm: loose cells circle the portrait, then dive into the hopper
    const words = ['#N/A', '31.12', 'NULL', '12/31', '#REF!', 'n/a', '???'], M = 28;
    const storm = range(M).map((i) => {
      const w = i % 4 === 0 ? words[i / 4] : '', color = [C.white, C.coral, C.cobalt, C.butter, C.white, C.lilac][i % 6];
      return { m: put(g, w ? plate(w, 0.42 + w.length * 0.19, 0.56, i % 8 ? C.butter : C.white, { size: 0.34, d: 0.16, r: 0.14 }) : box(0.7, 0.46, 0.22, color, 0.08)), q: jumble(i + 3), spin: jumble(i + 60) };
    });
    // finished reports leave through the top and sail off to the right
    const sail = range(6).map((i) => {
      const c = put(g, group()); put(c, slab(1.7, 1.3, C.white, { d: 0.12, r: 0.14 })); put(c, box(0.7, 0.12, 0.05, C.ink, 0.02), -0.36, 0.42, 0.1);
      if (i % 3 === 0) [0.3, 0.5, 0.42, 0.68].forEach((h, k) => put(c, box(0.2, h, 0.14, k === 3 ? C.coral : C.cobalt, 0.04), -0.5 + k * 0.33, -0.5 + h / 2, 0.13));
      if (i % 3 === 1) put(c, tube([[-0.6, -0.38, 0.14], [-0.2, -0.1, 0.14], [0.14, -0.22, 0.14], [0.6, 0.24, 0.14]], 0.055, C.coral, 40));
      if (i % 3 === 2) [[0, 2.2, C.cobalt], [2.2, 2.6, C.butter], [4.8, 1.483, C.coral]].forEach(([from, len, color]) => { const w = put(c, mesh(new T.TorusGeometry(0.27, 0.1, 12, 30, len), color), 0.32, -0.12, 0.12); w.rotation.z = from; });
      return c;
    });
    return (t, aim) => {
      const [ax, ay, ar, lane] = aim ?? [-6.6, 6.6, 1.9];
      storm.forEach(({ m, q, spin }, i) => {
        const u = (i / M + t / 24) % 1, k = s(u, 0.62, 0.97) ** 1.6, a = i * 2.4 + t * 0.3 + 2.6 * u, R = ar + 0.36 + 0.28 * q;
        m.position.set(lerp(Math.min(ax + R * Math.cos(a), ax + ar + 0.5), A, k), lerp(ay + R * Math.sin(a), 3.35, k) + 1.1 * arc(k), lerp(-0.4 + 0.7 * q, 0, k));
        if (lane !== undefined) {
          // on a phone the words sit under the portrait, so the cells slip down the right edge instead
          const out = s(u, 0.52, 0.66), down = s(u, 0.62, 0.86), into = s(u, 0.86, 0.97), y = Math.max(ay + R * Math.sin(a), ay - ar * 0.5);
          m.position.set(lerp(lerp(ax + R * Math.cos(a), lane, out), A, into), lerp(lerp(y, ay, out), lerp(ay, 3.8, down), out) - 0.4 * into, 0);
        }
        m.rotation.set(0.5 * Math.sin(t * 0.6 + i), 0.6 * Math.sin(t * 0.5 + i * 1.9), 0.7 * spin + 2.4 * k * k * Math.sign(spin)); size(m, s(u, 0, 0.06) * (lane === undefined ? lerp(1.12, 0.5, k) : lerp(0.8, 0.38, s(u, 0.5, 0.64))) * (1 - s(u, 0.955, 0.985)));
      });
      sail.forEach((c, i) => {
        const u = (i / 6 + t / 30) % 1, k = u ** 0.9;
        c.position.set(lerp(B + 0.3, 14.5, k), 2.6 + 0.7 * s(u, 0, 0.16) + 4.5 * s(u, 0.42, 1) + 0.12 * Math.sin(t * 1.3 + i), lerp(-0.9, 1.6 * jumble(i + 5), k)); c.rotation.set(0.12 * Math.sin(t * 0.7 + i), -0.35 + 0.25 * Math.sin(t * 0.5 + i * 2), 0.16 * Math.sin(t * 0.6 + i * 1.6)); size(c, s(u, 0.01, 0.16) * (1 - s(u, 0.95, 1)));
      });
      items.forEach((it, i) => {
        const u = (i / N + t / 58) % 1, x = -L / 2 + L * u;
        it.all.position.set(x, 0.76, 0); size(it.all, s(u, 0, 0.03) * (1 - s(u, 0.97, 1)));
        it.raw.visible = x < A; it.tidy.visible = x >= A && x < B; it.rep.visible = x >= B;
        it.raw.rotation.z = 0.07 * Math.sin(t * 2.4 + i * 2); it.raw.position.y = 0.05 * Math.abs(Math.sin(t * 3 + i));
        it.rep.rotation.y = 0.16; it.tidy.rotation.y = 0.12;
      });
      const beat = (m, x) => { const near = Math.max(...items.map((it) => 1 - Math.min(1, Math.abs(it.all.position.x - x) / 0.9))); m.scale.set(1 + 0.035 * near, 1 - 0.03 * near + 0.012 * Math.sin(t * 16) * near, 1 + 0.035 * near); };
      beat(sql, A); beat(bi, B);
      tops.forEach((c, i) => { const h = 0.42 + 0.17 * i + 0.16 * Math.sin(t * 1.6 + i * 1.4); c.scale.y = h; c.position.y = 2.06 + h / 2; });
      junk.forEach((j, i) => {
        const u = (t / 5.4 + i / 3) % 1, k = clamp((u - 0.06) / 0.5);
        j.position.set(lerp(A, A - 1.35, k), lerp(3.1, 0.55, k * k) + 1.15 * arc(k) * (1 - k * 0.4), lerp(0, 2.1, k)); j.rotation.set(-0.5 * k, 0, 1.5 * k * (i % 2 ? -1 : 1) * (1 - 0.7 * k));
        size(j, s(u, 0.04, 0.12) * (1 - s(u, 0.52, 0.57)));
      });
      hop.rotation.z = 0.05 * Math.sin(t * 9);
    };
  } },

  // the finance years: the plan in one pan, what really happened in the other
  balance: { still: 8.2, fov: 26, look: [0, 1.98, 0], build(g) {
    put(g, cyl(1.15, 0.26, C.ink, 1), 0, 0.13, 0); put(g, cyl(0.15, 3.1, C.white, 0.11), 0, 1.7, 0); put(g, ball(0.24, C.coral), 0, 3.4, 0);
    const R = 2.05, beam = put(g, group(), 0, 3.22, 0); put(beam, box(R * 2 + 0.3, 0.2, 0.26, C.cobalt, 0.09));
    const pan = (label, color) => {
      const p = put(g, group());
      for (const [x, z] of [[-0.72, 0.3], [0.72, 0.3], [0, -0.72]]) put(p, tube([[0, 0, 0], [x / 2, -0.88, z / 2], [x, -1.76, z]], 0.025, C.ink, 8));
      put(p, cyl(0.72, 0.16, C.white, 0.98), 0, -1.82, 0);
      put(p, plate(label, 1.22, 0.4, color, { size: 0.26, d: 0.07, r: 0.12 }), 0, -2.12, 0.86);
      return p;
    };
    const plan = pan('Plan', C.sky), real = pan('Actual', C.coral);
    const spot = (i) => [[-0.34, -1.55, 0.12], [0.34, -1.55, 0.12], [0, -1.55, -0.42], [0, -1.12, 0]][i];
    range(4).forEach((i) => put(plan, box(0.56, 0.4, 0.5, C.sky, 0.1), ...spot(i)));
    const act = range(4).map((i) => put(real, box(0.56, 0.4, 0.5, C.coral, 0.1), ...spot(i)));
    const extra = put(real, box(0.56, 0.4, 0.5, C.butter, 0.1), 0.05, -0.69, 0), ok = put(g, check(0.34, JADE), 0, 4, 0);
    const D = 11, land = [0.05, 0.14, 0.23, 0.32, 0.42];
    return (t) => {
      const p = (t / D) % 1, end = s(p, 0.94, 1), off = s(p, 0.54, 0.64);
      const w = land.reduce((n, a, i) => n + s(p, a + 0.05, a + 0.1) * (i === 4 ? 1 - off : 1), 0) * (1 - end);
      const swing = land.reduce((n, a) => { const q = p - a - 0.06; return n + (q > 0 ? Math.sin(q * 90) * Math.exp(-q * 34) * 0.05 : 0); }, 0);
      const a = -0.085 * (w - 4) + swing; beam.rotation.z = a;
      plan.position.set(-R * Math.cos(a), 3.22 - R * Math.sin(a), 0); real.position.set(R * Math.cos(a), 3.22 + R * Math.sin(a), 0);
      plan.rotation.z = real.rotation.z = -swing * 0.8;
      act.forEach((b, i) => { const k = s(p, land[i], land[i] + 0.06); b.position.y = spot(i)[1] + 1.5 * (1 - k * k); size(b, s(p, land[i], land[i] + 0.02) * (1 - end)); });
      const k = s(p, land[4], land[4] + 0.06); extra.position.set(0.05 + 1.1 * off, -0.69 + 1.2 * (1 - k * k) + 1.5 * arc(off * 0.6), 0.5 * off); extra.rotation.z = -1.2 * off; size(extra, s(p, land[4], land[4] + 0.02) * (1 - s(p, 0.6, 0.65)));
      size(ok, pop(s(p, 0.68, 0.74)) * (1 - end));
    };
  } },

  // credit-card-fraud-detection: every card passes the scanner, one is caught and dropped in the tray
  fraud: { still: 1.05, yaw: -0.16, look: [0, 1.3, 0], build(g) {
    belt(g, 7.1);
    const gate = put(g, group(), 0, 0.72, 0);
    for (const z of [-0.86, 0.86]) put(gate, box(0.3, 2.1, 0.26, C.white, 0.1), 0, 0.85, z);
    put(gate, box(0.86, 0.5, 2.2, C.ink, 0.16), 0, 2.02, 0);
    const lamp = new T.MeshStandardMaterial({ roughness: 0.3 }); put(gate, ball(0.28, lamp), 0, 2.42, 0);
    const beam = put(gate, new T.Mesh(new T.BoxGeometry(0.05, 1.7, 1.4), new T.MeshBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false })), 0, 0.92, 0);
    const tray = put(g, group(), 1.85, 0, 1.9); put(tray, box(1.9, 0.5, 1.35, C.ink, 0.14), 0, 0.25, 0); put(tray, box(1.6, 0.05, 1.06, C.red, 0.02), 0, 0.5, 0);
    const cards = range(5).map((i) => {
      const color = [C.white, C.cobalt, C.butter, C.cobalt, C.lilac][i], skin = new T.MeshStandardMaterial({ color, roughness: 0.4 }), c = put(g, group());
      put(c, slab(1.24, 0.8, skin, { d: 0.07, r: 0.11 }));
      put(c, box(0.22, 0.17, 0.05, i === 2 ? C.white : C.butter, 0.04), -0.38, 0.06, 0.07);
      const dark = i === 1 || i === 3 ? C.white : C.ink;
      put(c, box(0.62, 0.07, 0.03, dark, 0.01), -0.17, -0.2, 0.07); put(c, ball(0.1, C.coral), 0.36, 0.2, 0.05); put(c, ball(0.1, C.sky), 0.47, 0.2, 0.05);
      const x = put(c, cross(0.5, C.white), 0, 0, 0.16); x.visible = false;
      return { c, skin, x, base: new T.Color(color) };
    });
    const BAD = 3, red = new T.Color(C.red), D = 9.6;
    return (t) => {
      let alarm = 0;
      cards.forEach(({ c, skin, x: mark, base }, i) => {
        const u = (i / 5 + t / D) % 1, x = -3.25 + 6.5 * u;
        c.position.set(x, 1.2, 0); c.rotation.set(0, 0.5, 0);
        if (i === BAD) {
          const seen = s(u, 0.49, 0.53), k = clamp((u - 0.57) / 0.11); alarm = on(u, 0.49, 0.8, 0.03);
          skin.color.lerpColors(base, red, seen); mark.visible = seen > 0.5;
          c.position.set(lerp(Math.min(x, 0.5), 1.85, k), lerp(1.2, 0.66, k) + 1.35 * arc(k), 1.9 * k); c.rotation.set(-1.42 * s(k, 0.2, 1), lerp(0.5, 0, k), 0.1 * Math.sin(k * 6));
        }
        size(c, s(u, 0, 0.05) * (1 - s(u, 0.95, 1)));
      });
      lamp.color.set(alarm > 0.5 ? C.red : C.mint); beam.material.color.set(alarm > 0.5 ? C.red : C.mint); beam.material.opacity = 0.3 + 0.18 * Math.sin(t * 5);
      gate.position.x = 0.03 * Math.sin(t * 40) * on(alarm, 0.05, 0.95, 0.05);
    };
  } },

  // employee attrition: nine people on each side; two walk out of the unhappy team, one out of the happy one (22.84% and 11.33%)
  attrition: { still: 4.3, fov: 25.5, yaw: -0.08, look: [0, 1.25, 0], build(g) {
    const side = (dir, color, happy, leavers) => {
      const X = dir * 1.85, m = put(g, group(), X, 0, 0);
      put(m, box(2.9, 0.34, 2.5, C.white, 0.14), 0, 0.17, 0);
      const face = put(m, group(), 0, 2.5, -1.05); put(m, cyl(0.07, 2.1, C.ink), 0, 1.2, -1.12);
      const head = put(face, cyl(0.68, 0.2, color)); head.rotation.x = Math.PI / 2;
      for (const x of [-0.24, 0.24]) put(face, ball(0.085, C.ink), x, 0.14, 0.11);
      const b = happy ? -1 : 1; put(face, tube([[-0.3, -0.2 - 0.05 * b, 0.12], [0, -0.2 + 0.11 * b, 0.12], [0.3, -0.2 - 0.05 * b, 0.12]], 0.045, C.ink, 20));
      const people = range(9).map((i) => { const gone = leavers.indexOf(i), p = put(m, peg(gone < 0 ? (i % 2 ? C.cobalt : C.butter) : C.coral)); p.userData = { x: -0.9 + (i % 3) * 0.9, z: -0.62 + Math.floor(i / 3) * 0.72, gone }; return p; });
      return { face, people, dir };
    };
    const teams = [side(-1, C.coral, false, [6, 3]), side(1, C.mint, true, [8])];
    return (t) => {
      const p = (t / 10) % 1;
      teams.forEach(({ face, people, dir }, k) => {
        face.rotation.z = 0.09 * Math.sin(t * 1.4 + k); face.position.y = 2.5 + 0.04 * Math.sin(t * 2 + k * 2);
        people.forEach((q, i) => {
          const { x, z, gone } = q.userData; q.position.set(x, 0.34 + 0.04 * Math.abs(Math.sin(t * 2.6 + i * 1.7 + k)), z); q.rotation.z = 0; let v = 1;
          if (gone >= 0) {
            const a = 0.12 + gone * 0.2, w = s(p, a, a + 0.22), back = s(p, 0.93, 0.99);
            const walk = 1.5 * w; q.position.x = x + dir * walk; q.position.z = z + 0.5 * w; q.position.y = 0.34 - 0.34 * s(walk, 0.45, 0.8) + 0.13 * Math.abs(Math.sin(w * 16)) * (w < 1 ? 1 : 0); q.rotation.z = 0.1 * Math.sin(w * 16);
            v = (1 - s(walk, 0.55, 0.95)) * (1 - s(p, 0.86, 0.91)) + back; if (p > 0.91) q.position.set(x, 0.34, z);
          }
          size(q, v);
        });
      });
    };
  } },

  // amazon sales: the price stacks end up far apart, the stars above them stay level (cables 4.15, irons 4.13, phones 4.1, TVs 4.21)
  prices: { still: 8.6, yaw: -0.14, look: [0, 1.85, 0], eye: [0, 4.5, 12.3], build(g) {
    const X = (i) => -2.55 + i * 1.7, N = [1, 1, 8, 13], rate = [4.15, 4.13, 4.1, 4.21]; put(g, box(7.1, 0.28, 1.7, C.ink, 0.13), 0, 0.14, 0);
    for (const x of [-3.36, 3.36]) put(g, cyl(0.08, 3.9, C.white), x, 2.1, -0.1); put(g, box(6.9, 0.14, 0.14, C.white, 0.05), 0, 3.98, -0.1);
    const coins = N.flatMap((n, i) => range(n).map((k) => ({ m: put(g, cyl(0.54, 0.15, k % 2 ? C.white : JADE), X(i), 0, 0), y: 0.36 + k * 0.155, at: 0.03 + (k / 13) * 0.5 + i * 0.012 })));
    const stars = N.map((_, i) => { put(g, plate(['Cables', 'Irons', 'Phones', 'TVs'][i], 1.24, 0.42, C.white, { size: 0.28, d: 0.07, r: 0.12 }), X(i), 0.22, 1); const st = put(g, group()); put(st, star(0.46, C.butter)); put(st, cyl(0.02, 0.62, C.ink), 0, 0.66, -0.05); return st; });
    return (t) => {
      const p = (t / 13) % 1, out = s(p, 0.93, 0.99);
      coins.forEach(({ m, y, at }) => { const k = clamp((p - at) / 0.06); m.position.y = lerp(lerp(y + 0.35, y, k * k), 0.2, out); size(m, s(k, 0, 0.4)); m.visible = k > 0 && out < 0.97; });
      stars.forEach((st, i) => { st.position.set(X(i), 3.05 + (rate[i] - 4.15), 0); st.rotation.y = 0.4 * Math.sin(t * 1.1 + i * 1.3); });
    };
  } },

  // used car prices: a car drives in with a question mark and comes out with a price tag
  cars: { still: 3.3, fov: 25, yaw: -0.22, look: [0, 1.35, 0], build(g) {
    put(g, box(7.3, 0.3, 1.9, C.ink, 0.14), 0, 0.15, 0); range(7).forEach((i) => put(g, box(0.5, 0.03, 0.1, C.white, 0.01), -3 + i, 0.31, 0.78));
    const gate = put(g, group(), 0, 0.3, 0);
    for (const z of [-1.05, 1.05]) for (const x of [-0.62, 0.62]) put(gate, box(0.24, 2.2, 0.24, C.white, 0.09), x, 1.1, z); put(gate, box(1.7, 0.66, 2.5, C.cobalt, 0.22), 0, 2.4, 0);
    const dial = put(gate, group(), 0, 2.42, 1.3); const f = put(dial, cyl(0.46, 0.12, C.white)); f.rotation.x = Math.PI / 2; const hand = put(dial, group(), 0, -0.1, 0.1); put(hand, box(0.07, 0.38, 0.05, C.coral, 0.02), 0, 0.17, 0); put(dial, ball(0.07, C.ink), 0, -0.1, 0.12);
    const cars = [[C.coral, 1, '€'], [C.lilac, 1.14, '€€€'], [C.sky, 0.92, '€€']].map(([color, k, tag]) => {
      const c = put(g, group()), w = 1.62 * k; put(c, box(w, 0.46, 0.96, color, 0.17), 0, 0.42, 0); put(c, box(w * 0.58, 0.44, 0.82, C.white, 0.16), -0.06 * w, 0.78, 0); put(c, box(w * 0.5, 0.26, 0.84, C.ink, 0.07), -0.06 * w, 0.78, 0); put(c, box(0.07, 0.3, 0.85, C.white, 0.02), -0.06 * w, 0.78, 0);
      for (const z of [-0.3, 0.3]) put(c, ball(0.085, C.butter), w / 2 - 0.02, 0.45, z);
      const wheels = [-1, 1].flatMap((x) => [-1, 1].map((z) => { const h = put(c, group(), x * w * 0.3, 0.22, z * 0.46), r = put(h, cyl(0.22, 0.16, C.ink)); r.rotation.x = Math.PI / 2; for (const a of [0, Math.PI / 2]) { const b = put(h, box(0.26, 0.06, 0.18, C.white, 0.02)); b.rotation.z = a; } return h; }));
      return { c, wheels, ask: put(g, bubble('?', 0.78, 0.66, C.white, { size: 0.44 })), tag: put(g, plate(tag, 0.5 + tag.length * 0.3, 0.6, C.butter, { size: 0.42, d: 0.12, r: 0.14 })), len: w };
    });
    return (t) => {
      let busy = 0;
      cars.forEach(({ c, wheels, ask, tag }, i) => {
        const u = (i / 3 + t / 11) % 1, x = -2.95 + 5.9 * u, z = s(u, 0, 0.06) * (1 - s(u, 0.94, 1)), hop = 0.02 * Math.sin(t * 14 + i);
        c.position.set(x, 0.3 + hop, 0); size(c, z); wheels.forEach((w) => (w.rotation.z = -x / 0.22));
        ask.position.set(x, 2.02 + 0.05 * Math.sin(t * 3 + i), 0); size(ask, z * (1 - s(x, -1.35, -0.95)));
        tag.position.set(x, 1.95 + 0.05 * Math.sin(t * 3 + i), 0); tag.rotation.z = 0.08 * Math.sin(t * 2.4 + i); size(tag, z * pop(s(x, 1.1, 1.75)));
        busy = Math.max(busy, 1 - Math.min(1, Math.abs(x) / 1.2));
      });
      hand.rotation.z = lerp(1.1, -1.1, busy) + 0.12 * Math.sin(t * 18) * busy; gate.scale.y = 1 + 0.015 * Math.sin(t * 20) * busy;
    };
  } },

  // video game sales: 41 discs dealt out as the regions really split (49, 27, 14 and 9 percent)
  games: { still: 7.2, yaw: -0.14, look: [0, 1.72, 0], eye: [0, 4.5, 12.3], build(g) {
    const X = (i) => -2.6 + i * 1.72, N = [20, 11, 6, 4], tone = [C.cobalt, C.butter, C.mint, C.lilac]; put(g, box(7.2, 0.28, 1.8, C.white, 0.13), 0, 0.14, 0);
    ['N. America', 'Europe', 'Japan', 'Other'].forEach((w, i) => put(g, plate(w, i ? 1.2 : 1.5, 0.42, C.white, { size: 0.26, d: 0.07, r: 0.12 }), X(i), 0.22, 1.04));
    const discs = N.flatMap((n, i) => range(n).map((k) => { const d = put(g, group()); put(d, cyl(0.62, 0.12, k % 5 === 4 ? C.white : tone[i])); return { d, x: X(i), y: 0.36 + k * 0.15, at: (k / 20) * 0.45 + i * 0.012 }; }));
    const caps = N.map((n, i) => { const c = put(g, cyl(0.2, 0.05, C.ink), X(i), 0.36 + n * 0.15 - 0.045, 0); return c; });
    const pad = put(g, group(), 1.75, 2.75, 1.05); put(pad, box(2.1, 0.86, 0.4, C.ink, 0.2)); for (const k of [-1, 1]) { const h = put(pad, box(0.62, 1.05, 0.42, C.ink, 0.2), k * 0.86, -0.24, 0); h.rotation.z = k * 0.3; }
    put(pad, box(0.44, 0.14, 0.1, C.white, 0.04), -0.62, 0.06, 0.22); put(pad, box(0.14, 0.44, 0.1, C.white, 0.04), -0.62, 0.06, 0.22);
    const keys = [[0, 0.17, C.coral], [0.17, 0, C.butter], [0, -0.17, C.mint], [-0.17, 0, C.sky]].map(([x, y, c]) => put(pad, ball(0.095, c), 0.62 + x, 0.06 + y, 0.22));
    const stick = put(pad, group(), 0, -0.18, 0.2); put(stick, ball(0.17, C.white));
    return (t) => {
      const p = (t / 11) % 1, out = s(p, 0.93, 0.99);
      discs.forEach(({ d, x, y, at }) => { const k = clamp((p - at - 0.02) / 0.09); d.position.set(x, lerp(lerp(4.1, y, k * k), 0.2, out), 0); d.visible = k > 0 && out < 0.97; });
      caps.forEach((c, i) => size(c, s(p, (N[i] / 20) * 0.45 + 0.12, (N[i] / 20) * 0.45 + 0.15) * (1 - s(p, 0.91, 0.935))));
      pad.rotation.set(0.1 * Math.sin(t * 1.3), 0.22 * Math.sin(t * 0.9), 0.12 * Math.sin(t * 1.7)); pad.position.y = 2.75 + 0.07 * Math.sin(t * 2);
      keys.forEach((b, i) => (b.position.z = 0.22 - 0.06 * on((t * 0.9 + i / 4) % 1, 0, 0.22, 0.05))); stick.position.x = 0.07 * Math.sin(t * 2.6); stick.position.y = -0.18 + 0.07 * Math.cos(t * 2.1);
    };
  } },

  // the last screen: a letter lands in the box and the flag goes up
  post: { still: 4.6, yaw: -0.36, look: [0, 1.6, 0], build(g) {
    put(g, cyl(1.3, 0.2, C.white, 1.2), 0.7, 0.1, 0); put(g, box(0.3, 1.5, 0.3, C.white, 0.06), 0.7, 0.9, 0);
    const m = put(g, group(), 0.7, 1.62, 0), hood = mesh(new T.CylinderGeometry(0.66, 0.66, 2.1, 40, 1, false, 0, Math.PI), C.coral); hood.rotation.set(0, 0, Math.PI / 2); put(m, hood, 0, 0.62, 0); put(m, box(2.1, 0.72, 1.32, C.coral, 0.06), 0, 0.33, 0);
    put(m, box(0.06, 0.86, 1.02, C.ink, 0.02), -1.04, 0.56, 0);
    const door = put(m, group(), -1.08, 0.06, 0); put(door, box(0.09, 1.08, 1.2, C.butter, 0.04), 0, 0.54, 0);
    const flag = put(m, group(), 0.55, 0.5, 0.72); put(flag, box(0.09, 0.95, 0.07, C.white, 0.02), 0, 0.42, 0); put(flag, box(0.5, 0.34, 0.08, C.butter, 0.04), 0.2, 0.78, 0);
    const mail = range(3).map((i) => { const e = put(g, group()); put(e, slab(1.05, 0.7, [C.white, C.sky, C.white][i], { d: 0.06, r: 0.06 })); put(e, tube([[-0.48, 0.3, 0.07], [0, -0.04, 0.08], [0, -0.04, 0.08], [0.48, 0.3, 0.07]], 0.025, C.ink, 24)); put(e, ball(0.09, C.coral), 0, -0.05, 0.07); return e; });
    range(3).forEach((i) => { const q = put(g, page(0.95, 1.2, { lines: 6, mark: i === 2 ? 3 : -1 }), -2.35, 0.07 + i * 0.09, 0.9); q.rotation.set(-Math.PI / 2, 0, [0.2, -0.1, 0.05][i]); });
    return (t) => {
      let open = 0, got = 0;
      mail.forEach((e, i) => { const u = (t / 9 + i / 3) % 1, k = s(u, 0.06, 0.6); e.position.set(lerp(-2.7, 0.3, k), lerp(1.2, 2.02, k) + 1.15 * arc(k), lerp(0.9, 0, k)); e.rotation.set(0, lerp(0.4, 1.45, s(k, 0.55, 0.95)), 0.22 * Math.sin(k * 9) * (1 - k)); size(e, s(u, 0.03, 0.12) * (1 - s(k, 0.84, 0.95)) * lerp(1, 0.82, k)); open = Math.max(open, on(u, 0.3, 0.68, 0.08)); got = Math.max(got, on(u, 0.6, 0.9, 0.06)); });
      door.rotation.z = 1.75 * open; flag.rotation.z = -1.5 * (1 - got); m.rotation.z = 0.02 * Math.sin(t * 22) * on(got, 0.05, 0.95, 0.05);
    };
  } },
};
