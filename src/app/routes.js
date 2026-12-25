import { getArchiveEdition } from '../data/archiveData';
import { isApiConfigured } from '../services/api';

const home = { load: () => import('../screens/Home'), title: 'TEDxIIMT University | Break the Flow', description: 'Watch the talks from TEDxIIMT University, meet the crew and make your own pass. Meerut, India.', tab: '/' };
const talks = { load: () => import('../screens/Talks'), title: 'Talks | TEDxIIMT University', description: 'Every talk from TEDxIIMT University 2025: Break the Flow. Search, save and pick up where you left off.', tab: '/talks', name: 'Talks' };
const crew = { load: () => import('../screens/Crew'), title: 'The crew | TEDxIIMT University', description: 'The people who organised TEDxIIMT University.', tab: '/more', name: 'The crew' };
const questions = { load: () => import('../screens/Questions'), title: 'Questions | TEDxIIMT University', description: 'The next date, the venue, the talks and your pass.', tab: '/more', name: 'Questions' };
const more = (load, name, description) => ({ load, title: `${name} | TEDxIIMT University`, description, tab: '/more', name });
const about = more(() => import('../screens/About'), 'What is TEDx?', 'What TEDx is, what TED is, and what TEDxIIMT University is about.');
const venue = more(() => import('../screens/Venue'), 'Venue', 'Seminar Hall, 2nd floor, B Block, IIMT University, Meerut. Map, address and how to get here.');
const expect = more(() => import('../screens/Expect'), 'The day', 'How a day at TEDxIIMT University runs, and what to bring.');
const access = more(() => import('../screens/Access'), 'Accessibility', 'Support at the venue, and how to ask for what you need.');
const conduct = more(() => import('../screens/Conduct'), 'Code of conduct', 'What we expect from everyone, and how to report a problem.');
const partners = more(() => import('../screens/Partners'), 'Partners', 'The partners behind TEDxIIMT University, and how to join them.');
const partnerForm = more(() => import('../screens/PartnerForm'), 'Become a partner', 'Apply to partner with TEDxIIMT University.');
const contact = more(() => import('../screens/Contact'), 'Contact', 'Write to the team behind TEDxIIMT University.');
const speak = more(() => import('../screens/Speak'), 'Speak', 'Send your idea for a talk at TEDxIIMT University.');
const attend = more(() => import('../screens/Attend'), 'Register', 'Leave your details for the next TEDxIIMT University.');
const editions = more(() => import('../screens/Editions'), 'Past editions', 'Every edition of TEDxIIMT University, with its talks, photos and people.');

// Pages in src/screens share one design. Everything marked by legacy() needs the backend, keeps its own
// layout and picks up the colours, type and corners from src/styles/legacy.css.
const screens = {
  '/': home,
  '/home': home,
  '/talks': talks,
  '/speakers': talks,
  '/moments': { load: () => import('../screens/Moments'), title: 'Moments | TEDxIIMT University', description: 'Short clips from the day of TEDxIIMT University.', tab: '/moments', bare: true, dark: true },
  '/pass': { load: () => import('../screens/Pass'), title: 'Your pass | TEDxIIMT University', description: 'Make your own TEDxIIMT fan pass.', tab: '/pass', bare: true, dark: true },
  '/crew': crew,
  '/team': crew,
  '/gallery': { load: () => import('../screens/Photos'), title: 'Photos | TEDxIIMT University', description: 'Photos from TEDxIIMT University 2025.', tab: '/more', name: 'Photos' },
  '/faq': questions,
  '/faqs': questions,
  '/more': { load: () => import('../screens/More'), title: 'More | TEDxIIMT University', description: 'About, venue, partners, questions and settings.', tab: '/more', name: 'More' },
  '/about': about,
  '/venue': venue,
  '/what-to-expect': expect,
  '/accessibility': access,
  '/code-of-conduct': conduct,
  '/conduct': conduct,
  '/partners': partners,
  '/sponsors': partners,
  '/sponsor-form': partnerForm,
  '/join-us/sponsor': partnerForm,
  '/contact': contact,
  '/speaker-apply': speak,
  '/join-us/speaker': speak,
  '/attendee-form': attend,
  '/tickets': attend,
  '/join-us/attendee': attend,
  '/library': editions,
};

const pages = {
  '/schedule': {
    load: () => import('../pages/SchedulePage'),
    title: 'Schedule & Run of Show | TEDxIIMT University',
    description: 'Full event agenda, technical cue sheet, and session timeline.',
    requiredRole: 'admin',
  },
  '/register': {
    load: () => import('../pages/RegisterPage'),
    title: 'Register & Get Ticket | TEDxIIMT University',
    description: 'Reserve your delegate seat for TEDxIIMT University 2025.'
  },
  '/login': {
    load: () => import('../pages/LoginPage'),
    title: 'Member Login | TEDxIIMT University',
    description: 'Sign in to access your role-based portal.'
  },
  '/signin': {
    load: () => import('../pages/LoginPage'),
    title: 'Member Login | TEDxIIMT University',
    description: 'Sign in to access your role-based portal.'
  },
  // Portals
  '/portal/admin': {
    load: () => import('../pages/portals/AdminPortal'),
    title: 'Organizer Command Center | TEDxIIMT University',
    description: 'Admin ERP, gate check-in, budget tracking, and report generator.',
    requiredRole: 'admin',
  },
  '/portal/lead': {
    load: () => import('../pages/portals/LeadPortal'),
    title: 'Domain Lead Hub | TEDxIIMT University',
    description: 'Task delegation Kanban and resource requisition manager.',
    requiredRole: 'lead',
  },
  '/portal/volunteer': {
    load: () => import('../pages/portals/VolunteerPortal'),
    title: 'Volunteer Task Center | TEDxIIMT University',
    description: 'Assigned task deliverables and gate QR scanner.',
    requiredRole: 'volunteer',
  },
  '/portal/speaker': {
    load: () => import('../pages/portals/SpeakerPortal'),
    title: 'Speaker Preparation Portal | TEDxIIMT University',
    description: 'Slide deck uploader and TEDx Release Agreement signing.',
    requiredRole: 'speaker',
  },
  '/portal/attendee': {
    load: () => import('../pages/portals/AttendeePortal'),
    title: 'Delegate Pass & Portal | TEDxIIMT University',
    description: 'Your official cryptographic HMAC QR Ticket and meal preferences.',
    requiredRole: 'attendee',
  },
  // Other Pages
  '/blog': {
    load: () => import('../pages/BlogPage'),
    title: 'Editorial & Stories | TEDxIIMT University',
    description: 'Ideas, insights, and stories from TEDxIIMT University.'
  },
  '/blogs': {
    load: () => import('../pages/BlogPage'),
    title: 'Editorial & Stories | TEDxIIMT University',
    description: 'Ideas, insights, and stories from TEDxIIMT University.'
  },
  '/stories': {
    load: () => import('../pages/BlogPage'),
    title: 'Editorial & Stories | TEDxIIMT University',
    description: 'Ideas, insights, and stories from TEDxIIMT University.'
  },
};

const legacy = (route) => ({ ...route, tab: '/more', legacy: true, name: route.title.split('|')[0].trim() });

export const NOT_FOUND = { load: () => import('../screens/NotFound'), title: 'Page not found | TEDxIIMT University', description: 'The page you are looking for could not be found.', tab: '', name: '' };

// These pages have nothing to show until a backend is connected.
const NEEDS_BACKEND = /^\/(login|signin|register|blogs?|stories)(\/|$)/;
const notOpen = { load: () => import('../screens/NotOpen'), title: 'Not open yet | TEDxIIMT University', description: 'This part of the site is not open yet.', tab: '/more', name: '' };

export const findRoute = (path) => {
  if (!isApiConfigured && NEEDS_BACKEND.test(path)) return notOpen;
  if (screens[path]) return screens[path];
  if (pages[path]) return legacy(pages[path]);
  if (path.startsWith('/archive/')) {
    const edition = getArchiveEdition(path.split('/')[2]);
    return more(() => import('../screens/Edition'), `${edition.year} edition`, edition.description);
  }
  if (path.startsWith('/blog/') || path.startsWith('/stories/')) {
    return legacy({ load: () => import('../pages/BlogPost'), title: 'Story | TEDxIIMT University', description: 'Read the latest stories and insights from TEDxIIMT University.' });
  }
  return NOT_FOUND;
};
