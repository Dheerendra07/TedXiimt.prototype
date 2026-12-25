import { createContext, useContext } from 'react';

export const RouterContext = createContext({ currentPath: window.location.pathname, navigate: () => {} });
export const useRouter = () => useContext(RouterContext);

const TAB_ORDER = ['/', '/talks', '/pass', '/moments', '/more'];
let handler = null;

export const registerNavigator = (fn) => {
  handler = fn;
  return () => { if (handler === fn) handler = null; };
};

/** Go to an in-app address. `from` is the element the page should grow out of. */
export const navigate = (to, { from, replace = false } = {}) => {
  if (handler) handler(to, { from, replace });
  else window.location.assign(to);
};

export const cleanPath = (path) => path.split('?')[0].split('#')[0].replace(/(.)\/$/, '$1');

/** Picks how two pages should move past each other, the way a native app would. */
export const transitionFor = (from, to, isBack) => {
  if (to === '/pass') return 'reveal';
  if (from === '/pass') return 'conceal';
  if (TAB_ORDER.includes(from) && TAB_ORDER.includes(to)) return 'tab';
  return isBack ? 'pop' : 'push';
};
