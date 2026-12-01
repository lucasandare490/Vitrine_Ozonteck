'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { isRetiredProduct } from '@/lib/catalog-availability';
import { isHiddenTestProduct as isTestProduct, productPath } from '@/lib/products';
import { StorePrice } from '@/components/StorePricing';
import { subscribeStoreUpdates } from '@/lib/store-updates';

type Item = { code: string; name: string; category: string; price: number; image_url?: string | null };
const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export default function SearchSuggestions({ query, onSelect }: { query: string; onSelect: () => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState('Carregando sugestões…');
  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error } = await supabase.from('produtos').select('code,name,category,price,image_url').eq('is_deleted', false).order('name');
      if (!active) return;
      if (error) { setStatus('Sugestões indisponíveis. Use Enter para pesquisar.'); return; }
      setItems((data || []).filter(p => !isRetiredProduct(p) && !isTestProduct(p)));
      setStatus('');
    }
    void load();
    const stopSync = subscribeStoreUpdates(['catalog'], load);
    return () => { active = false; stopSync(); };
  }, []);
  const matches = items.filter(p => normalize(`${p.name} ${p.category} ${p.code}`).includes(normalize(query))).slice(0, 6);
  return <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[min(20rem,50dvh)] overflow-y-auto overscroll-contain rounded-lg border border-slate-200 bg-white text-slate-900 shadow-lg">
    {status ? <p role="status" className="p-3 text-sm">{status}</p> : matches.length ? <ul aria-label="Sugestões de produtos">
      {matches.map(p => <li key={p.code}><Link href={productPath(p.code)} onClick={onSelect} className="grid min-h-20 grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 border-b border-slate-100 px-3 py-3 text-sm text-slate-900 last:border-0 hover:bg-teal-50 focus:bg-teal-50 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:px-4"><span className="relative row-span-2 flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50 sm:row-span-1">{p.image_url ? <Image src={p.image_url} alt="" fill sizes="56px" className="object-contain" /> : <span aria-hidden="true" className="text-xs text-slate-400">OZ</span>}</span><span className="min-w-0"><span className="block font-semibold leading-snug text-slate-900">{p.name}</span><small className="mt-1 block text-slate-500">{p.category}</small></span><span className="col-start-2 min-w-0 text-left text-sm font-bold sm:col-start-3 sm:text-right"><StorePrice code={p.code} price={Number(p.price)} /></span></Link></li>)}
    </ul> : <p role="status" className="p-3 text-sm">Nenhum produto encontrado.</p>}
  </div>;
}
