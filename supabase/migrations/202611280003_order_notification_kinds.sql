begin;

-- Keep order-event triggers compatible with persistent administrative notices.
alter table public.admin_notifications drop constraint admin_notifications_kind_check;
alter table public.admin_notifications add constraint admin_notifications_kind_check
  check (kind in ('support_received','support_updated','join_received','payment_approved','order_changed'));

notify pgrst, 'reload schema';
commit;
