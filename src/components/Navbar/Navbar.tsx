import { useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  FaBell,
  FaChevronDown,
  FaHome,
  FaKey,
  FaMoon,
  FaSignOutAlt,
  FaSun,
  FaUser,
  FaUsers,
} from 'react-icons/fa'
import { UserContext } from '../Context/UserContext'
import { getUnreadCount } from '../Notifications/notificationsApi'
import { getPosts } from '../Post/post'
import Avatar from '../UI/Avatar'
import BrandLogo from '../UI/BrandLogo'

export default function Navbar() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    localStorage.getItem('route-posts-theme') === 'dark' ? 'dark' : 'light',
  )
  const { userToken, setUserToken, myid } = useContext(UserContext)
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('route-posts-theme', theme)
  }, [theme])

  const { data: unreadCount } = useQuery({
    queryKey: ['unreadCount'],
    queryFn: getUnreadCount,
    enabled: Boolean(userToken),
  })
  const { data: posts = [] } = useQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
    enabled: Boolean(userToken),
  })
  const currentUser = posts.find((post) => post.user._id === myid)?.user
  const accountName = currentUser?.name ?? 'Account'

  const signout = () => {
    localStorage.removeItem('userToken')
    setUserToken(null)
    navigate('/login', { replace: true })
  }

  return (
    <header className="rp-glass-nav sticky top-0 z-50">
      <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 text-base font-extrabold tracking-tight text-[var(--rp-text)] transition hover:opacity-90 sm:text-lg"
        >
          <BrandLogo className="size-9" />
          <span className="font-display hidden tracking-tight sm:inline">
            Orbit<span className="text-[var(--rp-accent)]">.</span>
          </span>
        </Link>

        {userToken && (
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-0.5 rounded-2xl border border-[var(--rp-border)] bg-[var(--rp-surface-2)] p-1 sm:gap-1"
          >
            <NavItem to="/posts/feed" label="Feed" icon={<FaHome aria-hidden="true" />} />
            <NavItem to="/profile" label="Profile" icon={<FaUser aria-hidden="true" />} />
            <NavItem
              to="/notifications"
              label="Alerts"
              icon={<FaBell aria-hidden="true" />}
              badge={unreadCount ?? undefined}
            />
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-pressed={theme === 'dark'}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="flex size-10 items-center justify-center rounded-full border border-[var(--rp-border)] bg-[var(--rp-surface)] text-[var(--rp-text-muted)] shadow-[var(--rp-shadow-xs)] transition hover:border-[var(--rp-border-strong)] hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
          >
            {theme === 'dark' ? (
              <FaSun aria-hidden="true" className="text-amber-400" />
            ) : (
              <FaMoon aria-hidden="true" />
            )}
          </button>

          {userToken ? (
            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                aria-label="Open account menu"
                className="flex items-center gap-2 rounded-full border border-[var(--rp-border)] bg-[var(--rp-surface)] py-1 pl-1 pr-2.5 text-[var(--rp-text)] shadow-[var(--rp-shadow-xs)] transition hover:border-[var(--rp-border-strong)] hover:bg-[var(--rp-surface-hover)] sm:gap-2.5 sm:pr-3.5"
              >
                <Avatar src={currentUser?.photo} name={accountName} size="xs" />
                <span className="hidden max-w-32 truncate text-sm font-semibold md:inline">
                  {accountName}
                </span>
                <FaChevronDown aria-hidden="true" className="text-[11px] text-[var(--rp-text-subtle)]" />
              </button>

              <ul
                tabIndex={0}
                aria-label="Account options"
                className="rp-dropdown menu dropdown-content z-20 mt-3 w-60 rounded-2xl p-2"
              >
                <li className="pointer-events-none mb-1 border-b border-[var(--rp-border)] px-3 pb-2.5 pt-1.5">
                  <div className="flex items-center gap-2.5 p-0 hover:bg-transparent">
                    <Avatar src={currentUser?.photo} name={accountName} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--rp-text)]">{accountName}</p>
                      {currentUser?.username && (
                        <p className="truncate text-xs text-[var(--rp-text-muted)]">@{currentUser.username}</p>
                      )}
                    </div>
                  </div>
                </li>
                <li>
                  <NavLink to="/profile" className="rp-popover-item rounded-xl px-3 py-2.5 text-sm font-medium">
                    <FaUser aria-hidden="true" className="text-[var(--rp-text-subtle)]" />
                    My Profile
                  </NavLink>
                </li>
               
                <li>
                  <Link to="/changepassword" className="rp-popover-item rounded-xl px-3 py-2.5 text-sm font-medium">
                    <FaKey aria-hidden="true" className="text-[var(--rp-text-subtle)]" />
                    Change Password
                  </Link>
                </li>
                <li className="mt-1 border-t border-[var(--rp-border)] pt-1">
                  <button
                    type="button"
                    onClick={signout}
                    className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--rp-danger)] transition hover:bg-[var(--rp-danger-soft)]"
                  >
                    <FaSignOutAlt aria-hidden="true" />
                    Log out
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink
                to="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-[var(--rp-text-muted)] transition hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
              >
                Log in
              </NavLink>
              <NavLink to="/register" className="rp-btn-primary px-4 py-2 text-sm">
                Sign up
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function NavItem({
  to,
  label,
  icon,
  badge,
}: {
  to: string
  label: string
  icon: ReactNode
  badge?: number
}) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition sm:px-3.5 ${
          isActive
            ? 'bg-[var(--rp-surface)] text-[var(--rp-accent-text)] shadow-[var(--rp-shadow-xs)] ring-1 ring-[var(--rp-border)]'
            : 'text-[var(--rp-text-muted)] hover:text-[var(--rp-text)]'
        }`
      }
    >
      <span className="text-[15px]">{icon}</span>
      <span className="hidden md:inline">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="flex min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-[18px] text-white shadow-sm">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </NavLink>
  )
}
