import React, { useDeferredValue, useMemo, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import Sheet from './Sheet';
import { usePlayer } from './playerContext';
import { TALKS } from '../data/talks';
import { CREW } from '../data/crew';
import { navigate } from '../app/nav';
import { isApiConfigured } from '../services/api';

const PLACES = [
  ['/talks', 'Talks', 'videos speakers watch'], ['/pass', 'Your pass', 'ticket register entry'], ['/moments', 'Moments', 'reels clips videos'],
  ['/crew', 'The crew', 'team organisers volunteers'], ['/about', 'What is TEDx?', 'about ted license'], ['/venue', 'Venue and directions', 'map location meerut seminar hall'],
  ['/gallery', 'Photos', 'gallery pictures'], ['/faq', 'Questions', 'faq help'], ['/speaker-apply', 'Speak on this stage', 'apply speaker'],
  ['/partners', 'Partners', 'sponsor sponsors'], ['/contact', 'Contact the team', 'email message'], ['/accessibility', 'Accessibility', 'access support'],
  ['/code-of-conduct', 'Code of conduct', 'rules safety'], ['/more', 'Appearance', 'dark light theme mode'],
  ...(isApiConfigured ? [['/stories', 'Stories', 'blog articles read'], ['/login', 'Sign in', 'account portal']] : []),
];

const matches = (query, ...fields) => {
  const text = fields.join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => text.includes(word));
};

const Results = ({ onClose }) => {
  const [query, setQuery] = useState('');
  const term = useDeferredValue(query.trim());
  const player = usePlayer();
  const found = useMemo(() => ({
    talks: TALKS.filter((t) => matches(term, t.title, t.name, t.role, t.tags)).slice(0, term ? 7 : 3),
    crew: term ? CREW.filter((m) => matches(term, m.name, m.role)).slice(0, 5) : [],
    places: PLACES.filter(([, label, words]) => matches(term, label, words)).slice(0, term ? 6 : 5),
  }), [term]);
  const go = (href) => { onClose(); navigate(href); };
  const nothing = !found.talks.length && !found.crew.length && !found.places.length;
  const first = () => {
    if (found.talks[0]) { onClose(); player.open(found.talks[0]); } else if (found.crew[0]) go(`/crew?who=${found.crew[0].slug}`); else if (found.places[0]) go(found.places[0][0]);
  };

  return (
    <div className="search">
      <form className="field-search" role="search" onSubmit={(event) => { event.preventDefault(); if (term) first(); }}>
        <Search size={19} aria-hidden="true" />
        <input data-autofocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Speaker, topic, page" aria-label="Search the site" autoComplete="off" enterKeyHint="go" />
      </form>
      <div aria-live="polite">
        {nothing && <p className="empty">Nothing for “{term}”. Try a speaker’s name, or a topic like “career”.</p>}
        {found.talks.length > 0 && <section><h3>Talks</h3><div className="group">{found.talks.map((t) => (
          <button type="button" className="row row-media" key={t.slug} onClick={() => { onClose(); player.open(t); }}>
            <img src={t.photo} alt="" width="64" height="40" /><span><b>{t.title}</b><small>{t.name}</small></span>
          </button>))}</div></section>}
        {found.crew.length > 0 && <section><h3>Crew</h3><div className="group">{found.crew.map((m) => (
          <button type="button" className="row row-media" key={m.slug} onClick={() => go(`/crew?who=${m.slug}`)}>
            <img className="is-round" src={m.photo} alt="" width="40" height="40" /><span><b>{m.name}</b><small>{m.role}</small></span>
          </button>))}</div></section>}
        {found.places.length > 0 && <section><h3>Pages</h3><div className="group">{found.places.map(([href, label]) => (
          <button type="button" className="row" key={href} onClick={() => go(href)}><span>{label}</span><ChevronRight size={18} aria-hidden="true" /></button>))}</div></section>}
      </div>
    </div>
  );
};

const SearchSheet = ({ open, onClose }) => <Sheet open={open} onClose={onClose} title="Search" wide><Results onClose={onClose} /></Sheet>;
export default SearchSheet;
