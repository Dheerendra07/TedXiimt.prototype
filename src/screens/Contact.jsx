import React, { useState } from 'react';
import { toast } from 'sonner';
import { Facts, Page, Part } from '../ui/Page';
import { Field } from '../ui/Fields';
import MailFallback from '../ui/MailFallback';
import api, { OFFICIAL_EMAIL, isServerDown } from '../services/api';

const TOPICS = [['general', 'Something general'], ['sponsorship', 'Partnering with you'], ['speaker', 'Speaking'], ['ticketing', 'Tickets and passes'], ['press', 'Press and media'], ['accessibility', 'Accessibility']];
const BLANK = { name: '', email: '', inquiry_type: 'general', message: '' };

const Contact = () => {
  const [form, setForm] = useState(BLANK);
  const [busy, setBusy] = useState(false);
  const [unsent, setUnsent] = useState(false);
  const set = (event) => { setUnsent(false); setForm((now) => ({ ...now, [event.target.name]: event.target.value })); };
  const topic = TOPICS.find(([key]) => key === form.inquiry_type)[1];

  const send = async (event) => {
    event.preventDefault();
    setBusy(true);
    setUnsent(false);
    try {
      await api.post('/api/services/contact/', { ...form, subject: topic });
      toast.success('Sent. We’ll write back by email.');
      setForm(BLANK);
    } catch (error) {
      if (isServerDown(error)) setUnsent(true);
      else toast.error(error.message || 'That didn’t send. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page title="Contact the team" lede="Ask about speaking, partnering, the press or anything else.">
      <Part title="Write to us">
        <form className="fields" onSubmit={send}>
          <Field label="Your name" name="name" autoComplete="name" required value={form.name} onChange={set} />
          <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required value={form.email} onChange={set} />
          <Field wide label="What’s it about?" name="inquiry_type" options={TOPICS} value={form.inquiry_type} onChange={set} />
          <Field wide label="Message" as="textarea" name="message" rows={5} required value={form.message} onChange={set} />
          {unsent
            ? <MailFallback subject={`Website message: ${topic}`} fields={{ name: form.name, email: form.email, message: form.message }} />
            : <div className="fields-end"><button type="submit" className="button red" disabled={busy}>{busy ? 'Sending' : 'Send message'}</button></div>}
        </form>
      </Part>
      <Part title="Other ways">
        <Facts items={[
          ['Email', <a className="plain-link" href={`mailto:${OFFICIAL_EMAIL}`}>{OFFICIAL_EMAIL}</a>],
          ['In person', <>Seminar Hall, 2nd floor, B Block, IIMT University, Meerut<p><a className="plain-link" href="/venue">See the map</a></p></>],
        ]} />
      </Part>
    </Page>
  );
};

export default Contact;
