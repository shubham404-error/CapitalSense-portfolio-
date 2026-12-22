'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from './theme-toggle';
import { AccountControl } from './account-control';

const links = [
  ['/products', 'Products'],
  ['/insights', 'Learn'],
  ['/research', 'Our approach'],
  ['/services', 'Investor services'],
  ['/about', 'About'],
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const mobileNavigation = useRef<HTMLElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 800) setOpen(false);
    };
    mobileNavigation.current?.querySelector<HTMLElement>('a')?.focus();
    document.body.classList.add('menu-open');
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.classList.remove('menu-open');
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link href="/" className="wordmark" aria-label="CapitalSense home">
          <span>Capital</span><b>Sense</b><i>.</i>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <AccountControl />
          <Link className="nav-cta" href="/products">Explore products</Link>
          <button
            ref={menuButton}
            className="mobile-menu icon-button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <nav ref={mobileNavigation} id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined}>{label}</Link>
          ))}
          <Link className="mobile-whatsapp" href="/products">Explore products</Link>
        </nav>
      )}
    </header>
  );
}
