import React from 'react';
import { Archive, BookOpen, ChevronRight, CircleHelp, Handshake, Images, Info, LogIn, LogOut, Mail, MapPin, Mic, PersonStanding, Scale, SunMoon, UserRound, Users } from 'lucide-react';
import Segmented from '../ui/Segmented';
import Footer from '../ui/Footer';
import { useAuth } from '../context/AuthContext';
import { setThemeChoice, useThemeChoice } from '../app/theme';
import { CREW } from '../data/crew';
import { isApiConfigured } from '../services/api';

const GROUPS = [
  [['/crew', 'The crew', Users, CREW.length], ['/about', 'What is TEDx?', Info], ['/venue', 'Venue and directions', MapPin], ['/gallery', 'Photos', Images], ...(isApiConfigured ? [['/stories', 'Stories', BookOpen]] : []), ['/library', 'Past editions', Archive]],
  [['/speaker-apply', 'Speak on this stage', Mic], ['/partners', 'Partner with us', Handshake], ['/contact', 'Contact the team', Mail]],
  [['/faq', 'Questions', CircleHelp], ['/accessibility', 'Accessibility', PersonStanding], ['/code-of-conduct', 'Code of conduct', Scale]],
];

const More = () => {
  const theme = useThemeChoice();
  const { user, logout } = useAuth();
  return (
    <main id="main-content" className="screen screen-narrow">
      <h1 className="large-title">More</h1>
      <div className="group">
        <div className="row row-control">
          <SunMoon size={22} aria-hidden="true" /><span>Appearance</span>
          <Segmented label="Appearance" value={theme} onChange={setThemeChoice} options={[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]} />
        </div>
      </div>
      {GROUPS.map((group) => (
        <div className="group" key={group[0][0]}>
          {group.map(([href, label, Icon, value]) => (
            <a className="row" href={href} key={href}>{React.createElement(Icon, { size: 22, 'aria-hidden': true })}<span>{label}</span>{value && <small>{value}</small>}<ChevronRight size={18} aria-hidden="true" /></a>
          ))}
        </div>
      ))}
      {isApiConfigured && <div className="group">
        {user ? (
          <>
            <a className="row" href={`/portal/${user.role || 'attendee'}`}><UserRound size={22} aria-hidden="true" /><span>{user.name || 'Your portal'}</span><small>{user.role}</small><ChevronRight size={18} aria-hidden="true" /></a>
            <button type="button" className="row row-danger" onClick={logout}><LogOut size={22} aria-hidden="true" /><span>Sign out</span></button>
          </>
        ) : <a className="row" href="/login"><LogIn size={22} aria-hidden="true" /><span>Sign in</span><ChevronRight size={18} aria-hidden="true" /></a>}
      </div>}
      <Footer />
    </main>
  );
};

export default More;
