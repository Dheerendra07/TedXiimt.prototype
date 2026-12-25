import React, { useState } from 'react';
import { Field } from './Fields';
import MailFallback from './MailFallback';
import api, { isServerDown } from '../services/api';

/** A short application made of plain fields. Goes to the server when there is one, and to email when there isn't. */
const ApplyForm = ({ kind, inquiryType, fields, submit, thanks }) => {
  const [form, setForm] = useState({});
  const [state, setState] = useState('open');
  const [problem, setProblem] = useState('');
  const set = (event) => { setState('open'); setForm((now) => ({ ...now, [event.target.name]: event.target.value })); };

  const send = async (event) => {
    event.preventDefault();
    setState('busy');
    try {
      await api.post('/api/services/contact/', {
        name: form.fullName || form.contactPerson,
        email: form.email,
        subject: `${kind} application`,
        message: fields.filter(({ name }) => form[name]).map(({ name, label }) => `${label}: ${form[name]}`).join('\n'),
        inquiry_type: inquiryType,
      });
      setState('sent');
    } catch (error) {
      setProblem(error.message);
      setState(isServerDown(error) ? 'offline' : 'error');
    }
  };

  if (state === 'sent') return <div className="tile" role="status"><h3>Got it</h3><p>{thanks}</p></div>;
  return (
    <form className="fields" onSubmit={send}>
      {fields.map(({ options, ...field }) => (
        <Field
          key={field.name}
          {...field}
          options={options && [['', 'Choose one'], ...options.map((option) => [option, option])]}
          label={options && !field.required ? `${field.label} (optional)` : field.label}
          value={form[field.name] || ''}
          onChange={set}
        />
      ))}
      {state === 'error' && <p className="field-error is-wide" role="alert">{problem || 'That didn’t send. Please try again.'}</p>}
      {state === 'offline'
        ? <MailFallback subject={`${kind} application`} fields={form} />
        : <div className="fields-end"><button type="submit" className="button red" disabled={state === 'busy'}>{state === 'busy' ? 'Sending' : submit}</button></div>}
    </form>
  );
};

export default ApplyForm;
