'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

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
  const enabled = mobile === false || requested;
  useEffect(() => {
    const activate = () => setRequested(true);
    window.addEventListener('ozonteck:enable-libras', activate);
    return () => window.removeEventListener('ozonteck:enable-libras', activate);
  }, []);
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
      return true;
    };
    if (positionLauncher()) return;
    const observer = new window.MutationObserver(() => { if (positionLauncher()) observer.disconnect(); });
    observer.observe(document.body, { childList: true });
    return () => observer.disconnect();
  }, [enabled]);
  useEffect(() => {
    if (!enabled) return;
    const initializeWidget = () => {
      if (!window.VLibras || document.documentElement.dataset.vlibrasInitialized === 'true') return;
      new window.VLibras.Widget('https://vlibras.gov.br/app');
      document.documentElement.dataset.vlibrasInitialized = 'true';
    };

    const existingScript = document.querySelector<HTMLScriptElement>('script[data-vlibras-script]');
    if (existingScript) {
      if (window.VLibras) initializeWidget();
      else existingScript.addEventListener('load', initializeWidget, { once: true });
      return () => existingScript.removeEventListener('load', initializeWidget);
    }

    const script = document.createElement('script');
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    script.async = true;
    script.dataset.vlibrasScript = 'true';
    script.addEventListener('load', initializeWidget, { once: true });
    document.body.appendChild(script);

    return () => {
      script.removeEventListener('load', initializeWidget);
    };
  }, [enabled]);

  return (
    <div vw="true" className="enabled" hidden={!enabled}>
      <div vw-access-button="true" className="active"></div>
      <div vw-plugin-wrapper="true">
        <div className="vw-plugin-top-wrapper"></div>
      </div>
    </div>
  );
}
