// A picture as wide as the building. Laptops get the whole room, phones and tablets get the half where things happen.
// The "far" files say how far away everything in the picture is. lib/depth.js uses them to move the camera.
export const TALL = '(max-width: 1099px), (max-aspect-ratio: 1/1)';
export default function View({ name, alt, children }) {
  return (
    <div className="view" data-far={`/views/${name}-far.webp`} data-far-tall={`/views/${name}-tall-far.webp`}>
      <picture>
        <source media={TALL} srcSet={`/views/${name}-tall.webp`} width="1344" height="1200" />
        <img src={`/views/${name}-1600.webp`} srcSet={`/views/${name}-1600.webp 1600w, /views/${name}-2400.webp 2400w`} sizes="100vw" alt={alt} width="2400" height="1200" loading="lazy" decoding="async" />
      </picture>
      {children}
    </div>
  );
}
