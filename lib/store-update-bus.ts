/** Shared invalidation channel; never publishes or retains source record payloads. */
export type StoreTopic = 'catalog' | 'pricing' | 'orders' | 'support' | 'interests' | 'notifications' | 'customers' | 'reminders' | 'reviews' | 'profile';
type Signal = { new: { topic?: unknown } };
type Channel = { on(type: 'postgres_changes', filter: { event: 'INSERT' | 'UPDATE'; schema: string; table: string }, callback: (signal: Signal) => void): Channel; subscribe(callback: (status: string) => void): Channel };
type Client = { channel(name: string): Channel; removeChannel(channel: Channel): unknown; auth: { onAuthStateChange(callback: (event: string, session: { user: { id: string } } | null) => void): { data: { subscription: { unsubscribe(): void } } } } };
type Runtime = { visible(): boolean; later(callback: () => void, delay: number): number; cancel(id: number): void; listen(event: 'visibilitychange' | 'online', callback: () => void): () => void };
export function createStoreUpdateBus(client: Client, runtime: Runtime) {
  const listeners = new Set<{ topics: readonly StoreTopic[]; refresh(): unknown }>();
  const pending = new Set<string>();
  let channel: Channel | undefined, auth: { unsubscribe(): void } | undefined;
  let version = 0, sequence = 0, account: string | null | undefined;
  let timer: number | undefined, reconnect: number | undefined;
  let cleanupEvents: (() => void)[] = [];
  function flush() {
    timer = undefined;
    if (!runtime.visible()) return;
    const topics = new Set(pending); pending.clear();
    for (const listener of listeners) if (topics.has('*') || listener.topics.some(topic => topics.has(topic))) {
      // A failing screen must not prevent other screens from updating.
      try { Promise.resolve(listener.refresh()).catch(() => undefined); } catch { /* screen owns errors */ }
    }
  }
  function invalidate(topic = '*') {
    pending.add(topic);
    if (timer === undefined && runtime.visible()) timer = runtime.later(flush, 250);
  }
  function connect() {
    const run = ++version;
    if (channel) void client.removeChannel(channel);
    const receive = (signal: Signal) => {
      if (run === version && typeof signal.new?.topic === 'string') invalidate(signal.new.topic);
    };
    channel = client.channel(`store-signals-${++sequence}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'store_update_signals' }, receive)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'store_update_signals' }, receive)
      .subscribe(status => { if (run === version && status === 'SUBSCRIBED') invalidate(); });
  }
  return function subscribe(topics: readonly StoreTopic[], refresh: () => unknown) {
    const listener = { topics, refresh };
    listeners.add(listener);
    if (listeners.size === 1) {
      connect();
      cleanupEvents = ['visibilitychange', 'online'].map(event => runtime.listen(event as 'visibilitychange' | 'online', () => invalidate()));
      auth = client.auth.onAuthStateChange((event, session) => {
        const next = session?.user.id ?? null;
        if (next === account) return;
        // The first channel already covers an anonymous initial session.
        if (account === undefined && event === 'INITIAL_SESSION' && next === null) {
          account = null;
          return;
        }
        account = next;
        // Defer auth/database work until outside the provider's auth lock.
        ++version;
        if (reconnect !== undefined) runtime.cancel(reconnect);
        reconnect = runtime.later(() => { reconnect = undefined; if (listeners.size) { connect(); invalidate(); } }, 0);
      }).data.subscription;
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size) return;
      ++version;
      if (timer !== undefined) runtime.cancel(timer);
      if (reconnect !== undefined) runtime.cancel(reconnect);
      timer = reconnect = undefined; pending.clear();
      auth?.unsubscribe(); auth = undefined; account = undefined;
      cleanupEvents.forEach(cleanup => cleanup()); cleanupEvents = [];
      if (channel) void client.removeChannel(channel);
      channel = undefined;
    };
  };
}
