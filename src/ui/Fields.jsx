import React, { useId } from 'react';

/** One labelled input. Text, email, select and long answers all look and behave the same. */
export const Field = ({ label, as = 'input', wide, hint, options, className = '', ...input }) => {
  const id = useId();
  const Tag = options ? 'select' : as;
  return (
    <div className={`field ${wide ? 'is-wide' : ''} ${className}`}>
      <label htmlFor={id}>{label}{!input.required && !options && <small> (optional)</small>}</label>
      <Tag id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...input}>
        {options?.map((option) => { const [value, text] = Array.isArray(option) ? option : [option, option]; return <option key={value} value={value}>{text}</option>; })}
      </Tag>
      {hint && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
};

/** A switch with a title and an explanation. */
export const Agree = ({ title, children, ...input }) => (
  <label className="agree"><input type="checkbox" role="switch" {...input} /><span><strong>{title}</strong><span>{children}</span></span></label>
);
