import Logo from '@/components/Logo';
// The frame for pages that are only words.
export default function Plain({ title, children }) { return <main className="plain"><a className="brand wide" href="/"><Logo />Signal Zero</a><h1>{title}</h1>{children}</main>; }
