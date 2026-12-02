'use client';

import { useEffect, useRef, useState } from 'react';

export default function StoreLocationMap() {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!host.current || typeof window.IntersectionObserver === 'undefined') return;
    const observer = new window.IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '200px' });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={host} className="absolute inset-0 flex items-center justify-center">
    {visible ? <iframe
      src="https://maps.google.com/maps?q=R.%20da%20Uni%C3%A3o,%20295%20-%20Boa%20Vista,%20Recife%20-%20PE,%2050050-015&t=&z=16&ie=UTF8&iwloc=&output=embed"
      width="100%" height="100%" style={{ border: 0 }} allowFullScreen
      referrerPolicy="no-referrer-when-downgrade" title="Localização Ozonteck Unidade Recife" />
      : <button type="button" className="action-link" onClick={() => setVisible(true)}>Carregar mapa da loja</button>}
  </div>;
}
