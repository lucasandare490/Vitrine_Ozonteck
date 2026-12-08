'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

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
  const [openRequest, setOpenRequest] = useState(0);
  const launcherHost = useRef<HTMLElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const activate = () => setOpenRequest(request => request + 1);
    window.addEventListener('ozonteck:enable-libras', activate);
    return () => window.removeEventListener('ozonteck:enable-libras', activate);
  }, []);
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 767px)');
    const positionLauncher = () => {
      const host = document.getElementById('vlibras-access-wrapper') ?? launcherHost.current;
      const shadow = host?.shadowRoot;
      if (!host || !shadow) return false;
      launcherHost.current = host;
      if (!shadow.querySelector('[data-ozonteck-mobile-position]')) {
        const style = document.createElement('style');
        style.dataset.ozonteckMobilePosition = 'true';
        style.textContent = `
          @media (max-width: 767px) {
            #vlibras-access {
              top: auto;
              bottom: calc(var(--app-nav-height, 0px) + var(--app-product-action, 0px) + .75rem);
              right: .75rem;
              width: 44px;
              height: 44px;
            }
            #vlibras-button { width: 44px; height: 44px; }
            #vlibras-popup { height: 44px; }
            :host([data-ozonteck-in-header]) #vlibras-access { position: relative; inset: auto; transform: none; }
            :host([data-ozonteck-in-header]) #vlibras-popup { display: none; }
          }
        `;
        shadow.appendChild(style);
      }
      const slot = mobile.matches && document.querySelector('.mobile-libras-slot');
      const destination = slot || document.body;
      host.toggleAttribute('data-ozonteck-in-header', Boolean(slot));
      if (host.parentElement !== destination) destination.appendChild(host);
      return true;
    };
    const observer = new window.MutationObserver(() => { if (positionLauncher()) observer.disconnect(); });
    if (!positionLauncher()) observer.observe(document.body, { childList: true });
    mobile.addEventListener('change', positionLauncher);
    return () => {
      observer.disconnect();
      mobile.removeEventListener('change', positionLauncher);
      const host = launcherHost.current;
      if (host?.hasAttribute('data-ozonteck-in-header')) {
        host.removeAttribute('data-ozonteck-in-header');
        document.body.appendChild(host);
      }
    };
  }, [pathname]);
  useEffect(() => {
    if (!openRequest) return;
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
  }, [openRequest]);
  useEffect(() => {
    const initializeWidget = () => {
      if (!window.VLibras || document.documentElement.dataset.vlibrasInitialized === 'true') return;
      new window.VLibras.Widget('https://vlibras.gov.br/app');
      document.documentElement.dataset.vlibrasInitialized = 'true';
    };
    const handleLoadError = (event: Event) => {
      (event.currentTarget as HTMLScriptElement).remove();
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
  }, [openRequest]);

  return (
    <div vw="true" className="enabled">
      <div vw-access-button="true" className="active"></div>
      <div vw-plugin-wrapper="true">
        <div className="vw-plugin-top-wrapper"></div>
      </div>
    </div>
  );
}
