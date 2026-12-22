import { useContext } from 'react'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { FaCheck, FaRegComment, FaRegHeart, FaShareAlt, FaUserPlus } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import { UserContext } from '../Context/UserContext'
import type { NotificationItem as Notification } from './notificationsApi'
import Avatar from '../UI/Avatar'

dayjs.extend(relativeTime)

interface NotificationItemProps {
  notification: Notification
  isPending: boolean
  onMarkRead: (notificationId: string) => void
}

export default function NotificationItem({
  notification,
  isPending,
  onMarkRead,
}: NotificationItemProps) {
  const { myid } = useContext(UserContext)
  const actor =
    notification.sender ??
    notification.notificationCreator ??
    notification.actor ??
    notification.user
  const actorProfile = actor?._id === myid ? '/profile' : `/users/${actor?._id}`
  const isRead = notification.isRead ?? notification.read ?? false
  const notificationType = notification.type?.toLowerCase() ?? ''

  const action = notificationType.includes('comment')
    ? 'commented on your post'
    : notificationType.includes('like')
      ? 'liked your post'
      : notificationType.includes('follow')
        ? 'started following you'
        : notificationType.includes('share')
          ? 'shared your post'
          : null

  const typeBadge = notificationType.includes('like')
    ? { icon: <FaRegHeart aria-hidden="true" />, color: 'bg-rose-500 text-white' }
    : notificationType.includes('follow')
      ? { icon: <FaUserPlus aria-hidden="true" />, color: 'bg-indigo-500 text-white' }
      : notificationType.includes('share')
        ? { icon: <FaShareAlt aria-hidden="true" />, color: 'bg-emerald-500 text-white' }
        : { icon: <FaRegComment aria-hidden="true" />, color: 'bg-blue-500 text-white' }

  const detail =
    notification.comment?.content ??
    notification.content ??
    notification.post?.body ??
    notification.post?.content
  const notificationId = notification._id ?? notification.id

  return (
    <article
      className={`flex items-start gap-3.5 rounded-2xl border p-4 transition sm:p-5 ${
        isRead
          ? 'border-[var(--rp-border)] bg-[var(--rp-surface)] hover:bg-[var(--rp-surface-2)]'
          : 'notification-unread'
      }`}
    >
      <div className="relative shrink-0">
        {actor?._id ? (
          <Link to={actorProfile}>
            <Avatar src={actor.photo} name={actor.name ?? 'O'} size="lg" />
          </Link>
        ) : (
          <Avatar src={actor?.photo} name={actor?.name ?? 'O'} size="lg" />
        )}
        <span
          className={`absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full text-[9px] ring-2 ring-[var(--rp-surface)] ${typeBadge.color}`}
        >
          {typeBadge.icon}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug text-[var(--rp-text)]">
          {action ? (
            <>
              {actor?._id ? (
                <Link
                  to={actorProfile}
                  className="font-bold text-[var(--rp-text)] transition hover:text-[var(--rp-accent-text)]"
                >
                  {actor.name}
                </Link>
              ) : (
                <strong className="font-bold text-[var(--rp-text)]">
                  {actor?.name ?? 'Someone'}
                </strong>
              )}{' '}
              <span className="text-[var(--rp-text-muted)]">{action}</span>
            </>
          ) : (
            notification.message ?? 'You have a new notification.'
          )}
        </p>

        {detail && (
          <p className="mt-1.5 line-clamp-2 rounded-xl bg-[var(--rp-surface-2)] px-3 py-2 text-xs leading-relaxed text-[var(--rp-text-muted)]">
            {detail}
          </p>
        )}

        <div className="mt-2.5 flex flex-wrap items-center gap-3">
          <time
            dateTime={notification.createdAt}
            className="text-xs font-medium text-[var(--rp-text-subtle)]"
          >
            {dayjs(notification.createdAt).fromNow()}
          </time>
          {!isRead && notificationId && (
            <button
              type="button"
              onClick={() => onMarkRead(notificationId)}
              disabled={isPending}
              className="rp-btn-soft px-2.5 py-1 text-[11px]"
            >
              <FaCheck aria-hidden="true" className="text-[9px]" />
              {isPending ? 'Saving...' : 'Mark read'}
            </button>
          )}
        </div>
      </div>

      {!isRead && (
        <span
          className="mt-2 size-2.5 shrink-0 rounded-full bg-[var(--rp-accent)] shadow-[0_0_0_4px_var(--rp-accent-soft)]"
          aria-label="Unread"
        />
      )}
    </article>
  )
}
