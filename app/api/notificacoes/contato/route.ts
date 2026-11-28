import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { readJsonBody, RequestBodyError } from '@/lib/server/http';
import { deliverOneCustomerEmail } from '../../../../netlify/functions/customer-emails';

export const runtime = 'nodejs';
export const maxDuration = 60;
export async function POST(request: Request) {
  try {
    const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
    if (!token) return NextResponse.json({ error: 'Entre na sua conta.' }, { status: 401 });
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return NextResponse.json({ status: 'configuration_pending' }, { status: 503 });
    const caller = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: { user }, error } = await caller.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Sessão expirada.' }, { status: 401 });
    const body = await readJsonBody(request, 512) as { kind?: string; reference?: string };
    if (!body || !['support','interest'].includes(body.kind || '') || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(body.reference || '')) return NextResponse.json({ error: 'Registro inválido.' }, { status: 400 });
    // Reading through the caller's RLS also enforces ownership/admin access and account MFA.
    const record = await caller.from(body.kind === 'support' ? 'support_tickets' : 'join_interests').select('user_id').eq('id', body.reference!).maybeSingle();
    if (record.error || !record.data) return NextResponse.json({ error: 'Registro indisponível.' }, { status: 403 });
    if (body.kind === 'interest') {
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!serviceKey) return NextResponse.json({ status: 'configuration_pending' }, { status: 202 });
      const service = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const queued = await service.rpc('ensure_interest_notification', { p_owner: record.data.user_id, p_reference: body.reference });
      if (queued.error) return NextResponse.json({ status: 'queued' }, { status: 202 });
    }
    let sent = 0;
    for (let index = 0; index < 4; index++) {
      const result = await deliverOneCustomerEmail({ owner: record.data.user_id, reference: body.reference!, kind: body.kind as 'support' | 'interest' });
      if (result === 'configuration_pending') return NextResponse.json({ status: result }, { status: 202 });
      if (result === 'sent') sent++;
      else if (result === 'no_due_job') break;
      else return NextResponse.json({ status: 'queued', accepted: sent }, { status: 202 });
    }
    return NextResponse.json({ status: sent ? 'accepted' : 'queued', accepted: sent });
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
    return NextResponse.json({ status: 'queued' }, { status: 202 });
  }
}
