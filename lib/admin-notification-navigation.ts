'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

const destinations = {
  interest: { path: '/admin/interessados', param: 'interessado', kinds: ['join_received'] },
  support: { path: '/admin/suporte', param: 'atendimento', kinds: ['support_received', 'support_updated'] },
  order: { path: '/admin/pedidos', param: 'pedido', kinds: ['payment_approved', 'payment_stock_review', 'order_changed'] },
} as const;
type Destination = keyof typeof destinations;

export function notificationHref(notice: { id: string; kind: string; source_id: string }) {
  const destination = Object.values(destinations).find(item => (item.kinds as readonly string[]).includes(notice.kind));
  if (!destination) return null;
  const params = new URLSearchParams({ [destination.param]: notice.source_id, aviso: notice.id });
  return `${destination.path}?${params}`;
}

// The destination calls this only once its exact record has been committed to the UI.
// Validate the notice/source pair before acknowledging; a URL alone is not proof of arrival.
export function useNotificationArrival(destination: Destination, sourceId: string, notificationId: string, ready: boolean) {
  const [failure, setFailure] = useState('');
  const [attempt, setAttempt] = useState(0);
  const key = `${destination}:${sourceId}:${notificationId}`;
  useEffect(() => {
    if (!sourceId || !ready) return;
    const element = document.getElementById(`notification-source-${sourceId}`);
    element?.scrollIntoView({ block: 'center' });
    element?.focus({ preventScroll: true });
  }, [destination, sourceId, ready]);
  useEffect(() => {
    if (!sourceId || !notificationId || !ready) return;
    let active = true;
    const acknowledge = async () => {
      try {
        const result = await supabase.from('admin_notifications').select('id')
          .eq('id', notificationId).eq('source_id', sourceId).in('kind', [...destinations[destination].kinds])
          .is('read_at', null).maybeSingle();
        if (!active) return;
        if (result.error) throw result.error;
        if (result.data) {
          const read = await supabase.rpc('admin_read_notification', { p_id: notificationId });
          if (!active) return;
          if (read.error) throw read.error;
          window.dispatchEvent(new Event('store-notifications-changed'));
        }
        setFailure('');
      } catch { if (active) setFailure(key); }
    };
    void acknowledge();
    return () => { active = false; };
  }, [destination, sourceId, notificationId, ready, attempt, key]);
  return { readError: failure === key && ready, retryRead: () => setAttempt(value => value + 1) };
}
