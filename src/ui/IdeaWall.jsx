import React, { useRef, useState } from 'react';
import { AnimatePresence, motion as Motion, useMotionValue, useSpring, useTransform, useVelocity } from 'framer-motion';
import { X } from 'lucide-react';
import Sheet from './Sheet';
import { buzz, useStored } from '../app/store';

const STARTERS = [
  { id: 's1', text: 'Log kya kahenge', x: 2, y: 5, r: -5 },
  { id: 's2', text: 'Attendance = learning?', x: 52, y: 1, r: 4 },
  { id: 's3', text: 'Phone-free canteen', x: 7, y: 51, r: 3 },
  { id: 's4', text: 'Switching branch at 20', x: 55, y: 48, r: -4 },
  { id: 's5', text: 'One exam decides everything', x: 74, y: 8, r: -3, wide: true },
  { id: 's6', text: 'Group project, solo work', x: 78, y: 54, r: 5, wide: true },
];
const EMPTY = [];
const LIMIT = 60;

const Note = ({ note, wall, top, onLift, onRemove }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // The note swings with the speed of your hand, like paper held by its top edge.
  const swing = useSpring(useTransform(useVelocity(x), [-1400, 1400], [16, -16]), { stiffness: 220, damping: 14 });
  const rotate = useTransform(swing, (v) => v + note.r);
  return (
    <Motion.div
      className={`note ${note.wide ? 'note-wide' : ''} ${note.mine ? 'note-mine' : ''}`}
      style={{ left: `${note.x}%`, top: `${note.y}%`, x, y, rotate, zIndex: top }}
      drag
      dragConstraints={wall}
      dragElastic={0.18}
      dragTransition={{ power: 0.28, timeConstant: 220, bounceStiffness: 320, bounceDamping: 22 }}
      onPointerDown={() => { onLift(); buzz(5); }}
      initial={note.mine ? { scale: 1.5, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.16 } }}
      whileDrag={{ scale: 1.07, boxShadow: '0 24px 44px rgb(0 0 0 / .22)' }}
      transition={{ type: 'spring', visualDuration: 0.32, bounce: 0.3 }}
    >
      <i aria-hidden="true" />
      <p>{note.text}</p>
      {note.mine && <button type="button" onClick={onRemove} onPointerDown={(event) => event.stopPropagation()} aria-label={`Remove “${note.text}”`}><X size={15} strokeWidth={2.6} /></button>}
    </Motion.div>
  );
};

const IdeaWall = () => {
  const wall = useRef(null);
  const [mine, setMine] = useStored('tedx-ideas', EMPTY);
  const [stack, setStack] = useState({});
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const count = useRef(1);
  const lift = (id) => { count.current += 1; const z = count.current; setStack((all) => ({ ...all, [id]: z })); };

  const add = (event) => {
    event.preventDefault();
    const idea = text.trim();
    if (!idea) return;
    const id = `m${Date.now()}`;
    setMine((all) => [...all, { id, mine: true, text: idea, x: 20 + Math.random() * 30, y: 18 + Math.random() * 26, r: Math.random() * 10 - 5 }].slice(-12));
    lift(id);
    setText('');
    setOpen(false);
    buzz([10, 40, 14]);
  };

  return (
    <section className="wall-section" aria-labelledby="wall-title">
      <div className="wall-copy">
        <h2 id="wall-title" className="heading">What would you break?</h2>
        <p>Drag the notes around, throw one, or add your own.</p>
        <button type="button" className="button tinted" onClick={() => setOpen(true)}>Add your idea</button>
      </div>
      <div className="wall" ref={wall}>
        <AnimatePresence>
          {[...STARTERS, ...mine].map((note) => (
            <Note key={note.id} note={note} wall={wall} top={stack[note.id] || 1} onLift={() => lift(note.id)} onRemove={() => setMine((all) => all.filter((n) => n.id !== note.id))} />
          ))}
        </AnimatePresence>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Your idea">
        <form className="form" onSubmit={add}>
          <label htmlFor="idea">What flow would you break?</label>
          <textarea id="idea" data-autofocus rows={3} maxLength={LIMIT} value={text} onChange={(e) => setText(e.target.value)} placeholder="Marks over curiosity" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) add(e); }} />
          <p className="form-hint"><span>Stays on this device. Only you can see it.</span><span>{LIMIT - text.length}</span></p>
          <button type="submit" className="button red" disabled={!text.trim()}>Stick it on the wall</button>
        </form>
      </Sheet>
    </section>
  );
};

export default IdeaWall;
