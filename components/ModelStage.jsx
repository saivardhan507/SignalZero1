'use client';
import { useState } from 'react';

// Shows a picture until someone asks for the 3D. Nothing heavy is fetched before that tap.
export default function ModelStage({ models }) {
  const [at, setAt] = useState(0), [open, setOpen] = useState(false), [wait, setWait] = useState(false), m = models[at];
  const load = async () => {
    setWait(true); self.ModelViewerElement = { dracoDecoderLocation: '/draco/' };   // our own copy of the unpacking tool. This must be set before the import
    try { await import('@google/model-viewer'); setOpen(true); } finally { setWait(false); }
  };
  return (
    <div className="stage">
      {open ? <model-viewer key={m.src} src={m.src} poster={m.poster} alt={`3D model: ${m.name}`} camera-controls="" touch-action="pan-y" camera-orbit="35deg 62deg 76%" shadow-intensity="0.6" />
        : <img src={m.poster} alt={`3D model of the hospital: ${m.name.toLowerCase()}, seen from above`} width="1600" height="900" loading="lazy" />}
      {open ? <div className="tabs" role="group" aria-label="Choose a model">{models.map((x, i) => <button key={x.src} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{x.name}</button>)}</div>
        : <button type="button" className="button" onClick={load} disabled={wait}>{wait ? 'Opening…' : 'Open the 3D model'}</button>}
    </div>
  );
}
