import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import FlowTitle from './FlowTitle';
import { usePlayer } from './playerContext';
import { TALKS } from '../data/talks';

const HOLD = 6000;

/** The opening: a real frame from the stage behind the title, moving on to the next speaker every few seconds. */
const StageHero = ({ children }) => {
  const { open, talk: playing } = usePlayer();
  const [at, setAt] = useState(0);
  const [ready, setReady] = useState(1);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const held = paused || Boolean(playing);

  useEffect(() => {
    if (held) return undefined;
    const timer = window.setInterval(() => { if (!document.hidden) setAt((now) => (now + 1) % TALKS.length); }, HOLD);
    return () => window.clearInterval(timer);
  }, [held, at]);

  // Fetch one picture ahead, so a new speaker never appears half loaded and the first paint stays light.
  useEffect(() => {
    const timer = window.setTimeout(() => setReady((now) => Math.max(now, Math.min(at + 2, TALKS.length))), 1200);
    return () => window.clearTimeout(timer);
  }, [at]);

  const talk = TALKS[at];
  return (
    <section className="hero" data-surface="dark" aria-label="Break the Flow" style={{ '--tone': talk.tone }}>
      <div className="hero-stage" aria-hidden="true">
        {TALKS.map((item, i) => (i < ready || i === at) && (
          <picture key={item.slug} data-on={i === at || undefined} style={{ '--speaker': item.centre / 1280 }}>
            <source media="(max-width: 699px)" srcSet={item.tall} />
            <img src={item.photo} alt="" width="1120" height="630" decoding="async" fetchPriority={i ? 'low' : 'high'} draggable={false} />
          </picture>
        ))}
      </div>
      <div className="hero-body">
        <FlowTitle />
        {children}
      </div>
      <div className="hero-now">
        <button type="button" className="hero-talk" onClick={(event) => open(talk, event.currentTarget)} aria-label={`Watch ${talk.title}, by ${talk.name}`}>
          <i><Play size={15} fill="currentColor" strokeWidth={0} aria-hidden="true" /></i>
          <span key={talk.slug}><b>{talk.name}</b><small>{talk.title}</small></span>
        </button>
        <button type="button" className="round-button on-dark" onClick={() => setPaused((now) => !now)} aria-label={paused ? 'Play the slideshow' : 'Pause the slideshow'}>
          {paused ? <Play size={17} fill="currentColor" strokeWidth={0} /> : <Pause size={17} fill="currentColor" strokeWidth={0} />}
        </button>
      </div>
    </section>
  );
};

export default StageHero;
