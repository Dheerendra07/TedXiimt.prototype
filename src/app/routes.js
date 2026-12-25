import { getArchiveEdition } from '../data/archiveData';
import { isApiConfigured } from '../services/api';

const home = { load: () => import('../screens/Home'), title: 'TEDxIIMT University | Break the Flow', description: 'Watch the talks from TEDxIIMT University, meet the crew and make your own pass. Meerut, India.', tab: '/' };
const talks = { load: () => import('../screens/Talks'), title: 'Talks | TEDxIIMT University', description: 'Every talk from TEDxIIMT University 2025: Break the Flow. Search, save and pick up where you left off.', tab: '/talks', name: 'Talks' };
const crew = { load: () => import('../screens/Crew'), title: 'The crew | TEDxIIMT University', description: 'The people who organised TEDxIIMT University.', tab: '/more', name: 'The crew' };
const questions = { load: () => import('../screens/Questions'), title: 'Questions | TEDxIIMT University', description: 'The next date, the venue, the talks and your pass.', tab: '/more', name: 'Questions' };

// `load` pages in src/screens use the new design. Everything marked by legacy() keeps its own
// layout and picks up the new colours, type and corners from src/styles/legacy.css.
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
};

const pages = {  '/about': {
    load: () => import('../pages/AboutPage'),
    title: 'About TEDx | TEDxIIMT University',
    description: 'Our mission, vision, and TED philosophy at IIMT University.'
  },
  '/schedule': {
    load: () => import('../pages/SchedulePage'),
    title: 'Schedule & Run of Show | TEDxIIMT University',
    description: 'Full event agenda, technical cue sheet, and session timeline.',
    requiredRole: 'admin',
  },
  '/library': {
    load: () => import('../pages/LibraryPage'),
    title: 'Archive Library | TEDxIIMT University',
    description: 'Explore historical event editions (2025, 2024, 2023) and talk recordings.'
  },
  '/register': {
    load: () => import('../pages/RegisterPage'),
    title: 'Register & Get Ticket | TEDxIIMT University',
    description: 'Reserve your delegate seat for TEDxIIMT University 2025.'
  },
  '/tickets': {
    load: () => import('../pages/AttendeeForm'),
    title: 'Register & Get Ticket | TEDxIIMT University',
    description: 'Reserve your delegate seat for TEDxIIMT University 2025.'
  },
  '/join-us/attendee': {
    load: () => import('../pages/AttendeeForm'),
    title: 'Register & Get Ticket | TEDxIIMT University',
    description: 'Reserve your delegate seat for TEDxIIMT University 2025.'
  },
  '/attendee-form': {
    load: () => import('../pages/AttendeeForm'),
    title: 'Attendee Registration | TEDxIIMT University',
    description: 'Register to attend TEDxIIMT University and be part of the experience.'
  },
  '/join-us/sponsor': {
    load: () => import('../pages/SponsorForm'),
    title: 'Sponsorship Application | TEDxIIMT University',
    description: 'Partner with TEDxIIMT University and support ideas worth spreading.'
  },
  '/sponsor-form': {
    load: () => import('../pages/SponsorForm'),
    title: 'Sponsorship Application | TEDxIIMT University',
    description: 'Partner with TEDxIIMT University and support ideas worth spreading.'
  },
  '/speaker-apply': {
    load: () => import('../pages/SpeakerApplyPage'),
    title: 'Apply to Speak | TEDxIIMT University',
    description: 'Submit your talk proposal for TEDxIIMT University.'
  },
  '/join-us/speaker': {
    load: () => import('../pages/SpeakerApplyPage'),
    title: 'Apply to Speak | TEDxIIMT University',
    description: 'Submit your talk proposal for TEDxIIMT University.'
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
  '/code-of-conduct': {
    load: () => import('../pages/CodeOfConductPage'),
    title: 'Code of Conduct | TEDxIIMT University',
    description: 'Official Code of Conduct, expected behaviors, and safety standards.'
  },
  '/conduct': {
    load: () => import('../pages/CodeOfConductPage'),
    title: 'Code of Conduct | TEDxIIMT University',
    description: 'Official Code of Conduct, expected behaviors, and safety standards.'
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
  '/venue': {
    load: () => import('../pages/VenuePage'),
    title: 'Venue & Directions | TEDxIIMT University',
    description: 'Campus map and directions to Seminar Hall 2nd Floor B Block, IIMT Meerut.'
  },
  '/what-to-expect': {
    load: () => import('../pages/WhatToExpectPage'),
    title: 'What to Expect | TEDxIIMT University',
    description: 'Complete guide to the TEDxIIMT University experience.'
  },
  '/accessibility': {
    load: () => import('../pages/AccessibilityPage'),
    title: 'Accessibility & Inclusion | TEDxIIMT University',
    description: 'Accessibility accommodations and campus support.'
  },
  '/sponsors': {
    load: () => import('../pages/SponsorsPage'),
    title: 'Sponsors & Partners | TEDxIIMT University',
    description: 'Generous partners and vision sponsors.'
  },
  '/partners': {
    load: () => import('../pages/SponsorsPage'),
    title: 'Sponsors & Partners | TEDxIIMT University',
    description: 'Generous partners and vision sponsors.'
  },
  '/contact': {
    load: () => import('../pages/ContactPage'),
    title: 'Contact Us | TEDxIIMT University',
    description: 'Get in touch with the organizing licensee and team.'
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
    return legacy({ load: () => import('../pages/ArchiveEditionPage'), title: `${edition.year} edition | TEDxIIMT University`, description: edition.description });
  }
  if (path.startsWith('/blog/') || path.startsWith('/stories/')) {
    return legacy({ load: () => import('../pages/BlogPost'), title: 'Story | TEDxIIMT University', description: 'Read the latest stories and insights from TEDxIIMT University.' });
  }
  return NOT_FOUND;
};
