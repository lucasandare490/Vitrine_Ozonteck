'use client';
import Pagination from '@/components/Pagination';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useNotificationArrival } from '@/lib/admin-notification-navigation';
import { subscribeStoreUpdates } from '@/lib/store-updates';

type Interest = { id: string; name: string; phone: string; email: string; interest: string; status: string; created_at: string };
export default function InterestedPeople() {
  return <Suspense fallback={<p role="status">Carregando interessados…</p>}><InterestedPeopleContent /></Suspense>;
}
function InterestedPeopleContent() {
  const params = useSearchParams();
  const target = params.get('interessado') || '';
  const notificationId = params.get('aviso') || '';
  const [rows, setRows] = useState<Interest[]>([]);
  const [settledView, setSettledView] = useState('');
  const [page, setPage] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('new');
  const view = JSON.stringify([target, filter, page]);
  const visibleRows = settledView === view ? rows : [];
  const loading = settledView !== view;
  const { readError, retryRead } = useNotificationArrival('interest', target, notificationId, !error && visibleRows.some(row => row.id === target));
  const refresh = useRef<(() => Promise<void>) | null>(null);
  useEffect(() => {
    let active = true, generation = 0;
    const load = async () => {
      if (!active) return;
      const run = ++generation;
      try {
        let query = supabase.from('join_interests').select('id,name,phone,email,interest,status,created_at');
        if (target) query = query.eq('id', target);
        else {
          query = query.order('created_at', { ascending: false }).order('id').range(page * 30, page * 30 + 29);
          if (filter !== 'all') query = query.eq('status', filter);
        }
        const result = await query;
        if (!active || run !== generation) return;
        if (result.error) throw result.error;
        setRows(result.data || []); setError('');
      } catch { if (active && run === generation) { setRows([]); setError('Não foi possível consultar os interessados. Confira sua autorização.'); } }
      finally { if (active && run === generation) setSettledView(view); }
    };
    // Mutations use the loader for the currently committed filter/page.
    refresh.current = load;
    const start = setTimeout(() => void load(), 0);
    const timer = setInterval(() => { if (!document.hidden) void load(); }, 30000);
    const stopSync = subscribeStoreUpdates(['interests'], load);
    return () => {
      active = false; refresh.current = null;
      stopSync();
      clearTimeout(start); clearInterval(timer);
    };
  }, [filter, page, target, view]);
  async function update(row: Interest) {
    if (busy) return; setBusy(true); setError('');
    try {
      const result = await supabase.rpc('admin_set_join_interest_status', { p_id: row.id, p_status: row.status === 'new' ? 'contacted' : 'new' });
      if (!refresh.current) return;
      if (result.error || !result.data) throw new Error(); await refresh.current();
    } catch { if (refresh.current) setError('Não foi possível salvar o contato. Tente novamente.'); }
    finally { if (refresh.current) setBusy(false); }
  }
  return <section className="min-w-0 space-y-5"><h1 className="text-2xl font-bold">Interessados em consumo e distribuição</h1><p className="text-sm text-slate-600">Solicitações de contato autorizadas. Novos registros geram aviso no painel e e-mails para a loja e a conta do interessado. O cadastro oficial continua separado.</p>
    {target && <p role="status" className="text-sm">Solicitação indicada no aviso. <Link href="/admin/interessados" className="inline-link">Voltar à lista de interessados</Link></p>}
    <label className="block text-sm">Situação<select disabled={!!target} value={filter} onChange={event => { setFilter(event.target.value); setPage(0); }} className="ml-3 max-w-full rounded-lg border bg-white p-3 text-slate-900 disabled:opacity-50"><option value="all">Todos os registros</option><option value="new">Novos</option><option value="contacted">Contato realizado</option></select></label>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {readError && <p role="alert">O registro foi aberto, mas não foi possível marcar o aviso como lido. <button type="button" onClick={retryRead} className="min-h-11 underline">Tentar novamente</button></p>}
    {loading && <p role="status">Carregando interessados…</p>}
    {!loading && !error && !visibleRows.length && <p>{target ? 'Solicitação não encontrada ou indisponível para sua conta. O aviso continua não lido.' : 'Nenhuma solicitação neste filtro. Escolha “Todos os registros” para conferir também os contatos já realizados.'}</p>}
    {visibleRows.map(row => <article key={row.id} id={`notification-source-${row.id}`} tabIndex={row.id===target?-1:undefined} aria-label={row.id===target?'Solicitação indicada no aviso':undefined} className={`space-y-2 rounded-xl border bg-white p-5 text-slate-900 ${row.id===target?'border-teal-600 ring-2 ring-teal-600':''}`}><h2 className="break-words font-bold">{row.name}</h2><p className="break-words text-sm">{row.phone} · {row.email}</p><p className="text-sm">Interesse: {({ consumo: 'Consumo', distribuicao: 'Distribuição', ambos: 'Consumo e distribuição' } as Record<string,string>)[row.interest]} · {new Date(row.created_at).toLocaleString('pt-BR')}</p><button type="button" disabled={busy} onClick={() => void update(row)} className="min-h-11 rounded-lg bg-teal-700 px-4 text-sm font-bold text-white disabled:opacity-50">{row.status === 'new' ? 'Marcar contato realizado' : 'Reabrir para contato'}</button></article>)}
    {!target && <Pagination label="Páginas de interessados" page={page + 1} hasNext={visibleRows.length === 30} busy={busy||loading} onChange={next => setPage(next - 1)} />}
  </section>;
}
