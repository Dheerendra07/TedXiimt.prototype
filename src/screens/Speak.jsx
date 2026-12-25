import React, { useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { toast } from 'sonner';
import { Page, Part, Points } from '../ui/Page';
import { Agree, Field } from '../ui/Fields';
import MailFallback from '../ui/MailFallback';
import api, { isApiConfigured, isServerDown } from '../services/api';

const BLANK = {
  name: '', email: '', phone: '', bio: '', organization: '', designation: '', linkedin_or_website: '', past_speaking_video: '',
  talk_title: '', talk_abstract: '', topic_category: 'technology', duration_minutes: 18,
  rule_no_commercial_agenda: false, rule_no_political_religious: false, rule_evidence_based: false, rule_time_limit_strict: false,
  signature_name: '',
};
const TOPICS = [['technology', 'Technology and AI'], ['environment', 'Environment'], ['arts', 'Art and performance'], ['science', 'Science, health and space'], ['social', 'Society and social change'], ['business', 'Business and leadership']];
const RULES = [
  ['rule_no_commercial_agenda', 'Nothing to sell', 'I won’t promote my business, books, services or products from the stage.'],
  ['rule_no_political_religious', 'No campaigning', 'I won’t campaign for a party or preach a religion.'],
  ['rule_evidence_based', 'Claims I can back up', 'My facts rest on peer-reviewed evidence or established research. No pseudoscience.'],
  ['rule_time_limit_strict', '18 minutes, not one more', 'I’ll rehearse with the curators to stay inside the time limit.'],
];
const STEPS = ['About you', 'Your idea', 'The four rules', 'Release and sign'];

const Speak = () => {
  const [form, setForm] = useState(BLANK);
  const [step, setStep] = useState(0);
  const [state, setState] = useState('open');
  const [error, setError] = useState('');
  const top = useRef(null);
  const set = ({ target }) => {
    setError('');
    if (state === 'offline') setState('open');
    setForm((now) => ({ ...now, [target.name]: target.type === 'checkbox' ? target.checked : target.value }));
  };
  const field = (name) => ({ name, value: form[name], onChange: set });
  const go = (next) => {
    setError('');
    setState('open');
    setStep(next);
    if (top.current.getBoundingClientRect().top < 90) top.current.scrollIntoView({ block: 'start' });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (step === 2 && !RULES.every(([name]) => form[name])) { setError('Please agree to all four rules to go on.'); return; }
    if (step === 2 && !form.signature_name) setForm((now) => ({ ...now, signature_name: now.name }));
    if (step < 3) { go(step + 1); return; }
    setState('busy');
    try {
      await api.post('/api/speaker/apply/', { ...form, edition_year: 2025 });
      setState('sent');
    } catch (problem) {
      if (isServerDown(problem)) setState('offline');
      else { setState('open'); toast.error(problem.message); }
    }
  };

  return (
    <Page title="Speak on this stage" lede="One idea, 18 minutes at most. Tell us what yours is and why it matters now.">
      <Part title={state === 'sent' ? 'Thank you' : STEPS[step]} note={state === 'sent' ? undefined : `Step ${step + 1} of ${STEPS.length}`}>
        <div ref={top} className="step-top" />
        {state === 'sent' ? (
          <div className="tile" role="status">
            <h3>We have your idea</h3>
            <p>The curation team will read “{form.talk_title}” and write to you by email.</p>
            <div className="actions"><a className="button red" href="/talks">Watch the talks</a>{isApiConfigured && <a className="button tinted" href="/portal/speaker">Speaker portal</a>}</div>
          </div>
        ) : (
          <>
            <div className="steps" aria-hidden="true">{STEPS.map((name, i) => <i key={name} data-on={i <= step || undefined} />)}</div>
            <AnimatePresence mode="wait" initial={false}>
              <Motion.form key={step} className="fields" onSubmit={submit} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16, transition: { duration: 0.12 } }} transition={{ type: 'spring', visualDuration: 0.32, bounce: 0 }}>
                {step === 0 && <>
                  <Field label="Your name" autoComplete="name" required {...field('name')} />
                  <Field label="Email" type="email" autoComplete="email" required {...field('email')} />
                  <Field label="Where you work or study" autoComplete="organization" {...field('organization')} />
                  <Field label="Your role" autoComplete="organization-title" {...field('designation')} />
                  <Field wide label="A little about you" as="textarea" required hint="100 to 150 words on your work and what you’ve done." {...field('bio')} />
                  <Field wide label="A video of you speaking" type="url" placeholder="https://" {...field('past_speaking_video')} />
                </>}
                {step === 1 && <>
                  <Field label="Working title" required {...field('talk_title')} />
                  <Field label="Topic" options={TOPICS} {...field('topic_category')} />
                  <Field wide label="Your one idea" as="textarea" rows={6} required hint="What’s new about it, and why does it matter now?" {...field('talk_abstract')} />
                </>}
                {step === 2 && <div className="is-wide">
                  {RULES.map(([name, title, text]) => <Agree key={name} name={name} checked={form[name]} onChange={set} title={title}>{text}</Agree>)}
                </div>}
                {step === 3 && <>
                  <div className="is-wide"><Points items={[
                    'I grant TED Conferences LLC and TEDxIIMT University the perpetual, worldwide right to record, edit, translate and distribute my talk on YouTube, TED.com and associated streaming platforms.',
                    'My slides, images, audio and video are my own or used with permission.',
                  ]} /></div>
                  <Field wide label="Sign with your full legal name" required {...field('signature_name')} />
                </>}
                {error && <p className="field-error is-wide" role="alert">{error}</p>}
                {state === 'offline' && <MailFallback subject="Speaker application" fields={form} />}
                <div className="fields-end">
                  {step > 0 && <button type="button" className="button tinted" onClick={() => go(step - 1)}>Back</button>}
                  {state !== 'offline' && <button type="submit" className="button red" disabled={state === 'busy'}>{step < 3 ? 'Continue' : state === 'busy' ? 'Sending' : 'Send my idea'}</button>}
                </div>
              </Motion.form>
            </AnimatePresence>
          </>
        )}
      </Part>
    </Page>
  );
};

export default Speak;
