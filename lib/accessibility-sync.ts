import type { A11yPreferences } from '@/store/useAccessibilityStore';

type SyncDependencies<State extends A11yPreferences> = {
  getIdentity: () => Promise<string | null>;
  subscribeIdentity: (listener: (identity: string | null) => void) => () => void;
  getState: () => State;
  subscribeState: (listener: () => void) => () => void;
  reset: () => void;
  hydrate: (settings: Partial<A11yPreferences>) => void;
  read: (identity: string) => Promise<Partial<A11yPreferences> | null>;
  write: (identity: string, state: State) => Promise<void>;
  onGuest: () => void;
  onGuestChange?: (state: State) => void;
  onError: () => void;
};

/** Bind delayed preference work to its owner; hydration never schedules a save. */
export function startAccessibilitySync<State extends A11yPreferences>(deps: SyncDependencies<State>) {
  let disposed = false, known = false, applying = false, ready = false, dirty = false;
  let identity: string | null = null, version = 0;
  let readTimer: ReturnType<typeof setTimeout> | undefined;
  let writeTimer: ReturnType<typeof setTimeout> | undefined;
  const current = (owner: string, revision: number) => !disposed && identity === owner && version === revision;
  const apply = (action: () => void) => { applying = true; try { action(); } finally { applying = false; } };
  const save = () => {
    clearTimeout(writeTimer);
    const owner = identity, revision = version;
    if (!owner || !ready) return;
    writeTimer = setTimeout(() => {
      if (!current(owner, revision)) return;
      void deps.write(owner, deps.getState()).catch(() => { if (current(owner, revision)) deps.onError(); });
    }, 1000);
  };
  const selectIdentity = (owner: string | null) => {
    if (disposed || (known && identity === owner)) return;
    known = true; identity = owner; version++; ready = false; dirty = false;
    clearTimeout(readTimer); clearTimeout(writeTimer);
    apply(deps.reset);
    if (!owner) { deps.onGuest(); return; }
    const revision = version;
    // Supabase auth callbacks must return before querying the authenticated client.
    readTimer = setTimeout(() => {
      void deps.read(owner).then(settings => {
        if (!current(owner, revision)) return;
        if (!dirty && settings) apply(() => deps.hydrate(settings));
        ready = true;
        if (dirty) save();
      }).catch(() => { if (current(owner, revision)) deps.onError(); });
    }, 0);
  };
  const stopState = deps.subscribeState(() => {
    if (disposed || applying || !known) return;
    if (!identity) {
      deps.onGuestChange?.(deps.getState());
      return;
    }
    dirty = true;
    if (ready) save();
  });
  let authEvent = 0;
  const stopIdentity = deps.subscribeIdentity(owner => { authEvent++; selectIdentity(owner); });
  const initialEvent = authEvent;
  void deps.getIdentity().then(owner => {
    if (!disposed && authEvent === initialEvent) selectIdentity(owner);
  }).catch(() => { if (!disposed && authEvent === initialEvent) deps.onError(); });
  return () => {
    disposed = true; version++;
    clearTimeout(readTimer); clearTimeout(writeTimer);
    stopIdentity(); stopState();
  };
}
