import React from 'react';
import { Page } from '../ui/Page';
import { ARCHIVE_EDITIONS } from '../data/archiveData';

const Editions = () => (
  <Page title="Past editions" lede="Every edition, with its talks, photos and people.">
    <div className="editions">
      {ARCHIVE_EDITIONS.map((edition) => (
        <a className="edition" key={edition.year} href={`/archive/${edition.year}`}>
          <img src="/img/talk-siddharth.webp" alt="" width="1120" height="630" />
          <div><h2>{edition.theme}</h2><p>{edition.year}, {edition.speaker_count} talks, {edition.team_count} crew</p></div>
        </a>
      ))}
    </div>
  </Page>
);

export default Editions;
