'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Hand } from 'lucide-react';

function subscribeMobile(listener: () => void) {
  const media = window.matchMedia('(max-width: 767px)');
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

declare global {
  interface Window {
    VLibras?: {
      Widget: new (url: string) => unknown;
    };
    VLibrasWidget?: { initBtn?: HTMLButtonElement };
  }
}

declare module 'react' {
  // O parametro precisa manter o mesmo nome da declaracao original do React.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface HTMLAttributes<T> {
    vw?: string;
    'vw-access-button'?: string;
    'vw-plugin-wrapper'?: string;
  }
}

export default function VLibrasWidget() {
  // Wait for the client viewport before loading the external translator. A
  // desktop server snapshot would otherwise start its script during hydration
  // on phones before the media-query subscription corrects the snapshot.
  const mobile = useSyncExternalStore<boolean | null>(subscribeMobile, () => window.matchMedia('(max-width: 767px)').matches, () => null);
  const [requested, setRequested] = useState(false);
  const [launcherReady, setLauncherReady] = useState(false);
  const [openRequest, setOpenRequest] = useState(0);
  const enabled = mobile === false || requested;
  const activate = useCallback(() => {
    setRequested(true);
    setOpenRequest(request => request + 1);
  }, []);

  useEffect(() => {
    window.addEventListener('ozonteck:enable-libras', activate);
    return () => window.removeEventListener('ozonteck:enable-libras', activate);
  }, [activate]);
  useEffect(() => {
    document.documentElement.dataset.librasRequested = String(requested);
    return () => { delete document.documentElement.dataset.librasRequested; };
  }, [requested]);
  useEffect(() => {
    if (!enabled) return;
    // The official 7.12 launcher uses an open shadow root. Its own fixed
    // midpoint positioning cannot be reached by the application's stylesheet.
    const positionLauncher = () => {
      const shadow = document.getElementById('vlibras-access-wrapper')?.shadowRoot;
      if (!shadow) return false;
      if (!shadow.querySelector('[data-ozonteck-mobile-position]')) {
        const style = document.createElement('style');
        style.dataset.ozonteckMobilePosition = 'true';
        style.textContent = '@media(max-width:767px){#vlibras-access{top:auto;bottom:calc(var(--app-nav-height,0px) + var(--app-product-action,0px) + .75rem);right:.75rem;height:44px;width:44px}#vlibras-button{width:44px;height:44px}#vlibras-popup{height:44px}}';
        shadow.appendChild(style);
      }
      setLauncherReady(true);
      return true;
    };
    if (positionLauncher()) return;
    const observer = new window.MutationObserver(() => { if (positionLauncher()) observer.disconnect(); });
    observer.observe(document.body, { childList: true });
    return () => observer.disconnect();
  }, [enabled]);
  useEffect(() => {
    if (!enabled || !openRequest) return;
    let frame: number | undefined;
    const openOfficialPanel = () => {
      const launcher = window.VLibrasWidget?.initBtn;
      if (!launcher?.isConnected) return false;
      // Wait for the accessibility dialog to close and for the launcher to be visible.
      frame = window.requestAnimationFrame(() => launcher.click());
      return true;
    };
    const observer = new window.MutationObserver(() => { if (openOfficialPanel()) observer.disconnect(); });
    if (!openOfficialPanel()) observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
  }, [enabled, openRequest]);
  useEffect(() => {
    if (!enabled) return;
    const initializeWidget = () => {
      if (!window.VLibras || document.documentElement.dataset.vlibrasInitialized === 'true') return;
      new window.VLibras.Widget('https://vlibras.gov.br/app');
      document.documentElement.dataset.vlibrasInitialized = 'true';
    };
    const handleLoadError = (event: Event) => {
      (event.currentTarget as HTMLScriptElement).remove();
      setRequested(false);
    };

    const existingScript = document.querySelector<HTMLScriptElement>('script[data-vlibras-script]');
    const script = existingScript ?? document.createElement('script');
    if (existingScript && window.VLibras) initializeWidget();
    else script.addEventListener('load', initializeWidget, { once: true });
    script.addEventListener('error', handleLoadError, { once: true });
    if (!existingScript) {
      script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
      script.async = true;
      script.dataset.vlibrasScript = 'true';
      document.body.appendChild(script);
    }

    return () => {
      script.removeEventListener('load', initializeWidget);
      script.removeEventListener('error', handleLoadError);
    };
  }, [enabled]);

  return (
    <>
      {mobile === true && (!requested || !launcherReady) && (
        <button
          type="button"
          className="mobile-libras-launcher"
          aria-label={requested ? 'Carregando tradutor de Libras' : 'Ativar tradutor de Libras'}
          disabled={requested}
          onClick={activate}
        >
          <Hand aria-hidden="true" size={20} />
          <span>Libras</span>
        </button>
      )}
      <div vw="true" className="enabled" hidden={!enabled}>
        <div vw-access-button="true" className="active"></div>
        <div vw-plugin-wrapper="true">
          <div className="vw-plugin-top-wrapper"></div>
        </div>
      </div>
    </>
  );
}
