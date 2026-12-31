import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { contact, services } from '@/content/site';
import { database, tooMany } from '@/lib/server';

// POST /api/leads    takes an enquiry: saves it, emails the owner, then thanks the sender.
//                    It is only refused if saving AND emailing the owner both fail, so an enquiry is never lost quietly.
// GET  /api/health   says whether the database answers, and nothing else.
// There is deliberately no address that lists enquiries. Read them in the Supabase dashboard.

const line = max => z.string().trim().max(max).optional().default('');
const must = (max, message) => z.string({ error: message }).trim().min(1, message).max(max);
const Enquiry = z.object({
  fullName: must(120, 'Please tell us your name.'),
  email: must(200, 'Please give us an email address, so we can reply.').email('That email address doesn’t look right.'),
  company: line(160), website: line(300), budgetTier: line(40), timeline: line(40), dataState: line(60),
  elevatorPitch: must(4000, 'Please tell us what you need.'),
  services: z.array(z.string().max(40)).max(10).optional().default([]),
  aiReadiness: z.coerce.number().int().min(1).max(10).catch(5),
  nickname: line(200),                                                   // hidden on the page: only robots fill it in
});

const mailer = () => nodemailer.createTransport(process.env.MAIL_URL || { service: 'gmail', auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
const safe = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

async function createLead(request) {
  if (tooMany(request, 'enquiry', 5)) return NextResponse.json({ success: false, error: `That’s a lot of messages at once. Please email ${contact.email} instead.` }, { status: 429 });
  const checked = Enquiry.safeParse(await request.json().catch(() => ({})));
  if (!checked.success) { const first = checked.error.issues[0]; return NextResponse.json({ success: false, field: first.path[0] || null, error: first.path[0] ? first.message : 'Please fill in the form.' }, { status: 400 }); }
  const e = checked.data; if (e.nickname) return NextResponse.json({ success: true });

  const id = crypto.randomUUID(), wanted = e.services.map(s => services.find(x => x.form === s)?.short || s).join(', ');
  const row = { id, full_name: e.fullName, company: e.company, website: e.website, email: e.email, services: e.services, elevator_pitch: e.elevatorPitch, budget_tier: e.budgetTier, timeline: e.timeline, data_state: e.dataState, ai_readiness: e.aiReadiness, email_sent: false };
  const saved = await database().from('leads').insert([row]).abortSignal(AbortSignal.timeout(6000)).then(r => !r.error || (console.error('[leads] not saved:', r.error.message), false), err => (console.error('[leads] not saved:', err.message), false));

  const facts = [['Name', e.fullName], ['Email', e.email], ['Company', e.company], ['Website', e.website], ['Wants', wanted], ['Budget', e.budgetTier], ['Timeline', e.timeline], ['Data', e.dataState], ['Ready for AI', `${e.aiReadiness}/10`]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
  const from = `"Signal Zero" <${contact.email}>`, post = mailer();
  const told = await post.sendMail({ from, to: process.env.LEADS_TO || contact.email, replyTo: e.email, subject: `New enquiry from ${e.fullName}${e.company ? `, ${e.company}` : ''}`, text: `${saved ? '' : 'NOT SAVED IN THE DATABASE. Keep this email, it is the only copy.\n\n'}${facts}\n\n${e.elevatorPitch}` })
    .then(() => true, err => (console.error('[leads] owner not told:', err.message), false));
  if (!saved && !told) return NextResponse.json({ success: false, error: `That didn’t send. Your answers are still here. Try again, or email them to ${contact.email}.` }, { status: 502 });

  const name = /^[\p{L}\p{M} .'’-]{1,40}$/u.test(e.fullName) ? e.fullName : 'there';           // never repeat links or odd text back to a stranger's inbox
  const thanks = `Hi ${name},\n\nThank you for writing to Signal Zero. We have your enquiry and will reply within 24 hours.\n\nIf you’d like to add anything, just answer this email.\n\nSignal Zero\n${contact.address}`;
  const thanked = await post.sendMail({ from, to: e.email, replyTo: contact.email, subject: 'We have your enquiry', text: thanks, html: `<div style="background:#ffb81f;padding:40px 24px;font:17px/1.55 Helvetica,Arial,sans-serif;color:#12163a"><div style="max-width:520px;margin:auto">${thanks.split('\n\n').map(p => `<p style="margin:0 0 18px">${safe(p).replace(/\n/g, '<br>')}</p>`).join('')}</div></div>` })
    .then(() => true, err => (console.error('[leads] sender not thanked:', err.message), false));
  if (saved && thanked) await database().from('leads').update({ email_sent: true }).eq('id', id).then(() => {}, () => {});
  return NextResponse.json({ success: true });
}

const where = async params => ((await params)?.path || []).join('/');
export async function GET(_, { params }) {
  if ((await where(params)) !== 'health') return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const ok = await database().from('leads').select('id').limit(1).abortSignal(AbortSignal.timeout(6000)).then(r => !r.error, () => false);
  return NextResponse.json({ ok }, { status: ok ? 200 : 503 });
}
export async function POST(request, { params }) {
  return (await where(params)) === 'leads' ? createLead(request) : NextResponse.json({ error: 'Not found' }, { status: 404 });
}
