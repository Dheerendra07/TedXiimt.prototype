import React from 'react';
import { Facts, Page, Part, Points, Tiles } from '../ui/Page';
import { OFFICIAL_EMAIL } from '../services/api';

const Conduct = () => (
  <Page title="Code of conduct" lede="A safe, welcoming and harassment-free event for everyone. These rules hold for attendees, speakers, crew and partners.">
    <Part title="What we expect">
      <Tiles items={[
        ['Respect everyone', 'Treat every guest, speaker, volunteer and staff member with dignity, regardless of gender, sexual orientation, disability, appearance, race, age, religion or background.'],
        ['Listen with an open mind', 'Talks explore bold ideas. Meet a view you don’t share with curiosity and fair criticism.'],
        ['Keep the hall quiet', 'Stay silent during talks and recordings, and put phones and watches on silent.'],
        ['Join in', 'Take part in the breaks and activities, and leave room for others to speak.'],
      ]} />
    </Part>
    <Part title="What we don’t allow" note="Anywhere at the venue, and in our online channels.">
      <Points items={[
        'Harassment, intimidation, stalking, offensive comments or unwanted physical contact',
        'Disrupting talks, rehearsals or recording equipment',
        'Uninvited sales pitches, aggressive recruiting or handing out flyers',
        'Discriminatory, defamatory or violent speech, or hate speech',
        'Photographing or recording people in private areas, or after they ask you to stop',
      ]} />
    </Part>
    <Part title="Photos and recording">
      <div className="prose">
        <p>The event is professionally filmed and photographed for the official TEDx channel on YouTube. By attending, you agree that you may appear in the background.</p>
        <p>Take photos and share them with <strong>#TEDxIIMTUniversity</strong> and <strong>#BreakTheFlow</strong>. Please don’t use flash or film continuously during a talk. It distracts the speaker and disturbs our cameras.</p>
      </div>
    </Part>
    <Part title="If someone breaks a rule" note="Anyone asked to stop is expected to stop at once.">
      <Tiles three items={[
        ['A warning', 'The organisers give an immediate formal warning.'],
        ['Out of the hall', 'The pass is cancelled and the person is walked out, without a refund.'],
        ['Taken further', 'Serious cases go to university security and are noted for TEDx licensing.'],
      ]} />
    </Part>
    <Part title="Tell us" note="If something happens to you, or you see it happen, tell a crew member straight away.">
      <Facts items={[
        ['By email', <a className="plain-link" href={`mailto:${OFFICIAL_EMAIL}`}>{OFFICIAL_EMAIL}</a>],
        ['On the day', 'Helpdesk in the Seminar Hall lobby, B Block'],
        ['Find the crew', 'Black TEDx crew T-shirts and staff lanyards'],
      ]} />
    </Part>
  </Page>
);

export default Conduct;
