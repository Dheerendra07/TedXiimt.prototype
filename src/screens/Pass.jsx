import React, { useRef, useState } from 'react';
import { motion as Motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Share } from 'lucide-react';
import { toast } from 'sonner';
import Sheet from '../ui/Sheet';
import { Wordmark } from '../ui/Shell';
import { useEdition } from '../context/EditionContext';
import { editionPhase, formatDate } from '../app/edition';
import { buzz, useStored } from '../app/store';
import { isApiConfigured } from '../services/api';

const BREAKS = ['overthinking', 'the 9 to 5 plan', 'stage fright', 'the group chat', 'comparison', 'my comfort zone'];
const BLANK = { name: '', breaks: BREAKS[0], made: false };

const loadImage = (src) => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src; });

/** Draws the pass as a 1080 x 1440 picture that can be saved or shared. */
const drawPass = async ({ name, breaks }, qr) => {
  await Promise.all([document.fonts.load('900 100px "Archivo Variable"'), document.fonts.load('600 40px "Archivo Variable"')]);
  const canvas = Object.assign(document.createElement('canvas'), { width: 1080, height: 1440 });
  const c = canvas.getContext('2d');
  c.fillStyle = '#EB0028';
  c.fillRect(0, 0, 1080, 1440);
  c.save();
  c.beginPath();
  c.roundRect(70, 90, 940, 1260, 92);
  c.fillStyle = '#fff';
  c.fill();
  c.clip();
  c.fillStyle = '#EB0028';
  c.beginPath();
  c.arc(880, 1240, 230, 0, Math.PI * 2);
  c.fill();
  c.textBaseline = 'alphabetic';
  c.font = '900 62px "Archivo Variable"';
  c.letterSpacing = '-4px';
  c.fillText('TEDx', 130, 206);
  const w = c.measureText('TEDx').width;
  c.fillStyle = '#0a0a0b';
  c.fillText('IIMT', 136 + w, 206);
  c.letterSpacing = '0px';
  c.font = '600 36px "Archivo Variable"';
  c.fillStyle = '#5c5c63';
  c.textAlign = 'right';
  c.fillText('Fan pass', 950, 202);
  c.textAlign = 'left';
  c.fillStyle = '#0a0a0b';
  let y = 400;
  name.toUpperCase().split(/\s+/).slice(0, 3).forEach((word) => {
    let size = 176;
    do { c.font = `900 ${size}px "Archivo Variable"`; c.letterSpacing = `${-size * 0.045}px`; size -= 4; } while (c.measureText(word).width > 820 && size > 40);
    c.fillText(word, 126, y);
    y += Math.max(size * 0.88, 70);
  });
  c.letterSpacing = '0px';
  c.font = '600 44px "Archivo Variable"';
  c.fillText(`Here to break ${breaks}`, 130, y - 20);
  c.drawImage(await loadImage(qr.toDataURL()), 130, 960, 300, 300);
  c.restore();
  // Repainted outside the card's clip so its rounded edge leaves no pale hairline over the dot.
  c.fillStyle = '#EB0028';
  c.beginPath();
  c.arc(880, 1240, 230, 0, Math.PI * 2);
  c.fill();
  return new Promise((resolve) => { canvas.toBlob(resolve, 'image/png'); });
};

const Pass = () => {
  const [pass, setPass] = useStored('tedx-pass', BLANK);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(pass);
  const [stamp, setStamp] = useState(0);
  const { activeEdition } = useEdition();
  const next = editionPhase(activeEdition);
  const qr = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const soft = { stiffness: 180, damping: 16 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-13, 13]), soft);
  const rotateX = useSpring(useTransform(py, [0, 1], [11, -11]), soft);
  const shineX = useTransform(px, (v) => `${v * 100}%`);
  const shineY = useTransform(py, (v) => `${v * 100}%`);
  const shine = useMotionTemplate`radial-gradient(420px circle at ${shineX} ${shineY}, rgb(255 255 255 / .75), transparent 62%)`;

  const tilt = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width);
    py.set((event.clientY - box.top) / box.height);
  };
  const rest = () => { px.set(0.5); py.set(0.5); };
  const save = (event) => {
    event.preventDefault();
    const name = draft.name.trim().replace(/\s+/g, ' ');
    if (!name) return;
    setPass({ ...draft, name, made: true });
    setEditing(false);
    window.setTimeout(() => { setStamp((n) => n + 1); buzz([14, 50, 24]); }, 260);
  };
  const exportPass = async (mode) => {
    try {
      const blob = await drawPass(pass, qr.current);
      const file = new File([blob], 'tedxiimt-pass.png', { type: 'image/png' });
      if (mode === 'share' && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'My TEDxIIMT pass' }); return; }
      const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name });
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 4000);
      toast(mode === 'share' ? 'Image saved. Share it from your photos.' : 'Pass saved');
    } catch (error) {
      if (error.name !== 'AbortError') toast('Could not make the image. Try again.');
    }
  };

  const words = (pass.made ? pass.name : 'Your name').split(' ').slice(0, 3);
  const longest = Math.max(...words.map((w) => w.length));

  return (
    <main id="main-content" className="pass-screen">
      <h1 className="large-title">Your pass</h1>
      <div className="pass-layout">
        <div className="pass-stage" onPointerMove={tilt} onPointerLeave={rest} onPointerUp={rest}>
          <Motion.div key={stamp} className="pass-card" style={{ rotateX, rotateY }} initial={stamp ? { scale: 1.16, rotateZ: -5 } : { scale: 0.86, opacity: 0, rotateZ: 9 }} animate={{ scale: 1, opacity: 1, rotateZ: 1.5 }} transition={{ type: 'spring', visualDuration: 0.5, bounce: 0.36 }}>
            <div className="pass-top"><Wordmark /><span>Fan pass</span></div>
            <p className={`pass-name ${pass.made ? '' : 'is-blank'}`} style={{ '--chars': Math.max(longest, 5) }}>{words.map((w, i) => <span key={`${w}${i}`}>{w}</span>)}</p>
            <p className="pass-breaks">Here to break {pass.breaks}</p>
            <div className="pass-qr"><QRCodeCanvas ref={qr} value={`${window.location.origin}/talks`} size={300} marginSize={0} bgColor="#ffffff" fgColor="#0a0a0b" /></div>
            <i className="pass-dot" aria-hidden="true" />
            <Motion.i className="pass-shine" style={{ background: shine }} aria-hidden="true" />
          </Motion.div>
        </div>
        <div className="pass-side">
          {pass.made ? (
            <>
              <div className="actions">
                <button type="button" className="button white" onClick={() => exportPass('save')}><Download size={19} /> Save image</button>
                <button type="button" className="button glassy" onClick={() => exportPass('share')}><Share size={19} /> Share</button>
              </div>
              <button type="button" className="text-button" onClick={() => { setDraft(pass); setEditing(true); }}>Change it</button>
            </>
          ) : <button type="button" className="button white" onClick={() => { setDraft(pass); setEditing(true); }}>Put your name on it</button>}
          <p className="pass-note">
            {next.phase === 'upcoming' ? <>This is a fan pass, not an entry ticket. <a href={isApiConfigured ? '/register' : '/attendee-form'}>Register for {formatDate(next.start)}</a>.</> : 'This is a fan pass, not an entry ticket. Tickets open once the next date is out.'}
          </p>
        </div>
      </div>
      <Sheet open={editing} onClose={() => setEditing(false)} title="Your pass">
        <form className="form" onSubmit={save}>
          <label htmlFor="pass-name">Name on the pass</label>
          <input id="pass-name" data-autofocus value={draft.name} maxLength={32} autoComplete="name" onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Aanya Verma" />
          <fieldset>
            <legend>Here to break</legend>
            <div className="chips chips-wrap">
              {BREAKS.map((b) => <button type="button" key={b} aria-pressed={draft.breaks === b} onClick={() => setDraft({ ...draft, breaks: b })}>{b}</button>)}
            </div>
          </fieldset>
          <p className="form-hint">Saved on this device only.</p>
          <button type="submit" className="button red" disabled={!draft.name.trim()}>Make my pass</button>
        </form>
      </Sheet>
    </main>
  );
};

export default Pass;
