'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { subscribeStoreUpdates } from '@/lib/store-updates';

/** Refresh server-owned stock, descriptions and common prices without losing drafts. */
export default function ProductLiveUpdates() {
  const router = useRouter();
  useEffect(() => {
    const update = () => { if (!document.hidden) router.refresh(); };
    const stopSync = subscribeStoreUpdates(['catalog'], update);
    const fallback = window.setInterval(update, 30000);
    return () => { stopSync(); window.clearInterval(fallback); };
  }, [router]);
  return null;
}
