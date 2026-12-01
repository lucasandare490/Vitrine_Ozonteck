import type { CustomerEmailEvent } from './customer-email.ts';

export type EmailOrder = { status: string; status_pagamento: string; user_id: string; retirada_pronta_em?: string | null; endereco_entrega?: { modalidade?: string } | null };

/** Suppress obsolete messages when settlement or fulfilment overtakes the queue. */
export function shouldDeliverOrderEmail(event: CustomerEmailEvent, order: EmailOrder) {
  const paid = order.status_pagamento === 'approved';
  switch (event) {
    case 'payment_pending': return order.status === 'pending' && ['pending','in_process','authorized'].includes(order.status_pagamento);
    case 'payment_approved': return paid && ['preparando','enviado','entregue'].includes(order.status);
    case 'payment_stock_review': return paid && order.status === 'revisao_estoque';
    case 'payment_rejected': return order.status_pagamento === 'rejected' && order.status === 'pagamento_recusado';
    case 'order_shipped': return paid && order.status === 'enviado';
    case 'pickup_ready': return paid && order.status === 'preparando' && !!order.retirada_pronta_em && order.endereco_entrega?.modalidade === 'retirada';
    case 'order_delivered': return paid && order.status === 'entregue';
    case 'order_cancelled': return ['cancelado','cancelled'].includes(order.status);
    case 'refund_confirmed': return order.status_pagamento === 'refunded' && order.status === 'reembolsado';
    case 'order_changed': return !['cancelado','cancelled'].includes(order.status);
    default: return false;
  }
}

/** Reject malformed configuration before claiming a job or opening a transport. */
export function emailServiceUrl(value: string | undefined): string | null {
  try {
    const url = new URL(value || '');
    return url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash
      ? url.href : null;
  } catch { return null; }
}

export function customerEmailConfiguration(env: Record<string, string | undefined>) {
  const url = emailServiceUrl(env.NEXT_PUBLIC_SUPABASE_URL);
  const siteUrl = emailServiceUrl(env.NEXT_PUBLIC_SITE_URL);
  const key = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_APP_PASSWORD?.replace(/\s/g, '');
  // A single mailbox only: never accept header injection, lists or display names.
  const mailbox = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;
  const store = env.STORE_NOTIFICATION_EMAIL === undefined ? user : env.STORE_NOTIFICATION_EMAIL.trim();
  if (env.CUSTOMER_EMAIL_ENABLED !== 'true' || !url || !siteUrl || !key || /\s/.test(key)
    || !user || !mailbox.test(user) || !pass || !store || !mailbox.test(store)) return null;
  return { url, siteUrl, key, user, pass, store };
}

export function emailRetry(attempt: number, now = Date.now()) {
  return {
    state: attempt >= 5 ? 'failed' : 'pending',
    available_at: new Date(now + Math.min(1440, 5 * 2 ** Math.max(0, attempt - 1)) * 60_000).toISOString(),
    lease: null,
    locked_until: null,
  };
}
