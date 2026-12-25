import React, { useDeferredValue, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Search } from 'lucide-react';
import TalkCard from '../ui/TalkCard';
import Segmented from '../ui/Segmented';
import { TALKS } from '../data/talks';
import { useSavedTalks } from '../app/store';

const Talks = () => {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const words = useDeferredValue(query).toLowerCase().split(/\s+/).filter(Boolean);
  const { saved } = useSavedTalks();
  const shown = TALKS.filter((talk) => {
    if (filter === 'short' && talk.seconds > 900) return false;
    if (filter === 'saved' && !saved.includes(talk.slug)) return false;
    const text = `${talk.title} ${talk.name} ${talk.role} ${talk.tags}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  return (
    <main id="main-content" className="screen">
      <h1 className="large-title">Talks</h1>
      <div className="tools">
        <div className="field-search"><Search size={19} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Speaker, topic, anything" aria-label="Search talks" /></div>
        <Segmented label="Filter talks" value={filter} onChange={setFilter} options={[['all', 'All'], ['short', 'Under 15 min'], ['saved', 'Saved']]} />
      </div>
      <div className="talk-grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((talk, i) => (
            <Motion.div key={talk.slug} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: 'spring', visualDuration: 0.36, bounce: 0.12 }}>
              <TalkCard talk={talk} eager={i < 4} />
            </Motion.div>
          ))}
        </AnimatePresence>
      </div>
      {!shown.length && (
        <div className="empty-state" role="status">
          <p>{filter === 'saved' && !words.length ? 'Nothing saved yet. Tap the bookmark on any talk to keep it here.' : 'No talk matches that. Try a name, or a topic like “career” or “AI”.'}</p>
          <button type="button" className="button tinted" onClick={() => { setFilter('all'); setQuery(''); }}>Show all talks</button>
        </div>
      )}
    </main>
  );
};

export default Talks;
