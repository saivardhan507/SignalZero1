// Gives a flat picture its depth back. Every picture comes with a map that says how far away each spot is. A small shader then moves
// far things more slowly than near things, the way they do when a camera travels past an open room. It draws only while something moves.
const VERT = 'attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float; varying vec2 uv; uniform sampler2D pic, far; uniform vec2 move;
void main(){                                                         // walk into the room until something is in the way, then feel for its exact place
  float free = 0., wall = 1.;
  for (int i = 1; i <= 12; i++) { float s = float(i) / 12.; if (texture2D(far, uv - move * s).r <= s) { wall = s; break; } free = s; }
  for (int i = 0; i < 5; i++) { float s = (free + wall) * .5; if (texture2D(far, uv - move * s).r <= s) wall = s; else free = s; }
  gl_FragColor = texture2D(pic, uv - move * free);                  // from the free side: behind an edge you see more wall, not a smeared edge
}`;

export function createDepth(forced) {
  const gpu = document.createElement('canvas'), gl = gpu.getContext('webgl', { alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: !forced });
  if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  if (!forced && /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '')) return null;

  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); }
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
  const at = name => gl.getUniformLocation(program, name); gl.uniform1i(at('pic'), 0); gl.uniform1i(at('far'), 1); const move = at('move');

  const texture = image => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const loaded = image => (image.complete && image.naturalWidth ? image.decode().catch(() => {}) : new Promise((yes, no) => { image.addEventListener('load', yes, { once: true }); image.addEventListener('error', no, { once: true }); }));
  const rooms = new Map();

  return {
    dead: () => gl.isContextLost(),
    // get a view ready: its picture is the one the browser already chose and loaded
    async open(view, tall) {
      if (rooms.has(view)) return; const room = { ready: false }; rooms.set(view, room);
      try {
        const img = view.querySelector('img'), far = new Image(); far.src = tall ? view.dataset.farTall : view.dataset.far; await Promise.all([loaded(img), loaded(far)]);
        if (rooms.get(view) !== room) return;
        room.pic = texture(img); room.far = texture(far); room.tall = img.naturalHeight / img.naturalWidth; room.canvas = view.querySelector('canvas') || view.insertBefore(document.createElement('canvas'), view.children[1] || null); room.canvas.setAttribute('aria-hidden', 'true'); room.paint = room.canvas.getContext('2d'); room.ready = true;
      } catch { rooms.delete(view); }
    },
    close(view) { const r = rooms.get(view); if (!r) return; rooms.delete(view); if (r.ready) { gl.deleteTexture(r.pic); gl.deleteTexture(r.far); r.canvas.remove(); } },
    draw(view, x, y) {
      const r = rooms.get(view); if (!r?.ready) return false;
      // The canvas keeps the shape of the picture. Where a view is cropped, CSS crops both in the same way (object-fit: cover)
      const w = Math.min(2000, Math.round(Math.max(view.clientWidth, view.clientHeight / r.tall) * Math.min(devicePixelRatio, 2))), h = Math.round(w * r.tall); if (!w || !h) return false;
      if (gpu.width !== w || gpu.height !== h) { gpu.width = w; gpu.height = h; } if (r.canvas.width !== w || r.canvas.height !== h) { r.canvas.width = w; r.canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, r.pic); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, r.far); gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(move, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); r.paint.drawImage(gpu, 0, 0); return true;
    },
    destroy() { for (const view of [...rooms.keys()]) this.close(view); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
