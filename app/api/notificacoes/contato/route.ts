import { NextResponse } from 'next/server';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { readJsonBody, RequestBodyError } from '@/lib/server/http';
import { deliverOneCustomerEmail } from '../../../../netlify/functions/customer-emails';
import { emailServiceUrl } from '@/lib/customer-email-delivery';

export const runtime = 'nodejs';
export const maxDuration = 60;
export async function POST(request: Request) {
  try {
    const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
    if (!token) return NextResponse.json({ error: 'Entre na sua conta.' }, { status: 401 });
    const url = emailServiceUrl(process.env.NEXT_PUBLIC_SUPABASE_URL), key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
    if (!url || !key || /\s/.test(key)) return NextResponse.json({ status: 'configuration_pending' }, { status: 503 });
    let caller: SupabaseClient;
    try { caller = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } }); }
    catch { return NextResponse.json({ status: 'configuration_pending' }, { status: 503 }); }
    const { data: { user }, error } = await caller.auth.getUser(token);
    if (error || !user) return NextResponse.json({ error: 'Sessão expirada.' }, { status: 401 });
    const body = await readJsonBody(request, 512) as { kind?: string; reference?: string };
    if (!body || !['support','interest'].includes(body.kind || '') || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(body.reference || '')) return NextResponse.json({ error: 'Registro inválido.' }, { status: 400 });
    // Reading through the caller's RLS also enforces ownership/admin access and account MFA.
    const record = await caller.from(body.kind === 'support' ? 'support_tickets' : 'join_interests').select('user_id').eq('id', body.reference!).maybeSingle();
    if (record.error || !record.data) return NextResponse.json({ error: 'Registro indisponível.' }, { status: 403 });
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!serviceKey || /\s/.test(serviceKey)) return NextResponse.json({ status: 'configuration_pending' }, { status: 202 });
    let service: SupabaseClient;
    try { service = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } }); }
    catch { return NextResponse.json({ status: 'configuration_pending' }, { status: 202 }); }
    if (body.kind === 'interest') {
      const queued = await service.rpc('ensure_interest_notification', { p_owner: record.data.user_id, p_reference: body.reference });
      if (queued.error) return NextResponse.json({ status: 'queue_unavailable' }, { status: 202 });
    }
    let configurationPending = false;
    let uncertain = false;
    for (let index = 0; index < 4; index++) {
      const result = await deliverOneCustomerEmail({ owner: record.data.user_id, reference: body.reference!, kind: body.kind as 'support' | 'interest' });
      configurationPending = result === 'configuration_pending';
      uncertain = result === 'accepted_ack_uncertain';
      if (!['sent','skipped'].includes(result)) break;
    }
    const summary = await service.rpc('contact_email_delivery_status', {
      p_owner: record.data.user_id, p_reference: body.reference, p_kind: body.kind,
    });
    const state = summary.data?.[0] as { status: string; accepted: number; expected: number } | undefined;
    const valid = !summary.error && state && state.expected === 2 && Number.isInteger(state.accepted)
      && state.accepted >= 0 && state.accepted <= 2
      && ['accepted','partial','queued','retry_pending','failed','accepted_ack_uncertain'].includes(state.status)
      && (state.status !== 'accepted' || state.accepted === 2);
    // A local send count is never evidence of completion. Inspect the persisted
    // latest pair even on repeated calls or when a scheduled worker sent it.
    const status = uncertain ? 'accepted_ack_uncertain'
      : valid && ['accepted','failed','accepted_ack_uncertain'].includes(state.status) ? state.status
      : configurationPending ? 'configuration_pending' : valid ? state.status : 'queue_unavailable';
    return NextResponse.json({ status, accepted: valid ? state.accepted : 0 }, { status: status === 'accepted' ? 200 : 202 });
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
    return NextResponse.json({ status: 'queue_unavailable' }, { status: 202 });
  }
}
