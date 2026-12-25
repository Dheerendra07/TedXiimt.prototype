import React, { useEffect, useState } from 'react';
import { Clapperboard, Ellipsis, House, Mic, Search } from 'lucide-react';
import { useRouter } from '../app/nav';
import { TEDxIIMTWordmark } from '../components/IIMTSignature';

const TABS = [
  { href: '/', label: 'Home', Icon: House },
  { href: '/talks', label: 'Talks', Icon: Mic },
  { href: '/pass', label: 'Pass' },
  { href: '/moments', label: 'Moments', Icon: Clapperboard },
  { href: '/more', label: 'More', Icon: Ellipsis },
];
const LINKS = [['/', 'Home'], ['/talks', 'Talks'], ['/moments', 'Moments'], ['/crew', 'Crew'], ['/more', 'More']];

export const Wordmark = (props) => <TEDxIIMTWordmark {...props} />;

export const TabBar = ({ active }) => (
  <nav className="tabbar" aria-label="Main" data-active={TABS.findIndex((tab) => tab.href === active)}>
    <i className="tab-lens" aria-hidden="true" />
    {TABS.map(({ href, label, Icon }) => (
      <a key={href} href={href} aria-current={active === href ? 'page' : undefined} aria-label={label} className={Icon ? 'tab' : 'tab tab-dot'}>
        {Icon ? <><Icon size={23} strokeWidth={active === href ? 2.5 : 2} aria-hidden="true" /><span>{label}</span></> : <i />}
      </a>
    ))}
  </nav>
);

export const TopBar = ({ onSearch, title }) => {
  const { currentPath } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 44);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

  return (
    <header className="topbar" data-scrolled={scrolled}>
      <div className="topnav">
        <a href="/" className="brand" aria-label="TEDxIIMT University, home"><Wordmark /></a>
        <span className="topbar-title" aria-hidden="true">{title}</span>
        <nav aria-label="Main">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} aria-current={currentPath === href ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
        <button type="button" className="round-button" onClick={onSearch} aria-label="Search"><Search size={20} strokeWidth={2.3} /></button>
        <a href="/pass" className="button red topnav-pass">Get your pass</a>
      </div>
    </header>
  );
};
