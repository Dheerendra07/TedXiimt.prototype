import React from 'react';
import { Archive, BookOpen, ChevronRight, CircleHelp, Handshake, Images, Info, LogIn, LogOut, Mail, MapPin, Mic, PersonStanding, Scale, SunMoon, UserRound, Users } from 'lucide-react';
import { Page, Part } from '../ui/Page';
import Segmented from '../ui/Segmented';
import { useAuth } from '../context/AuthContext';
import { setThemeChoice, useThemeChoice } from '../app/theme';
import { CREW } from '../data/crew';
import { isApiConfigured } from '../services/api';

const GROUPS = [
  ['The event', [['/crew', 'The crew', Users, CREW.length], ['/about', 'What is TEDx?', Info], ['/venue', 'Venue and directions', MapPin], ['/gallery', 'Photos', Images], ...(isApiConfigured ? [['/stories', 'Stories', BookOpen]] : []), ['/library', 'Past editions', Archive]]],
  ['Take part', [['/speaker-apply', 'Speak on this stage', Mic], ['/partners', 'Partner with us', Handshake], ['/contact', 'Contact the team', Mail]]],
  ['Help', [['/faq', 'Questions', CircleHelp], ['/accessibility', 'Accessibility', PersonStanding], ['/code-of-conduct', 'Code of conduct', Scale]]],
];

const More = () => {
  const theme = useThemeChoice();
  const { user, logout } = useAuth();
  return (
    <Page title="More">
      <Part title="Appearance">
      <div className="group">
        <div className="row row-control">
          <SunMoon size={22} aria-hidden="true" /><span>Theme</span>
          <Segmented label="Appearance" value={theme} onChange={setThemeChoice} options={[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]} />
        </div>
      </div>
      </Part>
      {GROUPS.map(([title, group]) => (
        <Part key={title} title={title}><div className="group">
          {group.map(([href, label, Icon, value]) => (
            <a className="row" href={href} key={href}>{React.createElement(Icon, { size: 22, 'aria-hidden': true })}<span>{label}</span>{value && <small>{value}</small>}<ChevronRight size={18} aria-hidden="true" /></a>
          ))}
        </div></Part>
      ))}
      {isApiConfigured && <Part title="Your account"><div className="group">
        {user ? (
          <>
            <a className="row" href={`/portal/${user.role || 'attendee'}`}><UserRound size={22} aria-hidden="true" /><span>{user.name || 'Your portal'}</span><small>{user.role}</small><ChevronRight size={18} aria-hidden="true" /></a>
            <button type="button" className="row row-danger" onClick={logout}><LogOut size={22} aria-hidden="true" /><span>Sign out</span></button>
          </>
        ) : <a className="row" href="/login"><LogIn size={22} aria-hidden="true" /><span>Sign in</span><ChevronRight size={18} aria-hidden="true" /></a>}
      </div></Part>}
    </Page>
  );
};

export default More;
