'use client';
import { subscribeStoreUpdates } from '@/lib/store-updates';

import { isRetiredProduct } from '@/lib/catalog-availability';
import { isHiddenTestProduct as isTestProduct } from '@/lib/products';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { supabase } from '@/lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { CheckCircle2, LogIn, LogOut, ShieldCheck, User, Users, Package, ChevronDown, Heart, Plus, MapPin, ShoppingCart, Settings, Search, Info, HelpCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCartStore } from '@/store/useCartStore';
import toast from 'react-hot-toast';
import { signOutWithCart } from '@/lib/cart-session';
import SearchSuggestions from '@/components/SearchSuggestions';
import { StorePrice, useStorePricing } from '@/components/StorePricing';

type QuickBuyProduct = {
  id: string;
  code: string;
  name: string;
  price: number | string;
  image_url?: string | null;
  estoque: number | string;
};

function subscribeToHydration() {
  return () => undefined;
}

function NavbarView({ initialSearch }: { initialSearch: string }) {
  const pricing = useStorePricing();
  const isMounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profileName, setProfileName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [userRole, setUserRole] = useState('cliente'); 
  const [navSearch, setNavSearch] = useState(initialSearch);
  const [searchOpen, setSearchOpen] = useState(false);
  
  const [profileOpen, setProfileOpen] = useState(false);
  const [favsOpen, setFavsOpen] = useState(false);
  
  const viewer = useRef<string | null>(null);
  const sessionVersion = useRef(0);

  
  const [quickBuyProducts, setQuickBuyProducts] = useState<QuickBuyProduct[]>([]); 
  const [totalFavs, setTotalFavs] = useState(0); 
  
  const router = useRouter(); 
  const pathname = usePathname();

  const addItem = useCartStore((state) => state.addItem);
  const cartItemsCount = useCartStore((state) => 
    state.items.reduce((acc, item) => acc + item.quantity, 0)
  );

  const clearUserData = useCallback(() => {
    setProfileName('');
    setAvatarUrl('');
    setUserRole('cliente');
    setQuickBuyProducts([]);
    setTotalFavs(0);
  }, []);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase.from('profiles').select('nome, avatar_url, role').eq('id', userId).single();
    if (viewer.current !== userId) return;
    if (data) {
      if (data.nome && data.nome !== 'Cliente Ozonteck') setProfileName(data.nome.split(' ')[0]);
      if (data.avatar_url) setAvatarUrl(data.avatar_url);
      if (data.role) setUserRole(data.role); 
      

    }
  }, []);

  const fetchQuickBuy = useCallback(async (userId: string) => {
    const { data: allFavs } = await supabase.from('favoritos').select('produto_code').eq('user_id', userId);
    if (viewer.current !== userId) return;
    if (allFavs && allFavs.length > 0) {
      setTotalFavs(allFavs.length);
      const codes = allFavs.slice(0, 3).map(f => f.produto_code);
      const { data: prods } = await supabase.from('produtos').select('id, code, name, category, price, image_url, estoque').in('code', codes).eq('is_deleted', false);
      if (viewer.current !== userId) return;
      if (prods) setQuickBuyProducts(prods.filter((product) => !isRetiredProduct(product) && !isTestProduct(product)));
    } else {
      setQuickBuyProducts([]);
      setTotalFavs(0);
    }
  }, []);

  useEffect(() => {
    const version = ++sessionVersion.current;
    const versionRef = sessionVersion, viewerRef = viewer;
    const loadSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (version !== sessionVersion.current) return;
      if (viewer.current !== (session?.user.id || null)) clearUserData();
      viewer.current = session?.user.id || null;
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
        fetchQuickBuy(session.user.id); 
      } else {
        clearUserData();
      }
    };
    loadSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      sessionVersion.current++;
      if (viewer.current !== (session?.user.id || null)) clearUserData();
      viewer.current = session?.user.id || null;
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
        fetchQuickBuy(session.user.id);
      } else {
        clearUserData();
      }
    });

    const stopSync = subscribeStoreUpdates(['profile','catalog'], () => {
      if (viewer.current) { void fetchProfile(viewer.current); void fetchQuickBuy(viewer.current); }
    });
    return () => { versionRef.current++; viewerRef.current = null; stopSync(); subscription.unsubscribe(); };
  }, [clearUserData, fetchProfile, fetchQuickBuy, pathname]);

  useEffect(() => {
    const handleFavoritesChange = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.id) {
        fetchQuickBuy(session.user.id);
      }
    };

    window.addEventListener('atualizarFavoritos', handleFavoritesChange);
    return () => window.removeEventListener('atualizarFavoritos', handleFavoritesChange);
  }, [fetchQuickBuy]);

  const handleLogout = async () => {
    setProfileOpen(false);

    try { await signOutWithCart(); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Não foi possível sair. Tente novamente.'); return; }
    toast.success('Você saiu da conta.');
    router.push('/');
  };

  const handleQuickAdd = (product: QuickBuyProduct) => {
    if (!pricing.ready) { toast.error('Aguarde a consulta dos preços.'); return; }
    if (Number(product.estoque) <= 0) { toast.error('Produto indisponível no momento.'); return; }
    addItem({
      id: product.id, code: product.code, name: product.name, price: Number(pricing.prices[product.code] ?? product.price), estoque: Number(product.estoque)
    });
    toast.success(`${product.name} adicionado ao carrinho!`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    if (navSearch.trim()) {
      router.push(`/?q=${encodeURIComponent(navSearch)}`);
    } else {
      router.push(`/`);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return 'US';
    return name.substring(0, 2).toUpperCase();
  };

  if (pathname.startsWith('/admin')) return null;

  if (pathname === '/login') return (
    <header className="hidden md:block bg-teal-950 text-white border-b border-teal-800">
      <nav aria-label="Acesso à loja" className="mx-auto flex max-w-[1600px] min-h-20 items-center justify-between gap-6 px-6 py-3">
        <Link prefetch={false} href="/" aria-label="Ozonteck Recife, início" className="flex items-center gap-2 font-black text-xl tracking-tight">
          <Image src="/brand-icon.svg" width={28} height={28} alt="" />
          <span>OZONTECK<span className="text-teal-400">.</span><span className="ml-3 text-xs tracking-widest text-teal-300">RECIFE</span></span>
        </Link>
        <div className="flex items-center gap-6 text-sm font-bold text-teal-100">
          <Link prefetch={false} href="/#catalogo" className="inline-flex min-h-11 items-center hover:text-white">Voltar à loja</Link>
          <Link prefetch={false} href="/suporte" className="inline-flex min-h-11 items-center gap-2 hover:text-white"><HelpCircle size={18} /> Precisa de ajuda?</Link>
        </div>
      </nav>
    </header>
  );

  return (
      <header className="sticky top-0 z-50 hidden w-full border-b border-teal-800 bg-gradient-to-r from-teal-950 to-teal-900 shadow-md md:block">
        <nav aria-label="Navegação da loja" className="mx-auto grid min-h-20 w-full max-w-[1800px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 pb-1.5 pt-2.5 lg:px-6 xl:grid-cols-[auto_minmax(0,1fr)_auto_auto] xl:py-3">
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 shrink-0">
            <button onClick={() => router.push('/')} className="text-lg sm:text-xl lg:text-2xl font-black tracking-tighter text-white flex items-center gap-1.5 hover:opacity-80 transition-opacity cursor-pointer">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-teal-400 w-5 h-5 lg:w-6 lg:h-6">
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2.5"/>
                <circle cx="7" cy="15" r="4" stroke="currentColor" strokeWidth="2.5"/>
                <circle cx="17" cy="15" r="4" stroke="currentColor" strokeWidth="2.5"/>
              </svg>
              <span className="hidden sm:inline">OZONTECK<span className="text-teal-400">.</span></span>
              <span className="sm:hidden text-lg">OZK<span className="text-teal-400">.</span></span>
            </button>
            <span className="text-[11px] font-bold text-teal-300 border-l border-teal-700 pl-4 uppercase tracking-widest hidden min-[1600px]:block">
              Unidade Recife
            </span>
          </div>

          <div className="w-full min-w-0 max-w-lg justify-self-center">
            <form role="search" onSubmit={handleSearchSubmit} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setSearchOpen(false); }} onKeyDown={e => { if (e.key === 'Escape') setSearchOpen(false); }} className="relative w-full group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={18} className="text-slate-400 group-focus-within:text-teal-600 transition-colors" />
              </div>
              <input
                type="search"
                enterKeyHint="search"
                value={navSearch}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => { setNavSearch(e.target.value); setSearchOpen(true); }}
                aria-label="Buscar produtos"
                placeholder="Buscar produtos..."
                className="w-full min-h-11 pl-11 pr-20 py-2 bg-white border-2 border-transparent focus:border-teal-400 rounded-lg md:rounded-full text-base md:text-sm font-medium text-slate-800 outline-none transition-all placeholder:text-slate-400 shadow-inner"
              />
              <button type="submit" className="absolute inset-y-0 right-1.5 my-1.5 px-4 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-md md:rounded-full transition-colors cursor-pointer shadow-sm">
                Buscar
              </button>
              {searchOpen && navSearch.trim() && <SearchSuggestions query={navSearch} onSelect={() => setSearchOpen(false)} />}
            </form>
          </div>
          
          <div className="col-span-full row-start-2 flex flex-wrap items-center justify-center gap-x-5 border-t border-teal-800/80 text-sm font-semibold text-teal-100 xl:col-span-1 xl:col-start-3 xl:row-start-1 xl:gap-x-3 xl:border-t-0 min-[1600px]:gap-x-5">
            <Link prefetch={false} href="/sobre_cliente" className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap px-1 hover:text-white hover:underline">
              <Info size={16} aria-hidden="true" /> Nossa História
            </Link>

            <Link prefetch={false} href="/suporte" className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap px-1 hover:text-white hover:underline">
              <HelpCircle size={16} aria-hidden="true" /> Central de Ajuda
            </Link>

            <Link prefetch={false} href="/junte-se-a-nos" className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap px-1 hover:text-white hover:underline min-[1600px]:rounded-lg min-[1600px]:border min-[1600px]:border-teal-400/60 min-[1600px]:px-3"><Users size={16} className="text-teal-300" aria-hidden="true" /> Junte-se a nós</Link>
          </div>

          <div className="col-start-3 row-start-1 flex min-w-0 items-center justify-end gap-3 xl:col-start-4">
            <div className="text-xs font-bold text-teal-100 hidden min-[2200px]:flex items-center gap-1.5 border-r border-teal-800 pr-4">
              <CheckCircle2 className="text-teal-400 w-3.5 h-3.5 lg:w-4 lg:h-4"/>
              Distribuidor Autorizado
            </div>


            <div className="flex items-center gap-1 sm:gap-4">
              
              {user ? (
                <>
                  <div className="relative hidden sm:block" onMouseEnter={() => { setFavsOpen(true); setProfileOpen(false); }} onMouseLeave={() => setFavsOpen(false)}>
                    <Link prefetch={false} href="/conta/favoritos" className="flex items-center gap-1.5 p-2 rounded-lg text-teal-100 hover:text-white hover:bg-teal-800/50 transition-colors">
                      <Heart size={20} strokeWidth={2} />
                      <span className="hidden lg:inline text-sm font-bold">Favoritos</span>
                      {totalFavs > 0 && (
                        <span className="bg-teal-400 text-teal-950 text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1 transition-all">
                          {totalFavs}
                        </span>
                      )}
                    </Link>

                    {favsOpen && (
                      <div className="absolute top-[100%] right-0 pt-2 z-50">
                        <div className="w-[320px] bg-white rounded-2xl shadow-[0_20px_40px_rgb(0,0,0,0.2)] border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 flex flex-col">
                          <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Adicionados Recentes</h3>
                            <Heart size={14} className="text-teal-600" />
                          </div>
                          
                          {quickBuyProducts.length > 0 ? (
                            <div className="flex flex-col">
                              {quickBuyProducts.map(prod => (
                                <div key={prod.code} className="flex items-center gap-3 p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                                  <div className="relative w-12 h-12 bg-white rounded-lg border border-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                                    {prod.image_url ? <Image src={prod.image_url} alt={prod.name} fill sizes="48px" className="object-cover" /> : <Package size={14} className="text-slate-300" />}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-slate-900 truncate">{prod.name}</p>
                                    <p className="text-[11px] text-teal-600 font-bold"><StorePrice code={prod.code} price={Number(prod.price)} /></p>
                                  </div>
                                  <button onClick={() => { handleQuickAdd(prod); setFavsOpen(false); }} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-teal-600 text-slate-500 hover:text-white flex items-center justify-center transition-colors shrink-0" title="Comprar">
                                    <Plus size={14} />
                                  </button>
                                </div>
                              ))}
                              <Link prefetch={false} href="/conta/favoritos" onClick={() => setFavsOpen(false)} className="py-3 text-center text-xs font-bold text-teal-600 hover:bg-teal-50 transition-colors">
                                Ver todos os {totalFavs} favoritos
                              </Link>
                            </div>
                          ) : (
                            <div className="p-6 text-center">
                              <p className="text-xs text-slate-500">Você ainda não possui favoritos.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="relative" onMouseEnter={() => { setProfileOpen(true); setFavsOpen(false); }} onMouseLeave={() => setProfileOpen(false)}>
                    <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 sm:gap-3 hover:bg-teal-800/50 p-1.5 sm:pr-3 rounded-full transition-colors cursor-pointer border border-transparent hover:border-teal-700">
                      <div className="relative w-9 h-9 rounded-full bg-teal-100 flex items-center justify-center border border-teal-200 overflow-hidden shrink-0 shadow-sm">
                        {avatarUrl ? <Image src={avatarUrl} alt="Perfil" fill sizes="36px" className="object-cover" /> : profileName ? <span className="text-teal-700 font-bold text-xs">{getInitials(profileName)}</span> : <User size={16} className="text-teal-700" />}
                      </div>
                      <div className="hidden lg:flex flex-col items-start text-left">
                        <span className="text-[10px] text-teal-200 font-medium leading-none">Olá, {profileName || 'Cliente'}</span>
                        <span className="text-sm font-bold text-white leading-tight flex items-center gap-1 mt-0.5">
                          Sua Conta <ChevronDown size={14} className={`text-teal-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                        </span>
                      </div>
                    </button>

                    {profileOpen && (
                      <div className="absolute top-[100%] right-0 pt-2 z-50">
                        <div className="w-[240px] bg-white rounded-2xl shadow-[0_20px_40px_rgb(0,0,0,0.15)] border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                            <p className="text-sm font-bold text-slate-900">Minha Conta</p>
                          </div>
                          <div className="p-2 flex flex-col gap-1">
                            
                            {userRole === 'admin' && (
                              <Link prefetch={false} href="/admin" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 transition-colors text-sm font-bold border border-teal-200 mb-1">
                                <ShieldCheck size={16} className="text-teal-600" /> Painel Admin
                              </Link>
                            )}

                            <Link prefetch={false} href="/conta" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors text-sm font-medium">
                              <Settings size={16} className="text-slate-400" /> Painel de Controle
                            </Link>
                            <Link prefetch={false} href="/conta/pedidos" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors text-sm font-medium">
                              <Package size={16} className="text-slate-400" /> Meus Pedidos
                            </Link>
                            <Link prefetch={false} href="/conta/enderecos" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors text-sm font-medium">
                              <MapPin size={16} className="text-slate-400" /> Endereços
                            </Link>
                            <Link prefetch={false} href="/conta/dados" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors text-sm font-medium">
                              <User size={16} className="text-slate-400" /> Dados Pessoais
                            </Link>
                          </div>
                          <div className="p-2 border-t border-slate-100">
                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-50 text-red-600 transition-colors text-sm font-medium cursor-pointer">
                              <LogOut size={16} className="text-red-400" /> Sair da conta
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : pathname === '/login' ? (
                <div className="flex min-h-11 items-center gap-2 text-xs font-bold text-teal-200 bg-teal-800/50 border border-teal-700/50 px-3 sm:px-5 py-2 rounded-full">
                  <ShieldCheck size={14} className="text-teal-400" /><span className="sr-only sm:not-sr-only">Acesso Seguro</span>
                </div>
              ) : (
                <button aria-label="Entrar na minha conta" onClick={() => router.push('/login')} className="flex min-h-11 items-center gap-2 text-xs font-bold text-white bg-teal-500 hover:bg-teal-400 transition-colors px-4 sm:px-5 py-2 sm:py-2.5 rounded-full shadow-md cursor-pointer">
                  <LogIn size={14} /> <span className="hidden sm:inline">Entrar</span>
                </button>
              )}

              <Link prefetch={false} href="/lista" aria-label="Ver minha lista" className="relative min-h-11 min-w-11 p-2 ml-1 sm:ml-2 text-teal-100 hover:text-white transition-colors group flex items-center gap-2">
                <ShoppingCart size={24} strokeWidth={2.5} className="group-hover:scale-110 transition-transform" />
                {isMounted && cartItemsCount > 0 && (
                  <span className="absolute top-0 right-0 sm:-top-1 sm:-right-1 flex items-center justify-center w-5 h-5 bg-teal-400 text-teal-950 text-[10px] font-bold rounded-full border-2 border-teal-900 shadow-sm animate-in zoom-in">
                    {cartItemsCount}
                  </span>
                )}
              </Link>

            </div>
          </div>
        </nav>
      </header>

  );
}

function NavbarContent() {
  const searchParams = useSearchParams();
  const search = searchParams.get('q') ?? '';
  return <NavbarView key={searchParams.toString()} initialSearch={search} />;
}

function subscribeDesktop(callback: () => void) {
  const media = window.matchMedia('(min-width: 768px)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}
export default function Navbar() {
  const desktop = useSyncExternalStore(subscribeDesktop, () => window.matchMedia('(min-width: 768px)').matches, () => true);
  if (!desktop) return null;
  return (
    <Suspense fallback={null}>
      <NavbarContent />
    </Suspense>
  );
}
