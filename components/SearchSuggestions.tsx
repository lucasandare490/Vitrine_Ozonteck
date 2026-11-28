'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { isRetiredProduct } from '@/lib/catalog-availability';
import { isHiddenTestProduct as isTestProduct, productPath } from '@/lib/products';
import { StorePrice } from '@/components/StorePricing';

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
    return () => { active = false; };
  }, []);
  const matches = items.filter(p => normalize(`${p.name} ${p.category} ${p.code}`).includes(normalize(query))).slice(0, 6);
  return <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[min(20rem,50dvh)] overflow-y-auto overscroll-contain rounded-lg border border-slate-200 bg-white text-slate-900 shadow-lg">
    {status ? <p role="status" className="p-3 text-sm">{status}</p> : matches.length ? <ul aria-label="Sugestões de produtos">
      {matches.map(p => <li key={p.code}><Link href={productPath(p.code)} onClick={onSelect} className="flex min-h-20 items-center gap-3 border-b border-slate-100 px-3 py-3 text-sm last:border-0 hover:bg-teal-50 focus:bg-teal-50 sm:px-4"><span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">{p.image_url ? <Image src={p.image_url} alt="" fill sizes="56px" className="object-contain" /> : <span aria-hidden="true" className="text-xs text-slate-400">OZ</span>}</span><span className="min-w-0 flex-1"><span className="block font-semibold leading-snug">{p.name}</span><small className="mt-1 block text-slate-500">{p.category}</small></span><span className="max-w-[42%] text-right text-xs font-bold sm:text-sm"><StorePrice code={p.code} price={Number(p.price)} /></span></Link></li>)}
    </ul> : <p role="status" className="p-3 text-sm">Nenhum produto encontrado.</p>}
  </div>;
}
