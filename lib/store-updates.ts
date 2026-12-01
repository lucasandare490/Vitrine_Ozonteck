'use client';
import { supabase } from './supabase';
import { createStoreUpdateBus } from './store-update-bus';
export const subscribeStoreUpdates = createStoreUpdateBus(supabase, {
  visible: () => !document.hidden,
  later: (callback, delay) => window.setTimeout(callback, delay),
  cancel: id => window.clearTimeout(id),
  listen: (event, callback) => {
    const target = event === 'visibilitychange' ? document : window;
    target.addEventListener(event, callback);
    return () => target.removeEventListener(event, callback);
  },
});
