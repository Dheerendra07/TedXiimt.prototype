// Titles, lengths and stage photos come from the official TEDx Talks uploads on YouTube.
// `centre` is where the speaker stands across the 1280 pixel wide stage frame.
export const TALKS = [
  { slug: 'miriam', centre: 1060, name: 'Miriam Chandy Menacherry', role: 'Documentary filmmaker, Filament Pictures', title: 'Lens of Courage: Motherhood, Media & Impact', video: 'mDIABcheXWU', seconds: 1041, tone: '115 72 82', tags: 'film documentary media motherhood courage women story' },
  { slug: 'siddharth', centre: 965, name: 'Siddharth Sagar', role: 'Comedian, writer and actor', title: 'Spirituality: the key to mental health and addiction', video: 'xWcK47YR5eY', seconds: 1103, tone: '128 94 99', tags: 'comedy mental health addiction spirituality' },
  { slug: 'alka', centre: 755, name: 'Alka Tomar', role: 'Arjuna Award-winning wrestler', title: 'How sports taught me to fight social norms', video: 'IolmCyCyJC4', seconds: 1164, tone: '108 74 85', tags: 'sport wrestling women society norms' },
  { slug: 'yogesh', centre: 665, name: 'Yogesh Mohan Ji Gupta', role: 'Chancellor, IIMT University', title: 'Karma, courage & culture that built my path', video: 'ETpGF7rc7FU', seconds: 1392, tone: '136 96 108', tags: 'education leadership culture karma' },
  { slug: 'piyush', centre: 905, name: 'Piyush Sharma', role: 'Educator and creator, Tricky Man', title: 'The five-step mantra to discover your true career path', video: '9-V6IQCrk7o', seconds: 875, tone: '104 70 79', tags: 'career students coding youtube jobs' },
  { slug: 'sparsh', centre: 825, name: 'Sparsh Agarwal', role: 'Co-founder and CEO, AP Mobility India', title: 'Readiness follows action', video: 'F7-FhK5bsFk', seconds: 553, tone: '147 110 113', tags: 'startup mobility founder business action' },
  { slug: 'nishtha', centre: 830, name: 'Nishtha Mishra', role: 'Founder, Firstshot Technologies', title: 'Redefining women entrepreneurship in the age of AI', video: 'qwjKyLO9PoY', seconds: 415, tone: '84 62 66', tags: 'ai women startup entrepreneurship marketing' },
].map((talk) => ({
  ...talk,
  minutes: Math.round(talk.seconds / 60),
  photo: `/img/talk-${talk.slug}.webp`,
  tall: `/img/talk-${talk.slug}-tall.webp`,
}));

export const findTalk = (slug) => TALKS.find((talk) => talk.slug === slug) || null;

export const MOMENTS = [
  { id: 'crew', src: '/3.mp4', poster: '/img/reel-3.webp', wide: true, caption: 'The whole crew, finally in one frame' },
  { id: 'ideas', src: '/1.mp4', poster: '/img/reel-1.webp', caption: 'Ideas worth spreading, live on stage' },
  { id: 'room', src: '/2.mp4', poster: '/img/reel-2.webp', caption: 'A room full of curiosity' },
  { id: 'steps', src: '/4.mp4', poster: '/img/reel-4.webp', wide: true, caption: 'The people behind the red letters' },
];

export const PHOTOS = [
  { src: '/img/reel-3.webp', caption: 'The whole crew with the red letters' },
  ...['miriam', 'day-opening', 'alka', 'siddharth', 'yogesh', 'day-audience', 'piyush', 'reel-4', 'sparsh', 'nishtha', 'day-community'].map((key) => {
    const talk = findTalk(key);
    if (talk) return { src: talk.photo, caption: `${talk.name} on stage` };
    return {
      'day-opening': { src: '/img/day-opening.webp', tall: true, caption: 'Cutting the ribbon' },
      'day-audience': { src: '/img/day-audience.webp', tall: true, caption: 'On stage, and the room listening' },
      'day-community': { src: '/img/day-community.webp', tall: true, caption: 'The team, and the first line on the idea wall' },
      'reel-4': { src: '/img/reel-4.webp', caption: 'The crew on the campus steps' },
    }[key];
  }),
];
