import { createClient } from '@supabase/supabase-js';

// Server only. Never import this from a component that starts with 'use client'.
export const database = () => createClient(
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://missing.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'missing', { auth: { persistSession: false } },
);

// A first brake on floods, per visitor and per ten minutes. The real one is a rate limit on /api in Vercel's firewall.
const visits = new Map();
export function tooMany(request, what, limit) {
  const who = `${what} ${request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'}`, now = Date.now();
  const recent = (visits.get(who) || []).filter(t => now - t < 600_000); recent.push(now);
  if (visits.size > 5000) visits.clear(); visits.set(who, recent); return recent.length > limit;
}
