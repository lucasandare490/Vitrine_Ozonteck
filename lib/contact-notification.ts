import { supabase } from './supabase';

/** A saved record is independent of SMTP availability. Never retry the form to retry mail. */
export async function notifyContact(kind: 'interest' | 'support', reference: string): Promise<string> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return 'Registro salvo. O aviso por e-mail aguarda uma sessão válida.';
    const response = await fetch('/api/notificacoes/contato', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ kind, reference }), signal: AbortSignal.timeout(25000) });
    const result = await response.json();
    if (result.status === 'accepted') return 'Registro salvo. Os avisos por e-mail foram aceitos para envio. Confira também a pasta de spam.';
    if (result.status === 'configuration_pending') return 'Registro salvo. O envio por e-mail aguarda configuração da loja; o registro continua disponível no painel.';
  } catch { /* Queue retries independently; never lose or resubmit a saved request. */ }
  return 'Registro salvo. O envio dos avisos por e-mail está pendente; não é preciso registrar novamente.';
}
