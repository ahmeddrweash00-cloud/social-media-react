import { Link } from 'react-router-dom'
import BrandLogo from '../UI/BrandLogo'

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--rp-border)] bg-[var(--rp-surface)]">
      <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-3 px-4 py-5 text-sm text-[var(--rp-text-muted)] sm:flex-row sm:px-6">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="size-6" />
          <Link to="/" className="font-display font-bold tracking-tight text-[var(--rp-text)] transition hover:text-[var(--rp-accent)]">
            Orbit
          </Link>
          <span className="hidden text-[var(--rp-border-strong)] sm:inline">|</span>
          <span className="hidden text-xs text-[var(--rp-text-subtle)] sm:inline">
            Share moments, ideas, and stay connected.
          </span>
        </div>
        <nav className="flex items-center gap-5 text-xs font-semibold" aria-label="Footer navigation">
          <Link to="/posts/feed" className="transition hover:text-[var(--rp-accent-text)]">Feed</Link>
          <Link to="/posts/community" className="transition hover:text-[var(--rp-accent-text)]">Community</Link>
          <Link to="/users" className="transition hover:text-[var(--rp-accent-text)]">People</Link>
          <Link to="/notifications" className="transition hover:text-[var(--rp-accent-text)]">Notifications</Link>
        </nav>
      </div>
    </footer>
  )
}
