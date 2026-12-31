// The Zero Field: a board of fine pins. Each pin's height is one reading.
// Left alone, the pins jump about with noise. Where a visitor points, they drop to zero.
// Heights and shadows are worked out in two tiny textures (one pixel per pin), so the work stays small on phones.
import * as THREE from 'three';

const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

// Pass 1: how high each pin wants to be, and how fast it gets there.
const HEIGHT = `
precision highp float; varying vec2 vUv;
uniform sampler2D uWas, uShape; uniform vec2 uGrid, uPoint, uFrom; uniform float uSince, uNoise, uTime, uDt, uCalm, uRadius, uAspect;
float rnd(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x), mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 id = floor(vUv * uGrid), at = vUv; at.x += mod(id.y, 2.) * .5 / uGrid.x;              // every other row sits half a pin across
  vec2 p = at * vec2(uAspect, 1.); vec4 shape = texture2D(uShape, at);                       // red = height, green = signal colour, blue = stay quiet here
  float hills = soft(p * 4.5 + uTime * .15) * .65 + soft(p * 10. - uTime * .2) * .35;
  float jump = rnd(id + floor(uTime * 2.2 + rnd(id) * 9.));                                  // each pin picks a new height in its own time
  float noise = pow(hills, 1.6) * (.55 + jump * jump * 1.15);
  float calm = uCalm * (1. - smoothstep(uRadius * .5, uRadius, distance(p, uPoint * vec2(uAspect, 1.))));
  float want = (shape.r + noise * uNoise * (1. - shape.b)) * (1. - calm);
  vec2 was = texture2D(uWas, vUv).rg;
  float reached = smoothstep(0., .3, uSince - distance(p, uFrom * vec2(uAspect, 1.)) * .55); // a new shape spreads out from where the visitor is
  float rate = (want < was.x ? 8. : 3.4) * reached;                                          // quick to fall quiet, slow to get noisy again
  gl_FragColor = vec4(mix(was, vec2(want, shape.g), 1. - exp(-rate * uDt)), 0., 1.);
}`;

// Pass 2: soft shadow, and the darkness between neighbouring pins.
const SHADE = `
precision highp float; varying vec2 vUv; uniform sampler2D uHeight; uniform vec2 uCell;
void main(){
  float h = texture2D(uHeight, vUv).r, dark = 0., shadow = 0.;
  for (int i = 0; i < 12; i++) { float a = float(i) * .5236, r = i < 6 ? 1. : 2.4; dark += clamp(texture2D(uHeight, vUv + vec2(cos(a), sin(a)) * r * uCell).r - h, 0., .5); }
  for (int i = 1; i < 14; i++) { float k = float(i); shadow = max(shadow, smoothstep(0., .22, texture2D(uHeight, vUv + vec2(-.86, .5) * k * uCell).r - h - k * .052)); }
  gl_FragColor = vec4(clamp(dark * .5, 0., 1.), shadow, 0., 1.);
}`;

// The board melts into the page colour at its edges, in the distance, and wherever words sit.
const FADE = `uniform vec3 uPaper, uInk, uSignal, uClear; uniform vec2 uFog, uSize;
float fade(vec2 c, float far){
  vec2 e = min(c, 1. - c); float words = smoothstep(0., 1., dot(vec3(gl_FragCoord.xy / uSize, 1.), uClear));
  return max(words, max(smoothstep(uFog.x, uFog.y, far), 1. - smoothstep(0., .16, min(e.x, e.y))));
}`;
const PIN_V = `
attribute vec2 cell; uniform sampler2D uHeight, uShade; varying float vUp, vSignal, vFar; varying vec2 vDark, vCell; varying vec3 vN;
void main(){
  vec2 h = texture2D(uHeight, cell).rg; vDark = texture2D(uShade, cell).rg; vSignal = h.y; vCell = cell; vN = normal;
  vec3 p = position; vUp = step(-.5, p.y); p.y = mix(-.16, h.x + p.y, vUp);
  vec4 v = modelViewMatrix * instanceMatrix * vec4(p, 1.); vFar = -v.z; gl_Position = projectionMatrix * v;
}`;
const PIN_F = `
precision highp float; ${FADE} varying float vUp, vSignal, vFar; varying vec2 vDark, vCell; varying vec3 vN;
void main(){
  float light = clamp(dot(normalize(vN), normalize(vec3(-.45, .85, .30))), 0., 1.);
  float ink = (1. - light) * .50 + vDark.x * .62 + vDark.y * .55 + (1. - vUp) * .95;          // every dark tone is the one ink
  vec3 c = mix(mix(uPaper, uSignal, smoothstep(.15, .6, vSignal)), uInk, clamp(ink, 0., .93));
  gl_FragColor = vec4(mix(c, uPaper, fade(vCell, vFar)), 1.);
  #include <colorspace_fragment>
}`;
const FLOOR_V = 'varying vec2 vCell; varying float vFar; void main(){ vCell = uv; vec4 v = modelViewMatrix * vec4(position, 1.); vFar = -v.z; gl_Position = projectionMatrix * v; }';
const FLOOR_F = `precision highp float; ${FADE} varying vec2 vCell; varying float vFar; void main(){ gl_FragColor = vec4(mix(mix(uPaper, uInk, .9), uPaper, fade(vCell, vFar)), 1.);
  #include <colorspace_fragment>
}`;

// What the board can show, drawn once each with canvas 2D. rgb(height, signal, quiet), u = 1% of the board's shorter side.
const DRAW = {
  noise() {},
  zero(g, u, tall) { g.strokeStyle = 'rgb(0,0,255)'; g.lineWidth = 17 * u; g.beginPath(); g.ellipse(0, 0, 24 * u, (tall ? 40 : 33) * u, 0, 0, 7); g.stroke(); g.fillStyle = 'rgb(255,255,255)'; g.beginPath(); g.arc(0, 0, 2.2 * u, 0, 7); g.fill(); },
  agents(g, u) {
    g.fillStyle = 'rgb(120,0,255)'; g.beginPath(); g.roundRect(-46 * u, -34 * u, 92 * u, 54 * u, 11 * u); g.moveTo(-28 * u, 18 * u); g.lineTo(-31 * u, 38 * u); g.lineTo(-8 * u, 18 * u); g.fill();
    [[62, 0], [70, 1], [40, 0]].forEach(([w, s], i) => { g.fillStyle = s ? 'rgb(215,255,255)' : 'rgb(30,0,255)'; g.beginPath(); g.roundRect(-35 * u, (-22 + i * 13) * u, w * u, 6 * u, 3 * u); g.fill(); });
  },
  data(g, u) {
    g.lineCap = 'round';
    for (let i = 0; i < 11; i++) { const y = (i - 5) * 7.4 * u; g.strokeStyle = `rgb(${90 + (i * 53) % 70},0,255)`; g.lineWidth = 2.8 * u; g.beginPath(); g.moveTo(-66 * u, y); g.bezierCurveTo(-20 * u, y, -26 * u, 0, 8 * u, 0); g.stroke(); }
    g.strokeStyle = 'rgb(225,255,255)'; g.lineWidth = 9 * u; g.beginPath(); g.moveTo(10 * u, 0); g.lineTo(62 * u, 0); g.stroke();
  },
  automation(g, u) {
    const r = 30 * u; g.lineWidth = 10 * u;
    [[.35, 2.7, 0], [3.49, 5.84, 1]].forEach(([a, b, s]) => {
      g.strokeStyle = g.fillStyle = s ? 'rgb(210,255,255)' : 'rgb(165,0,255)'; g.beginPath(); g.arc(0, 0, r, a, b); g.stroke();
      const x = Math.cos(b), y = Math.sin(b); g.beginPath(); g.moveTo(x * r - y * 16 * u, y * r + x * 16 * u); g.lineTo(x * (r + 12 * u), y * (r + 12 * u)); g.lineTo(x * (r - 12 * u), y * (r - 12 * u)); g.fill();
    });
  },
  finance(g, u) { [28, 42, 34, 56, 47, 70, 60, 100].forEach((v, i) => { g.fillStyle = `rgb(${40 + v * 2.1 | 0},${i === 7 ? 255 : 0},255)`; g.fillRect((i - 3.85) * 11.6 * u, (34 - v * .7) * u, 7.6 * u, v * .7 * u); }); },
  web(g, u) {
    u *= .76;
    [[0, 0, 124, 76, 60], [5, 5, 24, 5, 170], [92, 5, 27, 5, 170], [5, 18, 62, 9, 205], [5, 30, 46, 5, 130], [5, 40, 24, 9, 235, 255], [76, 17, 43, 33, 165], [5, 57, 35, 14, 130], [44.5, 57, 35, 14, 130], [84, 57, 35, 14, 130]]
      .forEach(([x, y, w, h, v, s = 0]) => { g.fillStyle = `rgb(${v},${s},255)`; g.beginPath(); g.roundRect((x - 62) * u, (y - 38) * u, w * u, h * u, 2 * u); g.fill(); });
  },
  spatial(g, u) {
    u *= .8;
    [[-58, -31, 116, 62, 40], [-50, -25, 44, 50, 95], [-44, -19, 32, 38, 150], [-37, -12, 18, 24, 210], [4, -25, 46, 21, 125], [26, -25, 24, 50, 175], [32, -17, 12, 14, 255, 255], [4, 3, 14, 22, 90]]
      .forEach(([x, y, w, h, v, s = 0]) => { g.fillStyle = `rgb(${v},${s},255)`; g.fillRect(x * u, y * u, w * u, h * u); });
  },
  calm(g, u) { g.fillStyle = 'rgb(0,0,255)'; g.fillRect(-300 * u, -300 * u, 600 * u, 600 * u); g.fillStyle = 'rgb(255,255,255)'; g.beginPath(); g.arc(0, 0, 2.2 * u, 0, 7); g.fill(); },
};

export function createZeroField(canvas, { paper = '#f1f4f3', ink = '#1f2f9e', signal = '#c2d443', still = false, small = innerWidth < 760, onSlow } = {}) {
  const cols = small ? 76 : 180, rows = small ? 132 : 122, pitch = small ? .118 : .1, W = cols * pitch, D = rows * pitch * .866;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(paper, 1);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 60), v = value => ({ value }), V2 = (x, y) => new THREE.Vector2(x, y);
  const plate = () => new THREE.WebGLRenderTarget(cols, rows, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  let now = plate(), was = plate(); const shade = plate();

  const shapes = {};
  const shapeOf = name => shapes[name] || (shapes[name] = (() => {
    const c = document.createElement('canvas'), s = 6; c.width = cols * s; c.height = Math.round(rows * s * .866); const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.translate(c.width / 2, c.height / 2); DRAW[name](g, small ? c.width / 132 : c.height / 100, small);
    const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.NoColorSpace; return t;
  })());

  const flat = new THREE.Camera(), sheet = new THREE.PlaneGeometry(2, 2);
  const pass = (fragmentShader, uniforms) => { const m = new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false }), q = new THREE.Mesh(sheet, m), s = new THREE.Scene(); q.frustumCulled = false; s.add(q); return { s, m, u: uniforms }; };
  const H = pass(HEIGHT, { uWas: v(null), uShape: v(shapeOf('noise')), uGrid: v(V2(cols, rows)), uPoint: v(V2(.5, .5)), uFrom: v(V2(.5, .5)), uSince: v(9), uNoise: v(0), uTime: v(3), uDt: v(.016), uCalm: v(0), uRadius: v(small ? .15 : .19), uAspect: v(W / D) });
  const S = pass(SHADE, { uHeight: v(null), uCell: v(V2(1 / cols, 1 / rows)) });

  const look = { uHeight: v(null), uShade: v(shade.texture), uPaper: v(new THREE.Color(paper)), uInk: v(new THREE.Color(ink)), uSignal: v(new THREE.Color(signal)), uFog: v(V2(12, 24)), uClear: v(new THREE.Vector3()), uSize: v(V2(1, 1)) };
  const r = pitch * .46, pin = new THREE.LatheGeometry([[r, -1], [r, 0], [r * .92, r * .38], [r * .62, r * .72], [0, r * .86]].map(p => V2(...p)), small ? 6 : 8);
  const pinMat = new THREE.ShaderMaterial({ vertexShader: PIN_V, fragmentShader: PIN_F, uniforms: look }), pins = new THREE.InstancedMesh(pin, pinMat, cols * rows);
  const cell = new Float32Array(cols * rows * 2), M = new THREE.Matrix4();
  for (let j = 0, i = 0; j < rows; j++) for (let k = 0; k < cols; k++, i++) {
    cell[i * 2] = (k + .5) / cols; cell[i * 2 + 1] = (j + .5) / rows;
    pins.setMatrixAt(i, M.makeTranslation((k + .5 + (j % 2) * .5 - cols / 2) * pitch, 0, (rows / 2 - j - .5) * pitch * .866));
  }
  pin.setAttribute('cell', new THREE.InstancedBufferAttribute(cell, 2)); pins.frustumCulled = false;
  const ground = new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2).translate(0, -.16, 0), floorMat = new THREE.ShaderMaterial({ vertexShader: FLOOR_V, fragmentShader: FLOOR_F, uniforms: look });
  scene.add(pins, new THREE.Mesh(ground, floorMat));

  // tilt 0 = looking across the board, 1 = from above. right / down slide the picture to make room for words, like the shift on an architect's camera.
  const view = { tilt: .3, dist: 14, right: 0, down: 0, noise: 0, cx: 0, cy: 0, cz: 0 }, goal = { ...view, noise: 1 };
  function aim() {
    const a = .42 + view.tilt * .86; camera.position.set(0, Math.sin(a) * view.dist, Math.cos(a) * view.dist); camera.lookAt(0, 0, 0);
    look.uFog.value.set(view.dist * .95, view.dist * 1.7); look.uClear.value.set(view.cx, view.cy, view.cz);
    camera.updateProjectionMatrix(); camera.projectionMatrix.elements[8] = -view.right; camera.projectionMatrix.elements[9] = view.down; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();
  }
  const ray = new THREE.Raycaster(), board = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), nd = V2();
  let calm = 0, raf = 0, last = 0, on = false, ratio = Math.min(devicePixelRatio, small ? 2 : 1.6), late = 0, stuck = 0, count = 0;

  function step(dt) {
    const k = 1 - Math.exp(-3 * dt), u = H.u;
    for (const q in view) view[q] += (goal[q] - view[q]) * k; aim();
    u.uTime.value += dt; u.uDt.value = dt; u.uSince.value += dt; u.uNoise.value = view.noise; u.uCalm.value += (calm - u.uCalm.value) * Math.min(1, k * 2);
    u.uWas.value = was.texture; renderer.setRenderTarget(now); renderer.render(H.s, flat); [now, was] = [was, now];
    S.u.uHeight.value = was.texture; renderer.setRenderTarget(shade); renderer.render(S.s, flat); renderer.setRenderTarget(null);
  }
  function draw() { look.uHeight.value = was.texture; renderer.render(scene, camera); }
  function settle() { for (let i = 0; i < 80; i++) step(.05); draw(); }                       // straight to the end, for a still picture
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); renderer.getDrawingBufferSize(look.uSize.value); camera.aspect = w / h; aim(); draw(); }
  function frame(t) {
    if (!on) return; raf = requestAnimationFrame(frame);
    const ms = Math.max(0, t - last); last = t; step(Math.min(.05, ms / 1000 || .016)); draw();   // the first frame's time can lie before start(). A step backwards would make the pins shoot up
    late += ms > 26; stuck += ms > 60; if (++count < 30) return;                                // every 30 frames: is this device keeping up?
    const slow = late > 20, hopeless = stuck > 20, least = small ? 1.25 : .8; late = stuck = count = 0;
    if (hopeless) { api.stop(); onSlow?.(); } else if (slow && ratio > least) { ratio = Math.max(least, ratio * .8); size(); }   // fewer pixels first; give up only below about 16 pictures a second
  }

  const api = {
    // clear: ['x', .4, .56] = only page colour up to 40% from the left, full picture from 56%. 'y' measures from the top.
    show(name, { noise = .3, tilt = .7, dist = 19, right = 0, down = 0, clear } = {}) {
      const [axis, from, to] = clear || [], k = clear ? 1 / (to - from) : 0, across = axis === 'x';
      H.u.uShape.value = shapeOf(name); H.u.uSince.value = 0; H.u.uFrom.value.copy(calm ? H.u.uPoint.value : V2(.5, .5));
      Object.assign(goal, { noise, tilt, dist, right, down, cx: across ? -k : 0, cy: across ? 0 : k, cz: clear ? (across ? to : to - 1) * k : 0 }); if (still) settle();
    },
    point(x, y) { const b = canvas.getBoundingClientRect(); nd.set((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2); ray.setFromCamera(nd, camera); calm = 0; if (ray.ray.intersectPlane(board, hit)) { H.u.uPoint.value.set(hit.x / W + .5, .5 - hit.z / D); calm = 1; } },
    leave() { calm = 0; },
    start() { if (!on && !still) { on = true; late = stuck = count = 0; last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { on = false; cancelAnimationFrame(raf); },
    settle, resize: size,
    destroy() { api.stop(); [now, was, shade, pin, ground, sheet, pins, pinMat, floorMat, H.m, S.m, renderer, ...Object.values(shapes)].forEach(x => x.dispose()); },
  };
  size(); return api;
}
