'use client';
import { useEffect, useRef, useState } from 'react';

// Laptops get the wide framing. Phones, and tablets held upright, get the tall one. globals.css uses the same rule.
const TALL = '(max-width: 759px), (max-aspect-ratio: 1/1)';

// Where the camera stands for each picture. "clear" keeps the pins away from the words.
const SERVICE = { wide: { noise: .3, tilt: .7, dist: 20, right: .46, clear: ['x', .4, .54] }, tall: { noise: .3, tilt: .62, dist: 25, down: -.5 } };
const FRAMES = {
  zero: { wide: { noise: 1, tilt: 0, dist: 11, right: .25 }, tall: { noise: 1, tilt: .12, dist: 19 } },
  agents: SERVICE, data: SERVICE, automation: SERVICE, finance: SERVICE, web: SERVICE, spatial: SERVICE,
  calm: { wide: { noise: 0, tilt: 0, dist: 12, right: .3, down: -.2 }, tall: { noise: 0, tilt: .1, dist: 19, down: -.3 } },
};
function frame(name, size) {
  const f = { ...FRAMES[name][size] }, words = name === 'zero' && document.querySelector('[data-words]');
  if (size === 'wide' && f.clear) f.dist *= Math.max(1, 1.7 * innerHeight / innerWidth);     // squarer screens: step back so the picture still fits
  if (words) {                                                                               // first screen: the board starts wherever the words end
    const end = Math.min(.66, (words.getBoundingClientRect().bottom + scrollY) / innerHeight); f.down = end + .1; f.clear = ['y', end, end + .12];
  }
  return f;
}

// One board, fixed behind the whole page. Give a section data-field="agents" and the board shows that picture
// when the section reaches the middle of the screen. html[data-showing] says which one is up, for CSS to use.
export default function ZeroField() {
  const canvas = useRef(null), [still, setStill] = useState('zero'), [live, setLive] = useState(false), [turned, setTurned] = useState(0);

  useEffect(() => {
    const c = canvas.current, html = document.documentElement, undo = [], shape = matchMedia(TALL), size = shape.matches ? 'tall' : 'wide', small = size === 'tall';
    const on = (target, type, fn) => { target.addEventListener(type, fn, { passive: true }); undo.push(() => target.removeEventListener(type, fn)); };
    let field = null, gone = false, name = html.dataset.showing || 'zero', seen = true, width = innerWidth, height = innerHeight;
    on(shape, 'change', () => setTurned(n => n + 1));                                         // rotated: start again with the other framing

    const show = next => { if (next === name) return; name = next; html.dataset.showing = name; if (field) field.show(name, frame(name, size)); else setStill(name); };
    const run = () => field && (seen && !document.hidden ? field.start() : field.stop());
    const inView = new Set();
    const middle = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && show(e.target.dataset.field)), { rootMargin: '-49% 0px -49% 0px' });
    const nearby = new IntersectionObserver(list => { list.forEach(e => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target))); seen = inView.size > 0; run(); });
    document.querySelectorAll('[data-field]').forEach(el => { middle.observe(el); nearby.observe(el); }); undo.push(() => { middle.disconnect(); nearby.disconnect(); });

    // The live board is an extra. It waits until the page has loaded, and stays away from people who ask for less motion,
    // who are saving data, or whose device has no graphics chip: they get the still pictures. Add ?field to the address to force it when testing.
    const forced = new URLSearchParams(location.search).has('field');
    const begin = async () => {
      if (gone) return;
      if (!forced) {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
        const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }), info = gl?.getExtension('WEBGL_debug_renderer_info');
        if (!gl || /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '')) return;
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      try {
        const { createZeroField } = await import('@/lib/zero-field'); await document.fonts.ready; if (gone) return;
        field = createZeroField(c, { small, onSlow: () => { field?.destroy(); field = null; setLive(false); setStill(name); } });
        field.show(name, frame(name, size)); field.settle(); run(); setLive(true);
        if (forced) window.zeroField = { field, show: n => { field.stop(); field.show(n, frame(n, size)); field.settle(); } };        // used by scripts/field-stills.mjs
        on(window, 'pointermove', e => e.pointerType === 'mouse' && field?.point(e.clientX, e.clientY)); on(html, 'pointerleave', () => field?.leave());
        const touch = e => field?.point(e.touches[0].clientX, e.touches[0].clientY); on(window, 'touchstart', touch); on(window, 'touchmove', touch); on(window, 'touchend', () => field?.leave());
        on(document, 'visibilitychange', run);
        on(window, 'resize', () => {                                                          // ignore the small jumps of a phone's address bar
          if (innerWidth === width && Math.abs(innerHeight - height) < 160) return; width = innerWidth; height = innerHeight; field?.resize(); field?.show(name, frame(name, size));
        });
      } catch { field?.destroy(); field = null; }                                             // no WebGL: the still pictures carry on
    };
    const idle = () => (window.requestIdleCallback ? requestIdleCallback(begin, { timeout: 2500 }) : setTimeout(begin, 400));
    if (document.readyState === 'complete') idle(); else on(window, 'load', idle);
    return () => { gone = true; undo.forEach(f => f()); field?.destroy(); field = null; setLive(false); };
  }, [turned]);

  return (
    <div className={`zero-field${FRAMES[still].wide.clear ? ' beside' : ''}`} aria-hidden="true">
      <picture style={{ visibility: live ? 'hidden' : 'visible', transition: live ? 'visibility 0s .7s' : 'none' }}>
        <source media={TALL} srcSet={`/field/${still}-tall.webp`} />
        <img src={`/field/${still}-wide.webp`} alt="" fetchPriority="high" decoding="async" />
      </picture>
      <canvas key={turned} ref={canvas} style={{ opacity: live ? 1 : 0 }} />
    </div>
  );
}
