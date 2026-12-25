import { useSyncExternalStore } from 'react';

const KEY = 'tedx-theme';
const media = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set();

export const getThemeChoice = () => localStorage.getItem(KEY) || 'auto';
const resolve = (choice) => (choice === 'auto' ? (media.matches ? 'dark' : 'light') : choice);

const apply = () => {
  const theme = resolve(getThemeChoice());
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#000000' : '#F2F2F7');
  listeners.forEach((notify) => notify());
};

media.addEventListener('change', apply);
apply();

/** Switches the theme with a circle that grows out of the control that was pressed. */
export const setThemeChoice = (choice, event) => {
  const willChange = resolve(choice) !== document.documentElement.dataset.theme;
  localStorage.setItem(KEY, choice);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!willChange || calm || !document.startViewTransition) {
    apply();
    return;
  }
  const box = event?.currentTarget?.getBoundingClientRect();
  const root = document.documentElement;
  root.style.setProperty('--vx', `${box ? box.left + box.width / 2 : window.innerWidth / 2}px`);
  root.style.setProperty('--vy', `${box ? box.top + box.height / 2 : 0}px`);
  root.dataset.vt = 'theme';
  document.startViewTransition(apply).finished.finally(() => { delete root.dataset.vt; });
};

const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export const useThemeChoice = () => useSyncExternalStore(subscribe, getThemeChoice);
