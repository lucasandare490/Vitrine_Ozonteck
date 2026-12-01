'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { accountDeviceLabel } from '@/lib/account-device';
import { ACCOUNT_SESSIONS_PAGE_SIZE, parseAccountSessionsPage, type AccountSession, type AccountSessionsPage } from '@/lib/account-sessions';

const button = 'min-h-11 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50';
const dateLabel = (value: string | null) => value ? new Date(value).toLocaleString('pt-BR') : 'Data não informada';

type Props = {
  refreshKey?: number;
  disabled?: boolean;
  actionLockRef?: { current: boolean };
  onBusyChange?: (busy: boolean) => void;
};

export default function AccountSessions({ refreshKey = 0, disabled = false, actionLockRef, onBusyChange }: Props) {
  const mounted = useRef(false);
  const generation = useRef(0);
  const localLock = useRef(false);
  const lockRef = actionLockRef ?? localLock;
  const requestedOffset = useRef(0);
  const [page, setPage] = useState<AccountSessionsPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState<AccountSession | null>(null);
  const [revoking, setRevoking] = useState(false);

  const load = useCallback(async function loadPage(offset = 0) {
    const version = ++generation.current;
    const current = () => mounted.current && version === generation.current;
    requestedOffset.current = offset;
    setLoading(true); setPage(null); setTarget(null); setError('');
    try {
      const result = await supabase.rpc('account_sessions_list', { p_limit: ACCOUNT_SESSIONS_PAGE_SIZE, p_offset: offset });
      if (!current()) return;
      if (result.error) throw result.error;
      const next = parseAccountSessionsPage(result.data);
      if (next.limit !== ACCOUNT_SESSIONS_PAGE_SIZE || next.offset !== offset) throw new Error('Unexpected session page');
      // A deletion in another browser may have removed the last page.
      if (offset > 0 && !next.sessions.length) {
        const lastOffset = Math.max(0, Math.ceil(next.total / ACCOUNT_SESSIONS_PAGE_SIZE) - 1) * ACCOUNT_SESSIONS_PAGE_SIZE;
        void loadPage(lastOffset);
        return;
      }
      setPage(next);
    } catch {
      if (current()) setError('Não foi possível carregar os acessos. Se a verificação em duas etapas estiver ativa, confirme seu acesso. Tente novamente.');
    } finally {
      if (current()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    const requestGeneration = generation;
    let timer = setTimeout(() => void load(), 0);
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      // Invalidate immediately, including a token refresh/MFA change. Start RPCs
      // outside the auth callback so they never wait on the SDK's auth lock.
      ++requestGeneration.current;
      setPage(null); setTarget(null); setMessage(''); setError(''); setLoading(true);
      clearTimeout(timer);
      timer = setTimeout(() => void load(), 0);
    });
    return () => {
      mounted.current = false;
      ++requestGeneration.current;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [load, refreshKey]);

  async function revoke() {
    if (!target || target.is_current || disabled || lockRef.current) return;
    lockRef.current = true;
    const version = ++generation.current;
    const current = () => mounted.current && version === generation.current;
    setRevoking(true); onBusyChange?.(true); setError(''); setMessage('');
    try {
      const result = await supabase.rpc('account_session_revoke', { p_session_id: target.id });
      if (!current()) return;
      if (result.error || result.data !== true) throw result.error ?? new Error('Revocation not confirmed');
      setTarget(null);
      setMessage('Sessão encerrada. Esse navegador precisará entrar novamente quando o acesso atual expirar.');
      await load(requestedOffset.current);
    } catch {
      if (current()) setError('Não foi possível confirmar o encerramento. Confira sua verificação em duas etapas, se ativa, e tente novamente.');
    } finally {
      lockRef.current = false;
      if (mounted.current) { setRevoking(false); onBusyChange?.(false); }
    }
  }

  const blocked = disabled || revoking;
  return <div className="mt-6 border-t border-slate-200 pt-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="text-sm font-bold">Sessões registradas</h3>
      <button type="button" className={button} disabled={blocked} onClick={() => { setMessage(''); void load(); }}>Atualizar acessos</button>
    </div>
    <p className="mt-2 text-sm leading-relaxed text-slate-600">Cada entrada corresponde a uma sessão de navegador, não necessariamente a um aparelho diferente. Os nomes são estimados pelo navegador informado. Esta lista não comprova atividade em tempo real.</p>
    <p className="mt-2 text-xs leading-relaxed text-slate-500">Encerrar uma sessão impede a renovação do acesso. Um acesso já aberto pode continuar válido até expirar.</p>
    {loading && <p role="status" className="mt-4 text-sm text-slate-600">Carregando acessos…</p>}
    {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"><p>{error}</p><button type="button" className={`${button} mt-3`} disabled={blocked} onClick={() => { if (target) void revoke(); else void load(requestedOffset.current); }}>Tentar novamente</button></div>}
    {message && <p role="status" className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-800">{message}</p>}
    {page && <>
      <p className="mt-4 text-sm text-slate-600">{page.total} {page.total === 1 ? 'sessão registrada' : 'sessões registradas'}</p>
      {!page.sessions.length && <p className="mt-3 text-sm">Nenhuma sessão disponível nesta página.</p>}
      <ul className="mt-3 space-y-3">
        {page.sessions.map(session => <li key={session.id} className="rounded-lg border border-slate-200 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="break-words text-sm font-semibold">{session.user_agent ? accountDeviceLabel(session.user_agent) : 'Navegador não informado'}</p>
              {session.is_current && <p className="mt-1 text-sm font-bold text-teal-800">Este navegador · sessão atual</p>}
              <p className="mt-2 break-words text-xs text-slate-600">Início: {dateLabel(session.created_at)}</p>
              <p className="mt-1 break-words text-xs text-slate-600">Atualização do registro: {dateLabel(session.updated_at)}</p>
            </div>
            {!session.is_current && <button type="button" className={`${button} w-full sm:w-auto`} disabled={blocked || loading} onClick={() => { if (lockRef.current) return; setTarget(session); setMessage(''); setError(''); }}>Encerrar esta sessão</button>}
          </div>
          {target?.id === session.id && <div className="mt-3 rounded-lg bg-slate-50 p-3">
            <p className="text-sm">Encerrar a sessão de {session.user_agent ? accountDeviceLabel(session.user_agent) : 'navegador não informado'}, iniciada em {dateLabel(session.created_at)}? Esse navegador precisará entrar novamente quando o acesso atual expirar.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" className={button} disabled={blocked} onClick={() => void revoke()}>{revoking ? 'Encerrando…' : 'Confirmar encerramento desta sessão'}</button>
              <button type="button" className={button} disabled={blocked} onClick={() => { setTarget(null); setError(''); }}>Cancelar</button>
            </div>
          </div>}
        </li>)}
      </ul>
      {page.total > page.limit && <nav aria-label="Páginas de sessões" className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className={button} disabled={blocked || loading || page.offset === 0} onClick={() => void load(Math.max(0, page.offset - page.limit))}>Anterior</button>
        <span className="text-sm">Página {Math.floor(page.offset / page.limit) + 1} de {Math.ceil(page.total / page.limit)}</span>
        <button type="button" className={button} disabled={blocked || loading || page.offset + page.limit >= page.total} onClick={() => void load(page.offset + page.limit)}>Próxima</button>
      </nav>}
    </>}
  </div>;
}
