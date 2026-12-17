'use client';

import { missionLinks } from './navigation';

const links = [...missionLinks, ['Registration', '/register']] as const;
export function MobileNav() {
  return <details className="mobile-nav" onKeyDown={event => {
    if (event.key === 'Escape' && event.currentTarget.open) {
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary')?.focus();
    }
  }}>
    <summary aria-label="Navigation menu">Menu</summary>
    <nav aria-label="Mobile navigation">{links.map(([name, href]) => <a key={href} href={href}
      onClick={event => {
        const menu = event.currentTarget.closest('details');
        if (!menu) return;
        menu.open = false;
        const id = new URL(event.currentTarget.href).hash.slice(1);
        if (id && location.pathname === '/') document.getElementById(id)?.focus({ preventScroll: true });
      }}>{name}</a>)}</nav>
  </details>;
}
