// Signals over the roof, with real physics. Glowing waves in the six room colours fly in through the night and hit the sign.
// "Signal" has six letters and there are six services, so every service has its own letter. A hit flattens the wave to zero and sets
// particles free: they have weight, bounce off the letters, the people and the buttons, and come to rest on the roof.
// Sizes are in metres, as in the 3D scene: the picture is 8.7 m wide and 5 m high, x runs from -4.35 to 4.35, y is the height.
const W = 8.7, H = 5, CELLS = [218, 125], TAU = Math.PI * 2, LONG = 1.15, RAIL = 1.05, MAST = { x: 3.17, y: 4.34 };
const COLOURS = [[46, 224, 140], [92, 138, 255], [255, 184, 31], [255, 70, 96], [255, 134, 104], [184, 160, 255], [255, 244, 222]];      // floors 9 to 4, then warm white
const LETTERS = [[-2.27, 2.98], [-1.88, 3.02], [-1.44, 2.8], [-.87, 2.8], [-.3, 2.8], [.13, 3], [.73, 2.98], [1.27, 2.8], [1.76, 2.8], [2.23, 2.8]];                 // S i g n a l  Z e r o (from art/shape.py)
const rgb = (c, a, white = 0) => `rgb(${c.map(v => Math.round(v + (255 - v) * white)).join(' ')} / ${a})`, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export async function createSignals(canvas) {
  const roof = canvas.parentElement, hero = roof.closest('section'), g = canvas.getContext('2d'); if (!g) return null;
  const answer = await fetch('/photos/roof-shape.bin'); if (!answer.ok) return null; const shape = new Uint8Array(await answer.arrayBuffer());      // how far every spot is from the nearest solid edge

  // --- the world -------------------------------------------------------------------------------------------------------------
  let u = 1, k = 1, ox = 0, oy = 0, wide = 0, high = 0, left = 0, right = 0, sky = 0, quality = 1, dots = 1, blocks = [], quiet = null;
  const X = x => ox + (x + W / 2) * u, Y = y => oy + (H - y) * u;
  function measure() {
    const h = hero.getBoundingClientRect(), r = { left: roof.offsetLeft, top: roof.offsetTop, width: roof.offsetWidth };
    wide = h.width; high = h.height; u = r.width / W; k = Math.max(u, 88); ox = r.left; oy = r.top; left = -ox / u - W / 2; right = left + wide / u; sky = H + oy / u;
    dots = Math.min(devicePixelRatio, 2, Math.sqrt(2.6e6 / (wide * high))) * quality; canvas.style.cssText = `left:${-ox}px;top:${-oy}px;width:${wide}px;height:${high}px`; canvas.width = Math.round(wide * dots); canvas.height = Math.round(high * dots);
    const box = el => { const b = el.getBoundingClientRect(); return { x1: (b.left - h.left - ox) / u - W / 2, x2: (b.right - h.left - ox) / u - W / 2, y1: H - (b.bottom - h.top - oy) / u, y2: H - (b.top - h.top - oy) / u }; };
    blocks = [...hero.querySelectorAll('.button')].map(box); quiet = box(hero.querySelector('.words p'));                                                        // buttons are solid, and waves dim behind the paragraph
  }
  const cell = (i, j) => (shape[clamp(j, 0, CELLS[1] - 1) * CELLS[0] + clamp(i, 0, CELLS[0] - 1)] - 128) / 254;
  function gap(x, y) {                                                                                                                                          // distance to the letters, the people and the Telugu sign
    const a = (x / W + .5) * CELLS[0] - .5, b = (1 - y / H) * CELLS[1] - .5; if (a < 0 || b < 0 || a > CELLS[0] - 1 || b > CELLS[1] - 1) return .5;
    const i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j; return (cell(i, j) * (1 - s) + cell(i + 1, j) * s) * (1 - t) + (cell(i, j + 1) * (1 - s) + cell(i + 1, j + 1) * s) * t;
  }

  // --- what moves ------------------------------------------------------------------------------------------------------------
  const waves = [], sparks = [], arcs = [], glows = [], finger = { on: false, x: 0, y: 0, vx: 0, vy: 0, at: 0, pull: 0 }; let motes = [], most = 460, clock = 0, next = .2, turn = 0, taps = 0, touched = 0, plan = [];
  const fresh = (m = {}) => Object.assign(m, { x: rand(left - .2, right + .2), y: rand(2.6, sky + .2), vx: 0, vy: 0, r: rand(.006, .013), c: Math.random() < .3 ? 2 : 6, seed: rand(0, 99) });
  function send(letter, colour, from, flight) {                                                                                                                 // throw a wave so that it lands on its letter
    if (!from && !flight && right > 3.5 && Math.random() < .4) { from = MAST; arcs.push({ ...MAST, a: Math.PI / 2, r: .1, v: 2, life: .9, c: colour }); glows.push({ ...MAST, c: colour, life: .8 }); }      // where there is room for it, the mast on the roof sends too
    const [tx, ty] = LETTERS[letter], side = Math.random(), narrow = right - left < 6.4, x = from ? from.x : side < .3 ? left - .7 : side < .6 ? right + .7 : rand(left, right), y = from ? from.y : side < .6 ? rand(3.6, sky) : sky + .7;
    const px = tx + rand(-.1, .1), py = ty + .05, far = Math.hypot(px - x, py - y), time = flight || clamp(far / (narrow ? 4.4 : 5.2), .55, 2.1), gx = rand(-1.6, 1.6), gy = -rand(1.8, 3.4);
    waves.push({ x, y, vx: (px - x) / time - gx * time / 2, vy: (py - y) / time - gy * time / 2, gx, gy, tx: px, ty: py, c: colour, age: 0, time, trail: [], path: 0, flat: 1, hit: 0, beat: rand(0, 9) });
  }
  function burst(x, y, nx, ny, vx, vy, c, many) {
    const base = Math.atan2(ny, nx); arcs.push({ x, y, a: base, r: .1, v: 2.5, life: 1, c }); glows.push({ x, y, c, life: 1 });
    for (let i = 0; i < many * quality && sparks.length < most; i++) { const a = base + rand(-1.45, 1.45), v = rand(.8, 5.4) * (Math.random() < .3 ? 1.15 : .8), near = Math.random() < .34, big = Math.random() < .24; sparks.push({ x: x + nx * .04, y: y + ny * .04, vx: Math.cos(a) * v + vx * .12, vy: Math.sin(a) * v + vy * .05, big, r: (big ? .031 : .018) * k / u, c: Math.random() < .12 ? 6 : c, life: 0, end: rand(1.8, 4.2), near, rail: near && Math.random() < .55, floor: near ? rand(.1, .3) : rand(.3, .62), hop: rand(.4, .66) }); }
  }
  function push(x, y, r, width, power) {                                                                                                                        // a radio front moves what it passes
    for (const list of [motes, sparks]) for (const p of list) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1; if (Math.abs(d - r) < width) { p.vx += dx / d * power; p.vy += dy / d * power; } }
  }

  const grid = new Map();
  function bump() {                                                                                                                                             // particles are solid too: they knock into each other and pile up
    const size = .075 * k / u; grid.clear(); for (const p of sparks) { if (p.near) continue; const key = Math.floor(p.x / size) * 4096 + Math.floor(p.y / size); const list = grid.get(key); if (list) list.push(p); else grid.set(key, [p]); }
    for (const [key, list] of grid) for (const other of [key, key + 1, key + 4095, key + 4096, key + 4097]) {
      const mates = grid.get(other); if (!mates) continue;
      for (let i = 0; i < list.length; i++) for (let j = other === key ? i + 1 : 0; j < mates.length; j++) {
        const a = list[i], b = mates[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), over = a.r + b.r - d; if (over <= 0) continue;
        const nx = d > .0005 ? dx / d : .7, ny = d > .0005 ? dy / d : .7, m = a.big === b.big ? .5 : a.big ? .2 : .8, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * over * m; a.y -= ny * over * m; b.x += nx * over * (1 - m); b.y += ny * over * (1 - m);
        if (v < 0) { const f = -v * 1.35; a.vx -= f * m * nx; a.vy -= f * m * ny; b.vx += f * (1 - m) * nx; b.vy += f * (1 - m) * ny; }
      }
    }
  }

  // --- one step of physics ---------------------------------------------------------------------------------------------------
  function step(dt) {
    clock += dt; finger.pull += ((finger.on ? 1 : 0) - finger.pull) * Math.min(1, dt * 9);
    if (clock > next && clock - touched < 45) {                                                                                                                                         // the score: six in a row across "Signal", then single ones
      if (turn % 9 === 0) { for (let i = 0; i < 6; i++) plan.push([clock + i * .2, i, i, 1.7]); next = clock + 2.6; } else { plan.push([clock, Math.floor(rand(0, 10)), Math.floor(rand(0, 6))]); next = clock + rand(.34, .74); } turn++;
    }
    for (let i = plan.length - 1; i >= 0; i--) if (clock >= plan[i][0]) { send(plan[i][1], plan[i][2], null, plan[i][3]); plan.splice(i, 1); }

    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]; w.age += dt;
      if (!w.hit) {
        const dx = w.tx - w.x, dy = w.ty - w.y, d = Math.hypot(dx, dy) || 1, home = w.age > w.time * .55 ? 7 : 0; w.vx += (w.gx + dx / d * home) * dt; w.vy += (w.gy + dy / d * home) * dt;
        if (finger.pull > .02) { const fx = finger.x - w.x, fy = finger.y - w.y, f = Math.hypot(fx, fy) || 1; if (f < 2.4) { const p = 30 * finger.pull * (1 - f / 2.4); w.vx += (fx / f * p - fy / f * p * .5) * dt; w.vy += (fy / f * p + fx / f * p * .5) * dt; } }
        const v = Math.hypot(w.vx, w.vy); if (v > 8.5) { w.vx *= 8.5 / v; w.vy *= 8.5 / v; } w.x += w.vx * dt; w.y += w.vy * dt; w.path += Math.hypot(w.vx, w.vy) * dt; w.trail.push(w.x, w.y, w.path); if (w.trail.length > 330) w.trail.splice(0, 3);
        const near = gap(w.x, w.y);
        if (near < .03 && w.y < 3.3) { const e = .04, nx = gap(w.x + e, w.y) - gap(w.x - e, w.y), ny = gap(w.x, w.y + e) - gap(w.x, w.y - e), n = Math.hypot(nx, ny) || 1; w.hit = 1; burst(w.x, w.y, nx / n, ny / n + .35, w.vx, w.vy, w.c, 38); }
        else if (w.y < .1 || w.x < left - 2.5 || w.x > right + 2.5 || w.age > 6) w.hit = 1;
      } else { w.path += 5.6 * dt; w.flat = Math.max(0, w.flat - dt * 5); }                                                                                     // the wave runs into the letter and goes flat: zero
      while (w.trail.length > 3 && w.path - w.trail[2] > LONG * k / u + .1) w.trail.splice(0, 3); if (w.hit && w.trail.length <= 6) waves.splice(i, 1);
    }

    const pull = finger.pull, drag = Math.exp(-.32 * dt);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]; p.life += dt; if (p.life > p.end || p.x < left - 1 || p.x > right + 1) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue; }
      p.vy -= 7.4 * dt; p.vx *= drag; p.vy *= drag;
      if (pull > .02) { const fx = finger.x - p.x, fy = finger.y - p.y, f = Math.hypot(fx, fy) || 1; if (f < 1.7) { const a = 34 * pull * (1 - f / 1.7), s = Math.min(1, f / .25); p.vx += (fx / f * a * s - fy / f * a * .55 + finger.vx * .8) * dt; p.vy += (fy / f * a * s + fx / f * a * .55 + finger.vy * .8 + 5 * pull) * dt; } }
      const from = p.y; p.x += p.vx * dt; p.y += p.vy * dt; const d = p.near ? 1 : gap(p.x, p.y) - p.r;                                                     // a third of them fly in front of the sign: they fall past it, onto the railing and the roof
      if (p.rail && from >= RAIL && p.y < RAIL && p.vy < 0) { p.y = RAIL; p.vy *= -p.hop; p.rail = Math.random() < .5; }
      if (d < 0) {
        const e = .04; let nx = gap(p.x + e, p.y) - gap(p.x - e, p.y), ny = gap(p.x, p.y + e) - gap(p.x, p.y - e); const n = Math.hypot(nx, ny); if (n > .0001) { nx /= n; ny /= n; } else { nx = 0; ny = 1; }
        p.x -= nx * d; p.y -= ny * d; const v = p.vx * nx + p.vy * ny; if (v < 0) { const roll = 1 - Math.min(.12, .004 + .05 * -v), tx = p.vx - v * nx, ty = p.vy - v * ny; p.vx = tx * roll - v * nx * p.hop; p.vy = ty * roll - v * ny * p.hop; }      // a hard hit rubs, a rolling ball rolls on
      }
      for (const b of blocks) if (p.x > b.x1 && p.x < b.x2 && p.y > b.y1 && p.y < b.y2) { const up = b.y2 - p.y, down = p.y - b.y1, l = p.x - b.x1, r = b.x2 - p.x, m = Math.min(up, down, l, r); if (m === up) { p.y = b.y2; p.vy = Math.abs(p.vy) * p.hop; } else if (m === down) { p.y = b.y1; p.vy = -Math.abs(p.vy) * p.hop; } else if (m === l) { p.x = b.x1; p.vx = -Math.abs(p.vx) * p.hop; } else { p.x = b.x2; p.vx = Math.abs(p.vx) * p.hop; } }
      if (p.y < p.floor && p.vy < 0) { p.y = p.floor; p.vy *= -p.hop; p.vx *= 1 - Math.min(.2, .01 + .1 * Math.abs(p.vy)); }
    }

    bump(); for (const m of motes) {                                                                                                                            // dust in the air: it drifts, and everything that passes stirs it
      const wx = Math.sin(m.y * 1.7 + clock * .33 + m.seed) * .16, wy = Math.cos(m.x * 1.3 - clock * .27 + m.seed) * .12 + .03; m.vx += (wx - m.vx) * 1.5 * dt; m.vy += (wy - m.vy) * 1.5 * dt;
      for (const w of waves) if (!w.hit) { const dx = m.x - w.x, dy = m.y - w.y, q = dx * dx + dy * dy; if (q < .36) { const s = (1 - q / .36) * 3.4 * dt; m.vx += (w.vx * .5 - dy * 3) * s; m.vy += (w.vy * .5 + dx * 3) * s; } }
      if (pull > .02) { const fx = finger.x - m.x, fy = finger.y - m.y, f = Math.hypot(fx, fy) || 1; if (f < 2) { const a = 11 * pull * (1 - f / 2) * Math.min(1, f / .4); m.vx += (fx / f * a - fy / f * a * 1.1) * dt; m.vy += (fy / f * a + fx / f * a * 1.1) * dt; } }
      m.x += m.vx * dt; m.y += m.vy * dt; if (m.x < left - .4) m.x = right + .3; else if (m.x > right + .4) m.x = left - .3; if (m.y > sky + .5) m.y = 2.5; else if (m.y < 2.3) m.y = sky + .4;
    }
    for (let i = arcs.length - 1; i >= 0; i--) { const a = arcs[i], was = a.r; a.r += a.v * dt; a.v *= Math.exp(-1.9 * dt); a.life -= dt * 1.25; push(a.x, a.y, (was + a.r) / 2, .09, 5.5 * a.life * dt); if (a.life <= 0) arcs.splice(i, 1); }
    for (let i = glows.length - 1; i >= 0; i--) if ((glows[i].life -= dt * 2.1) <= 0) glows.splice(i, 1);
  }

  // --- drawing ---------------------------------------------------------------------------------------------------------------
  const lamps = COLOURS.map(c => { const s = document.createElement('canvas'), q = s.getContext('2d'); s.width = s.height = 64; const f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, rgb(c, .85, .55)); f.addColorStop(.25, rgb(c, .42)); f.addColorStop(1, rgb(c, 0)); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return s; });
  const lamp = (c, x, y, r, a) => { g.globalAlpha = a; g.drawImage(lamps[c], x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
  const calm = (x, y) => (quiet && x > quiet.x1 - .1 && x < quiet.x2 + .1 && y > quiet.y1 - .05 && y < quiet.y2 + .05 ? .34 : 1);
  function draw() {
    g.setTransform(dots, 0, 0, dots, 0, 0); g.clearRect(0, 0, wide, high); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
    for (const c of [2, 6]) for (let l = 0; l < 3; l++) {
      g.beginPath(); let any = false;
      for (const m of motes) { if (m.c !== c) continue; const t = .5 + .5 * Math.sin(clock * 2.1 + m.seed * 7), v = Math.hypot(m.vx, m.vy), a = clamp((.22 + t * .5 + v * .3) * calm(m.x, m.y), 0, 1); if (Math.min(2, Math.floor(a * 3)) !== l) continue; const x = X(m.x), y = Y(m.y), far = .03 * Math.min(1, 1.4 / (v + .01)); g.moveTo(x, y); g.lineTo(x - m.vx * k * far + .01, y + m.vy * k * far); any = true; }
      if (any) { g.strokeStyle = rgb(COLOURS[c], (l + 1) * .26); g.lineWidth = .02 * k; g.stroke(); }
    }

    for (const w of waves) {                                                                                                                                    // a signal: a ribbon that swings across its own path, high in the middle, flat at both ends
      const t = w.trail, end = t.length - 3; if (end < 6) continue; const long = LONG * k / u, pts = []; let j = end;
      for (let i = 0; i <= 66; i++) {
        const a = i / 66, at = w.path - a * long; if (at > t[end + 2]) continue; while (j > 0 && t[j + 2] > at) j -= 3; if (t[j + 2] > at) break;
        const n = Math.min(end, j + 3), f = n === j ? 0 : (at - t[j + 2]) / (t[n + 2] - t[j + 2] || 1), p = Math.max(0, j - 9), q = Math.min(end, j + 12), dx = t[q] - t[p], dy = t[q + 1] - t[p + 1], d = Math.hypot(dx, dy) || 1, s = Math.sin(a * 3.25 * TAU - clock * 15 + w.beat) * Math.sin(Math.PI * a ** .8) ** 1.1 * .1 * k * w.flat;
        pts.push(X(t[j] + (t[n] - t[j]) * f) - dy / d * s, Y(t[j + 1] + (t[n + 1] - t[j + 1]) * f) - dx / d * s, a);
      }
      const z = pts.length - 3; if (z < 6) continue; const fade = (white, alpha) => { const f = g.createLinearGradient(pts[0], pts[1], pts[z], pts[z + 1]); for (let i = 0; i <= 5; i++) { const q = Math.round(z / 3 * i / 5) * 3; f.addColorStop(i / 5, rgb(COLOURS[w.c], (alpha * (1 - pts[q + 2]) ** 1.1 * calm((pts[q] - ox) / u - W / 2, H - (pts[q + 1] - oy) / u)).toFixed(3), white)); } return f; };
      g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 3; i <= z; i += 3) g.lineTo(pts[i], pts[i + 1]); for (const [thick, alpha, white] of [[.2, .13, 0], [.085, .36, 0], [.031, 1, .42]]) { g.strokeStyle = fade(white, alpha); g.lineWidth = thick * k; g.stroke(); }
      if (!w.hit) lamp(w.c, pts[0], pts[1], .34 * k, .95 * calm(w.x, w.y));
    }

    // particles: a soft light first, then a solid coloured ball on top. Sorted by colour and age, so a few strokes draw them all
    const rows = Array.from({ length: COLOURS.length * 3 }, () => []); for (const p of sparks) { const l = calm(p.x, p.y) < 1 ? 0 : 1 - p.life / p.end; rows[p.c * 3 + (l > .5 ? 2 : l > .2 ? 1 : 0)].push(p); }
    for (const p of sparks) lamp(p.c, X(p.x), Y(p.y), (p.big ? .16 : .1) * k, (.2 + .5 * Math.min(1, Math.hypot(p.vx, p.vy) / 2)) * Math.min(1, (1 - p.life / p.end) * 2.4) * calm(p.x, p.y)); g.globalCompositeOperation = 'source-over';
    rows.forEach((list, i) => { if (list.length) { g.strokeStyle = rgb(COLOURS[Math.floor(i / 3)], [.34, .75, 1][i % 3], .3); for (const big of [0, 1]) { g.beginPath(); for (const p of list) if ((p.big ? 1 : 0) === big) { const x = X(p.x), y = Y(p.y), v = Math.hypot(p.vx, p.vy), far = .0095 * Math.min(1, 4 / (v + .01)); g.moveTo(x, y); g.lineTo(x - p.vx * k * far + .01, y + p.vy * k * far); } g.lineWidth = (big ? .062 : .036) * k; g.stroke(); } } });
    g.globalCompositeOperation = 'lighter';
    for (const f of glows) lamp(f.c, X(f.x), Y(f.y), (.4 + (1 - f.life) * .55) * k, f.life ** 1.5);
    for (const a of arcs) for (let i = 0; i < 3; i++) { const r = (a.r - i * .17) * k; if (r <= 1) continue; g.beginPath(); g.arc(X(a.x), Y(a.y), r, -a.a - .72, -a.a + .72); g.strokeStyle = rgb(COLOURS[a.c], a.life ** 1.3 * (.9 - i * .18), .25); g.lineWidth = .03 * k; g.stroke(); }      // the same three arcs as on every signal icon
    g.globalCompositeOperation = 'source-over';
  }

  // --- running, and people ---------------------------------------------------------------------------------------------------
  let on = false, frame = 0, last = 0, rest = 0, seen = false, slow = 0, count = 0; const undo = [], listen = (t, type, fn) => { t.addEventListener(type, fn, { passive: true }); undo.push(() => t.removeEventListener(type, fn)); };
  function tick(now) {
    if (!on) return; frame = requestAnimationFrame(tick); const ms = clamp(now - last, 0, 50); last = now; rest += ms / 1000; let n = 0; while (rest >= 1 / 120 && n++ < 6) { step(1 / 120); rest -= 1 / 120; } if (rest > .02) rest = 0; draw(); finger.vx *= .86; finger.vy *= .86;
    if (clock - touched > 45 && !waves.length && !sparks.length && !arcs.length) { on = false; return; }                                                       // nobody there: rest, and spare the battery, until someone moves again
    slow += ms > 25; if (++count < 50) return; const bad = slow > 25; slow = count = 0; if (!bad) return;                                                        // a device that can't keep up draws fewer and coarser particles, and stops if that isn't enough
    if (quality > .5) { quality *= .72; most = Math.round(most * .6); motes.length = Math.round(motes.length * .6); measure(); } else { api.stop(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); api.off = true; }
  }
  const api = {
    start() { if (on || api.off) return; on = true; last = performance.now(); frame = requestAnimationFrame(tick); }, stop() { on = false; cancelAnimationFrame(frame); },
    destroy() { api.stop(); undo.forEach(f => f()); },
  };
  const run = () => (seen && !document.hidden ? api.start() : api.stop()), wake = () => { touched = clock; if (next < clock) next = clock; if (!on) run(); }, touchAt = (cx, cy) => { const b = hero.getBoundingClientRect(), x = (cx - b.left - ox) / u - W / 2, y = H - (cy - b.top - oy) / u, now = performance.now(), dt = Math.max(8, now - finger.at) / 1000; wake(); if (dt < .1) { finger.vx = clamp((x - finger.x) / dt, -14, 14); finger.vy = clamp((y - finger.y) / dt, -14, 14); } finger.x = x; finger.y = y; finger.at = now; };
  measure(); motes = Array.from({ length: wide < 700 ? 90 : 190 }, () => fresh()); if (wide >= 700) most = 760;
  const watch = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; run(); }); watch.observe(hero); undo.push(() => watch.disconnect()); const sized = new ResizeObserver(measure); sized.observe(hero); undo.push(() => sized.disconnect()); listen(document, 'visibilitychange', run);
  listen(hero, 'touchstart', e => { touchAt(e.touches[0].clientX, e.touches[0].clientY); finger.vx = finger.vy = 0; finger.on = true; }); listen(hero, 'touchmove', e => touchAt(e.touches[0].clientX, e.touches[0].clientY)); for (const t of ['touchend', 'touchcancel']) listen(hero, t, () => { finger.on = false; });
  listen(hero, 'pointermove', e => { if (e.pointerType === 'mouse') { touchAt(e.clientX, e.clientY); finger.on = true; } }); listen(hero, 'pointerleave', e => { if (e.pointerType === 'mouse') finger.on = false; });
  listen(hero, 'click', e => { if (e.target.closest('a, button')) return; touchAt(e.clientX, e.clientY); const c = taps++ % 6; arcs.push({ x: finger.x, y: finger.y, a: Math.PI / 2, r: .06, v: 3.1, life: 1, c }); glows.push({ x: finger.x, y: finger.y, c, life: 1 }); send(c, c, finger); });     // a tap sends a signal of your own
  let top = scrollY; listen(window, 'scroll', () => { const d = clamp((scrollY - top) / u, -1, 1); top = scrollY; wake(); if (!on) return; for (const p of sparks) p.vy += d * 2.2; for (const m of motes) m.vy += d * 1.6; });                                       // the page moves, the particles lag behind
  return api;
}
