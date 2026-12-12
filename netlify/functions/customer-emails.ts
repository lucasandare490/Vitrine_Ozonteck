import type { Config } from '@netlify/functions';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';
import { customerEmailDetails, renderCustomerEmail, type CustomerEmailEvent } from '../../lib/customer-email';
import { shouldDeliverOrderEmail, emailRetry, customerEmailConfiguration } from '../../lib/customer-email-delivery';

// A scheduled function has no public HTTP endpoint. Credentials stay in server env vars.
export const config: Config = { schedule: '*/5 * * * *' };

export type ContactTarget = { owner: string; reference: string; kind: 'support' | 'interest' };
export type EmailDeliveryResult = 'configuration_pending' | 'no_due_job' | 'sent' | 'skipped'
  | 'retry_pending' | 'failed' | 'accepted_ack_uncertain' | 'queue_unavailable';
export async function deliverOneCustomerEmail(target?: ContactTarget): Promise<EmailDeliveryResult> {
  const configuration = customerEmailConfiguration(process.env);
  if (!configuration) return 'configuration_pending';
  const { url, key, user, pass, siteUrl, store: storeAddress } = configuration;
  const site = new URL(siteUrl);
  let db: SupabaseClient;
  try { db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }); }
  catch { return 'configuration_pending'; }
  let data;
  try {
    const result = target ? await db.rpc('claim_contact_email', { p_owner: target.owner, p_reference: target.reference, p_kind: target.kind }) : await db.rpc('claim_customer_email_v2');
    if (result.error) return 'queue_unavailable';
    data = result.data;
  } catch { return 'queue_unavailable'; }
  const job = data?.[0] as { id: string; lease: string; user_id: string; pedido_id: string | null; support_id: string | null; join_interest_id?: string | null; audience?: 'customer' | 'store'; event: CustomerEmailEvent; attempts: number } | undefined;
  if (!job) return 'no_due_job';
  const finish = async (values: Record<string, unknown>) => {
    const result = await db.from('customer_email_outbox').update(values).eq('id', job.id).eq('lease', job.lease).eq('state', 'sending').select('id');
    if (result.error || result.data?.length !== 1) throw new Error('EMAIL_ACK_FAILED');
  };
  let accepted = false;
  try {
    const { data: account, error: accountError } = await db.auth.admin.getUserById(job.user_id);
    if (accountError) throw new Error('EMAIL_ACCOUNT_LOOKUP_FAILED');
    if (job.audience !== 'store' && (!account.user?.email || !account.user.email_confirmed_at)) {
      await finish({ state: 'skipped', error_code: 'NO_VERIFIED_EMAIL', lease: null, locked_until: null });
      return 'skipped';
    }
    let orderDetails, supportDetails, interestDetails;
    if (job.pedido_id) {
      const { data: order, error: orderError } = await db.from('pedidos')
        .select('user_id,status,status_pagamento,retirada_pronta_em,endereco_entrega,valor_total,itens,created_at')
        .eq('id', job.pedido_id).maybeSingle();
      if (orderError) throw new Error('EMAIL_ORDER_LOOKUP_FAILED');
      if (!order || order.user_id !== job.user_id || !shouldDeliverOrderEmail(job.event, order)) {
        await finish({ state: 'skipped', error_code: 'EVENT_SUPERSEDED', lease: null, locked_until: null });
        return 'skipped';
      }
      orderDetails = order;
    }
    if (job.support_id) {
      const ticket = await db.from('support_tickets').select('user_id,subject,status,created_at').eq('id', job.support_id).maybeSingle();
      if (ticket.error) throw new Error('EMAIL_SUPPORT_LOOKUP_FAILED');
      if (!ticket.data || ticket.data.user_id !== job.user_id) {
        await finish({ state: 'skipped', error_code: 'EVENT_SUPERSEDED', lease: null, locked_until: null }); return 'skipped';
      }
      supportDetails = ticket.data;
    }
    if (job.join_interest_id) {
      const interest = await db.from('join_interests')
        .select('user_id,name,phone,email,interest,created_at,last_submitted_at,contact_consent').eq('id', job.join_interest_id).maybeSingle();
      if (interest.error) throw new Error('EMAIL_INTEREST_LOOKUP_FAILED');
      if (!interest.data || interest.data.user_id !== job.user_id || !interest.data.contact_consent) {
        await finish({ state: 'skipped', error_code: 'EVENT_SUPERSEDED', lease: null, locked_until: null }); return 'skipped';
      }
      interestDetails = interest.data;
    }
    const store = job.audience === 'store';
    const profile = await db.from('profiles').select('nome,telefone').eq('id', job.user_id).maybeSingle();
    const summary = customerEmailDetails({
      store, profile: profile.data, accountName: account.user?.user_metadata?.nome ?? account.user?.user_metadata?.full_name,
      accountEmail: account.user?.email_confirmed_at ? account.user.email : undefined,
      order: orderDetails, support: supportDetails, interest: interestDetails,
    });
    const content = renderCustomerEmail({ event: job.event, siteUrl,
      ...summary,
      reference: job.pedido_id || job.support_id || job.join_interest_id || undefined, audience: store ? 'store' : 'customer',
      actionLabel: job.pedido_id ? 'Ver pedido' : job.support_id ? 'Ver atendimento' : job.join_interest_id ? 'Ver solicitação' : undefined,
      actionUrl: store ? job.join_interest_id ? `/admin/interessados?interessado=${encodeURIComponent(job.join_interest_id)}` : job.pedido_id ? `/admin/pedidos?pedido=${encodeURIComponent(job.pedido_id)}` : `/admin/suporte?atendimento=${encodeURIComponent(job.support_id || '')}` : job.pedido_id ? `/conta/pedidos?pedido=${encodeURIComponent(job.pedido_id)}` : job.support_id ? `/suporte?atendimento=${encodeURIComponent(job.support_id)}` : job.join_interest_id ? '/junte-se-a-nos' : '/conta',
    });
    const smtp = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user, pass }, connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 8000,
      disableFileAccess: true, disableUrlAccess: true,
    });
    try {
      const recipient = store ? storeAddress : account.user!.email!;
      const result = await smtp.sendMail({ from: { name: 'Ozonteck Recife | Rogério André', address: user },
        to: recipient, messageId: `<${job.id}@${site.hostname}>`, ...content });
      if (!result.accepted?.some(address => typeof address === 'string' && address.toLowerCase() === recipient.toLowerCase())) throw new Error('EMAIL_NOT_ACCEPTED');
      accepted = true;
    } finally { smtp.close(); }
    await finish({ state: 'sent', sent_at: new Date().toISOString(), error_code: null, lease: null, locked_until: null });
    return 'sent';
  } catch {
    // Never expose SMTP responses, addresses, body text or credentials in logs.
    // An accepted SMTP message with a failed DB acknowledgement is held for manual review.
    const retry = emailRetry(job.attempts);
    try {
      await finish(accepted
        ? { state: 'failed', error_code: 'ACCEPTED_ACK_UNCERTAIN', lease: null, locked_until: null }
        : { ...retry, error_code: 'DELIVERY_FAILED' });
    } catch { return accepted ? 'accepted_ack_uncertain' : 'queue_unavailable'; }
    return accepted ? 'accepted_ack_uncertain' : retry.state === 'failed' ? 'failed' : 'retry_pending';
  }
}

/** Drain a small batch; the database still enforces leases, daily caps and priority. */
export async function drainCustomerEmails(deliver = deliverOneCustomerEmail, now = Date.now) {
  const deadline = now() + 5000;
  // Start another SMTP attempt only in this short window. Even a slow final
  // attempt keeps its existing transport timeouts; no parallel duplicate sends.
  for (let count = 0; count < 4 && now() < deadline; count++) {
    const result = await deliver();
    if (result !== 'sent' && result !== 'skipped') break;
  }
}
export default async function deliverCustomerEmail() { await drainCustomerEmails(); }
