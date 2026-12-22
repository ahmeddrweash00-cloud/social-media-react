import { useContext, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { FaArrowRight, FaSearch, FaUsers } from 'react-icons/fa'
import { UserContext } from '../Context/UserContext'
import FollowButton from './FollowButton'
import { getPosts, getUsersFromPosts } from '../Post/post'
import Avatar from '../UI/Avatar'

export default function SuggestedFriends() {
  const { myid } = useContext(UserContext)
  const [search, setSearch] = useState('')
  const { data: posts = [], isLoading, isError } = useQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
  })
  const users = useMemo(() => getUsersFromPosts(posts), [posts])

  const suggestedUsers = useMemo(() => {
    const term = search.trim().toLowerCase()
    return users
      .filter((user) => user._id !== myid)
      .filter((user) => !term || `${user.name} ${user.username}`.toLowerCase().includes(term))
      .slice(0, 5)
  }, [myid, search, users])

  return (
    <aside className="rp-card h-fit p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display flex items-center gap-2 text-sm font-extrabold text-[var(--rp-text)]">
          <span className="flex size-7 items-center justify-center rounded-lg bg-[var(--rp-accent-soft)] text-xs text-[var(--rp-accent-text)]">
            <FaUsers aria-hidden="true" />
          </span>
          Who to follow
        </h2>
        <span className="rounded-full bg-[var(--rp-surface-2)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--rp-text-muted)]">
          {suggestedUsers.length}
        </span>
      </div>

      <label className="relative mt-3 flex items-center">
        <FaSearch
          aria-hidden="true"
          className="pointer-events-none absolute left-3 text-xs text-[var(--rp-text-subtle)]"
        />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search friends"
          placeholder="Search people..."
          className="rp-input h-9 pl-8 pr-3 text-xs"
        />
      </label>

      {isLoading && (
        <p className="py-6 text-center text-xs font-medium text-[var(--rp-text-subtle)]">
          Loading people...
        </p>
      )}
      {isError && (
        <p role="alert" className="py-6 text-center text-xs font-medium text-[var(--rp-danger)]">
          Could not load people.
        </p>
      )}
      {!isLoading && !isError && suggestedUsers.length === 0 && (
        <p className="py-6 text-center text-xs font-medium text-[var(--rp-text-subtle)]">
          No people found.
        </p>
      )}
      {!isLoading && !isError && suggestedUsers.length > 0 && (
        <div className="mt-3 space-y-2">
          {suggestedUsers.map((user) => (
            <article
              key={user._id}
              className="flex items-center gap-2.5 rounded-xl border border-transparent p-2 transition hover:border-[var(--rp-border)] hover:bg-[var(--rp-surface-2)]"
            >
              <Link to={`/users/${user._id}`} className="shrink-0">
                <Avatar src={user.photo} name={user.name} size="md" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  to={`/users/${user._id}`}
                  className="block truncate text-xs font-bold text-[var(--rp-text)] transition hover:text-[var(--rp-accent-text)]"
                >
                  {user.name}
                </Link>
                <p className="truncate text-[11px] text-[var(--rp-text-muted)]">@{user.username}</p>
                {user.followersCount !== undefined && (
                  <p className="text-[10px] text-[var(--rp-text-subtle)]">
                    {user.followersCount} followers
                  </p>
                )}
              </div>
              <FollowButton userId={user._id} initialFollowing={user.isFollowing} compact />
            </article>
          ))}
        </div>
      )}

      <Link
        to="/users"
        className="rp-btn-secondary mt-3 w-full py-2 text-xs"
      >
        Discover more
        <FaArrowRight aria-hidden="true" className="text-[10px]" />
      </Link>
    </aside>
  )
}
