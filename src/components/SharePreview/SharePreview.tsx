import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { Link } from 'react-router-dom'
import type { PostType } from '../../Types/post.typr'
import Avatar from '../UI/Avatar'

dayjs.extend(relativeTime)

export default function SharePreview({ post }: { post: PostType }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--rp-border)] bg-[var(--rp-surface-2)]">
      <div className="flex items-center gap-2.5 px-4 pt-3.5">
        <Link to={`/users/${post.user._id}`} className="shrink-0">
          <Avatar src={post.user.photo} name={post.user.name} size="sm" />
        </Link>
        <div className="min-w-0">
          <Link
            to={`/users/${post.user._id}`}
            className="block truncate text-xs font-bold text-[var(--rp-text)] transition hover:text-[var(--rp-accent-text)]"
          >
            {post.user.name}
          </Link>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--rp-text-subtle)]">
            <span className="truncate">@{post.user.username}</span>
            {post.createdAt && (
              <>
                <span aria-hidden="true">·</span>
                <time dateTime={post.createdAt}>{dayjs(post.createdAt).fromNow()}</time>
              </>
            )}
          </div>
        </div>
      </div>

      {post.body && (
        <p className="whitespace-pre-wrap break-words px-4 pb-3 pt-2.5 text-sm leading-relaxed text-[var(--rp-text)]">
          {post.body}
        </p>
      )}

      {post.image && (
        <div className="mt-1 border-t border-[var(--rp-border)] bg-[var(--rp-bg)]">
          <img
            src={post.image}
            alt={`Shared attachment from ${post.user.name}`}
            className="max-h-96 w-full object-contain"
            loading="lazy"
          />
        </div>
      )}
    </div>
  )
}
