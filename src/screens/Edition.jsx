import React from 'react';
import { Facts, Page, Part } from '../ui/Page';
import TalkCard from '../ui/TalkCard';
import { useRouter } from '../app/nav';
import { editionPhase, formatDate } from '../app/edition';
import { getArchiveEdition } from '../data/archiveData';
import { CREW } from '../data/crew';
import { PHOTOS, TALKS } from '../data/talks';

const Edition = () => {
  const edition = getArchiveEdition(useRouter().currentPath.split('/')[2]);
  const { start } = editionPhase(edition);
  return (
    <Page title={`${edition.theme}, ${edition.year}`} lede={edition.tagline} actions={<a className="button tinted" href="/library">All editions</a>}>
      <Part title="In short">
        <Facts items={[
          ['Date', formatDate(start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })],
          ['Venue', edition.venue],
          ...edition.legacy_sponsors.map(({ name, tier }) => [tier, name]),
        ]} />
      </Part>
      <section className="part-full" aria-labelledby="edition-talks">
        <h2 id="edition-talks" className="heading">The talks</h2>
        <div className="talk-grid">{TALKS.map((talk) => <TalkCard key={talk.slug} talk={talk} />)}</div>
      </section>
      <section className="part-full" aria-labelledby="edition-photos">
        <div className="section-head"><h2 id="edition-photos" className="heading">Photos</h2><a className="button tinted" href="/gallery">See all {PHOTOS.length}</a></div>
        <div className="photo-row">{PHOTOS.slice(0, 3).map((photo) => <a key={photo.src} href="/gallery" aria-label={photo.caption}><img src={photo.src} alt="" loading="lazy" decoding="async" /></a>)}</div>
      </section>
      <section className="part-full" aria-labelledby="edition-crew">
        <div className="section-head"><h2 id="edition-crew" className="heading">The crew</h2><a className="button tinted" href="/crew">Meet the crew</a></div>
        <div className="faces">{CREW.map((person) => <a key={person.slug} href={`/crew?who=${person.slug}`} aria-label={`${person.name}, ${person.role}`}><img src={person.photo} alt="" width="480" height="600" loading="lazy" decoding="async" /></a>)}</div>
      </section>
    </Page>
  );
};

export default Edition;
