import React, { useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Sheet from '../ui/Sheet';
import { ADVISORS, CREW } from '../data/crew';

const AREAS = [['all', 'Everyone'], ...[...new Map(CREW.map((m) => [m.domain, m.area]))]];

const Crew = () => {
  const [area, setArea] = useState('all');
  const [person, setPerson] = useState(() => CREW.find((m) => m.slug === new URLSearchParams(window.location.search).get('who')) || null);
  const [shownPerson, setShownPerson] = useState(person);
  if (person && person !== shownPerson) setShownPerson(person);
  const shown = CREW.filter((m) => area === 'all' || m.domain === area);
  return (
    <main id="main-content" className="screen">
      <h1 className="large-title">The crew</h1>
      <div className="chips" role="group" aria-label="Filter the crew">
        {AREAS.map(([key, label]) => <button type="button" key={key} aria-pressed={area === key} onClick={() => setArea(key)}>{label}</button>)}
      </div>
      <div className="crew-grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((m) => (
            <Motion.button type="button" key={m.slug} layout className="person" onClick={() => setPerson(m)} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: 'spring', visualDuration: 0.36, bounce: 0.1 }}>
              <img src={m.photo} alt="" width="480" height="600" loading="lazy" decoding="async" />
              <strong>{m.name}</strong><span>{m.role}</span>
            </Motion.button>
          ))}
        </AnimatePresence>
      </div>
      <h2 className="title-2">Faculty advisers</h2>
      <p className="lede">{ADVISORS.join(', ')}</p>
      <Sheet open={Boolean(person)} onClose={() => setPerson(null)} title={shownPerson?.name || 'Crew'}>
        {shownPerson && (
          <div className="person-sheet">
            <img src={shownPerson.photo} alt={shownPerson.name} width="480" height="600" />
            <p className="person-role">{shownPerson.role}</p>
            <p>{shownPerson.bio}</p>
            {shownPerson.linkedin && <a className="button primary" href={shownPerson.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={19} /></a>}
          </div>
        )}
      </Sheet>
    </main>
  );
};

export default Crew;
