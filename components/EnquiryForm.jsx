'use client';
import { useEffect, useRef, useState } from 'react';
import { contact, services } from '@/content/site';

// [what the database stores, what people read, a line of help]. Don't change the first value: older enquiries use it.
const BUDGETS = [['Under ₹30k', 'Under ₹30k', 'Advice and strategy'], ['₹30k - ₹60k', '₹30k to ₹60k', 'One module or feature'], ['₹60k - ₹3L', '₹60k to ₹3L', 'A full project'], ['₹3L+', 'Over ₹3L', 'A larger build, in phases']];
const TIMES = [['ASAP', 'As soon as possible'], ['1-3 Months', '1 to 3 months'], ['3-6 Months', '3 to 6 months'], ['Just Exploring', 'Just exploring']];
const DATA = [['Clean & Organized', 'Clean and organised'], ['Spread Across Multiple Systems', 'Spread over several systems'], ['Trapped in Excel / CSVs', 'Stuck in Excel or CSV files'], ['We have data?', 'We’re not sure']];
const EMPTY = { fullName: '', email: '', company: '', website: '', services: [], elevatorPitch: '', budgetTier: '', timeline: '', dataState: '', aiReadiness: 5, nickname: '' };
const TITLES = ['About you', 'What do you need?', 'Tell us about it', 'Your data'], STEP_OF = { fullName: 1, email: 1, elevatorPitch: 3, budgetTier: 3, timeline: 3 }, KEY = 'sz-enquiry';

function check(step, f) {
  const bad = {};
  if (step === 1) { if (!f.fullName.trim()) bad.fullName = 'Please tell us your name.'; if (!/^\S+@\S+\.\S{2,}$/.test(f.email.trim())) bad.email = f.email.trim() ? 'That email address doesn’t look right.' : 'Please give us an email address, so we can reply.'; }
  if (step === 3) { if (!f.elevatorPitch.trim()) bad.elevatorPitch = 'Please tell us what you need.'; if (!f.budgetTier) bad.budgetTier = 'Please pick a budget.'; if (!f.timeline) bad.timeline = 'Please pick a timeline.'; }
  return bad;
}

export default function EnquiryForm() {
  const [f, setF] = useState(EMPTY), [step, setStep] = useState(1), [bad, setBad] = useState({}), [state, setState] = useState('ready'), [problem, setProblem] = useState('');
  const box = useRef(null), moved = useRef(false);

  useEffect(() => { try { const kept = JSON.parse(sessionStorage.getItem(KEY)); if (kept) setF(x => ({ ...x, ...kept })); } catch {} }, []);       // survive an accidental refresh
  useEffect(() => {                                                                          // after a move or a mistake, put the keyboard where the eye is
    if (!moved.current) return; moved.current = false; const to = box.current?.querySelector('[aria-invalid="true"]') || box.current?.querySelector('[tabindex="-1"]');
    to?.focus({ preventScroll: true }); if (to && (to.getBoundingClientRect().top < 0 || to.getBoundingClientRect().bottom > innerHeight)) to.scrollIntoView({ block: 'center' });
  }, [step, bad, state, problem]);

  const set = (k, v) => { const next = { ...f, [k]: v }; setF(next); if (bad[k]) setBad({ ...bad, [k]: undefined }); try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch {} };
  const go = n => { moved.current = true; setProblem(''); setStep(n); };
  async function next(event) {
    event.preventDefault(); const wrong = check(step, f); moved.current = true; setBad(wrong); if (Object.keys(wrong).length) return;
    if (step < 4) return go(step + 1);
    setState('sending'); setProblem(''); let answer;
    try { answer = await (await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })).json(); } catch { answer = { error: `We couldn’t reach our server. Your answers are still here. Try again, or email them to ${contact.email}.` }; }
    moved.current = true;
    if (answer.success) { try { sessionStorage.removeItem(KEY); } catch {} return setState('sent'); }
    setState('ready'); if (STEP_OF[answer.field]) { setBad({ [answer.field]: answer.error }); setStep(STEP_OF[answer.field]); } else setProblem(answer.error || 'That didn’t send. Please try again.');
  }

  const error = k => bad[k] && <p className="error" id={`${k}-error`}>{bad[k]}</p>, wrong = k => (bad[k] ? { 'aria-invalid': true, 'aria-describedby': `${k}-error` } : {});
  const text = (k, label, more = {}) => <div key={k}><label>{label}<input name={k} value={f[k]} onChange={e => set(k, e.target.value)} {...wrong(k)} {...more} /></label>{error(k)}</div>;
  const pick = (k, legend, options, many) => (
    <fieldset className="full"><legend>{legend}</legend><div className="choices">{options.map(([value, label, help], i) => (
      <label key={value}><input type={many ? 'checkbox' : 'radio'} name={k} value={value} checked={many ? f[k].includes(value) : f[k] === value} {...(i === 0 ? wrong(k) : {})}
        onChange={e => set(k, many ? (e.target.checked ? [...f[k], value] : f[k].filter(x => x !== value)) : value)} /><span>{label}{help && <small>{help}</small>}</span></label>))}</div>{error(k)}</fieldset>);

  if (state === 'sent') return <div className="sent" ref={box}><h3 tabIndex={-1}>Thank you, {f.fullName.trim()}.</h3><p>We have your enquiry and will reply to {f.email.trim()} within 24 hours.</p></div>;
  const letter = `mailto:${contact.email}?subject=${encodeURIComponent('Project enquiry')}&body=${encodeURIComponent(`${f.elevatorPitch}\n\nName: ${f.fullName}\nCompany: ${f.company}\nBudget: ${f.budgetTier}\nTimeline: ${f.timeline}`)}`;
  return (
    <form ref={box} onSubmit={next} noValidate>
      <p className="step full" tabIndex={-1}><b className="wide">{TITLES[step - 1]}</b> Step {step} of 4</p>
      {step === 1 && [text('fullName', 'Your name', { autoComplete: 'name', required: true }), text('email', 'Email', { type: 'email', autoComplete: 'email', required: true }), text('company', <>Company <i>(optional)</i></>, { autoComplete: 'organization' }), text('website', <>Website <i>(optional)</i></>, { inputMode: 'url', autoComplete: 'url' })]}
      {step === 2 && pick('services', <>Pick as many as you like <i>(optional)</i></>, services.map(s => [s.form, s.short]), true)}
      {step === 3 && <><div className="full"><label>What should we build, and who is it for?<textarea name="elevatorPitch" rows={4} maxLength={4000} value={f.elevatorPitch} onChange={e => set('elevatorPitch', e.target.value)} required {...wrong('elevatorPitch')} /></label>{error('elevatorPitch')}</div>{pick('budgetTier', 'Budget', BUDGETS)}{pick('timeline', 'When do you need it?', TIMES)}</>}
      {step === 4 && <>{pick('dataState', <>What state is your data in? <i>(optional)</i></>, DATA)}<label className="full">How ready is your team to work with AI? <i>{f.aiReadiness} out of 10</i><input type="range" min="1" max="10" value={f.aiReadiness} onChange={e => set('aiReadiness', +e.target.value)} /></label></>}
      <label className="trap" aria-hidden="true">Leave this empty<input tabIndex={-1} autoComplete="off" value={f.nickname} onChange={e => set('nickname', e.target.value)} /></label>
      {problem && <p className="error full" role="alert">{problem} <a href={letter}>Open an email with my answers</a></p>}
      <div className="full buttons">{step > 1 && <button type="button" className="button quiet" onClick={() => { setBad({}); go(step - 1); }}>Back</button>}<button className="button" disabled={state === 'sending'}>{step < 4 ? 'Next' : state === 'sending' ? 'Sending…' : 'Send enquiry'}</button></div>
    </form>
  );
}
