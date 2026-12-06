'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/products';
import { benefitPrice } from '@/lib/benefit-price';
import { subscribeStoreUpdates } from '@/lib/store-updates';

type Pricing = { prices: Record<string, number>; enabled: boolean; ready: boolean; error: boolean };
const PricingContext = createContext<Pricing>({ prices: {}, enabled: false, ready: false, error: false });

export function StorePricing({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Pricing>({ prices: {}, enabled: false, ready: false, error: false });
  useEffect(() => {
    let active = true;
    let generation = 0;
    let currentUserId: string | null | undefined;
    let authRefresh: number | undefined;
    async function refresh() {
      if (currentUserId === undefined) return;
      const run = ++generation;
      let result;
      try { result = await supabase.rpc('my_store_prices'); }
      catch { if (active && run === generation) setState({ prices: {}, enabled: false, ready: false, error: true }); return; }
      const { data, error } = result;
      if (!active || run !== generation) return;
      if (error || !data?.prices) {
        setState({ prices: {}, enabled: false, ready: false, error: true });
        return;
      }
      setState({ prices: data.prices, enabled: data.enabled === true, ready: true, error: false });
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Do not perform asynchronous auth work inside the Supabase auth callback.
      generation++;
      const nextUserId = session?.user.id ?? null;
      if (nextUserId !== currentUserId) {
        currentUserId = nextUserId;
        setState({ prices: {}, enabled: false, ready: false, error: false });
      }
      window.clearTimeout(authRefresh);
      authRefresh = window.setTimeout(() => { if (active) void refresh(); }, 0);
    });
    const focus = () => { if (document.visibilityState === 'visible') void refresh(); };
    const interval = window.setInterval(focus, 30000);
    window.addEventListener('focus', focus);
    window.addEventListener('store-pricing-changed', focus);
    const stopSync = subscribeStoreUpdates(['pricing'], focus);
    return () => { active = false; generation++; stopSync(); subscription.unsubscribe(); window.clearTimeout(authRefresh); window.clearInterval(interval); window.removeEventListener('focus', focus); window.removeEventListener('store-pricing-changed', focus); };
  }, []);
  return <PricingContext.Provider value={state}>{children}</PricingContext.Provider>;
}

export function useStorePricing() { return useContext(PricingContext); }
export function useProductPrice(code: string, fallback: number) {
  const state = useStorePricing();
  return { ...state, price: state.ready ? Number(state.prices[code] ?? fallback) : fallback };
}
export function StorePrice({ code, price }: { code: string; price: number }) {
  const current = useProductPrice(code, price);
  const offer = benefitPrice(price, current.price, current.enabled, current.ready);
  return <span className="store-price inline-flex flex-col gap-1 text-slate-900">{offer.discounted && <span className="flex flex-wrap items-center gap-2 text-xs font-medium"><s className="text-slate-500"><span className="sr-only">Preço comum: </span>{formatPrice(price)}</s><span className="rounded-md bg-emerald-100 px-1.5 py-0.5 font-bold text-emerald-800">{offer.percent ? `−${offer.percent}%` : '<1% de desconto'}</span></span>}<span className={offer.discounted ? 'store-price-value font-bold text-emerald-700' : 'store-price-value text-slate-900'} data-price-pending={!current.ready && !current.error ? '' : undefined}>{current.ready ? formatPrice(current.price) : current.error ? 'Preço indisponível' : 'Consultando preço…'}</span>{offer.discounted && <span className="text-[10px] font-semibold text-emerald-800">Seu benefício aplicado</span>}</span>;
}

export function BenefitStatus() {
  const pricing = useStorePricing();
  if (!pricing.ready || !pricing.enabled) return null;
  const explanation = 'Os preços da tabela de consultor são aplicados automaticamente nesta conta. Nos produtos com redução, você verá o preço comum e a economia. Alguns produtos mantêm o preço comum.';
  return <section aria-label="Benefício de consultor ativo" className="benefit-notice mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"><p className="font-bold">Seu benefício de consultor está ativo</p><p className="mt-1 hidden text-sm leading-relaxed md:block">{explanation}</p><details className="md:hidden"><summary className="cursor-pointer text-sm font-semibold">Como os preços são aplicados</summary><p className="mt-1 text-sm leading-relaxed">{explanation}</p></details></section>;
}
