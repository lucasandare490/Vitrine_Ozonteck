'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, RefreshCw, MessageCircle, Users, ShoppingBag, ArrowUpRight, X, Check } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getOrderStatus } from '@/lib/order-status';
import Pagination from './Pagination';
import { notificationHref } from '@/lib/admin-notification-navigation';
import { subscribeStoreUpdates } from '@/lib/store-updates';
import { orderSoundKinds, useAdminNotificationSound, type NoticeSoundMode } from './useAdminNotificationSound';

type Order = { id: string; status: string; status_pagamento: string; created_at: string };
type Notice = { id: string; kind: string; source_id: string; created_at: string; read_at: string | null };
const titles: Record<string,string> = { payment_approved: 'Novo pedido pago', payment_stock_review: 'Pagamento recebido · pedido em análise', order_changed: 'Compra alterada', support_received: 'Nova mensagem de atendimento', support_updated: 'Resposta de atendimento registrada', join_received: 'Interesse registrado ou atualizado' };
export default function AdminNotifications() {
  const [open,setOpen] = useState(false), [orders,setOrders] = useState<Order[]>([]), [notices,setNotices] = useState<Notice[]>([]);
  const [error,setError] = useState(false), [loading,setLoading] = useState(true), [refresh,setRefresh] = useState(0);
  const [counts,setCounts] = useState({ support:0, interests:0, changes:0, unread:0 });
  const [page,setPage] = useState(0), [unreadOnly,setUnreadOnly] = useState(false);
  const [total,setTotal] = useState(0), [loadedView,setLoadedView] = useState('');
  const view = `${page}:${unreadOnly}:${refresh}`;
  const alive = useRef(false), marking = useRef(new Set<string>());
  const root = useRef<HTMLDivElement>(null);
  const [changeStamp,setChangeStamp] = useState({latest:0,checked:0});
  const { mode: soundMode, muted, changeMode, observe, testMessage, test } = useAdminNotificationSound();
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  useEffect(() => {
    let active = true, running = false, queued = false;
    const load = async () => {
      if (!active) return;
      if (running) { queued = true; return; } running = true;
      try {
        let feedQuery = supabase.from('admin_notifications').select('id,kind,source_id,created_at,read_at', {count:'exact'});
        if (unreadOnly) feedQuery = feedQuery.is('read_at',null);
        const soundQuery = soundMode === 'off' || muted ? null : supabase.from('admin_notifications')
          .select('id,created_at').is('read_at',null)
          .order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1);
        if (soundMode === 'orders') soundQuery?.in('kind', orderSoundKinds);
        const [orderResult,support,interests,changes,feed,unread,sound] = await Promise.all([
          supabase.from('pedidos').select('id,status,status_pagamento,created_at').eq('status_pagamento','approved').in('status',['preparando','enviado','entregue']).order('created_at',{ascending:false}).limit(5),
          supabase.from('support_tickets').select('id',{count:'exact',head:true}).eq('status','aberto'),
          supabase.from('join_interests').select('id',{count:'exact',head:true}).eq('status','new'),
          supabase.from('pedido_alteracoes').select('created_at',{count:'exact'}).order('created_at',{ascending:false}).limit(1),
          feedQuery.order('created_at',{ascending:false}).order('id',{ascending:false}).range(page*20,page*20+19),
          supabase.from('admin_notifications').select('id',{count:'exact',head:true}).is('read_at',null),
          soundQuery?.then(result => result, () => null),
        ]);
        if (!active) return;
        if (sound && !sound.error) observe(sound.data?.[0] ?? null, soundMode);
        if ([orderResult,support,interests,changes,feed,unread].some(result=>result.error)) { setError(true); return; }
        const lastPage = Math.max(0,Math.ceil((feed.count||0)/20)-1);
        if (page>lastPage) { setPage(lastPage); return; }
        setChangeStamp({latest:changes.data?.[0]?Date.parse(changes.data[0].created_at):0,checked:Date.now()});
        setError(false); setOrders(orderResult.data||[]); setNotices(feed.data||[]);
        setTotal(feed.count||0);
        setCounts({support:support.count||0,interests:interests.count||0,changes:changes.count||0,unread:unread.count||0});
      } catch { if(active) setError(true); }
      finally { running=false; if(active) { setLoading(false); setLoadedView(view); if(queued) { queued=false; void load(); } } }
    };
    void load();
    const update=()=>{if(!document.hidden)void load();};
    const timer=window.setInterval(update,30000); window.addEventListener('focus',update); window.addEventListener('store-notifications-changed',update);
    const stopSync=subscribeStoreUpdates(['notifications','support','interests','orders'],update);
    return ()=>{active=false;stopSync();window.clearInterval(timer);window.removeEventListener('focus',update);window.removeEventListener('store-notifications-changed',update);};
  },[refresh,page,unreadOnly,view,soundMode,muted,observe]);
  useEffect(()=>{
    if(!open)return;
    const close=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
    document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close);
  },[open]);
  async function markRead(id:string) {
    if (marking.current.has(id)) return;
    marking.current.add(id);
    try { const result=await supabase.rpc('admin_read_notification',{p_id:id}); if(!alive.current)return; if(result.error)throw result.error; setRefresh(value=>value+1); }
    catch { if(alive.current)setError(true); }
    finally { marking.current.delete(id); }
  }
  const recentChange = changeStamp.latest > changeStamp.checked - 86400000 && changeStamp.latest > 0;
  return <div ref={root} className="relative" onKeyDown={event=>{if(event.key==='Escape'){setOpen(false);root.current?.querySelector('button')?.focus();}}}>
    <button type="button" title="Avisos da loja" aria-label={`Notificações da loja${counts.unread ? ', '+counts.unread+' não lidas' : ''}`} aria-expanded={open} aria-controls="store-notifications" onClick={()=>{setOpen(value=>!value);setRefresh(value=>value+1);}} className="relative flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800 transition hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-200"><Bell size={21}/>{(counts.unread>0||recentChange)&&<span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-teal-800 px-1 text-[10px] font-bold leading-5 text-white">{counts.unread>99?'99+':counts.unread||'•'}</span>}</button>
    {open&&<section id="store-notifications" aria-label="Avisos da loja" className="fixed inset-x-3 top-24 z-50 max-h-[75dvh] overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-neutral-700 dark:bg-neutral-900 dark:text-white sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[25rem]">
      <header className="flex items-center gap-3 border-b border-slate-100 bg-teal-50/60 p-5 dark:border-neutral-700 dark:bg-teal-950"><Bell className="text-teal-700" size={24}/><div className="flex-1"><h2 className="font-bold">Central de avisos</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-300">Mensagens, interessados e pedidos</p></div><button type="button" aria-label="Atualizar avisos" onClick={()=>setRefresh(value=>value+1)} className="flex size-11 items-center justify-center rounded-xl hover:bg-white/70"><RefreshCw size={18} className={loading?'animate-spin':''}/></button><button type="button" aria-label="Fechar avisos" onClick={()=>setOpen(false)} className="flex size-11 items-center justify-center rounded-xl hover:bg-white/70"><X size={18}/></button></header>
      <div className="space-y-2 border-b border-slate-100 px-5 py-3 dark:border-neutral-800">
        <label htmlFor="admin-notification-sound" className="block text-sm font-semibold">Som dos avisos</label>
        <div className="flex flex-wrap gap-2">
          <select id="admin-notification-sound" value={soundMode} aria-describedby="admin-notification-sound-help" onChange={event => changeMode(event.target.value as NoticeSoundMode)}
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-neutral-700 dark:bg-neutral-900">
            <option value="off">Desativado</option>
            <option value="orders">Só avisos de pedidos</option>
            <option value="all">Todos os avisos</option>
          </select>
          <button type="button" onClick={test} disabled={soundMode === 'off' || muted}
            className="min-h-11 rounded-lg border border-teal-700 px-3 text-sm font-semibold text-teal-800 disabled:opacity-45 dark:text-teal-200">Testar som</button>
        </div>
        <p id="admin-notification-sound-help" className="text-xs text-slate-600 dark:text-slate-300">
          {muted ? 'O som está silenciado nas preferências de acessibilidade.' : 'Salvo neste navegador. Toca enquanto o painel da loja estiver visível.'}
        </p>
        {testMessage && <p role="status" className="text-xs text-slate-600 dark:text-slate-300">{testMessage}</p>}
      </div>
      {loading||loadedView!==view?<p role="status" className="p-5 text-sm">Consultando avisos…</p>:error?<p role="alert" className="m-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Não foi possível atualizar todos os avisos. Use o botão atualizar para conferir novamente.</p>:<>
        <div className="grid grid-cols-2 gap-3 p-4"><Link href="/admin/suporte" onClick={()=>setOpen(false)} className="rounded-2xl border border-slate-200 p-4 dark:border-neutral-700"><MessageCircle size={19} className="text-teal-700"/><strong className="mt-2 block text-2xl">{counts.support}</strong><span className="text-xs text-slate-500">Atendimentos abertos</span></Link><Link href="/admin/interessados" onClick={()=>setOpen(false)} className="rounded-2xl border border-slate-200 p-4 dark:border-neutral-700"><Users size={19} className="text-teal-700"/><strong className="mt-2 block text-2xl">{counts.interests}</strong><span className="text-xs text-slate-500">Novos interessados</span></Link></div>
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-2"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Atividades</h3><button type="button" aria-pressed={unreadOnly} onClick={()=>{setUnreadOnly(value=>!value);setPage(0);}} className="min-h-11 rounded-xl border border-teal-700 px-3 text-sm font-semibold text-teal-800 dark:text-teal-200">Não lidas ({counts.unread})</button></div>
        {!notices.length&&<p className="px-5 py-3 text-sm text-slate-500">Novos avisos aparecerão aqui.</p>}
        <ul>{notices.map(notice=>{const href=notificationHref(notice); const content=<><strong className="block">{titles[notice.kind]||'Atualização da loja'}</strong><time className="mt-1 block text-xs text-slate-500">{new Date(notice.created_at).toLocaleString('pt-BR')}</time></>; return <li key={notice.id} className={`flex items-start gap-2 border-t border-slate-100 px-4 py-3 dark:border-neutral-800 ${notice.read_at?'':'bg-teal-50/40 dark:bg-teal-950/30'}`}>{href?<Link href={href} onNavigate={()=>setOpen(false)} className="min-w-0 flex-1 rounded-lg p-1 text-sm">{content}</Link>:<span className="min-w-0 flex-1 p-1 text-sm">{content}</span>}{!notice.read_at&&<button type="button" onClick={()=>void markRead(notice.id)} aria-label={`Marcar como lido: ${titles[notice.kind]||'Atualização da loja'}`} className="flex size-11 shrink-0 items-center justify-center rounded-xl text-teal-700 hover:bg-teal-100"><Check size={18}/></button>}</li>;})}</ul>
        <div className="px-4 pb-4"><Pagination label="Páginas de avisos" page={page+1} totalPages={Math.max(1,Math.ceil(total/20))} totalItems={total} pageSize={20} onChange={next=>setPage(next-1)} /></div>
        <details className="border-t border-slate-100 p-5 dark:border-neutral-800"><summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold"><ShoppingBag size={18}/>Pedidos pagos recentes ({orders.length})</summary>{orders.map(order=><Link key={order.id} href={`/admin/pedidos?pedido=${encodeURIComponent(order.id)}`} onClick={()=>setOpen(false)} className="mt-2 flex min-h-11 items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-neutral-800"><span><strong>#{order.id.slice(0,8)}</strong><span className="mt-1 block">{getOrderStatus(order.status,order.status_pagamento).label}</span></span><ArrowUpRight size={16}/></Link>)}</details>
        <Link href="/admin/pedidos#compras-alteradas" onClick={()=>setOpen(false)} className="flex min-h-12 items-center justify-between border-t border-slate-100 px-5 py-3 text-sm font-semibold text-teal-800 dark:border-neutral-800 dark:text-teal-200">Compras alteradas: {counts.changes}<ArrowUpRight size={17}/></Link>
      </>}
    </section>}
  </div>;
}
