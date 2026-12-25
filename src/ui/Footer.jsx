import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Wordmark } from './Shell';
import Segmented from './Segmented';
import { setThemeChoice, useThemeChoice } from '../app/theme';
import { OFFICIAL_EMAIL } from '../services/api';

const COLUMNS = [
  ['Watch', [['/talks', 'Talks'], ['/moments', 'Moments'], ['/gallery', 'Photos'], ['/library', 'Past editions']]],
  ['The event', [['/about', 'What is TEDx?'], ['/venue', 'Venue'], ['/what-to-expect', 'The day'], ['/crew', 'The crew']]],
  ['Take part', [['/pass', 'Get your pass'], ['/speaker-apply', 'Speak'], ['/partners', 'Partner with us'], ['/contact', 'Contact']]],
  ['Help', [['/faq', 'Questions'], ['/accessibility', 'Accessibility'], ['/code-of-conduct', 'Code of conduct']]],
];

/** Closes every page: the Delhi skyline in silhouette, with the red dot coming up behind it like a sun. */
const Footer = () => {
  const theme = useThemeChoice();
  const foot = useRef(null);

  // The glass bars turn dark while they float over this dark area.
  useEffect(() => {
    const root = document.documentElement;
    const watch = (key, rootMargin) => {
      const seen = new IntersectionObserver(([entry]) => { root.toggleAttribute(key, entry.isIntersecting); }, { rootMargin });
      seen.observe(foot.current);
      return () => { seen.disconnect(); root.removeAttribute(key); };
    };
    const stop = [watch('data-dark-top', '-4% 0px -95% 0px'), watch('data-dark-tab', '-93% 0px -6% 0px')];
    return () => stop.forEach((end) => end());
  }, []);
  return (
    <footer ref={foot} className="foot" data-surface="dark">
      <div className="foot-in">
        <div className="foot-lead">
          <a href="/" className="foot-brand"><Wordmark /></a>
          <p>Short talks from IIMT University, Meerut.</p>
          <a className="foot-mail" href={`mailto:${OFFICIAL_EMAIL}`}>{OFFICIAL_EMAIL}</a>
        </div>
        <nav className="foot-nav" aria-label="Footer">
          {COLUMNS.map(([title, links]) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>{links.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="foot-sky">
        <i className="foot-sun" />
        <div className="skyline" role="img" aria-label="Skyline of Indian monuments: Lotus Temple, Qutub Minar, Humayun’s Tomb, India Gate and Akshardham" />
      </div>
      <div className="foot-base">
        <div className="foot-line">
          <p>This independent TEDx event is operated under license from TED. <a href="https://www.ted.com/tedx" target="_blank" rel="noreferrer">About TEDx <ArrowUpRight size={14} aria-hidden="true" /></a></p>
          <Segmented label="Appearance" value={theme} onChange={setThemeChoice} options={[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]} />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
