import React from 'react';
import { Facts, Page, Part, Points, Tiles } from '../ui/Page';
import { useEdition } from '../context/EditionContext';
import { editionPhase } from '../app/edition';

const DAY = [
  ['8:00 to 9:00 am', 'Registration', 'Check in, collect your badge and have breakfast.'],
  ['9:00 to 9:30 am', 'Opening', 'A welcome, and a short introduction to TEDx.'],
  ['9:30 am to 12:30 pm', 'Morning talks', 'The first set of speakers, with short breaks.'],
  ['12:30 to 1:30 pm', 'Lunch', 'Eat with the speakers and argue about the morning.'],
  ['1:30 to 4:30 pm', 'Afternoon talks', 'More talks, performances and things to take part in.'],
  ['4:30 to 5:00 pm', 'Closing', 'A look back at the day, and what to do next.'],
  ['5:00 to 6:30 pm', 'Meet everyone', 'Time with speakers, crew and the people you sat next to.'],
];

const Expect = () => {
  const { phase } = editionPhase(useEdition().activeEdition);
  return (
    <Page title="The day" lede="A full day of short talks, good food and new people, from morning check-in to an evening get-together.">
      <Part title="How it runs" note="Plan for eight to ten hours. Times can shift a little on the day.">
        <Facts items={DAY.map(([time, title, text]) => [time, <>{title}<p>{text}</p></>])} />
      </Part>
      <Part title="On stage">
        <Points items={['Live talks of 18 minutes or less, mixed with TED Talks on video', 'Music, dance and other performances between sessions', 'Questions and discussions with the speakers']} />
      </Part>
      <Part title="What to bring">
        <Tiles items={[['Your ticket', 'The confirmation email, printed or on your phone.'], ['Photo ID', 'Government issued, so we can match your ticket.'], ['Something to write on', 'You’ll want to keep a line or two.'], ['Clothes you like', 'Smart casual. There will be photos.']]} />
      </Part>
      <Part title={phase === 'upcoming' ? 'Join us' : 'Want to come next time?'} note={phase === 'upcoming' ? undefined : 'There’s no date yet. Leave your details and we’ll have them ready.'}>
        <div className="actions"><a className="button red" href="/attendee-form">Register to attend</a><a className="button tinted" href="/venue">Find the venue</a></div>
      </Part>
    </Page>
  );
};

export default Expect;
