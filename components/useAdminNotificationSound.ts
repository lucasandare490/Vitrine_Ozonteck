'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useAccessibilityStore } from '@/store/useAccessibilityStore';

export type NoticeSoundMode = 'off' | 'orders' | 'all';
export type SoundNotice = { id: string; created_at: string };

export const orderSoundKinds = ['payment_approved', 'payment_stock_review', 'order_changed'];
const storageKey = 'ozonteck.admin-notification-sound';
const changeEvent = 'ozonteck:notification-sound-changed';
let sessionMode: NoticeSoundMode | undefined;

function readMode(): NoticeSoundMode {
  if (sessionMode !== undefined) return sessionMode;
  try {
    const mode = localStorage.getItem(storageKey);
    return mode === 'orders' || mode === 'all' ? mode : 'off';
  } catch {
    return 'off';
  }
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== null) return;
    sessionMode = undefined;
    listener();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(changeEvent, listener);
  };
}

function chime(context: AudioContext) {
  const start = context.currentTime + .015;
  for (const [index, frequency] of [660, 880].entries()) {
    const time = start + index * .13;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0, time);
    volume.gain.linearRampToValueAtTime(.1, time + .024);
    volume.gain.exponentialRampToValueAtTime(.001, time + .16);
    tone.connect(volume).connect(context.destination);
    tone.start(time);
    tone.stop(time + .17);
  }
}

export function useAdminNotificationSound() {
  const mode = useSyncExternalStore(subscribe, readMode, () => 'off' as const);
  const muted = useAccessibilityStore(state => state.muteMedia);
  const [testMessage, setTestMessage] = useState('');
  const audio = useRef<AudioContext | null>(null);
  const latestSeen = useRef<SoundNotice | null | undefined>(undefined);

  const enableAudio = useCallback(async (preview = false) => {
    if (readMode() === 'off' || useAccessibilityStore.getState().muteMedia) return;
    try {
      const context = audio.current ??= new AudioContext();
      if (context.state !== 'running') await context.resume();
      if (preview && context.state === 'running' && readMode() !== 'off' && !useAccessibilityStore.getState().muteMedia) {
        chime(context);
        setTestMessage('Som de teste tocado.');
      }
    } catch {
      if (preview) setTestMessage('O navegador não conseguiu reproduzir o som.');
    }
  }, []);

  useEffect(() => {
    // The first read establishes the baseline, including when the feed is empty.
    latestSeen.current = undefined;
    if (mode === 'off' || muted) return;
    const unlock = () => { if (audio.current?.state !== 'running') void enableAudio(); };
    window.addEventListener('pointerup', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerup', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [mode, muted, enableAudio]);

  useEffect(() => () => {
    const context = audio.current;
    audio.current = null;
    if (context) void context.close().catch(() => undefined);
  }, []);

  function changeMode(next: NoticeSoundMode) {
    sessionMode = next;
    try { localStorage.setItem(storageKey, next); } catch { /* The choice still applies to this session. */ }
    window.dispatchEvent(new Event(changeEvent));
    setTestMessage('');
    if (next !== 'off') void enableAudio();
  }

  const observe = useCallback((latest: SoundNotice | null, observedMode: NoticeSoundMode) => {
    if (readMode() !== observedMode || useAccessibilityStore.getState().muteMedia) return;
    const previous = latestSeen.current;
    if (previous === undefined) {
      latestSeen.current = latest;
      return;
    }
    // The database returns UTC timestamps and orders ties by ID.
    if (!latest || (previous && (latest.created_at < previous.created_at
      || (latest.created_at === previous.created_at && latest.id <= previous.id)))) return;
    latestSeen.current = latest;
    const context = audio.current;
    if (!document.hidden && context?.state === 'running') {
      try { chime(context); } catch { /* Audio failure must not affect the notice feed. */ }
    }
  }, []);

  return { mode, muted, changeMode, observe, testMessage, test: () => void enableAudio(true) };
}
