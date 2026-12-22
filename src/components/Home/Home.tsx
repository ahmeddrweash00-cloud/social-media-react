import { useEffect, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { FaBookmark, FaGlobe, FaNewspaper, FaRegNewspaper, FaUser, FaUsers } from 'react-icons/fa'
import CardPost from '../CardPost/CardPost'
import IsLoding from '../IsLoding/IsLoding'
import PostCreation from '../PostCreation/PostCreation'
import { UserContext } from '../Context/UserContext'
import SuggestedFriends from '../Users/SuggestedFriends'
import { getPosts, isPublicPost } from '../Post/post'
import Avatar from '../UI/Avatar'

export default function Home() {
  const { filter = 'community' } = useParams()
  const navigate = useNavigate()
  const { myid: userId, setUserToken } = useContext(UserContext)
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
  })

  useEffect(() => {
    if (!isAxiosError(error)) {
      return
    }

    const apiMessage = error.response?.data?.message
    const isInvalidToken =
      error.response?.status === 401 ||
      (typeof apiMessage === 'string' &&
        /invalid token|token not provided/i.test(apiMessage))

    if (isInvalidToken) {
      localStorage.removeItem('userToken')
      setUserToken(null)
      navigate('/login', { replace: true })
    }
  }, [error, navigate, setUserToken])

  const errorMessage =
    isAxiosError(error) && typeof error.response?.data?.message === 'string'
      ? error.response.data.message
      : error instanceof Error
        ? error.message
        : 'Could not load posts.'

  const posts = data ?? []
  const myPostsCount = useMemo(
    () => posts.filter((post) => post.user._id === userId).length,
    [posts, userId],
  )
  const savedPostsCount = useMemo(
    () => posts.filter((post) => post.bookmarked).length,
    [posts],
  )
  const currentUser = posts.find((post) => post.user._id === userId)?.user

  const visiblePosts = useMemo(
    () =>
      filter === 'mine'
        ? posts.filter((post) => post.user._id === userId)
        : filter === 'saved'
          ? posts.filter((post) => post.bookmarked)
          : posts.filter(isPublicPost),
    [filter, posts, userId],
  )

  const feedMeta =
    filter === 'mine'
      ? { title: 'My Posts', subtitle: 'Everything you have shared with your network.' }
      : filter === 'saved'
        ? { title: 'Saved Posts', subtitle: 'Bookmarked posts you want to revisit anytime.' }
        : filter === 'community'
          ? { title: 'Community', subtitle: 'Public conversations happening across Orbit.' }
          : { title: 'Your Feed', subtitle: 'Latest posts and updates from the community.' }

  return (
    <div className="mx-auto grid w-full max-w-screen-2xl grid-cols-1 gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[248px_minmax(0,1fr)_310px]">
      {/* Left Sidebar */}
      <aside className="flex h-fit min-w-0 flex-col gap-4 lg:sticky lg:top-22">
        {currentUser && (
          <div className="rp-card hidden overflow-hidden lg:block">
            <div className="h-16" style={{ background: 'var(--rp-cover-gradient)' }} />
            <div className="relative z-10 px-4 pb-4">
              <Link to="/profile" className="relative -mt-7 mb-2 inline-block rounded-full ring-4 ring-[var(--rp-surface)]">
                <Avatar src={currentUser.photo} name={currentUser.name} size="lg" />
              </Link>
              <Link
                to="/profile"
                className="block truncate text-sm font-bold text-[var(--rp-text)] transition hover:text-[var(--rp-accent-text)]"
              >
                {currentUser.name}
              </Link>
              <p className="truncate text-xs text-[var(--rp-text-muted)]">@{currentUser.username}</p>
              <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-[var(--rp-border)] pt-3">
                <Link
                  to="/posts/mine"
                  className="rounded-xl bg-[var(--rp-surface-2)] px-2.5 py-2 text-center transition hover:bg-[var(--rp-surface-hover)]"
                >
                  <p className="text-sm font-extrabold text-[var(--rp-text)]">{myPostsCount}</p>
                  <p className="text-[11px] font-medium text-[var(--rp-text-muted)]">Posts</p>
                </Link>
                <Link
                  to="/posts/saved"
                  className="rounded-xl bg-[var(--rp-surface-2)] px-2.5 py-2 text-center transition hover:bg-[var(--rp-surface-hover)]"
                >
                  <p className="text-sm font-extrabold text-[var(--rp-text)]">{savedPostsCount}</p>
                  <p className="text-[11px] font-medium text-[var(--rp-text-muted)]">Saved</p>
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="rp-card p-2 lg:p-2.5">
          <p className="mb-1.5 hidden px-3 pt-1 text-[11px] font-bold uppercase tracking-wider text-[var(--rp-text-subtle)] lg:block">
            Browse
          </p>
          <nav
            aria-label="Feed navigation"
            className="rp-scrollbar-none flex gap-1 overflow-x-auto lg:block lg:space-y-1 lg:overflow-visible"
          >
            <FeedLink to="/posts/feed" icon={<FaNewspaper aria-hidden="true" />}>
              Feed
            </FeedLink>
            <FeedLink to="/posts/community" icon={<FaGlobe aria-hidden="true" />}>
              Community
            </FeedLink>
            <FeedLink
              to="/posts/mine"
              icon={<FaUser aria-hidden="true" />}
              count={myPostsCount}
            >
              My Posts
            </FeedLink>
            <FeedLink
              to="/posts/saved"
              icon={<FaBookmark aria-hidden="true" />}
              count={savedPostsCount}
            >
              Saved
            </FeedLink>
            <FeedLink to="/users" icon={<FaUsers aria-hidden="true" />}>
              People
            </FeedLink>
          </nav>
        </div>
      </aside>

      {/* Main Feed */}
      <section className="min-w-0 space-y-5">
       

        {filter !== 'mine' && filter !== 'saved' && <PostCreation />}

        {isLoading && (
          <div className="rp-card flex min-h-64 items-center justify-center">
            <IsLoding />
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="rounded-2xl border border-[var(--rp-danger-border)] bg-[var(--rp-danger-soft)] px-5 py-6 text-center text-sm font-medium text-[var(--rp-danger)]"
          >
            {errorMessage}
          </div>
        )}

        {!isLoading && !isError && visiblePosts.length === 0 && (
          <div className="rp-card flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-[var(--rp-surface-2)] text-2xl text-[var(--rp-text-subtle)]">
              <FaRegNewspaper aria-hidden="true" />
            </span>
            <h2 className="text-base font-bold text-[var(--rp-text)]">
              {filter === 'mine'
                ? 'You have not posted yet'
                : filter === 'saved'
                  ? 'No saved posts yet'
                  : 'No posts yet'}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-[var(--rp-text-muted)]">
              {filter === 'mine'
                ? 'Share your first update with the community to see it here.'
                : filter === 'saved'
                  ? 'Bookmark posts from the feed to keep them handy here.'
                  : 'Be the first to start a conversation!'}
            </p>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="space-y-4">
            {visiblePosts.map((post) => (
              <CardPost key={post._id} post={post} />
            ))}
          </div>
        )}
      </section>

      {/* Right Sidebar */}
      <div className="h-fit lg:sticky lg:top-22">
        <SuggestedFriends />
      </div>
    </div>
  )
}

function FeedLink({
  to,
  icon,
  count,
  children,
}: {
  to: string
  icon: ReactNode
  count?: number
  children: ReactNode
}) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `flex min-w-max items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition lg:w-full ${
          isActive
            ? 'bg-[var(--rp-accent-soft)] text-[var(--rp-accent-text)]'
            : 'text-[var(--rp-text-muted)] hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]'
        }`
      }
    >
      <span className="flex items-center gap-3">
        <span className="text-[15px]">{icon}</span>
        {children}
      </span>
      {count !== undefined && count > 0 && (
        <span className="hidden rounded-full bg-[var(--rp-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--rp-text-muted)] ring-1 ring-[var(--rp-border)] lg:inline">
          {count}
        </span>
      )}
    </NavLink>
  )
}
