import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useAuth } from './context/AuthContext';
import { RouterContext, cleanPath, navigate as goTo, registerNavigator, transitionFor } from './app/nav';
import { NOT_FOUND, findRoute } from './app/routes';

import Player, { PlayerProvider } from './ui/Player';
import { usePlayer } from './ui/playerContext';
import { TabBar, TopBar } from './ui/Shell';
import SearchSheet from './ui/SearchSheet';
import Footer from './ui/Footer';
import SkipToContent from './components/SkipToContent';



const loaded = new Map();
const loadPage = async (route) => {
  if (!loaded.has(route.load)) loaded.set(route.load, (await route.load()).default);
  return loaded.get(route.load);
};

/** Runs a page change as one smooth movement. Falls back to an instant swap where the browser can't. */
const move = (kind, origin, change) => {
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || document.hidden) { change(); return; }
  root.style.setProperty('--vx', `${origin.x}px`);
  root.style.setProperty('--vy', `${origin.y}px`);
  root.dataset.vt = calm ? 'fade' : kind;
  const transition = document.startViewTransition(change);
  transition.ready.catch(() => {});
  transition.finished.finally(() => { delete root.dataset.vt; });
};

const dotCentre = (from) => {
  const box = (from || document.querySelector('.tab-dot') || document.querySelector('.topnav-pass'))?.getBoundingClientRect();
  if (!box || !box.width) {
    const button = document.querySelector('.topnav-pass')?.getBoundingClientRect();
    return button?.width ? { x: button.left + button.width / 2, y: button.top + button.height / 2 } : { x: window.innerWidth / 2, y: window.innerHeight };
  }
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

const PlayerHost = () => {
  const player = usePlayer();
  return player.talk && player.mode !== 'closed' ? <Player player={player} /> : null;
};

const Router = () => {
  const [page, setPage] = useState(null);
  const [error, setError] = useState(false);
  const [searching, setSearching] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const current = useRef(null);
  const request = useRef(0);
  const positions = useRef(new Map());

  const show = useCallback(async (address, { back = false, from } = {}) => {
    const path = cleanPath(address);
    const route = findRoute(path);
    request.current += 1;
    const mine = request.current;
    try {
      const Component = await loadPage(route);
      if (mine !== request.current) return;
      const previous = current.current;
      const key = window.history.state?.key || 'first';
      const change = () => {
        flushSync(() => { setError(false); setPage({ path, address, route, Component, key: `${path}:${key}` }); });
        window.scrollTo({ top: back ? positions.current.get(key) || 0 : 0, behavior: 'instant' });
      };
      current.current = path;
      if (!previous) change();
      else move(transitionFor(previous, path, back), dotCentre(from), change);
    } catch (cause) {
      console.error('[Router] Page failed to load', cause);
      if (mine === request.current) setError(true);
    }
  }, []);

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual';
    if (!window.history.state?.key) window.history.replaceState({ ...window.history.state, key: 'first' }, '');

    const remember = () => positions.current.set(window.history.state?.key || 'first', window.scrollY);
    const go = (to, { from, replace } = {}) => {
      const url = new URL(to, window.location.href);
      const target = url.pathname + url.search + url.hash;
      if (target === window.location.pathname + window.location.search) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      remember();
      window.history[replace ? 'replaceState' : 'pushState']({ key: Math.random().toString(36).slice(2) }, '', target);
      show(target, { from });
    };
    const onClick = (event) => {
      const link = event.target.closest?.('a[href]');
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const raw = link.getAttribute('href');
      if (raw.startsWith('#')) return;
      const url = new URL(raw, window.location.href);
      if (url.origin !== window.location.origin || /\.\w{2,4}$/.test(url.pathname)) return;
      event.preventDefault();
      go(url.pathname + url.search + url.hash, { from: url.pathname === '/pass' ? link : undefined });
    };
    // Warm the next page as soon as a finger or cursor reaches its link, so the move starts at once.
    const warm = (event) => {
      const link = event.target.closest?.('a[href^="/"]');
      if (link) loadPage(findRoute(cleanPath(link.getAttribute('href')))).catch(() => {});
    };
    const onPop = () => {
      // Opening or closing a talk only changes the query, so the page itself stays put.
      if (cleanPath(window.location.pathname) === current.current) return;
      show(window.location.pathname + window.location.search, { back: true });
    };
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearching(true); }
    };
    const unregister = registerNavigator(go);
    document.addEventListener('click', onClick);
    document.addEventListener('pointerover', warm, { passive: true });
    window.addEventListener('popstate', onPop);
    window.addEventListener('scrollend', remember);
    window.addEventListener('keydown', onKey);
    show(window.location.pathname + window.location.search);
    return () => {
      unregister();
      document.removeEventListener('click', onClick);
      document.removeEventListener('pointerover', warm);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('scrollend', remember);
      window.removeEventListener('keydown', onKey);
    };
  }, [show]);

  const needsRole = page?.route.requiredRole;
  const blocked = Boolean(needsRole) && !authLoading && String(user?.role || '').toLowerCase() !== needsRole;
  const [Fallback, setFallback] = useState(null);
  useEffect(() => { if (blocked) loadPage(NOT_FOUND).then((C) => setFallback(() => C)); }, [blocked]);

  useEffect(() => {
    if (!page) return;
    const { title, description } = blocked ? NOT_FOUND : page.route;
    document.title = title;
    const set = (selector, value) => document.querySelector(selector)?.setAttribute('content', value);
    set('meta[name="description"]', description);
    set('meta[property="og:title"]', title);
    set('meta[property="og:description"]', description);
    set('meta[property="og:url"]', window.location.origin + page.path);
    set('meta[name="twitter:title"]', title);
    set('meta[name="twitter:description"]', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', window.location.origin + page.path);
  }, [page, blocked]);

  const context = useMemo(() => ({ currentPath: page?.path || window.location.pathname, navigate: goTo }), [page]);
  const Component = blocked ? Fallback : page?.Component;
  const waiting = needsRole && authLoading;

  return (
    <RouterContext.Provider value={context}>
      <PlayerProvider>
        <div id="app-root" data-bare={page?.route.bare || undefined} data-surface={page?.route.dark ? 'dark' : undefined}>
          <SkipToContent />
          <TopBar onSearch={() => setSearching(true)} title={blocked ? undefined : page?.route.name} />
          {error && (
            <main id="main-content" className="screen"><div className="empty-state" role="alert"><p>That page didn’t load. Check your connection and try again.</p><button type="button" className="button red" onClick={() => show(window.location.pathname + window.location.search)}>Try again</button></div></main>
          )}
          {!error && page && Component && !waiting && (
            <div key={page.key} className={page.route.legacy ? 'page legacy' : 'page'}><Component />{!page.route.bare && <Footer />}</div>
          )}
          <TabBar active={page?.route.tab} />
        </div>
        <PlayerHost />
        <SearchSheet open={searching} onClose={() => setSearching(false)} />
      </PlayerProvider>
    </RouterContext.Provider>
  );
};

export default Router;
