import { useContext } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FaArrowLeft, FaAt, FaRegNewspaper, FaUsers } from 'react-icons/fa'
import { UserContext } from '../Context/UserContext'
import CardPost from '../CardPost/CardPost'
import IsLoding from '../IsLoding/IsLoding'
import FollowButton from './FollowButton'
import { getPosts, getUsersFromPosts, isPublicPost } from '../Post/post'
import Avatar from '../UI/Avatar'

export default function UserProfile() {
  const { id } = useParams()
  const { myid } = useContext(UserContext)
  const { data: posts = [], isLoading, isError } = useQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
  })
  const users = getUsersFromPosts(posts)
  const user = users.find((item) => item._id === id)
  const userPosts = posts.filter((post) => post.user._id === id && isPublicPost(post))
  const isOwnProfile = id === myid

  if (isLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <IsLoding />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto my-8 max-w-xl px-4">
        <div
          role="alert"
          className="rounded-2xl border border-[var(--rp-danger-border)] bg-[var(--rp-danger-soft)] p-6 text-center text-sm font-medium text-[var(--rp-danger)]"
        >
          Could not load this profile.
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto my-8 max-w-xl px-4">
        <div className="rp-card p-10 text-center text-sm text-[var(--rp-text-muted)]">
          User not found.
        </div>
      </div>
    )
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      <Link
        to="/posts/feed"
        className="rp-btn-secondary mb-5 px-4 py-2 text-sm shadow-[var(--rp-shadow-xs)]"
      >
        <FaArrowLeft aria-hidden="true" className="text-xs" />
        Back to feed
      </Link>

      <section className="rp-card rp-fade-up overflow-hidden">
        <div
          className="relative h-36 overflow-hidden sm:h-48"
          style={{ background: 'var(--rp-cover-gradient)' }}
        >
          <div className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 size-60 rounded-full bg-indigo-400/20 blur-3xl" />
        </div>

        <div className="relative z-10 px-5 pb-6 sm:px-8">
          <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <Avatar
                src={user.photo}
                name={user.name}
                size="xl"
                className="-mt-16 shrink-0 self-start ring-4 ring-[var(--rp-surface)] shadow-[var(--rp-shadow-md)] sm:-mt-[72px]"
              />
              <div className="min-w-0 pt-0.5">
                <h1 className="font-display truncate text-2xl font-extrabold tracking-tight text-[var(--rp-text)] sm:text-3xl">
                  {user.name}
                </h1>
                <p className="mt-0.5 flex items-center gap-1 text-sm font-medium text-[var(--rp-text-muted)]">
                  <FaAt aria-hidden="true" className="text-xs" />
                  {user.username}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {user.followersCount !== undefined && (
                <div className="rp-surface-subtle rounded-xl px-3.5 py-2 text-center">
                  <strong className="font-display block text-sm font-extrabold text-[var(--rp-text)]">
                    {user.followersCount}
                  </strong>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
                    Followers
                  </span>
                </div>
              )}
              {!isOwnProfile ? (
                <FollowButton userId={user._id} initialFollowing={user.isFollowing} />
              ) : (
                <span className="rp-badge-accent inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold">
                  <FaUsers aria-hidden="true" />
                  Your profile
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-4 flex items-center justify-between px-1">
          <h2 className="font-display text-lg font-extrabold text-[var(--rp-text)]">Public posts</h2>
          <span className="rp-badge-accent rounded-full px-3 py-1 text-xs font-bold">
            {userPosts.length}
          </span>
        </div>

        {userPosts.length === 0 ? (
          <div className="rp-card flex flex-col items-center justify-center py-14 text-center">
            <span className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-[var(--rp-surface-2)] text-2xl text-[var(--rp-text-subtle)]">
              <FaRegNewspaper aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-[var(--rp-text)]">No public posts yet</p>
            <p className="mt-1 text-xs text-[var(--rp-text-muted)]">
              Check back later to see updates from {user.name}.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {userPosts.map((post) => (
              <CardPost key={post._id} post={post} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
