'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function useCatalogFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [pending, setPending] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const state = useRef({ mounted: false, owner: null as string | null, epoch: 0, read: 0, codes: [] as string[], writing: new Set<string>() });

  useEffect(() => {
    const current = state.current;
    current.mounted = true;
    const initialEpoch = current.epoch;
    let authChanged = false;
    async function load() {
      if (current.writing.size > 0) return;
      const owner = current.owner, epoch = current.epoch, read = ++current.read;
      if (!owner) { setReady(true); return; }
      try {
        const result = await supabase.from('favoritos').select('produto_code').eq('user_id', owner);
        if (!current.mounted || epoch !== current.epoch || read !== current.read) return;
        if (result.error) throw result.error;
        current.codes = (result.data || []).map(item => item.produto_code);
        setFavorites(current.codes); setReady(true); setError('');
      } catch {
        if (current.mounted && epoch === current.epoch && read === current.read) {
          setReady(false); setError('Não foi possível conferir seus favoritos. Tente novamente.');
        }
      }
    }
    function session(owner: string | null) {
      if (!current.mounted) return;
      if (owner !== current.owner) {
        current.epoch++; current.read++; current.owner = owner;
        current.codes = []; current.writing.clear(); setFavorites([]); setPending([]);
        setReady(false); setError('');
      }
      // Supabase auth callbacks must return before starting another auth-bound query.
      window.setTimeout(() => { if (current.mounted) void load(); }, 0);
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, value) => {
      authChanged = true; session(value?.user.id || null);
    });
    void supabase.auth.getSession().then(({ data }) => {
      if (!authChanged && initialEpoch === current.epoch) session(data.session?.user.id || null);
    }).catch(() => { if (current.mounted && !authChanged) setError('Não foi possível conferir a sessão. Tente novamente.'); });
    const changed = () => { if (current.writing.size === 0) void load(); };
    window.addEventListener('atualizarFavoritos', changed);
    return () => {
      current.mounted = false; current.epoch++; current.read++;
      subscription.unsubscribe(); window.removeEventListener('atualizarFavoritos', changed);
    };
  }, [reload]);

  async function toggle(code: string): Promise<'guest' | 'saved' | 'removed' | 'ignored' | 'failed'> {
    const current = state.current;
    if (!ready || !current.mounted || current.writing.has(code)) return 'ignored';
    if (!current.owner) return 'guest';
    const owner = current.owner, epoch = current.epoch, removing = current.codes.includes(code);
    current.read++; current.writing.add(code); setPending([...current.writing]); setError('');
    try {
      const result = removing
        ? await supabase.from('favoritos').delete().eq('user_id', owner).eq('produto_code', code)
        : await supabase.from('favoritos').insert({ user_id: owner, produto_code: code });
      if (!current.mounted || epoch !== current.epoch) return 'ignored';
      if (result.error && !(result.error.code === '23505' && !removing)) throw result.error;
      const confirmed = await supabase.from('favoritos').select('produto_code').eq('user_id', owner).eq('produto_code', code).maybeSingle();
      if (!current.mounted || epoch !== current.epoch) return 'ignored';
      if (confirmed.error) throw confirmed.error;
      current.read++;
      const saved = Boolean(confirmed.data);
      current.codes = current.codes.filter(item => item !== code);
      if (saved) current.codes.push(code);
      setFavorites([...current.codes]);
      return saved ? 'saved' : 'removed';
    } catch {
      if (current.mounted && epoch === current.epoch) {
        setReady(false); setError('Não foi possível confirmar a alteração. Confira seus favoritos antes de tentar novamente.');
      }
      return 'failed';
    } finally {
      if (current.mounted && epoch === current.epoch) {
        current.writing.delete(code); setPending([...current.writing]);
        if (current.writing.size === 0) window.dispatchEvent(new Event('atualizarFavoritos'));
      }
    }
  }

  return { favorites, pending, ready, error, toggle, retry: () => setReload(value => value + 1) };
}
