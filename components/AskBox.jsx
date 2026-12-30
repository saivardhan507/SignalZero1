'use client';
import { useRef, useState } from 'react';
import { contact } from '@/content/site';

// The assistant, as one quiet line under the questions. Nothing pops up, nothing covers the page, nothing speaks.
export default function AskBox() {
  const [text, setText] = useState(''), [talk, setTalk] = useState([]), [busy, setBusy] = useState(false), session = useRef('');
  async function ask(event) {
    event.preventDefault(); const q = text.trim(); if (!q || busy) return; session.current ||= `chat_${crypto.randomUUID()}`; setText(''); setBusy(true); setTalk(t => [...t, [q, '']]);
    let a = ''; try { const r = await (await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q, sessionId: session.current }) })).json(); a = r.success ? r.response : r.error; } catch {}
    setTalk(t => [...t.slice(0, -1), [q, a || `The assistant can’t answer right now. Email ${contact.email} and a person will.`]]); setBusy(false);
  }
  return (
    <div className="ask">
      <form onSubmit={ask}><label>Ask something else<input value={text} maxLength={500} onChange={e => setText(e.target.value)} /></label><button className="button quiet" disabled={busy}>Ask</button></form>
      <div aria-live="polite">{talk.map(([q, a], i) => <div key={i}><b>{q}</b><p>{a || 'Looking…'}</p></div>)}</div>
      <p className="tools">Answers come from an AI assistant and can be wrong. For anything important, email us.</p>
    </div>
  );
}
