import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { navigation, paths, publications, site } from '~/site';

function Navigation({ className }: { className: string }) {
  return (
    <nav aria-label="Main" className={`smallcaps print:hidden ${className}`}>
      {navigation.map((item) => (
        <NavLink
          key={item.label}
          to={item.to}
          end={item.to === paths.home}
          className={({ isActive }) =>
            isActive
              ? 'text-accent underline decoration-1 underline-offset-4'
              : 'text-ink-soft'
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

// The front page gets the full newspaper masthead; inner pages a compact one.
function Masthead({ full }: { full: boolean }) {
  if (full) {
    return (
      <header className="mx-auto max-w-5xl px-6 pt-8 text-center">
        <p className="text-sm smallcaps text-ink-muted">
          {site.location} · {site.tagline}
        </p>
        <Link
          to={paths.home}
          className="mt-2 block text-5xl font-medium tracking-tight no-underline hover:text-ink sm:text-6xl"
        >
          {site.name}
        </Link>
        <Navigation className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm" />
        <div className="mt-3 border-b-[3px] border-double border-ink" />
      </header>
    );
  }
  return (
    <header className="mx-auto max-w-5xl px-6 pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b-[3px] border-double border-ink pb-3">
        <Link
          to={paths.home}
          className="text-2xl font-medium no-underline hover:text-ink"
        >
          {site.name}
        </Link>
        <Navigation className="flex flex-wrap gap-x-5 gap-y-1 text-sm" />
      </div>
    </header>
  );
}

function Colophon() {
  return (
    <footer className="mx-auto mt-16 max-w-5xl px-6 pb-10 print:hidden">
      <div className="flex flex-col gap-3 border-t border-ink pt-4 text-sm text-ink-muted sm:flex-row sm:justify-between">
        <p>
          {site.name} · {site.location}
        </p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          {publications.map((publication) => (
            <a key={publication.key} href={publication.url}>
              {publication.name}
            </a>
          ))}
          <a href={site.github}>GitHub</a>
          <a href={site.linkedin}>LinkedIn</a>
        </p>
      </div>
    </footer>
  );
}

export default function SiteLayout() {
  const { pathname } = useLocation();
  return (
    <>
      <Masthead full={pathname === paths.home} />
      <main className="mx-auto max-w-5xl px-6">
        <Outlet />
      </main>
      <Colophon />
    </>
  );
}
