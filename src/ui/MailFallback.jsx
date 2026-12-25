import { useEffect, useRef } from 'react';
import { Copy, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { isApiConfigured, OFFICIAL_EMAIL } from '../services/api';

const label = (key) => key.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/^./, (c) => c.toUpperCase());

const asText = (fields) => Object.entries(fields)
  .filter(([, value]) => value !== '' && value !== undefined && value !== null)
  .map(([key, value]) => `${label(key)}: ${value === true ? 'Yes' : value === false ? 'No' : value}`)
  .join('\n');

// Some mail apps drop long links, so a long answer is copied and pasted instead.
const LONGEST = 1800;

/** Offers a ready email when there is no server to take a form, so nothing the visitor typed is lost. */
const MailFallback = ({ subject, fields }) => {
  const box = useRef(null);
  useEffect(() => { box.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, []);
  const text = asText(fields);
  const body = encodeURIComponent(text);
  const fits = body.length <= LONGEST;
  const href = `mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent(subject)}${fits ? `&body=${body}` : ''}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Answers copied');
    } catch {
      toast.error('Your browser blocked copying. Select the text in the form instead.');
    }
  };
  return (
    <div className="mail-fallback" role="alert" ref={box}>
      <p>
        {isApiConfigured
          ? <><strong>This hasn’t been sent.</strong> We can’t reach our server right now, so please email us instead. </>
          : <><strong>One last step.</strong> We take these by email. </>}
        {fits ? 'Your answers are already in it. Open it and press send.' : 'Your answers are too long to fill in for you. Copy them, open the email and paste them in.'}
      </p>
      <div className="actions">
        <a className="button red" href={href}><Mail size={18} aria-hidden="true" /> Open email</a>
        <button type="button" className="button tinted" onClick={copy}><Copy size={18} aria-hidden="true" /> Copy answers</button>
      </div>
    </div>
  );
};

export default MailFallback;
