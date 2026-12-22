import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FaBell, FaCheckDouble, FaRegBell } from 'react-icons/fa'
import { toast } from 'react-toastify'
import IsLoding from '../IsLoding/IsLoding'
import NotificationItem from './NotificationItem'
import {
  getUnreadCount,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from './notificationsApi'
import { getApiErrorMessage } from '../Post/post'

type NotificationFilter = 'all' | 'unread'

export default function Notifications() {
  const [filter, setFilter] = useState<NotificationFilter>('all')
  const queryClient = useQueryClient()
  const {
    data: notifications = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['notifications'],
    queryFn: getNotifications,
  })
  const {
    data: unreadCountResponse,
    isError: unreadCountIsError,
    error: unreadCountError,
  } = useQuery({
    queryKey: ['unreadCount'],
    queryFn: getUnreadCount,
  })

  const markReadMutation = useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      void queryClient.invalidateQueries({ queryKey: ['unreadCount'] })
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Could not mark notification as read.')),
  })
  const markAllMutation = useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      void queryClient.invalidateQueries({ queryKey: ['unreadCount'] })
      toast.success('All notifications marked as read.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Could not mark all notifications as read.')),
  })

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.isRead).length,
    [notifications],
  )
  const displayedUnreadCount = unreadCountResponse ?? unreadCount
  const visibleNotifications =
    filter === 'unread'
      ? notifications.filter((notification) => !notification.isRead)
      : notifications

  return (
    <section className="mx-auto my-6 w-[calc(100%-2rem)] max-w-4xl">
      <div className="rp-card rp-fade-up overflow-hidden">
        <header className="border-b border-[var(--rp-border)] p-5 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <span className="rp-badge-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                <FaBell aria-hidden="true" className="text-[10px]" />
                Activity
              </span>
              <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[var(--rp-text)] sm:text-3xl">
                Notifications
              </h1>
              <p className="mt-1 text-sm text-[var(--rp-text-muted)]">
                Realtime updates for likes, comments, shares, and follows.
              </p>
              {unreadCountIsError && (
                <p role="alert" className="mt-2 text-xs font-medium text-[var(--rp-danger)]">
                  {unreadCountError instanceof Error
                    ? unreadCountError.message
                    : 'Could not load unread count.'}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => markAllMutation.mutate()}
              disabled={displayedUnreadCount === 0 || markAllMutation.isPending}
              className="rp-btn-secondary px-4 py-2 text-xs"
            >
              <FaCheckDouble aria-hidden="true" />
              {markAllMutation.isPending ? 'Marking...' : 'Mark all as read'}
            </button>
          </div>

          <div className="mt-5 inline-flex gap-1 rounded-xl bg-[var(--rp-surface-2)] p-1">
            <FilterButton active={filter === 'all'} onClick={() => setFilter('all')}>
              All
            </FilterButton>
            <FilterButton active={filter === 'unread'} onClick={() => setFilter('unread')}>
              Unread{displayedUnreadCount > 0 ? ` (${displayedUnreadCount})` : ''}
            </FilterButton>
          </div>
        </header>

        <div className="space-y-3 p-4 sm:p-6">
          {isLoading && (
            <div className="flex min-h-48 items-center justify-center">
              <IsLoding />
            </div>
          )}
          {isError && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--rp-danger-border)] bg-[var(--rp-danger-soft)] p-6 text-center text-sm font-medium text-[var(--rp-danger)]"
            >
              {error instanceof Error ? error.message : 'Could not load notifications.'}
            </div>
          )}
          {!isLoading && !isError && visibleNotifications.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--rp-border-strong)] bg-[var(--rp-surface-2)] py-14 text-center">
              <span className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-[var(--rp-surface)] text-2xl text-[var(--rp-text-subtle)] shadow-[var(--rp-shadow-xs)]">
                <FaRegBell aria-hidden="true" />
              </span>
              <p className="text-sm font-bold text-[var(--rp-text)]">
                {filter === 'unread' ? 'All caught up!' : 'No notifications yet'}
              </p>
              <p className="mt-1 text-xs text-[var(--rp-text-muted)]">
                {filter === 'unread'
                  ? 'You have no unread notifications.'
                  : 'When people interact with your posts, updates will show up here.'}
              </p>
            </div>
          )}
          {!isLoading &&
            !isError &&
            visibleNotifications.map((notification) => (
              <NotificationItem
                key={notification._id}
                notification={notification}
                isPending={markReadMutation.isPending}
                onMarkRead={(notificationId) => markReadMutation.mutate(notificationId)}
              />
            ))}
        </div>
      </div>
    </section>
  )
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
        active
          ? 'bg-[var(--rp-surface)] text-[var(--rp-accent-text)] shadow-[var(--rp-shadow-xs)]'
          : 'text-[var(--rp-text-muted)] hover:text-[var(--rp-text)]'
      }`}
    >
      {children}
    </button>
  )
}
