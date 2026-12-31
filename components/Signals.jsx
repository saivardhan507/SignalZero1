'use client';
import { useEffect, useRef } from 'react';

// The moving layer of the first screen: signals and particles, see lib/signals.js. It loads after the page, and stays away from people who ask for less motion.
export default function Signals() {
  const canvas = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let show = null, gone = false; const begin = async () => { try { const { createSignals } = await import('@/lib/signals'); if (gone) return; show = await createSignals(canvas.current); if (gone) show?.destroy(); } catch {} };       // without it, the roof is simply still
    const idle = () => (window.requestIdleCallback ? requestIdleCallback(begin, { timeout: 1200 }) : setTimeout(begin, 250));
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
    return () => { gone = true; removeEventListener('load', idle); show?.destroy(); };
  }, []);
  return <canvas ref={canvas} className="signals" aria-hidden="true" />;
}
