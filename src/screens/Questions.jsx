import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import api from '../services/api';
import { useEdition } from '../context/EditionContext';
import { editionPhase, formatDate } from '../app/edition';
import { TALKS } from '../data/talks';

const Question = ({ id, question, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="question">
      <button type="button" className="row" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span>{question}</span>
        <Motion.i animate={{ rotate: open ? 180 : 0 }} transition={{ type: 'spring', visualDuration: 0.34, bounce: 0.2 }}><ChevronDown size={20} aria-hidden="true" /></Motion.i>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <Motion.div id={id} className="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: 'spring', visualDuration: 0.36, bounce: 0 }}>
            <div>{children}</div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Questions = () => {
  const { activeEdition } = useEdition();
  const { phase, start } = editionPhase(activeEdition);
  const [more, setMore] = useState([]);

  useEffect(() => {
    let live = true;
    api.get('/api/services/faqs/').then((data) => {
      const list = Array.isArray(data) ? data : data?.results || [];
      if (live) setMore(list.filter((group) => group.questions?.length));
    }).catch(() => {});
    return () => { live = false; };
  }, []);

  return (
    <main id="main-content" className="screen screen-narrow">
      <h1 className="large-title">Questions</h1>
      <h2 className="group-title">The event</h2>
      <div className="group">
        <Question id="q-next" question="When is the next one?">
          {phase === 'upcoming' ? <p>{formatDate(start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}{activeEdition.venue ? `, at ${activeEdition.venue}` : ''}.</p> : <p>There’s no date yet. The last one was on {formatDate(start, { day: 'numeric', month: 'long', year: 'numeric' })}. A new date shows up on the home page first.</p>}
        </Question>
        <Question id="q-ted" question="Is this run by TED?"><p>No. TEDx events are organised independently, under a licence from TED. This one is run by students and staff at IIMT University.</p></Question>
        <Question id="q-where" question="Where does it happen?"><p>In the Seminar Hall, 2nd floor, B Block, IIMT University, O Pocket, Ganga Nagar, Meerut. <a href="/venue">See the map</a></p></Question>
        <Question id="q-speak" question="How do I speak on this stage?"><p>Send your idea through the <a href="/speaker-apply">speaker form</a>. For anything else, <a href="/contact">write to the team</a>.</p></Question>
      </div>
      <h2 className="group-title">This app</h2>
      <div className="group">
        <Question id="q-watch" question="Where can I watch the talks?"><p>Right here. All {TALKS.length} are in <a href="/talks">Talks</a>, free and without an account. If you stop halfway, the talk picks up where you left it.</p></Question>
        <Question id="q-pass" question="Is the pass a ticket?"><p>No. It’s a fan pass you can save or share. Tickets open once there’s a new date.</p></Question>
        <Question id="q-data" question="What do you keep about me?"><p>Your saved talks, notes, likes and pass stay in this browser. Clear your browser data and they’re gone.</p></Question>
      </div>
      {more.map((group) => (
        <React.Fragment key={group.id || group.name}>
          <h2 className="group-title">{group.name}</h2>
          <div className="group">{group.questions.map((q) => <Question key={q.id || q.question} id={`q-${q.id || q.question.length}`} question={q.question}><p>{q.answer}</p></Question>)}</div>
        </React.Fragment>
      ))}
      <div className="after-group"><p>Still stuck?</p><a className="button tinted" href="/contact">Contact the team</a></div>
    </main>
  );
};

export default Questions;
