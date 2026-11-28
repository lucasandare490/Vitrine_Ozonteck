'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, RefreshCw, MessageCircle, Users, ShoppingBag, ArrowUpRight, X, Check } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getOrderStatus } from '@/lib/order-status';

type Order = { id: string; status: string; status_pagamento: string; created_at: string };
type Notice = { id: string; kind: string; source_id: string; created_at: string; read_at: string | null };
const titles: Record<string,string> = { payment_approved: 'Novo pedido pago', order_changed: 'Compra alterada', support_received: 'Nova mensagem de atendimento', support_updated: 'Resposta de atendimento registrada', join_received: 'Interesse registrado ou atualizado' };
export default function AdminNotifications() {
  const [open,setOpen] = useState(false), [orders,setOrders] = useState<Order[]>([]), [notices,setNotices] = useState<Notice[]>([]);
  const [error,setError] = useState(false), [loading,setLoading] = useState(true), [refresh,setRefresh] = useState(0);
  const [counts,setCounts] = useState({ support:0, interests:0, changes:0, unread:0 });
  const root = useRef<HTMLDivElement>(null);
  const [changeStamp,setChangeStamp] = useState({latest:0,checked:0});
  useEffect(() => {
    let active = true, running = false;
    const load = async () => {
      if (running) return; running = true;
      try {
        const [orderResult,support,interests,changes,feed,unread] = await Promise.all([
          supabase.from('pedidos').select('id,status,status_pagamento,created_at').eq('status_pagamento','approved').in('status',['preparando','enviado','entregue']).order('created_at',{ascending:false}).limit(5),
          supabase.from('support_tickets').select('id',{count:'exact',head:true}).eq('status','aberto'),
          supabase.from('join_interests').select('id',{count:'exact',head:true}).eq('status','new'),
          supabase.from('pedido_alteracoes').select('created_at',{count:'exact'}).order('created_at',{ascending:false}).limit(1),
          supabase.from('admin_notifications').select('id,kind,source_id,created_at,read_at').order('created_at',{ascending:false}).limit(20),
          supabase.from('admin_notifications').select('id',{count:'exact',head:true}).is('read_at',null),
        ]);
        if (!active) return;
        if ([orderResult,support,interests,changes,feed,unread].some(result=>result.error)) { setError(true); return; }
        setChangeStamp({latest:changes.data?.[0]?Date.parse(changes.data[0].created_at):0,checked:Date.now()});
        setError(false); setOrders(orderResult.data||[]); setNotices(feed.data||[]);
        setCounts({support:support.count||0,interests:interests.count||0,changes:changes.count||0,unread:unread.count||0});
      } catch { if(active) setError(true); }
      finally { running=false; if(active) setLoading(false); }
    };
    void load();
    const update=()=>{if(!document.hidden)void load();};
    const timer=window.setInterval(update,30000); window.addEventListener('focus',update); window.addEventListener('store-notifications-changed',update);
    return ()=>{active=false;window.clearInterval(timer);window.removeEventListener('focus',update);window.removeEventListener('store-notifications-changed',update);};
  },[refresh]);
  useEffect(()=>{
    if(!open)return;
    const close=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
    document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close);
  },[open]);
  async function markRead(id:string) {
    try { const result=await supabase.rpc('admin_read_notification',{p_id:id}); if(result.error)throw result.error; setRefresh(value=>value+1); }
    catch { setError(true); }
  }
  const recentChange = changeStamp.latest > changeStamp.checked - 86400000 && changeStamp.latest > 0;
  return <div ref={root} className="relative" onKeyDown={event=>{if(event.key==='Escape'){setOpen(false);root.current?.querySelector('button')?.focus();}}}>
    <button type="button" title="Avisos da loja" aria-label={`Notificações da loja${counts.unread ? ', '+counts.unread+' não lidas' : ''}`} aria-expanded={open} aria-controls="store-notifications" onClick={()=>{setOpen(value=>!value);setRefresh(value=>value+1);}} className="relative flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800 transition hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-200"><Bell size={21}/>{(counts.unread>0||recentChange)&&<span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-teal-800 px-1 text-[10px] font-bold leading-5 text-white">{counts.unread>99?'99+':counts.unread||'•'}</span>}</button>
    {open&&<section id="store-notifications" aria-label="Avisos da loja" className="fixed inset-x-3 top-24 z-50 max-h-[75dvh] overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-neutral-700 dark:bg-neutral-900 dark:text-white sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[25rem]">
      <header className="flex items-center gap-3 border-b border-slate-100 bg-teal-50/60 p-5 dark:border-neutral-700 dark:bg-teal-950"><Bell className="text-teal-700" size={24}/><div className="flex-1"><h2 className="font-bold">Central de avisos</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-300">Mensagens, interessados e pedidos</p></div><button type="button" aria-label="Atualizar avisos" onClick={()=>setRefresh(value=>value+1)} className="flex size-11 items-center justify-center rounded-xl hover:bg-white/70"><RefreshCw size={18} className={loading?'animate-spin':''}/></button><button type="button" aria-label="Fechar avisos" onClick={()=>setOpen(false)} className="flex size-11 items-center justify-center rounded-xl hover:bg-white/70"><X size={18}/></button></header>
      {loading?<p role="status" className="p-5 text-sm">Consultando avisos…</p>:error?<p role="alert" className="m-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Não foi possível atualizar todos os avisos. Use o botão atualizar para conferir novamente.</p>:<>
        <div className="grid grid-cols-2 gap-3 p-4"><Link href="/admin/suporte" onClick={()=>setOpen(false)} className="rounded-2xl border border-slate-200 p-4 dark:border-neutral-700"><MessageCircle size={19} className="text-teal-700"/><strong className="mt-2 block text-2xl">{counts.support}</strong><span className="text-xs text-slate-500">Atendimentos abertos</span></Link><Link href="/admin/interessados" onClick={()=>setOpen(false)} className="rounded-2xl border border-slate-200 p-4 dark:border-neutral-700"><Users size={19} className="text-teal-700"/><strong className="mt-2 block text-2xl">{counts.interests}</strong><span className="text-xs text-slate-500">Novos interessados</span></Link></div>
        <h3 className="px-5 pb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Últimas atividades</h3>
        {!notices.length&&<p className="px-5 py-3 text-sm text-slate-500">Novas mensagens e interesses aparecerão aqui.</p>}
        <ul>{notices.map(notice=><li key={notice.id} className={`flex items-start gap-2 border-t border-slate-100 px-4 py-3 dark:border-neutral-800 ${notice.read_at?'':'bg-teal-50/40 dark:bg-teal-950/30'}`}><Link href={notice.kind==='join_received'?'/admin/interessados':notice.kind==='payment_approved'||notice.kind==='order_changed'?`/admin/pedidos?pedido=${notice.source_id}`:'/admin/suporte'} onClick={()=>{setOpen(false);void markRead(notice.id);}} className="min-w-0 flex-1 rounded-lg p-1 text-sm"><strong className="block">{titles[notice.kind]||'Atualização da loja'}</strong><time className="mt-1 block text-xs text-slate-500">{new Date(notice.created_at).toLocaleString('pt-BR')}</time></Link>{!notice.read_at&&<button type="button" onClick={()=>void markRead(notice.id)} aria-label="Marcar aviso como lido" className="flex size-11 shrink-0 items-center justify-center rounded-xl text-teal-700 hover:bg-teal-100"><Check size={18}/></button>}</li>)}</ul>
        <details className="border-t border-slate-100 p-5 dark:border-neutral-800"><summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold"><ShoppingBag size={18}/>Pedidos pagos recentes ({orders.length})</summary>{orders.map(order=><Link key={order.id} href={`/admin/pedidos?pedido=${encodeURIComponent(order.id)}`} onClick={()=>setOpen(false)} className="mt-2 flex min-h-11 items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-neutral-800"><span><strong>#{order.id.slice(0,8)}</strong><span className="mt-1 block">{getOrderStatus(order.status,order.status_pagamento).label}</span></span><ArrowUpRight size={16}/></Link>)}</details>
        <Link href="/admin/pedidos#compras-alteradas" onClick={()=>setOpen(false)} className="flex min-h-12 items-center justify-between border-t border-slate-100 px-5 py-3 text-sm font-semibold text-teal-800 dark:border-neutral-800 dark:text-teal-200">Compras alteradas: {counts.changes}<ArrowUpRight size={17}/></Link>
      </>}
    </section>}
  </div>;
}
