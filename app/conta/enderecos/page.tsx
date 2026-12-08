'use client';
import BackButton from '@/components/BackButton';
import AppDialog from '@/components/AppDialog';

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2, MapPin, Loader2, Home, Briefcase, Map, Building, AlertTriangle, Truck, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PickupPoint from '@/components/PickupPoint';
import { validateSavedAddress } from '@/lib/saved-address';

// OTIMIZAÇÃO: Constante estática extraída para fora da renderização para evitar recriação de arrays na RAM a cada digitação do usuário.
const TIPOS_ENDERECO = ['Casa', 'Trabalho', 'Outro'] as const;

type Address = {
  id: string;
  user_id: string;
  apelido: string | null;
  cep: string | null;
  rua: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
  principal: boolean | null;
  created_at: string | null;
};

export default function EnderecosPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [enderecos, setEnderecos] = useState<Address[]>([]);
  const [loadError, setLoadError] = useState('');
  const [changingPrimary, setChangingPrimary] = useState(false);
  const lifecycle = useRef({ mounted: false, request: 0, writing: false });
  
  // Modais
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const cepRequest = useRef(0);
  const [enderecoToDelete, setEnderecoToDelete] = useState<string | null>(null);
  
  // Loaders de ação
  const [saving, setSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [tipoEndereco, setTipoEndereco] = useState<'Casa' | 'Trabalho' | 'Outro'>('Casa');
  const [nomePersonalizado, setNomePersonalizado] = useState('');
  const [isFetchingCep, setIsFetchingCep] = useState(false);

  const [novoEnd, setNovoEnd] = useState({
    cep: '',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: ''
  });

  const fetchEnderecos = useCallback(async () => {
    const state = lifecycle.current;
    if (!state.mounted) return;
    const ticket = ++state.request;
    setLoadError('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!state.mounted || ticket !== state.request) return;
      if (!session) { router.replace('/login?redirect=%2Fconta%2Fenderecos'); return; }
      const { data, error } = await supabase
        .from('enderecos')
        .select('id, user_id, apelido, cep, rua, numero, complemento, bairro, cidade, estado, principal, created_at')
        .eq('user_id', session.user.id)
        .order('principal', { ascending: false });
      if (!state.mounted || ticket !== state.request) return;
      if (error || !Array.isArray(data)) throw new Error('ADDRESS_READ_FAILED');
      setEnderecos(data);
    } catch {
      if (state.mounted && ticket === state.request) setLoadError('Não foi possível conferir seus endereços. Verifique a conexão e tente novamente.');
    } finally {
      if (state.mounted && ticket === state.request) setLoading(false);
    }
  }, [router]);

  const handleCepChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const request = ++cepRequest.current;
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 8) value = value.slice(0, 8);
    if (value.length > 5) value = value.replace(/^(\d{5})(\d)/, '$1-$2');
    
    setNovoEnd(prev => ({ ...prev, cep: value }));

    if (value.replace('-', '').length === 8) {
      setIsFetchingCep(true);
      try {
        const res = await fetch(`https://viacep.com.br/ws/${value.replace('-', '')}/json/`, { signal: AbortSignal.timeout(10000) });
        const data = await res.json();
        if (request !== cepRequest.current) return;
        if (!data.erro) {
          setNovoEnd(prev => ({
            ...prev,
            rua: data.logradouro || '',
            bairro: data.bairro || '',
            cidade: data.localidade || '',
            estado: data.uf || '' 
          }));
        }
      } catch {
        if (lifecycle.current.mounted && request === cepRequest.current) toast.error("Não foi possível buscar o CEP. Você pode preencher o endereço manualmente.");
      } finally {
        if (request === cepRequest.current) setIsFetchingCep(false);
      }
    } else { setIsFetchingCep(false); }
  };

  const openNewAddress = () => {
    if (lifecycle.current.writing || loadError) return;
    cepRequest.current++; setIsFetchingCep(false); setEditingId(null);
    setNovoEnd({ cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '' });
    setTipoEndereco('Casa'); setNomePersonalizado(''); setShowModal(true);
  };

  const openEditAddress = (address: Address) => {
    if (lifecycle.current.writing || loadError) return;
    cepRequest.current++; setIsFetchingCep(false); setEditingId(address.id);
    setNovoEnd({ cep: address.cep || '', rua: address.rua || '', numero: address.numero || '', complemento: address.complemento || '', bairro: address.bairro || '', cidade: address.cidade || '', estado: address.estado || '' });
    const standard = address.apelido === 'Casa' || address.apelido === 'Trabalho';
    setTipoEndereco(standard ? address.apelido as 'Casa' | 'Trabalho' : 'Outro');
    setNomePersonalizado(standard ? '' : address.apelido || 'Outro'); setShowModal(true);
  };

  const handleAddEndereco = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const state = lifecycle.current;
    if (!state.mounted || state.writing || loadError) return;
    const validationError = validateSavedAddress(novoEnd);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    state.writing = true;
    setSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!state.mounted) return;
      if (!session) throw new Error('Sessão expirada.');

      const isFirst = enderecos.length === 0;
      const apelidoFinal = tipoEndereco === 'Outro' ? (nomePersonalizado || 'Outro') : tipoEndereco;

      const values = {
        apelido: apelidoFinal,
        cep: novoEnd.cep,
        rua: novoEnd.rua,
        numero: novoEnd.numero,
        complemento: novoEnd.complemento || null,
        bairro: novoEnd.bairro,
        cidade: novoEnd.cidade,
        estado: novoEnd.estado.trim().toUpperCase(),
      };
      const query = editingId
        ? supabase.from('enderecos').update(values).eq('id', editingId).eq('user_id', session.user.id)
        : supabase.from('enderecos').insert({ ...values, user_id: session.user.id, principal: isFirst });
      const { data, error } = await query.select('id');
      if (!state.mounted) return;

      if (error) throw error;
      if (data?.length !== 1) throw new Error('Endereço não encontrado.');

      toast.success('Endereço salvo com sucesso!');
      setShowModal(false);
      setEditingId(null);
      setNovoEnd({ cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '' });
      setTipoEndereco('Casa');
      setNomePersonalizado('');
    } catch {
      if (state.mounted) toast.error('Não foi possível confirmar o endereço. Confira os dados e sua sessão antes de tentar novamente.');
    } finally {
      if (state.mounted) { await fetchEnderecos(); if (state.mounted) setSaving(false); }
      state.writing = false;
    }
  };

  const executeDelete = async () => {
    const state = lifecycle.current;
    if (!enderecoToDelete || !state.mounted || state.writing || loadError) return;
    state.writing = true;
    setIsDeleting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!state.mounted) return;
      if (!session) throw new Error('SESSION_REQUIRED');
      const { data, error } = await supabase.from('enderecos').delete().eq('id', enderecoToDelete).eq('user_id', session.user.id).select('id');
      if (!state.mounted) return;
      if (error || data?.length !== 1) throw new Error('ADDRESS_DELETE_UNCONFIRMED');
      toast.success('Endereço removido.');
      setEnderecoToDelete(null);
    } catch {
      if (state.mounted) toast.error('Não foi possível confirmar a remoção. Confira seus endereços antes de tentar novamente.');
    } finally {
      if (state.mounted) { await fetchEnderecos(); if (state.mounted) setIsDeleting(false); }
      state.writing = false;
    }
  };

  const handleSetPrincipal = async (id: string) => {
    const state = lifecycle.current;
    if (!state.mounted || state.writing || loadError) return;
    state.writing = true;
    setChangingPrimary(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!state.mounted) return;
      if (!session) throw new Error('SESSION_REQUIRED');
      const { error } = await supabase.rpc('set_primary_address', { p_address_id: id });
      if (!state.mounted) return;
      if (error) throw error;
      toast.success('Endereço principal atualizado!');
    } catch {
      if (state.mounted) toast.error('Não foi possível confirmar o endereço principal. Confira o resultado antes de tentar novamente.');
    } finally {
      if (state.mounted) { await fetchEnderecos(); if (state.mounted) setChangingPrimary(false); }
      state.writing = false;
    }
  };

  useEffect(() => {
    const state = lifecycle.current;
    state.mounted = true;
    const loadTimer = window.setTimeout(() => void fetchEnderecos(), 0);
    return () => { state.mounted = false; state.request++; cepRequest.current++; window.clearTimeout(loadTimer); };
  }, [fetchEnderecos]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFC]">
        <Loader2 className="animate-spin text-teal-600" size={32} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAFAFC] text-slate-900 relative overflow-hidden flex flex-col">
      <section className="max-w-[1800px] w-full mx-auto px-5 sm:px-10 lg:px-16 pt-8 sm:pt-10 pb-24 relative z-10">
        
        {/* CABEÇALHO */}
        <div className="mb-8 pb-5 border-b border-slate-200/60">
          <BackButton fallback="/conta" className="mobile-page-back inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-400 hover:text-teal-600 mb-5 transition-colors uppercase tracking-widest">
            <ArrowLeft size={12} /> Voltar
          </BackButton>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
                <MapPin className="text-teal-600 w-7 h-7 sm:w-8 sm:h-8" strokeWidth={2.5} />
                Meus Endereços
              </h1>
              <p className="text-slate-500 text-sm mt-1.5 font-medium">
                Gerencie seus locais de entrega e faturamento.
              </p>
            </div>
            
            <button 
              onClick={openNewAddress}
              className="hidden sm:flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold py-2.5 px-6 rounded-lg transition-colors shadow-sm"
            >
              <Plus size={16} /> Adicionar Endereço
            </button>
          </div>
        </div>

        {/* GRADE DE 12 COLUNAS (GRID OFFSET) */}
        <div className="account-workspace grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* COLUNA DIREITA: Área de Cartões de Endereço */}
          <div className="lg:col-span-8 lg:col-start-5 lg:row-start-1 xl:col-span-8 xl:col-start-5">
            
            {loadError ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-6"><p role="alert" className="text-sm text-slate-800">{loadError}</p><button type="button" onClick={() => void fetchEnderecos()} className="action-link mt-4">Conferir novamente</button></div> : enderecos.length === 0 ? (
              <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 px-6 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <MapPin size={24} className="text-slate-300" strokeWidth={2} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Nenhum endereço salvo</h3>
                <p className="text-sm text-slate-500 max-w-sm mb-6 leading-relaxed">
                  Você ainda não cadastrou nenhum local para entrega. Adicione seu primeiro endereço para facilitar suas futuras compras.
                </p>
                <button 
                  onClick={openNewAddress}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3 px-6 rounded-lg transition-colors flex items-center gap-2 shadow-sm"
                >
                  <Plus size={16} /> Cadastrar Endereço
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <button 
                  onClick={openNewAddress}
                  className="min-h-[240px] rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 hover:bg-teal-50/50 hover:border-teal-400 transition-all duration-300 flex flex-col items-center justify-center gap-4 group cursor-pointer"
                >
                  <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center text-slate-400 group-hover:text-teal-600 group-hover:scale-110 transition-all duration-300">
                    <Plus size={24} />
                  </div>
                  <span className="font-bold text-sm text-slate-500 group-hover:text-teal-700 transition-colors">
                    Adicionar Novo Local
                  </span>
                </button>

                {enderecos.map((end) => (
                  <div key={end.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col relative overflow-hidden group hover:shadow-md hover:border-teal-200 transition-all min-h-[240px]">
                    
                    {end.principal && (
                      <div className="absolute top-0 left-0 w-full h-1 bg-teal-500"></div>
                    )}

                    <div className="flex justify-between items-start mb-4 mt-1">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${end.principal ? 'bg-teal-50 text-teal-600 border border-teal-100' : 'bg-slate-50 text-slate-500 border border-slate-100'}`}>
                          {(end.apelido ?? '').toLowerCase().includes('trabalho') ? <Briefcase size={18} /> : (end.apelido ?? '').toLowerCase().includes('casa') ? <Home size={18} /> : <Map size={18} />}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm tracking-tight">{end.apelido || 'Endereço'}</h3>
                          {end.principal && (
                            <span className="text-[9px] font-bold uppercase tracking-widest text-teal-600 mt-0.5 block">
                              Padrão de Entrega
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 mt-2">
                      <p className="text-slate-800 font-semibold text-sm mb-1 line-clamp-1">
                        {end.rua}, {end.numero} {end.complemento && `- ${end.complemento}`}
                      </p>
                      <p className="text-slate-500 text-xs leading-relaxed mb-3">
                        {end.bairro}<br />
                        {end.cidade} - {end.estado}
                      </p>
                      <p className="text-slate-400 text-[11px] font-bold font-mono tracking-widest uppercase">CEP: {end.cep}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      {!end.principal ? (
                        <button 
                          onClick={() => handleSetPrincipal(end.id)} 
                          disabled={saving || isDeleting || changingPrimary}
                          className="min-h-11 rounded-lg px-2 text-xs font-bold text-slate-600 hover:bg-teal-50 hover:text-teal-700 transition-colors disabled:opacity-50"
                        >
                          Tornar Principal
                        </button>
                      ) : (
                        <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 cursor-default">
                          <CheckCircle2 size={14} /> Selecionado
                        </div>
                      )}

                      <button type="button" disabled={saving || isDeleting || changingPrimary} onClick={() => openEditAddress(end)} className="min-h-11 px-2 text-xs font-bold text-teal-700 disabled:opacity-50">Editar</button>
                      <button 
                        onClick={() => setEnderecoToDelete(end.id)} 
                        disabled={saving || isDeleting || changingPrimary}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
                        title="Excluir Endereço"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
          </div>
          {/* COLUNA ESQUERDA: Contexto de Logística */}
          <div className="account-address-guide lg:col-span-4 lg:col-start-1 lg:row-start-1 xl:col-span-3 flex flex-col gap-6">

            {/* Info de Entregas */}
            <div className="bg-slate-900 text-white rounded-xl p-6 shadow-sm border border-slate-800">
              <div className="w-10 h-10 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center mb-5">
                <Truck size={20} strokeWidth={2} />
              </div>
              <h3 className="text-lg font-bold mb-2 tracking-tight">Logística Ozonteck</h3>
              <p className="text-slate-400 text-xs leading-relaxed mb-6">
                O endereço marcado como &quot;Principal&quot; será selecionado automaticamente na hora do seu Checkout. Mantenha os dados precisos para evitar devoluções.
              </p>
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center gap-2.5 text-xs font-medium text-slate-300">
                  <CheckCircle2 size={16} className="text-teal-500 shrink-0" />
                  Entrega combinada com o atendimento
                </div>
                <div className="flex items-center gap-2.5 text-xs font-medium text-slate-300">
                  <CheckCircle2 size={16} className="text-teal-500 shrink-0" />
                  Acompanhamento pelo painel de pedidos
                </div>
              </div>
            </div>

            <PickupPoint />

          </div>

        </div>

        {/* MODAL DE CADASTRO */}
        {showModal && (
          <AppDialog title="Endereço de entrega" onClose={() => setShowModal(false)} busy={saving}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              
              <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <MapPin size={18} className="text-teal-600" />
                  {editingId ? 'Editar Endereço' : 'Cadastrar Novo Endereço'}
                </h3>
              </div>
              
              <form onSubmit={handleAddEndereco} className="p-6">
                <div className="mb-6">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Identificação do Local</label>
                  <div className="flex flex-wrap gap-3">
                    {TIPOS_ENDERECO.map((tipo) => (
                      <button
                        key={tipo} type="button" onClick={() => setTipoEndereco(tipo)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                          tipoEndereco === tipo ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {tipo === 'Casa' ? <Home size={16} /> : tipo === 'Trabalho' ? <Briefcase size={16} /> : <Building size={16} />}
                        {tipo}
                      </button>
                    ))}
                  </div>
                  {tipoEndereco === 'Outro' && (
                    <input 
                      aria-label="Nome do local" type="text" value={nomePersonalizado} onChange={(e) => setNomePersonalizado(e.target.value)}
                      placeholder="Ex: Casa de Praia, Apartamento da Mãe..." autoFocus required
                      className="mt-3 w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all placeholder:text-slate-400"
                    />
                  )}
                </div>

                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-12 sm:col-span-4">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex justify-between">
                      <span>CEP</span>
                      {isFetchingCep && <Loader2 size={12} className="animate-spin text-teal-500"/>}
                    </label>
                    <input aria-label="CEP" type="text" value={novoEnd.cep} onChange={handleCepChange} placeholder="00000-000" maxLength={9} required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all placeholder:text-slate-400" />
                  </div>
                  <div className="col-span-12 sm:col-span-6">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Rua / Logradouro</label>
                    <input aria-label="Rua / Logradouro" type="text" value={novoEnd.rua} onChange={(e) => setNovoEnd({...novoEnd, rua: e.target.value})} required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all" />
                  </div>
                  <div className="col-span-12 sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Nº</label>
                    <input aria-label="Número" type="text" value={novoEnd.numero} onChange={(e) => setNovoEnd({...novoEnd, numero: e.target.value})} maxLength={30} placeholder="123 ou S/N" required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all placeholder:text-slate-400" />
                  </div>

                  <div className="col-span-12 sm:col-span-4">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex justify-between">
                      <span>Complemento</span>
                      <span className="text-[9px] text-slate-400">(Opcional)</span>
                    </label>
                    <input aria-label="Complemento" type="text" value={novoEnd.complemento} onChange={(e) => setNovoEnd({...novoEnd, complemento: e.target.value})} placeholder="Apto, Bloco..." className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all placeholder:text-slate-400" />
                  </div>
                  <div className="col-span-12 sm:col-span-4">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Bairro</label>
                    <input aria-label="Bairro" type="text" value={novoEnd.bairro} onChange={(e) => setNovoEnd({...novoEnd, bairro: e.target.value})} required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all" />
                  </div>
                  <div className="col-span-12 sm:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Cidade</label>
                    <input aria-label="Cidade" type="text" value={novoEnd.cidade} onChange={(e) => setNovoEnd({...novoEnd, cidade: e.target.value})} required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all" />
                  </div>
                  <div className="col-span-12 sm:col-span-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 text-center">UF</label>
                    <input aria-label="UF" type="text" value={novoEnd.estado} onChange={(e) => setNovoEnd({...novoEnd, estado: e.target.value.toUpperCase()})} maxLength={2} required className="w-full px-2 py-2.5 border border-slate-300 rounded-lg text-sm uppercase text-center focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all" />
                  </div>
                </div>

                <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors">
                    Cancelar
                  </button>
                  <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-lg text-sm font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors flex items-center gap-2 shadow-sm disabled:opacity-70">
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />} 
                    {saving ? 'Salvando...' : 'Salvar Endereço'}
                  </button>
                </div>
              </form>
            </div>
          </AppDialog>
        )}

        {/* MODAL DE EXCLUSÃO */}
        {enderecoToDelete && (
          <AppDialog title="Remover endereço" onClose={() => setEnderecoToDelete(null)} busy={isDeleting}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-6 text-center">
                <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-100">
                  <AlertTriangle size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Remover Endereço?</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Tem certeza que deseja excluir este endereço da sua conta? Você não poderá desfazer essa ação.
                </p>
              </div>
              <div className="bg-slate-50 p-4 border-t border-slate-100 flex items-center gap-3">
                <button 
                  onClick={() => setEnderecoToDelete(null)} 
                  disabled={isDeleting}
                  className="flex-1 py-2.5 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={executeDelete} 
                  disabled={isDeleting}
                  className="flex-1 py-2.5 rounded-lg text-sm font-bold bg-red-600 hover:bg-red-700 text-white transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  {isDeleting ? 'Removendo...' : 'Sim, remover'}
                </button>
              </div>
            </div>
          </AppDialog>
        )}

      </section>
    </main>
  );
}
