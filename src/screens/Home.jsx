import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import FlowTitle from '../ui/FlowTitle';
import TalkCard from '../ui/TalkCard';
import IdeaWall from '../ui/IdeaWall';
import Footer from '../ui/Footer';
import { useEdition } from '../context/EditionContext';
import { editionPhase, formatDate } from '../app/edition';
import { MOMENTS, TALKS } from '../data/talks';
import { CREW } from '../data/crew';

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

const useNow = (active) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, [active]);
  return now;
};

const NextEdition = ({ edition }) => {
  const upcoming = editionPhase(edition).phase === 'upcoming';
  const state = editionPhase(edition, useNow(upcoming));
  return (
    <section className="next" aria-labelledby="next-title">
      {state.phase === 'upcoming' && (
        <>
          <h2 id="next-title" className="display">{formatDate(state.start, { day: 'numeric', month: 'long' })}.<br />Be in the room.</h2>
          <p className="next-clock"><b>{state.days}</b> days <b>{state.hours}</b> hours <b>{state.minutes}</b> min</p>
        </>
      )}
      {state.phase === 'live' && <><h2 id="next-title" className="display">We’re on stage<br />right now.</h2><p>{edition.venue}</p></>}
      {(state.phase === 'past' || state.phase === 'unknown') && <><h2 id="next-title" className="display">No date yet<br />for the next one.</h2><p>Make your pass now. The date lands here first.</p></>}
      <a className="button white" href="/pass">Make my pass</a>
    </section>
  );
};

const Rail = () => {
  const rail = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const move = (direction) => rail.current.scrollBy({ left: direction * rail.current.clientWidth * 0.75, behavior: 'smooth' });
  const onScroll = () => {
    const el = rail.current;
    const next = { start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 };
    setEdge((now) => (now.start === next.start && now.end === next.end ? now : next));
  };
  return (
    <section className="talks-section" aria-labelledby="talks-title">
      <div className="section-head">
        <h2 id="talks-title" className="display">The talks</h2>
        <div className="rail-buttons">
          <button type="button" className="round-button" onClick={() => move(-1)} disabled={edge.start} aria-label="Earlier talks"><ChevronLeft size={22} /></button>
          <button type="button" className="round-button" onClick={() => move(1)} disabled={edge.end} aria-label="More talks"><ChevronRight size={22} /></button>
        </div>
      </div>
      <div className="rail" ref={rail} onScroll={onScroll}>
        {TALKS.map((talk, i) => <TalkCard key={talk.slug} talk={talk} eager={i < 3} />)}
      </div>
    </section>
  );
};

const Home = () => {
  const { activeEdition } = useEdition();
  const { start, phase } = editionPhase(activeEdition);
  return (
    <main id="main-content" className="home">
      <section className="hero">
        <FlowTitle aside={<>{formatDate(start)}<br />IIMT, Meerut</>} />
        <div className="hero-copy">
          <p>{phase === 'upcoming' ? `${activeEdition.theme} lands on ${formatDate(start)}. ` : `${WORDS[TALKS.length] || TALKS.length} talks from a seminar hall in Meerut. `}Pull the red dot to break the flow.</p>
          <div className="actions">
            <a className="button primary" href="/talks">Watch the talks</a>
            <a className="button tinted" href="/pass">Get your pass</a>
          </div>
        </div>
      </section>
      <Rail />
      <IdeaWall />
      <section aria-labelledby="day-title">
        <div className="section-head"><h2 id="day-title" className="display">On the day</h2></div>
        <div className="day">
          {MOMENTS.map((moment) => (
            <a key={moment.id} href={`/moments?clip=${moment.id}`} className={moment.wide ? 'is-wide' : ''}>
              <img src={moment.poster} alt="" loading="lazy" decoding="async" />
              <span><Play size={15} fill="currentColor" strokeWidth={0} /> {moment.caption}</span>
            </a>
          ))}
        </div>
      </section>
      <section aria-labelledby="crew-title">
        <div className="section-head"><h2 id="crew-title" className="display">{CREW.length} people<br />ran this show</h2><a className="button tinted" href="/crew">Meet the crew</a></div>
        <div className="faces">
          {CREW.map((person) => <a key={person.slug} href={`/crew?who=${person.slug}`} aria-label={`${person.name}, ${person.role}`}><img src={person.photo} alt="" width="480" height="600" loading="lazy" decoding="async" /></a>)}
        </div>
      </section>
      <NextEdition edition={activeEdition} />
      <Footer />
    </main>
  );
};

export default Home;
