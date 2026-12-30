// A line that starts as noise and settles to zero. It is the same every time, so the server can draw it.
export default function NoiseLine() {
  let seed = 7, d = 'M0 110'; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 1; i <= 480; i++) { const t = i / 480; d += `L${(t * 1200).toFixed(1)} ${(110 + (rnd() - .5) * 208 * (1 - t) ** 1.9).toFixed(1)}`; }
  return <svg className="noise-line" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /></svg>;
}
