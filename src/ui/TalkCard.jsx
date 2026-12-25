import React from 'react';
import { Bookmark, Play } from 'lucide-react';
import { usePlayer } from './playerContext';
import { buzz, useSavedTalks, useStored } from '../app/store';

const NONE = {};

const TalkCard = ({ talk, eager }) => {
  const { open } = usePlayer();
  const { saved, toggle } = useSavedTalks();
  const [progress] = useStored('tedx-progress', NONE);
  const done = (progress[talk.slug] || 0) / talk.seconds;
  const isSaved = saved.includes(talk.slug);
  return (
    <article className="talk">
      <button type="button" className="talk-open" onClick={(event) => open(talk, event.currentTarget)} aria-label={`Watch ${talk.title}, by ${talk.name}, ${talk.minutes} minutes`}>
        <img src={talk.tall} alt="" width="576" height="720" loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
        <span className="talk-time"><Play size={11} fill="currentColor" strokeWidth={0} /> {done > 0.02 ? `${Math.max(1, Math.round((talk.seconds * (1 - done)) / 60))} min left` : `${talk.minutes} min`}</span>
        <span className="talk-copy"><span>{talk.name}</span><strong>{talk.title}</strong></span>
        {done > 0.02 && <i className="talk-progress" style={{ transform: `scaleX(${done})` }} />}
      </button>
      <button type="button" className="talk-save" aria-pressed={isSaved} aria-label={isSaved ? `Remove ${talk.title} from saved` : `Save ${talk.title}`} onClick={() => { buzz(); toggle(talk.slug); }}>
        <Bookmark size={18} strokeWidth={2.3} fill={isSaved ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
};

export default TalkCard;
