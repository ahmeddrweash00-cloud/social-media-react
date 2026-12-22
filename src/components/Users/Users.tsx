import { useContext, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { FaSearch, FaUsers } from 'react-icons/fa'
import { UserContext } from '../Context/UserContext'
import IsLoding from '../IsLoding/IsLoding'
import FollowButton from './FollowButton'
import { getPosts, getUsersFromPosts } from '../Post/post'
import Avatar from '../UI/Avatar'

export default function Users() {
  const { myid } = useContext(UserContext)
  const [search, setSearch] = useState('')
  const { data: posts = [], isLoading, isError, error } = useQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
  })
  const users = useMemo(() => getUsersFromPosts(posts), [posts])

  const visibleUsers = useMemo(() => {
    const term = search.trim().toLowerCase()
    return users.filter((user) => {
      if (user._id === myid) return false
      return !term || `${user.name} ${user.username}`.toLowerCase().includes(term)
    })
  }, [myid, search, users])

  return (
    <section className="mx-auto my-6 w-[calc(100%-2rem)] max-w-5xl">
      <div className="rp-card rp-fade-up p-5 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-[var(--rp-border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="rp-badge-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
              <FaUsers aria-hidden="true" />
              Community
            </span>
            <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[var(--rp-text)] sm:text-3xl">
              Discover people
            </h1>
            <p className="mt-1 text-sm text-[var(--rp-text-muted)]">
              Find interesting creators and explore their public posts.
            </p>
          </div>
          <label className="relative flex h-11 w-full items-center sm:max-w-xs">
            <FaSearch
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 text-xs text-[var(--rp-text-subtle)]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search people..."
              aria-label="Search people"
              className="rp-input h-11 pl-10 pr-4 text-sm"
            />
          </label>
        </div>

        {isLoading && (
          <div className="flex min-h-48 items-center justify-center">
            <IsLoding />
          </div>
        )}
        {isError && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-[var(--rp-danger-border)] bg-[var(--rp-danger-soft)] py-8 text-center text-sm font-medium text-[var(--rp-danger)]"
          >
            {error instanceof Error ? error.message : 'Could not load users.'}
          </div>
        )}
        {!isLoading && !isError && visibleUsers.length === 0 && (
          <div className="py-14 text-center">
            <p className="text-base font-bold text-[var(--rp-text)]">No results</p>
            <p className="mt-1 text-sm text-[var(--rp-text-muted)]">
              {search ? 'No people match your search.' : 'No other users to show yet.'}
            </p>
          </div>
        )}

        {!isLoading && !isError && visibleUsers.length > 0 && (
          <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleUsers.map((user) => (
              <article
                key={user._id}
                className="rp-surface-subtle flex min-w-0 items-center gap-3 rounded-2xl p-4 transition hover:border-[var(--rp-border-strong)] hover:bg-[var(--rp-surface-hover)]"
              >
                <Link to={`/users/${user._id}`} className="shrink-0">
                  <Avatar src={user.photo} name={user.name} size="lg" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/users/${user._id}`}
                    className="block truncate text-sm font-bold text-[var(--rp-text)] transition hover:text-[var(--rp-accent-text)]"
                  >
                    {user.name}
                  </Link>
                  <p className="truncate text-xs text-[var(--rp-text-muted)]">@{user.username}</p>
                  {user.followersCount !== undefined && (
                    <p className="mt-1 text-[11px] font-medium text-[var(--rp-text-subtle)]">
                      {user.followersCount} {user.followersCount === 1 ? 'follower' : 'followers'}
                    </p>
                  )}
                </div>
                <FollowButton userId={user._id} initialFollowing={user.isFollowing} compact />
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
