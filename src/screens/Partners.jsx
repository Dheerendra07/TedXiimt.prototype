import React, { useEffect, useState } from 'react';
import { Page, Part, Tiles } from '../ui/Page';
import api, { isApiConfigured } from '../services/api';
import { ARCHIVE_EDITIONS } from '../data/archiveData';

const PAST = Object.entries(ARCHIVE_EDITIONS[0].legacy_sponsors.reduce((tiers, { name, tier }) => ({ ...tiers, [tier]: [...(tiers[tier] || []), { id: name, name }] }), {}))
  .map(([name, sponsors]) => ({ id: name, name, sponsors }));

const Partner = ({ partner }) => {
  const body = <>{partner.logo_url && <img src={partner.logo_url} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />}<h3>{partner.name}</h3></>;
  return <li>{partner.website ? <a className="tile partner" href={partner.website} target="_blank" rel="noreferrer">{body}</a> : <div className="tile partner">{body}</div>}</li>;
};

const Partners = () => {
  const [tiers, setTiers] = useState(PAST);
  useEffect(() => {
    if (!isApiConfigured) return undefined;
    let live = true;
    api.get('/api/editions/sponsor-tiers/').then((data) => {
      const filled = (Array.isArray(data) ? data : data?.results || []).filter((tier) => tier.sponsors?.length);
      if (live && filled.length) setTiers(filled);
    }).catch(() => {});
    return () => { live = false; };
  }, []);

  return (
    <Page
      title="Partners"
      lede="The people who help an idea reach a stage. There’s room for more."
      actions={<><a className="button red" href="/sponsor-form">Become a partner</a><a className="button tinted" href="/contact">Ask us something</a></>}
    >
      {tiers.map((tier) => (
        <Part key={tier.id} title={tier.name}><ul className="tiles">{tier.sponsors.map((partner) => <Partner key={partner.id} partner={partner} />)}</ul></Part>
      ))}
      <Part title="What you get">
        <Tiles items={[['The right room', 'Students, founders, teachers and speakers who came to think.'], ['Your own package', 'Title, gold, silver, bronze, or something we work out together.']]} />
      </Part>
    </Page>
  );
};

export default Partners;
