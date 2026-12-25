import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Heart, Play, Share, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import { MOMENTS } from '../data/talks';
import { buzz, shareLink, useStored } from '../app/store';

const EMPTY = [];

const Clip = ({ clip, muted, setMuted, liked, onLike }) => {
  const root = useRef(null);
  const video = useRef(null);
  const bar = useRef(null);
  const taps = useRef({ at: 0, timer: 0 });
  const [paused, setPaused] = useState(false);
  const [near, setNear] = useState(false);
  const [bursts, setBursts] = useState(EMPTY);

  useEffect(() => {
    const el = video.current;
    const loader = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setNear(true); }, { rootMargin: '100% 0px' });
    const player = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio > 0.6) { if (el.src) el.play().then(() => setPaused(false)).catch(() => setPaused(true)); } else { el.pause(); if (!entry.isIntersecting) el.currentTime = 0; }
    }, { threshold: [0, 0.6, 1] });
    loader.observe(root.current);
    player.observe(root.current);
    const timer = taps.current;
    return () => { loader.disconnect(); player.disconnect(); window.clearTimeout(timer.timer); };
  }, []);

  // The clip on screen gets its file a moment after it is seen, so start it once that arrives.
  useEffect(() => {
    const el = video.current;
    const box = root.current.getBoundingClientRect();
    if (near && Math.abs(box.top) < box.height / 2) el.play().then(() => setPaused(false)).catch(() => setPaused(true));
  }, [near]);

  const like = (event) => {
    const box = root.current.getBoundingClientRect();
    const id = Date.now();
    setBursts((all) => [...all, { id, x: event.clientX - box.left, y: event.clientY - box.top }]);
    window.setTimeout(() => setBursts((all) => all.filter((b) => b.id !== id)), 800);
    if (!liked) onLike();
    buzz([8, 30, 12]);
  };
  const toggle = () => {
    const el = video.current;
    if (el.paused) { el.play(); setPaused(false); } else { el.pause(); setPaused(true); }
  };
  const tap = (event) => {
    const now = Date.now();
    window.clearTimeout(taps.current.timer);
    if (now - taps.current.at < 280) { taps.current.at = 0; like(event); return; }
    taps.current.at = now;
    taps.current.timer = window.setTimeout(toggle, 285);
  };
  const share = async () => {
    const result = await shareLink({ title: clip.caption, url: `${window.location.origin}/moments?clip=${clip.id}` });
    if (result === 'copied') toast('Link copied');
    if (result === 'failed') toast('Could not copy the link');
  };

  return (
    <article className="clip" ref={root} id={`clip-${clip.id}`} aria-label={clip.caption}>
      <img className="clip-back" src={clip.poster} alt="" />
      <div className="clip-stage">
        <video ref={video} src={near ? clip.src : undefined} poster={clip.poster} muted={muted} loop playsInline preload={near ? 'auto' : 'none'} onTimeUpdate={(e) => { if (bar.current && e.target.duration) bar.current.style.transform = `scaleX(${e.target.currentTime / e.target.duration})`; }} />
        <button type="button" className="clip-tap" onClick={tap} aria-label={paused ? 'Play' : 'Pause'} />
        <AnimatePresence>{paused && <Motion.span className="clip-paused" initial={{ opacity: 0, scale: 1.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.3 }}><Play size={34} fill="currentColor" strokeWidth={0} /></Motion.span>}</AnimatePresence>
        {bursts.map((b) => <span key={b.id} className="burst" style={{ left: b.x, top: b.y }} aria-hidden="true"><Heart size={92} fill="currentColor" strokeWidth={0} /></span>)}
        <div className="clip-foot">
          <p>{clip.caption}</p>
          <div className="clip-actions">
            <button type="button" aria-pressed={liked} aria-label={liked ? 'Unlike' : 'Like'} onClick={() => { buzz(); onLike(); }}><Heart size={27} fill={liked ? 'currentColor' : 'none'} /></button>
            <button type="button" aria-label="Share this clip" onClick={share}><Share size={26} /></button>
            <button type="button" aria-label={muted ? 'Turn sound on' : 'Mute'} onClick={() => setMuted(!muted)}>{muted ? <VolumeX size={27} /> : <Volume2 size={27} />}</button>
          </div>
        </div>
        <i className="clip-bar"><i ref={bar} /></i>
      </div>
    </article>
  );
};

const Moments = () => {
  const [muted, setMuted] = useState(true);
  const [likes, setLikes] = useStored('tedx-likes', EMPTY);
  const feed = useRef(null);
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('clip');
    const target = wanted && document.getElementById(`clip-${wanted}`);
    if (target) feed.current.scrollTo({ top: target.offsetTop, behavior: 'instant' });
    feed.current.focus({ preventScroll: true });
  }, []);
  const onKeyDown = (event) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    feed.current.scrollBy({ top: step * feed.current.clientHeight, behavior: 'smooth' });
  };
  return (
    <main id="main-content" className="moments">
      <h1 className="sr-only">Moments from the day</h1>
      <div className="feed" ref={feed} tabIndex={0} role="group" aria-label="Clips. Use the up and down arrows to move." onKeyDown={onKeyDown}>
        {MOMENTS.map((clip) => (
          <Clip key={clip.id} clip={clip} muted={muted} setMuted={setMuted} liked={likes.includes(clip.id)} onLike={() => setLikes((all) => (all.includes(clip.id) ? all.filter((id) => id !== clip.id) : [...all, clip.id]))} />
        ))}
      </div>
    </main>
  );
};

export default Moments;
