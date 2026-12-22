import { Link } from 'react-router-dom'
import { FaBell, FaUsers, FaShieldAlt } from 'react-icons/fa'
import BrandLogo from '../UI/BrandLogo'

export default function About() {
  return (
    <section className="mx-auto my-8 w-[calc(100%-2rem)] max-w-4xl">
      <div className="rp-card rp-fade-up p-8 text-center sm:p-12">
        <BrandLogo className="mx-auto mb-5 size-14" />
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--rp-text)] sm:text-4xl">
          About Orbit
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--rp-text-muted)] sm:text-base">
          A modern, clean social platform designed for sharing ideas, connecting with people, and keeping every conversation organized.
        </p>

        <div className="mt-8 grid gap-4 text-left sm:grid-cols-3">
          <div className="rp-surface-subtle rounded-2xl p-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--rp-accent-soft)] text-[var(--rp-accent-text)]">
              <FaUsers aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-sm font-bold text-[var(--rp-text)]">Community first</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--rp-text-muted)]">
              Explore public posts, discover creators, and build your feed.
            </p>
          </div>
          <div className="rp-surface-subtle rounded-2xl p-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--rp-accent-soft)] text-[var(--rp-accent-text)]">
              <FaBell aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-sm font-bold text-[var(--rp-text)]">Live updates</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--rp-text-muted)]">
              Stay informed whenever people like, comment, share, or follow you.
            </p>
          </div>
          <div className="rp-surface-subtle rounded-2xl p-5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--rp-accent-soft)] text-[var(--rp-accent-text)]">
              <FaShieldAlt aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-sm font-bold text-[var(--rp-text)]">Privacy controls</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--rp-text-muted)]">
              Choose who can see every post: Public, Followers, or Only me.
            </p>
          </div>
        </div>

        <Link to="/posts/feed" className="rp-btn-primary mt-8 px-6 py-3 text-sm">
          Go to feed
        </Link>
      </div>
    </section>
  )
}
