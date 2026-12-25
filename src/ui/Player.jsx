import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, motion as Motion, useMotionValue, useTransform } from 'framer-motion';
import { Bookmark, ChevronDown, Pause, Play, Share, X } from 'lucide-react';
import { toast } from 'sonner';
import { TALKS, findTalk } from '../data/talks';
import { buzz, shareLink, useSavedTalks, useStored } from '../app/store';
import { PlayerContext } from './playerContext';

const YT = 'https://www.youtube-nocookie.com';
const NONE = {};
const mix = (a, b, t) => a + (b - a) * t;
const spring = { type: 'spring', visualDuration: 0.44, bounce: 0.08 };

export const PlayerProvider = ({ children }) => {
  const [talk, setTalk] = useState(() => findTalk(new URLSearchParams(window.location.search).get('talk')));
  const [mode, setMode] = useState(talk ? 'full' : 'closed');
  const [origin, setOrigin] = useState(null);

  const open = useCallback((next, element) => {
    const box = element?.getBoundingClientRect();
    setOrigin(box ? { x: box.left, y: box.top + Math.max(0, (box.height - (box.width * 9) / 16) / 2), w: box.width } : null);
    setTalk(next);
    setMode('full');
    const url = new URL(window.location.href);
    url.searchParams.set('talk', next.slug);
    if (window.history.state?.overlay === 'talk') window.history.replaceState(window.history.state, '', url);
    else window.history.pushState({ ...window.history.state, overlay: 'talk' }, '', url);
  }, []);

  const minimise = useCallback(() => {
    setMode((current) => (current === 'closed' ? current : 'mini'));
    if (window.history.state?.overlay === 'talk') window.history.back();
    else if (window.location.search.includes('talk=')) window.history.replaceState(window.history.state, '', window.location.pathname);
  }, []);

  const close = useCallback(() => { setMode('closed'); setTalk(null); }, []);

  useEffect(() => {
    // The phone's back gesture puts the talk away instead of leaving the page.
    const onPop = () => {
      const slug = new URLSearchParams(window.location.search).get('talk');
      if (slug) { const next = findTalk(slug); if (next) { setTalk(next); setMode('full'); } } else setMode((m) => (m === 'full' ? 'mini' : m));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const value = useMemo(() => ({ talk, mode, open, minimise, close, origin, setOrigin }), [talk, mode, open, minimise, close, origin]);
  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};

const Player = ({ player }) => {
  const { talk, mode, open, minimise, close, origin, setOrigin } = player;
  const [progress, setProgress] = useStored('tedx-progress', NONE);
  const { saved, toggle } = useSavedTalks();
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [clock, setClock] = useState(0);
  const [layout, setLayout] = useState(null);
  const frame = useRef(null);
  const sheet = useRef(null);
  const slot = useRef(null);
  const miniSlot = useRef(null);
  const lastSave = useRef(0);
  const drag = useRef(null);
  const p = useMotionValue(1);
  // Read once per talk, so saving progress never reloads the video.
  const [resume, setResume] = useState({ slug: null, at: 0 });
  if (resume.slug !== talk.slug) {
    const at = progress[talk.slug] || 0;
    setResume({ slug: talk.slug, at: at > talk.seconds - 20 ? 0 : at });
    setStarted(false);
    setPlaying(false);
    setClock(at);
  }

  const measure = useCallback(() => {
    if (!slot.current || !miniSlot.current) return;
    const base = sheet.current.getBoundingClientRect();
    const full = slot.current.getBoundingClientRect();
    const mini = miniSlot.current.getBoundingClientRect();
    // The mini bar may still be sliding in, so its height on screen comes from layout, not from the moving box.
    setLayout({ x: full.left, y: full.top - base.top, w: full.width, mx: mini.left, my: miniSlot.current.offsetTop + miniSlot.current.offsetParent.offsetTop, mw: mini.width, h: window.innerHeight });
  }, []);

  useLayoutEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, talk, mode]);

  useEffect(() => {
    const controls = animate(p, mode === 'full' ? 0 : 1, { ...spring, onComplete: () => { if (mode === 'full') setOrigin(null); } });
    return () => controls.stop();
  }, [mode, p, talk, setOrigin]);

  const from = origin || (layout && { x: layout.mx, y: layout.my, w: layout.mw });
  const at = (pick) => (value) => (layout ? pick(value, from) : 0);
  const x = useTransform(p, at((v, o) => mix(layout.x, o.x, v)));
  const y = useTransform(p, at((v, o) => mix(layout.y, o.y, v)));
  const scale = useTransform(p, at((v, o) => mix(1, o.w / layout.w, v)));
  const radius = useTransform(p, at((v, o) => mix(22, 12 / (o.w / layout.w), v)));
  const sheetY = useTransform(p, (v) => `${Math.max(v, 0) * 100}%`);
  const miniOpacity = useTransform(p, [0.55, 1], [0, 1]);
  const miniY = useTransform(p, [0.4, 1], [40, 0]);

  const command = useCallback((func, args = []) => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), YT);
  }, []);

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== YT || event.source !== frame.current?.contentWindow) return;
      let info;
      try { info = JSON.parse(event.data).info; } catch { return; }
      if (!info || typeof info !== 'object') return;
      if (typeof info.playerState === 'number') {
        setPlaying(info.playerState === 1);
        if (info.playerState === 1) setStarted(true);
        if (info.playerState === 0) setProgress((all) => ({ ...all, [talk.slug]: 0 }));
      }
      if (typeof info.currentTime === 'number') {
        setClock(info.currentTime);
        if (Math.abs(info.currentTime - lastSave.current) > 4 && info.currentTime > 3) {
          lastSave.current = info.currentTime;
          setProgress((all) => ({ ...all, [talk.slug]: Math.floor(info.currentTime) }));
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [talk.slug, setProgress]);

  const isFull = mode === 'full';
  useEffect(() => {
    if (!isFull) return undefined;
    const app = document.getElementById('app-root');
    app?.setAttribute('inert', '');
    document.documentElement.classList.add('is-locked');
    sheet.current?.focus({ preventScroll: true });
    const onKey = (event) => { if (event.key === 'Escape') minimise(); };
    window.addEventListener('keydown', onKey);
    return () => {
      app?.removeAttribute('inert');
      document.documentElement.classList.remove('is-locked');
      window.removeEventListener('keydown', onKey);
    };
  }, [isFull, minimise]);

  const grab = {
    onPointerDown: (event) => {
      if (event.target.closest('button,a')) return;
      p.stop();
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { y: event.clientY, start: p.get(), t: event.timeStamp, last: event.clientY, v: 0 };
    },
    onPointerMove: (event) => {
      if (!drag.current) return;
      const d = drag.current;
      const dt = event.timeStamp - d.t;
      if (dt > 0) d.v = 0.7 * ((event.clientY - d.last) / dt) + 0.3 * d.v;
      d.t = event.timeStamp;
      d.last = event.clientY;
      const moved = (event.clientY - d.y) / window.innerHeight + d.start;
      p.set(moved < 0 ? moved * 0.12 : Math.min(moved, 1));
    },
    onPointerUp: () => {
      if (!drag.current) return;
      const { v } = drag.current;
      drag.current = null;
      if (p.get() > 0.24 || v > 0.55) { buzz(8); minimise(); } else animate(p, 0, { ...spring, velocity: v * 1000 / window.innerHeight });
    },
  };
  grab.onPointerCancel = grab.onPointerUp;

  const share = async () => {
    const result = await shareLink({ title: `${talk.title} — ${talk.name}`, url: `${window.location.origin}/talks?talk=${talk.slug}` });
    if (result === 'copied') toast('Link copied');
    if (result === 'failed') toast('Could not copy the link');
  };
  const isSaved = saved.includes(talk.slug);
  const done = Math.min(clock / talk.seconds, 1);

  return (
    <div className="player" data-mode={mode} style={{ '--tone': talk.tone }}>
      <Motion.section ref={sheet} className="now" style={{ y: sheetY }} role="dialog" aria-modal={isFull} aria-label={`${talk.title}, by ${talk.name}`} tabIndex={-1} inert={!isFull}>
        <div className="now-grab" {...grab}>
          <span className="grabber" aria-hidden="true" />
          <button type="button" className="round-button on-dark" onClick={minimise} aria-label="Minimise the talk"><ChevronDown size={22} strokeWidth={2.4} /></button>
        </div>
        <div className="now-grid">
          <div className="now-video" ref={slot} />
          <div className="now-copy">
            <h2>{talk.title}</h2>
            <p className="now-name">{talk.name}</p>
            <p className="now-role">{talk.role}. {talk.minutes} minutes.</p>
            <div className="actions">
              <button type="button" className="button glassy" aria-pressed={isSaved} onClick={() => { buzz(); toggle(talk.slug); }}>
                <Bookmark size={19} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save'}
              </button>
              <button type="button" className="button glassy" onClick={share}><Share size={19} /> Share</button>
            </div>
          </div>
          <div className="now-next">
            <h3>Up next</h3>
            <div className="now-rail">
              {[...TALKS.slice(TALKS.indexOf(talk) + 1), ...TALKS.slice(0, TALKS.indexOf(talk))].map((next) => (
                <button type="button" key={next.slug} onClick={() => { sheet.current?.scrollTo({ top: 0, behavior: 'smooth' }); open(next); }}>
                  <img src={next.photo} alt="" loading="lazy" width="1120" height="630" />
                  <strong>{next.title}</strong>
                  <span>{next.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Motion.section>

      <Motion.div className="mini" style={{ opacity: miniOpacity, y: miniY }} inert={isFull}>
        <div className="mini-video" ref={miniSlot} />
        <button type="button" className="mini-copy" onClick={() => open(talk)} aria-label={`Open ${talk.title}`}>
          <strong>{talk.title}</strong>
          <span>{talk.name}</span>
        </button>
        <button type="button" className="mini-button" onClick={() => command(playing ? 'pauseVideo' : 'playVideo')} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause size={22} fill="currentColor" strokeWidth={0} /> : <Play size={20} fill="currentColor" />}
        </button>
        <button type="button" className="mini-button" onClick={close} aria-label="Close the talk"><X size={21} strokeWidth={2.4} /></button>
        <i className="mini-progress" style={{ transform: `scaleX(${done})` }} />
      </Motion.div>

      {layout && (
        <Motion.div className="player-video" style={{ x, y, scale, borderRadius: radius, width: layout.w }}>
          <iframe
            key={talk.slug}
            ref={frame}
            title={talk.title}
            src={`${YT}/embed/${talk.video}?enablejsapi=1&autoplay=1&playsinline=1&rel=0&start=${Math.floor(resume.at)}&origin=${encodeURIComponent(window.location.origin)}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => {
              frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: talk.slug, channel: 'widget' }), YT);
              window.setTimeout(() => setStarted(true), 1400);
            }}
          />
          <img src={talk.photo} alt="" className={started ? 'is-gone' : ''} />
        </Motion.div>
      )}
    </div>
  );
};

export default Player;
