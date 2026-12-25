import React from 'react';
import { motion as Motion } from 'framer-motion';

const NotFound = () => (
  <main id="main-content" className="screen lost">
    <p className="lost-code" aria-hidden="true">
      <span>4</span>
      <Motion.i initial={{ y: -260 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 210, damping: 11 }} />
      <span>4</span>
    </p>
    <h1 className="large-title">This page broke the flow.</h1>
    <p className="lede">The link is old or has a typo. Everything else is still here.</p>
    <div className="actions">
      <a className="button primary" href="/">Go home</a>
      <a className="button tinted" href="/talks">Watch the talks</a>
    </div>
  </main>
);

export default NotFound;
