import React from 'react';
import { Mail } from 'lucide-react';
import { Disclosure, Page, Part, Points, Tiles } from '../ui/Page';
import { OFFICIAL_EMAIL } from '../services/api';

const SUPPORT = [
  ['Getting around', 'Ramps, lifts and marked seating make the whole venue wheelchair accessible.', ['Accessible parking and restrooms', 'Clear pathways through the venue', 'Reserved seats at the front, on the aisle and next to a companion', 'Room for mobility devices, with mobility equipment on request', 'An accessible registration desk']],
  ['Seeing', 'Tell us what format works for you and we’ll prepare it.', ['Large print and high-contrast programmes', 'Digital versions, and braille on request', 'Audio description of slides and other visuals']],
  ['Hearing', 'Sign language needs to be booked in advance.', ['Indian Sign Language interpreters, placed where you can see them', 'Live captions on screen, with speakers named', 'FM hearing loops and personal listening devices']],
  ['Quiet and clarity', 'If a full hall is a lot, there’s somewhere else to be.', ['Quiet zones and sensory breaks', 'Softer lighting and less stimulation', 'Plain-language material and simple schedules', 'Someone to help you find your way']],
  ['Everything else', 'Come with whatever and whoever you need.', ['Personal care attendants', 'Guide dogs and service animals', 'Special diets', 'Medical help on site', 'Rest areas and priority registration']],
];

const Access = () => (
  <Page
    title="Accessibility"
    lede="Everyone should be able to take part. Tell us what you need at least two weeks before the event and we’ll arrange it."
    actions={<a className="button red" href={`mailto:${OFFICIAL_EMAIL}?subject=Accessibility%20request`}><Mail size={18} aria-hidden="true" /> Email your request</a>}
  >
    <Part title="How to ask">
      <Tiles three items={[['Write early', 'Two weeks or more before the event gives us time to arrange things.'], ['Say what helps', 'Describe your needs, and any equipment you use.'], ['Get a reply', 'We confirm what’s arranged and send the details for the day.']]} />
    </Part>
    <Part title="At the venue">
      <div className="group">{SUPPORT.map(([title, text, points]) => <Disclosure key={title} id={`access-${title.split(' ')[0].toLowerCase()}`} title={title}><p>{text}</p><Points items={points} /></Disclosure>)}</div>
    </Part>
    <Part title="On this site">
      <Points items={['Works with a keyboard and a screen reader', 'Text grows with your browser’s zoom', 'Light and dark appearance', 'Movement calms down when your device asks for less motion', 'Forms say in words what’s missing']} />
      <div className="actions"><a className="button tinted" href="/contact">Report a problem</a><a className="button tinted" href="/venue">See the venue</a></div>
    </Part>
  </Page>
);

export default Access;
