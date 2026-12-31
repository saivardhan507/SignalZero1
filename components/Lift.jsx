'use client';
import { useEffect, useState } from 'react';
import { floors } from '@/content/site';
import { TALL } from '@/components/View';

// The buttons of the lift, the floor display, and everything that moves on the page: the lights in the rooms and the camera.
export default function Lift() {
  const [at, setAt] = useState('R');

  useEffect(() => {
    const html = document.documentElement, undo = [], on = (target, type, fn) => { target.addEventListener(type, fn, { passive: true }); undo.push(() => target.removeEventListener(type, fn)); };
    const watch = (list, fn, rootMargin) => { const o = new IntersectionObserver(es => es.forEach(e => fn(e.target, e.isIntersecting)), { rootMargin }); list.forEach(el => o.observe(el)); undo.push(() => o.disconnect()); };
    watch(document.querySelectorAll('[data-floor]'), (el, here) => { if (here) setAt(el.dataset.floor); }, '-49% 0px -49% 0px');
    const bar = () => html.classList.toggle('down', scrollY > 24); bar(); on(window, 'scroll', bar);
    const views = [...document.querySelectorAll('.view')];
    watch(views, (el, here) => here && el.classList.add('lit'), '-22% 0px -22% 0px');

    // The camera. People who ask for less motion or save data keep the plain pictures. Add ?depth to the address to force it when testing.
    const forced = new URLSearchParams(location.search).has('depth');
    if (!forced && (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData)) return () => undo.forEach(f => f());
    let depth = null, gone = false, frame = 0, last = 0, slow = 0, count = 0, x = 0, goal = 0; const seen = new Set(), shape = matchMedia(TALL), hero = document.querySelector('.hero');
    const tick = now => {
      frame = 0; const gap = now - last; last = now; if (gap < 100) { slow += gap > 34; if (++count === 40) { if (slow > 28) return stop(); slow = count = 0; } }     // a device that can't keep up goes back to plain pictures
      x += (goal - x) * Math.min(1, Math.max(0, gap) / 110); const middle = innerHeight / 2;
      hero?.style.setProperty('--x', x.toFixed(4)); if (scrollY < innerHeight * 1.5) hero?.style.setProperty('--y', scrollY.toFixed(0));
      for (const v of seen) { const b = v.getBoundingClientRect(); depth?.draw(v, x * .017, -Math.max(-1.1, Math.min(1.1, (b.top + b.height / 2 - middle) / innerHeight)) * .052); }
      if (Math.abs(goal - x) > .002) ask();
    };
    const ask = () => { if (!frame && !gone) frame = requestAnimationFrame(tick); };
    const stop = () => { depth?.destroy(); depth = null; seen.clear(); };
    const begin = async () => {
      const { createDepth } = await import('@/lib/depth'); if (gone) return; depth = createDepth(forced); if (!depth) return;
      watch(views, (v, here) => { if (!depth) return; if (here) depth.open(v, shape.matches).then(ask); else depth.close(v); }, '70% 0px 70% 0px');
      watch(views, (v, here) => { if (here) seen.add(v); else seen.delete(v); ask(); }, '0px');
      on(shape, 'change', () => { views.forEach(v => depth?.close(v)); setTimeout(() => [...seen].forEach(v => depth?.open(v, shape.matches).then(ask)), 300); });
    };
    on(window, 'scroll', ask); on(window, 'resize', ask); on(window, 'pointermove', e => { if (e.pointerType === 'mouse') { goal = e.clientX / innerWidth * 2 - 1; ask(); } });
    const idle = () => (window.requestIdleCallback ? requestIdleCallback(begin, { timeout: 2500 }) : setTimeout(begin, 400)); if (document.readyState === 'complete') idle(); else on(window, 'load', idle);
    return () => { gone = true; cancelAnimationFrame(frame); undo.forEach(f => f()); stop(); };
  }, []);

  return (
    <>
      <span className="display" aria-hidden="true">{at}</span>
      <nav className="lift" aria-label="Floors">{floors.map(([n, name, href]) => <a key={n} href={href} aria-current={at === n ? 'location' : undefined}><b>{n}</b><span>{name}</span></a>)}</nav>
    </>
  );
}
