import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion as Motion, useDragControls, useMotionValue, useTransform } from 'framer-motion';
import { X } from 'lucide-react';

const SPRING = { type: 'spring', visualDuration: 0.42, bounce: 0.14 };

const Panel = ({ onClose, title, children, wide }) => {
  const controls = useDragControls();
  const y = useMotionValue(0);
  const dim = useTransform(y, [0, 420], [1, 0.25]);
  const panel = useRef(null);
  const titleId = useId();
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useEffect(() => {
    const before = document.activeElement;
    const app = document.getElementById('app-root');
    app?.setAttribute('inert', '');
    document.documentElement.classList.add('is-locked');
    const target = panel.current?.querySelector('[data-autofocus]') || panel.current;
    target?.focus({ preventScroll: true });
    const onKey = (event) => {
      if (event.key === 'Escape') { event.stopPropagation(); close.current(); }
      if (event.key !== 'Tab') return;
      const items = [...panel.current.querySelectorAll('a[href],button:not([disabled]),input,textarea,select')];
      if (!items.length) return;
      const edge = event.shiftKey ? items[0] : items.at(-1);
      if (document.activeElement === edge || !panel.current.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? items.at(-1) : items[0]).focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      app?.removeAttribute('inert');
      document.documentElement.classList.remove('is-locked');
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div className="sheet-layer">
      <Motion.div className="sheet-dim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }}>
        <Motion.div style={{ opacity: dim }} />
      </Motion.div>
      <Motion.section
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`sheet ${wide ? 'sheet-wide' : ''}`}
        style={{ y }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '105%', transition: { type: 'spring', visualDuration: 0.3, bounce: 0 } }}
        transition={SPRING}
        drag="y"
        dragControls={controls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.06, bottom: 1 }}
        onDragEnd={(_, info) => { if (info.offset.y > 130 || info.velocity.y > 650) onClose(); }}
      >
        <header className="sheet-head" onPointerDown={(event) => { if (!event.target.closest('button')) controls.start(event); }}>
          <span className="grabber" aria-hidden="true" />
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="round-button" onClick={onClose} aria-label="Close"><X size={20} strokeWidth={2.4} /></button>
        </header>
        <div className="sheet-body">{children}</div>
      </Motion.section>
    </div>
  );
};

/** iOS-style sheet: slides up, follows the finger down, closes on a flick, Escape or a tap outside. */
const Sheet = ({ open, ...props }) => createPortal(
  <AnimatePresence>{open && <Panel key="sheet" {...props} />}</AnimatePresence>,
  document.body,
);

export default Sheet;
