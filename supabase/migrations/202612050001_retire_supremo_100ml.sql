-- Owner confirmed this presentation is not manufactured. Keep historical orders.
update public.produtos
set is_deleted = true
where code = 'P100-SUPREMO' and is_deleted = false;
