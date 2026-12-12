// Only established customer destinations are accepted; never redirect to caller URLs.
const destinations = new Set([
  '/suporte', '/junte-se-a-nos', '/lista', '/conta', '/conta/pedidos',
  '/conta/dados', '/conta/enderecos', '/conta/favoritos', '/conta/seguranca',
]);

export function safeLoginReturn(search: string): string | null {
  const destination = new URLSearchParams(search).get('redirect');
  if (!destination) return null;
  if (destinations.has(destination)) return destination;
  // Transactional email links may name exactly one order or ticket.
  if (/^(?:\/conta\/pedidos\?pedido=|\/suporte\?atendimento=)[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(destination)) return destination;
  // Product links created by the catalog use one known SKU segment, never a caller URL.
  return /^\/produto\/[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(destination) ? destination : null;
}

type ReturnStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const returnKey = 'ozonteck:oauth-return:v1';
const maxReturnAge = 15 * 60 * 1000;

// Auth rejects literal non-loopback IP callbacks even when listed in its dashboard.
export function supportsOAuthCallbackHost(origin: string): boolean {
  try {
    const url = new URL(origin);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    const host = url.hostname;
    if (host.includes(':')) return host === '[::1]';
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return host.startsWith('127.');
    return /^[a-zA-Z0-9]([a-zA-Z0-9.-]*[a-zA-Z0-9])?$/.test(host);
  } catch { return false; }
}

// Keep navigation intent separate from the exact callback registered with Auth.
// No session, token or arbitrary URL is stored here; the intent expires once used.
export function rememberOAuthReturn(storage: ReturnStorage | null, search: string, now = Date.now()) {
  try {
    storage?.removeItem(returnKey);
    const destination = safeLoginReturn(search);
    if (destination) storage?.setItem(returnKey, JSON.stringify({ destination, createdAt: now }));
  } catch { /* Storage can be unavailable; login still returns to this origin. */ }
}

export function consumeLoginReturn(storage: ReturnStorage | null, search: string, now = Date.now()): string | null {
  const explicit = safeLoginReturn(search);
  let remembered: string | null = null;
  try {
    const raw = storage?.getItem(returnKey);
    storage?.removeItem(returnKey);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && typeof saved.destination === 'string' && typeof saved.createdAt === 'number'
        && Number.isFinite(saved.createdAt) && now >= saved.createdAt && now - saved.createdAt <= maxReturnAge) {
        remembered = safeLoginReturn(`?redirect=${encodeURIComponent(saved.destination)}`);
      }
    }
  } catch { /* A corrupt or inaccessible draft must never prevent authentication. */ }
  return explicit || remembered;
}
