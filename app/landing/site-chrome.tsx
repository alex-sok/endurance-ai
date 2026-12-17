/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight } from 'lucide-react';
import { MobileNavigation } from './mobile-navigation';

export const callUrl = 'https://calendar.notion.so/meet/alexsok/endurance-intro';

type SitePage = 'home' | 'about' | 'use-cases' | 'technical' | 'values';
type ChromeProps = { about?: boolean; current?: SitePage };
const pagePaths = { home: '/', about: '/about', 'use-cases': '/brain-os/use-cases', technical: '/brain-os/technical', values: '/values' };

export function SiteHeader({ about = false, current = about ? 'about' : 'home' }: ChromeProps) {
  const home = current === 'home' ? '' : '/';
  const links = [
    { href: `${home}#brain`, label: 'Brain OS' },
    { href: '/brain-os/use-cases', label: 'Case studies' },
    { href: '/brain-os/technical', label: 'Technical' },
    { href: `${home}#work`, label: 'Who we serve' },
    { href: `${home}#belief`, label: 'Our mission' },
    { href: `${home}#trust`, label: 'Trust' },
    { href: '/about', label: 'About us' },
  ];
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header id="top" className="site-header">
      <div className="header-inner wrap">
        <a className="wordmark" href={current === 'home' ? '#top' : '/'} aria-label="Endurance AI Labs home"><img src="/endurance-logo-white.png" alt="Endurance" width="1370" height="238" /></a>
        <nav className="header-nav" aria-label="Main navigation">
          {links.map(link => <a key={link.label} href={link.href} aria-current={link.href === pagePaths[current] ? 'page' : undefined}>{link.label}</a>)}
        </nav>
        <MobileNavigation links={links} currentPath={pagePaths[current]} />
        <a className="nav-cta" href={callUrl} target="_blank" rel="noreferrer">Let’s talk <ArrowUpRight size={15} /></a>
      </div>
    </header>
  </>;
}

export function SiteFooter({ about = false, current = about ? 'about' : 'home' }: ChromeProps) {
  return <footer className="site-footer">
    <div className="footer-top wrap"><a className="wordmark" href={current === 'home' ? '#top' : '/'} aria-label="Endurance AI Labs home"><img src="/endurance-logo-white.png" alt="Endurance" width="1370" height="238" /></a><p>A research and engineering team in San Francisco.<br />We sit in the operation, find the burden, and build in steps.</p><a href="mailto:hello@endurancelabs.ai">Say hello <ArrowUpRight size={16} /></a></div>
    <div className="footer-bottom wrap"><span>© 2026 ENDURANCE AI LABS</span><div className="footer-page-links"><a href="/brain-os">Brain OS console</a><a href="/brain-os/use-cases" aria-current={current === 'use-cases' ? 'page' : undefined}>Case studies</a><a href="/brain-os/technical" aria-current={current === 'technical' ? 'page' : undefined}>Technical</a><a href="/brain-os#golf-courses">Golf Courses</a><a href="/about" aria-current={current === 'about' ? 'page' : undefined}>About us</a><a href="https://www.linkedin.com/company/endurance-ai-labs" target="_blank" rel="noreferrer">LinkedIn</a></div><a href="#top">Back to top ↑</a></div>
  </footer>;
}
