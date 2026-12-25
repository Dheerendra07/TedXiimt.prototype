import React, { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import api from '../services/api';
import { PHOTOS } from '../data/talks';
import { buzz } from '../app/store';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Morphs one picture between its tile and the full-screen viewer, where the browser can do that. */
const morph = (from, change, to) => {
  if (!document.startViewTransition || calm() || !from) { change(); return; }
  from.style.viewTransitionName = 'photo';
  const move = document.startViewTransition(() => {
    from.style.viewTransitionName = '';
    flushSync(change);
    const target = to();
    if (target) target.style.viewTransitionName = 'photo';
  });
  move.finished.finally(() => { const target = to(); if (target) target.style.viewTransitionName = ''; });
};

const Viewer = ({ photos, start, onClose }) => {
  const strip = useRef(null);
  const [at, setAt] = useState(start);
  const current = useRef(start);
  const go = (step) => strip.current.scrollBy({ left: step * strip.current.clientWidth, behavior: calm() ? 'instant' : 'smooth' });

  useEffect(() => {
    const app = document.getElementById('app-root');
    app?.setAttribute('inert', '');
    document.documentElement.classList.add('is-locked');
    strip.current.scrollTo({ left: start * strip.current.clientWidth, behavior: 'instant' });
    strip.current.focus({ preventScroll: true });
    // The phone's back gesture closes the photo instead of leaving the page.
    if (window.history.state?.overlay !== 'photo') window.history.pushState({ ...window.history.state, overlay: 'photo' }, '');
    const onPop = () => onClose(current.current);
    const onKey = (event) => { if (event.key === 'Escape') window.history.back(); };
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);
    return () => {
      app?.removeAttribute('inert');
      document.documentElement.classList.remove('is-locked');
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('popstate', onPop);
    };
  }, [start, onClose]);

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label="Photos">
      <div
        className="viewer-strip"
        ref={strip}
        tabIndex={-1}
        onScroll={(event) => {
          const next = Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth);
          if (next !== current.current) { current.current = next; setAt(next); }
        }}
      >
        {photos.map((photo, i) => <figure key={photo.src} aria-hidden={i !== at}><img src={photo.src} alt={photo.caption} loading={Math.abs(i - start) < 2 ? 'eager' : 'lazy'} data-view={i} /></figure>)}
      </div>
      <button type="button" className="round-button on-dark viewer-close" onClick={() => window.history.back()} aria-label="Close"><X size={21} strokeWidth={2.4} /></button>
      <button type="button" className="round-button on-dark viewer-prev" onClick={() => go(-1)} disabled={at === 0} aria-label="Previous photo"><ChevronLeft size={24} /></button>
      <button type="button" className="round-button on-dark viewer-next" onClick={() => go(1)} disabled={at === photos.length - 1} aria-label="Next photo"><ChevronRight size={24} /></button>
      <p className="viewer-caption" aria-live="polite">{photos[at]?.caption}<span>{at + 1} of {photos.length}</span></p>
    </div>
  );
};

const Photos = () => {
  const [extra, setExtra] = useState([]);
  const [open, setOpen] = useState(null);
  const grid = useRef(null);
  const photos = [...PHOTOS, ...extra];

  useEffect(() => {
    let live = true;
    // Photos added by the team in the backend join the ones that ship with the site.
    api.get('/api/editions/gallery/').then((data) => {
      const list = Array.isArray(data) ? data : data?.results || [];
      if (live) setExtra(list.filter((item) => item.image_url).map((item) => ({ src: item.image_url, caption: item.caption || item.title || 'From the day' })));
    }).catch(() => {});
    return () => { live = false; };
  }, []);

  const tile = (i) => grid.current?.children[i]?.querySelector('img');
  const show = (i) => { buzz(); morph(tile(i), () => setOpen(i), () => document.querySelector(`[data-view="${i}"]`)); };
  const close = useRef((i) => {
    grid.current?.children[i]?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    morph(document.querySelector(`[data-view="${i}"]`), () => setOpen(null), () => grid.current?.children[i]?.querySelector('img'));
    window.setTimeout(() => grid.current?.children[i]?.focus({ preventScroll: true }), 60);
  });

  return (
    <main id="main-content" className="screen">
      <h1 className="large-title">Photos</h1>
      <div className="photo-grid" ref={grid}>
        {photos.map((photo, i) => (
          <button type="button" key={photo.src} className={photo.tall ? 'is-tall' : ''} onClick={() => show(i)} aria-label={`Open photo: ${photo.caption}`}>
            <img src={photo.src} alt="" loading={i < 4 ? 'eager' : 'lazy'} decoding="async" onError={(event) => { event.currentTarget.parentElement.hidden = true; }} />
          </button>
        ))}
      </div>
      {open !== null && createPortal(<Viewer photos={photos} start={open} onClose={close.current} />, document.body)}
    </main>
  );
};

export default Photos;
