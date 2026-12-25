import React, { useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

/** Every written page is a <Page> made of <Part>s, so they all share one layout, type scale and spacing. */
export const Page = ({ title, lede, actions, children }) => (
  <main id="main-content" className="screen doc">
    <header className="doc-head">
      <h1 className="large-title">{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {actions && <div className="actions">{actions}</div>}
    </header>
    {children}
  </main>
);

export const Part = ({ title, note, children }) => (
  <section className="part">
    <div className="part-head"><h2>{title}</h2>{note && <p>{note}</p>}</div>
    <div className="part-body">{children}</div>
  </section>
);

/** items: [label, value] */
export const Facts = ({ items }) => (
  <dl className="group">{items.map(([label, value]) => <div className="fact" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
);

/** items: [title, text] */
export const Tiles = ({ items, three }) => (
  <ul className={three ? 'tiles tiles-3' : 'tiles'}>{items.map(([title, text]) => <li className="tile" key={title}><h3>{title}</h3><p>{text}</p></li>)}</ul>
);

export const Points = ({ items }) => <ul className="points">{items.map((item) => <li key={item}>{item}</li>)}</ul>;

/** One row that opens in place. Use inside a .group. */
export const Disclosure = ({ id, title, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="question">
      <button type="button" className="row" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span>{title}</span>
        <Motion.i animate={{ rotate: open ? 180 : 0 }} transition={{ type: 'spring', visualDuration: 0.3, bounce: 0.2 }}><ChevronDown size={20} aria-hidden="true" /></Motion.i>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <Motion.div id={id} className="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: 'spring', visualDuration: 0.34, bounce: 0 }}>
            <div>{children}</div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
