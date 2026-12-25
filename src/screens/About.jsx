import React from 'react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { Facts, Page, Part, Tiles } from '../ui/Page';
import { useEdition } from '../context/EditionContext';
import { editionPhase, formatDate } from '../app/edition';
import { TALKS } from '../data/talks';
import { CREW } from '../data/crew';

const VALUES = [
  ['Curiosity', 'We ask bold questions and take the unusual route to an answer.'],
  ['Authenticity', 'Speakers come as themselves and tell stories they have lived.'],
  ['Community', 'It’s a room full of people who care, before it’s an event.'],
  ['Excellence', 'From choosing a speaker to the last cable, we do it properly.'],
  ['Impact', 'An idea counts when somebody does something with it.'],
  ['Inclusivity', 'Different backgrounds on stage and in the seats make it better.'],
];
const TED_SOCIAL = [['Instagram', 'https://www.instagram.com/ted'], ['Facebook', 'https://www.facebook.com/TED'], ['LinkedIn', 'https://www.linkedin.com/company/ted-conferences'], ['TikTok', 'https://www.tiktok.com/@tedtoks'], ['X', 'https://twitter.com/TEDTalks']];

const About = () => {
  const { activeEdition } = useEdition();
  const { phase, start } = editionPhase(activeEdition);
  return (
    <Page title="What is TEDx?" lede="Local, self-organised events in the spirit of TED. This one belongs to IIMT University in Meerut.">
      <Part title="TEDxIIMT University">
        <div className="prose">
          <p>It started from a simple belief: a powerful idea can change how you see things, get you moving and leave something behind. So we bring thinkers, makers and dreamers from different backgrounds into one room.</p>
          <p>It doesn’t end when the curtain closes. Every talk is recorded, and all of them are on this site.</p>
        </div>
        <Facts items={[
          [phase === 'upcoming' ? 'Next edition' : 'Last edition', formatDate(start, { day: 'numeric', month: 'long', year: 'numeric' })],
          ['Theme', activeEdition.theme],
          ['Talks', <a className="plain-link" href="/talks">{TALKS.length} to watch</a>],
          ['Crew', <a className="plain-link" href="/crew">{CREW.length} people</a>],
        ]} />
      </Part>
      <Part title="What we care about"><Tiles items={VALUES} /></Part>
      <Part title="About TEDx, x = independently organized event">
        <div className="prose">
          <p>In the spirit of discovering and spreading ideas, TEDx is a program of local, self-organized events that bring people together to share a TED-like experience. At a TEDx event, TED Talks video and live speakers combine to spark deep discussion and connection.</p>
          <p>These local, self-organized events are branded TEDx, where x = independently organized TED event. The TED Conference provides general guidance for the TEDx program, but individual TEDx events are self-organized. (Subject to certain rules and regulations.)</p>
        </div>
      </Part>
      <Part title="About TED">
        <div className="prose">
          <p>TED is a nonprofit, nonpartisan organization dedicated to discovering, debating and spreading ideas that spark conversation, deepen understanding and drive meaningful change. Our organization is devoted to curiosity, reason, wonder and the pursuit of knowledge, without an agenda. We welcome people from every discipline and culture who seek a deeper understanding of the world and connection with others, and we invite everyone to engage with ideas and activate them in your community.</p>
          <p>TED began in 1984 as a conference where Technology, Entertainment and Design converged, but today it spans a multitude of worldwide communities and initiatives exploring everything from science and business to education, arts and global issues. In addition to the TED Talks curated from our annual conferences and published on TED.com, we produce original podcasts, short video series, animated educational lessons (TED-Ed) and TV programs that are translated into more than 100 languages and distributed via partnerships around the world.</p>
          <p>Each year, thousands of independently run TEDx events bring people together to share ideas and bridge divides in communities on every continent. Through the Audacious Project, TED has helped catalyze more than $3 billion in funding for projects that seek to make the world more beautiful, sustainable and just. In 2020, TED launched Countdown, an initiative to accelerate solutions to the climate crisis and mobilize a movement for a net-zero future, and in 2023 TED launched TED Democracy to spark a new kind of conversation focused on realistic pathways towards a more vibrant and equitable future.</p>
        </div>
        <div className="group">
          <a className="row row-plain" href="https://www.ted.com/about/programs-initiatives" target="_blank" rel="noreferrer"><span>All of TED’s programs and initiatives</span><ArrowUpRight size={18} aria-hidden="true" /></a>
          {TED_SOCIAL.map(([name, href]) => <a className="row row-plain" key={name} href={href} target="_blank" rel="noreferrer"><span>TED on {name}</span><ChevronRight size={18} aria-hidden="true" /></a>)}
        </div>
      </Part>
    </Page>
  );
};

export default About;
