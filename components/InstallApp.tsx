'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Download, Share, CheckCircle2 } from 'lucide-react';

import { getInstallPrompt, getServerInstallPrompt, setInstallPrompt, subscribeInstallPrompt } from '@/lib/pwa-install';
export default function InstallApp() {
  const prompt = useSyncExternalStore(subscribeInstallPrompt, getInstallPrompt, getServerInstallPrompt);
  const [installed, setInstalled] = useState(false); const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  useEffect(() => {
    const display = window.matchMedia('(display-mode: standalone)');
    const update = () => setInstalled(display.matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const done = () => { setInstallPrompt(null); setInstalled(true); };
    const timer = window.setTimeout(update, 0);
    display.addEventListener('change', update); window.addEventListener('appinstalled', done);
    return () => { clearTimeout(timer); display.removeEventListener('change', update); window.removeEventListener('appinstalled', done); };
  }, []);
  return <section className="rounded-3xl border border-teal-100 bg-white p-6 text-slate-900">
    {installed ? <p className="flex items-center gap-2 font-bold text-teal-800" role="status"><CheckCircle2 />Você está usando o aplicativo.</p> : <>
      {prompt && <button type="button" disabled={busy} className="action-link w-full" onClick={async () => {
        const pending = prompt; if (busy) return; setBusy(true); setMessage(''); setInstallPrompt(null);
        try { await pending.prompt(); await pending.userChoice; } catch { setMessage('O navegador não concluiu a instalação. Você pode usar as instruções abaixo.'); } finally { setBusy(false); }
      }}><Download size={20} />{busy ? 'Abrindo instalação…' : 'Instalar Ozonteck'}</button>}
      {message && <p role="status" className="mt-3 text-sm text-slate-600">{message}</p>}
      <h2 className="mb-3 mt-4 text-xl font-bold">Como instalar</h2>
      <div className="install-platforms grid gap-3 text-sm leading-relaxed sm:grid-cols-2">
        <div><h3>iPhone ou iPad</h3><p>No Safari, toque em Compartilhar <Share className="inline" size={16} aria-hidden="true" />, escolha “Adicionar à Tela de Início” e confirme.</p></div>
        <div><h3>Android</h3><p>No Chrome, use “Instalar Ozonteck” ou procure “Instalar aplicativo” ou “Adicionar à tela inicial” no menu do navegador.</p></div>
      </div>
      <details className="install-offline mt-4 text-sm leading-relaxed"><summary>Conexão e conta</summary><p>Compras, preços e pedidos exigem conexão. Os dados da sua conta ficam fora do cache offline. Se o aplicativo abrir em uma sessão separada do navegador, entre com sua conta da loja.</p></details>
    </>}
  </section>;
}
