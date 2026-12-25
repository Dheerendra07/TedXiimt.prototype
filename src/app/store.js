import { useCallback, useSyncExternalStore } from 'react';

// Small device-local store. Everything here stays in this browser until a backend is connected.
const cache = new Map();
const listeners = new Set();

const read = (key, fallback) => {
  if (!cache.has(key)) {
    let value = fallback;
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) value = JSON.parse(saved);
    } catch { /* Private mode or damaged value: start fresh. */ }
    cache.set(key, value);
  }
  return cache.get(key);
};

export const writeStored = (key, value) => {
  cache.set(key, value);
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage can be full or blocked. */ }
  listeners.forEach((notify) => notify());
};

const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export const useStored = (key, fallback) => {
  const value = useSyncExternalStore(subscribe, () => read(key, fallback));
  const update = useCallback((next) => {
    writeStored(key, typeof next === 'function' ? next(read(key, fallback)) : next);
  }, [key, fallback]);
  return [value, update];
};

const EMPTY = [];
export const useSavedTalks = () => {
  const [saved, setSaved] = useStored('tedx-saved', EMPTY);
  const toggle = (slug) => setSaved((list) => (list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list]));
  return { saved, toggle };
};

export const buzz = (pattern = 8) => { try { navigator.vibrate?.(pattern); } catch { /* Not supported. */ } };

/** Opens the system share sheet, or copies the link where there is none. */
export const shareLink = async ({ title, url }) => {
  if (navigator.share) {
    try { await navigator.share({ title, url }); return 'shared'; } catch (error) {
      if (error.name === 'AbortError') return 'cancelled';
    }
  }
  try { await navigator.clipboard.writeText(url); return 'copied'; } catch { return 'failed'; }
};
