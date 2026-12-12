-- Withdraw the Kesen line from new sales while retaining order snapshots.
update public.produtos
set is_deleted = true
where code in ('CAP-CO-KES', 'CAP-PRO-KES', 'CAP-SH-OK', 'CAP-MAS-OK')
  and is_deleted is distinct from true;
