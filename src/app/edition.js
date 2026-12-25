const DAY = 86400000;

/** Works out where we are in the life of an edition, so the page never sells tickets to a past event. */
export const editionPhase = (edition, now = new Date()) => {
  const start = edition?.date ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(edition.date) ? `${edition.date}T09:00:00+05:30` : edition.date) : null;
  if (!start || Number.isNaN(start.getTime())) return { phase: 'unknown', start: null };
  const gap = start - now;
  if (gap > 0) return { phase: 'upcoming', start, days: Math.floor(gap / DAY), hours: Math.floor((gap % DAY) / 3600000), minutes: Math.floor((gap % 3600000) / 60000) };
  if (gap > -10 * 3600000) return { phase: 'live', start };
  return { phase: 'past', start };
};

export const formatDate = (date, options = { day: 'numeric', month: 'short', year: 'numeric' }) => (
  date ? new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...options }).format(date) : ''
);
