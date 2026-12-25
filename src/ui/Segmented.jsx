import React, { useId } from 'react';
import { motion as Motion } from 'framer-motion';

const Segmented = ({ label, options, value, onChange }) => {
  const id = useId();
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button type="button" key={key} aria-pressed={value === key} onClick={(event) => onChange(key, event)}>
          {value === key && <Motion.i layoutId={id} transition={{ type: 'spring', visualDuration: 0.3, bounce: 0.16 }} />}
          <span>{text}</span>
        </button>
      ))}
    </div>
  );
};

export default Segmented;
