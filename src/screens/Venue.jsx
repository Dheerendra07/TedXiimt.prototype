import React from 'react';
import { Copy, Navigation } from 'lucide-react';
import { toast } from 'sonner';
import { Disclosure, Facts, Page, Part, Points } from '../ui/Page';
import { ATTENDEE_CAPACITY } from '../data/archiveData';

const PLACE = '28.997962,77.762732';
const ADDRESS = 'IIMT University, O Pocket, Ganga Nagar, Meerut, Uttar Pradesh 250001, India';
const ROUTES = [
  ['By metro', 'Get off at Begum Pull and take local transport to the university, about 10 to 15 minutes away.', ['Cabs and autos wait near the station']],
  ['By car', 'Drive straight in. There is plenty of free parking on campus.', ['Connected to the main roads', `Coordinates for your map: ${PLACE.replace(',', ', ')}`]],
  ['By bus', 'Regular buses connect Meerut with the bigger cities. From the bus station, take local transport.', ['Several routes to choose from']],
];

const copyAddress = async () => {
  try {
    await navigator.clipboard.writeText(ADDRESS);
    toast.success('Address copied');
  } catch {
    toast.error('Your browser blocked copying');
  }
};

const Venue = () => (
  <Page
    title="Venue"
    lede="Seminar Hall, 2nd floor, B Block, on the IIMT University campus in Meerut."
    actions={<>
      <a className="button red" href={`https://www.google.com/maps/dir/?api=1&destination=${PLACE}`} target="_blank" rel="noreferrer"><Navigation size={18} aria-hidden="true" /> Get directions</a>
      <button type="button" className="button tinted" onClick={copyAddress}><Copy size={18} aria-hidden="true" /> Copy address</button>
    </>}
  >
    <Part title="On the map">
      <div className="map"><iframe src={`https://www.google.com/maps?q=${PLACE}&z=16&output=embed`} title="Map of IIMT University, Meerut" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
      <Facts items={[['Address', <>O Pocket, Ganga Nagar<br />Meerut, Uttar Pradesh 250001</>], ['Hall', 'Seminar Hall, 2nd floor, B Block'], ['Seats', ATTENDEE_CAPACITY]]} />
    </Part>
    <Part title="Getting here">
      <div className="group">{ROUTES.map(([title, text, points]) => <Disclosure key={title} id={`way-${title.slice(3)}`} title={title}><p>{text}</p><Points items={points} /></Disclosure>)}</div>
    </Part>
    <Part title="In the hall">
      <Points items={['A modern auditorium with professional sound and projection', 'Step-free access for every guest', 'Free parking on campus', 'Space to meet people, with refreshments']} />
      <div className="actions"><a className="button tinted" href="/what-to-expect">How the day runs</a><a className="button tinted" href="/accessibility">Accessibility</a></div>
    </Part>
  </Page>
);

export default Venue;
